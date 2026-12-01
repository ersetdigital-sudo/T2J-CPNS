import "server-only";

import { createClient } from "@/lib/supabase/server";

export interface AdminOverview {
  totalParticipants: number;
  activeParticipants: number;
  totalPackages: number;
  publishedPackages: number;
  totalAttempts: number;
  avgScore: number;
  passRate: number;
  scoreDistribution: { bucket: string; count: number }[];
  recentActivity: { id: string; name: string; package_name: string; score: number | null; at: string }[];
  attemptsByDay: { day: string; count: number }[];
}

export async function getAdminOverview(): Promise<AdminOverview> {
  const supabase = await createClient();

  const [
    { count: totalParticipants },
    { count: activeParticipants },
    { count: totalPackages },
    { count: publishedPackages },
    { count: totalAttempts },
    { data: results },
    { data: attempts },
  ] = await Promise.all([
    supabase.from("user_profiles").select("id", { count: "exact", head: true }),
    supabase.from("user_profiles").select("id", { count: "exact", head: true }).eq("status", "active"),
    supabase.from("exam_packages").select("id", { count: "exact", head: true }),
    supabase.from("exam_packages").select("id", { count: "exact", head: true }).eq("status", "published"),
    supabase.from("exam_attempts").select("id", { count: "exact", head: true }),
    supabase.from("exam_results").select("total_score, passed, computed_at, user_id, package_id"),
    supabase
      .from("exam_attempts")
      .select("id, started_at, user_profiles(full_name), exam_packages(name), exam_results(total_score)")
      .order("started_at", { ascending: false })
      .limit(8),
  ]);

  const rows = results ?? [];
  const scores = rows.map((r) => Number(r.total_score));
  const avgScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;
  const passed = rows.filter((r) => r.passed).length;
  const passRate = rows.length ? Math.round((passed / rows.length) * 100) : 0;

  const buckets = [
    { bucket: "0–99", min: 0, max: 99 },
    { bucket: "100–199", min: 100, max: 199 },
    { bucket: "200–249", min: 200, max: 249 },
    { bucket: "250–299", min: 250, max: 299 },
    { bucket: "300+", min: 300, max: Infinity },
  ];
  const scoreDistribution = buckets.map((b) => ({
    bucket: b.bucket,
    count: scores.filter((s) => s >= b.min && s <= b.max).length,
  }));

  const byDay = new Map<string, number>();
  for (const r of rows) {
    const day = (r.computed_at as string).slice(0, 10);
    byDay.set(day, (byDay.get(day) ?? 0) + 1);
  }
  const attemptsByDay = [...byDay.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-14)
    .map(([day, count]) => ({ day, count }));

  const recentActivity = (attempts ?? []).map((a) => {
    const row = a as unknown as {
      id: string;
      started_at: string;
      user_profiles: { full_name: string } | null;
      exam_packages: { name: string } | null;
      exam_results: { total_score: number } | null;
    };
    return {
      id: row.id,
      name: row.user_profiles?.full_name ?? "Peserta",
      package_name: row.exam_packages?.name ?? "—",
      score: row.exam_results?.total_score ?? null,
      at: row.started_at,
    };
  });

  return {
    totalParticipants: totalParticipants ?? 0,
    activeParticipants: activeParticipants ?? 0,
    totalPackages: totalPackages ?? 0,
    publishedPackages: publishedPackages ?? 0,
    totalAttempts: totalAttempts ?? 0,
    avgScore,
    passRate,
    scoreDistribution,
    recentActivity,
    attemptsByDay,
  };
}

export interface AdminQuestion {
  id: string;
  category_id: string;
  category_code: string;
  question_text: string;
  question_image_url: string | null;
  difficulty: string;
  is_active: boolean;
  options: { id: string; label: string; option_text: string; option_image_url: string | null; score: number; position: number }[];
  explanation: string;
}

export async function listCategories() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("question_categories")
    .select("id, code, name, passing_grade, correct_score, wrong_score")
    .order("code");
  return data ?? [];
}

export async function listQuestions(opts: {
  category?: string;
  search?: string;
  difficulty?: string;
  limit?: number;
  offset?: number;
}) {
  const supabase = await createClient();
  let query = supabase
    .from("questions")
    .select(
      "id, category_id, question_text, question_image_url, difficulty, is_active, question_categories(code), question_options(id, label, option_text, option_image_url, score, position), question_explanations(explanation)",
      { count: "exact" },
    )
    .order("created_at", { ascending: false });

  if (opts.category) {
    const { data: cat } = await supabase
      .from("question_categories")
      .select("id")
      .eq("code", opts.category)
      .maybeSingle();
    if (cat) query = query.eq("category_id", cat.id);
  }
  if (opts.difficulty) query = query.eq("difficulty", opts.difficulty);
  if (opts.search) query = query.ilike("question_text", `%${opts.search}%`);

  const limit = opts.limit ?? 25;
  const offset = opts.offset ?? 0;
  query = query.range(offset, offset + limit - 1);

  const { data, count } = await query;

  const items = (data ?? []).map((q) => {
    const row = q as unknown as {
      id: string;
      category_id: string;
      question_text: string;
      question_image_url: string | null;
      difficulty: string;
      is_active: boolean;
      question_categories: { code: string } | null;
      question_options: AdminQuestion["options"];
      question_explanations: { explanation: string } | null;
    };
    return {
      id: row.id,
      category_id: row.category_id,
      category_code: row.question_categories?.code ?? "—",
      question_text: row.question_text,
      question_image_url: row.question_image_url,
      difficulty: row.difficulty,
      is_active: row.is_active,
      options: [...(row.question_options ?? [])].sort((a, b) => a.position - b.position),
      explanation: row.question_explanations?.explanation ?? "",
    } as AdminQuestion;
  });

  return { items, total: count ?? 0 };
}

