import { NextResponse } from "next/server";
import { z } from "zod";
import { createRequestClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const bodySchema = z.object({ packageId: z.string().uuid() });

export async function POST(request: Request) {
  const supabase = await createRequestClient(request);
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }
  const { packageId } = parsed.data;

  const { data: pkg } = await supabase
    .from("exam_packages")
    .select("id, duration_minutes, max_attempts, status, access_type")
    .eq("id", packageId)
    .maybeSingle();

  if (!pkg || pkg.status !== "published") {
    return NextResponse.json({ error: "Paket tidak tersedia" }, { status: 404 });
  }

  // Resume an in-progress attempt if one exists
  const { data: active } = await supabase
    .from("exam_attempts")
    .select("id, ends_at, status")
    .eq("user_id", user.id)
    .eq("package_id", packageId)
    .eq("status", "in_progress")
    .maybeSingle();

  if (active) {
    if (new Date(active.ends_at).getTime() <= Date.now()) {
      await supabase.rpc("submit_exam", { p_attempt_id: active.id });
    } else {
      return NextResponse.json({ attemptId: active.id, resumed: true });
    }
  }

  // Enforce max attempts (0 = unlimited)
  if (pkg.max_attempts > 0) {
    const { count } = await supabase
      .from("exam_attempts")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("package_id", packageId);
    if ((count ?? 0) >= pkg.max_attempts) {
      return NextResponse.json(
        { error: "Batas percobaan untuk paket ini sudah tercapai." },
        { status: 403 },
      );
    }
  }

  // Build the question-order snapshot server-side (participants cannot read the map)
  const admin = createAdminClient();
  const { data: links } = await admin
    .from("exam_package_questions")
    .select("question_id, position")
    .eq("package_id", packageId)
    .order("position", { ascending: true });

  const order = (links ?? []).map((l) => l.question_id);
  if (order.length === 0) {
    return NextResponse.json({ error: "Paket belum punya soal" }, { status: 400 });
  }

  const { count: priorCount } = await admin
    .from("exam_attempts")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("package_id", packageId);

  const now = new Date();
  const endsAt = new Date(now.getTime() + pkg.duration_minutes * 60_000);

  const { data: attempt, error } = await admin
    .from("exam_attempts")
    .insert({
      user_id: user.id,
      package_id: packageId,
      attempt_no: (priorCount ?? 0) + 1,
      status: "in_progress",
      started_at: now.toISOString(),
      ends_at: endsAt.toISOString(),
    })
    .select("id")
    .single();

  if (error || !attempt) {
    return NextResponse.json({ error: "Gagal memulai ujian" }, { status: 500 });
  }

  await admin.from("exam_sessions").insert({
    attempt_id: attempt.id,
    question_order: order,
    current_index: 0,
  });

  return NextResponse.json({ attemptId: attempt.id, resumed: false });
}