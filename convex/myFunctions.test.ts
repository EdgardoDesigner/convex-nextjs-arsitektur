/// <reference types="vite/client" />

/**
 * ============================================================================
 *  myFunctions.test.ts — TEST OTOMATIS BACKEND CONVEX
 * ============================================================================
 *
 * File ini menguji logika backend TANPA perlu login atau deployment online.
 * Caranya memakai `convexTest`, yaitu backend tiruan (mock) yang menjalankan
 * function asli kita di memori.
 *
 * Kenapa ini penting?
 *   - Membuktikan query/mutation/seed benar-benar bekerja.
 *   - Bisa dijalankan di CI tanpa kredensial Convex.
 *   - Perubahan kode yang merusak perilaku akan langsung ketahuan.
 *
 * Jalankan:
 *   npm run test:once
 */

import { convexTest } from "convex-test";
import { describe, expect, test } from "vitest";
import { api } from "./_generated/api";
import schema from "./schema";

/**
 * `import.meta.glob` memberi tahu convex-test file mana saja yang berisi
 * function Convex. Pola ini mengikuti dokumentasi resmi convex-test.
 */
const modules = import.meta.glob("./**/*.ts");

/* ============================================================================
 * QUERY: listNumbers
 * ==========================================================================*/
describe("query listNumbers", () => {
  test("mengembalikan daftar kosong saat database belum berisi data", async () => {
    const t = convexTest(schema, modules);

    const result = await t.query(api.myFunctions.listNumbers, { count: 10 });

    // Belum ada user login, jadi viewer null.
    expect(result).toEqual({ viewer: null, numbers: [] });
  });

  test("mengembalikan semua angka yang pernah ditambahkan", async () => {
    const t = convexTest(schema, modules);

    await t.mutation(api.myFunctions.addNumber, { value: 1 });
    await t.mutation(api.myFunctions.addNumber, { value: 2 });
    await t.mutation(api.myFunctions.addNumber, { value: 3 });

    const result = await t.query(api.myFunctions.listNumbers, { count: 10 });

    expect(result.numbers).toHaveLength(3);
    // Bandingkan sebagai himpunan agar tidak bergantung pada urutan
    // _creationTime yang bisa sama persis dalam satu milidetik.
    expect([...result.numbers].sort((a, b) => a - b)).toEqual([1, 2, 3]);
  });

  test("menghormati batas `count`", async () => {
    const t = convexTest(schema, modules);

    for (const value of [1, 2, 3, 4, 5]) {
      await t.mutation(api.myFunctions.addNumber, { value });
    }

    const result = await t.query(api.myFunctions.listNumbers, { count: 3 });

    expect(result.numbers).toHaveLength(3);
  });
});

/* ============================================================================
 * MUTATION: addNumber
 * ==========================================================================*/
describe("mutation addNumber", () => {
  test("menyimpan angka ke database", async () => {
    const t = convexTest(schema, modules);

    await t.mutation(api.myFunctions.addNumber, { value: 7 });

    const result = await t.query(api.myFunctions.listNumbers, { count: 10 });
    expect(result.numbers).toEqual([7]);
  });

  test("menolak argumen yang bukan angka (validasi schema)", async () => {
    const t = convexTest(schema, modules);

    // `as any` sengaja dipakai untuk memaksa nilai salah masuk.
    // Convex harus menolaknya lewat validator `v.number()`.
    await expect(
      t.mutation(api.myFunctions.addNumber, {
        value: "bukan angka" as unknown as number,
      }),
    ).rejects.toThrow();
  });
});

/* ============================================================================
 * SEED: run
 * ==========================================================================*/
describe("mutation seed.run", () => {
  test("mengisi 5 angka contoh saat database kosong", async () => {
    const t = convexTest(schema, modules);

    const result = await t.mutation(api.seed.run, {});

    expect(result.seeded).toBe(true);

    const data = await t.query(api.myFunctions.listNumbers, { count: 10 });
    expect([...data.numbers].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5]);
  });

  test("idempoten: menjalankan dua kali tidak menggandakan data", async () => {
    const t = convexTest(schema, modules);

    await t.mutation(api.seed.run, {});
    const second = await t.mutation(api.seed.run, {});

    expect(second.seeded).toBe(false);

    const data = await t.query(api.myFunctions.listNumbers, { count: 10 });
    expect(data.numbers).toHaveLength(5);
  });
});

/* ============================================================================
 * ACTION: myAction
 * ==========================================================================*/
describe("action myAction", () => {
  test("bisa memanggil query dan mutation dari dalam action", async () => {
    const t = convexTest(schema, modules);

    const result = await t.action(api.myFunctions.myAction, {
      first: 42,
      second: "halo",
    });

    expect(result).toEqual({ ok: true, second: "halo" });

    // Action tadi memanggil addNumber({ value: 42 }).
    const data = await t.query(api.myFunctions.listNumbers, { count: 10 });
    expect(data.numbers).toContain(42);
  });
});
