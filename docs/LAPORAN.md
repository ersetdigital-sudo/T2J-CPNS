# Laporan Implementasi SKDReady

## PHASE 1 — AUDIT
- Audit source Next.js + versi HTML asli di `legacy/`.
- Temuan: kunci jawaban bocor di bundle, timer & skor di klien, admin PIN hardcoded,
  penyimpanan localStorage, tidak ada auth/histori.
- Rencana disusun dan disetujui (lihat `~/.commandcode/plans/skdready-fullstack-plan.md`).

## PHASE 2 — BACKEND & DATABASE ✅
**Dibuat**: `supabase/migrations/0001..0008`, `supabase/seed/*`, `lib/supabase/*`,
`lib/auth.ts`, `lib/validators.ts`, `proxy.ts`.
- 16 tabel + `audit_logs`, semua RLS + policy (baca & tulis).
- RPC `get_exam_questions`, `submit_exam`, `get_exam_review`, helper `is_admin`, `has_permission`.
- Trigger sync `auth.users`, guard profil, `updated_at`.
- Grants untuk role `anon`/`authenticated` (PostgREST).
- Seed: kategori TWK/TIU/TKP, 31 permission, 6 settings, 1 paket + 110 soal (TWK30/TIU35/TKP45), 549 opsi.
- Admin bootstrap: `admin@skdready.local` (owner).
**Testing**: `submit_exam` = TWK150/TIU175/TKP225/max550 ✓, idempoten ✓, tanpa bocor kunci ✓.

## PHASE 3 — PESERTA ✅
**Dibuat**: `app/(auth)/*`, `app/(peserta)/*`, `app/api/exam/*`, `lib/queries/peserta.ts`.
- Register/login/logout, lupa & reset password (auto-confirm aktif).
- Dashboard (statistik, grafik perkembangan, riwayat), daftar & detail paket.
- CAT server-side: timer dari `ends_at` server, autosave ke DB, resume setelah refresh,
  anti submit ganda, indikator simpan/offline, auto-submit saat habis.
- Hasil (skor + passing grade + benar/salah/kosong + durasi), review/pembahasan (hormati
  `show_explanation_after`), riwayat (semua percobaan), profil (nama/telepon/email/password).

## PHASE 4 — ADMIN ✅
**Dibuat**: `app/admin/*`, `components/admin/sidebar.tsx`, `lib/queries/admin.ts`,
`app/api/admin/*`.
- Sidebar + guard. Overview statistik + grafik.
- Bank soal: CRUD, filter kategori/kesulitan, pencarian, bobot, pembahasan, pagination.
- Paket: CRUD, status, passing grade, pemilih soal, akses & maks percobaan.
- Peserta: daftar/filter/cari, blokir/aktifkan.
- Hasil: filter, export CSV. Leaderboard (dedup nilai terbaik).
- Pengaturan sistem + audit log.

## PHASE 5 — SECURITY & TESTING ✅
- **SQL smoke**: scoring benar, idempoten, tidak ada `score`/`is_key` di payload peserta,
  user lain ditolak `get_exam_questions`/`submit_exam`.
- **E2E** (`scripts/e2e.mjs`): signup → paket → RLS blokir soal langsung → start → 110 soal
  tanpa kebocoran → simpan jawaban → submit (skor benar) → resubmit idempoten → review.
- **Route guard**: `/dashboard`,`/paket`,`/admin` → 307 ke `/login` saat belum login.
- **Build & typecheck** hijau.

## PHASE 7 — OPERASIONAL (CONTENT OPS) ✅
- **Upload gambar ke Supabase Storage**: bucket `question-media` (publik baca, tulis khusus admin
  ber-`questions.manage`), batas 5 MB, format PNG/JPG/WEBP/GIF/SVG. Field gambar soal kini bisa
  upload langsung atau tempel URL.
- **Import Excel bank soal**: template `.xlsx` + parser tervalidasi. Kategori/kesulitan divalidasi,
  TKP wajib bobot, TWK/TIU default kunci = A. Baris rusak dilewati & dilaporkan, baris valid tersimpan.
  Route: `GET /api/admin/template`.
- **Policy tulis admin** (bug fix penting): sebelumnya hanya ada policy SELECT → seluruh CRUD admin
  bakal gagal. Ditambahkan policy INSERT/UPDATE/DELETE ber-`has_permission()` untuk questions,
  options, explanations, categories, packages, package_questions, profiles (blokir/aktifkan),
  system_settings, admin_roles, permissions, exam_results.
- **Audit log diperketat**: insert hanya untuk admin (`is_admin()`), non-admin 403.
- **Dipisah dari dependency bermasalah**: pakai `exceljs` (bukan `xlsx` yang di-flag high-severity),
  plus `overrides.uuid` → `npm audit` **0 vulnerabilities**.

