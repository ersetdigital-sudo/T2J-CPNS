import { NextResponse } from "next/server";
import { createRequestClient } from "@/lib/supabase/server";
import { answerSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const supabase = await createRequestClient(request);
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = answerSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }
  const { attemptId, questionId, selectedOptionId, isFlagged } = parsed.data;

  // Verify ownership + that the attempt is still open and not past its deadline
  const { data: attempt } = await supabase
    .from("exam_attempts")
    .select("id, status, ends_at")
    .eq("id", attemptId)
    .maybeSingle();

  if (!attempt || attempt.status !== "in_progress") {
    return NextResponse.json({ error: "Ujian tidak aktif" }, { status: 403 });
  }
  if (new Date(attempt.ends_at).getTime() <= Date.now()) {
    return NextResponse.json({ error: "Waktu habis", expired: true }, { status: 409 });
  }

  const { error } = await supabase.from("exam_answers").upsert(
    {
      attempt_id: attemptId,
      question_id: questionId,
      selected_option_id: selectedOptionId,
      is_flagged: isFlagged,
      answered_at: new Date().toISOString(),
    },
    { onConflict: "attempt_id,question_id" },
  );

  if (error) return NextResponse.json({ error: "Gagal menyimpan jawaban" }, { status: 500 });
  return NextResponse.json({ ok: true });
}