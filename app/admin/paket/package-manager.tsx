"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Badge, Button, Card, CardHeader, EmptyState, Input, Label, Select, Spinner, Textarea } from "@/components/ui";
import { cn } from "@/lib/format";
import { IconClock } from "@/components/admin/icons";
import { deletePackageAction, savePackageAction, setPackageQuestionsAction, type PackageInput } from "../actions";

export interface PackageRow {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  duration_minutes: number;
  access_type: "free" | "paid";
  max_attempts: number;
  show_explanation_after: "submit" | "pass" | "never";
  status: "draft" | "published" | "archived";
  is_simulation: boolean;
  passing_grade_twk: number;
  passing_grade_tiu: number;
  passing_grade_tkp: number;
  total_passing_grade: number;
  question_count: number;
  publish_at: string | null;
}

export interface QuestionOption {
  id: string;
  category_code: string;
  question_text: string;
}

function blank(): PackageInput {
  return {
    slug: "",
    name: "",
    description: "",
    durationMinutes: 100,
    accessType: "free",
    maxAttempts: 0,
    showExplanationAfter: "submit",
    status: "draft",
    isSimulation: true,
    passingGradeTwk: 65,
    passingGradeTiu: 80,
    passingGradeTkp: 166,
    totalPassingGrade: 311,
    publishAt: "",
  };
}

/** ISO → value for <input type="datetime-local"> in the browser's timezone. */
function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function toInput(p: PackageRow): PackageInput {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    description: p.description ?? "",
    durationMinutes: p.duration_minutes,
    accessType: p.access_type,
    maxAttempts: p.max_attempts,
    showExplanationAfter: p.show_explanation_after,
    status: p.status,
    isSimulation: p.is_simulation,
    passingGradeTwk: Number(p.passing_grade_twk),
    passingGradeTiu: Number(p.passing_grade_tiu),
    passingGradeTkp: Number(p.passing_grade_tkp),
    totalPassingGrade: Number(p.total_passing_grade),
    publishAt: toLocalInput(p.publish_at),
  };
}

