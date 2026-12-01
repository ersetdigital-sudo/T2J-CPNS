import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { getHistory } from "@/lib/queries/peserta";
import { ProfileForms } from "./profile-forms";
import { Card, CardHeader } from "@/components/ui";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Profil" };

export default async function ProfilPage() {
  const user = await requireUser();
  const history = await getHistory(user.id);
  const activity = history.slice(0, 8);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="hd font-extrabold text-2xl">Profil</h1>
        <p className="text-slate-500">Kelola data akun dan lihat aktivitas terakhirmu.</p>
      </div>

      <ProfileForms
        fullName={user.profile?.full_name ?? ""}
        phone={user.profile?.phone ?? ""}
        email={user.email ?? ""}
      />

      <Card className="p-6">
        <CardHeader title="Riwayat Aktivitas" />
        {activity.length ? (
          <ul className="divide-y divide-slate-100 text-sm">
            {activity.map((a) => (
              <li key={a.attempt_id} className="flex items-center justify-between py-2.5">
                <span className="text-slate-600">
                  {a.status === "in_progress" ? "Memulai" : "Menyelesaikan"} <b>{a.package_name}</b>
                </span>
                <span className="text-xs text-slate-400">{formatDate(a.submitted_at ?? a.started_at)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-400">Belum ada aktivitas.</p>
        )}
      </Card>
    </div>
  );
}