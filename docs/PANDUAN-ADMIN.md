# Panduan Admin SKDReady

## Login

1. Buka `/login`.
2. Masuk dengan akun admin (bootstrap: `admin@skdready.local`).
3. Setelah login, menu **Admin** muncul di navigasi peserta, atau akses langsung `/admin`.

> Segera ganti password default lewat halaman **Profil**.

## Overview
Statistik: total peserta, paket, pengerjaan, rata-rata nilai, tingkat kelulusan,
grafik aktivitas 14 hari, distribusi nilai, dan aktivitas terbaru.

## Bank Soal (`/admin/soal`)
- **Tambah soal**: pilih kategori (TWK/TIU/TKP), isi teks, kesulitan, status.
- **Bobot jawaban**:
  - TWK/TIU: benar = 5, salah/kosong = 0.
  - TKP: tiap pilihan 1–5.
- **+ Opsi / ✕**: tambah/hapus pilihan (min 2, maks 8).
- **Gambar soal**: klik **Upload gambar** (tersimpan di Supabase Storage) atau tempel URL.
- **Pembahasan**: isi teks pembahasan yang tampil saat review.
- Filter kategori/kesulitan + pencarian; klik soal di daftar untuk mengedit.

### Import massal (Excel)
1. Klik **⬇ Template** untuk mengunduh `template-soal-skdready.xlsx` beserta sheet petunjuk.
2. Isi baris: `Kategori, Soal, Gambar, Kesulitan, A–E, Bobot A–E, Pembahasan`.
   - **Bobot** cukup untuk TKP (1–5). Untuk TWK/TIU kosongkan → pilihan **A** dianggap kunci (skor 5).
3. Klik **Pilih file .xlsx**. Baris yang bermasalah dilewati dan dilaporkan, baris valid tetap masuk.
4. Import menambah soal baru (tidak menimpa). Soal masuk berstatus **Aktif**.

## Paket Tryout (`/admin/paket`)
- **+ Paket** → isi nama (slug otomatis), deskripsi.
- **Durasi**, **maks percobaan** (0 = bebas), **akses** (gratis/berbayar).
- **Status**: draft → published (tampil ke peserta) → archived.
- **Jadwal tayang** (opsional): jika diisi, paket berstatus *published* baru muncul ke
  peserta mulai waktu tersebut (server-side; zona waktu browser otomatis dikonversi). Badge
  ⏰ di daftar menandai paket yang belum tayang. Kosongkan = tayang langsung.
- **Pembahasan tampil**: setelah submit / hanya jika lulus / tidak.
- **Passing grade** per kategori + total.
- **Pilih soal**: buka pemilih, centang soal dari bank, simpan.
- Paket simulasi standar: TWK 30 / TIU 35 / TKP 45, total 110 soal.

## Admin & Role (`/admin/admin`)
Hanya bisa dibuka pemilik permission `admins.manage` (default: role **Owner**).
- **Daftar admin**: nama, email, role, terakhir masuk.
- **Tambah admin**: cari akun yang sudah terdaftar → pilih role (**Admin**/**Editor**) → Jadikan Admin.
- **Ubah role / Cabut akses** lewat kolom Aksi. Aturan pengaman:
  - Tidak bisa mengubah/mencabut akun sendiri.
  - Role **Owner** tidak bisa diturunkan/dicabut jika ia satu-satunya owner.
- **Matriks hak akses**: centang per permission per role (Owner terkunci penuh).
  Perubahan berlaku pada request berikutnya; sidebar admin otomatis menyesuaikan.

| Role | Ringkasan akses |
|---|---|
| **Owner** | Semua, termasuk Admin & Role |
| **Admin** | Semua operasional (soal, paket, peserta, hasil, pengaturan) tanpa Admin & Role |
| **Editor** | Bank soal + lihat paket + lihat hasil |

## Peserta (`/admin/peserta`)
Cari/filter peserta, lihat email & status, **blokir/aktifkan** akun.

## Hasil Ujian (`/admin/hasil`)
Semua hasil, filter paket/peserta, skor per kategori, status lulus.
**Export CSV** untuk laporan.

## Leaderboard (`/admin/leaderboard`)
Ranking nilai terbaik tiap peserta (tanpa duplikat), per paket atau semua.

## Pengaturan (`/admin/pengaturan`)
- Nama aplikasi, tagline, logo.
- Durasi & maks percobaan default.
- Passing grade global.
- Akses: izinkan registrasi, wajib verifikasi email.
- **Audit Log**: rekam tindakan admin.

## Alur kerja bank soal
1. Buat/tambah soal di **Bank Soal**.
2. Buat **Paket**, lalu **Pilih soal** dari bank.
3. Set **published** agar peserta bisa mengerjakan.
4. Pantau hasil di **Hasil Ujian** & **Leaderboard**.