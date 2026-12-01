"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import type { ActionState } from "../auth/actions";
import { Spinner } from "@/components/ui";
import { CaptchaBox } from "@/components/captcha-box";

type Action = (state: ActionState, formData: FormData) => Promise<ActionState>;

const FIELD =
  "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-[15px] text-[#0B1530] shadow-[0_1px_2px_rgba(11,21,48,0.04)] outline-none transition placeholder:text-slate-400 focus:border-[#1E4FD8] focus:ring-4 focus:ring-[#1E4FD8]/10 disabled:opacity-60";

const LABEL = "block text-[13px] font-semibold text-slate-600";

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="hd mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1E4FD8] px-5 py-3.5 text-[15px] font-bold text-white shadow-[0_8px_24px_-8px_rgba(30,79,216,0.7)] transition hover:bg-[#1a45bd] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1E4FD8]/30 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? <Spinner /> : null}
      {label}
    </button>
  );
}

const COPY = {
  login: {
    title: "Masuk ke akunmu",
    subtitle: "Lanjutkan tryout dan lihat perkembangan skormu.",
    cta: "Masuk",
  },
  register: {
    title: "Buat akun gratis",
    subtitle: "Satu menit, langsung bisa mengerjakan tryout.",
    cta: "Daftar",
  },
  forgot: {
    title: "Lupa password",
    subtitle: "Masukkan email akunmu. Kami kirim tautan untuk mengatur ulang password.",
    cta: "Kirim tautan reset",
  },
  reset: {
    title: "Password baru",
    subtitle: "Buat password baru untuk akunmu.",
    cta: "Simpan password baru",
  },
} as const;

export function AuthForm({
  action,
  mode,
  next,
}: {
  action: Action;
  mode: "login" | "register" | "forgot" | "reset";
  next?: string;
}) {
  const [state, formAction] = useActionState(action, {});
  const copy = COPY[mode];

  return (
    <div>
      <header className="mb-8">
        <h1 className="hd text-[1.75rem] font-extrabold leading-tight tracking-tight text-[#0B1530]">
          {copy.title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">{copy.subtitle}</p>
      </header>

      <form action={formAction} className="space-y-5">
        {next ? <input type="hidden" name="next" value={next} /> : null}

        {mode === "register" && (
          <div>
            <label htmlFor="fullName" className={LABEL}>
              Nama lengkap
            </label>
            <input
              id="fullName"
              name="fullName"
              placeholder="Nama kamu"
              required
              autoComplete="name"
              className={FIELD}
            />
          </div>
        )}

        {mode !== "reset" && (
          <div>
            <label htmlFor="email" className={LABEL}>
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="nama@email.com"
              required
              autoComplete="email"
              className={FIELD}
            />
          </div>
        )}

        {mode !== "forgot" && (
          <div>
            <div className="flex items-baseline justify-between">
              <label htmlFor="password" className={LABEL}>
                Password
              </label>
              {mode === "login" ? (
                <Link href="/forgot-password" className="text-[13px] font-semibold text-[#1E4FD8] hover:underline">
                  Lupa?
                </Link>
              ) : null}
            </div>
            <input
              id="password"
              name="password"
              type="password"
              placeholder={mode === "register" ? "Minimal 8 karakter" : "Password kamu"}
              required
              autoComplete={mode === "register" ? "new-password" : "current-password"}
              className={FIELD}
            />
          </div>
        )}

        {(mode === "login" || mode === "register") && <CaptchaBox />}

        {state.error ? (
          <p role="alert" className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {state.error}
          </p>
        ) : null}
        {state.message ? (
          <p className="rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
            {state.message}
          </p>
        ) : null}

        <SubmitButton label={copy.cta} />
      </form>

      <p className="mt-8 text-center text-sm text-slate-500">
        {mode === "login" && (
          <>
            Belum punya akun?{" "}
            <Link href="/register" className="font-semibold text-[#1E4FD8] hover:underline">
              Daftar gratis
            </Link>
          </>
        )}
        {mode === "register" && (
          <>
            Sudah punya akun?{" "}
            <Link href="/login" className="font-semibold text-[#1E4FD8] hover:underline">
              Masuk
            </Link>
          </>
        )}
        {(mode === "forgot" || mode === "reset") && (
          <Link href="/login" className="font-semibold text-[#1E4FD8] hover:underline">
            Kembali ke halaman masuk
          </Link>
        )}
      </p>
    </div>
  );
}