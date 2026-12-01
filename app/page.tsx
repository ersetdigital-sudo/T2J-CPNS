import Link from "next/link";
import { listPublishedPackages } from "@/lib/queries/peserta";
import { getSessionUser } from "@/lib/auth";
import { CATEGORY_NAMES } from "@/lib/constants";

const STEPS = [
  { t: "Daftar", d: "Nama, email, password. Selesai dalam semenit." },
  { t: "Pilih paket", d: "Tiap paket punya komposisi soal dan durasi sendiri." },
  { t: "Kerjakan", d: "Tandai soal yang ragu, lanjut dulu, balik lagi sebelum waktu habis." },
  { t: "Bedah hasil", d: "Lihat skor per subtes, lalu pelajari soal yang masih salah." },
];

// Segmen bar komposisi soal per paket: makin gelap = subtes pertama.
const SEGMENT_TONES = ["bg-blue", "bg-blue/55", "bg-blue/25"];

const SAMPLE_SCORES = [
  { k: "TWK", v: 105, max: 150 },
  { k: "TIU", v: 140, max: 175 },
  { k: "TKP", v: 178, max: 225 },
];

const pill =
  "hd inline-flex items-center justify-center rounded-full font-bold transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue/25";

export default async function HomePage() {
  const [user, packages] = await Promise.all([getSessionUser(), listPublishedPackages()]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "T2J CPNS",
    description:
      "Simulasi CAT SKD CPNS: pilih paket tryout, kerjakan dengan timer, dan hasil keluar otomatis.",
    applicationCategory: "EducationalApplication",
    operatingSystem: "Web",
    inLanguage: "id-ID",
    offers: { "@type": "Offer", price: "0", priceCurrency: "IDR" },
  };

  const totalSoal = packages.reduce((a, p) => a + p.question_count, 0);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="min-h-screen bg-white text-ink overflow-x-clip">
        {/* Header */}
        <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/80 backdrop-blur">
          <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
            <Link href="/" className="hd font-extrabold text-lg tracking-tight">
              <img src="/logo.svg" alt="" className="mr-2 inline-block h-[1.5em] w-[1.5em] self-center align-[-0.35em]" />T2J <span className="text-blue">CPNS</span>
            </Link>
            <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
              <a href="#cara-main" className="hover:text-ink">Cara main</a>
              <a href="#paket" className="hover:text-ink">Paket</a>
              <a href="#fitur" className="hover:text-ink">Fitur</a>
            </nav>
            <div className="flex items-center gap-4 text-sm font-semibold">
              {user ? (
                <Link href="/dashboard" className={`${pill} bg-ink text-white px-5 py-2 hover:bg-ink/90`}>
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link href="/login" className="text-slate-600 hover:text-ink">
                    Masuk
                  </Link>
                  <Link href="/register" className={`${pill} bg-ink text-white px-5 py-2 hover:bg-ink/90`}>
                    Daftar gratis
                  </Link>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Hero */}
        <section className="relative">
          <div aria-hidden="true" className="dots absolute inset-x-0 top-0 h-[560px] -z-0" />
          <div className="relative max-w-6xl mx-auto px-6 pt-16 pb-20 lg:pt-24 lg:pb-28 grid lg:grid-cols-[1.1fr_1fr] gap-14 lg:gap-12 items-center">
            <div>
              <p className="rise inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-[13px] font-semibold text-slate-600 mb-6">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-blue" />
                Tryout SKD CPNS · Gratis
              </p>
              <h1
                className="rise hd text-[2.6rem] sm:text-6xl lg:text-[4.25rem] font-extrabold tracking-[-0.035em] leading-[1.02] mb-6"
                style={{ animationDelay: "60ms" }}
              >
                Biar hari-H terasa seperti <span className="text-blue">latihan.</span>
              </h1>
              <p
                className="rise text-slate-600 text-lg leading-relaxed max-w-md mb-9"
                style={{ animationDelay: "120ms" }}
              >
                Kerjakan soal TWK, TIU, dan TKP di layar dan timer yang meniru CAT. Begitu selesai, skor
                langsung keluar dan kamu bisa membedah soal yang masih salah.
              </p>
              <div className="rise flex flex-wrap items-center gap-3" style={{ animationDelay: "180ms" }}>
                <Link
                  href={user ? "/paket" : "/register"}
                  className={`${pill} bg-blue text-white px-7 py-3.5 hover:bg-blue/90`}
                >
                  {user ? "Lanjut latihan" : "Coba tryout gratis"}
                </Link>
                <a
                  href="#paket"
                  className={`${pill} border border-slate-300 text-ink px-7 py-3.5 hover:border-ink`}
                >
                  Lihat paket
                </a>
              </div>
              <ul
                className="rise mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-500"
                style={{ animationDelay: "240ms" }}
              >
                <li>TWK · TIU · TKP</li>
                <li>Timer dari server</li>
                <li>Pembahasan tiap soal</li>
                {totalSoal > 0 && <li>{totalSoal.toLocaleString("id-ID")} soal tersedia</li>}
              </ul>
            </div>

            {/* Pratinjau layar ujian: pakai kelas .opt dan .nb yang sama dengan halaman ujian */}
            <div
              aria-hidden="true"
              className="rise relative pb-32"
              style={{ animationDelay: "140ms" }}
            >
              <div className="rounded-3xl border border-slate-200 bg-bg p-3 sm:p-4 shadow-[0_30px_60px_-30px_rgba(11,21,48,0.25)]">
                <div className="rounded-2xl bg-white border border-slate-200">
                  <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200 text-sm">
                    <span className="font-semibold">TWK · Soal 12 dari 30</span>
                    <span className="hd font-bold tabular-nums text-slate-700">01:24:10</span>
                  </div>
                  <div className="grid sm:grid-cols-[1fr_150px]">
                    <div className="p-5">
                      <p className="font-medium mb-4">Sila ketiga Pancasila berbunyi ...</p>
                      <div className="space-y-2.5 text-sm">
                        {[
                          "Ketuhanan Yang Maha Esa",
                          "Kemanusiaan yang adil dan beradab",
                          "Persatuan Indonesia",
                          "Keadilan sosial bagi seluruh rakyat Indonesia",
                        ].map((o, i) => (
                          <div key={o} className={`opt !py-2.5 ${i === 2 ? "sel" : ""}`}>
                            <b className="!w-7 !h-7 text-xs">{"ABCD"[i]}</b>
                            <span className="pt-0.5">{o}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="hidden sm:block border-l border-slate-200 p-4">
                      <p className="text-xs font-semibold text-slate-500 mb-3">Nomor soal</p>
                      <div className="grid grid-cols-4 gap-1.5">
                        {Array.from({ length: 16 }, (_, i) => i + 1).map((n) => (
                          <div
                            key={n}
                            className={`nb grid place-items-center !text-[11px] ${
                              n <= 11 ? "done" : n === 14 ? "flag" : n === 12 ? "cur" : ""
                            }`}
                          >
                            {n}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Kartu hasil mengambang */}
              <div className="hidden sm:block absolute bottom-2 left-0 lg:-left-10 w-60 rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_20px_40px_-20px_rgba(11,21,48,0.3)]">
                <p className="text-xs font-semibold text-slate-500 mb-3">Contoh hasil tryout</p>
                <div className="space-y-2.5">
                  {SAMPLE_SCORES.map((s) => (
                    <div key={s.k}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="font-semibold">{s.k}</span>
                        <span className="tabular-nums text-slate-500">{s.v}</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                        <div className="h-full bg-blue rounded-full" style={{ width: `${(s.v / s.max) * 100}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Cara main */}
        <section id="cara-main" className="max-w-6xl mx-auto px-6 py-16 lg:py-24 scroll-mt-16">
          <p className="text-sm font-semibold text-blue mb-3">Cara main</p>
          <h2 className="hd text-3xl md:text-4xl font-extrabold tracking-[-0.025em] leading-tight max-w-xl mb-12">
            Dari daftar sampai skor, empat langkah saja.
          </h2>
          <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-10">
            {STEPS.map((s, i) => (
              <li key={s.t}>
                <p className="hd text-5xl font-extrabold tracking-tight text-slate-200 mb-4">0{i + 1}</p>
                <p className="hd font-bold text-lg mb-1.5">{s.t}</p>
                <p className="text-sm text-slate-600 leading-relaxed">{s.d}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Paket */}
        <section id="paket" className="bg-bg border-y border-slate-200 scroll-mt-16">
          <div className="max-w-6xl mx-auto px-6 py-16 lg:py-24">
            <div className="flex items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-sm font-semibold text-blue mb-3">Paket tryout</p>
                <h2 className="hd text-3xl md:text-4xl font-extrabold tracking-[-0.025em] leading-tight">
                  Pilih satu, mulai kapan saja.
                </h2>
              </div>
              {user && packages.length > 0 && (
                <Link href="/paket" className="text-sm font-semibold text-blue hover:underline shrink-0">
                  Semua paket →
                </Link>
              )}
            </div>

            {packages.length ? (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {packages.map((p) => {
                  const total = p.category_counts.reduce((a, c) => a + c.total, 0) || 1;
                  const ready = p.question_count > 0;
                  return (
                    <article
                      key={p.id}
                      className="rounded-3xl border border-slate-200 bg-white p-7 flex flex-col transition hover:border-slate-300 hover:shadow-[0_20px_40px_-24px_rgba(11,21,48,0.25)]"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="hd font-extrabold text-xl tracking-tight">{p.name}</h3>
                        {!ready && (
                          <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-500">
                            Segera hadir
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-slate-500 mt-1 mb-6">
                        {ready ? `${p.question_count} soal` : "Soal sedang disiapkan"} · {p.duration_minutes} menit
                      </p>

                      <div className="flex h-2 rounded-full overflow-hidden bg-slate-100 mb-4" aria-hidden="true">
                        {p.category_counts.map((c, i) => (
                          <i
                            key={c.category_code}
                            className={SEGMENT_TONES[i % SEGMENT_TONES.length]}
                            style={{ width: `${(c.total / total) * 100}%` }}
                          />
                        ))}
                      </div>
                      <ul className="space-y-1.5 text-sm mb-7">
                        {p.category_counts.map((c, i) => (
                          <li key={c.category_code} className="flex items-center gap-2.5">
                            <span
                              aria-hidden="true"
                              className={`h-2 w-2 rounded-full ${SEGMENT_TONES[i % SEGMENT_TONES.length]}`}
                            />
                            <span className="font-semibold">{c.category_code}</span>
                            <span className="text-slate-500 truncate">{CATEGORY_NAMES[c.category_code]}</span>
                            <span className="ml-auto tabular-nums text-slate-600">{c.total}</span>
                          </li>
                        ))}
                      </ul>

                      {ready ? (
                        <Link
                          href={user ? `/paket/${p.slug}` : "/register"}
                          className={`${pill} mt-auto bg-ink text-white px-5 py-3 text-sm hover:bg-ink/90`}
                        >
                          {user ? "Mulai tryout" : "Daftar & mulai"}
                        </Link>
                      ) : (
                        <span className="hd mt-auto rounded-full bg-slate-100 px-5 py-3 text-sm font-bold text-slate-400 text-center">
                          Belum bisa dikerjakan
                        </span>
                      )}
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
                <p className="hd font-bold">Belum ada paket yang dibuka</p>
                <p className="text-sm text-slate-500 mt-1">Paket pertama akan muncul di sini begitu dipublikasikan.</p>
              </div>
            )}
          </div>
        </section>

        {/* Fitur */}
        <section id="fitur" className="max-w-6xl mx-auto px-6 py-16 lg:py-24 scroll-mt-16">
          <p className="text-sm font-semibold text-blue mb-3">Fitur</p>
          <h2 className="hd text-3xl md:text-4xl font-extrabold tracking-[-0.025em] leading-tight max-w-2xl mb-12">
            Latihan yang rasanya mirip ujian sungguhan.
          </h2>

          <div className="grid lg:grid-cols-3 gap-5">
            {/* Timer */}
            <div className="lg:col-span-2 rounded-3xl border border-slate-200 bg-bg p-7 flex flex-col justify-between gap-8">
              <div className="max-w-md">
                <h3 className="hd font-extrabold text-xl tracking-tight mb-2">Timer yang tidak bisa diakali</h3>
                <p className="text-slate-600 leading-relaxed">
                  Waktu dihitung di server, bukan di browser. Refresh atau tutup tab pun hitung mundurnya
                  jalan terus, persis seperti di ruang ujian.
                </p>
              </div>
              <div aria-hidden="true" className="rounded-2xl bg-white border border-slate-200 p-5 flex items-center gap-5">
                <span className="hd text-4xl font-extrabold tabular-nums tracking-tight">00:42:15</span>
                <div className="flex-1">
                  <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full w-[42%] rounded-full bg-blue" />
                  </div>
                  <p className="text-xs text-slate-500 mt-2">Sisa waktu · tetap jalan walau tab ditutup</p>
                </div>
              </div>
            </div>

            {/* Skor */}
            <div className="rounded-3xl border border-slate-200 bg-bg p-7 flex flex-col justify-between gap-8">
              <div>
                <h3 className="hd font-extrabold text-xl tracking-tight mb-2">Skor langsung keluar</h3>
                <p className="text-slate-600 leading-relaxed">
                  Nilai TWK, TIU, dan TKP dihitung otomatis begitu kamu submit.
                </p>
              </div>
              <div aria-hidden="true" className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
                {SAMPLE_SCORES.map((s) => (
                  <div key={s.k} className="flex items-center gap-3 text-sm">
                    <span className="w-9 font-semibold">{s.k}</span>
                    <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full rounded-full bg-blue" style={{ width: `${(s.v / s.max) * 100}%` }} />
                    </div>
                    <span className="w-8 text-right tabular-nums text-slate-500">{s.v}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Pembahasan */}
            <div className="rounded-3xl border border-slate-200 bg-bg p-7 flex flex-col justify-between gap-8">
              <div>
                <h3 className="hd font-extrabold text-xl tracking-tight mb-2">Bedah soal yang salah</h3>
                <p className="text-slate-600 leading-relaxed">
                  Buka ulang tiap soal: jawabanmu, kunci, dan penjelasan kenapa itu jawabannya.
                </p>
              </div>
              <div aria-hidden="true" className="rounded-2xl bg-white border border-slate-200 p-5 text-sm">
                <div className="flex items-center gap-2 mb-3">
                  <span className="font-semibold">Soal 12</span>
                  <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-semibold text-red-600">
                    Kamu: B
                  </span>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-600">
                    Kunci: C
                  </span>
                </div>
                <p className="text-slate-600 leading-relaxed">Sila ketiga Pancasila adalah Persatuan Indonesia.</p>
              </div>
            </div>

            {/* Riwayat */}
            <div className="lg:col-span-2 rounded-3xl border border-slate-200 bg-bg p-7 flex flex-col justify-between gap-8">
              <div className="max-w-md">
                <h3 className="hd font-extrabold text-xl tracking-tight mb-2">Lihat dirimu makin naik</h3>
                <p className="text-slate-600 leading-relaxed">
                  Setiap percobaan tersimpan. Bandingkan skor dari tryout ke tryout, dan lihat subtes mana
                  yang masih perlu digarap.
                </p>
              </div>
              <div aria-hidden="true" className="rounded-2xl bg-white border border-slate-200 p-5">
                <svg viewBox="0 0 300 70" className="w-full h-16" fill="none">
                  <polyline
                    points="10,58 85,46 160,38 235,22 290,10"
                    stroke="#1E4FD8"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {[
                    [10, 58],
                    [85, 46],
                    [160, 38],
                    [235, 22],
                    [290, 10],
                  ].map(([x, y]) => (
                    <circle key={x} cx={x} cy={y} r="4" fill="#fff" stroke="#1E4FD8" strokeWidth="2.5" />
                  ))}
                </svg>
                <div className="flex justify-between text-xs text-slate-500 mt-1">
                  <span>Tryout pertama</span>
                  <span>Terbaru</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Penutup */}
        <section className="max-w-6xl mx-auto px-6 pb-16 lg:pb-24">
          <div className="rounded-[2rem] bg-ink text-white px-8 py-14 sm:px-14 sm:py-16 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-xl">
              <h2 className="hd text-3xl md:text-4xl font-extrabold tracking-[-0.025em] leading-tight mb-3">
                Hari-H tidak bisa diulang. Latihannya bisa.
              </h2>
              <p className="text-white/70 text-lg">
                {user
                  ? "Pilih paket berikutnya dan lanjutkan latihanmu."
                  : "Daftar gratis, lalu kerjakan tryout pertamamu hari ini."}
              </p>
            </div>
            <Link
              href={user ? "/paket" : "/register"}
              className={`${pill} bg-white text-ink px-8 py-4 hover:bg-white/90 self-start lg:self-auto shrink-0`}
            >
              {user ? "Pilih paket" : "Mulai tryout gratis"}
            </Link>
          </div>
        </section>

        <footer className="border-t border-slate-200">
          <div className="max-w-6xl mx-auto px-6 py-8 flex flex-wrap items-center justify-between gap-4 text-sm text-slate-500">
            <div className="flex items-center gap-6">
              <span className="hd font-extrabold text-ink">
                <img src="/logo.svg" alt="" className="mr-2 inline-block h-[1.5em] w-[1.5em] self-center align-[-0.35em]" />T2J <span className="text-blue">CPNS</span>
              </span>
              {!user && (
                <>
                  <Link href="/login" className="hover:text-ink">Masuk</Link>
                  <Link href="/register" className="hover:text-ink">Daftar</Link>
                </>
              )}
            </div>
            <p>© {new Date().getFullYear()} T2J CPNS. Simulasi latihan, bukan bagian dari penyelenggara resmi seleksi CPNS.</p>
          </div>
        </footer>
      </div>
    </>
  );
}
