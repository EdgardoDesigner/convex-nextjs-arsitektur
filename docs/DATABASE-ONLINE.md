# ☁️ Memakai Database Convex Online (Cloud)

Convex menyimpan database di **deployment**. Saat development, kamu memakai
*development deployment* di Convex Cloud. Saat aplikasi live, kamu memakai
*production deployment*. Keduanya adalah database online sungguhan — bukan
file lokal.

Dokumen ini memandu dari nol sampai data terlihat di dashboard online.

> Catatan: langkah login harus kamu lakukan sendiri karena melibatkan akun
> Convex-mu. Agen/terminal tidak bisa mengetik password atau menyelesaikan
> login browser untukmu.

---

## 0. Ringkasan cepat (TL;DR)

```bash
# 1. Login ke Convex (sekali saja)
npx convex login

# 2. Jalankan dev server; ini membuat deployment online & mengisi .env.local
npm run dev

# 3. Di terminal lain, buka dashboard online
npx convex dashboard

# 4. Isi data contoh (opsional)
npm run db:seed

# 5. Lihat data langsung dari terminal
npm run db:data
```

Setelah langkah 2, file `.env.local` otomatis berisi:

```bash
CONVEX_DEPLOYMENT=dev:nama-tim/nama-proyek
NEXT_PUBLIC_CONVEX_URL=https://nama-deployment.convex.cloud
```

File ini **jangan di-commit** (sudah masuk `.gitignore`).

---

## 1. Login ke akun Convex

```bash
npx convex login
```

Yang terjadi:

1. CLI menampilkan URL dan (biasanya) membuka browser.
2. Kamu membuat akun / login (bisa lewat GitHub atau Google).
3. Setelah selesai, terminal menampilkan pesan sukses.

Cek status akun:

```bash
npx convex account
```

> Belum punya akun? Login akan menawarkan pembuatan akun. Convex punya tier
> gratis untuk development.

---

## 2. Membuat / menghubungkan deployment online

Jalankan:

```bash
npm run dev
```

Perintah ini menjalankan `convex dev --start "next dev"`, artinya:

1. Convex CLI meminta kamu memilih/membuat **project**.
2. CLI membuat **development deployment** online untukmu.
3. Kode di folder `convex/` di-push ke deployment tersebut.
4. File `convex/_generated/` diperbarui.
5. `.env.local` diisi URL deployment.
6. Next.js dev server dijalankan.

Setelah muncul `Convex functions ready!`, buka <http://localhost:3000>.

Setiap kali kamu mengubah file di `convex/`, CLI otomatis mengirim ulang
perubahan ke deployment online. Tidak perlu restart.

### Kalau proyek sudah punya deployment

```bash
npx convex dev --configure
```

Atau pilih deployment tertentu:

```bash
npx convex deployment select dev
```

---

## 3. Melihat database online

### Lewat dashboard (paling nyaman)

```bash
npx convex dashboard
```

Buka tab **Data**. Di sana kamu bisa:

- melihat semua tabel (`numbers`, `_storage`, tabel sistem),
- menambah / mengedit / menghapus dokumen secara manual,
- melihat logs function secara realtime.

### Lewat terminal

```bash
# Daftar tabel
npx convex data

# Lihat isi tabel numbers (default 100 dokumen terbaru)
npx convex data numbers

# Urutkan dari yang paling lama, batasi 5
npx convex data numbers --limit 5 --order asc

# Format JSON
npx convex data numbers --format json
```

Semua perintah di atas default-nya menuju **development deployment**.
Tambahkan `--prod` untuk production.

---

## 4. Mengisi data contoh (seed)

Proyek ini punya `convex/seed.ts`. Jalankan:

```bash
npm run db:seed
# sama dengan: npx convex run seed:run
```

Hasil yang diharapkan:

```json
{ "seeded": true, "message": "Berhasil menambahkan 5 angka contoh.", ... }
```

Jalankan lagi — ia akan mendeteksi data sudah ada dan tidak menggandakan:

```json
{ "seeded": false, "message": "Database sudah berisi 5 angka. ..." }
```

Setelah itu refresh <http://localhost:3000>; angka 1–5 akan muncul.

> Ingin mulai dari kosong? Hapus dokumen lewat dashboard, atau jalankan
> `npx convex import --replace-all` dengan file kosong (lihat bagian 6).

---

## 5. Environment variable di deployment online

Convex punya environment variable **terpisah** dari `.env.local` Next.js.
Gunakan perintah berikut:

```bash
# Development deployment
npx convex env set NAMA_VARIABEL 'nilainya'
npx convex env list --names-only
npx convex env get NAMA_VARIABEL
npx convex env remove NAMA_VARIABEL

# Production deployment
npx convex env set NAMA_VARIABEL 'nilainya' --prod
npx convex env list --prod
```

Bedakan dua hal ini:

| Tempat | Contoh isi | Dibaca oleh |
| --- | --- | --- |
| `.env.local` (Next.js) | `NEXT_PUBLIC_CONVEX_URL` | Frontend |
| `npx convex env` (Convex) | API key layanan pihak ketiga | Function backend |

**Jangan** menaruh secret di `.env.local` dengan prefix `NEXT_PUBLIC_`, karena
nilainya bisa dibaca browser. Secret backend harus disimpan lewat
`npx convex env set`.

---

## 6. Export & import data

Berguna untuk backup, pindah dari development ke production, atau mengisi
database online dari file.

