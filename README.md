# Life Planner – Two Week Schedule (Firebase)

## A. Siapkan Firebase (https://console.firebase.google.com)
1. **Create a project** (Google Analytics boleh dimatikan).
2. Halaman utama project → ikon web **</>** → beri nama → **Register app**. Salin nilai `apiKey`, `authDomain`, `projectId`, `appId` dari kode yang tampil.
3. **Build → Authentication → Get started → Email/Password → Enable → Save**.
4. **Build → Firestore Database → Create database** → pilih lokasi (mis. `asia-southeast2` Jakarta) → mulai dengan **production mode**.
5. Tab **Rules** di Firestore: hapus isinya, tempel isi file `firestore.rules`, klik **Publish**. Ini yang membuat data tiap akun hanya bisa dibaca pemiliknya.

## B. Jalankan di komputer
1. Pasang Node.js 20 LTS (https://nodejs.org). Ekstrak ZIP, buka terminal di folder `planner`.
2. Salin `.env.example` menjadi `.env`, isi 4 nilainya.
3. `npm install` lalu `npm run dev`, buka alamat yang muncul.
4. Daftar akun, masuk, klik **Isi jadwal dari dokumen saya**.

## C. Online (GitHub Pages)
1. Unggah semua isi folder (termasuk `.github`, **tanpa** `.env`) ke branch `main`.
2. GitHub: Settings → Secrets and variables → Actions → **Secrets**. Tambahkan empat secret: `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID`. Secret Supabase lama boleh dihapus.
3. Settings → Pages → Source: **GitHub Actions**. Lalu Actions → **Re-run all jobs**.
4. **Penting:** Firebase → Authentication → Settings → **Authorized domains** → Add domain: `usernamegithub.github.io` (tanpa https dan tanpa nama repo). Tanpa ini login gagal di situs online.

## Catatan
- Nilai `apiKey` Firebase bukan rahasia; keamanan data dijaga oleh Rules di langkah A5.
- Data tersimpan di cloud dan tersinkron antar perangkat secara langsung.
- Tidak ada verifikasi email dan tidak ada fitur lupa password. Catat password Anda.
- Minggu 1/2 berganti otomatis tiap Senin; atur di Jadwal → "Jadikan minggu berjalan".
