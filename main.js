(() => {
  const root = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rupiah = (n) => 'Rp' + String(n).replace(/\B(?=(\d{3})+$)/g, '.');
  const replayClass = (el, name) => { el.classList.remove(name); void el.offsetWidth; el.classList.add(name); };

  /* Theme. The head script has already set data-theme, so there is no flash. */
  const toggle = $('[data-theme-toggle]');
  if (toggle) {
    const system = matchMedia('(prefers-color-scheme: dark)');
    const saved = () => { try { return localStorage.getItem('fedra-tema'); } catch { return null; } };
    const apply = (theme) => {
      root.dataset.theme = theme;
      toggle.setAttribute('aria-label', theme === 'dark' ? 'Ganti ke tema terang' : 'Ganti ke tema gelap');
      $$('meta[name="theme-color"]').forEach((m) => { m.content = theme === 'dark' ? '#08080a' : '#ffffff'; });
    };
    apply(root.dataset.theme);
    system.addEventListener('change', () => { if (!saved()) apply(system.matches ? 'dark' : 'light'); });
    toggle.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('fedra-tema', next); } catch { /* private mode: lasts for this page */ }
      if (!document.startViewTransition || still()) { apply(next); return; }
      const b = toggle.getBoundingClientRect();
      const x = b.left + b.width / 2;
      const y = b.top + b.height / 2;
      const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      document.startViewTransition(() => apply(next)).ready.then(() => root.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 650, easing: 'cubic-bezier(.65, 0, .12, 1)', pseudoElement: '::view-transition-new(root)' },
      )).catch(() => {});
    });
  }

  /* The bar gets a ground once the page moves under it */
  const nav = $('.nav');
  const ground = () => nav.classList.toggle('nav--on', scrollY > 24);
  addEventListener('scroll', ground, { passive: true });
  ground();

  /* Beside the list there is always one answer, so the open row cannot be closed there */
  const wide = matchMedia('(min-width: 1021px)');
  $$('[data-pick] summary').forEach((s) => s.addEventListener('click', (e) => { if (wide.matches && s.parentElement.open) e.preventDefault(); }));
  const keepOne = () => { if (wide.matches && !$('[data-pick] [open]')) $('[data-pick] details').open = true; };
  if ($('[data-pick]')) wide.addEventListener('change', keepOne);

  /* Menu */
  const menu = $('[data-menu]');
  if (menu) {
    $$('a', menu).forEach((a) => a.addEventListener('click', () => { menu.open = false; }));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.open) { menu.open = false; $('summary', menu).focus(); } });
    document.addEventListener('click', (e) => { if (!menu.contains(e.target)) menu.open = false; });
  }
})();
