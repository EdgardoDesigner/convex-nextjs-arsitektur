# 🏗️ Arsitektur Proyek Convex + Next.js

Dokumen ini membedah **struktur folder**, **pembagian tugas**, dan **file-file
penting** di proyek ini. Bacalah sambil membuka file aslinya, karena setiap file
juga sudah diberi komentar penjelasan berbahasa Indonesia.

---

## 1. Gambaran besar: dua "dunia"

Proyek ini punya dua dunia yang bekerja sama:

```
┌──────────────────────────────────────────────────────────────┐
│                        BROWSER (user)                        │
│                                                              │
│   Next.js + React                                            │
│   ├─ app/page.tsx            → UI reaktif (useQuery)         │
│   └─ components/ConvexClientProvider.tsx → koneksi WebSocket │
└───────────────────────────┬──────────────────────────────────┘
                            │  WebSocket (bukan REST/fetch biasa)
                            ▼
┌──────────────────────────────────────────────────────────────┐
│                    CONVEX (backend cloud)                    │
│                                                              │
│   convex/schema.ts        → bentuk tabel database            │
│   convex/myFunctions.ts   → query / mutation / action        │
│   database + realtime engine → simpan data & kirim update    │
└───────────────────────────┬──────────────────────────────────┘
                            │
                            ▼
┌──────────────────────────────────────────────────────────────┐
│                    SERVER NEXT.JS (opsional)                 │
│                                                              │
│   app/server/page.tsx  → preloadQuery saat render server     │
│   app/server/inner.tsx → usePreloadedQuery di client         │
└──────────────────────────────────────────────────────────────┘
```

Inti yang harus diingat:

| Dunia | Folder | Tugas |
| --- | --- | --- |
| Frontend | `app/`, `components/` | Menampilkan UI, memanggil function backend |
| Backend | `convex/` | Logika bisnis, baca/tulis database, validasi |
| Jembatan | `ConvexClientProvider.tsx` | Membuat koneksi realtime sekali untuk seluruh app |
| Generated | `convex/_generated/` | Type & referensi otomatis — **jangan diedit** |

> **Analogi restoran**
> - `app/` = ruang makan & menu yang dilihat pelanggan.
> - `convex/` = dapur: resep (query), memasak (mutation), belanja bahan (action).
> - `ConvexClientProvider` = pelayan yang menyambungkan meja ke dapur.
> - `_generated/` = buku menu tercetak otomatis dari isi dapur.

---

## 2. Struktur folder lengkap

```
.
├── app/                          # FRONTEND — Next.js App Router
│   ├── layout.tsx                # Bingkai semua halaman; memasang ConvexProvider
│   ├── page.tsx                  # Halaman utama "/" — client component reaktif
│   ├── globals.css               # Style global (Tailwind)
│   └── server/
│       ├── page.tsx              # Halaman "/server" — server component
│       └── inner.tsx             # Client component penerima data preload
│
├── components/
│   └── ConvexClientProvider.tsx  # Membuat ConvexReactClient + Provider
│
├── convex/                       # BACKEND — Convex functions
│   ├── schema.ts                 # Definisi tabel & tipe kolom
│   ├── myFunctions.ts            # query, mutation, action
│   ├── myFunctions.test.ts       # test otomatis (convex-test, tanpa akun)
│   ├── seed.ts                   # Pengisi data contoh (untuk DB online)
│   ├── tsconfig.json             # TypeScript khusus kode backend
│   └── _generated/               # ⚠️ OTOMATIS — jangan diedit manual
│       ├── api.d.ts / api.js     # Peta function untuk frontend (objek `api`)
│       ├── dataModel.d.ts        # Tipe dokumen database dari schema
│       ├── server.d.ts / .js     # Wrapper query/mutation/action
│       └── ai/                   # State tooling AI (tidak dipakai runtime)
│
├── docs/                         # Dokumentasi belajar (folder ini)
│   ├── ARSITEKTUR.md             # ← kamu sedang di sini
│   ├── ALUR-DATA.md              # Urutan langkah data dari klik ke UI
│   ├── DATABASE-ONLINE.md        # Cara memakai database Convex online
│   └── GLOSARIUM.md              # Kamus istilah Convex
│
├── public/                       # Gambar & aset statis
├── next.config.ts                # Konfigurasi Next.js
├── vitest.config.mts             # Konfigurasi test (environment edge-runtime)
├── package.json                  # Daftar dependency & script npm
├── tsconfig.json                 # Konfigurasi TypeScript frontend
├── .env.example                  # Contoh env (deploy key produksi)
├── .env.local                    # Dibuat `npx convex dev` — TIDAK di-commit
└── README.md                     # Panduan mulai cepat
```

