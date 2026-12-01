import "server-only";

import { headers } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
  attempts: number;
}

/** Best-effort caller identity: reverse-proxy aware, falls back to a stable marker. */
export async function callerIp(): Promise<string> {
  const h = await headers();
  const fwd = h.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return h.get("x-real-ip") ?? h.get("cf-connecting-ip") ?? "unknown";
}

async function hit(bucket: string, max: number, windowSeconds: number, blockSeconds: number): Promise<RateLimitResult> {
  const supabase = createAdminClient();
  const { data, error } = await supabase.rpc("hit_rate_limit", {
    p_bucket: bucket,
    p_max_attempts: max,
    p_window_seconds: windowSeconds,
    p_block_seconds: blockSeconds,
  });

  // Fail open: a broken limiter must not lock users out of their own account.
  if (error || !data) {
    return { allowed: true, retryAfterSeconds: 0, attempts: 0 };
  }

  const row = data as { allowed: boolean; retry_after_seconds: number; attempts: number };
  return {
    allowed: row.allowed,
    retryAfterSeconds: row.retry_after_seconds ?? 0,
    attempts: row.attempts ?? 0,
  };
}

/** 5 attempts / 15 min window, then a 15 min block — keyed by email + IP. */
export async function checkLoginLimit(email: string): Promise<RateLimitResult> {
  return hit(`login:${email.toLowerCase()}|${await callerIp()}`, 5, 900, 900);
}

export async function clearLoginLimit(email: string): Promise<void> {
  const supabase = createAdminClient();
  await supabase.rpc("clear_rate_limit", { p_bucket: `login:${email.toLowerCase()}|${await callerIp()}` });
}

/** 3 requests / hour per email + IP for password reset emails. */
export async function checkForgotLimit(email: string): Promise<RateLimitResult> {
  return hit(`forgot:${email.toLowerCase()}|${await callerIp()}`, 3, 3600, 3600);
}

/** 5 registrations / hour per IP. */
export async function checkRegisterLimit(): Promise<RateLimitResult> {
  return hit(`register:${await callerIp()}`, 5, 3600, 3600);
}

export function formatRetry(seconds: number): string {
  const mins = Math.ceil(seconds / 60);
  return mins <= 1 ? "1 menit" : `${mins} menit`;
}