# Design: Album Finder with Spotify API

Dokumen ini adalah acuan tampilan untuk aplikasi Album Finder. Fitur dan alur ada di `prd.md`. Kalau ada konflik antara dua dokumen, `prd.md` yang menang untuk fungsi, `design.md` yang menang untuk tampilan.

## 1. Arah Desain

Gaya: **glassmorphism, basis monochrome**.

Prinsipnya:

- Palet monochrome dengan netral bernuansa slate (abu-abu kebiruan yang sangat tipis). Tidak ada warna aksen.
- Permukaan UI berupa panel kaca: transparan, buram (blur), dengan border tipis yang terang dan sorot cahaya di tepi atas.
- Satu-satunya warna di layar berasal dari cover album. Cover tetap jadi pusat perhatian.
- Kaca hanya dipakai untuk elemen kontainer (header, panel pencarian, daftar artis, panel pesan). Kartu album sendiri **tidak** memakai kaca (alasannya di bagian 9).
- Keterbacaan lebih penting dari efek. Kalau ada konflik antara tampilan kaca dan kontras teks, pilih kontras teks.
- Gerak halus dan singkat, hanya untuk memberi umpan balik.

## 2. Warna dan Latar

Semua nilai didefinisikan sebagai CSS variable di `:root`. Jangan menulis kode warna langsung di tempat lain.

Palet memakai keluarga **slate**: netral dengan sedikit nuansa dingin. Nuansa ini membuat efek kaca terasa lebih hidup dibanding abu-abu murni, tanpa menambah warna aksen. Prinsip kenyamanan mata yang dipakai:

- Tidak ada hitam murni atau putih murni, supaya tidak silau dan tidak melelahkan mata.
- Teks utama punya kontras tinggi terhadap latar, jauh di atas batas minimal 4.5:1.
- Kejenuhan warna rendah. Nuansa warna hanya muncul di gumpalan cahaya latar dengan opasitas rendah, tidak pernah di tombol atau teks.
- Panel kaca tidak terlalu transparan. Di tema gelap, isi panel berkisar 7 sampai 15 persen terang.

### Tema gelap (default)

Kaca terlihat paling baik di atas latar gelap, jadi tema gelap dijadikan default.

| Token | Nilai | Pemakaian |
|-------|-------|-----------|
| `--bg-base` | `#0B0F14` | Warna dasar halaman |
| `--blob-1` | `rgba(148,163,184,0.16)` | Gumpalan cahaya latar 1 |
| `--blob-2` | `rgba(100,116,139,0.14)` | Gumpalan cahaya latar 2 |
| `--blob-3` | `rgba(203,213,225,0.08)` | Gumpalan cahaya latar 3 |
| `--glass-bg` | `rgba(241,245,249,0.07)` | Isi panel kaca |
| `--glass-bg-hover` | `rgba(241,245,249,0.11)` | Panel atau baris saat hover |
| `--glass-bg-strong` | `rgba(241,245,249,0.15)` | Input saat fokus, tombol sekunder |
| `--glass-border` | `rgba(241,245,249,0.14)` | Border panel |
| `--glass-highlight` | `rgba(241,245,249,0.22)` | Sorot tipis di tepi atas panel |
| `--glass-fallback` | `#161B22` | Latar solid jika blur tidak tersedia |
| `--text` | `#F1F5F9` | Teks utama |
| `--text-muted` | `rgba(241,245,249,0.68)` | Teks sekunder |
| `--text-faint` | `rgba(241,245,249,0.45)` | Placeholder dan elemen nonaktif |
| `--accent` | `#F1F5F9` | Tombol utama |
| `--accent-text` | `#0B0F14` | Teks di atas tombol utama |
| `--focus` | `#FFFFFF` | Outline fokus |

### Tema terang (via `prefers-color-scheme: light`)

