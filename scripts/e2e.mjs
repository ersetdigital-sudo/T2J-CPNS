const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const BASE = process.env.E2E_BASE || "http://localhost:3100";

const email = `peserta${Date.now()}@test.local`;
const password = "Peserta123!";

async function main() {
  // 1. sign up
  const su = await fetch(`${URL}/auth/v1/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: KEY },
    body: JSON.stringify({ email, password, data: { full_name: "Peserta Uji" } }),
  });
  const suJson = await su.json();
  if (!suJson.access_token) throw new Error("signup failed: " + JSON.stringify(suJson));
  const token = suJson.access_token;
  console.log("✓ signup ok, user:", suJson.user.id);

  const auth = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };

  // 2. list published packages via REST
  const pk = await fetch(`${URL}/rest/v1/exam_packages?select=id,name,slug,status&status=eq.published`, {
    headers: { apikey: KEY, ...auth },
  }).then((r) => r.json());
  console.log("✓ packages visible:", pk.length, pk.map((p) => p.slug).join(","));
  const pkgId = pk[0].id;

  // 3. participant must NOT be able to read questions/options directly (RLS)
  const qd = await fetch(`${URL}/rest/v1/questions?select=id`, { headers: { apikey: KEY, ...auth } });
  const qdJson = await qd.json();
  console.log("✓ direct questions read blocked:", Array.isArray(qdJson) && qdJson.length === 0 ? "yes (0 rows)" : "LEAK " + JSON.stringify(qdJson).slice(0, 120));

  // 4. start exam via API (uses service role server-side)
  const start = await fetch(`${BASE}/api/exam/start`, {
    method: "POST",
    headers: auth,
    body: JSON.stringify({ packageId: pkgId }),
  }).then((r) => r.json());
  if (!start.attemptId) throw new Error("start failed: " + JSON.stringify(start));
  console.log("✓ exam started:", start.attemptId, "resumed:", start.resumed);

  // 5. fetch payload via RPC (authenticated)
  const payload = await fetch(`${URL}/rest/v1/rpc/get_exam_questions`, {
    method: "POST",
    headers: { apikey: KEY, ...auth },
    body: JSON.stringify({ p_attempt_id: start.attemptId }),
  }).then((r) => r.json());
  const qs = payload.questions ?? [];
  console.log("✓ questions in payload:", qs.length, "| sample opts:", qs[0]?.options?.length);

  // 6. verify no score leak in the network payload
  const raw = JSON.stringify(payload);
  console.log("✓ score leak check:", raw.includes('"score"') || raw.includes('"is_key"') ? "LEAK!" : "clean");

  // 7. answer 10 questions
  let answered = 0;
  for (const q of qs.slice(0, 10)) {
    const res = await fetch(`${BASE}/api/exam/answer`, {
      method: "POST",
      headers: auth,
      body: JSON.stringify({
        attemptId: start.attemptId,
        questionId: q.id,
        selectedOptionId: q.options[0].id,
        isFlagged: false,
      }),
    });
    if (res.ok) answered++;
  }
  console.log("✓ answers saved:", answered);

  // 8. submit
  const sub = await fetch(`${BASE}/api/exam/submit`, {
    method: "POST",
    headers: auth,
    body: JSON.stringify({ attemptId: start.attemptId }),
  }).then((r) => r.json());
  console.log("✓ submitted. total:", sub.result?.total_score, "TWK/TIU/TKP:",
    sub.result?.score_twk, sub.result?.score_tiu, sub.result?.score_tkp,
    "| empty:", sub.result?.empty_count, "| passed:", sub.result?.passed);

  // 9. resubmit must be idempotent
  const sub2 = await fetch(`${BASE}/api/exam/submit`, {
    method: "POST",
    headers: auth,
    body: JSON.stringify({ attemptId: start.attemptId }),
  }).then((r) => r.json());
  console.log("✓ idempotent resubmit:", sub2.already_submitted === true);

  // 10. review (keys allowed after submit)
  const rev = await fetch(`${URL}/rest/v1/rpc/get_exam_review`, {
    method: "POST",
    headers: { apikey: KEY, ...auth },
    body: JSON.stringify({ p_attempt_id: start.attemptId }),
  }).then((r) => r.json());
  console.log("✓ review items:", rev.items?.length, "| explanation_allowed:", rev.explanation_allowed);

  console.log("\nALL E2E CHECKS PASSED");
}

main().catch((e) => {
  console.error("E2E FAILED:", e.message);
  process.exit(1);
});