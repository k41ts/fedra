/* Light inside the Fedra wordmark: soft pools of cyan and pink drift through the blue letters.
   The SVG underneath carries a still gradient, so the name is whole without WebGL or scripts. */
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  /* Positions are in the units of the wordmark, 1896 wide and 338 high */
  const FRAG = `precision highp float;
    uniform vec2 size, ptr; uniform float t; uniform vec3 blue, cyan, hot;
    float pool(vec2 p, float x, float y, float rx, float ry){ vec2 d = (p - vec2(x, y)) / vec2(rx, ry); return exp(-dot(d, d)); }
    void main(){
      vec2 p = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) * 1896. / size.x;
      float c = pool(p, 1450. + 260. * sin(t), 110. + 40. * cos(t * 1.3), 330., 150.)
              + pool(p, 380. + 230. * cos(t * .8), 300. - 50. * sin(t), 240., 90.) * .8
              + pool(p, ptr.x * 1896., ptr.y * 338., 170., 170.) * .8;
      float r = pool(p, 940. + 380. * sin(t * .6), 300. + 30. * cos(t), 230., 110.)
              + pool(p, 1850. - 200. * cos(t * .7), 330., 170., 110.) * .8;
      vec3 col = mix(blue, cyan, clamp(c, 0., 1.));
      gl_FragColor = vec4(mix(col, hot, clamp(r, 0., 1.)), 1.);
    }`;

  const start = (el) => {
    const src = el.querySelector('.lit__glow');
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
    /* The canvas shows only through the letters */
    const d = document.querySelector('#wm path').getAttribute('d');
    const mask = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -76 1896 338"><path d="${d}"/></svg>`)}")`;
    src.style.webkitMaskImage = src.style.maskImage = mask;
    const layout = () => {
      src.width = Math.max(1, src.clientWidth); src.height = Math.max(1, src.clientHeight);
      gl.viewport(0, 0, src.width, src.height);
      gl.uniform2f(U('size'), src.width, src.height);
    };
    const paint = () => {
      const css = getComputedStyle(el);
      const rgb = (v) => {
        const x = css.getPropertyValue(v).trim();
        const f = x.length === 4 ? `#${[...x.slice(1)].map((k) => k + k).join('')}` : x;
        return [1, 3, 5].map((i) => parseInt(f.slice(i, i + 2), 16) / 255);
      };
      for (const [n, v] of [['blue', '--blue'], ['cyan', '--neon-1'], ['hot', '--neon-2']]) gl.uniform3f(U(n), ...rgb(v));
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
    const glitch = el.querySelector('.lit');
    glitch?.addEventListener('pointerenter', () => glitch.classList.add('zap'));
    glitch?.addEventListener('animationend', (e) => { if (e.animationName === 'zap-a') glitch.classList.remove('zap'); });
    const refresh = () => { layout(); paint(); draw(); };
    refresh();
    el.classList.add('glows');

    new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(el);
    new ResizeObserver(refresh).observe(el);
    new MutationObserver(() => { paint(); draw(); }).observe(document.documentElement, { attributeFilter: ['data-theme'] });
    src.addEventListener('webglcontextlost', () => { paused = true; run(); });
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = src.getBoundingClientRect();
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
