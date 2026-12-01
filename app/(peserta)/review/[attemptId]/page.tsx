import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getReview } from "@/lib/queries/peserta";
import { Badge, Card } from "@/components/ui";
import { cn, formatNumber } from "@/lib/format";

export const metadata: Metadata = { title: "Pembahasan" };
export const dynamic = "force-dynamic";

export default async function ReviewPage({
  params,
}: {
  params: Promise<{ attemptId: string }>;
}) {
  const { attemptId } = await params;
  await requireUser(`/review/${attemptId}`);

  const review = await getReview(attemptId);
  if (!review) notFound();

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <Link href={`/hasil/${attemptId}`} className="text-sm font-semibold text-[#1E4FD8]">
        ← Kembali ke hasil
      </Link>

      <div>
        <h1 className="hd font-extrabold text-2xl">Pembahasan Jawaban</h1>
        <p className="text-slate-500">
          {review.items.length} soal •{" "}
          {review.explanation_allowed ? "pembahasan tersedia" : "pembahasan disembunyikan admin"}
        </p>
      </div>

      {review.items.map((item, i) => {
        const selected = item.options.find((o) => o.id === item.selected_option_id);
        const key = item.options.find((o) => o.is_key);
        const correct = selected && key && selected.id === key.id;
        return (
          <Card key={item.question_id} className="p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="hd font-bold">
                Soal {i + 1}
                <span className="ml-2 text-xs font-semibold px-2.5 py-1 rounded-full bg-[#EEF3FF] text-[#1E4FD8]">
                  {item.category_code}
                </span>
              </div>
              {!selected ? (
                <Badge tone="slate">Tidak dijawab</Badge>
              ) : correct ? (
                <Badge tone="green">Benar</Badge>
              ) : (
                <Badge tone="red">Salah</Badge>
              )}
            </div>

            {item.question_image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="qimg" src={item.question_image_url} alt="Gambar soal" />
            ) : null}
            <p className="leading-relaxed mb-4 whitespace-pre-line">{item.question_text}</p>

            <div className="space-y-2 mb-4">
              {item.options.map((o) => {
                const isSelected = o.id === item.selected_option_id;
                return (
                  <div
                    key={o.id}
                    className={cn(
                      "flex items-start gap-3 rounded-xl border px-4 py-3",
                      o.is_key ? "border-emerald-300 bg-emerald-50" : "border-slate-200 bg-white",
                      isSelected && !o.is_key ? "border-red-300 bg-red-50" : "",
                    )}
                  >
                    <b className="w-6 shrink-0">{o.label}</b>
                    <span className="flex-1">{o.option_text}</span>
                    <span className="text-xs text-slate-500 shrink-0">
                      {o.is_key ? "Kunci" : ""} {isSelected ? "• Jawabanmu" : ""}
                      {item.category_code === "TKP" ? ` • ${formatNumber(o.score)}` : ""}
                    </span>
                  </div>
                );
              })}
            </div>

            {review.explanation_allowed ? (
              item.explanation ? (
                <div className="bg-[#F3F5FA] rounded-xl px-4 py-3 text-sm">
                  <b className="hd block mb-1">Pembahasan</b>
                  <p className="text-slate-600 whitespace-pre-line">{item.explanation}</p>
                  {item.reference ? (
                    <p className="text-xs text-slate-400 mt-2">Referensi: {item.reference}</p>
                  ) : null}
                </div>
              ) : (
                <p className="text-sm text-slate-400">Belum ada pembahasan untuk soal ini.</p>
              )
            ) : null}
          </Card>
        );
      })}
    </div>
  );
}