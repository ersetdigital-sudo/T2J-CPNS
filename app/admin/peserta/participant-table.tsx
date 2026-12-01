"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Badge, Button, Card, CardHeader, Input, Select, Spinner } from "@/components/ui";
import { formatDate } from "@/lib/format";
import { IconChevronLeft, IconChevronRight } from "@/components/admin/icons";
import { setParticipantStatusAction } from "../actions";

interface Row {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  status: string;
  created_at: string;
}

export function ParticipantTable({
  items,
  total,
  filters,
}: {
  items: Row[];
  total: number;
  filters: { search?: string; status?: string; page: number; pageSize: number };
}) {
  const router = useRouter();
  const [busyId, setBusyId] = useState("");
  const [, startTransition] = useTransition();

  const apply = (patch: Partial<typeof filters>) => {
    const next = { ...filters, ...patch, page: patch.page ?? 1 };
    const sp = new URLSearchParams();
    if (next.search) sp.set("search", next.search);
    if (next.status) sp.set("status", next.status);
    if (next.page > 1) sp.set("page", String(next.page));
    startTransition(() => router.push(`/admin/peserta?${sp.toString()}`));
  };

  const toggle = async (row: Row) => {
    setBusyId(row.id);
    const next = row.status === "active" ? "blocked" : "active";
    await setParticipantStatusAction(row.id, next);
    setBusyId("");
    startTransition(() => router.refresh());
  };

  const totalPages = Math.max(1, Math.ceil(total / filters.pageSize));

  return (
    <Card className="p-6">
      <CardHeader title="Daftar Peserta" subtitle={`${total} peserta`} />
      <div className="grid sm:grid-cols-2 gap-3 mb-4">
        <Input
          defaultValue={filters.search ?? ""}
          placeholder="Cari nama… (Enter)"
          onKeyDown={(e) => {
            if (e.key === "Enter") apply({ search: (e.target as HTMLInputElement).value || undefined });
          }}
        />
        <Select value={filters.status ?? ""} onChange={(e) => apply({ status: e.target.value || undefined })}>
          <option value="">Semua status</option>
          <option value="active">Aktif</option>
          <option value="blocked">Diblokir</option>
        </Select>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-[#F3F5FA] text-slate-500">
            <tr>
              <th className="text-left font-semibold px-3 py-3">Nama</th>
              <th className="text-left font-semibold px-3 py-3">Email</th>
              <th className="text-left font-semibold px-3 py-3">Telepon</th>
              <th className="text-left font-semibold px-3 py-3">Terdaftar</th>
              <th className="text-center font-semibold px-3 py-3">Status</th>
              <th className="px-3 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50">
                <td className="px-3 py-3 font-semibold">{p.full_name || "(tanpa nama)"}</td>
                <td className="px-3 py-3 text-slate-500">{p.email}</td>
                <td className="px-3 py-3 text-slate-500">{p.phone ?? "—"}</td>
                <td className="px-3 py-3 text-slate-500 whitespace-nowrap">{formatDate(p.created_at)}</td>
                <td className="px-3 py-3 text-center">
                  <Badge tone={p.status === "active" ? "green" : "red"}>
                    {p.status === "active" ? "Aktif" : "Diblokir"}
                  </Badge>
                </td>
                <td className="px-3 py-3 text-right">
                  <Button variant={p.status === "active" ? "danger" : "ghost"} className="!py-1 !px-3" onClick={() => toggle(p)} disabled={busyId === p.id}>
                    {busyId === p.id ? <Spinner /> : null}
                    {p.status === "active" ? "Blokir" : "Aktifkan"}
                  </Button>
                </td>
              </tr>
            ))}
            {!items.length ? (
              <tr>
                <td colSpan={6} className="px-3 py-10 text-center text-slate-400">
                  Tidak ada peserta.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>

      {totalPages > 1 ? (
        <div className="flex items-center justify-between mt-4">
          <Button variant="ghost" disabled={filters.page <= 1} onClick={() => apply({ page: filters.page - 1 })}>
            <IconChevronLeft className="h-4 w-4" />
            Sebelumnya
          </Button>
          <span className="text-sm text-slate-500">
            Hal {filters.page} / {totalPages}
          </span>
          <Button variant="ghost" disabled={filters.page >= totalPages} onClick={() => apply({ page: filters.page + 1 })}>
            Berikutnya
            <IconChevronRight className="h-4 w-4" />
          </Button>
        </div>
      ) : null}
    </Card>
  );
}