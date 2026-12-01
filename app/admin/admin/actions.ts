"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/auth";
import type { AdminState } from "../actions";

async function audit(action: string, entity: string, entityId: string, meta: Record<string, unknown> = {}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  await supabase.from("audit_logs").insert({
    actor_id: user?.id ?? null,
    action,
    entity,
    entity_id: entityId,
    meta,
  });
}

const ROLES = ["owner", "admin", "editor"] as const;
type Role = (typeof ROLES)[number];

/** Owner is unique and cannot be demoted through the UI. */
async function ownerCount(excludeUserId?: string): Promise<number> {
  const supabase = createAdminClient();
  let q = supabase.from("admin_roles").select("user_id", { count: "exact", head: true }).eq("role", "owner");
  if (excludeUserId) q = q.neq("user_id", excludeUserId);
  const { count } = await q;
  return count ?? 0;
}

export async function grantAdminAction(
  userId: string,
  role: string,
  email: string,
): Promise<AdminState> {
  const actor = await requireAdmin("admins.manage");
  if (!ROLES.includes(role as Role)) return { error: "Role tidak valid." };
  if (userId === actor.id) return { error: "Tidak bisa mengubah role akun sendiri." };

  const admin = createAdminClient();
  const { data: existing } = await admin
    .from("admin_roles")
    .select("role")
    .eq("user_id", userId)
    .maybeSingle();
  if (existing) return { error: `${email} sudah menjadi admin.` };

  const { error } = await admin.from("admin_roles").insert({ user_id: userId, role });
  if (error) return { error: error.message };

  await audit("admin.grant", "admin_roles", userId, { role, email });
  revalidatePath("/admin/admin");
  return { message: `${email} kini ${role}.` };
}

export async function changeAdminRoleAction(
  userId: string,
  role: string,
  email: string,
): Promise<AdminState> {
  const actor = await requireAdmin("admins.manage");
  if (!ROLES.includes(role as Role)) return { error: "Role tidak valid." };
  if (userId === actor.id) return { error: "Tidak bisa mengubah role akun sendiri." };

  const admin = createAdminClient();
  const { data: current } = await admin
    .from("admin_roles")
    .select("role")
    .eq("user_id", userId)
    .maybeSingle();

  if (current?.role === "owner" && role !== "owner") {
    const others = await ownerCount(userId);
    if (others === 0) return { error: "Harus ada minimal satu owner." };
  }

  const { error } = await admin.from("admin_roles").update({ role }).eq("user_id", userId);
  if (error) return { error: error.message };

  await audit("admin.role_change", "admin_roles", userId, { from: current?.role, to: role, email });
  revalidatePath("/admin/admin");
  return { message: `Role ${email} diubah ke ${role}.` };
}

export async function revokeAdminAction(userId: string, email: string): Promise<AdminState> {
  const actor = await requireAdmin("admins.manage");
  if (userId === actor.id) return { error: "Tidak bisa mencabut akses akun sendiri." };

  const admin = createAdminClient();
  const { data: current } = await admin
    .from("admin_roles")
    .select("role")
    .eq("user_id", userId)
    .maybeSingle();
  if (!current) return { error: "Akun ini bukan admin." };
  if (current.role === "owner") {
    const others = await ownerCount(userId);
    if (others === 0) return { error: "Harus ada minimal satu owner." };
  }

  const { error } = await admin.from("admin_roles").delete().eq("user_id", userId);
  if (error) return { error: error.message };

  await audit("admin.revoke", "admin_roles", userId, { role: current.role, email });
  revalidatePath("/admin/admin");
  return { message: `Akses admin ${email} dicabut.` };
}

export async function saveRolePermissionAction(
  role: string,
  permission: string,
  granted: boolean,
): Promise<AdminState> {
  await requireAdmin("admins.manage");
  if (!ROLES.includes(role as Role)) return { error: "Role tidak valid." };
  if (role === "owner") return { error: "Permission owner tidak dapat diubah." };
  if (!/^[a-z]+\.[a-z_]+$/.test(permission)) return { error: "Permission tidak valid." };

  const admin = createAdminClient();
  if (granted) {
    const { error } = await admin
      .from("permissions")
      .upsert({ role, permission }, { onConflict: "role,permission" });
    if (error) return { error: error.message };
  } else {
    const { error } = await admin.from("permissions").delete().eq("role", role).eq("permission", permission);
    if (error) return { error: error.message };
  }

  await audit("admin.permission", "permissions", `${role}:${permission}`, { granted });
  revalidatePath("/admin/admin");
  return { message: "Hak akses diperbarui." };
}