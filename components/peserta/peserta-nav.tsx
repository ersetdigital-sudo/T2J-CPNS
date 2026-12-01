"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/format";
import { IconMenu } from "@/components/admin/icons";

const NAV = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/paket", label: "Paket Tryout" },
  { href: "/riwayat", label: "Riwayat" },
  { href: "/profil", label: "Profil" },
];

export function PesertaNav({ name, isAdmin }: { name: string; isAdmin: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="bg-[#0B1530] text-white sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        <Link href="/dashboard" className="hd font-extrabold text-lg">
          <img src="/logo.svg" alt="" className="mr-2 inline-block h-[1.5em] w-[1.5em] self-center align-[-0.35em]" />T2J <span className="text-[#FFB020]">CPNS</span>
        </Link>
        <nav className="hidden md:flex items-center gap-1">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={cn(
                "px-3 py-2 rounded-lg text-sm font-semibold transition",
                pathname.startsWith(n.href) ? "bg-white/15" : "text-white/70 hover:bg-white/10",
              )}
            >
              {n.label}
            </Link>
          ))}
          {isAdmin ? (
            <Link href="/admin" className="px-3 py-2 rounded-lg text-sm font-semibold text-[#FFB020] hover:bg-white/10">
              Admin
            </Link>
          ) : null}
        </nav>
        <div className="flex items-center gap-2">
          <span className="hidden sm:block text-sm text-white/60 max-w-[160px] truncate">{name}</span>
          <form action="/auth/signout" method="post">
            <button className="text-sm font-semibold bg-white/10 hover:bg-white/20 px-3 py-2 rounded-lg">
              Keluar
            </button>
          </form>
          <button
            className="md:hidden rounded-lg p-2 text-white/70 transition hover:bg-white/10 hover:text-white"
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
          >
            <IconMenu className="h-5 w-5" />
          </button>
        </div>
      </div>
      {open ? (
        <div className="md:hidden border-t border-white/10 px-4 pb-3">
          {NAV.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              onClick={() => setOpen(false)}
              className={cn(
                "block px-3 py-2 rounded-lg text-sm font-semibold",
                pathname.startsWith(n.href) ? "bg-white/15" : "text-white/70",
              )}
            >
              {n.label}
            </Link>
          ))}
          {isAdmin ? (
            <Link href="/admin" onClick={() => setOpen(false)} className="block px-3 py-2 rounded-lg text-sm font-semibold text-[#FFB020]">
              Admin
            </Link>
          ) : null}
        </div>
      ) : null}
    </header>
  );
}