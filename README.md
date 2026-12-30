# portovolio

Portofolio statis (HTML, CSS, JavaScript) dengan animasi **GSAP + ScrollTrigger**.

GSAP 3.13.0 dan ScrollTrigger disimpan di folder `vendor/` (tidak bergantung pada CDN),
dimuat di akhir setiap halaman sebelum `animasi.js`.

## Beranda (hero)

- Hero di `index.html` memenuhi satu layar penuh (`min-height: 100svh`), jadi bagian **Tentang**
  baru terlihat setelah halaman digulir.
- Di bawah teks sapaan ada dua tombol: **Lihat Proyek** (`project.html`) dan **Hubungi Saya**
  (`#kontak`, menuju form kontak di footer), lalu ikon kecil GitHub dan LinkedIn.
- Di dasar hero ada petunjuk gulir **gulir** (tautan ke `#about`) dengan panah yang bergerak
  pelan; animasinya berhenti otomatis bila `prefers-reduced-motion` aktif.

## Galeri sertifikat (Swiper)

Halaman `sertif.html` memakai **Swiper 14.5.0** (`vendor/swiper-bundle.min.js` dan
`vendor/swiper-bundle.min.css`) dengan konfigurasi di `sertif.js`:

- Arah **vertikal**: gulir mouse wheel, geser (swipe), atau tombol panah untuk berpindah gambar.
- **Loop**: setelah sertifikat terakhir, tampilan kembali ke sertifikat pertama (aktif otomatis
  bila ada 2 sertifikat atau lebih; dengan 1 sertifikat kontrol disembunyikan).
- Navigasi di bawah gambar berupa **angka romawi** (I, II, III, ...) yang menyala dan bergaris
  bawah mengikuti gambar aktif, serta bisa diklik untuk melompat ke sertifikat tertentu.
- Hanya gambar sertifikat yang ditampilkan (tanpa nama, penjelasan, atau bingkai).
- Menambah sertifikat: salin satu blok `<article class="swiper-slide sertif-slide">` di
  `sertif.html`, lalu ganti `src` dan `alt` gambarnya. Jumlah angka romawi dihitung otomatis.
- Tanpa JavaScript, semua sertifikat tetap tampil bertumpuk sebagai daftar biasa. Bila tidak ada
  sertifikat sama sekali, muncul pesan "Belum ada sertifikat yang ditampilkan."

## Form kontak footer (Formspree)

Footer di `index.html`, `project.html`, dan `sertif.html` berisi form kontak dengan input
**Nama**, **Email**, dan **Pertanyaan**. Pengiriman memakai [Formspree](https://formspree.io)
dan diproses oleh `kontak.js` (kirim lewat `fetch`, tetap di halaman, lalu menampilkan status
"terkirim" atau "gagal").

Semua halaman memakai endpoint Formspree yang sama, yaitu
`https://formspree.io/f/myejonda`, dengan nama field **Nama Lengkap**, **Email**, dan
**Pertanyaan**. Kalau nanti mau mengganti tujuan email:

1. Daftar/masuk di [formspree.io](https://formspree.io), buat form baru, lalu salin endpoint-nya
   (bentuknya `https://formspree.io/f/abcdwxyz`).
2. Ganti ID `myejonda` pada atribut `action` form di ketiga file HTML dengan ID form baru.
   Bila suatu saat ID-nya dikembalikan ke `xxxxxxxx`, `kontak.js` menampilkan pesan pengingat
   dan tidak mengirim apa pun.
3. Kirim satu pesan percobaan dari website, lalu klik tautan verifikasi yang dikirim Formspree
   ke email kamu (hanya sekali untuk form baru).
4. Opsional: atur subjek email lewat input tersembunyi `_subject` (sudah terisi
   "Pesan baru dari portofolio Abel") dan biarkan `_gotcha` sebagai honeypot anti-spam.

Tanpa JavaScript, form tetap terkirim biasa (POST) ke Formspree.

## Catatan pendidikan (zig-zag di bagian Tentang)

Di `index.html`, bagian `#about` menampilkan riwayat pendidikan dengan layout zig-zag
kiri-kanan: **SMK Plus Pelita Nusantara → SMP PGRI 1 Depok → SD Negeri Pancoran Mas 2**.
Tiap jenjang adalah satu `<li class="edu-item">` di dalam `<ol class="edu-list">`; untuk
mengubah isinya cukup edit teks di dalam `<li>`. Latar tiap item transparan dan hanya memakai
`backdrop-filter: blur` (tanpa warna/gradasi tambahan). Gayanya ada di `style.css` pada bagian
"Catatan pendidikan". Garis penghubung seperti dahan pohon melengkung halus (satu lengkungan
di tiap sambungan, dari SD ke SMP lalu ke SMK) digambar oleh `pendidikan.js` sebagai SVG di
belakang item, otomatis menyesuaikan saat ukuran layar berubah.

## Cara pakai animasi

Cukup tambahkan atribut berikut di HTML:

| Atribut | Fungsi |
| --- | --- |
| `data-words` | Judul (`h1`, `h2`, `h3`) muncul **kata per kata** dari balik topeng saat masuk layar. Contoh: `<h2 data-words>Tentang</h2>` |
| `data-words-delay="0.15"` | Opsional. Jeda (detik) sebelum judul mulai muncul. |
| `data-reveal` | Elemen muncul (fade + naik) saat discroll. |
| `data-reveal-delay="0.35"` | Opsional. Jeda (detik) sebelum elemen muncul. |
| `data-reveal-group` | Dipasang di pembungkus; anak-anak ber-`data-reveal` muncul bergilir. Isinya mengatur jeda antar elemen, mis. `data-reveal-group="0.1"`. |

Contoh:

```html
<h2 data-words>Judul Muncul Perkata</h2>

<ul data-reveal-group="0.1">
    <li data-reveal>Kartu 1</li>
    <li data-reveal>Kartu 2</li>
    <li data-reveal>Kartu 3</li>
</ul>
```

Bila `prefers-reduced-motion: reduce` aktif atau GSAP gagal dimuat, `animasi.js` berhenti
lebih awal sehingga semua konten langsung tampil normal tanpa animasi.
