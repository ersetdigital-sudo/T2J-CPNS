import { NextResponse } from "next/server";
import { authorizeApi } from "@/lib/auth";
import { createRequestClient } from "@/lib/supabase/server";
import { buildTemplateWorkbook } from "@/lib/import/template";

export async function GET(request: Request) {
  const supabase = await createRequestClient(request);
  const auth = await authorizeApi(supabase, "questions.read");
  if ("response" in auth) return auth.response;

  const buf = await buildTemplateWorkbook();

  return new NextResponse(new Uint8Array(buf), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": 'attachment; filename="template-soal-skdready.xlsx"',
      "Cache-Control": "no-store",
    },
  });
}