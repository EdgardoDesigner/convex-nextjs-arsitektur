/**
 * ============================================================================
 *  ConvexClientProvider.tsx — "JEMBATAN" ANTARA REACT DAN CONVEX
 * ============================================================================
 *
 * File ini adalah satu-satunya tempat kita membuat koneksi dari browser ke
 * backend Convex.
 *
 * Analogi gampang:
 *   - `ConvexReactClient` = telepon yang bisa menelepon kantor Convex.
 *   - `ConvexProvider`    = memasang telepon itu ke seluruh ruangan (React),
 *                           supaya komponen mana pun bisa memakainya.
 *
 * "use client" wajib ada karena file ini memakai API browser (WebSocket)
 * dan React Context. Di Next.js App Router, komponen tanpa "use client"
 * dianggap Server Component dan tidak boleh punya state/efek browser.
 */

"use client";

import { ReactNode } from "react";
import { ConvexProvider, ConvexReactClient } from "convex/react";

/**
 * `NEXT_PUBLIC_CONVEX_URL` diisi otomatis oleh `npx convex dev` ke file
 * `.env.local`. Prefix `NEXT_PUBLIC_` membuat variabel ini boleh dibaca
 * di browser.
 *
 * Kita simpan dulu ke variabel agar bisa dicek. Kalau kosong (misalnya saat
 * build di CI tanpa deployment), aplikasi tidak crash — kita tampilkan
 * petunjuk setup yang jelas.
 */
const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;

/**
 * Client hanya dibuat jika URL tersedia.
 * `null` berarti proyek belum terhubung ke deployment Convex.
 */
const convex = convexUrl ? new ConvexReactClient(convexUrl) : null;

export default function ConvexClientProvider({
  children,
}: {
  children: ReactNode;
}) {
  // Belum terhubung? Tampilkan layar bantuan, bukan error putih.
  if (convex === null) {
    return <SetupNotice />;
  }

  /**
   * Semua `children` (isi aplikasi) dibungkus provider.
   * Hasilnya: `useQuery` dan `useMutation` bisa dipakai di komponen mana pun
   * di bawahnya tanpa perlu konfigurasi ulang.
   */
  return <ConvexProvider client={convex}>{children}</ConvexProvider>;
}

/**
 * Layar bantuan saat `NEXT_PUBLIC_CONVEX_URL` belum ada.
 * Ini biasanya terjadi kalau kamu baru meng-clone repo lalu langsung
 * menjalankan `npm run build`, tanpa pernah menjalankan `npm run dev`.
 */
function SetupNotice() {
  return (
    <main className="p-8">
      <div className="mx-auto flex max-w-xl flex-col gap-4 rounded-xl border border-amber-300 bg-amber-50 p-6 text-amber-950">
        <h1 className="text-xl font-bold">
          Proyek belum terhubung ke database Convex
        </h1>
        <p className="text-sm">
          Environment variable <code>NEXT_PUBLIC_CONVEX_URL</code> belum ada.
          Jalankan perintah berikut, lalu ikuti instruksi login di browser:
        </p>
        <pre className="overflow-x-auto rounded-lg bg-white p-4 text-sm">
          npm run dev
        </pre>
        <p className="text-sm">
          Perintah itu akan membuat deployment online, mengisi{" "}
          <code>.env.local</code>, dan menjalankan aplikasi. Panduan lengkap:{" "}
          <code>docs/DATABASE-ONLINE.md</code>.
        </p>
      </div>
    </main>
  );
}
