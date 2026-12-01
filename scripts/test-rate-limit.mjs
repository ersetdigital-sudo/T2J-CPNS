// Exercises hit_rate_limit / clear_rate_limit exactly as lib/rate-limit.ts calls them.
import { createClient } from "@supabase/supabase-js";

const svc = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
  auth: { persistSession: false },
});

const bucket = `test:${Date.now()}`;
const hit = () =>
  svc.rpc("hit_rate_limit", {
    p_bucket: bucket,
    p_max_attempts: 5,
    p_window_seconds: 900,
    p_block_seconds: 900,
  });

let pass = 0, fail = 0;
const check = (n, c, extra = "") => (c ? (pass++, console.log(`  ✓ ${n}`)) : (fail++, console.log(`  ✗ ${n} ${extra}`)));

// 4 allowed attempts, 5th blocks
const results = [];
for (let i = 0; i < 5; i++) results.push((await hit()).data);

console.log("hit_rate_limit sequence:");
check("attempts 1-4 allowed", results.slice(0, 4).every((r) => r.allowed === true), JSON.stringify(results.map(r => r.allowed)));
check("5th attempt blocked", results[4].allowed === false);
check("block reports ~15 min", results[4].retry_after_seconds >= 895 && results[4].retry_after_seconds <= 900, String(results[4].retry_after_seconds));

// subsequent hits stay blocked
const after = (await hit()).data;
check("still blocked after block", after.allowed === false);
check("counter did not reset while blocked", after.attempts === 5, String(after.attempts));

// clear (successful login) unblocks
await svc.rpc("clear_rate_limit", { p_bucket: bucket });
const cleared = (await hit()).data;
check("clear_rate_limit resets the bucket", cleared.allowed === true && cleared.attempts === 1, JSON.stringify(cleared));

// separate buckets are independent
const other = `test:${Date.now()}:other`;
const o = (await svc.rpc("hit_rate_limit", { p_bucket: other, p_max_attempts: 5, p_window_seconds: 900, p_block_seconds: 900 })).data;
check("different bucket unaffected", o.allowed === true && o.attempts === 1);

// anonymous client must NOT be able to call it
const anon = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
const denied = await anon.rpc("hit_rate_limit", { p_bucket: "hack", p_max_attempts: 5, p_window_seconds: 900, p_block_seconds: 900 });
check("anon cannot call hit_rate_limit", Boolean(denied.error), JSON.stringify(denied.data));

// the table itself is not readable by anon
const leak = await anon.from("auth_rate_limits").select("bucket");
check("anon cannot read auth_rate_limits", leak.error !== null || (leak.data ?? []).length === 0, JSON.stringify(leak.data));

// cleanup
await svc.from("auth_rate_limits").delete().like("bucket", "test:%");
await svc.from("auth_rate_limits").delete().eq("bucket", "hack");
console.log(`\n${fail === 0 ? "ALL PASSED" : "FAILURES"} — ${pass} passed, ${fail} failed`);
process.exit(fail === 0 ? 0 : 1);