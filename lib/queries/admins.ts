import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

export type AdminRole = "owner" | "admin" | "editor";

export interface AdminMember {
  id: string;
  email: string;
  fullName: string;
  role: AdminRole;
  createdAt: string;
  lastSignInAt: string | null;
}

export interface PermissionRow {
  role: AdminRole;
  permission: string;
}

export async function listAdmins(): Promise<AdminMember[]> {
  const supabase = createAdminClient();

  const { data: roles } = await supabase.from("admin_roles").select("user_id, role, created_at");
  if (!roles?.length) return [];

  const ids = roles.map((r) => r.user_id);
  const [{ data: profiles }, { data: userRows }] = await Promise.all([
    supabase.from("user_profiles").select("id, full_name").in("id", ids),
    supabase.from("users").select("id, email, last_sign_in_at").in("id", ids),
  ]);

  const profileMap = new Map((profiles ?? []).map((p) => [p.id, p.full_name]));
  const userMap = new Map((userRows ?? []).map((u) => [u.id, u]));

  return roles
    .map((r) => {
      const u = userMap.get(r.user_id);
      return {
        id: r.user_id,
        email: u?.email ?? "—",
        fullName: profileMap.get(r.user_id) || "—",
        role: r.role as AdminRole,
        createdAt: r.created_at,
        lastSignInAt: u?.last_sign_in_at ?? null,
      };
    })
    .sort((a, b) => a.role.localeCompare(b.role) || a.email.localeCompare(b.email));
}

export async function listPermissions(): Promise<PermissionRow[]> {
  const supabase = createAdminClient();
  const { data } = await supabase.from("permissions").select("role, permission").order("role").order("permission");
  return (data ?? []).map((p) => ({ role: p.role as AdminRole, permission: p.permission }));
}

export async function listCandidateAdmins(search: string): Promise<{ id: string; email: string; fullName: string }[]> {
  const supabase = createAdminClient();
  let query = supabase.from("users").select("id, email").order("created_at", { ascending: false }).limit(20);
  if (search.trim()) query = query.ilike("email", `%${search.trim()}%`);
  const { data } = await query;

  const rows = data ?? [];
  if (!rows.length) return [];

  const { data: profiles } = await supabase
    .from("user_profiles")
    .select("id, full_name")
    .in("id", rows.map((r) => r.id));
  const nameMap = new Map((profiles ?? []).map((p) => [p.id, p.full_name]));

  return rows.map((r) => ({ id: r.id, email: r.email ?? "—", fullName: nameMap.get(r.id) ?? "—" }));
}