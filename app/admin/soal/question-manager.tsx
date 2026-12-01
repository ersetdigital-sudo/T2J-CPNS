"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LABELS } from "@/lib/constants";
import { cn } from "@/lib/format";
import {
  IconChevronLeft,
  IconChevronRight,
  IconClose,
  IconImage,
  IconPlus,
  IconSearch,
} from "@/components/admin/icons";
import { deleteQuestionAction, saveQuestionAction, type QuestionInput } from "../actions";
import { ImageUploadField } from "./excel-and-media";

export interface AdminQuestionRow {
  id: string;
  category_code: string;
  question_text: string;
  question_image_url: string | null;
  difficulty: string;
  is_active: boolean;
  options: { id: string; label: string; option_text: string; option_image_url: string | null; score: number; position: number }[];
  explanation: string;
}

const CATEGORY: Record<string, { name: string; chip: string; short: string; dot: string }> = {
  TWK: {
    name: "Tes Wawasan Kebangsaan",
    chip: "Wawasan",
    short: "Nasionalisme & bela negara",
    dot: "#1E4FD8",
  },
  TIU: {
    name: "Tes Intelegensia Umum",
    chip: "Intelegensia",
    short: "Verbal, numerik, figural",
    dot: "#7C3AED",
  },
  TKP: {
    name: "Tes Karakteristik Pribadi",
    chip: "Karakteristik",
    short: "Sikap & pelayanan",
    dot: "#059669",
  },
};

const DIFFICULTY: Record<string, string> = {
  easy: "Mudah",
  medium: "Sedang",
  hard: "Sulit",
};

function blank(): QuestionInput {
  return {
    categoryCode: "TWK",
    questionText: "",
    questionImageUrl: "",
    difficulty: "medium",
    isActive: true,
    explanation: "",
    options: [0, 1, 2, 3, 4].map((i) => ({ label: LABELS[i], text: "", imageUrl: "", score: 0 })),
  };
}

function toInput(q: AdminQuestionRow): QuestionInput {
  return {
    id: q.id,
    categoryCode: q.category_code,
    questionText: q.question_text,
    questionImageUrl: q.question_image_url ?? "",
    difficulty: q.difficulty,
    isActive: q.is_active,
    explanation: q.explanation,
    options: q.options.map((o) => ({
      label: o.label,
      text: o.option_text,
      imageUrl: o.option_image_url ?? "",
      score: Number(o.score),
    })),
  };
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <span className="text-[13px] font-semibold text-slate-600">{label}</span>
        {hint ? <span className="text-[11px] font-medium text-slate-400">{hint}</span> : null}
      </div>
      {children}
    </div>
  );
}

function PagerButton({
  disabled,
  onClick,
  children,
  label,
}: {
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
    >
      {children}
    </button>
  );
}

