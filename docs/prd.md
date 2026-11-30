# PRD: Album Finder with Spotify API

## 1. Ringkasan

Album Finder adalah aplikasi web sederhana untuk mencari semua album dari artis favorit. User mengetik nama artis, aplikasi mencari artis tersebut lewat Spotify Web API, lalu menampilkan seluruh album mereka lengkap dengan cover, tahun rilis, dan jumlah lagu.

Proyek ini bersifat belajar, jadi fokusnya pada hal-hal dasar: JavaScript, fetch API, async/await, autentikasi OAuth, dan manipulasi DOM.

## 2. Tujuan

- Belajar memakai API pihak ketiga dari awal sampai akhir (autentikasi, request, olah response, tampilkan).
- Menghasilkan aplikasi yang benar-benar jalan dan bisa dipamerkan di portfolio.
- Menjaga kode tetap sederhana dan mudah dipahami.

### Di luar cakupan (non-goals)

- Pemutar musik atau playback di dalam aplikasi.
- Akun user, login milik aplikasi sendiri, atau database.
- Playlist, fitur simpan album, atau rekomendasi.
- Backend server. Seluruh aplikasi berjalan di sisi browser.

## 3. Target User

Orang yang ingin cepat melihat daftar lengkap album seorang artis tanpa harus membuka aplikasi Spotify. Dalam konteks proyek ini, user utamanya adalah developer pemula (pembuat proyek) dan siapa pun yang mencoba demo-nya.

## 4. Fitur

### Wajib (MVP)

| ID | Fitur | Deskripsi |
|----|-------|-----------|
| F1 | Login Spotify | Tombol "Login dengan Spotify" memakai Authorization Code with PKCE. Token disimpan di memori atau sessionStorage. |
| F2 | Pencarian artis | Input teks plus tombol cari. Mencari artis via endpoint search. |
| F3 | Pilih artis | Jika hasil pencarian lebih dari satu, tampilkan daftar singkat (nama, foto, genre) agar user memilih yang benar. |
| F4 | Daftar album | Tampilkan semua album artis terpilih dalam bentuk grid kartu: cover, judul, tahun rilis, jumlah lagu. |
| F5 | Link ke Spotify | Klik kartu album membuka halaman album tersebut di Spotify (tab baru). |
| F6 | Penanganan status | Loading indicator, pesan "artis tidak ditemukan", dan pesan error yang jelas. |

### Opsional (setelah MVP selesai)

- Filter berdasarkan tipe: Album, Single, Compilation.
- Urutkan berdasarkan tahun (terbaru atau terlama).
- Pagination atau tombol "Muat lebih banyak".
- Dark mode.
- Menyimpan pencarian terakhir di localStorage.

## 5. Alur User

1. User membuka aplikasi dan melihat tombol login.
2. User klik login, diarahkan ke Spotify, memberi izin, lalu kembali ke aplikasi.
3. User mengetik nama artis dan menekan cari.
4. Aplikasi menampilkan hasil pencarian artis. User memilih satu.
5. Aplikasi menampilkan grid album artis tersebut.
6. User klik album untuk membukanya di Spotify, atau mencari artis lain.

## 6. Spesifikasi Teknis

### Tech stack

- HTML, CSS, dan JavaScript (vanilla, tanpa framework).
- Modul ES (`type="module"`) agar kode terpisah rapi.
- Tidak perlu build tool. Cukup dijalankan lewat server statis lokal (misalnya ekstensi Live Server atau `npx serve`).

### Struktur folder

```
album-finder/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── main.js        // inisialisasi dan event handler
│   ├── auth.js        // alur PKCE, simpan dan ambil token
│   ├── api.js         // fungsi fetch ke Spotify
│   └── ui.js          // render hasil ke DOM
├── .env.example       // catatan Client ID (bukan rahasia, lihat bagian keamanan)
└── README.md
```

### Autentikasi

Memakai **Authorization Code with PKCE**. Alasannya, flow ini tidak membutuhkan Client Secret, sehingga aman dipakai di aplikasi yang sepenuhnya berjalan di browser. Jangan memakai Client Secret di kode frontend dan jangan memakai Implicit Grant (sudah tidak didukung Spotify).

Langkah singkat:

1. Buat `code_verifier` acak, lalu hitung `code_challenge` (SHA-256, base64url).
2. Arahkan user ke `https://accounts.spotify.com/authorize` dengan parameter `client_id`, `response_type=code`, `redirect_uri`, `code_challenge_method=S256`, dan `code_challenge`.
3. Setelah user setuju, Spotify mengarahkan balik ke `redirect_uri` membawa `code`.
4. Tukar `code` plus `code_verifier` ke `https://accounts.spotify.com/api/token` untuk mendapat access token.
5. Pakai access token di header `Authorization: Bearer <token>`.

Scope: tidak perlu scope khusus, karena aplikasi hanya membaca data katalog publik.

### Endpoint Spotify yang dipakai

| Kebutuhan | Endpoint |
|-----------|----------|
| Cari artis | `GET https://api.spotify.com/v1/search?q={nama}&type=artist&limit=5` |
| Ambil album artis | `GET https://api.spotify.com/v1/artists/{id}/albums?include_groups=album,single&limit=10&offset=0` |

Catatan penting soal batasan API (per akhir 2026):

- Parameter `limit` pada search maksimal **10**, default 5. Kalau butuh lebih, pakai `offset`.
- Untuk daftar album, lakukan pagination dengan `offset` sampai semua album terambil (loop sampai `next` bernilai `null`).
- Beberapa endpoint dan field sudah dihapus untuk Development Mode (misalnya `popularity` dan `followers` pada artis, `label` dan `popularity` pada album, serta artist top tracks). Jangan bergantung pada field tersebut. Gunakan hanya `name`, `images`, `release_date`, `total_tracks`, `album_type`, dan `external_urls`.
- Karena aturan ini bisa berubah, cek dokumentasi resmi di developer.spotify.com sebelum mulai.

