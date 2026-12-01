import Link from "next/link";
import type { ReactNode } from "react";

const SHEET = Array.from({ length: 40 }, (_, i) => i + 1);
const DONE = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24]);
const FLAGGED = new Set([9, 23]);
const CURRENT = 25;

const SCORES = [
  { code: "TWK", value: 108, max: 150, color: "#FFB020" },
  { code: "TIU", value: 132, max: 175, color: "#5B8DEF" },
  { code: "TKP", value: 186, max: 225, color: "#4ADE80" },
];

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] bg-[#F3F5FA]">
      {/* Brand panel */}
      <aside className="relative hidden lg:flex flex-col justify-between overflow-hidden bg-[#0B1530] p-12 xl:p-16 text-white">
        {/* structural grid, not decoration: echoes a CAT interface */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
            backgroundSize: "56px 56px",
            maskImage: "radial-gradient(ellipse at 20% 10%, #000 30%, transparent 75%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -left-32 top-1/3 h-[420px] w-[420px] rounded-full bg-[#1E4FD8]/25 blur-[120px]"
        />

        <div className="relative">
          <Link href="/" className="hd inline-flex items-baseline gap-1.5 font-extrabold text-2xl tracking-tight">
            <img src="/logo.svg" alt="" className="mr-2 inline-block h-[1.5em] w-[1.5em] self-center align-[-0.35em]" />T2J <span className="text-[#FFB020]">CPNS</span>
          </Link>
          <p className="mt-2 text-sm text-white/40">Simulasi CAT SKD CPNS</p>
        </div>

        <div className="relative max-w-lg">
          <h1 className="hd text-[2.6rem] xl:text-5xl font-extrabold leading-[1.08] tracking-tight">
            Kerjakan seperti
            <br />
            ujian aslinya.
          </h1>
          <p className="mt-5 text-white/60 text-[15px] leading-relaxed max-w-md">
            Timer berjalan di server, soal terkunci sampai waktu habis, dan skor TWK/TIU/TKP
            dihitung otomatis. Tidak ada yang bisa diakali.
          </p>

          {/* the product's own vernacular: a live CAT sheet */}
          <div className="mt-9 rounded-2xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-sm">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold tracking-[0.14em] text-white/35">
                SISA WAKTU
              </span>
              <span className="hd text-xl font-bold tabular-nums text-white">00:47:12</span>
            </div>

            <div className="mt-4 grid grid-cols-8 gap-1.5">
              {SHEET.map((n) => {
                const state = n === CURRENT ? "cur" : FLAGGED.has(n) ? "flag" : DONE.has(n) ? "done" : "";
                return (
                  <span
                    key={n}
                    className={`grid h-6 place-items-center rounded-md text-[10px] font-semibold ${
                      state === "done"
                        ? "bg-emerald-500/90 text-white"
                        : state === "flag"
                          ? "bg-[#FFB020] text-[#0B1530]"
                          : state === "cur"
                            ? "bg-[#1E4FD8] text-white ring-2 ring-white/70"
                            : "bg-white/[0.07] text-white/35"
                    }`}
                  >
                    {n}
                  </span>
                );
              })}
            </div>

            <div className="mt-5 space-y-2.5">
              {SCORES.map((s) => (
                <div key={s.code} className="flex items-center gap-3">
                  <span className="w-8 text-[11px] font-bold text-white/40">{s.code}</span>
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                    <span
                      className="block h-full rounded-full"
                      style={{ width: `${(s.value / s.max) * 100}%`, background: s.color }}
                    />
                  </span>
                  <span className="hd w-8 text-right text-[11px] font-bold tabular-nums text-white/70">
                    {s.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <p className="relative text-xs text-white/25">
          © {new Date().getFullYear()} T2J CPNS — bukan situs resmi BKN.
        </p>
      </aside>

      {/* Form panel */}
      <main className="flex flex-col">
        <div className="flex items-center justify-between px-6 py-5 lg:px-10">
          <Link href="/" className="hd font-extrabold text-xl lg:hidden">
            <img src="/logo.svg" alt="" className="mr-2 inline-block h-[1.5em] w-[1.5em] self-center align-[-0.35em]" />T2J <span className="text-[#FFB020]">CPNS</span>
          </Link>
          <Link
            href="/"
            className="hidden lg:inline-flex text-sm font-semibold text-slate-400 transition hover:text-[#0B1530]"
          >
            ← Kembali ke beranda
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-center px-6 pb-16">
          <div className="w-full max-w-[26rem]">{children}</div>
        </div>
      </main>
    </div>
  );
}