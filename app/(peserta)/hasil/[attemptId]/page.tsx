import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getAttempt, getResult } from "@/lib/queries/peserta";
import { createClient } from "@/lib/supabase/server";
import { Badge, Card } from "@/components/ui";
import { formatDuration, formatNumber, percent } from "@/lib/format";
import type { ExamResult } from "@/types/database";

export const metadata: Metadata = { title: "Hasil Ujian" };

const CATEGORY_NAMES: Record<string, string> = {
  TWK: "Tes Wawasan Kebangsaan",
  TIU: "Tes Intelegensia Umum",
  TKP: "Tes Karakteristik Pribadi",
};

export default async function HasilPage({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const { attemptId } = await params;
  const user = await requireUser(`/hasil/${attemptId}`);

  const attempt = await getAttempt(attemptId);
  if (!attempt) notFound();

  // If still in progress and deadline passed, force submit
  let result = await getResult(attemptId);
  if (!result) {
    const supabase = await createClient();
    await supabase.rpc("submit_exam", { p_attempt_id: attemptId });
    result = await getResult(attemptId);
  }
  if (!result) notFound();

  const supabase = await createClient();
  const { data: pkg } = await supabase
    .from("exam_packages")
    .select("passing_grade_twk, passing_grade_tiu, passing_grade_tkp, total_passing_grade, show_explanation_after")
    .eq("id", result.package_id)
    .single();

  const r = result as ExamResult;
  const cats = [
    { code: "TWK", score: Number(r.score_twk), max: Number(r.max_twk), pg: Number(pkg?.passing_grade_twk ?? 0) },
    { code: "TIU", score: Number(r.score_tiu), max: Number(r.max_tiu), pg: Number(pkg?.passing_grade_tiu ?? 0) },
    { code: "TKP", score: Number(r.score_tkp), max: Number(r.max_tkp), pg: Number(pkg?.passing_grade_tkp ?? 0) },
  ];
  const totalPg = Number(pkg?.total_passing_grade ?? 0);
  const canReview = pkg?.show_explanation_after !== "never";

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="text-center">
        <p className="text-sm text-slate-500">Hasil Tryout</p>
        <h1 className="hd font-extrabold text-3xl">{user.profile?.full_name || "Peserta"}</h1>
        <p className="text-slate-500">{attempt.package?.name}</p>
        <div className="mt-3 flex justify-center">
          {r.passed ? (
            <Badge tone="green">🎉 Memenuhi passing grade</Badge>
          ) : (
            <Badge tone="red">Belum memenuhi passing grade</Badge>
          )}
        </div>
      </div>

      <Card className="overflow-hidden">
        <div>
          {cats.map((c) => {
            const ok = c.score >= c.pg;
            return (
              <div key={c.code} className="flex items-center justify-between gap-4 px-6 py-5 border-b border-slate-100">
                <div>
                  <div className="hd font-bold text-lg flex items-center gap-2">
                    {c.code}
                    {ok ? <span className="text-emerald-600 text-sm">✓</span> : <span className="text-red-500 text-sm">✗</span>}
                  </div>
                  <div className="text-sm text-slate-500">
                    {CATEGORY_NAMES[c.code]} • PG {formatNumber(c.pg)}
                  </div>
                </div>
                <div className="hd font-extrabold text-3xl whitespace-nowrap">
                  {formatNumber(c.score)}
                  <span className="text-base font-medium text-slate-400"> / {formatNumber(c.max)}</span>
                </div>
              </div>
            );
          })}
        </div>
        <div className="bg-[#0B1530] text-white flex items-center justify-between px-6 py-5">
          <div>
            <span className="hd font-bold text-lg">Total</span>
            <span className="block text-xs text-white/50">Passing grade {formatNumber(totalPg)}</span>
          </div>
          <span className="hd font-extrabold text-4xl">
            {formatNumber(r.total_score)}
            <span className="text-base font-medium text-white/50"> / {formatNumber(r.max_total)}</span>
          </span>
        </div>
      </Card>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="p-4 text-center">
          <p className="text-xs text-slate-500">Benar</p>
          <p className="hd font-extrabold text-2xl text-emerald-600">{r.correct_count}</p>
        </Card>
        <Card className="p-4 text-center">
          <p className="text-xs text-slate-500">Salah</p>
          <p className="hd font-extrabold text-2xl text-red-500">{r.wrong_count}</p>
        </Card>
        <Card className="p-4 text-center">
          <p className="text-xs text-slate-500">Kosong</p>
          <p className="hd font-extrabold text-2xl text-slate-500">{r.empty_count}</p>
        </Card>
        <Card className="p-4 text-center">
          <p className="text-xs text-slate-500">Pencapaian</p>
          <p className="hd font-extrabold text-2xl">{percent(Number(r.total_score), Number(r.max_total))}%</p>
        </Card>
      </div>

      <p className="text-center text-sm text-slate-500">
        Waktu pengerjaan {formatDuration(r.duration_seconds)}
      </p>

      <div className="flex flex-wrap gap-3 justify-center">
        {canReview ? (
          <Link href={`/review/${attemptId}`} className="hd bg-[#1E4FD8] text-white rounded-xl px-6 py-3 font-bold">
            Lihat Pembahasan
          </Link>
        ) : null}
        <Link href="/riwayat" className="hd border bg-white rounded-xl px-6 py-3 font-bold">
          Riwayat Ujian
        </Link>
        <Link href="/paket" className="hd border bg-white rounded-xl px-6 py-3 font-bold">
          Paket Lain
        </Link>
      </div>
    </div>
  );
}

export const dynamic = "force-dynamic";