| Token | Nilai |
|-------|-------|
| `--bg-base` | `#E8ECF1` |
| `--blob-1` | `rgba(255,255,255,0.90)` |
| `--blob-2` | `rgba(148,163,184,0.35)` |
| `--blob-3` | `rgba(100,116,139,0.20)` |
| `--glass-bg` | `rgba(255,255,255,0.55)` |
| `--glass-bg-hover` | `rgba(255,255,255,0.72)` |
| `--glass-bg-strong` | `rgba(255,255,255,0.85)` |
| `--glass-border` | `rgba(255,255,255,0.70)` |
| `--glass-highlight` | `rgba(255,255,255,0.90)` |
| `--glass-fallback` | `#F1F4F8` |
| `--text` | `#0F172A` |
| `--text-muted` | `#475569` |
| `--text-faint` | `#5B6B80` |
| `--accent` | `#0F172A` |
| `--accent-text` | `#FFFFFF` |
| `--focus` | `#0F172A` |

### Latar halaman

Kaca butuh sesuatu di belakangnya untuk diburamkan. Jika latar polos, efeknya tidak kelihatan.

- **Wajib (MVP):** latar dasar `--bg-base` ditambah tiga gradien radial besar (`--blob-1`, `--blob-2`, `--blob-3`) pada posisi berbeda, dengan `background-attachment: fixed`. Hasilnya cahaya abu-abu lembut yang monochrome.
- **Opsional:** ambient cover. Setelah user memilih artis, pakai cover album pertama sebagai latar buram di belakang halaman. Detail di bagian 10.

### Aturan kontras

- Teks utama dan teks sekunder harus tetap minimal 4.5:1 terhadap latar efektifnya (latar halaman ditambah panel kaca).
- `--text-faint` hanya untuk placeholder dan elemen nonaktif, bukan teks penting.
- Pesan error tetap monochrome. Bedakan dengan ikon sederhana dan teks yang jelas, bukan warna merah.

## 3. Tipografi

Satu keluarga font saja: **Inter**, dengan cadangan font sistem.

```css
font-family: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
```

Muat Inter dari Google Fonts dengan bobot 400, 500, dan 600 saja.

| Peran | Ukuran | Bobot | Tinggi baris | Catatan |
|-------|--------|-------|--------------|---------|
| Judul halaman | 32px (24px di ponsel) | 600 | 1.2 | Letter-spacing -0.02em |
| Judul bagian (nama artis) | 24px (20px di ponsel) | 600 | 1.25 | Letter-spacing -0.01em |
| Judul album | 15px | 500 | 1.35 | Maksimal 2 baris, lalu dipotong dengan elipsis |
| Teks isi | 16px | 400 | 1.5 | |
| Teks sekunder | 13px | 400 | 1.4 | Warna `--text-muted` |
| Label kecil (tipe album) | 11px | 500 | 1.2 | Huruf kapital, letter-spacing 0.08em |

Teks di atas kaca tidak diberi text-shadow. Kalau teks kurang terbaca, naikkan opasitas `--glass-bg`, bukan menambah efek pada teks.

## 4. Jarak dan Layout

Pakai skala kelipatan 4px: `4, 8, 12, 16, 24, 32, 48, 64, 96`.

- Lebar konten maksimum: **1120px**, rata tengah.
- Padding samping halaman: 16px di ponsel, 48px di desktop.
- Jarak antar kartu di grid: 24px (32px di desktop).
- Jarak antar bagian utama (header, pencarian, hasil): 32px sampai 48px.
- Radius sudut: **12px** untuk input, tombol, dan cover album; **16px** untuk panel kaca; **999px** untuk foto artis bulat. Sudut membulat membantu tampilan kaca terasa lembut.

### Breakpoint grid album

| Lebar layar | Jumlah kolom |
|-------------|--------------|
| di bawah 480px | 2 |
| 480px sampai 767px | 3 |
| 768px sampai 1023px | 4 |
| 1024px ke atas | 5 |

Pakai CSS Grid: `grid-template-columns: repeat(auto-fill, minmax(160px, 1fr))` sudah cukup untuk perilaku ini.

## 5. Efek Kaca

Semua panel kaca memakai satu kelas `.glass` yang sama agar konsisten.

| Properti | Nilai |
|----------|-------|
| Latar | `var(--glass-bg)` |
| Blur | `blur(20px) saturate(120%)` (panel besar boleh `blur(32px)`) |
| Border | `1px solid var(--glass-border)` |
| Sorot tepi atas | `inset 0 1px 0 var(--glass-highlight)` |
| Bayangan | `0 8px 32px rgba(0,0,0,0.35)` di tema gelap, `0 8px 32px rgba(0,0,0,0.10)` di tema terang |
| Radius | 16px |

