import type { Metadata } from "next";
import Link from "next/link";
import { listPublishedPackages } from "@/lib/queries/peserta";
import { Badge, Card, EmptyState } from "@/components/ui";

export const metadata: Metadata = { title: "Paket Tryout" };

const CATEGORY_LABELS: Record<string, string> = {
  TWK: "Tes Wawasan Kebangsaan",
  TIU: "Tes Intelegensia Umum",
  TKP: "Tes Karakteristik Pribadi",
};

export default async function PaketPage() {
  const packages = await listPublishedPackages();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="hd font-extrabold text-2xl">Paket Tryout</h1>
        <p className="text-slate-500">Pilih paket dan mulai kerjakan seperti ujian aslinya.</p>
      </div>

      {packages.length ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {packages.map((p) => (
            <Card key={p.id} className="p-6 flex flex-col">
              <div className="flex items-start justify-between gap-2 mb-2">
                <h3 className="hd font-extrabold text-lg">{p.name}</h3>
                <Badge tone={p.access_type === "free" ? "green" : "amber"}>
                  {p.access_type === "free" ? "Gratis" : "Berbayar"}
                </Badge>
              </div>
              <p className="text-slate-500 text-sm mb-4">
                {p.question_count} soal • {p.duration_minutes} menit
                {p.max_attempts > 0 ? ` • maks ${p.max_attempts}x` : " • bebas"}
              </p>
              <div className="flex flex-wrap gap-2 mb-6">
                {p.category_counts.map((c) => (
                  <span
                    key={c.category_code}
                    className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#EEF3FF] text-[#1E4FD8]"
                    title={CATEGORY_LABELS[c.category_code]}
                  >
                    {c.category_code} {c.total}
                  </span>
                ))}
              </div>
              <Link
                href={`/paket/${p.slug}`}
                className="hd mt-auto bg-[#FFB020] text-[#0B1530] font-bold px-6 py-3 rounded-xl hover:brightness-105 text-center"
              >
                Lihat & Mulai →
              </Link>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-6">
          <EmptyState title="Belum ada paket tryout" hint="Paket yang dipublikasikan admin akan tampil di sini." />
        </Card>
      )}
    </div>
  );
}