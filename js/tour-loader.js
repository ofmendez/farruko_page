(() => {
    const loader = document.getElementById('tour-loader');
    if (!loader) return;
    const started = performance.now();
    let closing = false;
    const close = () => {
        if (closing) return;
        closing = true;
        clearTimeout(fallback);
        setTimeout(() => {
            loader.classList.add('is-leaving');
            setTimeout(() => {
                document.documentElement.classList.remove('tour-loading');
                loader.remove();
            }, 700);
        }, Math.max(0, 900 - (performance.now() - started)));
    };
    const fallback = setTimeout(close, 8000);
    if (document.readyState === 'complete') close();
    else window.addEventListener('load', close, { once: true });
})();