Aturan pemakaian:

- Jangan menumpuk kaca di atas kaca. Panel di dalam panel kaca memakai `--glass-bg-hover` atau garis pemisah, tanpa blur tambahan.
- Jangan menganimasikan `backdrop-filter`. Animasikan opasitas atau transform saja.
- Gunakan awalan `-webkit-backdrop-filter` untuk Safari.

## 6. Komponen

### 6.1 Header

- Panel kaca melayang: margin 12px dari tepi layar, tinggi 56px, radius 16px, `position: sticky; top: 12px`.
- Kiri: nama aplikasi "Album Finder" sebagai teks biasa (500, 15px). Tanpa logo.
- Kanan: tombol login atau status login.

### 6.2 Tombol

**Utama** (login, cari)
- Latar solid `--accent`, teks `--accent-text`, tinggi 44px, padding horizontal 24px, radius 12px. Tombol utama sengaja tidak transparan agar kontras dan jelas sebagai aksi utama.
- Hover: opasitas 0.88 dan naik 1px (`translateY(-1px)`). Aktif: opasitas 0.75.
- Nonaktif: latar `--glass-bg`, teks `--text-faint`, kursor `not-allowed`.

**Sekunder** (coba lagi, logout)
- Latar `--glass-bg`, border 1px `--glass-border`, teks `--text`, radius 12px.
- Hover: latar `--glass-bg-strong`.

Fokus keyboard: outline 2px `--focus` dengan offset 2px pada semua elemen interaktif. Jangan dihapus.

### 6.3 Panel pencarian

- Satu panel kaca berisi input dan tombol cari dalam satu baris (bertumpuk di ponsel).
- Input: tinggi 52px, latar transparan, tanpa border sendiri, padding 0 16px. Placeholder "Cari artis, contoh: Coldplay" berwarna `--text-faint`.
- Fokus: seluruh panel mendapat latar `--glass-bg-strong` dan border menjadi lebih terang (tingkatkan alpha border ke 0.3 di tema gelap).

### 6.4 Daftar pilihan artis

Muncul setelah pencarian jika ada lebih dari satu hasil.

- Satu panel kaca berisi daftar vertikal. Setiap baris: foto artis bulat 48px, nama (500), genre (teks sekunder).
- Foto artis diberi `grayscale(100%)` agar selaras dengan tema, dan kembali berwarna saat hover.
- Pemisah antar baris: garis 1px `--glass-border`.
- Hover baris: latar `--glass-bg-hover`. Seluruh baris bisa diklik. Tidak ada blur tambahan pada baris.

### 6.5 Kartu album

Kartu album **tidak memakai kaca**. Cover dan teks langsung di atas latar halaman.

Struktur dari atas ke bawah:

1. Cover persegi (rasio 1:1), radius 12px, `object-fit: cover`, bayangan `0 4px 16px rgba(0,0,0,0.25)`.
2. Jarak 12px.
3. Judul album (15px, 500, maksimal 2 baris).
4. Jarak 4px.
5. Baris info: `{tahun} · {jumlah} lagu` (13px, `--text-muted`).

Perilaku:

- Hover: cover naik 4px dan membesar sedikit (`transform: translateY(-4px) scale(1.02)`), bayangan sedikit menguat, judul diberi garis bawah tipis. Transisi 200ms.
- Seluruh kartu adalah satu tautan ke halaman album di Spotify (`target="_blank"` dengan `rel="noopener noreferrer"`).
- Label tipe (ALBUM, SINGLE, COMPILATION) hanya ditampilkan jika fitur filter tipe dipakai. Untuk MVP boleh disembunyikan.

### 6.6 Judul hasil

Di atas grid album: nama artis (judul bagian) dan di bawahnya teks sekunder "{n} album dan single". Tanpa panel kaca, cukup teks dengan jarak 24px sebelum grid dimulai.

## 7. Status Tampilan

### Loading

- Gunakan skeleton, bukan spinner. Blok dengan latar `--glass-bg`, radius sama dengan elemen aslinya, animasi berkedip pelan (opasitas 1 ke 0.5 ke 1, durasi 1.4 detik). Skeleton tidak memakai blur.
- Untuk grid album, tampilkan 10 skeleton dengan bentuk seperti kartu asli (kotak cover plus dua garis teks).

