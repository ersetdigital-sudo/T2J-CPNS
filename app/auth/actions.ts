"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { forgotSchema, loginSchema, registerSchema, resetSchema } from "@/lib/validators";
import { verifyCaptcha } from "@/lib/captcha";
import {
  checkForgotLimit,
  checkLoginLimit,
  checkRegisterLimit,
  clearLoginLimit,
  formatRetry,
} from "@/lib/rate-limit";

export interface ActionState {
  error?: string;
  ok?: boolean;
  message?: string;
}

async function siteOrigin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function registerAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = registerSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tidak valid" };
  }

  const limit = await checkRegisterLimit();
  if (!limit.allowed) {
    return {
      error: `Terlalu banyak pendaftaran dari jaringan ini. Coba lagi dalam ${formatRetry(limit.retryAfterSeconds)}.`,
    };
  }

  if (!(await verifyCaptcha(String(formData.get("h-captcha-response") ?? "")))) {
    return { error: "Verifikasi captcha gagal. Silakan coba lagi." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: { data: { full_name: parsed.data.fullName } },
  });

  if (error) return { error: error.message };

  // auto-confirm is on, so sign in immediately
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  if (signInError) return { ok: true, message: "Akun dibuat. Silakan masuk." };

  redirect("/dashboard");
}

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data tidak valid" };
  }

  const limit = await checkLoginLimit(parsed.data.email);
  if (!limit.allowed) {
    return {
      error: `Terlalu banyak percobaan masuk. Coba lagi dalam ${formatRetry(limit.retryAfterSeconds)}.`,
    };
  }

  if (!(await verifyCaptcha(String(formData.get("h-captcha-response") ?? "")))) {
    return { error: "Verifikasi captcha gagal. Silakan coba lagi." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: "Email atau password salah." };

  await clearLoginLimit(parsed.data.email);

  const next = String(formData.get("next") ?? "") || "/dashboard";
  const safeNext = next.startsWith("/") ? next : "/dashboard";
  redirect(safeNext);
}

export async function forgotAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = forgotSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) return { error: "Email tidak valid" };

  const limit = await checkForgotLimit(parsed.data.email);
  if (!limit.allowed) {
    return {
      error: `Terlalu banyak permintaan reset password. Coba lagi dalam ${formatRetry(limit.retryAfterSeconds)}.`,
    };
  }

  const supabase = await createClient();
  const origin = await siteOrigin();
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${origin}/auth/callback?next=/reset-password`,
  });

  return { ok: true, message: "Kalau email terdaftar, tautan reset sudah dikirim." };
}

export async function resetAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = resetSchema.safeParse({ password: formData.get("password") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Password tidak valid" };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: error.message };

  redirect("/dashboard");
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}