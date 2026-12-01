"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/format";
import {
  IconAdmin,
  IconArrowLeft,
  IconBankSoal,
  IconHasil,
  IconLeaderboard,
  IconLogout,
  IconMenu,
  IconOverview,
  IconPaket,
  IconPengaturan,
  IconPeserta,
} from "./icons";

const NAV = [
  { href: "/admin", label: "Overview", Icon: IconOverview },
  { href: "/admin/soal", label: "Bank Soal", Icon: IconBankSoal, permission: "questions.read" },
  { href: "/admin/paket", label: "Paket Tryout", Icon: IconPaket, permission: "packages.read" },
  { href: "/admin/peserta", label: "Peserta", Icon: IconPeserta, permission: "users.read" },
  { href: "/admin/hasil", label: "Hasil Ujian", Icon: IconHasil, permission: "results.read" },
  { href: "/admin/leaderboard", label: "Leaderboard", Icon: IconLeaderboard, permission: "leaderboard.read" },
  { href: "/admin/admin", label: "Admin & Role", Icon: IconAdmin, permission: "admins.manage" },
  { href: "/admin/pengaturan", label: "Pengaturan", Icon: IconPengaturan, permission: "settings.manage" },
];

function Brand() {
  return (
    <span className="hd font-extrabold text-lg tracking-tight">
      <img src="/logo.svg" alt="" className="mr-2 inline-block h-[1.5em] w-[1.5em] self-center align-[-0.35em]" />T2J <span className="text-[#FFB020]">CPNS</span>
      <span className="mt-0.5 block text-[11px] font-medium tracking-normal text-white/40">Panel Admin</span>
    </span>
  );
}

export function AdminSidebar({ name, permissions }: { name: string; permissions: string[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const items = NAV.filter((n) => !n.permission || permissions.includes(n.permission));

  const links = (
    <nav className="space-y-0.5">
      {items.map((n) => {
        const active = n.href === "/admin" ? pathname === "/admin" : pathname.startsWith(n.href);
        return (
          <Link
            key={n.href}
            href={n.href}
            onClick={() => setOpen(false)}
            className={cn(
              "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition",
              active
                ? "bg-[#1E4FD8] text-white shadow-[0_6px_18px_-8px_rgba(30,79,216,0.9)]"
                : "text-white/60 hover:bg-white/[0.07] hover:text-white",
            )}
          >
            <n.Icon
              className={cn(
                "h-[18px] w-[18px] shrink-0 transition",
                active ? "text-white" : "text-white/45 group-hover:text-white/80",
              )}
            />
            {n.label}
          </Link>
        );
      })}
    </nav>
  );

  const footer = (
    <div className="mt-auto border-t border-white/10 pt-4">
      <div className="mb-2 flex items-center gap-2.5 px-3">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/10 text-xs font-bold text-white/80">
          {name.slice(0, 1).toUpperCase()}
        </span>
        <span className="truncate text-sm font-semibold text-white/70">{name}</span>
      </div>
      <Link
        href="/dashboard"
        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-white/55 transition hover:bg-white/[0.07] hover:text-white"
      >
        <IconArrowLeft className="h-4 w-4" />
        Situs Peserta
      </Link>
      <form action="/auth/signout" method="post">
        <button className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-semibold text-red-300/80 transition hover:bg-white/[0.07] hover:text-red-300">
          <IconLogout className="h-4 w-4" />
          Keluar
        </button>
      </form>
    </div>
  );

  return (
    <>
      {/* mobile top bar */}
      <div className="lg:hidden bg-[#0B1530] text-white px-4 py-3 flex items-center justify-between sticky top-0 z-40">
        <Brand />
        <button
          className="rounded-lg p-2 text-white/70 transition hover:bg-white/10 hover:text-white"
          onClick={() => setOpen((v) => !v)}
          aria-label="Menu"
        >
          <IconMenu className="h-5 w-5" />
        </button>
      </div>
      {open ? (
        <div className="lg:hidden bg-[#0B1530] px-3 pb-4">
          {links}
          {footer}
        </div>
      ) : null}

      {/* desktop sidebar */}
      <aside className="hidden lg:flex flex-col w-64 shrink-0 bg-[#0B1530] text-white p-4 min-h-screen sticky top-0 h-screen">
        <div className="px-3 py-4">
          <Brand />
        </div>
        {links}
        {footer}
      </aside>
    </>
  );
}