import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getSystemSettings, listAuditLogs } from "@/lib/queries/admin";
import { Card, CardHeader, Badge } from "@/components/ui";
import { SettingsForm } from "./settings-form";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Pengaturan" };
export const dynamic = "force-dynamic";

export default async function AdminPengaturanPage() {
  const user = await requireAdmin("settings.read");
  const canSeeAudit = user.permissions.includes("audit.read");

  const [settings, logs] = await Promise.all([
    getSystemSettings(),
    canSeeAudit ? listAuditLogs(30) : Promise.resolve([]),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="hd font-extrabold text-2xl">Pengaturan Sistem</h1>
        <p className="text-slate-500">
          Peran kamu: <Badge tone="blue">{user.adminRole}</Badge>
        </p>
      </div>

      <SettingsForm settings={settings as Record<string, unknown>} />

      {canSeeAudit ? (
        <Card className="p-6">
          <CardHeader title="Audit Log" subtitle="Tindakan admin terakhir" />
          {logs.length ? (
            <ul className="divide-y divide-slate-100 text-sm">
              {logs.map((l) => (
                <li key={l.id} className="flex items-center justify-between py-2.5 gap-4">
                  <span className="text-slate-600">
                    <b>{l.actor}</b> — {l.action} <span className="text-slate-400">{l.entity}</span>
                  </span>
                  <span className="text-xs text-slate-400 whitespace-nowrap">{formatDate(l.created_at)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-400">Belum ada aktivitas.</p>
          )}
        </Card>
      ) : null}
    </div>
  );
}