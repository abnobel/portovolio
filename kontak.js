// Form kontak di footer: kirim pesan ke email lewat Formspree tanpa pindah halaman.
// - Ganti xxxxxxxx pada atribut action form di HTML dengan ID form Formspree milikmu,
//   contoh: action="https://formspree.io/f/abcdwxyz".
// - Kalau JavaScript mati, form tetap terkirim biasa (POST) ke Formspree.
(function () {
    var forms = document.querySelectorAll('[data-contact-form]');
    if (!forms.length) return;

    var ID_PLACEHOLDER = '/f/xxxxxxxx';

    Array.prototype.forEach.call(forms, function (form) {
        var statusEl = form.querySelector('[data-contact-status]');
        var button = form.querySelector('.contact-submit');
        var buttonLabel = button ? button.textContent : '';

        function setStatus(message, type) {
            if (!statusEl) return;
            statusEl.textContent = message;
            statusEl.classList.remove('is-ok', 'is-error');
            if (type) statusEl.classList.add('is-' + type);
        }

        function setSending(sending) {
            if (button) {
                button.disabled = sending;
                button.textContent = sending ? 'Mengirim...' : buttonLabel;
            }
            form.setAttribute('aria-busy', sending ? 'true' : 'false');
        }

        form.addEventListener('submit', function (e) {
            e.preventDefault(); // kirim lewat fetch supaya tetap di halaman

            var action = form.getAttribute('action') || '';

            // ID Formspree belum diganti: beri tahu, jangan kirim ke alamat yang salah.
            if (action.indexOf(ID_PLACEHOLDER) !== -1) {
                setStatus('Form belum terhubung: ganti xxxxxxxx di action form dengan ID Formspree kamu.', 'error');
                return;
            }

            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }

            setSending(true);
            setStatus('Mengirim pesan...', '');

            fetch(action, {
                method: 'POST',
                body: new FormData(form),
                headers: { 'Accept': 'application/json' }
            }).then(function (res) {
                return res.json().catch(function () { return {}; }).then(function (data) {
                    return { ok: res.ok, data: data };
                });
            }).then(function (result) {
                if (result.ok) {
                    form.reset();
                    setStatus('Pesan terkirim. Terima kasih sudah menghubungi!', 'ok');
                    return;
                }
                var detail = '';
                if (result.data && Array.isArray(result.data.errors)) {
                    detail = result.data.errors
                        .map(function (err) { return err.message || err.field; })
                        .filter(Boolean)
                        .join(', ');
                }
                setStatus('Pesan gagal terkirim.' + (detail ? ' ' + detail : ' Coba lagi beberapa saat lagi.'), 'error');
            }).catch(function () {
                setStatus('Pesan gagal terkirim. Periksa koneksi internet lalu coba lagi.', 'error');
            }).then(function () {
                setSending(false);
            });
        });
    });
})();
