import "server-only";

import { redirect } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import type { AdminRole, UserProfile } from "@/types/database";

export interface SessionUser {
  id: string;
  email: string | null;
  profile: UserProfile | null;
  adminRole: AdminRole | null;
  permissions: string[];
}

/** Works with any Supabase client (cookie-based or request/Bearer-aware). */
export async function getSessionUserFrom(supabase: SupabaseClient): Promise<SessionUser | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const [{ data: profile }, { data: roleRow }] = await Promise.all([
    supabase
      .from("user_profiles")
      .select("id, full_name, phone, avatar_url, status")
      .eq("id", user.id)
      .maybeSingle(),
    supabase.from("admin_roles").select("role").eq("user_id", user.id).maybeSingle(),
  ]);

  let permissions: string[] = [];
  if (roleRow?.role) {
    const { data: perms } = await supabase
      .from("permissions")
      .select("permission")
      .eq("role", roleRow.role);
    permissions = (perms ?? []).map((p) => p.permission);
  }

  return {
    id: user.id,
    email: user.email ?? null,
    profile: (profile as UserProfile) ?? null,
    adminRole: (roleRow?.role as AdminRole) ?? null,
    permissions,
  };
}

export async function getSessionUser(): Promise<SessionUser | null> {
  return getSessionUserFrom(await createClient());
}

export async function requireUser(next?: string): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect(next ? `/login?next=${encodeURIComponent(next)}` : "/login");
  return user;
}

export async function requireAdmin(permission?: string): Promise<SessionUser> {
  const user = await requireUser("/admin");
  if (!user.adminRole) redirect("/dashboard");
  if (permission && !user.permissions.includes(permission)) redirect("/admin");
  return user;
}

export function can(user: SessionUser | null, permission: string): boolean {
  return !!user?.permissions.includes(permission);
}

/**
 * Route-handler guard: returns a JSON error response instead of redirecting,
 * and accepts either a session cookie or an `Authorization: Bearer` header.
 */
export async function authorizeApi(
  supabase: SupabaseClient,
  permission: string,
): Promise<{ user: SessionUser } | { response: Response }> {
  const user = await getSessionUserFrom(supabase);
  if (!user) {
    return { response: Response.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  if (!user.adminRole || !user.permissions.includes(permission)) {
    return { response: Response.json({ error: "Forbidden" }, { status: 403 }) };
  }
  return { user };
}