### Kosong (artis tidak ditemukan)

- Panel kaca di tengah halaman: "Artis tidak ditemukan" (20px, 500), di bawahnya "Coba periksa ejaan atau gunakan nama lain" (`--text-muted`). Tanpa ilustrasi.

### Belum login

- Panel kaca besar di tengah halaman (maksimal lebar 480px): judul "Temukan semua album artis favoritmu", satu kalimat penjelasan, lalu satu tombol utama "Login dengan Spotify".
- Form pencarian disembunyikan atau dinonaktifkan sampai user login.

### Error

- Panel kaca dengan padding 16px, berisi ikon sederhana, pesan singkat, dan tombol sekunder "Coba lagi" bila relevan.
- Pesan harus menjelaskan apa yang terjadi dan apa yang bisa dilakukan, sesuai tabel error di `prd.md`.

## 8. Ikon dan Gambar

- Ikon hanya jika perlu (error, logout, cari). Gaya garis tipis (stroke 1.5px), warna mengikuti `currentColor`. SVG inline sederhana, tanpa library ikon.
- Cover album ditampilkan apa adanya (berwarna). Ini satu-satunya pengecualian dari aturan monochrome.
- Cadangan jika album tidak punya cover: kotak `--glass-bg` dengan border `--glass-border`.
- Semua gambar wajib punya atribut `alt` (contoh: "Cover album {judul}") dan `loading="lazy"`.

## 9. Performa

`backdrop-filter` mahal untuk dirender, terutama di ponsel kelas menengah ke bawah. Karena itu:

- Batasi jumlah elemen berkaca yang tampil bersamaan, idealnya **maksimal 5**: header, panel pencarian, daftar artis (atau panel status), dan satu panel pesan.
- Kartu album tidak boleh memakai `backdrop-filter`. Grid bisa berisi puluhan kartu dan efek blur pada tiap kartu akan membuat scroll patah-patah.
- Jangan memakai blur di atas 32px.
- Jangan menaruh `will-change` di semua elemen. Pakai hanya pada elemen yang benar-benar dianimasikan.
- Uji di perangkat sungguhan (bukan hanya laptop) sebelum menyatakan tampilan selesai.

## 10. Ambient Cover (Opsional)

Setelah MVP berjalan, latar halaman bisa mengambil nuansa dari cover album artis yang dipilih.

- Pakai gambar cover **ukuran terkecil** dari array `images` (64px), lalu perbesar dengan CSS dan beri `filter: blur(60px)`. Cara ini jauh lebih ringan daripada memburamkan gambar besar.
- Letakkan di lapisan `position: fixed; inset: 0; z-index: -2`, opasitas sekitar 0.35.
- Tambahkan lapisan scrim di atasnya (`z-index: -1`) berwarna `--bg-base` dengan opasitas 0.55 sampai 0.7, supaya kontras teks tetap terjaga apa pun warna covernya.
- Transisi saat berganti artis: fade 400ms.
- Jika gambar gagal dimuat, kembali ke latar gradien monochrome.

## 11. Gerak

- Durasi transisi: 150ms sampai 200ms, easing `ease-out`.
- Hanya untuk hover, fokus, dan kemunculan hasil (fade-in 200ms).
- Hormati preferensi user: di dalam `@media (prefers-reduced-motion: reduce)`, matikan semua animasi dan transisi.

## 12. Aksesibilitas

- Struktur HTML semantik: `header`, `main`, `section`, `form`, `ul` untuk daftar.
- Input pencarian punya `label` (boleh disembunyikan secara visual).
- Hasil pencarian dan pesan error diumumkan ke pembaca layar lewat `aria-live="polite"`.
- Semua elemen interaktif bisa dijangkau dan dipakai dengan keyboard, dengan urutan tab yang masuk akal.
- Area sentuh minimal 44x44px.
- Sediakan cadangan tanpa blur:
  - Jika browser tidak mendukung `backdrop-filter`, panel memakai latar solid `--glass-fallback`.
  - Jika user mengaktifkan `prefers-reduced-transparency: reduce`, matikan blur dan pakai `--glass-fallback`.
  - Jika user mengaktifkan `prefers-contrast: more`, pakai `--glass-fallback` dan naikkan border menjadi solid.

