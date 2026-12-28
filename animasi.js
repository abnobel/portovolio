// Animasi halaman dengan GSAP + ScrollTrigger.
// 1. Judul bertanda [data-words] muncul kata per kata dari balik topeng.
// 2. Elemen bertanda [data-reveal] muncul saat masuk layar.
//    Bila berada di dalam [data-reveal-group], kemunculannya bergilir (stagger).
// Tanpa GSAP atau saat "kurangi gerakan" aktif, semua teks tetap tampil normal.
(function () {
    var gsap = window.gsap;
    var ScrollTrigger = window.ScrollTrigger;
    if (!gsap || !ScrollTrigger) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

    // Pecah teks jadi kata: .word-mask (topeng) > .word-inner (yang digeser GSAP).
    // Tata letak tidak berubah karena tiap kata sudah punya tempatnya sejak awal.
    function splitWords(el) {
        var text = el.textContent.replace(/\s+/g, ' ').trim();
        if (!text) return [];

        var words = text.split(' ');
        var inners = [];
        el.textContent = '';

        var sr = document.createElement('span'); // teks utuh untuk pembaca layar
        sr.className = 'sr-only';
        sr.textContent = text;
        el.appendChild(sr);
        el.classList.add('is-split');

        words.forEach(function (word, i) {
            var mask = document.createElement('span');
            mask.className = 'word-mask';
            mask.setAttribute('aria-hidden', 'true');

            var inner = document.createElement('span');
            inner.className = 'word-inner';
            inner.textContent = word;
            mask.appendChild(inner);

            el.appendChild(mask);
            if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
            inners.push(inner);
        });

        return inners;
    }

    // --- Judul: muncul kata per kata ---
    Array.prototype.forEach.call(document.querySelectorAll('[data-words]'), function (heading) {
        var words = splitWords(heading);
        if (!words.length) return;

        var delay = parseFloat(heading.getAttribute('data-words-delay')) || 0;

        gsap.from(words, {
            yPercent: 120,
            opacity: 0,
            duration: 0.9,
            ease: 'power4.out',
            stagger: 0.09,
            delay: delay,
            scrollTrigger: {
                trigger: heading,
                start: 'top 88%',
                once: true
            }
        });
    });

    // --- Elemen: muncul saat discroll ---
    var singles = [];
    var groups = [];

    Array.prototype.forEach.call(document.querySelectorAll('[data-reveal]'), function (el) {
        var groupEl = el.closest('[data-reveal-group]');
        if (!groupEl || groupEl === el) { singles.push(el); return; }

        var group = groups.filter(function (g) { return g.el === groupEl; })[0];
        if (!group) {
            group = { el: groupEl, items: [] };
            groups.push(group);
        }
        group.items.push(el);
    });

    function revealVars(extra) {
        return Object.assign({
            opacity: 0,
            y: 24,
            duration: 0.8,
            ease: 'power3.out',
            clearProps: 'transform'
        }, extra);
    }

    singles.forEach(function (el) {
        var delay = parseFloat(el.getAttribute('data-reveal-delay')) || 0;
        gsap.from(el, revealVars({
            delay: delay,
            scrollTrigger: { trigger: el, start: 'top 88%', once: true }
        }));
    });

    groups.forEach(function (group) {
        var stagger = parseFloat(group.el.getAttribute('data-reveal-group'));
        gsap.from(group.items, revealVars({
            stagger: isNaN(stagger) ? 0.1 : stagger,
            scrollTrigger: { trigger: group.el, start: 'top 85%', once: true }
        }));
    });

    // Hitung ulang titik pemicu setelah font selesai dimuat (lebar/tinggi teks bisa berubah)
    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
    }
})();
