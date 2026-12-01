import fs from "node:fs";

const paket = JSON.parse(fs.readFileSync("data/paket.json", "utf8"));

const esc = (v) => String(v ?? "").replace(/'/g, "''");
const labels = "ABCDEFGH";

let out = [];
out.push("-- Generated seed from data/paket.json");
out.push("do $$");
out.push("declare");
out.push("  v_pkg uuid;");
out.push("  v_q uuid;");
out.push("  v_cat uuid;");
out.push("begin");

for (const p of paket) {
  out.push(`  -- package: ${p.nama}`);
  out.push(`  insert into public.exam_packages (slug, name, description, duration_minutes, access_type, max_attempts, show_explanation_after, status, is_simulation, passing_grade_twk, passing_grade_tiu, passing_grade_tkp, total_passing_grade, published_at)`);
  out.push(`  values ('${esc(p.id)}', '${esc(p.nama)}', 'Paket simulasi SKD CPKNS.', ${p.durasi || 100}, 'free', 0, 'submit', 'published', true, 65, 80, 166, 311, now())`);
  out.push(`  on conflict (slug) do update set name = excluded.name returning id into v_pkg;`);

  let pos = 0;
  for (const q of p.soal) {
    pos++;
    const code = esc(q.k || "TWK");
    const qtext = esc(q.q || "");
    const qimg = q.img ? `'${esc(q.img)}'` : "null";
    out.push(`  select id into v_cat from public.question_categories where code = '${code}';`);
    out.push(`  insert into public.questions (category_id, question_text, question_image_url, difficulty, is_active)`);
    out.push(`  values (v_cat, '${qtext}', ${qimg}, 'medium', true) returning id into v_q;`);
    out.push(`  insert into public.exam_package_questions (package_id, question_id, position) values (v_pkg, v_q, ${pos});`);
    let oi = 0;
    for (const o of q.o) {
      const label = labels[oi++] || "Z";
      const otext = esc(o.t || "");
      const oimg = o.img ? `'${esc(o.img)}'` : "null";
      out.push(`  insert into public.question_options (question_id, label, option_text, option_image_url, score, position) values (v_q, '${label}', '${otext}', ${oimg}, ${Number(o.s) || 0}, ${oi});`);
    }
    out.push(`  insert into public.question_explanations (question_id, explanation) values (v_q, '');`);
  }
}

out.push("end $$;");

fs.mkdirSync("supabase/seed", { recursive: true });
fs.writeFileSync("supabase/seed/0002_bank_soal.sql", out.join("\n"));
const size = fs.statSync("supabase/seed/0002_bank_soal.sql").size;
console.log("written", size, "bytes;", paket.length, "package(s)");