## 13. Variabel CSS Awal

Titik awal untuk `css/style.css`:

```css
:root {
  /* Tema gelap (default) */
  --bg-base: #0b0f14;
  --blob-1: rgba(148, 163, 184, 0.16);
  --blob-2: rgba(100, 116, 139, 0.14);
  --blob-3: rgba(203, 213, 225, 0.08);

  --glass-bg: rgba(241, 245, 249, 0.07);
  --glass-bg-hover: rgba(241, 245, 249, 0.11);
  --glass-bg-strong: rgba(241, 245, 249, 0.15);
  --glass-border: rgba(241, 245, 249, 0.14);
  --glass-highlight: rgba(241, 245, 249, 0.22);
  --glass-fallback: #161b22;
  --glass-shadow: 0 8px 32px rgba(0, 0, 0, 0.35);

  --text: #f1f5f9;
  --text-muted: rgba(241, 245, 249, 0.68);
  --text-faint: rgba(241, 245, 249, 0.45);
  --accent: #f1f5f9;
  --accent-text: #0b0f14;
  --focus: #ffffff;

  --blur: 20px;
  --blur-strong: 32px;

  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-full: 999px;

  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-6: 24px;
  --space-8: 32px;
  --space-12: 48px;
  --space-16: 64px;

  --font: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  --max-width: 1120px;
  --transition: 180ms ease-out;
}

@media (prefers-color-scheme: light) {
  :root {
    --bg-base: #e8ecf1;
    --blob-1: rgba(255, 255, 255, 0.9);
    --blob-2: rgba(148, 163, 184, 0.35);
    --blob-3: rgba(100, 116, 139, 0.2);

    --glass-bg: rgba(255, 255, 255, 0.55);
    --glass-bg-hover: rgba(255, 255, 255, 0.72);
    --glass-bg-strong: rgba(255, 255, 255, 0.85);
    --glass-border: rgba(255, 255, 255, 0.7);
    --glass-highlight: rgba(255, 255, 255, 0.9);
    --glass-fallback: #f1f4f8;
    --glass-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);

    --text: #0f172a;
    --text-muted: #475569;
    --text-faint: #5b6b80;
    --accent: #0f172a;
    --accent-text: #ffffff;
    --focus: #0f172a;
  }
}

body {
  background-color: var(--bg-base);
  background-image:
    radial-gradient(60% 50% at 15% 10%, var(--blob-1), transparent 70%),
    radial-gradient(50% 50% at 85% 30%, var(--blob-2), transparent 70%),
    radial-gradient(60% 60% at 50% 100%, var(--blob-3), transparent 70%);
  background-attachment: fixed;
  color: var(--text);
  font-family: var(--font);
}

.glass {
  background: var(--glass-bg);
  -webkit-backdrop-filter: blur(var(--blur)) saturate(120%);
  backdrop-filter: blur(var(--blur)) saturate(120%);
  border: 1px solid var(--glass-border);
  box-shadow: var(--glass-shadow), inset 0 1px 0 var(--glass-highlight);
  border-radius: var(--radius-lg);
}

/* Cadangan jika blur tidak didukung */
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .glass { background: var(--glass-fallback); }
}

/* Preferensi user: kurangi transparansi atau naikkan kontras */
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {
  .glass {
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
    background: var(--glass-fallback);
  }
}

@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; transition: none !important; }
}
```

## 14. Hal yang Dihindari

- Warna aksen apa pun (biru, hijau Spotify, dan sebagainya).
- Kaca bertumpuk, atau `backdrop-filter` pada kartu album dan baris-baris yang jumlahnya banyak.
- Teks langsung di atas gambar yang ramai tanpa scrim atau panel kaca.
- Border tebal atau terlalu terang, gradasi warna-warni, dan bayangan berwarna.
- Lebih dari satu keluarga font.
- Dekorasi yang tidak punya fungsi (garis hias, pola latar, ilustrasi).
- Menyalin logo atau warna merek Spotify. Cukup tampilkan teks "Spotify" bila perlu menyebutnya.
- Animasi panjang atau yang menghalangi user membaca.
