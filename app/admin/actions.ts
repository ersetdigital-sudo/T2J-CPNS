"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import { uploadQuestionImage } from "@/lib/storage/media";
import { parseQuestionWorkbook } from "@/lib/import/questions";

export interface AdminState {
  error?: string;
  message?: string;
}

async function audit(action: string, entity: string, entityId: string, meta: Record<string, unknown> = {}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  await supabase.from("audit_logs").insert({
    actor_id: user?.id ?? null,
    action,
    entity,
    entity_id: entityId,
    meta,
  });
}

/* ---------------- Questions ---------------- */

export interface QuestionInput {
  id?: string;
  categoryCode: string;
  questionText: string;
  questionImageUrl: string;
  difficulty: string;
  isActive: boolean;
  explanation: string;
  options: { label: string; text: string; imageUrl: string; score: number }[];
}

export async function saveQuestionAction(input: QuestionInput): Promise<AdminState> {
  const user = await requireAdmin("questions.manage");
  const supabase = await createClient();

  const { data: cat } = await supabase
    .from("question_categories")
    .select("id")
    .eq("code", input.categoryCode)
    .maybeSingle();
  if (!cat) return { error: "Kategori tidak dikenal." };
  if (!input.questionText.trim()) return { error: "Teks soal wajib diisi." };
  if (input.options.length < 2) return { error: "Minimal 2 pilihan jawaban." };

  const payload = {
    category_id: cat.id,
    question_text: input.questionText,
    question_image_url: input.questionImageUrl || null,
    difficulty: input.difficulty,
    is_active: input.isActive,
    created_by: user.id,
  };

  let questionId = input.id;
  if (questionId) {
    const { error } = await supabase.from("questions").update(payload).eq("id", questionId);
    if (error) return { error: error.message };
    await supabase.from("question_options").delete().eq("question_id", questionId);
  } else {
    const { data, error } = await supabase.from("questions").insert(payload).select("id").single();
    if (error || !data) return { error: error?.message ?? "Gagal menyimpan soal." };
    questionId = data.id;
  }

  await supabase.from("question_options").insert(
    input.options.map((o, i) => ({
      question_id: questionId,
      label: o.label,
      option_text: o.text,
      option_image_url: o.imageUrl || null,
      score: o.score,
      position: i,
    })),
  );

  await supabase
    .from("question_explanations")
    .upsert({ question_id: questionId, explanation: input.explanation }, { onConflict: "question_id" });

  await audit(input.id ? "question.update" : "question.create", "questions", questionId!, {
    category: input.categoryCode,
  });

  revalidatePath("/admin/soal");
  return { message: "Soal tersimpan." };
}

export async function deleteQuestionAction(id: string): Promise<AdminState> {
  await requireAdmin("questions.manage");
  const supabase = await createClient();
  const { error } = await supabase.from("questions").delete().eq("id", id);
  if (error) return { error: error.message };
  await audit("question.delete", "questions", id);
  revalidatePath("/admin/soal");
  return { message: "Soal dihapus." };
}

/* ---------------- Media upload ---------------- */

export async function uploadImageAction(formData: FormData): Promise<{ url?: string; error?: string }> {
  await requireAdmin("questions.manage");
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "File tidak ditemukan." };
  }
  return uploadQuestionImage(file);
}

/* ---------------- Bulk import (Excel) ---------------- */

export interface ImportState extends AdminState {
  imported?: number;
  skipped?: number;
  errors?: string[];
}

export async function importQuestionsAction(formData: FormData): Promise<ImportState> {
  const user = await requireAdmin("questions.manage");
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Pilih file Excel (.xlsx) dulu." };
  }
  if (!/\.xlsx$/i.test(file.name)) {
    return { error: "Format harus .xlsx" };
  }

  let parsed;
  try {
    parsed = await parseQuestionWorkbook(await file.arrayBuffer());
  } catch {
    return { error: "File tidak bisa dibaca. Pastikan format .xlsx valid." };
  }

  if (parsed.questions.length === 0) {
    return { error: "Tidak ada soal valid di file.", errors: parsed.errors };
  }

  const supabase = await createClient();
  const { data: cats } = await supabase.from("question_categories").select("id, code");
  const catMap = new Map((cats ?? []).map((c) => [c.code, c.id]));

  let imported = 0;
  const errors = [...parsed.errors];

  for (const q of parsed.questions) {
    const catId = catMap.get(q.categoryCode);
    if (!catId) {
      errors.push(`Kategori ${q.categoryCode} tidak ada di database.`);
      continue;
    }

    const { data: inserted, error } = await supabase
      .from("questions")
      .insert({
        category_id: catId,
        question_text: q.questionText,
        question_image_url: q.questionImageUrl ?? null,
        difficulty: q.difficulty,
        is_active: true,
        created_by: user.id,
      })
      .select("id")
      .single();

    if (error || !inserted) {
      errors.push(`Gagal simpan soal "${q.questionText.slice(0, 40)}…": ${error?.message ?? "unknown"}`);
      continue;
    }

    const LETTERS = "ABCDEFGH";
    const rows = q.options.map((o, i) => ({
      question_id: inserted.id,
      label: LETTERS[i] ?? "Z",
      option_text: o.text,
      score: o.score,
      position: i,
    }));
    const { error: optErr } = await supabase.from("question_options").insert(rows);
    if (optErr) {
      errors.push(`Pilihan jawaban soal "${q.questionText.slice(0, 40)}…": ${optErr.message}`);
      await supabase.from("questions").delete().eq("id", inserted.id);
      continue;
    }

    if (q.explanation) {
      await supabase
        .from("question_explanations")
        .upsert({ question_id: inserted.id, explanation: q.explanation }, { onConflict: "question_id" });
    }

    imported++;
  }

  await audit("question.import", "questions", "bulk", { imported, failed: errors.length });
  revalidatePath("/admin/soal");

  return {
    message: `${imported} soal berhasil diimpor.`,
    imported,
    skipped: errors.length,
    errors: errors.length ? errors.slice(0, 20) : undefined,
  };
}

