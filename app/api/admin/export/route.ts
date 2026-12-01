import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { listAllResults } from "@/lib/queries/admin";

function csvEscape(v: unknown): string {
  const s = String(v ?? "");
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export async function GET(request: Request) {
  await requireAdmin("results.export");
  const { searchParams } = new URL(request.url);
  const { items } = await listAllResults({
    search: searchParams.get("search") ?? undefined,
    packageId: searchParams.get("packageId") ?? undefined,
    limit: 5000,
    offset: 0,
  });

  const header = ["Nama", "Paket", "TWK", "TIU", "TKP", "Total", "Status", "Tanggal"];
  const rows = items.map((r) => [
    r.name,
    r.package_name,
    r.score_twk,
    r.score_tiu,
    r.score_tkp,
    r.total_score,
    r.passed ? "Lulus" : "Belum",
    new Date(r.computed_at).toLocaleString("id-ID"),
  ]);

  const csv = [header, ...rows].map((row) => row.map(csvEscape).join(",")).join("\n");

  return new NextResponse("\uFEFF" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="hasil-tryout-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}