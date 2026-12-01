import { NextResponse } from "next/server";
import { createRequestClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const supabase = await createRequestClient(request);
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const attemptId = new URL(request.url).searchParams.get("attemptId");
  if (!attemptId) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const { data: attempt } = await supabase
    .from("exam_attempts")
    .select("id, status, ends_at")
    .eq("id", attemptId)
    .maybeSingle();

  if (!attempt) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const expired = new Date(attempt.ends_at).getTime() <= Date.now();

  // Force-submit when the server deadline has passed
  if (expired && attempt.status === "in_progress") {
    await supabase.rpc("submit_exam", { p_attempt_id: attemptId });
  }

  return NextResponse.json({
    server_now: new Date().toISOString(),
    ends_at: attempt.ends_at,
    status: expired ? "submitted" : attempt.status,
    expired,
  });
}