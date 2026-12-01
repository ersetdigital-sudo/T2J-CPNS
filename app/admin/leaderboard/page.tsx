import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getLeaderboard, listAllPackages } from "@/lib/queries/admin";
import { Card, CardHeader, EmptyState } from "@/components/ui";
import { IconMedal } from "@/components/admin/icons";
import { formatDate, formatNumber } from "@/lib/format";

export const metadata: Metadata = { title: "Leaderboard" };
export const dynamic = "force-dynamic";

export default async function AdminLeaderboardPage({
  searchParams,
}: {
  searchParams: Promise<{ packageId?: string }>;
}) {
  await requireAdmin("leaderboard.read");
  const sp = await searchParams;

  const [rows, packages] = await Promise.all([
    getLeaderboard({ packageId: sp.packageId, limit: 100 }),
    listAllPackages(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="hd font-extrabold text-2xl">Leaderboard</h1>
        <p className="text-slate-500">Ranking berdasarkan nilai terbaik tiap peserta (tanpa duplikat).</p>
      </div>

      <Card className="p-5">
        <form className="flex flex-wrap items-end gap-3" action="/admin/leaderboard" method="get">
          <div className="flex-1 min-w-[220px]">
            <select name="packageId" defaultValue={sp.packageId ?? ""} className="inp !mt-0">
              <option value="">Semua paket</option>
              {packages.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <button className="hd rounded-xl px-5 py-2.5 font-bold text-sm bg-[#1E4FD8] text-white">
            Terapkan
          </button>
        </form>
      </Card>

      <Card className="p-6">
        <CardHeader title="Peringkat" subtitle={`${rows.length} peserta`} />
        {rows.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F3F5FA] text-slate-500">
                <tr>
                  <th className="text-left font-semibold px-3 py-3 w-16">#</th>
                  <th className="text-left font-semibold px-3 py-3">Peserta</th>
                  <th className="text-left font-semibold px-3 py-3">Paket</th>
                  <th className="text-right font-semibold px-3 py-3">Nilai</th>
                  <th className="text-left font-semibold px-3 py-3">Tanggal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((r, i) => (
                  <tr key={r.user_id} className={i < 3 ? "bg-[#FFF7E6]" : ""}>
                    <td className="px-3 py-3">
                      {i < 3 ? (
                        <IconMedal rank={i + 1} className="h-6 w-6" />
                      ) : (
                        <span className="hd font-extrabold text-lg text-slate-400">{i + 1}</span>
                      )}
                    </td>
                    <td className="px-3 py-3 font-semibold">{r.name}</td>
                    <td className="px-3 py-3 text-slate-500">{r.package_name}</td>
                    <td className="px-3 py-3 text-right hd font-extrabold">{formatNumber(r.score)}</td>
                    <td className="px-3 py-3 text-slate-500 whitespace-nowrap">{formatDate(r.at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="Belum ada data peringkat" />
        )}
      </Card>
    </div>
  );
}