# Life Planner

Aplikasi web pribadi untuk jadwal harian dua sampai empat minggu, target otomatis, modul pengembangan diri, panduan latihan, dan evaluasi. Dibuat dengan React, Tailwind CSS, dan Firebase (Authentication dan Firestore). Bisa dipasang seperti aplikasi di HP dan laptop (PWA).

## Isi aplikasi
Menu ada di sidebar kiri:
- **Beranda:** tanggal, pilihan minggu aktif, target harian (otomatis), jadwal hari ini yang bisa dicentang.
- **Jadwal:** tambah, ubah, hapus kegiatan per minggu. Bisa "Kapan saja" tanpa jam. **⚙ Atur minggu** menambah atau menghapus minggu (maksimal 4).
- **Modul:** Spiritual, Kesehatan, dan Intelektual (dengan kategori yang bisa diatur: tambah, ganti nama, hapus). Ada catatan harian, jurnal membaca dan bahasa, serta panduan latihan dengan peragaan, timer, dan jeda.
- **Evaluasi:** statistik per hari, minggu, bulan, dan tahun (persentase Target dan Jadwal), catatan harian, riwayat per tanggal.
- **Pengaturan (Atur):** cadangan dan pemulihan data, atur ulang password.

Aturan penting:
- Minggu aktif **tidak berganti otomatis**. Anda yang memilihnya (Beranda atau Jadwal).
- Target harian tercentang otomatis saat semua kegiatan kategorinya hari ini selesai.
- Setiap hari catatan mulai kosong. Catatan hari-hari sebelumnya tersimpan di Evaluasi.

## Persiapan Firebase (sekali saja)
1. Buka https://console.firebase.google.com → **Create a project**.
2. Tambahkan aplikasi web (ikon `</>`), lalu salin `apiKey`, `authDomain`, `projectId`, `appId`.
3. **Authentication → Sign-in method:** aktifkan **Email/Password** dan **Google** (pilih email dukungan untuk Google).
4. **Firestore Database → Create database** dengan ID `(default)`, mode production, lokasi terdekat (mis. Jakarta).
5. Di tab **Rules** Firestore, tempel isi file `firestore.rules`, lalu **Publish**. File itu hanya catatan, jadi harus ditempel manual.
6. **Authentication → Settings → Authorized domains:** tambahkan `username.github.io` (tanpa https dan tanpa nama repo).
7. **Authentication → Settings → User account linking:** pilih **Link accounts that use the same email**, supaya login Google dan email dengan alamat sama menjadi satu akun.

## Menjalankan di komputer (opsional)
1. Pasang Node.js 20 LTS dari https://nodejs.org.
2. Salin `.env.example` menjadi `.env`, isi 4 nilainya.
3. Jalankan `npm install`, lalu `npm run dev`, dan buka alamat yang muncul.

## Pasang online (GitHub Pages)
1. Unggah semua isi folder ke branch `main` (termasuk `.github` dan `public`, **tanpa** `.env`).
2. **Settings → Secrets and variables → Actions → Secrets:** tambahkan `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID`. Isi hanya nilainya, tanpa tanda kutip dan koma.
3. **Settings → Pages → Source: GitHub Actions.**
4. Tab **Actions:** tunggu hijau. Kalau gagal, perbaiki lalu **Re-run all jobs**.
5. Buka `https://username.github.io/nama-repo/`.

## Memperbarui aplikasi
Ganti file yang berubah di GitHub (**Add file → Upload files**, buka foldernya dulu, lalu **Commit changes**). Deploy berjalan otomatis. Setelah hijau, klik tombol **↻** di sidebar (atau Ctrl + F5). Aplikasi yang sudah terpasang: tutup lalu buka lagi sekali.

## Memasang sebagai aplikasi
- **Android (Chrome):** tombol **Pasang aplikasi** di sidebar, atau menu ⋮ → Instal aplikasi.
- **iPhone (Safari):** Bagikan → Tambah ke Layar Utama.
- **Laptop (Chrome/Edge):** ikon pasang di ujung kanan bilah alamat.

## Cadangan data
**Pengaturan → Unduh cadangan lengkap (JSON)**. Simpan di Google Drive, sebaiknya seminggu sekali. Pulihkan lewat **Pulihkan dari cadangan**. Ada juga ekspor CSV untuk riwayat dan catatan.

## Struktur proyek
```
index.html            halaman dasar
public/               ikon, manifest, service worker, gambar latihan (ex/)
firestore.rules       aturan keamanan (ditempel manual di Firebase)
.github/workflows/    deploy otomatis ke GitHub Pages
src/App.jsx           login, data real-time, logika centang dan target, sidebar
src/lib.jsx           konstanta, jadwal bawaan, rotasi, fungsi tanggal dan kategori
src/firebase.js       koneksi Firebase
src/figure.js         data peragaan gerakan latihan
src/pages/            Home, Schedule, Modules, Workout, Review, Settings, Auth
```

## Data di Firestore
Semua data ada di `users/{uid}/` dan hanya bisa diakses pemiliknya:
`activities` (kegiatan), `checks` (centang), `notes` (catatan dan jurnal), `days` (ringkasan harian), `settings/main` (minggu aktif, jumlah minggu, kategori).

## Catatan
- Rincian centang per kegiatan dimuat untuk **120 hari terakhir**. Ringkasan harian tersimpan selamanya.
- Pengaturan timer latihan tersimpan per perangkat (tidak ikut sinkron).
- API key Firebase untuk web bukan rahasia. Keamanan data dijaga oleh Rules Firestore.
- Paket gratis Firebase (Spark) cukup untuk pemakaian pribadi.

## Jika ada masalah
| Gejala | Penyebab dan solusi |
|---|---|
| Halaman "Isi file .env" | Secret GitHub salah nama atau kosong. Perbaiki lalu Re-run all jobs. |
| `auth/api-key-not-valid` | Nilai `apiKey` salah salin. Salin ulang dari Firebase. |
| `auth/unauthorized-domain` | Tambahkan domain GitHub Pages di Authorized domains. |
| `auth/operation-not-allowed` | Aktifkan Email/Password atau Google di Sign-in method. |
| `Missing or insufficient permissions` | Rules belum di-Publish. |
| Status "○ Menyambung…" terus | Klik tulisan status untuk tes koneksi. Cek jaringan, VPN, atau pemblokir iklan. |
| Data beda antar perangkat | Pastikan email di sidebar sama di semua perangkat, lalu klik ↻. |
| Tampilan lama setelah update | Klik ↻, atau tutup lalu buka lagi aplikasi. |
| Login Google gagal di aplikasi terpasang | Coba di tab browser biasa, atau pakai login email. |
| Deploy GitHub gagal 404 | Settings → Pages → Source harus GitHub Actions. |
