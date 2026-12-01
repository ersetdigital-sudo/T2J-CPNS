import "server-only";

import ExcelJS from "exceljs";

export interface ImportedOption {
  text: string;
  score: number;
  imageUrl?: string;
}

export interface ImportedQuestion {
  categoryCode: string;
  questionText: string;
  questionImageUrl?: string;
  difficulty: string;
  explanation?: string;
  options: ImportedOption[];
}

export interface ImportReport {
  questions: ImportedQuestion[];
  errors: string[];
}

const CATEGORIES = ["TWK", "TIU", "TKP"];

function cellText(v: ExcelJS.CellValue): string {
  if (v == null) return "";
  if (typeof v === "object") {
    if ("richText" in v && Array.isArray(v.richText)) return v.richText.map((r) => r.text).join("");
    if ("text" in v && typeof v.text === "string") return v.text;
    if ("result" in v) return String(v.result ?? "");
    if (v instanceof Date) return v.toISOString();
    return "";
  }
  return String(v).trim();
}

/**
 * Expected sheet layout (row 1 = header, case-insensitive):
 * Kategori | Soal | Gambar | Kesulitan | A | B | C | D | E | Bobot A..E | Pembahasan
 * "Gambar" is a URL. "Bobot X" is optional for TWK/TIU (score 5 for the key),
 * required for TKP (1-5 per option).
 */
export async function parseQuestionWorkbook(buffer: ArrayBuffer): Promise<ImportReport> {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buffer);
  const ws = wb.worksheets[0];
  const errors: string[] = [];
  const questions: ImportedQuestion[] = [];

  if (!ws) return { questions, errors: ["File tidak memiliki sheet."] };

  const header = (ws.getRow(1).values as ExcelJS.CellValue[]) ?? [];
  const idx = new Map<string, number>();
  header.forEach((h, i) => {
    const key = cellText(h).toLowerCase().trim();
    if (key) idx.set(key, i);
  });

  const col = (name: string) => idx.get(name.toLowerCase());
  const need = ["kategori", "soal", "a", "b"];
  const missing = need.filter((n) => col(n) === undefined);
  if (missing.length) {
    return { questions, errors: [`Kolom wajib tidak ditemukan: ${missing.join(", ")}`] };
  }

  const LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H"];

  for (let r = 2; r <= ws.rowCount; r++) {
    const row = ws.getRow(r);
    const get = (name: string) => {
      const c = col(name);
      return c === undefined ? "" : cellText(row.getCell(c).value);
    };

    const rawCat = get("kategori").toUpperCase();
    const soal = get("soal");
    if (!rawCat && !soal) continue; // skip blank rows

    if (!CATEGORIES.includes(rawCat)) {
      errors.push(`Baris ${r}: kategori "${rawCat}" tidak valid (harus TWK/TIU/TKP).`);
      continue;
    }
    if (!soal) {
      errors.push(`Baris ${r}: teks soal kosong.`);
      continue;
    }

    const options: ImportedOption[] = [];
    for (const letter of LETTERS) {
      const text = get(letter);
      const weightRaw = get(`bobot ${letter}`);
      if (!text && !weightRaw) continue;
      const score = weightRaw ? Number(weightRaw) : NaN;
      options.push({
        text,
        score: Number.isFinite(score) ? score : 0,
      });
    }

    if (options.length < 2) {
      errors.push(`Baris ${r}: minimal 2 pilihan jawaban.`);
      continue;
    }

    // TWK/TIU: if no weights given, first option is treated as the key
    const hasWeights = options.some((o) => o.score > 0);
    if (!hasWeights && (rawCat === "TWK" || rawCat === "TIU")) {
      options.forEach((o, i) => (o.score = i === 0 ? 5 : 0));
    }
    if (rawCat === "TKP" && !hasWeights) {
      errors.push(`Baris ${r}: paket TKP wajib mengisi bobot tiap pilihan (1–5).`);
      continue;
    }

    const difficultyRaw = get("kesulitan").toLowerCase();
    const difficulty = ["easy", "medium", "hard"].includes(difficultyRaw) ? difficultyRaw : "medium";

    questions.push({
      categoryCode: rawCat,
      questionText: soal,
      questionImageUrl: get("gambar") || undefined,
      difficulty,
      explanation: get("pembahasan") || undefined,
      options,
    });
  }

  return { questions, errors };
}