import type { Metadata } from "next";
import { inter, plusJakarta } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://skdready.vercel.app"),
  title: {
    default: "T2J CPNS — Simulasi CAT SKD CPNS",
    template: "%s — T2J CPNS",
  },
  description:
    "Simulasi CAT SKD CPNS: pilih paket tryout, kerjakan dengan timer, dan skor langsung keluar setelah selesai.",
  openGraph: {
    title: "T2J CPNS — Simulasi CAT SKD CPNS",
    description:
      "Simulasi CAT SKD CPNS: pilih paket tryout, kerjakan dengan timer, dan skor langsung keluar setelah selesai.",
    type: "website",
    locale: "id_ID",
    siteName: "T2J CPNS",
  },
  twitter: {
    card: "summary_large_image",
    title: "T2J CPNS — Simulasi CAT SKD CPNS",
    description:
      "Simulasi CAT SKD CPNS: pilih paket tryout, kerjakan dengan timer, dan skor langsung keluar setelah selesai.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={`${inter.variable} ${plusJakarta.variable}`}>
      <body>{children}</body>
    </html>
  );
}
