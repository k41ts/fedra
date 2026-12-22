(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* Nav */
  const nav = $('[data-nav]');
  const menu = $('[data-menu]');
  const navState = () => nav.classList.toggle('is-scrolled', scrollY > 12);
  addEventListener('scroll', navState, { passive: true });
  navState();
  $$('a', menu).forEach((a) => a.addEventListener('click', () => { menu.open = false; }));
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.open) { menu.open = false; $('summary', menu).focus(); }
  });
  document.addEventListener('click', (e) => { if (!menu.contains(e.target)) menu.open = false; });

  /* Hero: start once the font is in, so the handwriting never swaps mid-stroke */
  Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 700))])
    .then(() => $('.hero').classList.add('is-ready'));

  /* Run once when an element's top passes the given share of the screen, even after a jump */
  const pending = [];
  let queued = false;
  const check = () => {
    queued = false;
    for (let i = pending.length - 1; i >= 0; i--) {
      const [el, fn, at] = pending[i];
      if (el.getBoundingClientRect().top < innerHeight * at) { pending.splice(i, 1); fn(el); }
    }
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(check); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  const onView = (el, fn, at) => { pending.push([el, fn, at]); queue(); };

  onView($('[data-steps]'), (el) => el.classList.add('in'), 0.8);

  /* Demo: each phrase is marked in the chat, then lands in the nota */
  const demo = $('[data-demo]');
  const replay = $('[data-replay]');
  let timers = [];
  const play = () => {
    timers.forEach(clearTimeout);
    $$('.on', demo).forEach((el) => el.classList.remove('on'));
    demo.classList.add('is-armed');
    timers = ['who', 'a', 'b', 'sum', 'sent'].map((k, i) => setTimeout(
      () => $$(`[data-k="${k}"]`, demo).forEach((el, j) => setTimeout(() => el.classList.add('on'), j * 220)),
      400 + i * 520,
    ));
  };
  if (reduce) replay.hidden = true;
  else {
    demo.classList.add('is-armed');
    onView(demo, play, 0.7);
    replay.addEventListener('click', play);
  }
})();
