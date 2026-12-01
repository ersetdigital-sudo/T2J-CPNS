"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, CardHeader, Input, Label, Spinner } from "@/components/ui";
import { saveSettingAction } from "../actions";

interface Setting {
  key: string;
  label: string;
  fields: { path: string[]; label: string; type: "text" | "number" | "checkbox" }[];
}

const DEFS: Setting[] = [
  {
    key: "app",
    label: "Aplikasi",
    fields: [
      { path: ["name"], label: "Nama aplikasi", type: "text" },
      { path: ["tagline"], label: "Tagline", type: "text" },
      { path: ["logo_url"], label: "URL logo", type: "text" },
    ],
  },
  {
    key: "exam",
    label: "Ujian",
    fields: [
      { path: ["default_duration_minutes"], label: "Durasi default (menit)", type: "number" },
      { path: ["max_attempts"], label: "Maks percobaan default (0 = bebas)", type: "number" },
    ],
  },
  {
    key: "passing_grade",
    label: "Passing Grade",
    fields: [
      { path: ["twk"], label: "PG TWK", type: "number" },
      { path: ["tiu"], label: "PG TIU", type: "number" },
      { path: ["tkp"], label: "PG TKP", type: "number" },
      { path: ["enabled"], label: "Aktifkan passing grade", type: "checkbox" },
    ],
  },
  {
    key: "access",
    label: "Akses",
    fields: [
      { path: ["allow_registration"], label: "Izinkan registrasi", type: "checkbox" },
      { path: ["require_email_verification"], label: "Wajib verifikasi email", type: "checkbox" },
    ],
  },
];

function get(obj: Record<string, unknown>, path: string[]): unknown {
  return path.reduce<unknown>((acc, k) => (acc && typeof acc === "object" ? (acc as Record<string, unknown>)[k] : undefined), obj);
}

export function SettingsForm({ settings }: { settings: Record<string, unknown> }) {
  const router = useRouter();
  const [state, setState] = useState<Record<string, unknown>>(() => JSON.parse(JSON.stringify(settings)));
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState("");
  const [, startTransition] = useTransition();

  const setValue = (key: string, path: string[], value: unknown) => {
    setState((prev) => {
      const next = { ...prev };
      const section = { ...((next[key] as Record<string, unknown>) ?? {}) };
      section[path[0]] = value;
      next[key] = section;
      return next;
    });
  };

  const save = async (key: string) => {
    setBusy(key);
    const res = await saveSettingAction(key, state[key]);
    setBusy("");
    setStatus(res.error ? res.error : `${res.message ?? "Tersimpan."}`);
    startTransition(() => router.refresh());
  };

  return (
    <div className="space-y-6">
      {status ? <p className="text-sm text-slate-600">{status}</p> : null}
      {DEFS.map((def) => (
        <Card key={def.key} className="p-6">
          <CardHeader title={def.label} />
          <div className="grid sm:grid-cols-2 gap-4">
            {def.fields.map((f) => {
              const val = get(state, [def.key, ...f.path]);
              if (f.type === "checkbox") {
                return (
                  <label key={f.path.join(".")} className="flex items-center gap-2 text-sm text-slate-600">
                    <input
                      type="checkbox"
                      checked={Boolean(val)}
                      onChange={(e) => setValue(def.key, f.path, e.target.checked)}
                    />
                    {f.label}
                  </label>
                );
              }
              return (
                <div key={f.path.join(".")}>
                  <Label>{f.label}</Label>
                  <Input
                    type={f.type}
                    value={String(val ?? "")}
                    onChange={(e) => setValue(def.key, f.path, f.type === "number" ? Number(e.target.value) : e.target.value)}
                  />
                </div>
              );
            })}
          </div>
          <Button className="mt-4" onClick={() => save(def.key)} disabled={busy === def.key}>
            {busy === def.key ? <Spinner /> : null}
            Simpan {def.label}
          </Button>
        </Card>
      ))}
    </div>
  );
}