```bash
# Backup seluruh database ke ZIP
npx convex export --path backup.zip

# Backup + file storage
npx convex export --include-file-storage --path backup.zip

# Import satu tabel dari JSON array
npx convex import --table numbers data-numbers.json

# Import snapshot penuh (mengganti isi tabel yang ada di file)
npx convex import --replace backup.zip

# Ganti seluruh isi deployment dengan isi file
npx convex import --replace-all --yes backup.zip
```

Format JSON yang cocok untuk satu tabel:

```json
[
  { "value": 1 },
  { "value": 2 },
  { "value": 3 }
]
```

Lalu:

```bash
npx convex import --table numbers data-numbers.json
```

---

## 7. Production deployment (aplikasi live)

Development dan production adalah dua deployment berbeda dengan **database
berbeda**. Data di dev tidak otomatis muncul di prod.

### 7.1 Membuat production deployment

Cara termudah lewat dashboard:

1. `npx convex dashboard`
2. Pilih project → **Settings** → **Production**.
3. Buat production deployment.

Atau lewat CLI saat deploy pertama (CLI akan memandu).

### 7.2 Deploy kode ke production

```bash
npx convex deploy
```

Perintah ini akan:

1. Typecheck function Convex.
2. Generate ulang `convex/_generated/`.
3. Push schema + function ke production deployment.

Untuk mengisi data awal di production:

```bash
npx convex run seed:run --prod
```

> Hati-hati: `--prod` benar-benar menyentuh database produksi. Pastikan kamu
> memang ingin melakukannya.

### 7.3 Deploy key untuk CI / Vercel

Untuk deploy otomatis dari CI atau Vercel, buat **deploy key** di:

`Dashboard → Project → Settings → Production Deploy Keys`

Simpan sebagai environment variable `CONVEX_DEPLOY_KEY` di platform hosting
(Vercel/Netlify/GitHub Actions). Jangan commit nilainya.

Contoh alur di Vercel:

1. Import repo GitHub ke Vercel.
2. Tambahkan env `CONVEX_DEPLOY_KEY` (production) dan
   `NEXT_PUBLIC_CONVEX_URL` bila diperlukan.
3. Build command bisa memakai:
   ```bash
   npx convex deploy --cmd 'npm run build'
   ```
   `convex deploy` akan menyediakan URL deployment untuk proses build.

File `.env.example` di repo ini sudah menyediakan placeholder
`CONVEX_DEPLOY_KEY=` sebagai pengingat.

---

## 8. Memilih deployment: dev, prod, atau local

Convex mendukung beberapa target:

```bash
npx convex deployment select dev      # cloud dev (default)
npx convex deployment select local    # backend lokal di komputermu
npx convex deployment select prod     # production
```

Cek deployment yang sedang dipakai:

```bash
npx convex deployment
```

Kapan memakai apa?

| Target | Kapan dipakai | Butuh akun? |
| --- | --- | --- |
| `dev` (cloud) | Development sehari-hari, realtime, kolaborasi | Ya |
| `prod` | Aplikasi live untuk pengguna | Ya |
| `local` | Eksperimen offline / tanpa akun | Tidak |

> **Local deployment** cocok kalau kamu ingin mencoba tanpa akun Convex.
> Jalankan `npx convex deployment select local`, lalu `npx convex dev`.
> Datanya tersimpan di folder `.convex/` dan hanya hidup selama `convex dev`
> berjalan. Untuk database online yang permanen, gunakan `dev` atau `prod`.

---

## 9. Troubleshooting

### `NEXT_PUBLIC_CONVEX_URL` kosong / error saat membuka halaman

Penyebab: `npm run dev` belum pernah dijalankan, atau `.env.local` terhapus.

Solusi:

```bash
npm run dev
```

Pastikan `.env.local` berisi `NEXT_PUBLIC_CONVEX_URL`. Restart dev server
setelah mengubah env.

### `Convex functions ready!` tidak muncul

- Pastikan sudah login: `npx convex login`.
- Cek koneksi internet.
- Jalankan `npx convex dev --once` untuk melihat error dengan jelas.

### Data di lokal berbeda dengan di dashboard

Pastikan kamu melihat deployment yang sama:

```bash
npx convex deployment
npx convex data numbers
```

Bisa jadi dashboard sedang membuka production, sedangkan CLI menunjuk dev.

### Ingin mengulang dari database kosong

```bash
# Hapus semua dokumen di tabel numbers lewat dashboard,
# atau impor snapshot kosong:
npx convex import --replace-all --yes empty.zip
```

Cara termudah: buka dashboard → Data → pilih tabel → hapus dokumen.

### Perubahan di `convex/` tidak terpakai

- Pastikan `npx convex dev` sedang berjalan.
- Kalau tidak, jalankan `npx convex dev --once` untuk push sekali.
- Jangan mengedit `convex/_generated/` secara manual.

---

## 10. Perintah yang paling sering dipakai

```bash
npm run dev              # dev server + sinkronisasi Convex
npm run typecheck        # cek TypeScript
npm run build            # typecheck + build Next.js
npm run db:dashboard     # buka dashboard online
npm run db:data          # lihat isi tabel numbers
npm run db:seed          # isi data contoh
npm run db:export        # backup database ke ZIP
npm run db:prod:deploy   # deploy ke production (hati-hati!)
```

Selamat mencoba! Setelah database online terhubung, coba buka aplikasi di dua
jendela dan lihat sinkronisasi realtime-nya bekerja.