export function QuestionManager({
  categories,
  items,
  total,
  filters,
}: {
  categories: { code: string; name: string }[];
  items: AdminQuestionRow[];
  total: number;
  filters: { category?: string; search?: string; difficulty?: string; page: number; pageSize: number };
}) {
  const router = useRouter();
  const [form, setForm] = useState<QuestionInput>(blank);
  const [status, setStatus] = useState<{ tone: "ok" | "err"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState(filters.search ?? "");
  const [isPending, startTransition] = useTransition();
  const listRef = useRef<HTMLDivElement>(null);

  const set = (patch: Partial<QuestionInput>) => setForm((f) => ({ ...f, ...patch }));
  const isTkp = form.categoryCode === "TKP";
  const keyLabel = isTkp ? "Bobot pilihan (1–5)" : "Kunci jawaban";

  const applyFilter = (patch: Partial<typeof filters>) => {
    const next = { ...filters, ...patch, page: patch.page ?? 1 };
    const sp = new URLSearchParams();
    if (next.category) sp.set("category", next.category);
    if (next.search) sp.set("search", next.search);
    if (next.difficulty) sp.set("difficulty", next.difficulty);
    if (next.page > 1) sp.set("page", String(next.page));
    startTransition(() => router.push(`/admin/soal?${sp.toString()}`));
  };

  const save = async () => {
    setBusy(true);
    setStatus(null);
    const res = await saveQuestionAction(form);
    setBusy(false);
    setStatus(res.error ? { tone: "err", text: res.error } : { tone: "ok", text: res.message ?? "Soal tersimpan." });
    if (!res.error) {
      setForm(blank());
      startTransition(() => router.refresh());
    }
  };

  const remove = async () => {
    if (!form.id || !confirm("Hapus soal ini? Tindakan ini tidak bisa dibatalkan.")) return;
    setBusy(true);
    const res = await deleteQuestionAction(form.id);
    setBusy(false);
    setStatus(res.error ? { tone: "err", text: res.error } : { tone: "ok", text: res.message ?? "Soal dihapus." });
    if (!res.error) {
      setForm(blank());
      startTransition(() => router.refresh());
    }
  };

  /** TWK/TIU: single 5-point key. TKP: weighted 1–5 per option. */
  const setKey = (index: number) => {
    set({
      options: form.options.map((o, i) => ({ ...o, score: i === index ? 5 : 0 })),
    });
  };

  const keyIndex = form.options.findIndex((o) => o.score >= 5);

  const setScore = (index: number, score: number) => {
    const next = [...form.options];
    next[index] = { ...next[index], score };
    set({ options: next });
  };

  const addOption = () => {
    if (form.options.length >= 8) return;
    const used = new Set(form.options.map((o) => o.label));
    const nextLabel = [...LABELS].find((l) => !used.has(l)) ?? LABELS[form.options.length];
    set({ options: [...form.options, { label: nextLabel, text: "", imageUrl: "", score: 0 }] });
  };

  const removeOption = (index: number) => {
    if (form.options.length <= 2) return;
    set({ options: form.options.filter((_, k) => k !== index) });
  };

  const totalPages = Math.max(1, Math.ceil(total / filters.pageSize));
  const firstRow = total ? (filters.page - 1) * filters.pageSize + 1 : 0;
  const lastRow = Math.min(filters.page * filters.pageSize, total);
  const activeCategory = filters.category ? CATEGORY[filters.category] : null;

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,440px)]">
      {/* ---------------- List panel ---------------- */}
      <section className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(11,21,48,0.04)] xl:sticky xl:top-6 xl:max-h-[calc(100vh-13rem)]">
        <div className="border-b border-slate-100 p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="hd text-lg font-bold">Bank Soal</h2>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-500">
                  {total}
                </span>
              </div>
              <p className="mt-0.5 text-sm text-slate-500">
                {activeCategory ? activeCategory.name : "Semua kategori"} · TWK, TIU, dan TKP
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setForm(blank());
                setStatus(null);
              }}
              className="hd inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-bold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
            >
              <IconPlus className="h-4 w-4" />
              Soal baru
            </button>
          </div>

          {/* category segmented control */}
          <div className="mt-4 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => applyFilter({ category: undefined })}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-bold transition",
                !filters.category ? "bg-[#0B1530] text-white" : "text-slate-500 hover:bg-slate-100",
              )}
            >
              Semua
            </button>
            {categories.map((c) => (
              <button
                key={c.code}
                type="button"
                title={c.name}
                onClick={() => applyFilter({ category: c.code })}
                className={cn(
                  "rounded-lg px-3 py-1.5 text-xs font-bold transition",
                  filters.category === c.code ? "bg-[#0B1530] text-white" : "text-slate-500 hover:bg-slate-100",
                )}
              >
                {c.code}
                <span
                  className={cn(
                    "ml-1 font-medium",
                    filters.category === c.code ? "text-white/50" : "text-slate-400",
                  )}
                >
                  {CATEGORY[c.code]?.chip}
                </span>
              </button>
            ))}
          </div>

          {/* search + difficulty */}
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") applyFilter({ search: search.trim() || undefined });
                }}
                placeholder="Cari teks soal, lalu Enter…"
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#1E4FD8] focus:ring-4 focus:ring-[#1E4FD8]/10"
              />
            </div>
            <div className="flex gap-1.5">
              {[
                { value: undefined, label: "Semua" },
                { value: "easy", label: "Mudah" },
                { value: "medium", label: "Sedang" },
                { value: "hard", label: "Sulit" },
              ].map((d) => (
                <button
                  key={d.label}
                  type="button"
                  onClick={() => applyFilter({ difficulty: d.value })}
                  className={cn(
                    "rounded-xl border px-3 text-xs font-semibold transition",
                    filters.difficulty === d.value
                      ? "border-[#1E4FD8] bg-[#EEF3FF] text-[#1E4FD8]"
                      : "border-slate-200 text-slate-500 hover:bg-slate-50",
                  )}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          {filters.search ? (
            <p className="mt-2.5 text-xs text-slate-500">
              Hasil untuk “<span className="font-semibold text-slate-700">{filters.search}</span>” ·{" "}
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  applyFilter({ search: undefined });
                }}
                className="font-semibold text-[#1E4FD8] hover:underline"
              >
                Hapus filter
              </button>
            </p>
          ) : null}
        </div>

        {/* rows */}
        <div
          ref={listRef}
          className={cn(
            "min-h-[280px] flex-1 overflow-y-auto transition-opacity",
            isPending && "pointer-events-none opacity-50",
          )}
        >
          {items.length ? (
            <ul className="divide-y divide-slate-100">
              {items.map((q) => {
                const cat = CATEGORY[q.category_code] ?? CATEGORY.TWK;
                const selected = form.id === q.id;
                const isTkpRow = q.category_code === "TKP";
                const key = isTkpRow ? null : q.options.find((o) => Number(o.score) >= 5);
                const topScore = isTkpRow ? Math.max(0, ...q.options.map((o) => Number(o.score))) : 0;
                return (
                  <li key={q.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setForm(toInput(q));
                        setStatus(null);
                      }}
                      className={cn(
                        "group relative flex w-full items-start gap-3 px-5 py-3.5 text-left transition",
                        selected
                          ? "bg-[#F5F8FF] shadow-[inset_3px_0_0_#1E4FD8]"
                          : "hover:bg-slate-50/80",
                      )}
                    >
                      <span
                        className="mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-md text-[11px] font-bold"
                        style={{ background: `${cat.dot}14`, color: cat.dot }}
                      >
                        {q.category_code}
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-2 text-sm font-medium leading-relaxed text-slate-800">
                          {q.question_text || "(teks soal kosong)"}
                        </span>
                        <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400">
                          <span className="font-semibold text-slate-500">{DIFFICULTY[q.difficulty] ?? q.difficulty}</span>
                          <span className="text-slate-300">•</span>
                          <span>{q.options.length} pilihan</span>
                          {key ? (
                            <>
                              <span className="text-slate-300">•</span>
                              <span>
                                kunci <b className="text-slate-600">{key.label}</b>
                              </span>
                            </>
                          ) : isTkpRow ? (
                            <>
                              <span className="text-slate-300">•</span>
                              <span>
                                bobot <b className="text-slate-600">1–{topScore || 5}</b>
                              </span>
                            </>
                          ) : null}
                          {q.question_image_url ? (
                            <>
                              <span className="text-slate-300">•</span>
                              <span className="inline-flex items-center gap-1">
                                <IconImage className="h-3 w-3" /> gambar
                              </span>
                            </>
                          ) : null}
                        </span>
                      </span>

                      <span
                        className={cn(
                          "mt-0.5 shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold",
                          q.is_active ? "bg-emerald-50 text-emerald-600" : "bg-slate-100 text-slate-400",
                        )}
                      >
                        {q.is_active ? "Aktif" : "Nonaktif"}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="px-6 py-16 text-center">
              <p className="hd font-bold text-slate-700">Tidak ada soal yang cocok</p>
              <p className="mx-auto mt-1 max-w-xs text-sm text-slate-400">
                Coba ubah kata kunci atau kategori. Atau buat soal baru di panel sebelah.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  startTransition(() => router.push("/admin/soal"));
                }}
                className="mt-4 text-sm font-semibold text-[#1E4FD8] hover:underline"
              >
                Reset semua filter
              </button>
            </div>
          )}
        </div>

        {/* footer / pager */}
        <div className="flex items-center justify-between gap-3 border-t border-slate-100 px-5 py-3">
          <p className="text-xs text-slate-500">
            {total ? (
              <>
                <span className="font-semibold text-slate-700">
                  {firstRow}–{lastRow}
                </span>{" "}
                dari {total} soal
              </>
            ) : (
              "0 soal"
            )}
          </p>
          <div className="flex items-center gap-2">
            <PagerButton
              label="Halaman sebelumnya"
              disabled={filters.page <= 1 || isPending}
              onClick={() => {
                listRef.current?.scrollTo({ top: 0 });
                applyFilter({ page: filters.page - 1 });
              }}
            >
              <IconChevronLeft className="h-4 w-4" />
            </PagerButton>
            <span className="min-w-[64px] text-center text-xs font-semibold text-slate-600">
              {filters.page} / {totalPages}
            </span>
            <PagerButton
              label="Halaman berikutnya"
              disabled={filters.page >= totalPages || isPending}
              onClick={() => {
                listRef.current?.scrollTo({ top: 0 });
                applyFilter({ page: filters.page + 1 });
              }}
            >
              <IconChevronRight className="h-4 w-4" />
            </PagerButton>
          </div>
        </div>
      </section>

      {/* ---------------- Editor panel ---------------- */}
      <section className="rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(11,21,48,0.04)]">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <h2 className="hd font-bold">{form.id ? "Edit soal" : "Soal baru"}</h2>
            {form.id ? (
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-400">
                {form.id.slice(0, 8)}
              </span>
            ) : (
              <span className="rounded-full bg-[#FFF7E6] px-2 py-0.5 text-[10px] font-bold text-[#B47800]">draft</span>
            )}
          </div>
          {form.id ? (
            <button
              type="button"
              onClick={() => {
                setForm(blank());
                setStatus(null);
              }}
              className="text-xs font-semibold text-slate-500 transition hover:text-[#1E4FD8]"
            >
              Batalkan edit
            </button>
          ) : null}
        </div>

        <div className="space-y-4 p-5">
          <Field label="Kategori">
            <div className="grid grid-cols-3 gap-2">
              {categories.map((c) => {
                const cat = CATEGORY[c.code] ?? CATEGORY.TWK;
                const on = form.categoryCode === c.code;
                return (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => {
                      const patch: Partial<QuestionInput> = { categoryCode: c.code };
                      if (c.code !== "TKP") patch.options = form.options.map((o) => ({ ...o, score: 0 }));
                      set(patch);
                    }}
                    className={cn(
                      "rounded-xl border p-2.5 text-left transition",
                      on ? "border-[#0B1530] bg-[#0B1530] text-white" : "border-slate-200 text-slate-600 hover:border-slate-300",
                    )}
                  >
                    <span className="block text-xs font-bold">{c.code}</span>
                    <span className={cn("mt-0.5 block text-[10px] leading-tight", on ? "text-white/60" : "text-slate-400")}>
                      {cat.short}
                    </span>
                  </button>
                );
              })}
            </div>
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Kesulitan">
              <select
                value={form.difficulty}
                onChange={(e) => set({ difficulty: e.target.value })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-[#1E4FD8] focus:ring-4 focus:ring-[#1E4FD8]/10"
              >
                <option value="easy">Mudah</option>
                <option value="medium">Sedang</option>
                <option value="hard">Sulit</option>
              </select>
            </Field>
            <Field label="Status">
              <select
                value={form.isActive ? "1" : "0"}
                onChange={(e) => set({ isActive: e.target.value === "1" })}
                className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-[#1E4FD8] focus:ring-4 focus:ring-[#1E4FD8]/10"
              >
                <option value="1">Aktif</option>
                <option value="0">Nonaktif</option>
              </select>
            </Field>
          </div>

          <Field label="Teks soal">
            <textarea
              rows={5}
              value={form.questionText}
              onChange={(e) => set({ questionText: e.target.value })}
              placeholder="Tulis pertanyaan lengkap di sini…"
              className="w-full resize-y rounded-xl border border-slate-200 px-3.5 py-3 text-sm leading-relaxed outline-none transition placeholder:text-slate-400 focus:border-[#1E4FD8] focus:ring-4 focus:ring-[#1E4FD8]/10"
            />
          </Field>

          <ImageUploadField value={form.questionImageUrl} onChange={(url) => set({ questionImageUrl: url })} />

          {/* options */}
          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-[13px] font-semibold text-slate-600">Pilihan jawaban</span>
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-[10px] font-bold",
                  isTkp ? "bg-emerald-50 text-emerald-600" : "bg-[#EEF3FF] text-[#1E4FD8]",
                )}
              >
                {keyLabel}
              </span>
            </div>

            <div className="space-y-2">
              {form.options.map((o, j) => {
                const isKey = !isTkp && keyIndex === j;
                return (
                  <div
                    key={o.label}
                    className={cn(
                      "flex items-center gap-2 rounded-xl border p-1.5 pl-2 transition",
                      isKey ? "border-emerald-300 bg-emerald-50/50" : "border-slate-200",
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setKey(j)}
                      disabled={isTkp}
                      title={isTkp ? "TKP memakai bobot, bukan kunci tunggal" : "Tandai sebagai kunci jawaban"}
                      className={cn(
                        "grid h-8 w-8 shrink-0 place-items-center rounded-lg text-xs font-bold transition",
                        isTkp
                          ? "cursor-default bg-slate-100 text-slate-600"
                          : isKey
                            ? "bg-emerald-500 text-white"
                            : "bg-slate-100 text-slate-500 hover:bg-slate-200",
                      )}
                    >
                      {o.label}
                    </button>

                    <input
                      value={o.text}
                      placeholder={`Isi pilihan ${o.label}`}
                      onChange={(e) => {
                        const next = [...form.options];
                        next[j] = { ...o, text: e.target.value };
                        set({ options: next });
                      }}
                      className="min-w-0 flex-1 rounded-lg border-0 bg-transparent px-2 py-2 text-sm outline-none placeholder:text-slate-400 focus:bg-white"
                    />

                    {isTkp ? (
                      <div className="flex items-center gap-1 pr-1">
                        <span className="text-[10px] font-semibold text-slate-400">bobot</span>
                        <select
                          value={o.score}
                          onChange={(e) => setScore(j, Number(e.target.value))}
                          className={cn(
                            "h-8 w-14 shrink-0 rounded-lg border text-center text-xs font-bold outline-none transition",
                            o.score > 0
                              ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                              : "border-slate-200 text-slate-500",
                          )}
                        >
                          {[0, 1, 2, 3, 4, 5].map((v) => (
                            <option key={v} value={v}>
                              {v}
                            </option>
                          ))}
                        </select>
                      </div>
                    ) : isKey ? (
                      <span className="pr-2 text-[11px] font-bold text-emerald-600">Kunci</span>
                    ) : null}

                    <button
                      type="button"
                      aria-label={`Hapus pilihan ${o.label}`}
                      onClick={() => removeOption(j)}
                      disabled={form.options.length <= 2}
                      className="mr-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-30 disabled:hover:bg-transparent"
                    >
                      <IconClose className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={addOption}
              disabled={form.options.length >= 8}
              className="mt-2 inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-bold text-[#1E4FD8] transition hover:bg-[#EEF3FF] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <IconPlus className="h-3.5 w-3.5" />
              Tambah pilihan
            </button>
          </div>

          <Field label="Pembahasan" hint="opsional">
            <textarea
              rows={3}
              value={form.explanation}
              onChange={(e) => set({ explanation: e.target.value })}
              placeholder="Kenapa jawaban itu yang benar…"
              className="w-full resize-y rounded-xl border border-slate-200 px-3.5 py-3 text-sm leading-relaxed outline-none transition placeholder:text-slate-400 focus:border-[#1E4FD8] focus:ring-4 focus:ring-[#1E4FD8]/10"
            />
          </Field>
        </div>

        <div className="sticky bottom-0 space-y-3 rounded-b-2xl border-t border-slate-100 bg-white/95 px-5 py-3.5 backdrop-blur">
          {status ? (
            <p
              role="status"
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium",
                status.tone === "err" ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-700",
              )}
            >
              {status.text}
            </p>
          ) : null}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={save}
              disabled={busy}
              className="hd inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#1E4FD8] px-4 py-2.5 text-sm font-bold text-white shadow-[0_8px_20px_-10px_rgba(30,79,216,0.9)] transition hover:bg-[#1a45bd] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : null}
              {form.id ? "Simpan perubahan" : "Tambah soal"}
            </button>
            {form.id ? (
              <button
                type="button"
                onClick={remove}
                disabled={busy}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-bold text-slate-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-60"
              >
                Hapus
              </button>
            ) : null}
          </div>
          <p className="text-center text-[11px] text-slate-400">
            {isTkp
              ? "TKP: setiap pilihan bernilai 1–5 sesuai bobot."
              : "TWK/TIU: tepat satu kunci bernilai 5, sisanya 0."}
          </p>
        </div>
      </section>
    </div>
  );
}