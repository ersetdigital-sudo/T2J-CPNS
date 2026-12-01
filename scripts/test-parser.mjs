// Exercises the real Excel parser (lib/import/questions.ts) and the real
// template builder (lib/import/template.ts) — same code the server actions run.
import ExcelJS from "exceljs";

const { parseQuestionWorkbook } = await import("../lib/import/questions.ts");
const { buildTemplateWorkbook, TEMPLATE_HEADERS } = await import("../lib/import/template.ts");

let pass = 0;
let fail = 0;
const check = (name, cond, extra = "") => {
  if (cond) {
    pass++;
    console.log(`  ✓ ${name}`);
  } else {
    fail++;
    console.log(`  ✗ ${name} ${extra}`);
  }
};

// 1. The shipped template must parse cleanly (round-trip).
{
  const buf = await buildTemplateWorkbook();
  const { questions, errors } = await parseQuestionWorkbook(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
  console.log("template round-trip:");
  check("2 questions from the 2 example rows", questions.length === 2, `got ${questions.length}`);
  check("no parse errors", errors.length === 0, JSON.stringify(errors));
  const twk = questions.find((q) => q.categoryCode === "TWK");
  const tkp = questions.find((q) => q.categoryCode === "TKP");
  check("TWK: option A carries score 5, others 0", twk?.options[0].score === 5 && twk?.options[1].score === 0);
  check("TKP: keeps explicit weights 5,3,1,4,2", JSON.stringify(tkp?.options.map((o) => o.score)) === "[5,3,1,4,2]");
  check("explanation carried through", (twk?.explanation ?? "").includes("18 Agustus 1945"));
}

// 2. Malformed input must be reported, not silently swallowed.
{
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Soal");
  ws.addRow(TEMPLATE_HEADERS);
  ws.addRow(["TWK", "Soal tanpa kunci (tidak boleh ada bobot)", "", "", "A1", "B1", "", "", "", "","","","","",""]);
  ws.addRow(["TKP", "TKP tanpa bobot", "", "", "A1", "B1", "C1", "", "", "","","","","",""]);
  ws.addRow(["XYZ", "kategori ngawur", "", "", "a", "b", "", "", "", "","","","","",""]);
  ws.addRow(["TWK", "", "", "", "a", "b", "", "", "", "","","","","",""]);
  ws.addRow(["TIU", "Cuma satu pilihan", "", "", "tunggal", "", "", "", "", "","","","","",""]);
  const raw = await wb.xlsx.writeBuffer();
  const { questions, errors } = await parseQuestionWorkbook(raw);
  console.log("\nmalformed input:");
  check("only the valid TWK row imported", questions.length === 1, `got ${questions.length}`);
  check("TWK defaults option A to score 5", questions[0]?.options[0].score === 5);
  check("4 problems reported", errors.length === 4, `got ${errors.length}: ${JSON.stringify(errors)}`);
  check("TKP-without-weight rejected", errors.some((e) => e.includes("bobot")));
  check("bad category rejected", errors.some((e) => e.includes("tidak valid")));
  check("empty question rejected", errors.some((e) => e.includes("kosong")));
  check("<2 options rejected", errors.some((e) => e.includes("minimal 2")));
}

// 3. Header matching is case-insensitive and tolerant of surrounding spaces.
{
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("S");
  ws.addRow([" KATEGORI ", "soal", "A", "b", "KESULITAN", "Bobot a", "bobot B", "Pembahasan"]);
  ws.addRow(["tiu", "Banding (analogi)?", "kunci", "salah", "HARD", 5, 0, "ya"]);
  const raw = await wb.xlsx.writeBuffer();
  const { questions, errors } = await parseQuestionWorkbook(raw);
  console.log("\nheader tolerance:");
  check("parsed with messy headers", questions.length === 1, JSON.stringify(errors));
  check("category upcased", questions[0]?.categoryCode === "TIU");
  check("difficulty lowercased to hard", questions[0]?.difficulty === "hard");
  check("explicit weights honoured", questions[0]?.options.map((o) => o.score).join(",") === "5,0");
}

console.log(`\n${fail === 0 ? "ALL PASSED" : "FAILURES"} — ${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);