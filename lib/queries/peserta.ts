import "server-only";

import { createClient } from "@/lib/supabase/server";
import type {
  ExamAttemptInfo,
  ExamPayload,
  ExamResult,
  HistoryItem,
  PackageListItem,
  ReviewPayload,
  SubmitResponse,
} from "@/types/database";

export async function listPublishedPackages(): Promise<PackageListItem[]> {
  const supabase = await createClient();

  const { data: packages, error } = await supabase
    .from("exam_packages")
    .select("*, exam_package_questions(question_id, questions(category_id, question_categories(code, name)))")
    .eq("status", "published")
    .or(`publish_at.is.null,publish_at.lte.${new Date().toISOString()}`)
    .order("created_at", { ascending: true });

  if (error || !packages) return [];

  return packages.map((p) => {
    const links = (p.exam_package_questions ?? []) as Array<{
      questions: { question_categories: { code: string; name: string } | null } | null;
    }>;
    const counts = new Map<string, { name: string; total: number }>();
    for (const link of links) {
      const cat = link.questions?.question_categories;
      if (!cat) continue;
      const cur = counts.get(cat.code) ?? { name: cat.name, total: 0 };
      cur.total += 1;
      counts.set(cat.code, cur);
    }
    const order = ["TWK", "TIU", "TKP"];
    const category_counts = [...counts.entries()]
      .map(([code, v]) => ({ category_code: code, category_name: v.name, total: v.total }))
      .sort((a, b) => order.indexOf(a.category_code) - order.indexOf(b.category_code));

    return {
      ...p,
      question_count: links.length,
      category_counts,
      best_attempt_id: null,
      best_score: null,
      attempt_count: 0,
    } as PackageListItem;
  });
}

export async function getPackageBySlug(slug: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("exam_packages")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  return data;
}

export async function getActiveAttempt(userId: string, packageId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("exam_attempts")
    .select("*")
    .eq("user_id", userId)
    .eq("package_id", packageId)
    .eq("status", "in_progress")
    .maybeSingle();
  return data;
}

export async function countAttempts(userId: string, packageId: string) {
  const supabase = await createClient();
  const { count } = await supabase
    .from("exam_attempts")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("package_id", packageId);
  return count ?? 0;
}

export async function getExamPayload(attemptId: string): Promise<ExamPayload | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_exam_questions", {
    p_attempt_id: attemptId,
  });
  if (error || !data) return null;
  return data as unknown as ExamPayload;
}

export async function getAnswers(attemptId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("exam_answers")
    .select("question_id, selected_option_id, is_flagged")
    .eq("attempt_id", attemptId);
  return data ?? [];
}

export async function submitExam(attemptId: string): Promise<SubmitResponse | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("submit_exam", { p_attempt_id: attemptId });
  if (error || !data) return null;
  return data as unknown as SubmitResponse;
}

export async function getResult(attemptId: string): Promise<ExamResult | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("exam_results")
    .select("*")
    .eq("attempt_id", attemptId)
    .maybeSingle();
  return (data as ExamResult) ?? null;
}

export async function getAttempt(attemptId: string): Promise<ExamAttemptInfo | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("exam_attempts")
    .select("id, status, started_at, ends_at, exam_packages(id, name, slug, duration_minutes)")
    .eq("id", attemptId)
    .maybeSingle();
  if (!data) return null;
  const pkg = (data as unknown as { exam_packages: ExamAttemptInfo["package"] }).exam_packages;
  return { ...(data as unknown as ExamAttemptInfo), package: pkg };
}

export async function getReview(attemptId: string): Promise<ReviewPayload | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_exam_review", { p_attempt_id: attemptId });
  if (error || !data) return null;
  return data as unknown as ReviewPayload;
}

export async function getHistory(userId: string): Promise<HistoryItem[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("exam_attempts")
    .select(
      "id, package_id, status, started_at, submitted_at, exam_packages(name), exam_results(total_score, score_twk, score_tiu, score_tkp, passed)",
    )
    .eq("user_id", userId)
    .order("started_at", { ascending: false });

  if (!data) return [];

  return data.map((row) => {
    const r = row as unknown as {
      id: string;
      package_id: string;
      status: HistoryItem["status"];
      started_at: string;
      submitted_at: string | null;
      exam_packages: { name: string } | null;
      exam_results: {
        total_score: number;
        score_twk: number;
        score_tiu: number;
        score_tkp: number;
        passed: boolean;
      } | null;
    };
    return {
      attempt_id: r.id,
      package_id: r.package_id,
      package_name: r.exam_packages?.name ?? "—",
      status: r.status,
      total_score: r.exam_results?.total_score ?? null,
      score_twk: r.exam_results?.score_twk ?? null,
      score_tiu: r.exam_results?.score_tiu ?? null,
      score_tkp: r.exam_results?.score_tkp ?? null,
      passed: r.exam_results?.passed ?? null,
      started_at: r.started_at,
      submitted_at: r.submitted_at,
    };
  });
}

export async function getDashboardStats(userId: string) {
  const supabase = await createClient();
  const [{ count: totalPackages }, { data: results }] = await Promise.all([
    supabase
      .from("exam_packages")
      .select("id", { count: "exact", head: true })
      .eq("status", "published"),
    supabase
      .from("exam_results")
      .select("total_score, passed, computed_at, package_id")
      .eq("user_id", userId)
      .order("computed_at", { ascending: true }),
  ]);

  const rows = results ?? [];
  const scores = rows.map((r) => Number(r.total_score));
  const best = scores.length ? Math.max(...scores) : 0;
  const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
  const passedCount = rows.filter((r) => r.passed).length;

  return {
    totalAttempts: rows.length,
    totalPackages: totalPackages ?? 0,
    best,
    avg,
    passedCount,
    progress: rows.map((r, i) => ({ index: i + 1, score: Number(r.total_score) })),
  };
}