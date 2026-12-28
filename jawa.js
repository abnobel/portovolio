// Navbar kapsul: penanda aktif bergeser halus mengikuti menu.
(function () {
    var nav = document.querySelector('.pill-nav');
    if (!nav) return;
 
    var links = Array.prototype.slice.call(nav.querySelectorAll('a'));
    var bar = document.createElement('span');
    bar.className = 'pill-highlight';
    bar.setAttribute('aria-hidden', 'true');
    nav.insertBefore(bar, nav.firstChild);
 
    var current = null;
    var spyFn = null;
 
    function move(link, animate) {
        if (!animate) bar.style.transition = 'none';
        bar.style.width = link.offsetWidth + 'px';
        bar.style.transform = 'translateX(' + link.offsetLeft + 'px)';
        if (!animate) { void bar.offsetWidth; bar.style.transition = ''; }
    }
 
    function setActive(link, animate) {
        if (link === current) return;
        links.forEach(function (a) {
            if (a === link) a.setAttribute('aria-current', 'page');
            else a.removeAttribute('aria-current');
        });
        current = link;
        move(link, animate);
        try { sessionStorage.setItem('navLast', link.getAttribute('href')); } catch (e) {}
    }
 
    // Mulai dari menu halaman sebelumnya, lalu geser ke menu halaman ini
    var start = nav.querySelector('[aria-current]') || links[0];
    var last = null;
    try { last = sessionStorage.getItem('navLast'); } catch (e) {}
    var prev = links.filter(function (a) { return a.getAttribute('href') === last; })[0] || start;
 
    setActive(prev, false);
    nav.classList.add('is-ready');
    requestAnimationFrame(function () {
        requestAnimationFrame(function () {
            setActive(start, true);
            if (spyFn) spyFn();
        });
    });
 
    window.addEventListener('resize', function () { move(current, false); });
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () { move(current, false); });
    }
 
    // Di beranda: Home dan About adalah section, aktif sesuai posisi scroll
    var about = document.getElementById('about');
    var homeLink = nav.querySelector('a[href="index.html"]');
    var aboutLink = nav.querySelector('a[href="index.html#about"]');
 
    if (about && homeLink && aboutLink) {
        var ticking = false;
 
        spyFn = function () {
            ticking = false;
            var inAbout = about.getBoundingClientRect().top < window.innerHeight * 0.5;
            setActive(inAbout ? aboutLink : homeLink, true);
        };
 
        window.addEventListener('scroll', function () {
            if (!ticking) { ticking = true; requestAnimationFrame(spyFn); }
        }, { passive: true });
 
        nav.addEventListener('click', function (e) {
            var a = e.target.closest('a');
            if (a === homeLink) {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
            } else if (a === aboutLink) {
                e.preventDefault();
                about.scrollIntoView({ behavior: 'smooth' });
            }
        });
    }
})();
 
// Latar LED piksel di semua halaman. Kisi abu-abu digambar CSS (body::before);
// canvas hanya menggambar piksel berwarna yang berkedip pelan.
(function () {
    var canvas = document.createElement('canvas');
    canvas.className = 'bg-pixels';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(canvas, document.body.firstChild);
 
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
 
    var CELL = 6;
    var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var COLORS = [[34, 211, 238], [59, 130, 246], [168, 85, 247], [74, 222, 128], [250, 204, 21], [244, 114, 182]];
    var fills = COLORS.map(function (c) { return 'rgb(' + c.join(',') + ')'; });
    var sprites = COLORS.map(function (c) { // halo lembut dibuat sekali per warna
        var s = document.createElement('canvas');
        s.width = s.height = 48;
        var g = s.getContext('2d');
        var r = g.createRadialGradient(24, 24, 0, 24, 24, 24);
        r.addColorStop(0, 'rgba(' + c.join(',') + ',0.55)');
        r.addColorStop(0.4, 'rgba(' + c.join(',') + ',0.16)');
        r.addColorStop(1, 'rgba(' + c.join(',') + ',0)');
        g.fillStyle = r;
        g.fillRect(0, 0, 48, 48);
        return s;
    });
 
    var w = 0, h = 0, cols = 0, rows = 0, pixels = [];
 
    // Setiap piksel menyala perlahan, meredup, lalu pindah ke sel dan warna baru
    function spawn(p, now, initial) {
        p.col = (Math.random() * cols) | 0;
        p.row = (Math.random() * rows) | 0;
        p.ci = (Math.random() * COLORS.length) | 0;
        p.peak = 0.4 + Math.random() * 0.6;
        p.glow = 12 + Math.random() * 16; // halo beda-beda memberi kesan kedalaman
        p.dur = 5000 + Math.random() * 6000;
        p.start = initial ? now - Math.random() * p.dur : now + Math.random() * 3000;
    }
 
    function draw(now) {
        ctx.clearRect(0, 0, w, h);
        for (var i = 0; i < pixels.length; i++) {
            var p = pixels[i];
            var t = calm ? 0.5 : (now - p.start) / p.dur;
            if (t < 0) continue;
            if (t >= 1) { spawn(p, now, false); continue; }
            var s = Math.sin(Math.PI * t);
            var v = s * s * p.peak;
            if (v < 0.03) continue;
            var x = p.col * CELL + 2, y = p.row * CELL + 2;
            ctx.globalAlpha = v;
            ctx.drawImage(sprites[p.ci], x + 2 - p.glow, y + 2 - p.glow, p.glow * 2, p.glow * 2);
            ctx.globalAlpha = Math.min(1, 0.2 + v);
            ctx.fillStyle = fills[p.ci];
            ctx.fillRect(x, y, 4, 4);
        }
        ctx.globalAlpha = 1;
    }
 
    function resize() {
        var nw = window.innerWidth, nh = window.innerHeight;
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        var rebuild = Math.abs(nw - w) > 1 || Math.abs(nh - h) > 120; // bar alamat mobile tidak memicu susun ulang
        w = nw;
        h = nh;
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        cols = Math.ceil(w / CELL);
        rows = Math.ceil(h / CELL);
        if (rebuild || !pixels.length) {
            var n = Math.max(40, Math.min(420, Math.round(cols * rows * 0.0042)));
            var now = performance.now();
            pixels = [];
            for (var i = 0; i < n; i++) { var p = {}; spawn(p, now, true); pixels.push(p); }
        }
        draw(performance.now());
    }
 
    var last = 0;
    function frame(now) {
        requestAnimationFrame(frame);
        if (now - last < 33) return; // sekitar 30 fps cukup untuk kedipan pelan
        last = now;
        draw(now);
    }
 
    resize();
    window.addEventListener('resize', resize);
    if (!calm) requestAnimationFrame(frame); // gerak dikurangi: satu gambar diam saja
})();
 
