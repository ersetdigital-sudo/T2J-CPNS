import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { listParticipants } from "@/lib/queries/admin";
import { ParticipantTable } from "./participant-table";

export const metadata: Metadata = { title: "Peserta" };
export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;

export default async function AdminPesertaPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; status?: string; page?: string }>;
}) {
  await requireAdmin("users.read");
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);

  const { items, total } = await listParticipants({
    search: sp.search,
    status: sp.status,
    limit: PAGE_SIZE,
    offset: (page - 1) * PAGE_SIZE,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="hd font-extrabold text-2xl">Manajemen Peserta</h1>
        <p className="text-slate-500">Kelola akun peserta dan statusnya.</p>
      </div>
      <ParticipantTable
        items={items}
        total={total}
        filters={{ search: sp.search, status: sp.status, page, pageSize: PAGE_SIZE }}
      />
    </div>
  );
}