---

## 3. Folder `convex/` — jantung backend

### 3.1 `schema.ts` — cetak biru database

```ts
export default defineSchema({
  numbers: defineTable({
    value: v.number(),
  }),
});
```

Artinya: ada satu tabel bernama `numbers`, setiap baris punya kolom `value`
bertipe angka. Convex menambahkan dua kolom bawaan pada setiap dokumen:

| Kolom | Arti |
| --- | --- |
| `_id` | ID unik dokumen (string) |
| `_creationTime` | Waktu dibuat dalam milidetik |

Dari schema ini, Convex menghasilkan TypeScript type. Kalau kamu menulis
`value: "halo"`, error muncul sebelum aplikasi dijalankan.

### 3.2 `myFunctions.ts` — tiga jenis function

| Jenis | Boleh baca DB? | Boleh tulis DB? | Boleh `fetch` keluar? | Reaktif? |
| --- | --- | --- | --- | --- |
| `query` | ✅ | ❌ | ❌ | ✅ |
| `mutation` | ✅ | ✅ | ❌ | ❌ (tapi memicu query) |
| `action` | lewat `runQuery` | lewat `runMutation` | ✅ | ❌ |

Contoh di proyek ini:

- `listNumbers` (**query**) — membaca 10 angka terbaru + identitas user.
- `addNumber` (**mutation**) — menyisipkan satu angka baru.
- `myAction` (**action**) — contoh memanggil query & mutation dari dalam action.

**Kenapa query tidak boleh menulis?** Supaya hasilnya bisa di-cache dan
didistribusikan ulang dengan aman. Query harus deterministik: input sama →
output sama, selama data sama.

**Kenapa action tidak boleh langsung menyentuh DB?** Karena action bisa gagal
di tengah jalan (jaringan putus, API luar error). Database hanya diubah lewat
transaksi mutation yang atomik.

### 3.3 `_generated/` — hasil generate otomatis

Folder ini dibuat ulang setiap kali `npx convex dev` berjalan.

| File | Isi | Dipakai oleh |
| --- | --- | --- |
| `api.d.ts` / `api.js` | Objek `api` berisi semua function publik | Frontend: `api.myFunctions.listNumbers` |
| `dataModel.d.ts` | Tipe dokumen tiap tabel | `ctx.db` dan type data |
| `server.d.ts` / `server.js` | `query`, `mutation`, `action`, `internalMutation`, dll. | File di `convex/` |

Aturan emas: **jangan pernah mengedit isi `_generated/`**. Kalau function
berubah, jalankan `npx convex dev` (atau `npx convex codegen`) agar file ini
diperbarui.

---

## 4. Folder `app/` — frontend Next.js

### 4.1 `layout.tsx` — bingkai global

File ini membungkus semua halaman. Di sinilah
`<ConvexClientProvider>{children}</ConvexClientProvider>` dipasang **sekali**,
sehingga semua halaman bisa memakai hook Convex.

### 4.2 `page.tsx` — client component reaktif

```tsx
"use client";
const data = useQuery(api.myFunctions.listNumbers, { count: 10 });
const addNumber = useMutation(api.myFunctions.addNumber);
```

