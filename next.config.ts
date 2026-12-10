/**
 * ============================================================================
 *  next.config.ts — KONFIGURASI NEXT.JS
 * ============================================================================
 *
 * File ini bukan bagian dari Convex. Ia hanya mengatur Next.js.
 *
 * `ignoreBuildErrors` di bawah ini berasal dari template dan berkaitan dengan
 * TypeScript 7 (compiler baru) yang dipakai untuk `npm run typecheck`.
 * Pengecekan tipe tetap dijalankan terpisah lewat script `typecheck`,
 * jadi build tidak "buta" terhadap error.
 */

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    // Typecheck tetap jalan lewat `npm run typecheck` (lihat package.json).
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
