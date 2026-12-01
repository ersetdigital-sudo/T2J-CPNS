// End-to-end RBAC: granting a role needs admins.manage; a plain editor must not escalate.
import { loginAdmin, adminHeaders, SUPABASE_URL as URL, SUPABASE_KEY as KEY } from "./_admin.mjs";
import { createClient } from "@supabase/supabase-js";

const svc = createClient(URL, process.env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
const maker = Date.now();
const mk = (tag) => `e2e${tag}${maker}@test.local`;

const users = {};
for (const tag of ["editor", "victim"]) {
  const { data, error } = await svc.auth.admin.createUser({
    email: mk(tag), password: "E2ePass123!", email_confirm: true,
  });
  if (error) throw new Error(tag + ": " + error.message);
  users[tag] = data.user.id;
}
console.log("✓ created 2 test users");

const adminTok = await loginAdmin();
const hA = adminHeaders(adminTok);

// owner grants editor role
const g = await fetch(`${URL}/rest/v1/admin_roles`, {
  method: "POST", headers: hA, body: JSON.stringify({ user_id: users.editor, role: "editor" }),
});
console.log("✓ owner grants editor role:", g.status === 201, `(${g.status})`);

// editor logs in and tries to grant themselves admin → must be blocked by RLS
const loginUser = (email) =>
  fetch(`${URL}/auth/v1/token?grant_type=password`, {
    method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: "E2ePass123!" }),
  }).then((r) => r.json());

const ed = await loginUser(mk("editor"));
const hE = { apikey: KEY, Authorization: `Bearer ${ed.access_token}`, "Content-Type": "application/json" };
const esc = await fetch(`${URL}/rest/v1/admin_roles`, {
  method: "POST", headers: hE, body: JSON.stringify({ user_id: users.victim, role: "owner" }),
});
console.log("✓ editor cannot grant roles:", esc.status === 403, `(${esc.status})`);

// editor must not see audit logs either (that needs audit.read→admin)
const logs = await fetch(`${URL}/rest/v1/audit_logs?select=id&limit=1`, { headers: hE }).then((r) => r.json());
console.log("✓ editor audit_logs read:", Array.isArray(logs) && logs.length === 0 ? "blocked/empty" : "VISIBLE", JSON.stringify(logs).slice(0, 60));

// permission change by plain editor must fail
const perm = await fetch(`${URL}/rest/v1/permissions`, {
  method: "POST", headers: hE, body: JSON.stringify({ role: "editor", permission: "admins.manage" }),
});
console.log("✓ editor cannot self-grant permission:", perm.status === 403, `(${perm.status})`);

// cleanup
await fetch(`${URL}/rest/v1/admin_roles?user_id=eq.${users.editor}`, { method: "DELETE", headers: hA });
for (const id of Object.values(users)) await svc.auth.admin.deleteUser(id);
console.log("✓ cleanup done");