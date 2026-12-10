# 📖 Glosarium Istilah Convex

Kamus singkat untuk istilah yang sering muncul di proyek ini.

---

### Action

Function backend untuk melakukan efek samping ke dunia luar: `fetch` API,
kirim email, panggil pembayaran. Action tidak bisa langsung mengakses database;
ia memanggil `ctx.runQuery` / `ctx.runMutation`.

### Client Component

Komponen React yang berjalan di browser. Ditandai dengan `"use client"` di
baris pertama file. Boleh memakai state, event handler, dan hook seperti
`useQuery`.

### ConvexProvider

Komponen React yang menyediakan koneksi Convex ke seluruh pohon komponen.
Dipasang sekali di `app/layout.tsx`.

### Database transaction

Satu unit kerja yang bersifat "semua atau tidak sama sekali". Mutation berjalan
di dalam transaksi. Kalau gagal di tengah, tidak ada perubahan yang tersimpan.

### Deployment

Instalasi backend Convex. Ada dua jenis utama:
- **Development deployment** — dibuat otomatis saat `npm run dev`.
- **Production deployment** — untuk aplikasi yang sudah live, dibuat lewat
  dashboard atau `npx convex deploy`.

### Document

Satu baris data di tabel. Contoh:
`{ _id: "j57...", _creationTime: 173..., value: 7 }`.

### `_generated/`

Folder hasil generate otomatis berisi type dan referensi function. Jangan
diedit manual. Dibuat ulang oleh `npx convex dev`.

### `_id`

ID unik sebuah dokumen, dibuat otomatis oleh Convex.

### `_creationTime`

Waktu pembuatan dokumen (epoch milidetik), dibuat otomatis. Berguna untuk
mengurutkan data tanpa kolom timestamp tambahan.

### Mutation

Function backend untuk **menulis** database: insert, update, delete. Bisa juga
membaca. Setelah commit, query yang terkait dijalankan ulang.

### Optimistic update

Teknik menampilkan perubahan di UI sebelum server mengonfirmasi. Tidak dipakai
di proyek ini, tetapi Convex menyediakan dukungan untuk itu.

### Preload / `preloadQuery`

Menjalankan query di server (misalnya di Server Component Next.js) sebelum HTML
dikirim. Hasilnya bisa ditampilkan langsung dan diteruskan ke client.

### Query

Function backend untuk **membaca** database. Tidak boleh menulis atau
melakukan efek samping. Selalu reaktif: subscriber mendapat hasil baru saat
data berubah.

### Reactive / Realtime

Sifat bawaan Convex: client tidak perlu polling atau refetch. Setiap `useQuery`
adalah langganan yang diperbarui otomatis.

### Schema

Definisi bentuk tabel dan tipe kolom di `convex/schema.ts`. Opsional, tetapi
sangat disarankan agar type-safe dan tervalidasi.

### Server Component

Komponen Next.js yang berjalan di server. Tidak boleh memakai hook client.
Di proyek ini contohnya `app/server/page.tsx`.

### Validator (`v`)

Aturan tipe untuk argumen function dan kolom schema, misalnya `v.number()`,
`v.string()`, `v.id("numbers")`. Diimpor dari `convex/values`.

### WebSocket

Protokol koneksi dua arah yang dipakai Convex untuk mengirim query dan menerima
pembaruan data secara realtime. Kamu tidak perlu mengelolanya secara manual.

### `ctx`

"Context" yang diterima handler function. Memberi akses ke:
- `ctx.db` — database,
- `ctx.auth` — identitas user,
- `ctx.scheduler` — penjadwalan,
- `ctx.storage` — file storage.