// Teks terminal (hero beranda dan judul halaman). Tiap karakter punya animasinya sendiri: menyala saat muncul, lalu meredup jadi afterglow.
(function () {
    var term = document.querySelector('[data-term]');
    if (!term) return;
 
    var cursor = term.querySelector('.term-cursor');
    var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var queue = [];
 
    // Pecah teks jadi kata dan karakter. Tata letak sudah final sejak awal, jadi tidak ada yang bergeser.
    Array.prototype.forEach.call(term.querySelectorAll('.term-line'), function (line) {
        var text = line.textContent.replace(/\s+/g, ' ').trim();
        var words = text.split(' ');
        line.textContent = '';
 
        var sr = document.createElement('span'); // teks utuh untuk pembaca layar
        sr.className = 'sr-only';
        sr.textContent = text;
        line.appendChild(sr);
 
        words.forEach(function (word, i) {
            var box = document.createElement('span');
            box.className = 'word';
            box.setAttribute('aria-hidden', 'true');
            word.split('').forEach(function (c) {
                var ch = document.createElement('span');
                ch.className = 'ch';
                ch.textContent = c;
                ch.style.setProperty('--g', (0.8 + Math.random() * 0.2).toFixed(2)); // kuat glow tiap karakter sedikit beda
                box.appendChild(ch);
                queue.push({ el: ch, pause: 0 });
            });
            line.appendChild(box);
            if (i < words.length - 1) line.appendChild(document.createTextNode(' '));
        });
        queue[queue.length - 1].pause = 450; // jeda di akhir kalimat
    });
 
    if (calm || !queue.length) return; // CSS langsung menampilkan teks akhir
 
    var lastEl = null, atStart = true;
 
    function place(el, start) {
        var r = el.getBoundingClientRect(), b = term.getBoundingClientRect();
        cursor.style.height = r.height + 'px';
        cursor.style.transform = 'translate(' + ((start ? r.left : r.right) - b.left) + 'px,' + (r.top - b.top) + 'px)';
    }
 
    if ('ResizeObserver' in window) {
        new ResizeObserver(function () { if (lastEl) place(lastEl, atStart); }).observe(term);
    }
 
    function step(i) {
        if (i >= queue.length) { cursor.classList.add('done'); return; }
        var item = queue[i];
        item.el.classList.add('on');
        lastEl = item.el;
        atStart = false;
        place(item.el, false);
        setTimeout(function () { step(i + 1); }, 42 + Math.random() * 38 + item.pause);
    }
 
    function begin() {
        lastEl = queue[0].el;
        atStart = true;
        place(lastEl, true);
        cursor.classList.add('active');
        setTimeout(function () { step(0); }, 500);
    }
 
    var loaded = document.readyState === 'complete'
        ? Promise.resolve()
        : new Promise(function (r) { window.addEventListener('load', r, { once: true }); });
    Promise.all([loaded, document.fonts ? document.fonts.ready : null]).then(function () { setTimeout(begin, 300); });
})();
 