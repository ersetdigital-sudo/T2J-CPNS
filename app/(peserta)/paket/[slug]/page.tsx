import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getActiveAttempt, getPackageBySlug } from "@/lib/queries/peserta";
import { createClient } from "@/lib/supabase/server";
import { Badge, Card, CardHeader } from "@/components/ui";
import { ConfirmStart } from "./start-button";
import { formatNumber } from "@/lib/format";

export const metadata: Metadata = { title: "Detail Paket" };

const CATEGORY_LABELS: Record<string, string> = {
  TWK: "Tes Wawasan Kebangsaan",
  TIU: "Tes Intelegensia Umum",
  TKP: "Tes Karakteristik Pribadi",
};

export default async function PaketDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await requireUser(`/paket/${slug}`);

  const pkg = await getPackageBySlug(slug);
  if (!pkg || pkg.status !== "published") notFound();

  const supabase = await createClient();
  const [{ data: links }, active, { data: results }] = await Promise.all([
    supabase
      .from("exam_package_questions")
      .select("question_id, questions(category_id, question_categories(code, name))")
      .eq("package_id", pkg.id),
    getActiveAttempt(user.id, pkg.id),
    supabase
      .from("exam_results")
      .select("total_score, passed, computed_at")
      .eq("user_id", user.id)
      .eq("package_id", pkg.id)
      .order("computed_at", { ascending: false })
      .limit(1),
  ]);

  const counts = new Map<string, { name: string; total: number }>();
  for (const l of (links ?? []) as unknown as Array<{
    questions: { question_categories: { code: string; name: string } | null } | null;
  }>) {
    const cat = l.questions?.question_categories;
    if (!cat) continue;
    const cur = counts.get(cat.code) ?? { name: cat.name, total: 0 };
    cur.total += 1;
    counts.set(cat.code, cur);
  }
  const order = ["TWK", "TIU", "TKP"];
  const categoryCounts = [...counts.entries()]
    .map(([code, v]) => ({ code, ...v }))
    .sort((a, b) => order.indexOf(a.code) - order.indexOf(b.code));

  const questionCount = (links ?? []).length;
  const lastResult = results?.[0] ?? null;
  const activeDeadlineOk =
    active && new Date(active.ends_at).getTime() > Date.now() ? active : null;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <Link href="/paket" className="text-sm font-semibold text-[#1E4FD8]">
        ← Kembali ke daftar paket
      </Link>

      <Card className="p-7">
        <div className="flex items-start justify-between gap-3 mb-3">
          <h1 className="hd font-extrabold text-2xl">{pkg.name}</h1>
          <Badge tone={pkg.access_type === "free" ? "green" : "amber"}>
            {pkg.access_type === "free" ? "Gratis" : "Berbayar"}
          </Badge>
        </div>
        <p className="text-slate-500 mb-6">{pkg.description}</p>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-[#F3F5FA] rounded-xl p-4">
            <p className="text-xs font-semibold text-slate-500">Jumlah Soal</p>
            <p className="hd font-extrabold text-2xl">{questionCount}</p>
          </div>
          <div className="bg-[#F3F5FA] rounded-xl p-4">
            <p className="text-xs font-semibold text-slate-500">Durasi</p>
            <p className="hd font-extrabold text-2xl">{pkg.duration_minutes}<span className="text-sm font-medium"> mnt</span></p>
          </div>
          <div className="bg-[#F3F5FA] rounded-xl p-4">
            <p className="text-xs font-semibold text-slate-500">Percobaan</p>
            <p className="hd font-extrabold text-2xl">{pkg.max_attempts > 0 ? `${pkg.max_attempts}x` : "∞"}</p>
          </div>
        </div>

        <div className="mb-6">
          <p className="text-xs font-semibold text-slate-500 mb-2">Komposisi kategori</p>
          <div className="flex flex-wrap gap-2">
            {categoryCounts.map((c) => (
              <span key={c.code} className="text-xs font-semibold px-3 py-1.5 rounded-full bg-[#EEF3FF] text-[#1E4FD8]" title={CATEGORY_LABELS[c.code]}>
                {c.code} · {c.total} soal
              </span>
            ))}
          </div>
        </div>

        <div className="bg-[#FFF7E6] border border-[#FFD98A] rounded-xl px-4 py-3 text-sm mb-6">
          <b>Passing grade:</b> TWK {formatNumber(pkg.passing_grade_twk)} • TIU {formatNumber(pkg.passing_grade_tiu)} • TKP {formatNumber(pkg.passing_grade_tkp)} • Total {formatNumber(pkg.total_passing_grade)}
        </div>

        {lastResult ? (
          <p className="text-sm text-slate-500 mb-4">
            Nilai terakhir: <b className="text-[#0B1530]">{formatNumber(lastResult.total_score)}</b>{" "}
            {lastResult.passed ? (
              <span className="text-emerald-600 font-semibold">• Lulus</span>
            ) : (
              <span className="text-red-500 font-semibold">• Belum lulus</span>
            )}
          </p>
        ) : null}

        <ConfirmStart
          packageId={pkg.id}
          hasActive={!!activeDeadlineOk}
          questionCount={questionCount}
          duration={pkg.duration_minutes}
        />
      </Card>

      <Card className="p-6">
        <CardHeader title="Aturan penilaian (simulasi SKD)" />
        <ul className="text-sm text-slate-600 space-y-1 list-disc pl-5">
          <li>TWK: benar = 5, salah/kosong = 0.</li>
          <li>TIU: benar = 5, salah/kosong = 0.</li>
          <li>TKP: setiap pilihan punya bobot 1–5.</li>
          <li>Nilai dihitung di server setelah ujian dikumpulkan.</li>
        </ul>
      </Card>
    </div>
  );
}