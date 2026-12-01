import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { listAdmins, listCandidateAdmins, listPermissions } from "@/lib/queries/admins";
import { AdminManager } from "./admin-manager";

export const metadata: Metadata = { title: "Admin & Role" };
export const dynamic = "force-dynamic";

export default async function AdminAccountsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string }>;
}) {
  const me = await requireAdmin("admins.manage");
  const sp = await searchParams;
  const search = sp.search ?? "";

  const [admins, permissions, candidates] = await Promise.all([
    listAdmins(),
    listPermissions(),
    listCandidateAdmins(search),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="hd font-extrabold text-2xl">Admin & Role</h1>
        <p className="text-slate-500">Kelola siapa yang boleh masuk panel dan apa yang boleh mereka lakukan.</p>
      </div>
      <AdminManager
        admins={admins}
        permissions={permissions}
        candidates={candidates}
        search={search}
        currentUserId={me.id}
      />
    </div>
  );
}