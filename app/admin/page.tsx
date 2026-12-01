import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getAdminOverview } from "@/lib/queries/admin";
import { Card, CardHeader, EmptyState, StatCard } from "@/components/ui";
import { formatDate, formatNumber } from "@/lib/format";

export const metadata: Metadata = { title: "Admin Overview" };
export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  await requireAdmin();
  const o = await getAdminOverview();
  const maxDay = Math.max(1, ...o.attemptsByDay.map((d) => d.count));
  const maxDist = Math.max(1, ...o.scoreDistribution.map((d) => d.count));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="hd font-extrabold text-2xl">Overview</h1>
        <p className="text-slate-500">Statistik dan aktivitas T2J CPNS.</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Peserta" value={o.totalParticipants} hint={`${o.activeParticipants} aktif`} />
        <StatCard label="Paket Tryout" value={o.totalPackages} hint={`${o.publishedPackages} published`} tone="amber" />
        <StatCard label="Total Pengerjaan" value={o.totalAttempts} hint="semua percobaan" tone="slate" />
        <StatCard label="Rata-rata Nilai" value={formatNumber(o.avgScore)} hint={`${o.passRate}% lulus`} tone={o.passRate >= 50 ? "green" : "red"} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <CardHeader title="Aktivitas Ujian (14 hari)" />
          {o.attemptsByDay.length ? (
            <div className="flex items-end gap-2 h-44">
              {o.attemptsByDay.map((d) => (
                <div key={d.day} className="flex-1 flex flex-col items-center gap-1 group">
                  <span className="text-[10px] font-semibold text-slate-400 opacity-0 group-hover:opacity-100">{d.count}</span>
                  <div
                    className="w-full rounded-t bg-[#1E4FD8]"
                    style={{ height: `${Math.max(4, (d.count / maxDay) * 130)}px` }}
                    title={`${d.day}: ${d.count}`}
                  />
                  <span className="text-[9px] text-slate-400">{d.day.slice(5)}</span>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="Belum ada aktivitas" />
          )}
        </Card>

        <Card className="p-6">
          <CardHeader title="Distribusi Nilai" />
          <div className="space-y-3">
            {o.scoreDistribution.map((d) => (
              <div key={d.bucket}>
                <div className="flex justify-between text-xs text-slate-500 mb-1">
                  <span>{d.bucket}</span>
                  <span>{d.count}</span>
                </div>
                <div className="bar">
                  <i style={{ width: `${(d.count / maxDist) * 100}%`, background: "#FFB020" }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <CardHeader
          title="Aktivitas Terbaru"
          action={
            <Link href="/admin/hasil" className="text-sm font-semibold text-[#1E4FD8]">
              Lihat semua hasil
            </Link>
          }
        />
        {o.recentActivity.length ? (
          <div className="divide-y divide-slate-100">
            {o.recentActivity.map((a) => (
              <div key={a.id} className="flex items-center justify-between py-3 gap-4">
                <div>
                  <p className="font-semibold">{a.name}</p>
                  <p className="text-xs text-slate-400">{a.package_name} • {formatDate(a.at)}</p>
                </div>
                <span className="hd font-extrabold">{a.score == null ? "—" : formatNumber(a.score)}</span>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState title="Belum ada aktivitas" />
        )}
      </Card>
    </div>
  );
}