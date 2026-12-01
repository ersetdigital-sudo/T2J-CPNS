import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { listAllPackages, listAllResults } from "@/lib/queries/admin";
import { Badge, Button, Card, CardHeader, Select } from "@/components/ui";
import { IconDownload } from "@/components/admin/icons";
import { formatDate, formatNumber } from "@/lib/format";
import Link from "next/link";

export const metadata: Metadata = { title: "Hasil Ujian" };
export const dynamic = "force-dynamic";

export default async function AdminHasilPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; packageId?: string }>;
}) {
  await requireAdmin("results.read");
  const sp = await searchParams;

  const [{ items, total }, packages] = await Promise.all([
    listAllResults({ search: sp.search, packageId: sp.packageId, limit: 100, offset: 0 }),
    listAllPackages(),
  ]);

  const exportParams = new URLSearchParams();
  if (sp.search) exportParams.set("search", sp.search);
  if (sp.packageId) exportParams.set("packageId", sp.packageId);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="hd font-extrabold text-2xl">Hasil Ujian</h1>
          <p className="text-slate-500">{total} hasil tercatat.</p>
        </div>
        <Link
          href={`/api/admin/export?${exportParams.toString()}`}
          className="hd inline-flex items-center gap-2 rounded-xl bg-[#1E4FD8] px-5 py-2.5 text-sm font-bold text-white hover:brightness-110"
        >
          <IconDownload className="h-4 w-4" />
          Export CSV
        </Link>
      </div>

      <Card className="p-6">
        <CardHeader title="Filter" />
        <form className="grid sm:grid-cols-3 gap-3" action="/admin/hasil" method="get">
          <input
            name="search"
            defaultValue={sp.search ?? ""}
            placeholder="Cari nama peserta…"
            className="inp !mt-0"
          />
          <Select name="packageId" defaultValue={sp.packageId ?? ""} className="!mt-0">
            <option value="">Semua paket</option>
            {packages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </Select>
          <Button type="submit">Terapkan</Button>
        </form>
      </Card>

      <Card className="p-6 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#F3F5FA] text-slate-500">
              <tr>
                <th className="text-left font-semibold px-3 py-3">Nama</th>
                <th className="text-left font-semibold px-3 py-3">Paket</th>
                <th className="text-right font-semibold px-3 py-3">TWK</th>
                <th className="text-right font-semibold px-3 py-3">TIU</th>
                <th className="text-right font-semibold px-3 py-3">TKP</th>
                <th className="text-right font-semibold px-3 py-3">Total</th>
                <th className="text-center font-semibold px-3 py-3">Status</th>
                <th className="text-left font-semibold px-3 py-3">Tanggal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.map((r) => (
                <tr key={r.attempt_id} className="hover:bg-slate-50">
                  <td className="px-3 py-3 font-semibold">{r.name}</td>
                  <td className="px-3 py-3 text-slate-500">{r.package_name}</td>
                  <td className="px-3 py-3 text-right">{formatNumber(r.score_twk)}</td>
                  <td className="px-3 py-3 text-right">{formatNumber(r.score_tiu)}</td>
                  <td className="px-3 py-3 text-right">{formatNumber(r.score_tkp)}</td>
                  <td className="px-3 py-3 text-right hd font-extrabold">{formatNumber(r.total_score)}</td>
                  <td className="px-3 py-3 text-center">
                    <Badge tone={r.passed ? "green" : "red"}>{r.passed ? "Lulus" : "Belum"}</Badge>
                  </td>
                  <td className="px-3 py-3 text-slate-500 whitespace-nowrap">{formatDate(r.computed_at)}</td>
                </tr>
              ))}
              {!items.length ? (
                <tr>
                  <td colSpan={8} className="px-3 py-10 text-center text-slate-400">
                    Belum ada hasil.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}