export async function listAllPackages() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("exam_packages")
    .select("*, exam_package_questions(count)")
    .order("created_at", { ascending: false });
  return (data ?? []).map((p) => {
    const row = p as unknown as { exam_package_questions: { count: number }[] };
    return { ...p, question_count: row.exam_package_questions?.[0]?.count ?? 0 };
  });
}

export async function listParticipants(opts: { search?: string; status?: string; limit?: number; offset?: number }) {
  const supabase = await createClient();
  let query = supabase
    .from("user_profiles")
    .select("id, full_name, phone, status, created_at, users(email)", { count: "exact" })
    .order("created_at", { ascending: false });

  if (opts.status) query = query.eq("status", opts.status);
  if (opts.search) query = query.ilike("full_name", `%${opts.search}%`);

  const limit = opts.limit ?? 25;
  const offset = opts.offset ?? 0;
  const { data, count } = await query.range(offset, offset + limit - 1);

  return {
    items: (data ?? []).map((p) => {
      const row = p as unknown as {
        id: string;
        full_name: string;
        phone: string | null;
        status: string;
        created_at: string;
        users: { email: string } | null;
      };
      return {
        id: row.id,
        full_name: row.full_name,
        phone: row.phone,
        status: row.status,
        created_at: row.created_at,
        email: row.users?.email ?? "—",
      };
    }),
    total: count ?? 0,
  };
}

export async function listAllResults(opts: { search?: string; packageId?: string; limit?: number; offset?: number }) {
  const supabase = await createClient();
  let query = supabase
    .from("exam_results")
    .select(
      "attempt_id, total_score, score_twk, score_tiu, score_tkp, passed, computed_at, user_profiles(full_name), exam_packages(name, id)",
      { count: "exact" },
    )
    .order("computed_at", { ascending: false });

  if (opts.packageId) query = query.eq("package_id", opts.packageId);

  const limit = opts.limit ?? 30;
  const offset = opts.offset ?? 0;
  const { data, count } = await query.range(offset, offset + limit - 1);

  let items = (data ?? []).map((r) => {
    const row = r as unknown as {
      attempt_id: string;
      total_score: number;
      score_twk: number;
      score_tiu: number;
      score_tkp: number;
      passed: boolean;
      computed_at: string;
      user_profiles: { full_name: string } | null;
      exam_packages: { name: string; id: string } | null;
    };
    return {
      attempt_id: row.attempt_id,
      name: row.user_profiles?.full_name ?? "Peserta",
      package_name: row.exam_packages?.name ?? "—",
      package_id: row.exam_packages?.id ?? "",
      total_score: Number(row.total_score),
      score_twk: Number(row.score_twk),
      score_tiu: Number(row.score_tiu),
      score_tkp: Number(row.score_tkp),
      passed: row.passed,
      computed_at: row.computed_at,
    };
  });

  if (opts.search) {
    const needle = opts.search.toLowerCase();
    items = items.filter((i) => i.name.toLowerCase().includes(needle));
  }

  return { items, total: count ?? 0 };
}

export async function getLeaderboard(opts: { packageId?: string; limit?: number }) {
  const supabase = await createClient();
  let query = supabase
    .from("exam_results")
    .select("user_id, total_score, computed_at, user_profiles(full_name), exam_packages(name)")
    .order("total_score", { ascending: false });

  if (opts.packageId) query = query.eq("package_id", opts.packageId);

  const { data } = await query;

  // dedupe by participant → keep best score
  const best = new Map<string, { name: string; score: number; package_name: string; at: string }>();
  for (const r of data ?? []) {
    const row = r as unknown as {
      user_id: string;
      total_score: number;
      computed_at: string;
      user_profiles: { full_name: string } | null;
      exam_packages: { name: string } | null;
    };
    const existing = best.get(row.user_id);
    const score = Number(row.total_score);
    if (!existing || score > existing.score) {
      best.set(row.user_id, {
        name: row.user_profiles?.full_name ?? "Peserta",
        score,
        package_name: row.exam_packages?.name ?? "—",
        at: row.computed_at,
      });
    }
  }

  return [...best.entries()]
    .map(([user_id, v]) => ({ user_id, ...v }))
    .sort((a, b) => b.score - a.score)
    .slice(0, opts.limit ?? 50);
}

export async function getSystemSettings() {
  const supabase = await createClient();
  const { data } = await supabase.from("system_settings").select("key, value");
  const map: Record<string, unknown> = {};
  for (const s of data ?? []) map[s.key] = s.value;
  return map;
}

export async function listAuditLogs(limit = 30) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("audit_logs")
    .select("id, action, entity, entity_id, created_at, user_profiles(full_name)")
    .order("created_at", { ascending: false })
    .limit(limit);
  return (data ?? []).map((a) => {
    const row = a as unknown as {
      id: number;
      action: string;
      entity: string | null;
      entity_id: string | null;
      created_at: string;
      user_profiles: { full_name: string } | null;
    };
    return { ...row, actor: row.user_profiles?.full_name ?? "Sistem" };
  });
}