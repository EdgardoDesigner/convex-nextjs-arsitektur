/**
 * ============================================================================
 *  page.tsx — HALAMAN UTAMA (berjalan di BROWSER)
 * ============================================================================
 *
 * File ini adalah contoh paling penting untuk memahami Convex:
 *
 *   useQuery   -> "berlangganan" data. Sekali panggil, selamanya reaktif.
 *   useMutation-> mengirim perintah tulis ke database.
 *
 * Perhatikan: TIDAK ADA `fetch()` ke API, TIDAK ADA endpoint `/api/...`.
 * Frontend memanggil function backend secara langsung dan type-safe.
 *
 * Alur satu klik tombol:
 *
 *   [Klik tombol]
 *        |
 *        v
 *   useMutation -> mutation `addNumber` di Convex -> INSERT ke tabel numbers
 *        |
 *        v
 *   Convex memberi tahu semua client: "tabel numbers berubah!"
 *        |
 *        v
 *   useQuery -> query `listNumbers` dijalankan ulang -> hasil baru dikirim
 *        |
 *        v
 *   React merender ulang daftar angka (di tab ini DAN tab lain).
 */

"use client";

// `useQuery` dan `useMutation` adalah hook React dari Convex.
import { useMutation, useQuery } from "convex/react";
import Link from "next/link";
import Image from "next/image";

// `api` adalah objek generated yang berisi daftar semua function backend.
// Formatnya: api.namaFile.namaFunction
import { api } from "../convex/_generated/api";

export default function Home() {
  return (
    <>
      {/* ---------------------------- HEADER ---------------------------- */}
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-md p-4 border-b border-slate-200 dark:border-slate-700 flex flex-row justify-between items-center shadow-sm">
        <div className="flex items-center gap-3">
          <Image src="/convex.svg" alt="Logo Convex" width={32} height={32} />
          <div className="w-px h-8 bg-slate-300 dark:bg-slate-600" />
          <Image
            src="/nextjs-icon-light-background.svg"
            alt="Logo Next.js"
            width={32}
            height={32}
            className="dark:hidden"
          />
          <Image
            src="/nextjs-icon-dark-background.svg"
            alt="Logo Next.js"
            width={32}
            height={32}
            className="hidden dark:block"
          />
          <h1 className="font-semibold text-slate-800 dark:text-slate-200">
            Belajar Convex + Next.js
          </h1>
        </div>
        <Link
          href="/server"
          className="text-sm font-medium text-slate-700 dark:text-slate-300 underline decoration-2 underline-offset-2 hover:text-slate-900 dark:hover:text-slate-100"
        >
          Lihat contoh Server Component →
        </Link>
      </header>

      <main className="p-8">
        <Content />
      </main>
    </>
  );
}

/**
 * `Content` adalah Client Component karena memakai hook (`useQuery`).
 * File ini sudah diawali "use client", jadi semua komponen di dalamnya
 * juga berjalan di browser.
 */
