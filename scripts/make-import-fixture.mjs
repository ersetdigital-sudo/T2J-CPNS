// Writes a real .xlsx for UI import testing (2 valid rows + 1 intentionally bad row).
import ExcelJS from "exceljs";

const wb = new ExcelJS.Workbook();
const ws = wb.addWorksheet("Soal");
ws.addRow(["Kategori","Soal","Gambar","Kesulitan","A","B","C","D","E","Bobot A","Bobot B","Bobot C","Bobot D","Bobot E","Pembahasan"]);
const tag = `UI-IMPORT-${Date.now()}`;
ws.addRow(["TWK", `${tag} Soal TWK dari UI?`, "", "easy", "Benar", "Salah 1", "Salah 2", "", "", "", "", "", "", "", "Karena benar."]);
ws.addRow(["TKP", `${tag} Soal TKP dari UI?`, "", "medium", "A1", "B1", "C1", "D1", "E1", 5, 4, 3, 2, 1, "Bobot 1-5."]);
ws.addRow(["XXX", `${tag} kategori rusak`, "", "", "a", "b", "", "", "", "", "", "", "", "", ""]);

const out = `.playwright-cli/import-test.xlsx`;
await wb.xlsx.writeFile(out);
console.log("wrote", out, "tag:", tag);