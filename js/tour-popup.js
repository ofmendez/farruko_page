(() => {
    const popup = document.getElementById('tour-popup');
    if (!popup || typeof popup.showModal !== 'function') return;
    const key = 'farruko-tour-popup-dismissed';
    const today = () => {
        const d = new Date();
        return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
    };
    const dismissed = () => {
        try { return localStorage.getItem(key) === today(); }
        catch { return false; }
    };
    const remember = () => {
        try { localStorage.setItem(key, today()); } catch { }
    };
    const close = () => { remember(); popup.close(); };
    popup.querySelector('.tour-popup-close').addEventListener('click', close);
    popup.querySelector('.tour-popup-cta').addEventListener('click', close);
    popup.addEventListener('cancel', e => { e.preventDefault(); close(); });
    popup.addEventListener('click', e => { if (e.target === popup) close(); });
    if (dismissed()) return;
    const show = () => setTimeout(() => {
        if (!dismissed() && !popup.open) popup.showModal();
    }, 1000);
    const root = document.documentElement;
    if (!root.classList.contains('tour-loading')) show();
    else {
        const observer = new MutationObserver(() => {
            if (!root.classList.contains('tour-loading')) { observer.disconnect(); show(); }
        });
        observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    }
})();