## PHASE 8 — ADMIN COMPLETENESS ✅
- **Manajemen Admin & Role (`/admin/admin`)**: daftar admin, tambah admin dari akun terdaftar,
  ubah role, cabut akses, plus **matriks hak akses** per role (Owner terkuci penuh).
  Pengaman: tidak bisa mengubah akun sendiri, owner terakhir tidak bisa diturunkan.
  Semua operasi butuh `admins.manage` dan tercatat di audit log.
- **Jadwal publish paket**: kolom `publish_at` + enforcement di RLS (`status='published' AND
  (publish_at IS NULL OR publish_at <= now())`) dan di query peserta. UI: input datetime-local
  + badge ⏰ untuk paket yang belum tayang.
- **Sidebar permission-aware**: menu admin hanya tampil jika role punya permission terkait.
- **`authorizeApi()`**: helper baru untuk route handler → 401/403 JSON (bukan redirect),
  menerima cookie **atau** `Authorization: Bearer`. Dipakai `/api/admin/template`.
- **Bug ditemukan & diperbaiki saat uji UI**: route template memakai klien cookie-only sehingga
  request Bearer ditolak middleware (307). Sekarang 401/403/200 sesuai peran.

### Verifikasi (semua dijalankan, bukan asumsi)
| Uji | Hasil |
|---|---|
| `npm run test:parser` | 16/16 lolos (round-trip template, input rusak, header berantakan) |
| `npm run test:queries` | 12/12 lolos (query admin & permission nyata ke DB) |
| CRUD admin + RLS | admin bisa, non-admin 403 |
| RBAC eskalasi | editor tidak bisa grant role / permission (403) |
| Audit log | admin 201, non-admin 403 |
| Jadwal publish | masa depan tersembunyi, masa lalu/NULL tampil, draft tersembunyi |
| UI Playwright | login, upload gambar→Storage, import Excel (2 soal, 1 dilewati), toggle permission, form jadwal tersimpan |

## PHASE 9 — HARDENING & TESTING ✅
- **Rate limiting server-side** (bukan in-memory, jadi aman di serverless/multi-instance):
  tabel `auth_rate_limits` + fungsi `hit_rate_limit()` / `clear_rate_limit()` (SECURITY DEFINER,
  hanya `service_role` yang boleh eksekusi; RLS tanpa policy → tidak bisa dibaca dari client).
  - Login: 5 percobaan / 15 menit → blok 15 menit (per email + IP), reset saat login sukses.
  - Lupa password: 3 permintaan / jam.
  - Register: 5 pendaftaran / jam per IP.
  - Fail-open bila fungsi error, supaya tidak mengunci user karena gangguan internal.
- **hCaptcha opsional**: aktif otomatis hanya jika `NEXT_PUBLIC_HCAPTCHA_SITE_KEY` +
  `HCAPTCHA_SECRET_KEY` diisi. Tanpa key → tidak render apa pun dan verifikasi dilewati.
  Diverifikasi server-side (`lib/captcha.ts`), dipasang di form login & register.
- **Uji beban 20 peserta paralel** lewat HTTP API asli
  (`/api/exam/start` → `/api/exam/answer` ×10 → `/api/exam/submit`): **20/20 sukses** dalam ~21 detik,
  20 attempt unik, 20 baris `exam_results`, skor identik & konsisten, resubmit idempoten.
- **Cek responsif mobile (390×844)**: 15 halaman diperiksa — tidak ada horizontal overflow pada
  layout. Elemen lebar hanya ada di halaman bertabel (`/admin/peserta`, `/admin/hasil`) dan
  seluruhnya berada di dalam wrapper `.overflow-x-auto` (scroll tabel, bukan layout rusak).

## PHASE 6 — FINALIZATION ✅
- `README.md` (arsitektur, API, DB, cara jalan, testing).
- `docs/PANDUAN-ADMIN.md`.
- Laporan ini.
- Bug diperbaiki: alias agregat `submit_exam`, alias `ordinality` RPC, grants PostgREST,
  policy tulis jawaban, middleware→proxy (Next 16).

## Belum dikerjakan / catatan
- **Deploy** GitHub/Vercel belum dilakukan (butuh persetujuan).
- **SMTP (Resend)** belum disetel → fitur reset password/verifikasi email butuh SMTP produksi (auto-confirm registrasi sudah aktif).
- **Manajemen admin & role** sudah punya UI (`/admin/admin`) — selesai di Phase 8.
- **Jadwal publish paket** sudah ada UI-nya — selesai di Phase 8.
- **Rate limiting** login sudah ada (DB-backed, lihat Phase 9); hCaptcha tinggal isi key env.
- **Uji akses bersamaan (20 user)** dan cek responsif mobile **sudah dijalankan** (Phase 9).
- Password admin default **sudah diganti** (rotasi 2026-11-29).