function Content() {
  /**
   * useQuery(args):
   *   argumen 1 = referensi function backend (api.myFunctions.listNumbers)
   *   argumen 2 = input untuk function tersebut ({ count: 10 })
   *
   * Hasilnya bisa `undefined` saat data pertama kali masih dimuat.
   */
  const data = useQuery(api.myFunctions.listNumbers, { count: 10 });

  /**
   * useMutation TIDAK langsung mengirim data saat dipanggil.
   * Ia mengembalikan sebuah fungsi. Fungsi itulah yang kita panggil
   * saat tombol diklik.
   */
  const addNumber = useMutation(api.myFunctions.addNumber);

  // Tampilan loading: terjadi sangat singkat pada pemuatan pertama.
  if (data === undefined) {
    return (
      <div className="mx-auto max-w-lg">
        <p className="text-slate-600 dark:text-slate-400">Memuat data…</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 max-w-2xl mx-auto">
      {/* ---------------------- PENJELASAN ALUR ---------------------- */}
      <section className="rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-100 dark:bg-slate-800 p-6">
        <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200">
          Apa yang sedang terjadi di halaman ini?
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Halaman ini sengaja dibuat sederhana supaya alur datanya mudah
          dibedah. Setiap kali kamu klik tombol, rangkaian ini terjadi:
        </p>
        <ol className="mt-4 flex flex-col gap-3 text-sm text-slate-700 dark:text-slate-300">
          <Step number={1} title="Frontend memanggil mutation">
            <code>useMutation(api.myFunctions.addNumber)</code> mengirim angka
            ke backend Convex lewat WebSocket.
          </Step>
          <Step number={2} title="Mutation menulis ke database">
            Function <code>addNumber</code> menjalankan{" "}
            <code>ctx.db.insert(&quot;numbers&quot;, ...)</code> dalam satu
            transaksi.
          </Step>
          <Step number={3} title="Convex memberi tahu semua client">
            Setiap query yang membaca tabel <code>numbers</code> otomatis
            dijalankan ulang. Tidak perlu polling.
          </Step>
          <Step number={4} title="React merender ulang">
            Hasil query baru masuk ke <code>useQuery</code>, lalu daftar angka
            di bawah ikut berubah — di tab ini maupun di tab lain.
          </Step>
        </ol>
        <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
          Coba buka halaman ini di dua jendela berdampingan, lalu klik tombol.
          Keduanya akan berubah bersamaan. Itulah reaktivitas bawaan Convex.
        </p>
      </section>

      {/* ---------------------- DEMO TOMBOL ---------------------- */}
      <section className="flex flex-col gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200">
            Generator angka sederhana
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Angka disimpan permanen di database Convex, bukan hanya di state
            React. Refresh halaman pun datanya tetap ada.
          </p>
        </div>

        <button
          className="w-fit bg-slate-700 hover:bg-slate-800 dark:bg-slate-600 dark:hover:bg-slate-500 text-white text-sm font-medium px-6 py-3 rounded-lg cursor-pointer transition-all duration-200 shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-[0.98]"
          onClick={() => {
            // `void` dipakai karena kita tidak menunggu hasilnya di sini.
            // Kalau butuh hasilnya, pakai `await` di dalam async function.
            void addNumber({ value: Math.floor(Math.random() * 10) });
          }}
        >
          + Buat angka acak
        </button>

        <div className="rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-100 dark:bg-slate-800 p-4 shadow-sm">
          <p className="mb-2 font-semibold text-slate-800 dark:text-slate-200">
            Angka terbaru (maksimal 10)
          </p>
          <p className="font-mono text-lg text-slate-700 dark:text-slate-300">
            {data.numbers.length === 0
              ? "Belum ada data. Klik tombol di atas!"
              : data.numbers.join(", ")}
          </p>
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-400">
          User yang sedang login:{" "}
          <span className="font-mono font-semibold">
            {data.viewer ?? "belum login (auth belum dipasang)"}
          </span>
        </p>
      </section>

      {/* ---------------------- PETUNJUK BELAJAR ---------------------- */}
      <section className="rounded-xl border border-slate-300 dark:border-slate-600 p-6">
        <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200">
          Di mana kodenya?
        </h2>
        <ul className="mt-3 flex flex-col gap-2 text-sm text-slate-700 dark:text-slate-300">
          <li>
            <code className="font-semibold">convex/schema.ts</code> — bentuk
            tabel database.
          </li>
          <li>
            <code className="font-semibold">convex/myFunctions.ts</code> —
            query, mutation, dan action (backend).
          </li>
          <li>
            <code className="font-semibold">app/page.tsx</code> — halaman ini
            (frontend reaktif).
          </li>
          <li>
            <code className="font-semibold">app/server/page.tsx</code> — contoh
            memuat data di server sebelum halaman dikirim.
          </li>
          <li>
            <code className="font-semibold">docs/ARSITEKTUR.md</code> —
            penjelasan lengkap struktur proyek.
          </li>
        </ul>
      </section>
    </div>
  );
}

/**
 * Komponen kecil hanya untuk merapikan tampilan langkah bernomor.
 * Tidak ada hubungannya dengan Convex — ini murni UI.
 */
function Step({
  number,
  title,
  children,
}: {
  number: number;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <li className="flex gap-3">
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-700 text-xs font-bold text-white dark:bg-slate-600">
        {number}
      </span>
      <span>
        <strong className="text-slate-800 dark:text-slate-200">{title}</strong>
        <span className="block text-slate-600 dark:text-slate-400">
          {children}
        </span>
      </span>
    </li>
  );
}
