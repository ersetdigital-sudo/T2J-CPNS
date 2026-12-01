import "server-only";

import ExcelJS from "exceljs";

export const TEMPLATE_HEADERS = [
  "Kategori",
  "Soal",
  "Gambar",
  "Kesulitan",
  "A",
  "B",
  "C",
  "D",
  "E",
  "Bobot A",
  "Bobot B",
  "Bobot C",
  "Bobot D",
  "Bobot E",
  "Pembahasan",
];

export async function buildTemplateWorkbook(): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "T2J CPNS";

  const ws = wb.addWorksheet("Soal");
  ws.addRow(TEMPLATE_HEADERS);
  ws.getRow(1).font = { bold: true };
  ws.columns = TEMPLATE_HEADERS.map((h) => ({ width: Math.max(14, h.length + 6) }));

  // Two example rows: one TWK (no explicit weights) and one TKP (weights 1-5)
  ws.addRow([
    "TWK",
    "Contoh soal TWK: Pancasila sebagai dasar negara disahkan pada tanggal ...",
    "",
    "medium",
    "18 Agustus 1945",
    "17 Agustus 1945",
    "1 Juni 1945",
    "22 Juni 1945",
    "29 Mei 1945",
    "",
    "",
    "",
    "",
    "",
    "Pancasila disahkan bersama UUD 1945 pada 18 Agustus 1945.",
  ]);
  ws.addRow([
    "TKP",
    "Contoh soal TKP: Ketika rekan kerja kesulitan menyelesaikan tugas, saya ...",
    "",
    "medium",
    "Membantu sesuai kemampuan",
    "Menunggu diminta",
    "Mengabaikan",
    "Melapor atasan",
    "Menyalahkan",
    5,
    3,
    1,
    4,
    2,
    "Bobot 1–5: makin tinggi makin tepat.",
  ]);

  const info = wb.addWorksheet("Petunjuk");
  info.columns = [{ width: 100 }];
  [
    "PETUNJUK PENGISIAN",
    "",
    "1. Kolom wajib: Kategori, Soal, A, B.",
    "2. Kategori: TWK, TIU, atau TKP.",
    "3. Kesulitan: easy / medium / hard (kosong = medium).",
    "4. Gambar: URL gambar (opsional).",
    "5. Bobot: kosongkan untuk TWK/TIU (pilihan A dianggap kunci, skor 5).",
    "   Untuk TKP wajib isi Bobot A–E dengan angka 1–5.",
    "6. Pembahasan: teks opsional.",
    "7. Satu baris = satu soal. Jangan mengubah nama kolom.",
  ].forEach((line) => info.addRow([line]));

  const out = await wb.xlsx.writeBuffer();
  return Buffer.from(out);
}