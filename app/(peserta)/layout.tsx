import type { ReactNode } from "react";
import { requireUser } from "@/lib/auth";
import { PesertaNav } from "@/components/peserta/peserta-nav";

export default async function PesertaLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  return (
    <div className="min-h-screen bg-[#F3F5FA]">
      <PesertaNav name={user.profile?.full_name || user.email || "Peserta"} isAdmin={!!user.adminRole} />
      <main className="max-w-6xl mx-auto px-4 py-8">{children}</main>
    </div>
  );
}