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
      $$('meta[name="theme-color"]').forEach((m) => { m.content = theme === 'dark' ? '#080d1c' : '#ffffff'; });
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

  /* Menu */
  const menu = $('[data-menu]');
  if (menu) {
    $$('a', menu).forEach((a) => a.addEventListener('click', () => { menu.open = false; }));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.open) { menu.open = false; $('summary', menu).focus(); } });
    document.addEventListener('click', (e) => { if (!menu.contains(e.target)) menu.open = false; });
  }

  /* Booking Cuy: an hour that has been booked is full from then on */
  const bc = $('[data-booking]');
  if (bc) {
    const full = { 1: ['16', '18', '22'], 2: ['17', '19', '20'] };
    const hours = $$('input[name="jam"]', bc);
    const pick = $('[data-pick]', bc);
    const done = $('[data-done]', bc);
    const court = () => $('input[name="lapangan"]:checked', bc).value;
    const range = (h) => `${h}.00–${+h + 1}.00`;
    const draw = () => {
      const free = hours.filter((i) => !full[court()].includes(i.value));
      hours.forEach((i) => { i.disabled = !free.includes(i); });
      if (!free.some((i) => i.checked)) { hours.forEach((i) => { i.checked = false; }); if (free[0]) free[0].checked = true; }
      hours.forEach((i) => { $('small', i.parentElement).textContent = i.disabled ? 'Penuh' : i.checked ? 'Dipilih' : 'Kosong'; });
      const now = hours.find((i) => i.checked);
      $('[data-choice]', bc).textContent = now ? `Lapangan ${court()}, ${range(now.value)}` : `Lapangan ${court()} penuh`;
      $('[data-book]', bc).disabled = !now;
    };
    pick.addEventListener('change', draw);
    $('[data-book]', bc).addEventListener('click', () => {
      const hour = hours.find((i) => i.checked).value;
      full[court()].push(hour);
      $('[data-t="court"]', bc).textContent = `Lapangan ${court()}`;
      $('[data-t="hour"]', bc).textContent = range(hour);
      pick.hidden = true;
      done.hidden = false;
      replayClass(done, 'pop');
      done.focus({ preventScroll: true });
    });
    $('[data-again]', bc).addEventListener('click', () => {
      done.hidden = true;
      pick.hidden = false;
      draw();
      $('input[name="jam"]:checked', bc)?.focus({ preventScroll: true });
    });
    draw();
  }

  /* Kopi Senja POS: a payment lowers the stock and adds to the day's recap */
  const pos = $('[data-pos]');
  if (pos) {
    const items = $$('[data-item]', pos).map((el) => ({ el, name: $('b', el).textContent, price: +el.dataset.price, stock: +el.dataset.stock, n: +(el.dataset.n || 0) }));
    const list = $('[data-order]', pos);
    const pay = $('[data-pay]', pos);
    const title = $('[data-title]', pos);
    let sales = 2946300;
    let count = 84;
    let paid = false;
    const total = () => items.reduce((s, i) => s + i.n * i.price, 0);
    const draw = () => {
      list.replaceChildren(...items.filter((i) => i.n).map((i) => {
        const li = document.createElement('li');
        const a = document.createElement('span');
        const b = document.createElement('span');
        a.textContent = `${i.n}× ${i.name}`;
        b.textContent = rupiah(i.n * i.price);
        li.append(a, b);
        return li;
      }));
      const sum = total();
      title.textContent = paid ? 'Lunas, struk tercetak' : sum ? 'Pesanan' : 'Ketuk menu untuk mulai';
      $('[data-total]', pos).textContent = rupiah(sum);
      pay.textContent = paid ? 'Pesanan baru' : 'Bayar QRIS';
      pay.disabled = !sum;
      items.forEach((i) => { $('small', i.el).textContent = `Stok ${i.stock}`; });
    };
    const clear = () => { items.forEach((i) => { i.n = 0; }); paid = false; };
    items.forEach((i) => i.el.addEventListener('click', () => {
      if (paid) clear();
      if (i.n < i.stock) i.n += 1;
      draw();
    }));
    pay.addEventListener('click', () => {
      if (paid) clear();
      else {
        sales += total();
        count += 1;
        items.forEach((i) => { i.stock -= i.n; });
        paid = true;
        $('[data-sales]', pos).textContent = rupiah(sales);
        $('[data-count]', pos).textContent = count;
        $$('.pos__recap b', pos).forEach((b) => replayClass(b, 'hit'));
      }
      draw();
      if (pay.disabled) items[0].el.focus({ preventScroll: true });
    });
    draw();
  }

  /* sehari: pick a product and a size, then add it to the bag */
  const sh = $('[data-shop]');
  if (sh) {
    const sizes = $$('input[name="ukuran"]', sh);
    const msg = $('[data-msg]', sh);
    const say = (text, bad = false) => { msg.textContent = text; msg.classList.toggle('bad', bad); };
    let bag = 0;
    const product = () => $('input[name="produk"]:checked', sh);
    const show = () => {
      const p = product();
      $('[data-name]', sh).textContent = p.dataset.nama;
      $('[data-price]', sh).textContent = p.dataset.harga;
      $$('.sh__photo img', sh).forEach((img) => img.classList.toggle('on', img.dataset.id === p.value));
      sizes.forEach((s) => { s.checked = false; s.disabled = s.value === p.dataset.habis; });
      say('');
    };
    $$('input[name="produk"]', sh).forEach((i) => i.addEventListener('change', show));
    sizes.forEach((i) => i.addEventListener('change', () => say('')));
    $('[data-add]', sh).addEventListener('click', () => {
      const size = sizes.find((s) => s.checked);
      if (!size) { say('Pilih ukurannya dulu.', true); return; }
      bag += 1;
      $('[data-bag]', sh).textContent = `Tas (${bag})`;
      say(`${product().dataset.nama} ukuran ${size.value} masuk tas.`);
    });
    show();
  }
})();
