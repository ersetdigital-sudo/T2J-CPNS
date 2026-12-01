// Concurrency test against the REAL HTTP API (20 participants in parallel).
// login → POST /api/exam/start → POST /api/exam/answer ×10 → POST /api/exam/submit
import { createClient } from "@supabase/supabase-js";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const BASE = process.env.E2E_BASE || "http://localhost:3100";
const svc = createClient(URL, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });

const N = Number(process.env.CONC || 20);
const stamp = Date.now();
const PASSWORD = "Concurrent123!";

const { data: pkg, error: pkgErr } = await svc
  .from("exam_packages").select("id, name").eq("status", "published").limit(1).single();
if (pkgErr || !pkg) throw new Error("no published package: " + pkgErr?.message);

// health check
let up = false;
for (let i = 0; i < 60 && !up; i++) {
  try { await fetch(`${BASE}/api/exam/start`, { method: "POST" }); up = true; } catch { await new Promise(r => setTimeout(r, 1000)); }
}
if (!up) throw new Error("server not reachable at " + BASE);

const users = [];
for (let i = 0; i < N; i++) {
  const email = `conc${stamp}_${i}@test.local`;
  const { data, error } = await svc.auth.admin.createUser({ email, password: PASSWORD, email_confirm: true });
  if (error) throw new Error(`create ${email}: ${error.message}`);
  users.push({ email, id: data.user.id });
}

const call = async (path, token, body) => {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, apikey: KEY },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  return { status: res.status, json };
};

const t0 = Date.now();
const results = await Promise.allSettled(
  users.map(async ({ email }) => {
    const c = createClient(URL, KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: auth, error } = await c.auth.signInWithPassword({ email, password: PASSWORD });
    if (error) throw new Error(`${email} login: ${error.message}`);
    const token = auth.session.access_token;

    const start = await call("/api/exam/start", token, { packageId: pkg.id });
    if (start.status !== 200) throw new Error(`${email} start ${start.status}: ${JSON.stringify(start.json)}`);
    const attemptId = start.json.attemptId;

    // participant payload must never carry keys/weights
    const { data: payload, error: qErr } = await c.rpc("get_exam_questions", { p_attempt_id: attemptId });
    if (qErr) throw new Error(`${email} questions: ${qErr.message}`);
    const qs = payload?.questions ?? [];
    if (qs.length !== 110) throw new Error(`${email} expected 110, got ${qs.length}`);
    const raw = JSON.stringify(payload);
    if (raw.includes('"is_key"') || raw.includes('"score"')) throw new Error(`${email} LEAKED key`);

    for (const q of qs.slice(0, 10)) {
      const r = await call("/api/exam/answer", token, {
        attemptId, questionId: q.id, selectedOptionId: q.options[0].id, isFlagged: false,
      });
      if (r.status !== 200) throw new Error(`${email} answer ${r.status}`);
    }

    const sub = await call("/api/exam/submit", token, { attemptId });
    if (sub.status !== 200) throw new Error(`${email} submit ${sub.status}: ${JSON.stringify(sub.json)}`);
    const sub2 = await call("/api/exam/submit", token, { attemptId });
    const r1 = sub.json.result ?? sub.json;
    const r2 = sub2.json.result ?? sub2.json;
    const s1 = Number(r1.total_score), s2 = Number(r2.total_score);
    if (!Number.isFinite(s1)) throw new Error(`${email} no score in ${JSON.stringify(sub.json)}`);
    if (s1 !== s2) throw new Error(`${email} not idempotent ${s1} vs ${s2}`);
    if (sub2.json.already_submitted !== true) throw new Error(`${email} resubmit not flagged`);
    if (r1.empty_count !== 100 || r1.correct_count !== 2 || r1.wrong_count !== 8) {
      throw new Error(`${email} unexpected tally ${JSON.stringify(r1)}`);
    }

    return { email, attemptId, score: s1 };
  }),
);

const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
const ok = results.filter(r => r.status === "fulfilled");
const bad = results.filter(r => r.status === "rejected");
console.log(`\n${N} users — finished in ${elapsed}s — ok: ${ok.length}, failed: ${bad.length}`);
bad.slice(0, 5).forEach(b => console.log("  FAIL:", b.reason?.message));

if (ok.length) {
  const scores = ok.map(r => r.value.score);
  console.log(`scores min=${Math.min(...scores)} max=${Math.max(...scores)} distinct=${new Set(scores).size}`);
  console.log(`unique attempts: ${new Set(ok.map(r => r.value.attemptId)).size} / ${ok.length}`);
}

const { count } = await svc.from("exam_results").select("attempt_id", { count: "exact", head: true })
  .in("attempt_id", ok.map(r => r.value.attemptId));
console.log(`results rows in DB: ${count} (expect ${ok.length})`);

await svc.from("exam_attempts").delete().in("user_id", users.map(u => u.id));
for (const u of users) await svc.auth.admin.deleteUser(u.id);
console.log("cleanup done");
process.exit(bad.length === 0 ? 0 : 1);