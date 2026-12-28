(function () {
    const dialog = document.getElementById('project-dialog');
    if (!dialog) return;

    const nameEl = dialog.querySelector('.dlg-name');
    const descEl = dialog.querySelector('.dlg-desc');
    const stackEl = dialog.querySelector('.dlg-stack');
    const linkEl = dialog.querySelector('.dlg-link');

    document.querySelectorAll('.project-card').forEach(function (card) {
        card.addEventListener('click', function () {
            const d = card.dataset;

            nameEl.textContent = d.name || 'Tanpa nama';
            descEl.textContent = d.desc || 'Belum ada deskripsi.';

            stackEl.replaceChildren.apply(stackEl,
                (d.stack || '').split(',').map(function (tech) {
                    const li = document.createElement('li');
                    li.textContent = tech.trim();
                    return li;
                })
            );

            if (d.link) {
                linkEl.href = d.link;
                linkEl.hidden = false;
            } else {
                linkEl.hidden = true;
            }

            dialog.showModal();
        });
    });

    dialog.querySelector('.dlg-close')
        .addEventListener('click', function () { dialog.close(); });

    dialog.addEventListener('click', function (e) {
        if (e.target === dialog) dialog.close();   // klik area gelap = tutup
    });
})();