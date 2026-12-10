/**
 * ============================================================================
 *  vitest.config.ts — KONFIGURASI TEST
 * ============================================================================
 *
 * `convex-test` menjalankan function Convex di backend tiruan (mock) di dalam
 * Node/Vitest. Environment `edge-runtime` dipakai agar perilakunya mendekati
 * runtime Convex yang asli.
 *
 * Jalankan:
 *   npm test          (mode watch)
 *   npm run test:once (sekali jalan, cocok untuk CI)
 */

import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Runtime yang mirip dengan tempat function Convex berjalan.
    environment: "edge-runtime",

    // Hanya jalankan file *.test.ts di folder convex/.
    include: ["convex/**/*.test.ts"],
  },
});
