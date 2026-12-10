/**
 * ============================================================================
 *  schema.ts — "CETAK BIRU" DATABASE CONVEX
 * ============================================================================
 *
 * File ini mendefinisikan bentuk data (tabel dan kolom) yang boleh disimpan
 * di database Convex.
 *
 * Analogi gampang:
 *   - `defineSchema`  = buku besar yang menampung semua tabel.
 *   - `defineTable`   = satu tabel (mirip tabel di Excel / tabel di SQL).
 *   - `v.number()`    = aturan tipe: kolom ini HARUS berupa angka.
 *
 * Kenapa schema itu penting?
 *   1. Convex bisa membuat TypeScript type otomatis dari schema ini.
 *      Jadi kalau salah menulis nama kolom, error-nya muncul saat coding,
 *      bukan saat aplikasi sudah jalan.
 *   2. Data yang masuk divalidasi. Tidak ada `value: "abc"` di kolom angka.
 *   3. Menjadi dokumentasi hidup: siapa pun bisa tahu struktur data proyek.
 *
 * Catatan: schema ini sebenarnya OPSIONAL. Kalau dihapus, Convex tetap jalan
 * (mode "schemaless"), tapi kita kehilangan validasi dan type yang ketat.
 */

import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  /**
   * Tabel `numbers`
   * -----------------
   * Menyimpan angka-angka yang dibuat dari tombol di halaman utama.
   *
   * Setiap baris (disebut "document" di Convex) otomatis punya:
   *   - `_id`            : ID unik, dibuat otomatis oleh Convex.
   *   - `_creationTime`  : waktu dibuat (epoch milidetik), otomatis juga.
   *
   * Kolom yang kita definisikan sendiri:
   *   - `value` : angka yang disimpan.
   *
   * Contoh isi tabel:
   *   { _id: "j57...", _creationTime: 1730000000000, value: 7 }
   */
  numbers: defineTable({
    value: v.number(),
  }),
});
