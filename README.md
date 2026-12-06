# SIMKEU MI & TK

Sistem pencatatan pembayaran dan laporan keuangan untuk unit MI dan TK. Proyek
ini terdiri dari aplikasi web React yang dapat dipasang sebagai PWA dan API
Express dengan PostgreSQL.

## Fitur utama

- Login berbasis peran: admin, bendahara, dan guru.
- Pencatatan, laporan, ekspor CSV, soft-delete, pemulihan, serta penghapusan
  permanen transaksi.
- Transaksi baru terhubung ke akun pencatat. Hanya pencatatnya yang dapat
  mengubah, menghapus, atau memulihkan transaksi, termasuk melalui aksi massal.
  Admin dan bendahara mengikuti aturan pemilik yang sama.
- pencatat ditampilkan dari akun pengguna, sehingga perubahan username
  ikut terlihat tanpa mengganti data transaksi.
- Riwayat dan cache data di sisi client untuk mengurangi fetch saat berpindah
  halaman. Cache hanya di memori browser; refresh mengambil data terbaru.
- Reset sandi menggunakan OTP email dengan masa berlaku 5 menit, cooldown
  pengiriman 1 menit, dan batas percobaan.
- Access token dan refresh token, bcrypt untuk kata sandi, serta rate limit
  login dan OTP.
- PWA dengan ikon `client/public/192.png` dan `client/public/512.png`.
- Vercel Cron menghapus transaksi soft-delete yang berumur lebih dari 30 hari.

## Teknologi

- Client: React, React Router, Vite, Tailwind CSS, `vite-plugin-pwa`.
- Server: Node.js, Express, Joi, PostgreSQL (`pg`), Nodemailer, JWT, bcrypt.
- Deployment: Vercel untuk client dan API; PostgreSQL dapat menggunakan
  Supabase.

## Struktur proyek

```text
client/
  public/                 Logo dan ikon PWA
  src/
    App.jsx               Routing, sesi login, dan pembungkus halaman
    components/pages/     Halaman aplikasi
    components/layouts/   Layout dashboard dan autentikasi
    hooks/                Hook React
    utils/api.js          Client API, sesi, dan refresh token
    utils/dataCache.js    Cache data transaksi/akun di memori
  vite.config.js          Konfigurasi Vite dan PWA
  vercel.json             Rewrite untuk SPA

server/
  migrations/migrate.js   Migrasi skema PostgreSQL
  seeders/seed.js         Pembuatan akun awal
  src/
    config/               Koneksi database dan mailer
    middlewares/          Autentikasi, otorisasi, validasi, dan error
    routes/index.js       Penggabungan route API
    services/             Logika auth, akun, pengguna, dan transaksi
    security/             Pengelolaan token
  server.js               Entry point Express/Vercel
  vercel.json             Route server dan jadwal Cron
```

`server/README.md` berisi catatan konfigurasi keamanan backend dan pengujian
integrasi.

## Persyaratan

- Node.js `^20.19.0` atau `>=22.12.0`.
- npm.
- Database PostgreSQL yang dapat diakses dari server.
- Akun SMTP jika fitur reset sandi melalui email digunakan.

Tidak ada `package.json` di root. Install dependency dan jalankan perintah npm
secara terpisah dari folder `client` atau `server`.

## Menjalankan secara lokal

### 1. Siapkan server

Dari root repository:

```powershell
cd server
npm install
```

Buat `server/.env` secara lokal. Jangan commit file tersebut. Contoh nama
variabel (isi dengan konfigurasi milik sendiri):

```dotenv
NODE_ENV=development
PORT=5000
DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/DATABASE
FRONTEND_URL=http://localhost:5173

ACCESS_TOKEN_KEY=isi-dengan-secret-random-yang-panjang
REFRESH_TOKEN_KEY=isi-dengan-secret-random-yang-berbeda
# Opsional; default: 15m dan 7d
ACCESS_TOKEN_TTL=15m
REFRESH_TOKEN_TTL=7d

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=alamat-email-pengirim
SMTP_PASS=password-aplikasi-smtp

CRON_SECRET=secret-random-untuk-endpoint-cron

# Diperlukan hanya jika menjalankan seeder akun awal
SEED_ADMIN_PASSWORD=password-admin
SEED_BENDAHARA_PASSWORD=password-bendahara
SEED_GURU_PASSWORD=password-guru
```

`DATABASE_URL`, `ACCESS_TOKEN_KEY`, dan `REFRESH_TOKEN_KEY` harus diisi.
Gunakan secret token yang berbeda dan kuat. `FRONTEND_URL` sebaiknya berisi
origin client yang tepat, misalnya `https://simkeu.example.com`, tanpa path.
`SMTP_HOST` dan `SMTP_PORT` memiliki default, tetapi kredensial SMTP tetap
diperlukan untuk mengirim email OTP. Jangan pernah menaruh secret server pada
variabel client yang diawali `VITE_`.

Jalankan migrasi sebelum memakai database:

```powershell
npm run migrate:up
```

Untuk membuat akun awal, isi ketiga `SEED_*_PASSWORD`, lalu jalankan:

```powershell
npm run seed
```

Jalankan server lokal:

```powershell
npm run dev
```

API lokal berjalan di `http://localhost:5000` secara default.

### 2. Siapkan client

Buka terminal kedua:

```powershell
cd client
npm install
```

Client memakai `http://localhost:5000/api` jika `VITE_API_URL` tidak diatur.
Jika API berjalan di alamat lain, buat `client/.env.local`:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

Jalankan:

```powershell
npm run dev
```

Buka alamat Vite yang ditampilkan di terminal, biasanya
`http://localhost:5173`.

## Perintah yang tersedia

