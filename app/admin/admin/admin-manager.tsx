"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Badge, Button, Card, CardHeader, EmptyState, Input, Label, Select, Spinner } from "@/components/ui";
import type { AdminMember, PermissionRow } from "@/lib/queries/admins";
import { changeAdminRoleAction, grantAdminAction, revokeAdminAction, saveRolePermissionAction } from "./actions";

const ROLE_LABELS: Record<string, string> = { owner: "Owner", admin: "Admin", editor: "Editor" };
const ROLE_TONES: Record<string, "blue" | "green" | "amber" | "slate"> = {
  owner: "blue",
  admin: "green",
  editor: "slate",
};

/** Groups "questions.manage", "users.read" … into readable buckets. */
function permissionGroups(rows: PermissionRow[]) {
  const byRole = new Map<string, Set<string>>();
  for (const r of rows) {
    const set = byRole.get(r.role) ?? new Set<string>();
    set.add(r.permission);
    byRole.set(r.role, set);
  }
  const all = [...new Set(rows.map((r) => r.permission))].sort();
  const groups = new Map<string, string[]>();
  for (const p of all) {
    const [entity] = p.split(".");
    const list = groups.get(entity) ?? [];
    list.push(p);
    groups.set(entity, list);
  }
  return { byRole, groups };
}

