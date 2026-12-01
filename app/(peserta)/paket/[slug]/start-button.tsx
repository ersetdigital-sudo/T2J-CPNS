"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, Spinner } from "@/components/ui";

export function StartExamButton({ packageId, hasActive }: { packageId: string; hasActive: boolean }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const start = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/exam/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packageId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Gagal memulai ujian");
        setLoading(false);
        return;
      }
      startTransition(() => router.push(`/ujian/${data.attemptId}`));
    } catch {
      setError("Koneksi bermasalah. Coba lagi.");
      setLoading(false);
    }
  };

  const busy = loading || pending;

  return (
    <div className="space-y-3">
      <Button onClick={start} variant="accent" className="w-full !py-3.5 text-base" disabled={busy}>
        {busy ? <Spinner /> : null}
        {hasActive ? "Lanjutkan Ujian" : "Mulai Ujian"}
      </Button>
      {error ? <p className="text-sm text-red-600 text-center">{error}</p> : null}
    </div>
  );
}

export function ConfirmStart({ packageId, hasActive, questionCount, duration }: {
  packageId: string;
  hasActive: boolean;
  questionCount: number;
  duration: number;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)} variant="accent" className="w-full !py-3.5 text-base">
        {hasActive ? "Lanjutkan Ujian" : "Mulai Ujian"}
      </Button>
      {open ? (
        <div className="fixed inset-0 bg-black/50 grid place-items-center p-4 z-50" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
          <Card className="p-7 w-full max-w-md">
            <h2 className="hd font-extrabold text-xl mb-1">Mulai sekarang?</h2>
            <p className="text-slate-500 text-sm mb-5">
              {questionCount} soal • {duration} menit
            </p>
            <ul className="text-sm text-slate-600 space-y-1 mb-6 list-disc pl-5">
              <li>Timer berjalan dari sisi server dan tidak bisa dijeda.</li>
              <li>Jawaban tersimpan otomatis ke server.</li>
              <li>Ujian berakhir otomatis saat waktu habis.</li>
            </ul>
            <div className="flex gap-3">
              <Button variant="ghost" className="flex-1" onClick={() => setOpen(false)}>
                Batal
              </Button>
              <div className="flex-1">
                <StartExamButton packageId={packageId} hasActive={hasActive} />
              </div>
            </div>
          </Card>
        </div>
      ) : null}
    </>
  );
}