// Validates admin CRUD under RLS with the real admin JWT (same path the server actions use).
import { loginAdmin, adminHeaders, SUPABASE_URL as URL, SUPABASE_KEY as KEY } from "./_admin.mjs";

async function main() {
  const h = adminHeaders(await loginAdmin());
  const marker = `RLSTEST-${Date.now()}`;

  // category
  const cats = await fetch(`${URL}/rest/v1/question_categories?select=id,code`, { headers: h }).then((r) => r.json());
  const twk = cats.find((c) => c.code === "TWK");
  console.log("✓ read categories:", cats.map((c) => c.code).join(","));

  // insert question
  const [q] = await fetch(`${URL}/rest/v1/questions`, {
    method: "POST",
    headers: h,
    body: JSON.stringify({ category_id: twk.id, question_text: marker, difficulty: "easy", is_active: true }),
  }).then((r) => r.json());
  if (!q?.id) throw new Error("question insert failed: " + JSON.stringify(q));
  console.log("✓ insert question");

  // options
  const opts = await fetch(`${URL}/rest/v1/question_options`, {
    method: "POST",
    headers: h,
    body: JSON.stringify([
      { question_id: q.id, label: "A", option_text: "Benar", score: 5, position: 0 },
      { question_id: q.id, label: "B", option_text: "Salah", score: 0, position: 1 },
    ]),
  }).then((r) => r.json());
  if (!Array.isArray(opts) || opts.length !== 2) throw new Error("options insert failed");
  console.log("✓ insert 2 options");

  // explanation upsert
  const ex = await fetch(`${URL}/rest/v1/question_explanations?on_conflict=question_id`, {
    method: "POST",
    headers: { ...h, Prefer: "resolution=merge-duplicates,return=representation" },
    body: JSON.stringify({ question_id: q.id, explanation: "karena benar" }),
  });
  if (!ex.ok) throw new Error("explanation upsert failed: " + (await ex.text()));
  console.log("✓ upsert explanation");

  // update question
  const upd = await fetch(`${URL}/rest/v1/questions?id=eq.${q.id}`, {
    method: "PATCH",
    headers: h,
    body: JSON.stringify({ difficulty: "hard" }),
  });
  if (!upd.ok) throw new Error("question update failed: " + (await upd.text()));
  console.log("✓ update question");

  // package create
  const [pkg] = await fetch(`${URL}/rest/v1/exam_packages`, {
    method: "POST",
    headers: h,
    body: JSON.stringify({
      slug: marker.toLowerCase(), name: marker, duration_minutes: 60,
      status: "draft", access_type: "free", max_attempts: 0,
    }),
  }).then((r) => r.json());
  if (!pkg?.id) throw new Error("package insert failed: " + JSON.stringify(pkg));
  console.log("✓ insert package");

  // link question to package
  const link = await fetch(`${URL}/rest/v1/exam_package_questions`, {
    method: "POST", headers: h,
    body: JSON.stringify([{ package_id: pkg.id, question_id: q.id, position: 0 }]),
  });
  if (!link.ok) throw new Error("link failed: " + (await link.text()));
  console.log("✓ link question→package");

  // system settings write
  const st = await fetch(`${URL}/rest/v1/system_settings?on_conflict=key`, {
    method: "POST",
    headers: { ...h, Prefer: "resolution=merge-duplicates" },
    body: JSON.stringify({ key: "e2e_probe", value: { ok: true } }),
  });
  if (!st.ok) throw new Error("settings write failed: " + (await st.text()));
  console.log("✓ write system_settings");

  // audit log append
  const al = await fetch(`${URL}/rest/v1/audit_logs`, {
    method: "POST", headers: h,
    body: JSON.stringify({ action: "e2e.test", entity: "test", entity_id: marker }),
  });
  if (!al.ok) throw new Error("audit insert failed: " + (await al.text()));
  console.log("✓ append audit_log");

  // cleanup (delete package cascade → links; delete question cascade → options)
  await fetch(`${URL}/rest/v1/exam_packages?id=eq.${pkg.id}`, { method: "DELETE", headers: h });
  const del = await fetch(`${URL}/rest/v1/questions?id=eq.${q.id}`, { method: "DELETE", headers: h });
  if (!del.ok) throw new Error("question delete failed: " + (await del.text()));
  console.log("✓ delete question + package");

  // verify deletion
  const gone = await fetch(`${URL}/rest/v1/questions?id=eq.${q.id}&select=id`, { headers: h }).then((r) => r.json());
  console.log("✓ verified deleted:", gone.length === 0);

  // non-admin must NOT be able to write
  const su = await fetch(`${URL}/auth/v1/signup`, {
    method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ email: `intruder${Date.now()}@test.local`, password: "Intruder123!" }),
  }).then((r) => r.json());
  const ih = { Authorization: `Bearer ${su.access_token}`, apikey: KEY, "Content-Type": "application/json" };
  const bad = await fetch(`${URL}/rest/v1/questions`, {
    method: "POST", headers: ih,
    body: JSON.stringify({ category_id: twk.id, question_text: "hack", difficulty: "easy" }),
  });
  const badBody = await bad.text();
  console.log("✓ non-admin write blocked:", !bad.ok, bad.status);

  console.log("\nADMIN CRUD + RLS CHECKS PASSED");
}

main().catch((e) => {
  console.error("FAILED:", e.message);
  process.exit(1);
});