### Client (`cd client`)

| Perintah          | Kegunaan                                   |
| ----------------- | ------------------------------------------ |
| `npm run dev`     | Menjalankan client dalam mode pengembangan |
| `npm run lint`    | Menjalankan ESLint                         |
| `npm run build`   | Membuat build produksi dan file PWA        |
| `npm run preview` | Meninjau build produksi secara lokal       |

### Server (`cd server`)

| Perintah                   | Kegunaan                                                       |
| -------------------------- | -------------------------------------------------------------- |
| `npm run dev`              | Menjalankan server lokal dengan `.env`                         |
| `npm start`                | Menjalankan entry point server                                 |
| `npm test`                 | Menjalankan tes Node.js yang ditemukan                         |
| `npm run test:integration` | Menjalankan tes integrasi PostgreSQL                           |
| `npm run migrate:up`       | Membuat atau memperbarui skema database                        |
| `npm run migrate:down`     | Menghapus tabel aplikasi                                       |
| `npm run seed`             | Membuat akun awal dari password environment                    |
| `npm run db:fresh`         | Menghapus seluruh schema `public`, lalu migrasi dan seed ulang |

> **Peringatan:** `npm run db:fresh` dan `npm run migrate:down` menghapus data.
> Jalankan hanya pada database lokal/disposable setelah memastikan URL database
> benar. Jangan gunakan keduanya pada database produksi.

## Database dan kepemilikan transaksi

Migrasi dijalankan melalui `server/migrations/migrate.js`. Jalankan
`npm run migrate:up` terhadap database yang sama dengan API setelah perubahan
skema.

Setiap transaksi baru menyimpan `created_by_user_id` yang mengacu ke akun
pencatat. API mengambil username terkini dari tabel pengguna. Transaksi lama
yang dibuat sebelum kepemilikan dicatat tidak dapat dipasangkan secara aman
dengan pembuatnya: migrasi membiarkannya tanpa pemilik, menampilkannya sebagai
“Tidak diketahui”, dan tidak mengizinkan akun mana pun mengubah/menghapus/
memulihkannya.

Penghapusan biasa memindahkan transaksi ke riwayat (soft-delete). Pemilik dapat
memulihkan atau menghapus permanen transaksi miliknya. Aksi massal di Riwayat
juga hanya memproses transaksi milik akun yang sedang login.

## API ringkas

Semua endpoint diawali `/api`. Endpoint transaksi dan akun memerlukan access
token; pengelolaan transaksi dibatasi untuk admin/bendahara dan tetap tunduk
pada kepemilikan transaksi.

- Auth: `POST /api/auth/login`, `PUT /api/auth/refresh`,
  `DELETE /api/auth/logout`, `POST /api/auth/forgot-password`,
  `POST /api/auth/verify-otp`, dan `POST /api/auth/reset-password`.
- Transaksi:
  - `GET` dan `POST /api/transactions`
  - `PUT` dan `DELETE /api/transactions/:id`
  - `PATCH /api/transactions/:id/restore`
  - `PATCH /api/transactions/restore-all`
  - `DELETE /api/transactions/:id/permanent`
  - `DELETE /api/transactions/trash/empty`
- Akun: `/api/admin/accounts` (khusus admin).
- Profil: `/api/users/me`.
- Cron: `/api/cron/cleanup-transactions`.

Route lengkap berada di `server/src/routes` dan masing-masing service.

## PWA dan deployment

PWA dikonfigurasi di `client/vite.config.js`. Build menghasilkan manifest dan
service worker; `registerType: "autoUpdate"` memperbarui aplikasi terpasang.
PWA meng-cache aset aplikasi, bukan menjamin transaksi dapat digunakan tanpa
koneksi internet. Instalasi produksi memerlukan HTTPS (localhost dapat dipakai
untuk pengembangan).

Konfigurasi Vercel dipisahkan:

1. Buat project Vercel client dengan Root Directory `client`, build command
   `npm run build`, dan output `dist`. Set `VITE_API_URL` ke URL API produksi
   yang diakhiri `/api`.
2. Buat project Vercel server dengan Root Directory `server`. Atur environment
   server dari daftar di atas, terutama `DATABASE_URL`, dua token key,
   `FRONTEND_URL`, SMTP, dan `CRON_SECRET`.
3. Jalankan `npm run migrate:up` satu kali terhadap database produksi sebelum
   API memakai kolom/tabel terbaru. Jangan jalankan `db:fresh`.

`server/vercel.json` menjadwalkan `/api/cron/cleanup-transactions` setiap hari
pukul 03:00 UTC (10:00 WIB). Endpoint memerlukan `CRON_SECRET` dan menghapus
transaksi yang sudah berada di riwayat lebih dari 30 hari.

## Pengujian

Tes unit server dapat dijalankan dengan:

```powershell
cd server
npm test
```

Jika `TEST_DATABASE_URL` tidak diatur, tes integrasi akan dilewati. Jika
`TEST_DATABASE_URL` dan `ALLOW_DESTRUCTIVE_TEST_DATABASE=true` tersedia di
`server/.env`, `npm test` juga dapat menjalankan tes integrasi yang menghapus
dan membuat ulang tabel.

Tes integrasi memerlukan database PostgreSQL khusus yang disposable. Isi
`TEST_DATABASE_URL` dengan hostname atau nama database yang memuat
`test`, `testing`, `ci`, atau `disposable`, lalu set
`ALLOW_DESTRUCTIVE_TEST_DATABASE=true` sebelum menjalankan
`npm run test:integration`. Suite ini menghapus dan membuat ulang tabel; jangan
pernah menunjuknya ke database produksi.

Validasi client:

```powershell
cd client
npm run lint
npm run build
```
