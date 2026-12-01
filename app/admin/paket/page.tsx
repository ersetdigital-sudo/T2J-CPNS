import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { listAllPackages } from "@/lib/queries/admin";
import { PackageManager, type PackageRow } from "./package-manager";

export const metadata: Metadata = { title: "Paket Tryout" };
export const dynamic = "force-dynamic";

export default async function AdminPaketPage() {
  await requireAdmin("packages.read");
  const packages = await listAllPackages();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="hd font-extrabold text-2xl">Paket Tryout</h1>
        <p className="text-slate-500">Buat paket, atur durasi, passing grade, dan pilih soal.</p>
      </div>
      <PackageManager packages={packages as unknown as PackageRow[]} />
    </div>
  );
}