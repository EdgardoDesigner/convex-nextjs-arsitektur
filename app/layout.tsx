/**
 * ============================================================================
 *  layout.tsx — KERANGKA UTAMA SEMUA HALAMAN (Next.js App Router)
 * ============================================================================
 *
 * `app/layout.tsx` adalah file khusus Next.js. Isinya membungkus SEMUA halaman
 * di folder `app/`. Kalau `page.tsx` adalah "isi halaman", maka `layout.tsx`
 * adalah "bingkai" yang selalu ada.
 *
 * Perhatikan: di sinilah `ConvexClientProvider` dipasang. Artinya koneksi
 * Convex tersedia untuk seluruh aplikasi, cukup sekali pasang.
 *
 * Catatan: template asli memakai `next/font/google`. Di proyek ini font online
 * dihapus agar aplikasi tetap bisa dijalankan tanpa koneksi ke Google Fonts.
 * Font sistem digunakan lewat `app/globals.css`.
 */

import type { Metadata } from "next";
import "./globals.css";
import ConvexClientProvider from "@/components/ConvexClientProvider";

// Metadata untuk <head> (judul tab browser, deskripsi, ikon).
export const metadata: Metadata = {
  title: "Belajar Arsitektur Convex + Next.js",
  description:
    "Proyek sederhana untuk membedah struktur dan alur data Convex + Next.js",
  icons: {
    icon: "/convex.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="antialiased">
        {/* Provider Convex membungkus seluruh halaman. */}
        <ConvexClientProvider>{children}</ConvexClientProvider>
      </body>
    </html>
  );
}
