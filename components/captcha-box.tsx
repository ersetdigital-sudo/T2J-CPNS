"use client";

import { useEffect, useRef } from "react";

declare global {
  interface Window {
    hcaptcha?: {
      render: (el: HTMLElement, opts: Record<string, unknown>) => string;
      reset: (id?: string) => void;
    };
  }
}

const SITE_KEY = process.env.NEXT_PUBLIC_HCAPTCHA_SITE_KEY;

/**
 * Renders hCaptcha when NEXT_PUBLIC_HCAPTCHA_SITE_KEY is set, and mirrors the
 * token into a hidden input so the server action can verify it. Renders nothing
 * (and submits no token) when captcha is not configured.
 */
export function CaptchaBox({ name = "h-captcha-response" }: { name?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!SITE_KEY || !ref.current) return;

    let cancelled = false;
    const render = () => {
      if (cancelled || !ref.current || !window.hcaptcha) return;
      window.hcaptcha.render(ref.current, {
        sitekey: SITE_KEY,
        callback: (token: string) => {
          if (inputRef.current) inputRef.current.value = token;
        },
        "expired-callback": () => {
          if (inputRef.current) inputRef.current.value = "";
        },
        "error-callback": () => {
          if (inputRef.current) inputRef.current.value = "";
        },
      });
    };

    if (window.hcaptcha) {
      render();
    } else {
      const existing = document.querySelector<HTMLScriptElement>("script[data-hcaptcha]");
      if (existing) {
        existing.addEventListener("load", render, { once: true });
      } else {
        const s = document.createElement("script");
        s.src = "https://js.hcaptcha.com/1/api.js";
        s.async = true;
        s.defer = true;
        s.dataset.hcaptcha = "1";
        s.addEventListener("load", render, { once: true });
        document.head.appendChild(s);
      }
    }

    return () => {
      cancelled = true;
    };
  }, []);

  if (!SITE_KEY) return null;

  return (
    <div>
      <div ref={ref} className="flex justify-center" />
      <input ref={inputRef} type="hidden" name={name} />
    </div>
  );
}