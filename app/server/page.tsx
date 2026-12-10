/**
 * ============================================================================
 *  app/server/page.tsx — CONTOH SERVER COMPONENT (data dimuat di server)
 * ============================================================================
 *
 * Ini file Next.js yang berjalan di SERVER, bukan di browser.
 * Perhatikan: tidak ada "use client" di sini.
 *
 * Kenapa perlu contoh ini?
 *   - `app/page.tsx` memuat data di browser setelah halaman tampil.
 *   - File ini memuat data DULU di server, lalu mengirim HTML yang sudah
 *     berisi data. Cocok untuk SEO dan tampilan awal yang lebih cepat.
 *
 * Dua langkah penting:
 *   1. `preloadQuery(...)`  -> jalankan query di server, simpan hasilnya.
 *   2. `preloadedQueryResult` -> ambil hasil mentah untuk ditampilkan.
 *
 * Hasil preload juga diteruskan ke komponen client (`inner.tsx`) supaya
 * data yang sama bisa lanjut reaktif di browser.
 */

import Home from "./inner";
import { preloadQuery, preloadedQueryResult } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import Image from "next/image";

/**
 * `dynamic = "force-dynamic"` memaksa halaman ini dirender saat ada request,
 * bukan di-prerender saat build. Alasannya: `preloadQuery` butuh koneksi ke
 * deployment Convex (`NEXT_PUBLIC_CONVEX_URL`) yang baru tersedia saat runtime.
 *
 * Tanpa baris ini, `next build` akan mencoba membuat halaman statis dan gagal
 * jika environment variable belum diisi.
 */
export const dynamic = "force-dynamic";

export default async function ServerPage() {
  /**
   * `preloadQuery` menjalankan `listNumbers` di server.
   * Argumennya sama persis dengan `useQuery` di client.
   *
   * Hasilnya adalah objek "preloaded" yang:
   *   - bisa dibaca langsung di server, dan
   *   - bisa diteruskan ke client untuk dijadikan langganan reaktif.
   */
  const preloaded = await preloadQuery(api.myFunctions.listNumbers, {
    count: 3,
  });

  // Mengambil nilai hasil query (bukan objek preload-nya) untuk ditampilkan.
  const data = preloadedQueryResult(preloaded);

  return (
    <main className="p-8 flex flex-col gap-6 mx-auto max-w-2xl">
      <div className="flex items-center justify-center gap-4">
        <Image src="/convex.svg" alt="Logo Convex" width={48} height={48} />
        <div className="w-px h-12 bg-slate-300 dark:bg-slate-600" />
        <Image
          src="/nextjs-icon-light-background.svg"
          alt="Logo Next.js"
          width={48}
          height={48}
          className="dark:hidden"
        />
        <Image
          src="/nextjs-icon-dark-background.svg"
          alt="Logo Next.js"
          width={48}
          height={48}
          className="hidden dark:block"
        />
      </div>

      <h1 className="text-center text-3xl font-bold text-slate-800 dark:text-slate-200">
        Server Component + Convex
      </h1>

      {/* Data yang sudah selesai dimuat di server (tidak reaktif). */}
      <section className="flex flex-col gap-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-100 dark:bg-slate-800 p-6 shadow-md">
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200">
          1. Data yang dimuat di server (tidak reaktif)
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Angka di bawah ini adalah &quot;foto&quot; data saat halaman dirender di
          server. Kalau database berubah setelahnya, bagian ini tidak ikut
          berubah.
        </p>
        <pre className="overflow-x-auto rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 p-4 text-sm text-slate-700 dark:text-slate-300">
          {JSON.stringify(data, null, 2)}
        </pre>
      </section>

      {/*
        Komponen client menerima hasil preload.
        Di dalamnya, `usePreloadedQuery` mengubahnya menjadi langganan
        reaktif — jadi bagian kedua tetap live.
      */}
      <Home preloaded={preloaded} />
    </main>
  );
}