### Setup Spotify Developer

1. Buka developer.spotify.com/dashboard dan login.
2. Pastikan akun Spotify yang dipakai berstatus **Premium**, karena Development Mode sekarang mensyaratkannya.
3. Buat app baru, lalu catat **Client ID**.
4. Tambahkan Redirect URI, contohnya `http://127.0.0.1:5500/` (sesuaikan dengan port server lokal). Gunakan alamat loopback `127.0.0.1`, bukan `localhost`.
5. Development Mode hanya mengizinkan sampai 5 user terdaftar. Tambahkan akun user yang akan mencoba lewat menu User Management di dashboard.

### Model data (bagian yang dipakai)

```js
// Artist
{ id, name, images: [{ url, width, height }], genres: [] }

// Album
{
  id,
  name,
  album_type,        // "album" | "single" | "compilation"
  release_date,      // "YYYY", "YYYY-MM", atau "YYYY-MM-DD"
  total_tracks,
  images: [{ url, width, height }],
  external_urls: { spotify }
}
```

Catatan: `release_date` bisa hanya berisi tahun, jadi saat menampilkan tahun cukup ambil 4 karakter pertama.

## 7. Kebutuhan UI

- Layout responsif: grid 1 kolom di ponsel, 2 sampai 4 kolom di layar lebar.
- Kartu album berisi cover persegi, judul (dipotong jika terlalu panjang), tahun, dan jumlah lagu.
- Gunakan cover ukuran sedang dari array `images` (bukan yang terbesar) agar cepat dimuat.
- Beri teks alternatif pada setiap gambar dan pastikan tombol bisa diakses keyboard.
- Tampilan bersih dan sederhana. Tidak perlu animasi berlebihan.

## 8. Penanganan Error

| Situasi | Perilaku |
|---------|----------|
| Belum login | Tampilkan hanya tombol login, form pencarian dinonaktifkan. |
| Input kosong | Tolak pencarian dan tampilkan pesan singkat. |
| Artis tidak ditemukan | Tampilkan "Artis tidak ditemukan, coba nama lain". |
| Token kedaluwarsa (401) | Minta user login ulang atau refresh token. |
| Rate limit (429) | Tampilkan pesan agar mencoba lagi sebentar lagi. |
| Akses ditolak (403) | Kemungkinan user belum didaftarkan di dashboard atau akun belum Premium. Tampilkan pesan yang menjelaskan hal itu. |
| Jaringan gagal | Tampilkan pesan error dan tombol coba lagi. |

## 9. Keamanan

- Client ID boleh ada di kode frontend, tetapi Client Secret tidak boleh dipakai sama sekali.
- Jangan menaruh token di URL atau men-commit token ke repositori.
- Simpan token di memori atau `sessionStorage`, bukan di kode.
- Validasi dan escape teks dari API sebelum dimasukkan ke DOM (pakai `textContent`, bukan `innerHTML`, kecuali sudah dibersihkan).

## 10. Kriteria Selesai (Acceptance Criteria)

- [ ] User bisa login lewat Spotify dan kembali ke aplikasi tanpa error.
- [ ] Mencari "Coldplay" menampilkan artis yang benar sebagai hasil teratas.
- [ ] Memilih artis menampilkan seluruh album, termasuk yang melebihi 10 item (pagination bekerja).
- [ ] Setiap kartu menampilkan cover, judul, tahun, dan jumlah lagu dengan benar.
- [ ] Klik kartu membuka halaman album di Spotify.
- [ ] Semua kondisi error di bagian 8 ditangani tanpa membuat aplikasi crash.
- [ ] Tampilan nyaman di layar ponsel dan desktop.
- [ ] Tidak ada Client Secret atau token yang ter-commit.
- [ ] README berisi cara setup dan menjalankan proyek.

## 11. Tahapan Pengerjaan

1. **Setup**: buat app di Spotify Dashboard, siapkan struktur folder dan server lokal.
2. **Autentikasi**: implementasi PKCE sampai berhasil mendapat access token.
3. **Pencarian**: fungsi search artis dan tampilan hasilnya.
4. **Album**: ambil album dengan pagination dan render grid kartu.
5. **Polesan**: loading, error handling, responsif.
6. **Dokumentasi dan deploy**: tulis README, lalu deploy ke GitHub Pages atau Netlify (jangan lupa menambahkan URL deploy ke Redirect URI di dashboard).

## 12. Risiko dan Catatan

| Risiko | Mitigasi |
|--------|----------|
| Aturan Development Mode Spotify berubah lagi | Cek dokumentasi resmi sebelum mulai dan sebelum deploy. |
| Akun bukan Premium sehingga app tidak bisa dipakai | Pastikan akun Premium sebelum membuat app. |
| Batas 5 user membuat demo publik terbatas | Sediakan screenshot atau video demo di README untuk orang yang tidak terdaftar. |
| Redirect URI tidak cocok persis | Samakan string-nya di kode dan di dashboard, termasuk port dan garis miring di akhir. |

## 13. Referensi

- Spotify Web API: https://developer.spotify.com/documentation/web-api
- Authorization Code with PKCE: https://developer.spotify.com/documentation/web-api/tutorials/code-pkce-flow
- Search: https://developer.spotify.com/documentation/web-api/reference/search
- Get Artist's Albums: https://developer.spotify.com/documentation/web-api/reference/get-an-artists-albums
