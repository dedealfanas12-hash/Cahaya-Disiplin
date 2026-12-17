# Life Planner – Two Week Schedule

## A. Supabase
1. Buat akun dan project di https://supabase.com.
2. Buka **SQL Editor**, tempel isi `supabase/schema.sql`, klik **Run** (cukup sekali).
3. Salin **Project URL** dan **anon public key** (Project Settings → API). Jangan pernah memakai `service_role` key.

## B. Jalankan di komputer
1. Pasang Node.js 20 LTS dari https://nodejs.org.
2. Ekstrak ZIP, buka terminal di folder `planner`.
3. Salin `.env.example` menjadi `.env`, isi URL dan key.
4. `npm install` lalu `npm run dev`. Buka alamat yang muncul.
5. Daftar akun, konfirmasi email, masuk, lalu klik **Isi jadwal dari dokumen saya**.

## C. Online (GitHub Pages)
1. Buat repository, unggah semua isi folder (termasuk `.github`, tanpa `.env`) ke branch `main`. Cara termudah: GitHub Desktop.
2. Settings → Secrets and variables → Actions: tambahkan `VITE_SUPABASE_URL` dan `VITE_SUPABASE_ANON_KEY`.
3. Settings → Pages → Source: **GitHub Actions**.
4. Tab Actions → jalankan ulang workflow bila perlu.
5. Di Supabase: Authentication → URL Configuration, isi Site URL dan Redirect URL dengan alamat GitHub Pages Anda.

## Uji setelah pasang
Tambah, edit, hapus kegiatan; centang; muat ulang; masuk dari HP dan pastikan datanya sama.

## Catatan
- Minggu 1/2 berganti otomatis tiap Senin. Atur di Jadwal → "Jadikan minggu berjalan".
- Waktu Subuh dan salat lain mengikuti adzan; jam di aplikasi perkiraan, silakan edit.
- Perlu koneksi internet. Data dari perangkat lain dimuat saat jendela aplikasi kembali dibuka.