export function AdminManager({
  admins,
  permissions,
  candidates,
  search,
  currentUserId,
}: {
  admins: AdminMember[];
  permissions: PermissionRow[];
  candidates: { id: string; email: string; fullName: string }[];
  search: string;
  currentUserId: string;
}) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pickedUser, setPickedUser] = useState("");
  const [pickedRole, setPickedRole] = useState("editor");
  const [query, setQuery] = useState(search);

  const adminIds = new Set(admins.map((a) => a.id));
  const selectable = candidates.filter((c) => !adminIds.has(c.id));
  const { byRole, groups } = permissionGroups(permissions);

  const run = async (key: string, fn: () => Promise<{ error?: string; message?: string }>) => {
    setBusy(key);
    setMsg(null);
    const res = await fn();
    setBusy("");
    setMsg(res.error ? { ok: false, text: res.error } : { ok: true, text: res.message ?? "Tersimpan." });
    if (!res.error) startTransition(() => router.refresh());
  };

  const isFixedOwner = (role: string) => role === "owner";

  return (
    <div className="space-y-6">
      {msg ? (
        <div
          className={
            msg.ok
              ? "rounded-xl bg-emerald-50 text-emerald-700 text-sm px-4 py-3"
              : "rounded-xl bg-red-50 text-red-700 text-sm px-4 py-3"
          }
        >
          {msg.text}
        </div>
      ) : null}

      <Card className="p-6">
        <CardHeader title="Admin & Role" subtitle={`${admins.length} akun memiliki akses panel`} />
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-slate-500 border-b border-slate-200">
                <th className="py-2 pr-3 font-semibold">Nama / Email</th>
                <th className="py-2 px-3 font-semibold">Role</th>
                <th className="py-2 px-3 font-semibold">Terakhir masuk</th>
                <th className="py-2 pl-3 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {admins.map((a) => {
                const self = a.id === currentUserId;
                return (
                  <tr key={a.id} className="border-b border-slate-100 last:border-0">
                    <td className="py-3 pr-3">
                      <div className="font-semibold">
                        {a.fullName}
                        {self ? <span className="text-slate-400 font-normal"> (kamu)</span> : null}
                      </div>
                      <div className="text-slate-500 text-xs">{a.email}</div>
                    </td>
                    <td className="py-3 px-3">
                      {self || a.role === "owner" ? (
                        <Badge tone={ROLE_TONES[a.role]}>{ROLE_LABELS[a.role]}</Badge>
                      ) : (
                        <Select
                          className="!mt-0 !w-32"
                          value={a.role}
                          disabled={busy === a.id}
                          onChange={(e) =>
                            run(a.id, () => changeAdminRoleAction(a.id, e.target.value, a.email))
                          }
                        >
                          <option value="admin">Admin</option>
                          <option value="editor">Editor</option>
                        </Select>
                      )}
                    </td>
                    <td className="py-3 px-3 text-slate-500 text-xs">
                      {a.lastSignInAt
                        ? new Date(a.lastSignInAt).toLocaleString("id-ID", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })
                        : "Belum pernah"}
                    </td>
                    <td className="py-3 pl-3 text-right">
                      {self || a.role === "owner" ? (
                        <span className="text-xs text-slate-400">—</span>
                      ) : (
                        <Button
                          variant="danger"
                          className="!px-3 !py-1.5"
                          disabled={busy === a.id}
                          onClick={() => {
                            if (!confirm(`Cabut akses admin ${a.email}?`)) return;
                            void run(a.id, () => revokeAdminAction(a.id, a.email));
                          }}
                        >
                          {busy === a.id ? <Spinner /> : null}
                          Cabut
                        </Button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="p-6">
        <CardHeader title="Tambah Admin" subtitle="Pilih akun yang sudah terdaftar, lalu tentukan role." />
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[200px]">
            <Label htmlFor="admin-search">Cari email</Label>
            <div className="flex gap-2">
              <Input
                id="admin-search"
                className="!mt-0"
                placeholder="nama@email.com"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <Button
                variant="ghost"
                onClick={() => router.push(`/admin/admin?search=${encodeURIComponent(query)}`)}
              >
                Cari
              </Button>
            </div>
          </div>
          <div className="flex-1 min-w-[200px]">
            <Label htmlFor="admin-user">Akun</Label>
            <Select id="admin-user" className="!mt-0" value={pickedUser} onChange={(e) => setPickedUser(e.target.value)}>
              <option value="">— pilih akun —</option>
              {selectable.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.email} {c.fullName !== "—" ? `(${c.fullName})` : ""}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="admin-role">Role</Label>
            <Select id="admin-role" className="!mt-0 !w-32" value={pickedRole} onChange={(e) => setPickedRole(e.target.value)}>
              <option value="editor">Editor</option>
              <option value="admin">Admin</option>
            </Select>
          </div>
          <Button
            variant="primary"
            disabled={!pickedUser || busy === "grant"}
            onClick={() => {
              const user = selectable.find((c) => c.id === pickedUser);
              if (!user) return;
              void run("grant", async () => {
                const res = await grantAdminAction(user.id, pickedRole, user.email);
                if (!res.error) setPickedUser("");
                return res;
              });
            }}
          >
            {busy === "grant" ? <Spinner /> : null}
            Jadikan Admin
          </Button>
        </div>
        {!selectable.length ? (
          <p className="text-sm text-slate-500 mt-3">
            Tidak ada akun tersedia untuk dijadikan admin
            {query ? ` (pencarian: “${query}”)` : ""}. Pastikan akun sudah mendaftar lebih dulu.
          </p>
        ) : null}
      </Card>

      <Card className="p-6">
        <CardHeader
          title="Matriks Hak Akses"
          subtitle="Centang untuk memberi izin ke role. Perubahan berlaku pada request berikutnya."
        />
        {groups.size ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-slate-500 border-b border-slate-200">
                  <th className="py-2 pr-3 font-semibold">Permission</th>
                  {["owner", "admin", "editor"].map((r) => (
                    <th key={r} className="py-2 px-3 font-semibold text-center">
                      {ROLE_LABELS[r]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[...groups.entries()].map(([entity, perms]) => (
                  <tr key={entity} className="border-b border-slate-100 last:border-0">
                    <td className="py-3 pr-3 align-top">
                      <div className="font-semibold capitalize">{entity}</div>
                      <div className="mt-1 space-y-1">
                        {perms.map((p) => (
                          <div key={p} className="text-xs text-slate-500">
                            {p.split(".")[1]}
                          </div>
                        ))}
                      </div>
                    </td>
                    {["owner", "admin", "editor"].map((role) => (
                      <td key={role} className="py-3 px-3 align-top">
                        <div className="space-y-1">
                          {perms.map((p) => {
                            const has = byRole.get(role)?.has(p) ?? false;
                            const isOwner = isFixedOwner(role);
                            const key = `${role}:${p}`;
                            return (
                              <div key={p} className="h-5 flex items-center justify-center">
                                <input
                                  type="checkbox"
                                  className="h-4 w-4 accent-[#1E4FD8]"
                                  checked={has}
                                  disabled={isOwner || busy === key}
                                  title={isOwner ? "Hak owner bersifat tetap" : p}
                                  onChange={(e) =>
                                    run(key, () => saveRolePermissionAction(role, p, e.target.checked))
                                  }
                                />
                              </div>
                            );
                          })}
                        </div>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState title="Belum ada data permission" />
        )}
        <p className="text-xs text-slate-500 mt-3">
          Hak akses <b>Owner</b> bersifat tetap (selalu penuh) dan tidak bisa diubah dari sini.
        </p>
      </Card>
    </div>
  );
}