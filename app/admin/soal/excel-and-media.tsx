"use client";

import { useRef, useState } from "react";
import { Spinner } from "@/components/ui";
import { IconCheck, IconClose, IconImage } from "@/components/admin/icons";
import { importQuestionsAction, uploadImageAction, type ImportState } from "@/app/admin/actions";

/**
 * Image field with a real upload to Supabase Storage plus a manual URL fallback.
 */
export function ImageUploadField({
  value,
  onChange,
  label = "Gambar soal",
}: {
  value: string;
  onChange: (url: string) => void;
  label?: string;
}) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const upload = async (file?: File) => {
    if (!file) return;
    setErr("");
    setBusy(true);
    const fd = new FormData();
    fd.append("file", file);
    const res = await uploadImageAction(fd);
    setBusy(false);
    if (res.error) setErr(res.error);
    else if (res.url) onChange(res.url);
  };

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between">
        <span className="text-[13px] font-semibold text-slate-600">{label}</span>
        {value ? (
          <button
            type="button"
            onClick={() => onChange("")}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 transition hover:text-red-600"
          >
            <IconClose className="h-3 w-3" />
            Hapus
          </button>
        ) : null}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="hidden"
        onChange={(e) => {
          void upload(e.target.files?.[0]);
          e.currentTarget.value = "";
        }}
      />

      {value ? (
        <div className="overflow-hidden rounded-xl border border-slate-200">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={value} alt="Pratinjau gambar soal" className="max-h-40 w-full object-contain bg-slate-50" />
          <div className="flex items-center gap-2 border-t border-slate-100 p-1.5">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-semibold text-slate-500 transition hover:bg-slate-100 disabled:opacity-50"
            >
              {busy ? <Spinner className="h-3 w-3" /> : null}
              Ganti gambar
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className="flex w-full flex-col items-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-slate-50/60 px-4 py-5 text-slate-400 transition hover:border-[#1E4FD8]/50 hover:bg-[#EEF3FF]/40 hover:text-[#1E4FD8] disabled:opacity-50"
        >
          {busy ? <Spinner className="h-5 w-5" /> : <IconImage className="h-5 w-5" />}
          <span className="text-xs font-semibold">
            {busy ? "Mengunggah…" : "Upload gambar (PNG, JPG, WebP)"}
          </span>
        </button>
      )}

      <input
        className="mt-2 w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs outline-none transition placeholder:text-slate-400 focus:border-[#1E4FD8]"
        placeholder="atau tempel URL gambar…"
        value={value}
        onChange={(e) => onChange(e.target.value.trim())}
      />
      {err ? <p className="mt-1 text-xs text-red-600">{err}</p> : null}
    </div>
  );
}

export function ImportExcel({ onDone }: { onDone?: () => void }) {
  const [state, setState] = useState<ImportState | null>(null);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const run = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    setState(null);
    const fd = new FormData();
    fd.append("file", file);
    const res = await importQuestionsAction(fd);
    setBusy(false);
    setState(res);
    if (!res.error) onDone?.();
  };

  const ok = Boolean(state?.message) && !state?.error;

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(11,21,48,0.04)]">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-4.5 w-4.5" aria-hidden>
              <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" strokeLinejoin="round" />
              <path d="M14 3v5h5M9 13h6M9 17h4" strokeLinecap="round" />
            </svg>
          </div>
          <div>
            <h2 className="hd text-sm font-bold">Import dari Excel</h2>
            <p className="text-xs text-slate-500">Unggah .xlsx sesuai template — baris bermasalah dilewati.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="/api/admin/template"
            className="inline-flex items-center rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50"
          >
            Unduh template
          </a>
          <input
            ref={inputRef}
            type="file"
            accept=".xlsx"
            className="hidden"
            onChange={(e) => {
              void run(e.target.files?.[0]);
              e.currentTarget.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            onDragOver={(e) => {
              e.preventDefault();
              setDrag(true);
            }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDrag(false);
              void run(e.dataTransfer.files?.[0]);
            }}
            className={`hd inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-bold text-white transition disabled:opacity-60 ${
              drag ? "bg-emerald-600" : "bg-[#1E4FD8] hover:bg-[#1a45bd]"
            }`}
          >
            {busy ? <Spinner className="h-3 w-3" /> : null}
            {busy ? "Mengimpor…" : drag ? "Lepaskan file" : "Pilih file .xlsx"}
          </button>
        </div>
      </div>

      {state ? (
        <div className="border-t border-slate-100 px-5 py-3">
          {state.error ? (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{state.error}</p>
          ) : null}
          {ok ? (
            <p className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
              <IconCheck className="h-4 w-4 shrink-0" />
              {state.message}
            </p>
          ) : null}
          {state.errors?.length ? (
            <details className="mt-2">
              <summary className="cursor-pointer text-xs font-semibold text-amber-700">
                {state.errors.length} baris dilewati — lihat detail
              </summary>
              <ul className="mt-2 max-h-40 list-disc space-y-1 overflow-auto pl-5 text-xs text-slate-600">
                {state.errors.map((e, i) => (
                  <li key={i}>{e}</li>
                ))}
              </ul>
            </details>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}