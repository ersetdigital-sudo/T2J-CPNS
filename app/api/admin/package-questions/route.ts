import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  await requireAdmin("packages.read");
  const supabase = await createClient();
  const { searchParams } = new URL(request.url);
  const packageId = searchParams.get("packageId");
  const selected = searchParams.get("selected");

  if (selected === "1" && packageId) {
    const { data } = await supabase
      .from("exam_package_questions")
      .select("question_id")
      .eq("package_id", packageId);
    return NextResponse.json({ selected: (data ?? []).map((r) => r.question_id) });
  }

  const { data } = await supabase
    .from("questions")
    .select("id, question_text, is_active, question_categories(code)")
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .limit(500);

  const items = (data ?? []).map((q) => {
    const row = q as unknown as {
      id: string;
      question_text: string;
      question_categories: { code: string } | null;
    };
    return { id: row.id, question_text: row.question_text, category_code: row.question_categories?.code ?? "—" };
  });

  return NextResponse.json({ items });
}