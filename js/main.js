(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, loader = $('#loader'), nav = $('#nav');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hideLoader = () => { loader.classList.add('hide'); setTimeout(() => loader.remove(), 700); };
  const fallback = () => { root.classList.add('no-anim'); hideLoader(); };

  /* ---------- water ripples on a square-dot grid ---------- */
  const ripple = (() => {
    const cv = $('#fx'), cx = cv.getContext('2d'), rip = []; let W, H, gap, cols, rows, still = false, last = 0;
    const size = () => { const d = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); gap = W < 760 ? 30 : 26; cols = Math.ceil(W / gap) + 1; rows = Math.ceil(H / gap) + 1; still = false; };
    const add = (x, y, a = 1) => { if (reduce) return; rip.push({ x, y, t: performance.now(), a }); if (rip.length > 9) rip.shift(); still = false; };
    function draw(now) {
      requestAnimationFrame(draw);
      if (document.hidden) return;
      for (let i = rip.length - 1; i >= 0; i--) if (now - rip[i].t > 3600) rip.splice(i, 1);
      if (!rip.length && still) return; still = !rip.length;
      cx.clearRect(0, 0, W, H);
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const x = i * gap, y = j * gap; let h = 0;
        for (const r of rip) { const age = (now - r.t) / 1000, dd = Math.hypot(x - r.x, y - r.y) - age * 280, ad = Math.abs(dd); if (ad < 240) h += Math.sin(dd * .05) * Math.exp(-ad / 60) * Math.exp(-age / 1.5) * r.a; }
        const m = Math.min(1, Math.abs(h)), s = 2 + m * 3.2;
        cx.fillStyle = h >= 0 ? `rgba(1,86,188,${.15 + m * .55})` : `rgba(56,200,240,${.15 + m * .6})`;
        cx.fillRect(x - s / 2, y - s / 2 + h * 4, s, s);
      }
    }
    addEventListener('resize', size); size(); requestAnimationFrame(draw);
    if (!reduce) {
      addEventListener('pointermove', e => { const n = performance.now(); if (n - last > 150) { last = n; add(e.clientX, e.clientY, .4); } }, { passive: true });
      addEventListener('pointerdown', e => add(e.clientX, e.clientY, 1.2), { passive: true });
      setInterval(() => { if (document.hidden) return; const inShow = scrollY < innerHeight * 7; add(inShow ? innerWidth * (innerWidth < 760 ? .5 : .66) : Math.random() * innerWidth, inShow ? innerHeight * .5 : Math.random() * innerHeight, .8); }, 2800);
    }
    return add;
  })();

  /* ---------- general interactivity ---------- */
  const io = 'IntersectionObserver' in window && new IntersectionObserver(es => es.forEach(e => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))), { threshold: .12 });
  $$('.rv').forEach((el, i) => { el.style.transitionDelay = (i % 5) * 80 + 'ms'; io ? io.observe(el) : el.classList.add('in'); });

  const bar = $('#bar'); let tick = false;
  const onScroll = () => { if (tick) return; tick = true; requestAnimationFrame(() => { const m = root.scrollHeight - innerHeight; bar.style.transform = `scaleX(${m > 0 ? scrollY / m : 0})`; tick = false; }); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const btn = $('#menuBtn'), setMenu = o => { nav.classList.toggle('open', o); btn.setAttribute('aria-expanded', o); btn.setAttribute('aria-label', o ? 'Close menu' : 'Open menu'); };
  btn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  $$('#menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => e.key === 'Escape' && setMenu(false));
  const links = $$('#menu a');
  if (io) { const so = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + e.target.id))), { rootMargin: '-45% 0px -50% 0px' }); links.forEach(a => { const s = $(a.getAttribute('href')); s && so.observe(s); }); }

  $$('[data-tilt]').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--mx', x * 100 + '%'); el.style.setProperty('--my', y * 100 + '%');
      if (fine && !reduce) { el.classList.add('tilting'); el.style.transform = `perspective(900px) rotateX(${-(y - .5) * 6}deg) rotateY(${(x - .5) * 8}deg) translateY(-4px)`; }
    });
    el.addEventListener('pointerenter', e => { const r = el.getBoundingClientRect(); ripple(e.clientX, e.clientY, .7); });
    el.addEventListener('pointerleave', () => { el.classList.remove('tilting'); el.style.transform = ''; });
  });
  $$('[data-count]').forEach(el => { const n = +el.dataset.count; if (!io || reduce) return; const co = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; co.disconnect(); const t0 = performance.now(); (function f(t) { const k = Math.min(1, (t - t0) / 1100); el.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))); k < 1 && requestAnimationFrame(f); })(t0); }); co.observe(el); });

  /* ---------- cursor ring, magnetic buttons, hydration demo ---------- */
  if (fine && !reduce) {
    const cur = $('#cur'); let cx = innerWidth / 2, cy = innerHeight / 2, tx = cx, ty = cy;
    addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; cur.style.opacity = 1; cur.classList.toggle('big', !!(e.target.closest && e.target.closest('a,button,summary,[data-tilt],.plist li,.part,.lbl'))); }, { passive: true });
    (function f() { cx += (tx - cx) * .18; cy += (ty - cy) * .18; cur.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(f); })();
    $$('.pill-btn').forEach(b => { b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px,${(e.clientY - r.top - r.height / 2) * .35}px)`; }); b.addEventListener('pointerleave', () => { b.style.transform = ''; }); });
  }
  const ring = $('#ring'); let ml = 0;
  const setMl = () => { ring.style.setProperty('--p', ml / 20); $('#ml').textContent = ml; $('#goal').textContent = ml >= 2000 ? 'Goal reached' : '/ 2000 ml'; };
  $('#sip').addEventListener('click', e => { ml = Math.min(2000, ml + 250); setMl(); ripple(e.clientX, e.clientY, 1.5); });
  $('#reset').addEventListener('click', () => { ml = 0; setMl(); });

  /* ---------- exploded view ---------- */
  const parts = $$('.part');
  const loaded = Promise.all(parts.map(i => i.decode ? i.decode() : new Promise((ok, no) => { i.onload = ok; i.onerror = no; })));
  Promise.race([loaded, new Promise((_, no) => setTimeout(no, 8000))])
    .then(() => { if (!window.gsap || !window.ScrollTrigger || reduce) return fallback(); try { init(); } catch (err) { console.error('[Orbyte] exploded view failed to start:', err); return fallback(); } hideLoader(); })
    .catch(fallback);

  function init() {
    gsap.registerPlugin(ScrollTrigger);
    const stage = $('#stage'), shadow = $('#shadow'), show = $('#showcase'), note = $('#note');
    const U = () => stage.clientHeight / 1536;
    const order = ['cap', 'body', 'display', 'int'], scenes = [0, 15, 35, 65, 85];
    const lbls = $$('.lbl'), lis = $$('#plist li'), dots = $$('#dots button'); let hover = null, lastKey = '', lastScene = -1, pct = 0;
    const W = { cap: 0, plug: 1.5, seal: 3, body: 0, display: 0, pcb: 1.5, mech: 3, base: 4.5, disc: 6 };   // separation cascade
    const P = {}; parts.forEach(el => P[el.dataset.p] = { el, as: +el.dataset.as, d: +el.dataset.d, w: W[el.dataset.p], setX: gsap.quickSetter(el, 'x', 'px') });
    const cam = { v: 0 }, E = 'sine.inOut';
    const tl = gsap.timeline({ defaults: { ease: 'none' }, onUpdate: upd });

    for (const k in P) {
      const { el, as, w } = P[k], r = (6 - w) / 2;
      tl.fromTo(el, { y: () => as * U() }, { y: () => as * .45 * U(), duration: 20 - w, ease: E }, 15 + w)
        .to(el, { y: 0, duration: 18, ease: E }, 35)
        .to(el, { y: () => as * U(), duration: 15 - r, ease: E }, 85 + r);
    }
    ['pcb', 'mech'].forEach(k => tl.fromTo(P[k].el, { opacity: 0 }, { opacity: 1, duration: 14, ease: 'power1.out' }, 28).to(P[k].el, { opacity: 0, duration: 7, ease: 'power1.in' }, 88));
    tl.fromTo(stage, { scale: 1.22 }, { scale: 1.03, duration: 20, ease: E }, 15)
      .to(stage, { scale: 1, duration: 18, ease: E }, 35)
      .to(stage, { scale: 1.22, duration: 15, ease: E }, 85)
      .fromTo(shadow, { y: 0, opacity: .55, scaleX: 1 }, { y: () => 167 * U(), opacity: .25, scaleX: 1.25, duration: 38, ease: E }, 15)
      .to(shadow, { y: 0, opacity: .55, scaleX: 1, duration: 15, ease: E }, 85)
      .fromTo(cam, { v: 0 }, { v: 1, duration: 30, ease: E }, 35).to(cam, { v: -1, duration: 20, ease: E }, 65).to(cam, { v: 0, duration: 15, ease: E }, 85)
      // left-side story panels
      .to('#heroText', { opacity: 0, x: -50, duration: 8, ease: 'power1.in' }, 10)
      .fromTo('#pB', { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 8, ease: 'power1.out' }, 17)
      .to('#pB', { opacity: 0, x: -40, duration: 6, ease: 'power1.in' }, 31)
      .fromTo('#pC', { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 8, ease: 'power1.out' }, 37)
      .to('#pC', { opacity: 0, x: -40, duration: 5, ease: 'power1.in' }, 85)
      .to('#heroText', { opacity: 1, x: 0, duration: 9, ease: 'power1.out' }, 91)
      .to('#hint', { opacity: 0, duration: 5 }, 2)
      .fromTo('.bgword span', { x: () => innerWidth * .06 }, { x: () => -innerWidth * .08, duration: 100, ease: 'none' }, 0);


    function render() {
      const s = pct >= 65 && pct < 85 ? Math.min(3, Math.floor((pct - 65) / 5)) : -1;
      const inspect = pct >= 37 && pct < 85, labelsOn = pct >= 58 && pct < 87;
      const g = inspect && hover ? hover : (s >= 0 ? order[s] : null);
      show.classList.toggle('labels-on', labelsOn); show.classList.toggle('inspect', inspect);
      const key = g + '|' + labelsOn;
      if (key !== lastKey) {
        lastKey = key;
        lbls.forEach(l => l.classList.toggle('on', l.dataset.g === g));
        lis.forEach(l => l.classList.toggle('on', l.dataset.g === g));
        parts.forEach(p => p.classList.toggle('dim', !!g && p.dataset.g !== g));
      }
      note.style.opacity = pct >= 35 && pct < 87 ? 1 : 0;
    }
    function upd() {
      pct = tl.progress() * 100; const u = U();
      for (const k in P) P[k].setX(P[k].d * cam.v * u);
      render();
      let si = 0; scenes.forEach((x, i) => pct >= x && (si = i));
      if (si !== lastScene) {
        if (lastScene >= 0) { const r = stage.getBoundingClientRect(); ripple(r.left + r.width / 2, r.top + r.height / 2, 1.3); }
        lastScene = si; dots.forEach((d, i) => d.classList.toggle('on', i === si));
      }
    }

    [...parts, ...lbls, ...lis].forEach(el => {
      el.addEventListener('pointerenter', () => { hover = el.dataset.g; render(); });
      el.addEventListener('pointerleave', () => { hover = null; render(); });
      el.addEventListener('focus', () => { hover = el.dataset.g; render(); });
      el.addEventListener('blur', () => { hover = null; render(); });
      el.addEventListener('click', () => { hover = el.dataset.g; render(); });
    });

    const st = ScrollTrigger.create({ trigger: show, start: 'top top', end: () => '+=' + Math.round(innerHeight * 6.5), pin: true, scrub: 1.2, animation: tl, invalidateOnRefresh: true, anticipatePin: 1 });
    dots.forEach((d, i) => d.addEventListener('click', () => scrollTo({ top: st.start + ((scenes[i] + (i === 3 ? 2 : i === 2 ? 8 : 1)) / 100) * (st.end - st.start), behavior: 'smooth' })));
    addEventListener('load', () => ScrollTrigger.refresh());
  }
})();