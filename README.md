# portovolio

Portofolio statis (HTML, CSS, JavaScript) dengan animasi **GSAP + ScrollTrigger**.

GSAP 3.13.0 dan ScrollTrigger disimpan di folder `vendor/` (tidak bergantung pada CDN),
dimuat di akhir setiap halaman sebelum `animasi.js`.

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

Cara menghubungkan ke email:

1. Daftar/masuk di [formspree.io](https://formspree.io), buat form baru, lalu salin endpoint-nya
   (bentuknya `https://formspree.io/f/abcdwxyz`).
2. Ganti `https://formspree.io/f/xxxxxxxx` pada atribut `action` form di ketiga file HTML
   dengan endpoint tersebut. Selama masih `xxxxxxxx`, form menampilkan pesan pengingat dan
   tidak mengirim apa pun.
3. Kirim satu pesan percobaan dari website, lalu klik tautan verifikasi yang dikirim Formspree
   ke email kamu (hanya sekali untuk form baru).
4. Opsional: atur subjek email lewat input tersembunyi `_subject` (sudah terisi
   "Pesan baru dari portofolio Abel") dan biarkan `_gotcha` sebagai honeypot anti-spam.

Tanpa JavaScript, form tetap terkirim biasa (POST) ke Formspree.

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
