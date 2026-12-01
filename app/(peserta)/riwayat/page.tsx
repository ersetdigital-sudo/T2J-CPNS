import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getHistory } from "@/lib/queries/peserta";
import { Badge, Card, EmptyState } from "@/components/ui";
import { formatDate, formatNumber } from "@/lib/format";

export const metadata: Metadata = { title: "Riwayat Ujian" };

export default async function RiwayatPage() {
  const user = await requireUser();
  const history = await getHistory(user.id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="hd font-extrabold text-2xl">Riwayat Ujian</h1>
        <p className="text-slate-500">Semua percobaan tryout kamu tersimpan permanen.</p>
      </div>

      {history.length ? (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F3F5FA] text-slate-500">
                <tr>
                  <th className="text-left font-semibold px-4 py-3">Paket</th>
                  <th className="text-left font-semibold px-4 py-3">Tanggal</th>
                  <th className="text-right font-semibold px-4 py-3">TWK</th>
                  <th className="text-right font-semibold px-4 py-3">TIU</th>
                  <th className="text-right font-semibold px-4 py-3">TKP</th>
                  <th className="text-right font-semibold px-4 py-3">Total</th>
                  <th className="text-center font-semibold px-4 py-3">Status</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {history.map((h) => (
                  <tr key={h.attempt_id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold">{h.package_name}</td>
                    <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                      {formatDate(h.submitted_at ?? h.started_at)}
                    </td>
                    <td className="px-4 py-3 text-right">{h.score_twk == null ? "—" : formatNumber(h.score_twk)}</td>
                    <td className="px-4 py-3 text-right">{h.score_tiu == null ? "—" : formatNumber(h.score_tiu)}</td>
                    <td className="px-4 py-3 text-right">{h.score_tkp == null ? "—" : formatNumber(h.score_tkp)}</td>
                    <td className="px-4 py-3 text-right hd font-extrabold">
                      {h.total_score == null ? "—" : formatNumber(h.total_score)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {h.status === "in_progress" ? (
                        <Badge tone="amber">Berlangsung</Badge>
                      ) : h.passed ? (
                        <Badge tone="green">Lulus</Badge>
                      ) : (
                        <Badge tone="red">Belum</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      {h.status === "in_progress" ? (
                        <Link href={`/ujian/${h.attempt_id}`} className="font-semibold text-[#1E4FD8]">
                          Lanjutkan
                        </Link>
                      ) : (
                        <span className="flex gap-3 justify-end">
                          <Link href={`/hasil/${h.attempt_id}`} className="font-semibold text-[#1E4FD8]">
                            Hasil
                          </Link>
                          <Link href={`/review/${h.attempt_id}`} className="font-semibold text-[#1E4FD8]">
                            Review
                          </Link>
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <Card className="p-6">
          <EmptyState title="Belum ada riwayat" hint="Kerjakan tryout pertamamu." />
        </Card>
      )}
    </div>
  );
}