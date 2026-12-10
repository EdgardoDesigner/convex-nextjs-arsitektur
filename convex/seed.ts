/**
 * ============================================================================
 *  seed.ts — MENGISI DATABASE DENGAN DATA CONTOH
 * ============================================================================
 *
 * "Seed" artinya menanam data awal. Function ini berguna saat kamu baru
 * membuat deployment (misalnya database online di Convex Cloud) dan ingin
 * langsung melihat isi aplikasi tanpa mengklik tombol berkali-kali.
 *
 * Cara menjalankan (setelah deployment terhubung):
 *
 *   npx convex run seed:run
 *   # atau lewat script npm:
 *   npm run db:seed
 *
 * Function ini idempoten: kalau tabel `numbers` sudah berisi data, ia tidak
 * menambah apa pun. Jadi aman dijalankan berulang kali.
 */

import { mutation } from "./_generated/server";

export const run = mutation({
  args: {},

  handler: async (ctx) => {
    // Cek apakah sudah ada data. `.first()` mengambil satu dokumen atau null.
    const existing = await ctx.db.query("numbers").first();

    if (existing !== null) {
      // Hitung total agar hasilnya informatif.
      const all = await ctx.db.query("numbers").collect();
      return {
        seeded: false,
        message: `Database sudah berisi ${all.length} angka. Tidak ada yang ditambahkan.`,
      };
    }

    // Data contoh: angka 1 sampai 5.
    const values = [1, 2, 3, 4, 5];

    for (const value of values) {
      await ctx.db.insert("numbers", { value });
    }

    return {
      seeded: true,
      message: `Berhasil menambahkan ${values.length} angka contoh.`,
      values,
    };
  },
});
