/**
 * ============================================================================
 *  app/server/inner.tsx — CLIENT COMPONENT YANG MELANJUTKAN DATA PRELOAD
 * ============================================================================
 *
 * File ini adalah kebalikan dari `page.tsx` di folder yang sama:
 *   - `page.tsx`  : Server Component (async, tanpa "use client")
 *   - `inner.tsx` : Client Component ("use client", memakai hook)
 *
 * Tujuannya menunjukkan pola "SSR + reaktif":
 *   1. Server sudah menyiapkan data lewat `preloadQuery`.
 *   2. Data itu dioper ke sini.
 *   3. `usePreloadedQuery` memakai data awal tersebut, lalu LANJUT
 *      berlangganan perubahan — tanpa loading spinner di awal.
 */

"use client";

import { Preloaded, useMutation, usePreloadedQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

/**
 * Tipe `Preloaded<...>` memastikan komponen ini hanya menerima hasil preload
 * dari query yang benar. Kalau salah query, TypeScript langsung protes.
 */
export default function Home({
  preloaded,
}: {
  preloaded: Preloaded<typeof api.myFunctions.listNumbers>;
}) {
  // Data awal dari server + langganan realtime setelah halaman hidup.
  const data = usePreloadedQuery(preloaded);

  // Mutation yang sama seperti di halaman utama.
  const addNumber = useMutation(api.myFunctions.addNumber);

  return (
    <>
      <section className="flex flex-col gap-3 rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-100 dark:bg-slate-800 p-6 shadow-md">
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200">
          2. Data yang sama, tapi reaktif di client
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Bagian ini memakai data awal dari server, lalu otomatis diperbarui
          setiap kali tabel <code>numbers</code> berubah.
        </p>
        <pre className="overflow-x-auto rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 p-4 text-sm text-slate-700 dark:text-slate-300">
          {JSON.stringify(data, null, 2)}
        </pre>
      </section>

      <button
        className="mx-auto rounded-lg bg-slate-700 px-6 py-3 font-medium text-white shadow-md transition-all duration-200 hover:bg-slate-800 hover:shadow-lg dark:bg-slate-600 dark:hover:bg-slate-500 cursor-pointer"
        onClick={() => {
          void addNumber({ value: Math.floor(Math.random() * 10) });
        }}
      >
        Tambah angka acak
      </button>
    </>
  );
}
