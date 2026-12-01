import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getDashboardStats, getHistory } from "@/lib/queries/peserta";
import { Card, CardHeader, EmptyState, StatCard } from "@/components/ui";
import { formatDate, formatNumber } from "@/lib/format";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const user = await requireUser();
  const [stats, history] = await Promise.all([
    getDashboardStats(user.id),
    getHistory(user.id),
  ]);

  const recent = history.slice(0, 5);
  const passRate = stats.totalAttempts
    ? Math.round((stats.passedCount / stats.totalAttempts) * 100)
    : 0;
  const maxProgress = Math.max(1, ...stats.progress.map((p) => p.score));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="hd font-extrabold text-2xl">
          Halo, {user.profile?.full_name || "Peserta"} 👋
        </h1>
        <p className="text-slate-500">Ringkasan progres tryout SKD kamu.</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Tryout" value={stats.totalAttempts} hint={`${stats.totalPackages} paket tersedia`} />
        <StatCard label="Nilai Tertinggi" value={formatNumber(stats.best)} hint="dari semua percobaan" tone="green" />
        <StatCard label="Rata-rata" value={formatNumber(stats.avg)} hint="semua kategori" tone="amber" />
        <StatCard label="Simulasi Lulus" value={`${passRate}%`} hint={`${stats.passedCount} kali lulus`} tone={passRate >= 50 ? "green" : "red"} />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="p-6 lg:col-span-2">
          <CardHeader title="Grafik Perkembangan Nilai" subtitle="Total skor tiap percobaan" />
          {stats.progress.length ? (
            <div className="flex items-end gap-2 h-48">
              {stats.progress.map((p) => (
                <div key={p.index} className="flex-1 flex flex-col items-center gap-2 group">
                  <span className="text-[10px] font-semibold text-slate-400 opacity-0 group-hover:opacity-100">
                    {p.score}
                  </span>
                  <div
                    className="w-full rounded-t-lg bg-[#1E4FD8] transition-all hover:bg-[#1640B5]"
                    style={{ height: `${Math.max(4, (p.score / maxProgress) * 160)}px` }}
                    title={`Percobaan ${p.index}: ${p.score}`}
                  />
                  <span className="text-[10px] text-slate-400">{p.index}</span>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="Belum ada data nilai" hint="Kerjakan tryout pertamamu untuk melihat grafik." />
          )}
        </Card>

        <Card className="p-6">
          <CardHeader title="Rekomendasi Latihan" />
          <div className="space-y-3">
            {stats.totalAttempts === 0 ? (
              <p className="text-sm text-slate-500">
                Mulai dengan satu paket simulasi SKD untuk mengukur kemampuan awalmu.
              </p>
            ) : stats.avg < 200 ? (
              <p className="text-sm text-slate-500">
                Rata-rata masih di bawah target. Fokus latihan TIU dan TKP.
              </p>
            ) : (
              <p className="text-sm text-slate-500">
                Performa bagus. Coba tingkatkan ketepatan waktu pengerjaan.
              </p>
            )}
            <Link
              href="/paket"
              className="hd block w-full text-center rounded-xl px-5 py-2.5 font-bold text-sm bg-[#FFB020] text-[#0B1530] hover:brightness-105"
            >
              Lihat Paket Tryout
            </Link>
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <CardHeader
          title="Riwayat Terakhir"
          action={
            <Link href="/riwayat" className="text-sm font-semibold text-[#1E4FD8]">
              Lihat semua
            </Link>
          }
        />
        {recent.length ? (
          <div className="divide-y divide-slate-100">
            {recent.map((h) => (
              <div key={h.attempt_id} className="flex items-center justify-between gap-4 py-3">
                <div>
                  <p className="font-semibold">{h.package_name}</p>
                  <p className="text-xs text-slate-400">{formatDate(h.submitted_at ?? h.started_at)}</p>
                </div>
                <div className="text-right">
                  <p className="hd font-extrabold text-lg">{formatNumber(h.total_score)}</p>
                  {h.passed === null ? (
                    <span className="text-xs text-slate-400">belum selesai</span>
                  ) : h.passed ? (
                    <span className="text-xs font-semibold text-emerald-600">Lulus</span>
                  ) : (
                    <span className="text-xs font-semibold text-red-500">Belum lulus</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <EmptyState title="Belum ada riwayat" hint="Hasil tryout akan muncul di sini." />
        )}
      </Card>
    </div>
  );
}