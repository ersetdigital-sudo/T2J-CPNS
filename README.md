# SKDReady — Dokumentasi

Platform tryout CAT SKD CPNS full-stack: Next.js 16 (App Router) + Supabase (Postgres, Auth).

## Arsitektur

```
Peserta ─┐
         ├─ Next.js ── Supabase (Postgres + Auth)
Admin  ──┘     │
               ├─ Server Components : baca data lewat RLS (session user)
               ├─ Server Actions    : mutasi admin (cek permission + audit log)
               └─ Route Handlers    : /api/exam/* (start, answer, submit, heartbeat)
```

Prinsip keamanan:
- Kunci jawaban & bobot **tidak pernah** dikirim ke browser sebelum ujian dikumpulkan.
- Nilai dihitung di Postgres (`submit_exam()`), idempoten (anti submit ganda).
- Timer memakai `ends_at` di server; klien hanya menampilkan (anti ubah jam perangkat).
- Semua tabel ber-RLS; `service_role` hanya dipakai di server (`lib/supabase/admin.ts`).
- Aksi admin dicatat di `audit_logs`.

## Struktur folder

```
app/
  (auth)/            login, register, forgot-password, reset-password
  (peserta)/         dashboard, paket, ujian, hasil, review, riwayat, profil
  admin/             overview, soal, paket, peserta, hasil, leaderboard, pengaturan
  api/exam/          start | answer | submit | heartbeat
  api/admin/         export (CSV), package-questions
  auth/              callback, signout
components/ui.tsx    kit UI (Card, Button, Input, Badge, StatCard, dll)
lib/supabase/        client, server, admin, proxy
lib/queries/         peserta.ts, admin.ts
lib/auth.ts          getSessionUser, requireUser, requireAdmin, can
lib/validators.ts    skema zod
middeware            -> proxy.ts (refresh session + proteksi route)
supabase/migrations/ skema, RLS, RPC, grants
supabase/seed/       kategori, permission, settings, bank soal, bootstrap admin
supabase/tests/      smoke test SQL (scoring, security)
scripts/             apply-sql.ps1, gen-seed.mjs, e2e.mjs
```

## Database (16 tabel)

`users`, `user_profiles`, `admin_roles`, `permissions`, `question_categories`,
`questions`, `question_options`, `question_explanations`, `exam_packages`,
`exam_package_questions`, `exam_attempts`, `exam_sessions`, `exam_answers`,
`exam_results`, `system_settings`, `audit_logs`.

### RPC

| Fungsi | Kegunaan |
|---|---|
| `get_exam_questions(attempt_id)` | Soal untuk peserta — **tanpa** `score`/kunci. Cek kepemilikan. |
| `submit_exam(attempt_id)` | Hitung skor TWK/TIU/TKP, simpan `exam_results`, set `submitted`. Idempoten. |
| `get_exam_review(attempt_id)` | Soal + jawaban + kunci + pembahasan (hormati `show_explanation_after`). |
| `is_admin()`, `has_permission(text)` | Helper RLS/RBAC. |
| `server_now()` | Waktu server. |

## API

| Endpoint | Metode | Auth | Fungsi |
|---|---|---|---|
| `/api/exam/start` | POST | user | Buat/lanjutkan attempt + snapshot urutan soal |
| `/api/exam/answer` | POST | user | Autosave jawaban (hanya attempt `in_progress` & belum lewat deadline) |
| `/api/exam/submit` | POST | user | Kumpulkan → hitung skor di server |
| `/api/exam/heartbeat` | GET | user | Sinkron waktu server; auto-submit jika deadline lewat |
| `/api/admin/export` | GET | admin | Export hasil ujian (CSV) |
| `/api/admin/package-questions` | GET | admin | Daftar soal untuk pemilih paket |

Semua route menerima session cookie (browser) **atau** `Authorization: Bearer <token>`.

## Menjalankan

```bash
npm install
npm run dev        # http://localhost:3000
npm run build
npm run typecheck
```

`.env.local` (jangan di-commit):

```
NEXT_PUBLIC_SUPABASE_URL=https://<ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
SUPABASE_SECRET_KEY=sb_secret_...          # server only
```

> Catatan: di mesin ini port 3000 dipakai proyek lain, jadi dev dijalankan di `-p 3100`.

## Deploy

- Production: <https://skd-ready.vercel.app>
- Repo: <https://github.com/ersetdigital-sudo/skd-ready> (private)
- Proyek Vercel: `nexa-ai25/skd-ready`

Environment variables di Vercel (production, preview, development):

| Variabel | Keterangan |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL project Supabase |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | publishable key (aman di client) |
| `SUPABASE_SECRET_KEY` | **secret**, server-only |

Supabase Auth → URL Configuration sudah diarahkan ke domain produksi:

- Site URL: `https://skd-ready.vercel.app`
- Redirect URLs: `http://localhost:3000`, `http://localhost:3100`,
  `https://skd-ready.vercel.app`, `https://*-nexa-ai25.vercel.app`

Deploy manual: `vercel deploy --prod --yes`.

## Migrasi & seed

```powershell
powershell -File scripts\apply-sql.ps1 -File supabase\migrations\0001_init.sql
# ... 0002..0008 berurutan
powershell -File scripts\apply-sql.ps1 -File supabase\seed\0001_static.sql
powershell -File scripts\apply-sql.ps1 -File supabase\seed\0002_bank_soal.sql
powershell -File scripts\apply-sql.ps1 -File supabase\seed\0003_bootstrap_admin.sql
```

`scripts/apply-sql.ps1` memakai Supabase Management API (karena MCP dalam mode read-only).

## Akun admin

Akun admin pertama (role **owner**) dibuat lewat skrip bootstrap di bawah; kredensialnya tidak disimpan di repo.

Bootstrap admin baru:
1. Buat user di Supabase Auth (dashboard) atau via `POST /auth/v1/admin/users`.
2. Jalankan `supabase/seed/0003_bootstrap_admin.sql` (sesuaikan email).
   Atau insert: `insert into admin_roles(user_id, role) values ('<uuid>','admin');`

## Peran & permission

- `owner` — semua permission termasuk `admins.manage`.
- `admin` — kelola soal, paket, peserta, hasil, pengaturan, audit.
- `editor` — baca/tulis soal & baca paket/hasil (tanpa pengaturan).

Daftar permission ada di tabel `permissions`.

## Testing

```bash
# SQL (scoring + idempotency)
powershell -File scripts\apply-sql.ps1 -File supabase\tests\submit_exam_smoke.sql

# End-to-end (butuh dev server jalan)
node --env-file=.env.local scripts/e2e.mjs
```

E2E memverifikasi: signup → paket terlihat → soal langsung diblokir RLS →
start → payload 110 soal tanpa kebocoran kunci → simpan jawaban → submit (skor benar) →
resubmit idempoten → review tersedia.