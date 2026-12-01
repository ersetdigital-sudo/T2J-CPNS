// admin audit insert must work, non-admin must be blocked.
import { loginAdmin, SUPABASE_URL as URL, SUPABASE_KEY as KEY } from "./_admin.mjs";

const audit = (token) =>
  fetch(`${URL}/rest/v1/audit_logs`, {
    method: "POST",
    headers: { apikey: KEY, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ action: "probe", entity: "test", entity_id: "audit-check" }),
  });

console.log("admin audit insert:", (await audit(await loginAdmin())).status, "(expect 201)");

const email = `sniffer${Date.now()}@test.local`;
const s = await fetch(`${URL}/auth/v1/signup`, {
  method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" },
  body: JSON.stringify({ email, password: "Sniffer123!" }),
}).then((r) => r.json());
console.log("non-admin audit insert:", (await audit(s.access_token)).status, "(expect 403)");
console.log("cleanup email for next step:", email, s.user?.id);
