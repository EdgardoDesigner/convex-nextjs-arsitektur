/**
 * ============================================================================
 *  myFunctions.ts — "OTAK BACKEND" APLIKASI
 * ============================================================================
 *
 * Semua file di dalam folder `convex/` adalah kode BACKEND yang dijalankan
 * oleh Convex (bukan oleh browser dan bukan oleh server Next.js).
 *
 * Di Convex ada 3 jenis function yang perlu kamu kenal:
 *
 *   1. QUERY    -> hanya MEMBACA database. Tidak boleh mengubah apa pun.
 *                  Otomatis reaktif: kalau data berubah, hasilnya dikirim
 *                  ulang ke semua client yang sedang menonton.
 *
 *   2. MUTATION -> MENULIS ke database (insert/update/delete).
 *                  Dijalankan sebagai satu transaksi yang atomik.
 *
 *   3. ACTION   -> untuk hal "dunia luar": fetch API, kirim email, panggil
 *                  layanan pembayaran, dll. Action TIDAK bisa langsung
 *                  menyentuh database; ia memanggil query/mutation lain.
 *
 * Fungsi di file ini otomatis menjadi API yang bisa dipanggil dari frontend
 * lewat objek `api` hasil generate (lihat `convex/_generated/api.ts`).
 */

import { v } from "convex/values";

// `query`, `mutation`, dan `action` berasal dari file generated.
// Jangan diedit manual — file generated dibuat ulang oleh `npx convex dev`.
import { query, mutation, action } from "./_generated/server";

// `api` juga generated. Dipakai action untuk memanggil function lain.
import { api } from "./_generated/api";

/* ============================================================================
 * 1) QUERY — membaca data
 * ==========================================================================*/
export const listNumbers = query({
  /**
   * `args` adalah "kontrak" input dari frontend.
   * Frontend wajib mengirim `count` berupa angka.
   * Kalau tidak, TypeScript dan runtime Convex akan menolak.
   */
  args: {
    count: v.number(),
  },

  /**
   * `handler` adalah isi function-nya.
   * - `ctx`   : "context", pintu akses ke database, auth, scheduler, dll.
   * - `args`  : input yang sudah tervalidasi.
   */
  handler: async (ctx, args) => {
    /**
     * Membaca tabel `numbers`:
     *   .query("numbers")  -> pilih tabel
     *   .order("desc")     -> urutkan dari yang paling baru
     *   .take(args.count)  -> ambil sebanyak `count` dokumen saja
     *
     * `_creationTime` adalah kolom bawaan Convex, jadi kita bisa langsung
     * mengurutkannya tanpa membuat kolom timestamp sendiri.
     */
    const numbers = await ctx.db
      .query("numbers")
      .order("desc")
      .take(args.count);

    /**
     * `ctx.auth.getUserIdentity()` membaca identitas user yang login.
     * Di template ini autentikasi belum dipasang, jadi hasilnya `null`.
     * Kolom `viewer` sengaja disertakan supaya kamu tahu di mana nanti
     * data user bisa dibaca.
     */
    const identity = await ctx.auth.getUserIdentity();

    /**
     * Nilai yang di-`return` inilah yang diterima frontend.
     * Kita balik urutannya (`reverse`) supaya angka lama muncul lebih dulu,
     * lalu ubah array dokumen menjadi array angka biasa.
     */
    return {
      viewer: identity?.name ?? null,
      numbers: numbers.reverse().map((number) => number.value),
    };
  },
});

/* ============================================================================
 * 2) MUTATION — menulis data
 * ==========================================================================*/
export const addNumber = mutation({
  // Input dari frontend: satu angka.
  args: {
    value: v.number(),
  },

  handler: async (ctx, args) => {
    /**
     * `ctx.db.insert("namaTabel", data)` menambah satu dokumen baru.
     *
     * Convex mengembalikan `_id` dokumen yang baru dibuat.
     * Di sini ID-nya cuma di-log. Kalau mau, kamu bisa `return id;` agar
     * frontend menerima ID tersebut.
     */
    const id = await ctx.db.insert("numbers", { value: args.value });

    console.log("Berhasil menambah dokumen dengan id:", id);
  },
});

/* ============================================================================
 * 3) ACTION — memanggil dunia luar
 * ==========================================================================*/
export const myAction = action({
  args: {
    first: v.number(),
    second: v.string(),
  },

  handler: async (ctx, args) => {
    /**
     * ACTION adalah satu-satunya tempat yang boleh melakukan efek samping
     * seperti `fetch` ke API pihak ketiga:
     *
     *   const response = await fetch("https://api.contoh.com/data");
     *   const data = await response.json();
     *
     * Action tidak punya `ctx.db`. Untuk membaca/menulis database, action
     * harus memanggil function lain lewat `ctx.runQuery` / `ctx.runMutation`.
     */

    // Contoh membaca data lewat query lain:
    const data = await ctx.runQuery(api.myFunctions.listNumbers, {
      count: 10,
    });

    console.log("Data yang dibaca action:", data);

    // Contoh menulis data lewat mutation lain:
    await ctx.runMutation(api.myFunctions.addNumber, {
      value: args.first,
    });

    // `args.second` sengaja tidak dipakai; ini hanya contoh bentuk argumen.
    return { ok: true, second: args.second };
  },
});
