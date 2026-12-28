// Galeri sertifikat memakai Swiper dengan arah vertikal.
// - Gulir mouse wheel, geser (swipe), atau tombol panah atas/bawah untuk berpindah slide.
// - Hanya gambar sertifikat yang ditampilkan; navigasi di bawah gambar berupa angka romawi
//   (I, II, III, ...) yang menyala mengikuti gambar aktif dan bisa diklik.
// - loop aktif bila ada 2 sertifikat atau lebih: setelah sertifikat terakhir, tampilan kembali ke awal.
// Tanpa JavaScript / Swiper, semua sertifikat tetap tampil bertumpuk sebagai daftar biasa.
(function () {
    var gallery = document.getElementById('sertifGallery');
    var swiperEl = document.getElementById('sertifSwiper');
    if (!gallery || !swiperEl) return;

    var wrapper = swiperEl.querySelector('.swiper-wrapper');
    var slides = wrapper ? Array.prototype.slice.call(wrapper.querySelectorAll('.swiper-slide')) : [];
    var controlsEl = document.getElementById('sertifControls');
    var numeralsEl = document.getElementById('sertifNumerals');
    var emptyEl = document.getElementById('sertifEmpty');

    // Ubah angka biasa jadi angka romawi, mis. 1 -> I, 4 -> IV, 6 -> VI.
    function toRoman(num) {
        var map = [
            [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'],
            [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
            [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']
        ];
        var out = '';
        for (var i = 0; i < map.length; i++) {
            while (num >= map[i][0]) {
                out += map[i][1];
                num -= map[i][0];
            }
        }
        return out;
    }

    // Tidak ada sertifikat: sembunyikan galeri, tampilkan pesan kosong.
    if (!slides.length) {
        swiperEl.hidden = true;
        if (emptyEl) emptyEl.hidden = false;
        return;
    }

    if (!window.Swiper) return; // Swiper gagal dimuat: biarkan tampil sebagai daftar biasa

    var loop = slides.length > 1; // mode loop butuh minimal 2 slide
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Kelas ini mengaktifkan tampilan slider (tinggi tetap); sebelum ini semua slide tampil bertumpuk.
    gallery.classList.add('is-live');

    try {
        new Swiper(swiperEl, {
            slidesPerView: 1,
            spaceBetween: 20,
            direction: 'vertical',
            loop: loop,
            speed: reduceMotion ? 0 : 650,
            grabCursor: true,
            mousewheel: loop ? {
                forceToAxis: true,
                eventsTarget: '#sertifGallery',
                thresholdDelta: 12,
                thresholdTime: 350
            } : false,
            navigation: loop ? {
                prevEl: document.getElementById('sertifPrev'),
                nextEl: document.getElementById('sertifNext')
            } : false,
            pagination: loop ? {
                el: numeralsEl,
                clickable: true,
                bulletClass: 'sertif-num',
                bulletActiveClass: 'is-active',
                renderBullet: function (index, className) {
                    return '<button type="button" class="' + className + '" aria-label="Ke sertifikat ' + (index + 1) + '">' + toRoman(index + 1) + '</button>';
                }
            } : false,
            a11y: {
                enabled: true,
                prevSlideMessage: 'Sertifikat sebelumnya',
                nextSlideMessage: 'Sertifikat berikutnya',
                firstSlideMessage: 'Ini sertifikat pertama',
                lastSlideMessage: 'Ini sertifikat terakhir',
                paginationBulletMessage: 'Ke sertifikat {{index}}'
            }
        });
    } catch (err) {
        gallery.classList.remove('is-live'); // kembali ke tampilan daftar
        return;
    }

    if (loop && controlsEl) controlsEl.hidden = false;
})();
