// Verifies the template download route behaves correctly for auth states.
import { loginAdmin, SUPABASE_URL as URL, SUPABASE_KEY as KEY } from "./_admin.mjs";

const BASE = process.env.E2E_BASE || "http://localhost:3100";
const asset = (h) => fetch(`${BASE}/api/admin/template`, { headers: h, redirect: "manual" });

// wait for dev server
for (let i = 0; i < 60; i++) {
  try {
    await fetch(`${BASE}/api/health`, { method: "HEAD" });
    break;
  } catch {
    await new Promise((r) => setTimeout(r, 1000));
  }
}

// 1. anonymous → must not receive the file (redirect to login or 401/403)
{
  const r = await asset({});
  const body = await r.arrayBuffer();
  console.log("anon:", r.status, "bytes:", body.byteLength, "location:", r.headers.get("location") ?? "-");
  console.log("  → does not leak a spreadsheet:", !(r.status === 200 && body.byteLength > 1000));
}

// 2. admin bearer token → 200 with xlsx payload
{
  const tok = await loginAdmin();
  const r = await asset({ Authorization: `Bearer ${tok}`, apikey: KEY });
  const buf = Buffer.from(await r.arrayBuffer());
  console.log("admin:", r.status, "bytes:", buf.length, "type:", r.headers.get("content-type"));
  console.log("  → is a zip/xlsx (PK magic):", buf[0] === 0x50 && buf[1] === 0x4b);
  console.log("  → filename header:", r.headers.get("content-disposition"));
}

// 3. bogus token → rejected
{
  const r = await asset({ Authorization: "Bearer not-a-real-token", apikey: KEY });
  const buf = await r.arrayBuffer();
  console.log("bad token:", r.status, "bytes:", buf.byteLength);
  console.log("  → no file leaked:", !(r.status === 200 && buf.byteLength > 1000));
}