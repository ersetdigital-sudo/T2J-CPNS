// Verifies scheduled publishing visibility and role/permission tables behave.
import { loginAdmin, adminHeaders, SUPABASE_URL as URL, SUPABASE_KEY as KEY } from "./_admin.mjs";

const anon = { apikey: KEY, "Content-Type": "application/json" };
const tok = await loginAdmin();
const h = adminHeaders(tok);

const slug = `sched-${Date.now()}`;
let pkgId;

// 1. published but scheduled in the future → must NOT be visible to anon
{
  const [p] = await fetch(`${URL}/rest/v1/exam_packages?select=id`, {
    method: "POST", headers: h,
    body: JSON.stringify({
      slug, name: "Scheduled Future", duration_minutes: 60, status: "published",
      access_type: "free", max_attempts: 0,
      publish_at: new Date(Date.now() + 3600_000).toISOString(),
    }),
  }).then((r) => r.json());
  pkgId = p?.id;
  const seen = await fetch(`${URL}/rest/v1/exam_packages?select=slug&slug=eq.${slug}`, { headers: anon }).then((r) => r.json());
  console.log("future schedule hidden from anon:", seen.length === 0, `(rows=${seen.length})`);
}

// 2. flip publish_at to the past → becomes visible
{
  await fetch(`${URL}/rest/v1/exam_packages?id=eq.${pkgId}`, {
    method: "PATCH", headers: h,
    body: JSON.stringify({ publish_at: new Date(Date.now() - 60_000).toISOString() }),
  });
  const seen = await fetch(`${URL}/rest/v1/exam_packages?select=slug&slug=eq.${slug}`, { headers: anon }).then((r) => r.json());
  console.log("past schedule visible to anon:", seen.length === 1, `(rows=${seen.length})`);
}

// 3. publish_at NULL → visible immediately
{
  await fetch(`${URL}/rest/v1/exam_packages?id=eq.${pkgId}`, {
    method: "PATCH", headers: h, body: JSON.stringify({ publish_at: null }),
  });
  const seen = await fetch(`${URL}/rest/v1/exam_packages?select=slug&slug=eq.${slug}`, { headers: anon }).then((r) => r.json());
  console.log("null schedule visible to anon:", seen.length === 1, `(rows=${seen.length})`);
}

// 4. draft stays hidden even with no schedule
{
  await fetch(`${URL}/rest/v1/exam_packages?id=eq.${pkgId}`, {
    method: "PATCH", headers: h, body: JSON.stringify({ status: "draft", publish_at: null }),
  });
  const seen = await fetch(`${URL}/rest/v1/exam_packages?select=slug&slug=eq.${slug}`, { headers: anon }).then((r) => r.json());
  console.log("draft hidden from anon:", seen.length === 0, `(rows=${seen.length})`);
}

await fetch(`${URL}/rest/v1/exam_packages?id=eq.${pkgId}`, { method: "DELETE", headers: h });
console.log("cleanup: package deleted");

// 5. role/permission sanity
const perms = await fetch(`${URL}/rest/v1/permissions?select=role,permission`, { headers: h }).then((r) => r.json());
const roles = new Set(perms.map((p) => p.role));
console.log("roles present:", [...roles].join(","));
console.log("admins.manage granted to owner:", perms.some((p) => p.role === "owner" && p.permission === "admins.manage"));
console.log("total permission rows:", perms.length);