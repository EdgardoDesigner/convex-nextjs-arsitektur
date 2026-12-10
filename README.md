# 🧪 Belajar Arsitektur Convex + Next.js

Proyek sederhana untuk **membedah struktur dan alur data** aplikasi full-stack
yang dibangun dengan:

- **[Convex](https://convex.dev)** — backend: database, function, realtime.
- **[Next.js](https://nextjs.org)** (App Router) — frontend & server rendering.
- **React 19** + **Tailwind CSS**.

Aplikasinya sengaja dibuat kecil: sebuah generator angka acak yang disimpan di
database. Justru karena kecil, seluruh alur bisa dipahami tanpa distraksi.

```
Klik tombol → mutation menulis DB → query otomatis dijalankan ulang
           → semua tab browser ikut berubah (realtime)
```

---

## 🚀 Menjalankan proyek

### 1. Install dependency

```bash
npm install
```

### 2. Jalankan development server

```bash
npm run dev
```

Pertama kali, Convex akan meminta login dan membuat **database online**
(development deployment) untukmu. Ikuti instruksinya di browser.

Setelah muncul `Convex functions ready!`, buka:

```
http://localhost:3000
```

> 📖 Panduan lengkap database online (login, dashboard, seed, production,
> deploy key) ada di **[docs/DATABASE-ONLINE.md](docs/DATABASE-ONLINE.md)**.

### 3. (Opsional) Isi data contoh

Di terminal lain:

```bash
npm run db:seed
```

### 4. (Opsional) Lihat database online

```bash
npm run db:dashboard   # buka dashboard Convex
npm run db:data        # lihat isi tabel numbers dari terminal
```

---

## 📚 Dokumen belajar (mulai dari sini)

| Dokumen | Isi |
| --- | --- |
| **[docs/ARSITEKTUR.md](docs/ARSITEKTUR.md)** | Bongkar struktur folder, pembagian frontend/backend, dan peran setiap file |
| **[docs/ALUR-DATA.md](docs/ALUR-DATA.md)** | Urutan langkah dari klik tombol sampai layar berubah, termasuk SSR |
| **[docs/DATABASE-ONLINE.md](docs/DATABASE-ONLINE.md)** | Cara memakai database Convex online: login, deployment, dashboard, seed, production |
| **[docs/GLOSARIUM.md](docs/GLOSARIUM.md)** | Kamus istilah: query, mutation, action, deployment, dll. |

---

## 🗂️ Peta file penting

```
convex/                     ← BACKEND
├── schema.ts               ← bentuk tabel database
├── myFunctions.ts          ← query, mutation, action
└── seed.ts                 ← pengisi data contoh

app/                        ← FRONTEND (Next.js)
├── layout.tsx              ← bingkai global + ConvexProvider
├── page.tsx                ← halaman utama (reaktif)
└── server/
    ├── page.tsx            ← contoh server-side preload
    └── inner.tsx           ← lanjutan data preload di client

components/
└── ConvexClientProvider.tsx ← jembatan React ↔ Convex

docs/                       ← dokumentasi belajar
```

Setiap file di atas sudah diberi **komentar berbahasa Indonesia** yang
menjelaskan baris per baris.

---

## 🧠 Tiga function inti Convex

| Function | Tugas | Contoh di proyek |
| --- | --- | --- |
| `query` | Baca database, reaktif | `listNumbers` |
| `mutation` | Tulis database (transaksi) | `addNumber` |
| `action` | Efek samping / panggil API luar | `myAction` |

Frontend memanggilnya lewat objek `api` yang di-generate otomatis:

```tsx
const data = useQuery(api.myFunctions.listNumbers, { count: 10 });
const addNumber = useMutation(api.myFunctions.addNumber);
```

Tidak ada route API, tidak ada polling, tidak ada kode WebSocket manual.

---

## 🧰 Script npm

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Next.js + sinkronisasi Convex (paling sering dipakai) |
| `npm run typecheck` | Cek TypeScript tanpa build |
| `npm run build` | Typecheck + build Next.js |
| `npm run start` | Jalankan hasil build |
| `npm run lint` | ESLint |
| `npm run db:dashboard` | Buka dashboard Convex online |
| `npm run db:data` | Lihat isi tabel `numbers` |
| `npm run db:seed` | Isi data contoh |
| `npm run db:export` | Backup database ke ZIP |
| `npm run db:prod:deploy` | Deploy ke production (hati-hati!) |

---

## ✅ Yang bisa kamu pelajari dari proyek ini

1. Bagaimana frontend dan backend dipisah tanpa menulis API manual.
2. Bagaimana `useQuery` menciptakan data realtime di banyak tab.
3. Bagaimana schema memberi validasi dan tipe otomatis.
4. Bagaimana Server Component memuat data lebih awal (`preloadQuery`).
5. Bagaimana database online (development vs production) dikelola.

Setelah memahami proyek kecil ini, kamu bisa menambah auth, upload file,
scheduled function, atau fitur CRUD sungguhan tanpa mengubah arsitektur dasar.

---

## 🔗 Referensi

- [Convex Docs](https://docs.convex.dev)
- [Convex + Next.js Quickstart](https://docs.convex.dev/quickstart/nextjs)
- [Tour of Convex](https://docs.convex.dev/get-started)
- [Next.js App Router](https://nextjs.org/docs/app)

---

Dibuat dengan `npm create convex@latest -- -t nextjs`, lalu diberi dokumentasi
dan komentar pembelajaran.
