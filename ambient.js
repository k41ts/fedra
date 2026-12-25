/* Ambient light behind the hero and the closing section: soft pools of colour that drift slowly,
   seen through slanted slats at the same angle as the letters of the wordmark. */
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const FRAG = `precision highp float;
    uniform vec2 size, ptr, say; uniform float t, unit, foot, close, day; uniform vec3 bg, blue, cyan, hot;
    float h1(float n){ return fract(sin(n * 91.345) * 47453.545); }
    float pool(vec2 p, vec2 c, vec2 s){ vec2 d = (p - c) / s; return exp(-dot(d, d)); }
    void main(){
      vec2 px = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y);
      float ratio = size.x / size.y;
      float s = (px.x + px.y * .48) / unit;
      float id = floor(s), f = fract(s);
      /* Each slat bends the light behind it and sits a little higher or lower than the next */
      vec2 p = px / size;
      p.x += (f - .5) * unit / size.x * 2.6;
      p.y += (h1(id) - .5) * .2 + .035 * sin(t * 1.7 + id * 1.3) - (f - .5) * .05;
      p.x = (p.x - .5) * ratio;
      float w = ratio * .5;
      float y0 = close > .5 ? .62 : foot * .9;
      float b = pool(p, vec2(w * (.42 + .16 * sin(t)), y0 - .12), vec2(w * .85, .4)) * 1.25
              + pool(p, vec2(-w * (.7 + .12 * cos(t * .8)), y0 + .06), vec2(w * .75, .26)) * 1.1
              + pool(p, vec2(0., y0), vec2(w * 1.5, .17)) * .9;
      float c = pool(p, vec2(w * (.72 + .14 * cos(t * 1.1)), y0 - .3 + .06 * sin(t * .9)), vec2(w * .4, .2)) * .95
              + pool(p, vec2(-w * (.25 + .3 * sin(t * .6)), y0 + .05), vec2(w * .3, .09)) * .5;
      float r = pool(p, vec2(w * (.2 + .2 * sin(t * .7 + 2.)), y0 - .02 + .05 * cos(t)), vec2(w * .34, .13)) * .85
              + pool(p, vec2(w * 1.02, y0 - .02), vec2(w * .2, .2)) * .7;
      vec2 m = p - vec2((ptr.x - .5) * ratio, ptr.y);
      c += exp(-dot(m, m) * 26.) * .5;
      float edge = smoothstep(0., .07, f) * smoothstep(1., .9, f);
      float lit = mix(.72, 1.06, f) * mix(.86, 1., edge);
      /* Text keeps a quiet ground: the light starts beside it and below it */
      vec2 at = px / size;
      float text = (1. - smoothstep(say.x - .16, say.x + .16, at.x + (at.y - say.y) * .2)) * (1. - smoothstep(say.y - .12, say.y + .06, at.y));
      float quiet = 1. - text * mix(mix(.72, .93, day), .96, close);
      b *= quiet; c *= quiet; r *= quiet;
      vec3 base = mix(bg, blue * mix(.5, .94, day), close);
      float shade = mix(.55 + .75 * h1(id + 9.), 1., day * .6) * lit;
      vec3 col = mix(base, blue, clamp(b * shade, 0., 1.));
      col = mix(col, cyan, clamp(c * .8 * shade, 0., 1.));
      col = mix(col, hot, clamp(r * mix(.95, .75, day) * shade, 0., .92));
      float v = px.y / size.y;
      if (close < .5) col = mix(col, bg, smoothstep(foot + (1. - foot) * .12, 1., v));
      else col = mix(bg, col, smoothstep(.01, .19, v + (h1(id) - .5) * .06));
      gl_FragColor = vec4(col, 1.);
    }`;

  /* One small tile of grain keeps the wide gradients from banding */
  const tile = document.createElement('canvas');
  tile.width = tile.height = 160;
  const tc = tile.getContext('2d');
  const px = tc.createImageData(160, 160);
  for (let i = 0; i < px.data.length; i += 4) { const v = Math.random() * 255; px.data.set([v, v, v, 255], i); }
  tc.putImageData(px, 0, 0);
  document.documentElement.style.setProperty('--grain', `url(${tile.toDataURL()})`);

  const start = (el) => {
    const src = el.querySelector('.haze');
    const gl = src.getContext('webgl', { antialias: false });
    if (!gl) return;
    const sh = (type, code) => { const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); return s; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(pr, 'p');
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const U = (n) => gl.getUniformLocation(pr, n);
    const uT = U('t'), uP = U('ptr');
    const word = el.querySelector('[data-word]');
    const say = el.querySelector('[data-say]');
    const layout = () => {
      const r = el.getBoundingClientRect();
      src.width = Math.round(r.width); src.height = Math.round(r.height);
      gl.viewport(0, 0, src.width, src.height);
      gl.uniform2f(U('size'), src.width, src.height);
      gl.uniform1f(U('unit'), Math.max(26, r.width / 26));
      gl.uniform1f(U('foot'), word ? (word.getBoundingClientRect().bottom - r.top) / r.height : 1);
      gl.uniform1f(U('close'), word ? 0 : 1);
      const q = say?.getBoundingClientRect();
      gl.uniform2f(U('say'), q ? (q.right - r.left) / r.width : -1, q ? (q.bottom - r.top) / r.height : -1);
    };
    const paint = () => {
      const css = getComputedStyle(el);
      const rgb = (v) => {
        const x = css.getPropertyValue(v).trim();
        const f = x.length === 4 ? `#${[...x.slice(1)].map((k) => k + k).join('')}` : x;
        return [1, 3, 5].map((i) => parseInt(f.slice(i, i + 2), 16) / 255);
      };
      for (const [n, v] of [['bg', '--bg'], ['blue', '--blue'], ['cyan', '--neon-1'], ['hot', '--neon-2']]) gl.uniform3f(U(n), ...rgb(v));
      gl.uniform1f(U('day'), rgb('--bg')[0] > .5 ? 1 : 0);
    };
    let time = 9, raf = 0, last = 0, seen = false, paused = false;
    const ptr = { x: .5, y: -2, tx: .5, ty: -2 };
    const draw = () => {
      gl.uniform1f(uT, time * .32);
      gl.uniform2f(uP, ptr.x, ptr.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    /* 30 frames a second is plenty for something this slow */
    const tick = (now) => {
      raf = requestAnimationFrame(tick);
      if (now - last < 31) return;
      time += Math.min((now - last) / 1000, .1);
      last = now;
      ptr.x += (ptr.tx - ptr.x) * .05; ptr.y += (ptr.ty - ptr.y) * .05;
      draw();
    };
    const run = () => {
      const go = seen && !paused && !calm.matches;
      if (go && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
      if (!go && raf) { cancelAnimationFrame(raf); raf = 0; }
    };
    const glitch = el.querySelector('.hero__name');
    glitch?.addEventListener('pointerenter', () => glitch.classList.add('zap'));
    glitch?.addEventListener('animationend', () => glitch.classList.remove('zap'));
    const refresh = () => { layout(); paint(); draw(); };
    refresh();
    el.classList.add('hazy');

    new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(el);
    new ResizeObserver(refresh).observe(el);
    new MutationObserver(() => { paint(); draw(); }).observe(document.documentElement, { attributeFilter: ['data-theme'] });
    src.addEventListener('webglcontextlost', () => { paused = true; run(); });
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      ptr.tx = (e.clientX - r.left) / r.width; ptr.ty = (e.clientY - r.top) / r.height;
    });
    const btn = el.querySelector('[data-pause]');
    const sync = () => { if (btn) btn.hidden = calm.matches; run(); };
    btn?.addEventListener('click', () => {
      paused = !paused;
      btn.setAttribute('aria-label', paused ? 'Jalankan animasi' : 'Jeda animasi');
      btn.classList.toggle('off', paused);
      run();
    });
    calm.addEventListener('change', sync);
    sync();
  };
  document.querySelectorAll('[data-ambient]').forEach(start);
})();
