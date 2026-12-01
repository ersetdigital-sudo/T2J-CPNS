"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LABELS } from "@/lib/constants";
import { cn } from "@/lib/format";
import type { AttemptAnswer, ExamPayload } from "@/types/database";
import { Button, Spinner } from "@/components/ui";

interface Props {
  initial: ExamPayload;
  initialAnswers: AttemptAnswer[];
}

type SaveState = "idle" | "saving" | "saved" | "error";

function formatTimer(endAtMs: number, offsetMs: number) {
  const s = Math.max(0, Math.round((endAtMs - (Date.now() + offsetMs)) / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const text = (h ? `${h}:` : "") + `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  return { text, urgent: s < 300, done: s <= 0 };
}

export function ExamRunner({ initial, initialAnswers }: Props) {
  const router = useRouter();
  const attemptId = initial.attempt.id;
  const questions = initial.questions;

  // server clock offset (client may drift; server_time is authoritative)
  const offsetMs = useMemo(
    () => new Date(initial.server_now).getTime() - Date.now(),
    [initial.server_now],
  );
  const endAtMs = useMemo(() => new Date(initial.attempt.ends_at).getTime(), [initial.attempt.ends_at]);

  const [cur, setCur] = useState(0);
  const [ansMap, setAnsMap] = useState<Record<string, string | null>>(() => {
    const m: Record<string, string | null> = {};
    for (const a of initialAnswers) m[a.question_id] = a.selected_option_id;
    return m;
  });
  const [flagMap, setFlagMap] = useState<Record<string, boolean>>(() => {
    const m: Record<string, boolean> = {};
    for (const a of initialAnswers) m[a.question_id] = a.is_flagged;
    return m;
  });

  const [timerText, setTimerText] = useState("00:00");
  const [timerUrgent, setTimerUrgent] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [submitting, setSubmitting] = useState(false);
  const [online, setOnline] = useState(true);

  const pendingRef = useRef<Map<string, AttemptAnswer>>(new Map());
  const submittedRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const q = questions[cur];
  const answeredCount = questions.filter((x) => ansMap[x.id] != null).length;

  const flush = useCallback(async () => {
    if (pendingRef.current.size === 0) return;
    const batch = [...pendingRef.current.values()];
    pendingRef.current.clear();
    setSaveState("saving");
    try {
      await Promise.all(
        batch.map((a) =>
          fetch("/api/exam/answer", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              attemptId,
              questionId: a.question_id,
              selectedOptionId: a.selected_option_id,
              isFlagged: a.is_flagged,
            }),
          }).then(async (r) => {
            if (r.status === 409) throw new Error("expired");
            if (!r.ok) throw new Error("failed");
          }),
        ),
      );
      setSaveState("saved");
    } catch (e) {
      // put failed items back for retry
      for (const a of batch) pendingRef.current.set(a.question_id, a);
      setSaveState("error");
      if (e instanceof Error && e.message === "expired") doSubmit(true);
    }
  }, [attemptId]);

  const queueAnswer = useCallback(
    (questionId: string, selectedOptionId: string | null, isFlagged: boolean) => {
      pendingRef.current.set(questionId, {
        question_id: questionId,
        selected_option_id: selectedOptionId,
        is_flagged: isFlagged,
      });
    },
    [],
  );

  const doSubmit = useCallback(
    async (auto = false) => {
      if (submittedRef.current) return;
      submittedRef.current = true;
      setSubmitting(true);
      await flush();
      try {
        const res = await fetch("/api/exam/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ attemptId }),
        });
        if (!res.ok && res.status !== 409) throw new Error("failed");
      } catch {
        // even on failure, deadline forces server-side submit on next heartbeat
      }
      router.replace(`/hasil/${attemptId}`);
    },
    [attemptId, flush, router],
  );

  // periodic autosave + heartbeat to sync with the server clock / deadline
  useEffect(() => {
    const saveInterval = setInterval(() => void flush(), 4000);
    const heartbeat = setInterval(async () => {
      try {
        const res = await fetch(`/api/exam/heartbeat?attemptId=${attemptId}`);
        if (!res.ok) return;
        const data = await res.json();
        setOnline(true);
        if (data.expired) doSubmit(true);
      } catch {
        setOnline(false);
      }
    }, 15000);
    return () => {
      clearInterval(saveInterval);
      clearInterval(heartbeat);
    };
  }, [attemptId, flush, doSubmit]);

  // timer driven by the server offset, never the raw device clock alone
  useEffect(() => {
    const update = () => {
      const t = formatTimer(endAtMs, offsetMs);
      setTimerText(t.text);
      setTimerUrgent(t.urgent);
      if (t.done) doSubmit(true);
    };
    update();
    timerRef.current = setInterval(update, 500);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [endAtMs, offsetMs, doSubmit]);

  // warn before unload while unfinished
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (!submittedRef.current) {
        void flush();
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [flush]);

  const go = (i: number) => {
    if (i < 0 || i >= questions.length) return;
    setCur(i);
    window.scrollTo({ top: 0 });
  };

  const pick = (label: string) => {
    if (!q) return;
    const opt = q.options.find((o) => o.label === label);
    if (!opt) return;
    setAnsMap((prev) => ({ ...prev, [q.id]: opt.id }));
    queueAnswer(q.id, opt.id, flagMap[q.id] ?? false);
    void flush();
  };

  const toggleFlag = () => {
    if (!q) return;
    const next = !(flagMap[q.id] ?? false);
    setFlagMap((prev) => ({ ...prev, [q.id]: next }));
    queueAnswer(q.id, ansMap[q.id] ?? null, next);
    void flush();
  };

  const confirmEnd = () => {
    const kosong = questions.length - answeredCount;
    const ok = window.confirm(
      kosong ? `Masih ada ${kosong} soal kosong. Yakin selesai?` : "Yakin mengakhiri ujian?",
    );
    if (ok) doSubmit(false);
  };

  const saveLabel =
    saveState === "saving"
      ? "Menyimpan…"
      : saveState === "error"
        ? "Gagal simpan, mencoba lagi…"
        : saveState === "saved"
          ? "Tersimpan"
          : "";

  return (
    <div className="min-h-screen bg-[#F3F5FA]">
      <header className="bg-[#0B1530] text-white sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="hd font-extrabold">
            <img src="/logo.svg" alt="" className="mr-2 inline-block h-[1.5em] w-[1.5em] self-center align-[-0.35em]" />T2J <span className="text-[#FFB020]">CPNS</span>{" "}
            <span className="font-normal text-white/60 text-sm ml-2 hidden sm:inline">
              {initial.attempt.package.name}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden sm:flex items-center gap-2 text-xs text-white/60">
              {!online ? (
                <span className="text-[#FFB020] font-semibold">● Offline</span>
              ) : (
                <span>{saveLabel}</span>
              )}
            </span>
            <div
              className="hd font-bold text-lg bg-white/10 px-4 py-1.5 rounded-lg tabular-nums"
              style={{ background: timerUrgent ? "#E5484D" : "" }}
            >
              {timerText}
            </div>
            <button
              onClick={confirmEnd}
              disabled={submitting}
              className="bg-[#E5484D] px-4 py-2 rounded-lg font-semibold text-sm disabled:opacity-60"
            >
              Hentikan Ujian
            </button>
          </div>
        </div>
      </header>

      {submitting ? (
        <div className="fixed inset-0 bg-black/60 z-50 grid place-items-center text-white">
          <div className="flex items-center gap-3">
            <Spinner className="h-6 w-6" /> Mengirim jawaban…
          </div>
        </div>
      ) : null}

      {q ? (
        <div className="max-w-7xl mx-auto px-4 py-6 grid lg:grid-cols-[1fr_340px] gap-6">
          <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm">
            <div className="flex items-center justify-between mb-5">
              <div className="hd font-bold text-lg">
                Soal <span>{cur + 1}</span>{" "}
                <span className="text-slate-400 font-medium">/ {questions.length}</span>
              </div>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#EEF3FF] text-[#1E4FD8]">
                {q.category_code}
              </span>
            </div>
            {q.question_image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="qimg" src={q.question_image_url} alt="Gambar soal" />
            ) : null}
            <p className="text-lg leading-relaxed mb-6 whitespace-pre-line">{q.question_text}</p>
            <div className="space-y-3">
              {q.options.map((o) => (
                <button
                  key={o.id}
                  className={cn("opt", ansMap[q.id] === o.id ? "sel" : "")}
                  onClick={() => pick(o.label)}
                >
                  <b>{o.label}</b>
                  <span className="pt-1">
                    {o.option_image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={o.option_image_url} alt={`Pilihan ${o.label}`} className="max-h-40 rounded-lg mb-1" />
                    ) : null}
                    {o.option_text}
                  </span>
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-3 justify-between mt-8">
              <button onClick={() => go(cur - 1)} className="border rounded-xl px-5 py-3 font-semibold">
                ← Sebelumnya
              </button>
              <button
                onClick={toggleFlag}
                className="bg-[#FFB020] rounded-xl px-5 py-3 font-semibold"
              >
                {flagMap[q.id] ? "Batal Ragu" : "Ragu-ragu"}
              </button>
              <button
                onClick={() => go(cur + 1)}
                className="bg-[#1E4FD8] text-white rounded-xl px-5 py-3 font-semibold"
              >
                Berikutnya →
              </button>
            </div>
          </div>

          <aside className="bg-white rounded-2xl p-5 shadow-sm h-fit">
            <div className="hd font-bold mb-1">Navigasi Soal</div>
            <div className="text-xs text-slate-500 mb-3">
              {answeredCount}/{questions.length} dijawab
            </div>
            <div className="flex gap-3 text-xs text-slate-500 mb-4">
              <span>🟩 Dijawab</span>
              <span>🟨 Ragu</span>
              <span>⬜ Kosong</span>
            </div>
            <div className="grid grid-cols-8 lg:grid-cols-7 gap-1.5 max-h-[60vh] overflow-auto pr-1">
              {questions.map((item, i) => (
                <button
                  key={item.id}
                  className={cn(
                    "nb",
                    ansMap[item.id] != null ? "done" : "",
                    flagMap[item.id] ? "flag" : "",
                    i === cur ? "cur" : "",
                  )}
                  onClick={() => go(i)}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <Button onClick={confirmEnd} variant="accent" className="w-full mt-5" disabled={submitting}>
              Selesai & Kirim
            </Button>
          </aside>
        </div>
      ) : null}
    </div>
  );
}