export function PackageManager({ packages }: { packages: PackageRow[] }) {
  const router = useRouter();
  const [form, setForm] = useState<PackageInput>(blank);
  const [picker, setPicker] = useState<{ open: boolean; ids: Set<string>; questions: QuestionOption[]; loading: boolean }>({
    open: false,
    ids: new Set(),
    questions: [],
    loading: false,
  });
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const [, startTransition] = useTransition();

  const set = (patch: Partial<PackageInput>) => setForm((f) => ({ ...f, ...patch }));

  const current = packages.find((p) => p.id === form.id);

  const save = async () => {
    setBusy(true);
    setStatus("");
    const res = await savePackageAction(form);
    setBusy(false);
    setStatus(res.error ? res.error : res.message ?? "Tersimpan.");
    if (!res.error) startTransition(() => router.refresh());
  };

  const remove = async () => {
    if (!form.id || !confirm(`Hapus paket "${form.name}"?`)) return;
    setBusy(true);
    const res = await deletePackageAction(form.id);
    setBusy(false);
    setStatus(res.error ? res.error : res.message ?? "Dihapus.");
    if (!res.error) {
      setForm(blank());
      startTransition(() => router.refresh());
    }
  };

  const openPicker = async () => {
    if (!form.id) {
      setStatus("Simpan paket dulu sebelum memilih soal.");
      return;
    }
    setPicker((p) => ({ ...p, open: true, loading: true }));
    const [qs, current] = await Promise.all([
      fetch(`/api/admin/package-questions?packageId=${form.id}`).then((r) => r.json()),
      fetch(`/api/admin/package-questions?packageId=${form.id}&selected=1`).then((r) => r.json()),
    ]);
    setPicker({
      open: true,
      loading: false,
      questions: qs.items ?? [],
      ids: new Set<string>((current.selected ?? []) as string[]),
    });
  };

  const saveQuestions = async () => {
    if (!form.id) return;
    setBusy(true);
    const res = await setPackageQuestionsAction(form.id, [...picker.ids]);
    setBusy(false);
    setPicker((p) => ({ ...p, open: false }));
    setStatus(res.error ? res.error : res.message ?? "Tersimpan.");
    startTransition(() => router.refresh());
  };

  return (
    <div className="grid xl:grid-cols-[1fr_440px] gap-6">
      <Card className="p-6 h-fit">
        <CardHeader
          title="Paket Tryout"
          subtitle={`${packages.length} paket`}
          action={
            <Button variant="primary" onClick={() => setForm(blank())}>
              + Paket
            </Button>
          }
        />
        {packages.length ? (
          <div className="space-y-2">
            {packages.map((p) => (
              <button
                key={p.id}
                onClick={() => setForm(toInput(p))}
                className={cn(
                  "w-full text-left p-4 rounded-xl border transition",
                  form.id === p.id ? "border-[#1E4FD8] bg-[#EEF3FF]" : "border-slate-200 hover:border-slate-300",
                )}
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-semibold">{p.name}</span>
                  <Badge tone={p.status === "published" ? "green" : p.status === "draft" ? "amber" : "slate"}>
                    {p.status}
                  </Badge>
                </div>
                <p className="text-xs text-slate-500">
                  {p.question_count} soal • {p.duration_minutes} mnt • {p.access_type === "free" ? "gratis" : "berbayar"} •{" "}
                  {p.max_attempts > 0 ? `maks ${p.max_attempts}x` : "bebas"}
                </p>
                {p.status === "published" && p.publish_at && new Date(p.publish_at) > new Date() ? (
                  <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-amber-600">
                    <IconClock className="h-3.5 w-3.5" />
                    Tayang {new Date(p.publish_at).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}
                  </p>
                ) : null}
              </button>
            ))}
          </div>
        ) : (
          <EmptyState title="Belum ada paket" />
        )}
      </Card>

      <Card className="p-6 h-fit">
        <div className="flex items-center justify-between mb-4">
          <h2 className="hd font-bold text-lg">{form.id ? "Edit Paket" : "Paket Baru"}</h2>
          {status ? <span className="text-xs text-slate-500 max-w-[180px] text-right">{status}</span> : null}
        </div>

        <div className="space-y-3">
          <div>
            <Label>Nama paket</Label>
            <Input
              value={form.name}
              onChange={(e) => {
                const name = e.target.value;
                set({ name, slug: form.id ? form.slug : name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") });
              }}
            />
          </div>
          <div>
            <Label>Slug (URL)</Label>
            <Input value={form.slug} onChange={(e) => set({ slug: e.target.value })} placeholder="simulasi-skd-1" />
          </div>
          <div>
            <Label>Deskripsi</Label>
            <Textarea rows={2} value={form.description} onChange={(e) => set({ description: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Durasi (menit)</Label>
              <Input type="number" min={1} value={form.durationMinutes} onChange={(e) => set({ durationMinutes: Number(e.target.value) || 1 })} />
            </div>
            <div>
              <Label>Maks percobaan (0 = bebas)</Label>
              <Input type="number" min={0} value={form.maxAttempts} onChange={(e) => set({ maxAttempts: Number(e.target.value) || 0 })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Akses</Label>
              <Select value={form.accessType} onChange={(e) => set({ accessType: e.target.value as "free" | "paid" })}>
                <option value="free">Gratis</option>
                <option value="paid">Berbayar</option>
              </Select>
            </div>
            <div>
              <Label>Status</Label>
              <Select value={form.status} onChange={(e) => set({ status: e.target.value as PackageInput["status"] })}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </Select>
            </div>
          </div>
          <div>
            <Label>Jadwal tayang (opsional)</Label>
            <Input
              type="datetime-local"
              value={form.publishAt ?? ""}
              onChange={(e) => set({ publishAt: e.target.value })}
            />
            <p className="text-xs text-slate-500 mt-1">
              Kosongkan untuk tayang langsung setelah status <b>published</b>. Jika diisi, peserta baru
              bisa melihat paket mulai waktu tersebut.
            </p>
          </div>
          <div>
            <Label>Pembahasan tampil</Label>
            <Select
              value={form.showExplanationAfter}
              onChange={(e) => set({ showExplanationAfter: e.target.value as PackageInput["showExplanationAfter"] })}
            >
              <option value="submit">Setelah submit</option>
              <option value="pass">Hanya jika lulus</option>
              <option value="never">Tidak ditampilkan</option>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>PG TWK</Label>
              <Input type="number" value={form.passingGradeTwk} onChange={(e) => set({ passingGradeTwk: Number(e.target.value) || 0 })} />
            </div>
            <div>
              <Label>PG TIU</Label>
              <Input type="number" value={form.passingGradeTiu} onChange={(e) => set({ passingGradeTiu: Number(e.target.value) || 0 })} />
            </div>
            <div>
              <Label>PG TKP</Label>
              <Input type="number" value={form.passingGradeTkp} onChange={(e) => set({ passingGradeTkp: Number(e.target.value) || 0 })} />
            </div>
            <div>
              <Label>PG Total</Label>
              <Input type="number" value={form.totalPassingGrade} onChange={(e) => set({ totalPassingGrade: Number(e.target.value) || 0 })} />
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input type="checkbox" checked={form.isSimulation} onChange={(e) => set({ isSimulation: e.target.checked })} />
            Paket simulasi SKD standar (validasi 30/35/45)
          </label>
        </div>

        {form.id ? (
          <div className="mt-4 bg-[#F3F5FA] rounded-xl p-3 text-sm">
            Soal terpilih: <b>{current?.question_count ?? 0}</b>{" "}
            <Button variant="ghost" className="!py-1 !px-3 ml-2" onClick={openPicker}>
              Pilih soal
            </Button>
          </div>
        ) : null}

        <div className="flex flex-wrap gap-3 mt-5">
          <Button onClick={save} disabled={busy}>
            {busy ? <Spinner /> : null}
            {form.id ? "Simpan paket" : "Buat paket"}
          </Button>
          {form.id ? (
            <Button variant="danger" onClick={remove} disabled={busy}>
              Hapus
            </Button>
          ) : null}
        </div>
      </Card>

      {picker.open ? (
        <div className="fixed inset-0 bg-black/50 grid place-items-center p-4 z-50">
          <Card className="p-6 w-full max-w-2xl max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h3 className="hd font-bold text-lg">Pilih Soal ({picker.ids.size})</h3>
              <Button variant="ghost" onClick={() => setPicker((p) => ({ ...p, open: false }))}>
                Tutup
              </Button>
            </div>
            {picker.loading ? (
              <div className="py-10 text-center">
                <Spinner className="h-6 w-6" />
              </div>
            ) : (
              <div className="overflow-auto space-y-1 border-t border-b border-slate-100 py-2">
                {picker.questions.map((q) => (
                  <label key={q.id} className="flex items-start gap-3 py-2 px-2 rounded-lg hover:bg-slate-50 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={picker.ids.has(q.id)}
                      onChange={(e) => {
                        const next = new Set(picker.ids);
                        if (e.target.checked) next.add(q.id);
                        else next.delete(q.id);
                        setPicker((p) => ({ ...p, ids: next }));
                      }}
                      className="mt-1"
                    />
                    <span className="flex-1 text-sm">
                      <Badge tone="blue">{q.category_code}</Badge>{" "}
                      <span className="line-clamp-2">{q.question_text || "(kosong)"}</span>
                    </span>
                  </label>
                ))}
              </div>
            )}
            <div className="flex justify-end gap-3 mt-4">
              <Button variant="ghost" onClick={() => setPicker((p) => ({ ...p, open: false }))}>
                Batal
              </Button>
              <Button onClick={saveQuestions} disabled={busy || picker.loading}>
                {busy ? <Spinner /> : null}
                Simpan ({picker.ids.size} soal)
              </Button>
            </div>
          </Card>
        </div>
      ) : null}
    </div>
  );
}