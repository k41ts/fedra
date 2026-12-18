(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const rp = (n) => 'Rp' + Math.round(n).toLocaleString('id-ID');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- Nav: solid once the page moves ---------- */
  const nav = $('[data-nav]');
  const navState = () => nav.classList.toggle('is-scrolled', scrollY > 12);
  addEventListener('scroll', navState, { passive: true });
  navState();

  /* ---------- Hero load sequence ---------- */
  const hero = $('.hero');
  const go = () => requestAnimationFrame(() => hero.classList.add('is-ready'));
  (document.fonts ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 700))]) : Promise.resolve()).then(go);

  /* ---------- Entrances, fired once; also when a jump scroll skips past ---------- */
  const pending = [];
  let checking = false;
  const check = () => {
    checking = false;
    for (let i = pending.length - 1; i >= 0; i--) {
      const { el, fn, frac } = pending[i];
      if (el.getBoundingClientRect().top < innerHeight * frac) { pending.splice(i, 1); fn(el); }
    }
  };
  const schedule = () => { if (!checking) { checking = true; requestAnimationFrame(check); } };
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  const onView = (els, fn, frac = 0.9) => { els.forEach((el) => pending.push({ el, fn, frac })); schedule(); };

  const groups = new Map();
  $$('[data-reveal]').forEach((el) => {
    const key = el.parentElement;
    const n = groups.get(key) || 0;
    el.style.setProperty('--d', `${Math.min(n, 6) * 70}ms`);
    groups.set(key, n + 1);
  });
  // Phones show content at once; a long page fading in block by block wears thin on a small screen.
  if (matchMedia('(max-width: 640px)').matches) $$('[data-reveal]').forEach((el) => el.classList.add('in'));
  else onView($$('[data-reveal]'), (el) => el.classList.add('in'));

  /* ---------- Hero tracker: a project that keeps moving ---------- */
  const tracker = $('[data-tracker]');
  if (tracker && !reduce) {
    const items = $$('li', tracker);
    const pctEl = $('[data-tracker-pct]');
    const barEl = $('[data-tracker-bar]');
    const chip = $('[data-tracker-state]');
    const metas = items.map((li) => $('.tracker__meta', li).innerHTML);
    let pct = 62;
    let phase = 2;
    const set = (i) => items.forEach((li, j) => {
      li.toggleAttribute('data-done', j < i);
      li.toggleAttribute('data-active', j === i);
    });
    setInterval(() => {
      if (phase === 2) {
        pct = Math.min(100, pct + 4 + Math.round(Math.random() * 4));
        pctEl.textContent = pct;
        barEl.style.width = `${pct}%`;
        chip.textContent = `Minggu ${6 + Math.floor((pct - 62) / 19)} dari 9`;
        if (pct >= 100) { phase = 3; $('.tracker__meta', items[2]).textContent = 'Selesai'; set(3); chip.textContent = 'Minggu 8 dari 9'; }
      } else if (phase === 3) {
        phase = 4; set(4); chip.textContent = 'Minggu 9 dari 9';
      } else if (phase === 4) {
        phase = 5; set(5); chip.textContent = 'Diserahkan';
        $('.tracker__meta', items[4]).textContent = 'Selesai';
      } else {
        phase = 2; pct = 62; set(2);
        items.forEach((li, j) => { $('.tracker__meta', li).innerHTML = metas[j]; });
        pctEl.textContent = pct; barEl.style.width = '62%'; chip.textContent = 'Minggu 6 dari 9';
      }
    }, 1500);
  }

  /* ---------- Hero log: automation running ---------- */
  const log = $('[data-log]');
  if (log && !reduce) {
    const pool = [
      'Stok 12 SKU disinkronkan ke marketplace',
      'Invoice INV-0419 dibuat dari pesanan',
      'Pengingat bayar terkirim ke 2 pelanggan',
      'Pesanan WhatsApp dicatat ke sistem',
      'Laporan kas harian diperbarui',
      'Data kunjungan sales masuk ke CRM',
    ];
    let mins = 17 * 60;
    let k = 0;
    setInterval(() => {
      mins += 3 + Math.floor(Math.random() * 9);
      const t = `${String(Math.floor(mins / 60) % 24).padStart(2, '0')}.${String(mins % 60).padStart(2, '0')}`; // taste-skill-ignore: clock time
      const li = document.createElement('li');
      li.className = 'is-new';
      li.innerHTML = `<time>${t}</time><span>${pool[k++ % pool.length]}</span>`;
      log.prepend(li);
      while (log.children.length > 3) log.lastElementChild.remove();
    }, 2600);
  }

  /* ---------- Feature fragments ---------- */
  onView($$('.frag--sync'), (frag) => {
    if (reduce) return;
    const sts = $$('[data-sync]', frag);
    setInterval(() => {
      const st = sts[Math.floor(Math.random() * sts.length)];
      st.classList.add('is-busy'); st.textContent = 'Menyinkronkan';
      setTimeout(() => { st.classList.remove('is-busy'); st.textContent = 'Tersinkron'; }, 1300);
    }, 1900);
  });

  const typeInto = (el, text, done) => {
    el.classList.add('caret');
    let i = 0;
    const tick = () => {
      el.textContent = text.slice(0, ++i);
      if (i < text.length) setTimeout(tick, 20 + Math.random() * 32);
      else { el.classList.remove('caret'); if (done) done(); }
    };
    tick();
  };

  onView($$('[data-type]'), (el) => {
    if (reduce) return;
    const src = el.nextElementSibling;
    el.textContent = '';
    src.style.opacity = '0';
    setTimeout(() => typeInto(el, el.dataset.type, () => { src.style.transition = 'opacity 500ms'; src.style.opacity = '1'; }), 500);
  }, 0.8);

  onView($$('[data-count]'), (el) => {
    if (reduce) return;
    const to = +el.dataset.count;
    const t0 = performance.now();
    const step = (t) => {
      const p = clamp((t - t0) / 1100, 0, 1);
      el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, 0.85);

  /* ---------- Stage bar + termin calculator ---------- */
  const SVC = {
    website: { name: 'website', min: 5, max: 15, def: 10, weeks: [0.4, 0.4, 1.8, 0.4, 0.2] },
    webapp: { name: 'web app', min: 25, max: 80, def: 40, weeks: [1, 1, 5.5, 1.5, 0.6] },
    mobile: { name: 'aplikasi mobile', min: 40, max: 150, def: 80, weeks: [1, 1.5, 8, 1.5, 0.6] },
    automation: { name: 'otomasi bisnis', min: 10, max: 40, def: 20, weeks: [0.5, 0.5, 2.5, 0.5, 0.4] },
    ai: { name: 'AI', min: 20, max: 60, def: 35, weeks: [0.6, 0.6, 3.5, 0.8, 0.4] },
    integration: { name: 'integrasi sistem', min: 10, max: 35, def: 20, weeks: [0.5, 0.5, 2.5, 0.6, 0.4] },
  };
  const words = (w) => (w < 1 ? `±${Math.max(1, Math.round(w * 5))} hari` : `±${Math.round(w)} minggu`);
  const calc = $('[data-calc]');
  const stagebar = $('[data-stagebar]');
  onView([stagebar], (el) => el.classList.add('in'), 0.85);

  if (calc) {
    const range = $('[data-calc-range]', calc);
    const out = $('[data-calc-value]', calc);
    const hint = $('[data-calc-hint]', calc);
    const segs = $$('.seg', stagebar);
    const durs = $$('[data-dur]', stagebar);
    const terms = [0, 1, 2].map((i) => $(`[data-termin-${i}]`));
    const shown = [16e6, 12e6, 12e6];
    let raf = 0;

    const tweenTerms = (vals) => {
      cancelAnimationFrame(raf);
      const from = shown.slice();
      const t0 = performance.now();
      const step = (t) => {
        const p = reduce ? 1 : clamp((t - t0) / 450, 0, 1);
        const e = 1 - Math.pow(1 - p, 3);
        vals.forEach((v, i) => { shown[i] = from[i] + (v - from[i]) * e; terms[i].textContent = rp(shown[i]); });
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };

    const update = (resetValue) => {
      const s = SVC[$('input[name="svc"]:checked', calc).value];
      if (resetValue) {
        range.min = s.min; range.max = s.max; range.value = s.def;
        hint.textContent = `Kisaran ${s.name}: Rp${s.min}–${s.max} juta`;
        s.weeks.forEach((w, i) => {
          segs[i].style.setProperty('--g', w);
          durs[i].textContent = words(w);
        });
      }
      const v = +range.value * 1e6;
      out.textContent = rp(v);
      tweenTerms([v * 0.4, v * 0.3, v * 0.3]);
    };
    $$('input[name="svc"]', calc).forEach((r) => r.addEventListener('change', () => update(true)));
    range.addEventListener('input', () => update(false));
    update(true);
  }

  /* ---------- CTA: the email writes itself ---------- */
  onView($$('[data-mail]'), (body) => {
    if (reduce || getComputedStyle(body.closest('.mail')).display === 'none') return;
    const lines = $$('[data-mail-line]', body);
    lines.forEach((l) => { l.textContent = ''; });
    let li = 0;
    const next = () => {
      if (li >= lines.length) return;
      const el = lines[li++];
      typeInto(el, el.dataset.mailLine, () => setTimeout(next, 300));
    };
    setTimeout(next, 600);
  }, 0.8);

  /* ---------- Hero visual: a slight tilt toward the pointer ---------- */
  const visual = $('.hero__visual');
  if (visual && !reduce && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let tx = 0, ty = 0, cx = 0, cy = 0, run = false;
    const loop = () => {
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      visual.style.transform = `perspective(1200px) rotateY(${cx * 4}deg) rotateX(${-cy * 3}deg)`;
      if (Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001) requestAnimationFrame(loop); else run = false;
    };
    const kick = () => { if (!run) { run = true; requestAnimationFrame(loop); } };
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width - 0.5; ty = (e.clientY - r.top) / r.height - 0.5;
      kick();
    });
    hero.addEventListener('pointerleave', () => { tx = 0; ty = 0; kick(); });
  }
})();
