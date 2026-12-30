// Penghubung "pohon" untuk catatan pendidikan di bagian Tentang:
// satu lengkungan halus (kurva S) di tiap sambungan, tanpa banyak sudut, menyambung
// dari samping ke samping dari bawah ke atas (SD -> SMP -> SMK). Digambar sebagai SVG
// di belakang item supaya posisinya selalu ikut ukuran layar.
(function () {
    var tree = document.querySelector('.edu-tree');
    if (!tree) return;

    var svg = tree.querySelector('.edu-branches');
    var list = tree.querySelector('.edu-list');
    var items = list ? Array.prototype.slice.call(list.querySelectorAll('.edu-item')) : [];
    if (!svg || items.length < 2) return;

    var NS = 'http://www.w3.org/2000/svg';

    function make(name, attrs) {
        var el = document.createElementNS(NS, name);
        for (var key in attrs) el.setAttribute(key, attrs[key]);
        return el;
    }

    // Posisi tiap item relatif terhadap .edu-tree (offset* tidak terpengaruh animasi GSAP)
    function kotak(el) {
        var x = el.offsetLeft + list.offsetLeft;
        var y = el.offsetTop + list.offsetTop;
        var w = el.offsetWidth;
        var h = el.offsetHeight;
        return { x: x, y: y, w: w, h: h, cx: x + w / 2 };
    }

    function draw() {
        var width = tree.clientWidth;
        var height = tree.clientHeight;
        if (!width || !height) return;

        svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
        while (svg.firstChild) svg.removeChild(svg.firstChild);

        // Urutan pohon: mulai dari item paling bawah (SD), naik ke atas (SMP, lalu SMK)
        for (var i = items.length - 1; i > 0; i--) {
            var bawah = kotak(items[i]);
            var atas = kotak(items[i - 1]);

            // Jangkar di sisi samping yang saling berhadapan (kiri-kanan), di tengah tinggi item
            var kiriKeKanan = bawah.cx < atas.cx;
            var sx = kiriKeKanan ? bawah.x + bawah.w : bawah.x;
            var ex = kiriKeKanan ? atas.x : atas.x + atas.w;
            var sy = bawah.y + bawah.h / 2;
            var ey = atas.y + atas.h / 2;
            var midX = (sx + ex) / 2;

            // Satu lengkungan S yang mulus: keluar dari samping item bawah,
            // memutar pelan di tengah, lalu masuk ke samping item atas
            var d = 'M ' + sx + ' ' + sy +
                    ' C ' + midX + ' ' + sy + ', ' + midX + ' ' + ey + ', ' + ex + ' ' + ey;

            svg.appendChild(make('path', {
                d: d,
                fill: 'none',
                stroke: 'rgba(228, 228, 231, .5)',
                'stroke-width': '1.5',
                'stroke-linecap': 'round'
            }));

            // Titik temu kecil seperti buku tangkai pohon di tiap ujung
            svg.appendChild(make('circle', { cx: sx, cy: sy, r: '3', fill: '#e4e4e7' }));
            svg.appendChild(make('circle', { cx: ex, cy: ey, r: '3', fill: '#e4e4e7' }));
        }
    }

    var raf = 0;
    function jadwalkan() {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(draw);
    }

    draw();
    window.addEventListener('resize', jadwalkan);
    window.addEventListener('load', jadwalkan);
    if (window.ResizeObserver) new ResizeObserver(jadwalkan).observe(tree);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(jadwalkan);
})();
