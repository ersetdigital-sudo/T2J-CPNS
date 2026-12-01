// Exercises the real admin queries (lib/queries/admins.ts) against the live DB.
import { createClient } from "@supabase/supabase-js";

// The query module builds its own client from env via createAdminClient(),
// which reads process.env directly — no cookie plumbing needed here.
const {
  listAdmins,
  listPermissions,
  listCandidateAdmins,
} = await import("../lib/queries/admins.ts");

let pass = 0, fail = 0;
const check = (name, cond, extra = "") => {
  if (cond) { pass++; console.log(`  ✓ ${name}`); }
  else { fail++; console.log(`  ✗ ${name} ${extra}`); }
};

const admins = await listAdmins();
console.log("listAdmins():");
check("returns at least the owner account", admins.length >= 1, `got ${admins.length}`);
check("owner email resolved from users table", admins.some((a) => a.email === "admin@skdready.local"), JSON.stringify(admins.map(a => a.email)));
check("role is a known value", admins.every((a) => ["owner", "admin", "editor"].includes(a.role)));
check("no row has the '—' email placeholder", admins.every((a) => a.email !== "—"));

const perms = await listPermissions();
console.log("\nlistPermissions():");
check("31 permission rows", perms.length === 31, `got ${perms.length}`);
check("owner has admins.manage", perms.some((p) => p.role === "owner" && p.permission === "admins.manage"));
check("editor lacks settings.manage", !perms.some((p) => p.role === "editor" && p.permission === "settings.manage"));
check("every permission is entity.action shaped", perms.every((p) => /^[a-z]+\.[a-z_]+$/.test(p.permission)));

const cands = await listCandidateAdmins("");
console.log("\nlistCandidateAdmins(''):");
check("finds registered users", cands.length >= 1, `got ${cands.length}`);
check("marks current admins too (filtered in the UI)", cands.some((c) => c.email === "admin@skdready.local"));

const search = await listCandidateAdmins("tidakada-xyz");
console.log("\nlistCandidateAdmins('<no match>'):");
check("empty for a bogus search", search.length === 0, `got ${search.length}`);

// listAdmins must never leak password/service data — inspect shape.
const sample = admins[0];
check("member shape is minimal", sample && Object.keys(sample).sort().join(",") === "createdAt,email,fullName,id,lastSignInAt,role", Object.keys(sample ?? {}).join(","));

console.log(`\n${fail === 0 ? "ALL PASSED" : "FAILURES"} — ${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);