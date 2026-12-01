import { NextResponse } from "next/server";
import { createRequestClient } from "@/lib/supabase/server";
import { attemptIdSchema } from "@/lib/validators";

export async function POST(request: Request) {
  const supabase = await createRequestClient(request);
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = attemptIdSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  // submit_exam enforces ownership + idempotency server-side
  const { data, error } = await supabase.rpc("submit_exam", {
    p_attempt_id: parsed.data.attemptId,
  });

  if (error) {
    return NextResponse.json({ error: "Gagal mengirim ujian" }, { status: 500 });
  }

  return NextResponse.json(data);
}