- `useQuery` berlangganan data. Sekali dipanggil, ia terus diperbarui.
- `useMutation` mengembalikan fungsi untuk mengirim perubahan.
- `data === undefined` berarti pemuatan pertama belum selesai.

### 4.3 `server/page.tsx` + `server/inner.tsx` — SSR + reaktif

Pola dua file ini menunjukkan cara memuat data di server tetapi tetap
mendapatkan pembaruan realtime di browser:

```
page.tsx (server)                    inner.tsx (client)
─────────────────                    ─────────────────
preloadQuery(...)  ── hasil ───────▶ usePreloadedQuery(...)
preloadedQueryResult(...)            (lanjut berlangganan)
```

Kenapa dipisah? Karena satu file tidak boleh sekaligus menjadi Server
Component dan Client Component. `page.tsx` menjalankan bagian server, lalu
menyerahkan hasilnya ke `inner.tsx` yang berjalan di browser.

---

## 5. File konfigurasi di root

| File | Fungsi | Perlu diubah? |
| --- | --- | --- |
| `package.json` | Dependency & script (`dev`, `typecheck`, `build`) | Kadang, saat menambah library |
| `tsconfig.json` | Aturan TypeScript frontend; alias `@/*` | Jarang |
| `next.config.ts` | Konfigurasi Next.js | Jarang |
| `.env.example` | Contoh env untuk deploy produksi | Tidak |
| `.env.local` | URL Convex & deployment (dibuat otomatis) | Jangan di-commit |
| `.gitignore` | Daftar file yang tidak masuk Git | Bisa ditambah |

### Soal environment variable

Saat pertama kali `npm run dev`, Convex akan:

1. Meminta login (lewat browser).
2. Membuat **development deployment**.
3. Menulis `NEXT_PUBLIC_CONVEX_URL` dan `CONVEX_DEPLOYMENT` ke `.env.local`.
4. Meng-generate ulang `convex/_generated/`.

Prefix `NEXT_PUBLIC_` berarti variabel boleh dibaca di browser. Itu aman untuk
URL backend, tetapi **jangan pernah** menaruh secret di variabel `NEXT_PUBLIC_`.

---

## 6. Alur satu klik tombol (ringkas)

```
Klik "+ Buat angka acak"
        │
        ▼
addNumber({ value: 7 })          ← useMutation di app/page.tsx
        │  (WebSocket)
        ▼
convex/myFunctions.ts → addNumber
        │
        ▼
ctx.db.insert("numbers", { value: 7 })   ← transaksi
        │  commit
        ▼
Convex menginvalidasi query yang membaca "numbers"
        │
        ▼
listNumbers dijalankan ulang
        │
        ▼
Semua client penerima (tab ini + tab lain) mendapat hasil baru
        │
        ▼
useQuery → React render ulang → daftar angka berubah
```

Detail lengkap ada di [`ALUR-DATA.md`](./ALUR-DATA.md).

---

## 7. Kenapa tidak ada folder `pages/api` atau route API?

Karena Convex **adalah** API-nya. Function di `convex/` otomatis dapat
endpoint, type, validasi, dan koneksi realtime. Kamu tidak perlu menulis:

- route handler `/api/...`,
- kontrak OpenAPI,
- kode polling,
- kode WebSocket manual.

Frontend memanggil `api.namaFile.namaFunction`, dan Convex yang mengurus
transport, serialisasi, autentikasi, serta sinkronisasi.

---

## 8. Ringkasan "siapa memanggil siapa"

```
layout.tsx
  └── ConvexClientProvider → membuat koneksi
        └── page.tsx
              ├── useQuery(api.myFunctions.listNumbers)
              └── useMutation(api.myFunctions.addNumber)
                        │
                        ▼
                  convex/myFunctions.ts
                        │
                        ▼
                  convex/schema.ts (tabel numbers)
```

Kalau kamu paham diagram ini, kamu sudah memahami 80% arsitektur proyek.
Sisanya adalah variasi: auth, file storage, scheduled function, HTTP endpoint,
dan component pihak ketiga.