/* ---------------- Packages ---------------- */

export interface PackageInput {
  id?: string;
  slug: string;
  name: string;
  description: string;
  durationMinutes: number;
  accessType: "free" | "paid";
  maxAttempts: number;
  showExplanationAfter: "submit" | "pass" | "never";
  status: "draft" | "published" | "archived";
  isSimulation: boolean;
  passingGradeTwk: number;
  passingGradeTiu: number;
  passingGradeTkp: number;
  totalPassingGrade: number;
  /** ISO local datetime; empty = tayang segera saat status published. */
  publishAt?: string;
}

export async function savePackageAction(input: PackageInput): Promise<AdminState> {
  const user = await requireAdmin("packages.manage");
  const supabase = await createClient();

  if (!input.name.trim()) return { error: "Nama paket wajib diisi." };
  if (!/^[a-z0-9-]+$/.test(input.slug)) {
    return { error: "Slug hanya boleh huruf kecil, angka, dan tanda minus." };
  }

  let publishAt: string | null = null;
  if (input.publishAt?.trim()) {
    const parsed = new Date(input.publishAt);
    if (Number.isNaN(parsed.getTime())) return { error: "Jadwal tayang tidak valid." };
    publishAt = parsed.toISOString();
  }

  const payload = {
    slug: input.slug,
    name: input.name,
    description: input.description || null,
    duration_minutes: input.durationMinutes,
    access_type: input.accessType,
    max_attempts: input.maxAttempts,
    show_explanation_after: input.showExplanationAfter,
    status: input.status,
    is_simulation: input.isSimulation,
    passing_grade_twk: input.passingGradeTwk,
    passing_grade_tiu: input.passingGradeTiu,
    passing_grade_tkp: input.passingGradeTkp,
    total_passing_grade: input.totalPassingGrade,
    created_by: user.id,
    published_at: input.status === "published" ? new Date().toISOString() : null,
    publish_at: publishAt,
  };

  if (input.id) {
    const { error } = await supabase.from("exam_packages").update(payload).eq("id", input.id);
    if (error) return { error: error.message };
    await audit("package.update", "exam_packages", input.id, { status: input.status });
  } else {
    const { data, error } = await supabase.from("exam_packages").insert(payload).select("id").single();
    if (error || !data) return { error: error.message ?? "Gagal menyimpan paket." };
    await audit("package.create", "exam_packages", data.id);
  }

  revalidatePath("/admin/paket");
  revalidatePath("/paket");
  return { message: "Paket tersimpan." };
}

export async function deletePackageAction(id: string): Promise<AdminState> {
  await requireAdmin("packages.manage");
  const supabase = await createClient();
  const { error } = await supabase.from("exam_packages").delete().eq("id", id);
  if (error) return { error: error.message };
  await audit("package.delete", "exam_packages", id);
  revalidatePath("/admin/paket");
  return { message: "Paket dihapus." };
}

export async function setPackageQuestionsAction(packageId: string, questionIds: string[]): Promise<AdminState> {
  await requireAdmin("packages.manage");
  const supabase = await createClient();
  await supabase.from("exam_package_questions").delete().eq("package_id", packageId);
  if (questionIds.length) {
    const { error } = await supabase.from("exam_package_questions").insert(
      questionIds.map((qid, i) => ({ package_id: packageId, question_id: qid, position: i })),
    );
    if (error) return { error: error.message };
  }
  await audit("package.set_questions", "exam_packages", packageId, { count: questionIds.length });
  revalidatePath("/admin/paket");
  return { message: `Paket berisi ${questionIds.length} soal.` };
}

/* ---------------- Participants ---------------- */

export async function setParticipantStatusAction(userId: string, status: "active" | "blocked"): Promise<AdminState> {
  await requireAdmin("users.block");
  const supabase = await createClient();
  const { error } = await supabase.from("user_profiles").update({ status }).eq("id", userId);
  if (error) return { error: error.message };
  await audit("user.status", "user_profiles", userId, { status });
  revalidatePath("/admin/peserta");
  return { message: status === "blocked" ? "Peserta diblokir." : "Peserta diaktifkan." };
}

/* ---------------- Settings ---------------- */

export async function saveSettingAction(key: string, value: unknown): Promise<AdminState> {
  await requireAdmin("settings.manage");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { error } = await supabase
    .from("system_settings")
    .upsert({ key, value, updated_by: user?.id ?? null }, { onConflict: "key" });
  if (error) return { error: error.message };
  await audit("settings.update", "system_settings", key);
  revalidatePath("/admin/pengaturan");
  revalidatePath("/");
  return { message: "Pengaturan tersimpan." };
}