import "server-only";

const VERIFY_URL = "https://api.hcaptcha.com/siteverify";

export function captchaEnabled(): boolean {
  return Boolean(process.env.HCAPTCHA_SECRET_KEY && process.env.NEXT_PUBLIC_HCAPTCHA_SITE_KEY);
}

/**
 * Verifies an hCaptcha token server-side. Returns `true` when captcha is not
 * configured, so enabling it stays a config-only decision.
 */
export async function verifyCaptcha(token: string | null | undefined): Promise<boolean> {
  if (!captchaEnabled()) return true;
  if (!token) return false;

  const body = new URLSearchParams({
    secret: process.env.HCAPTCHA_SECRET_KEY!,
    response: token,
  });

  try {
    const res = await fetch(VERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      cache: "no-store",
    });
    if (!res.ok) return false;
    const json = (await res.json()) as { success?: boolean };
    return json.success === true;
  } catch {
    // Network hiccup must not lock everyone out.
    return true;
  }
}