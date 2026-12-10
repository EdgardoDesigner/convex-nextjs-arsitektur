# 🔄 Alur Data: dari Klik sampai Layar Berubah

Dokumen ini menjawab satu pertanyaan: **"Kalau saya klik tombol, apa yang
sebenarnya terjadi, urut dari awal sampai akhir?"**

Kita bedah empat skenario yang ada di proyek ini.

---

## Skenario 1 — Membaca data pertama kali (`useQuery`)

Bayangkan kamu baru membuka `http://localhost:3000`.

```
1. Browser memuat app/layout.tsx
       │
2. layout memasang <ConvexClientProvider>
       │
3. Provider membuat ConvexReactClient dengan NEXT_PUBLIC_CONVEX_URL
       │
4. Halaman app/page.tsx dirender
       │
5. useQuery(api.myFunctions.listNumbers, { count: 10 }) dipanggil
       │
6. Convex menjalankan function listNumbers di backend
       │
7. Function membaca tabel `numbers` lewat ctx.db.query(...)
       │
8. Hasil dikirim balik lewat WebSocket
       │
9. useQuery menerima { viewer, numbers } → React render daftar angka
```

Selama langkah 6–8 berjalan, `data` bernilai `undefined`. Itulah kenapa
`app/page.tsx` menampilkan teks "Memuat data…".

**Penting:** langganan (subscription) tidak berhenti di langkah 9. Convex
mengingat bahwa komponen ini membaca tabel `numbers`. Selama komponen masih
tampil, setiap perubahan tabel akan dikirim ulang.

---

## Skenario 2 — Menulis data (`useMutation`)

Sekarang kamu klik tombol **"+ Buat angka acak"**.

```
1. onClick memanggil addNumber({ value: 7 })
       │
2. useMutation mengirim mutation lewat WebSocket
       │
3. Convex memulai TRANSAKSI
       │
4. Function addNumber menjalankan:
       ctx.db.insert("numbers", { value: 7 })
       │
5. Transaksi COMMIT → data tersimpan permanen
       │
6. Convex mencari semua query yang membaca tabel `numbers`
       │
7. Query listNumbers dijalankan ulang untuk setiap subscriber
       │
8. Hasil baru dikirim ke SEMUA client yang berlangganan
       │
9. useQuery di tab ini dan tab lain menerima hasil baru
       │
10. React merender ulang → angka baru muncul
```

### Kenapa dua tab bisa berubah bersamaan?

Karena keduanya berlangganan ke query yang sama. Convex tidak mengirim
"event" mentah yang harus diolah sendiri; ia mengirim **hasil query terbaru**
yang sudah dihitung di server. Frontend cukup mengganti tampilan.

### Kenapa tidak ada `refetch()`?

Karena tidak perlu. Model mentalnya bukan "ambil data lalu simpan di state",
melainkan:

> "Tampilkan hasil query ini. Kalau datanya berubah, aku akan diberi tahu."

---

## Skenario 3 — Server-side preload (`preloadQuery`)

Buka `http://localhost:3000/server`. File `app/server/page.tsx` berjalan di
server Next.js **sebelum** HTML dikirim ke browser.

```
1. Next.js memanggil ServerPage() di server
       │
2. preloadQuery(api.myFunctions.listNumbers, { count: 3 })
       │
3. Convex menjalankan listNumbers dari sisi server
       │
4. Hasil disimpan dalam objek `preloaded`
       │
5. preloadedQueryResult(preloaded) → data mentah untuk ditampilkan
       │
6. HTML berisi data dikirim ke browser (bagus untuk SEO)
       │
7. <Home preloaded={preloaded} /> dirender di client
       │
8. inner.tsx memanggil usePreloadedQuery(preloaded)
       │
9. Data awal langsung dipakai TANPA loading spinner
       │
10. Setelah itu, langganan realtime aktif kembali
```

Perbedaan penting:

| Bagian | Sumber data | Reaktif? |
| --- | --- | --- |
| `preloadedQueryResult` di `page.tsx` | Server, sekali render | ❌ (foto saat itu) |
| `usePreloadedQuery` di `inner.tsx` | Server + langganan client | ✅ |

Itulah sebabnya halaman `/server` menampilkan dua kotak: satu "foto" statis,
satu data live.

---

## Skenario 4 — Action memanggil query & mutation

Action dipakai saat butuh dunia luar (API pihak ketiga). Action **tidak**
memiliki `ctx.db`.

```
1. Action dijalankan
       │
2. (Opsional) fetch("https://api.luar.com/...")  ← efek samping
       │
3. ctx.runQuery(api.myFunctions.listNumbers, { count: 10 })
       │        └── membaca database lewat query resmi
       │
4. ctx.runMutation(api.myFunctions.addNumber, { value: 42 })
       │        └── menulis database lewat mutation resmi
       │
5. Action selesai; perubahan dari mutation tadi memicu update reaktif
```

Aturannya sederhana:

> Butuh baca DB? `ctx.runQuery`.
> Butuh tulis DB? `ctx.runMutation`.
> Butuh internet? Lakukan langsung di action.

---

## Ringkasan visual semua alur

```
                    ┌─────────────────────────────┐
                    │        DATABASE CONVEX      │
                    │        tabel "numbers"      │
                    └─────────────┬───────────────┘
                                  │
             ┌────────────────────┼────────────────────┐
             │                    │                    │
        ctx.db.query        ctx.db.insert        ctx.runQuery /
        (query)             (mutation)           ctx.runMutation
             │                    │                    │
             ▼                    ▼                    ▼
      listNumbers             addNumber            myAction
             ▲                    ▲
             │ hasil              │ perintah
             │                    │
      ┌──────┴────────────────────┴──────┐
      │      WebSocket (otomatis)        │
      └──────┬────────────────────┬──────┘
             │                    │
        useQuery             useMutation
             │                    │
             ▼                    ▼
      tampilan React        tombol diklik
```

---

## Latihan kecil untuk menguji pemahaman

1. Buka dua jendela browser ke halaman utama. Klik tombol di salah satu.
   Apakah jendela lain ikut berubah? Kenapa?
2. Refresh halaman. Apakah angkanya hilang? Apa artinya tentang di mana data
   disimpan?
3. Ubah `count: 10` menjadi `count: 3` di `app/page.tsx`. Berapa angka yang
   tampil? Apakah kamu perlu mengubah backend?
4. Tambahkan tombol "hapus semua" yang memanggil mutation baru. Function apa
   yang kamu butuhkan di `convex/myFunctions.ts`?
5. Buka `/server`. Klik tombol di sana, lalu perhatikan kotak nomor 1 vs
   nomor 2. Kenapa hanya kotak nomor 2 yang berubah?
