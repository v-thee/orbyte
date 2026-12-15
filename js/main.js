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
    addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; cur.style.opacity = 1; cur.classList.toggle('big', !!(e.target.closest && e.target.closest('a,button,summary,[data-tilt],.plist li,.part,.lbl,.j-preview,.j-step,.j-pill,.j-arrow'))); }, { passive: true });
    (function f() { cx += (tx - cx) * .18; cy += (ty - cy) * .18; cur.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(f); })();
    $$('.pill-btn').forEach(b => { b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .25}px,${(e.clientY - r.top - r.height / 2) * .35}px)`; }); b.addEventListener('pointerleave', () => { b.style.transform = ''; }); });
  }
  const ring = $('#ring'); let ml = 0;
  const setMl = () => { ring.style.setProperty('--p', ml / 20); $('#ml').textContent = ml; $('#goal').textContent = ml >= 2000 ? 'Goal reached' : '/ 2000 ml'; };
  $('#sip').addEventListener('click', e => { ml = Math.min(2000, ml + 250); setMl(); ripple(e.clientX, e.clientY, 1.5); });
  $('#reset').addEventListener('click', () => { ml = 0; setMl(); });

  /* ---------- shared image lightbox ---------- */
  (() => {
    const lightbox = $('#lightbox'), dialog = $('#lightboxDialog'), image = $('#lightboxImage'), closeBtn = $('#lightboxClose');
    if (!lightbox || !dialog || !image || !closeBtn) return;
    let lastFocus = null;
    const openLightbox = trigger => {
      lastFocus = trigger;
      image.src = trigger.dataset.lightboxSrc || '';
      image.alt = trigger.dataset.lightboxAlt || 'Orbyte image preview';
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.classList.add('lightbox-open');
      setTimeout(() => closeBtn.focus(), 40);
    };
    const closeLightbox = () => {
      if (!lightbox.classList.contains('open')) return;
      lightbox.classList.remove('open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('lightbox-open');
      image.removeAttribute('src');
      if (lastFocus) lastFocus.focus();
    };
    $$('.lightbox-trigger').forEach(trigger => trigger.addEventListener('click', () => openLightbox(trigger)));
    closeBtn.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
    addEventListener('keydown', e => {
      if (e.key === 'Escape' && lightbox.classList.contains('open')) closeLightbox();
    });
  })();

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
    const order = ['cap', 'lid', 'body', 'display', 'int', 'base'], scenes = [0, 15, 35, 65, 85];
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
      const s = pct >= 65 && pct < 85 ? Math.min(order.length - 1, Math.floor((pct - 65) * order.length / 20)) : -1;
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

    // Scroll-driven gentle floating & tilt for standalone tumblers
    const aboutTumbler = $('[data-tumbler-scroll="about"]');
    if (aboutTumbler) {
      gsap.fromTo(aboutTumbler, { y: 18, rotation: -3.5 }, {
        y: -18, rotation: 3.5, ease: 'none',
        scrollTrigger: { trigger: '#about', start: 'top bottom', end: 'bottom top', scrub: 1.4 }
      });
    }
    const productTumbler = $('[data-tumbler-scroll="product"]');
    if (productTumbler) {
      gsap.fromTo(productTumbler, { y: 26, rotation: -4.5, scale: .97 }, {
        y: -26, rotation: 4.5, scale: 1.03, ease: 'none',
        scrollTrigger: { trigger: '#product', start: 'top bottom', end: 'bottom top', scrub: 1.4 }
      });
    }

    addEventListener('load', () => ScrollTrigger.refresh());
  }

  /* ---------- interactive product tumbler pointer parallax ---------- */
  const productShot = $('#productShot');
  if (productShot && fine && !reduce) {
    const stage = $('.tumbler-stage', productShot);
    productShot.addEventListener('pointermove', e => {
      const r = productShot.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - .5;
      const ny = (e.clientY - r.top) / r.height - .5;
      stage.style.transition = 'transform .18s ease-out';
      stage.style.transform = `translate3d(${nx * 14}px, ${ny * 10}px, 0) rotate(${nx * 2.4}deg)`;
    });
    productShot.addEventListener('pointerleave', () => {
      stage.style.transition = 'transform .6s cubic-bezier(.22,1,.36,1)';
      stage.style.transform = '';
    });
  }

  /* ---------- pitch video metadata duration ---------- */
  const pitchVideo = $('#pitchVideo'), pitchDur = $('#pitchDur');
  if (pitchVideo && pitchDur) {
    const setDur = () => {
      if (!isFinite(pitchVideo.duration) || pitchVideo.duration <= 0) return;
      const m = Math.floor(pitchVideo.duration / 60), s = Math.floor(pitchVideo.duration % 60);
      pitchDur.textContent = `${m}:${String(s).padStart(2, '0')} · HD Video`;
    };
    pitchVideo.addEventListener('loadedmetadata', setDur);
    if (pitchVideo.readyState >= 1) setDur();
  }

  /* ---------- fit application video frame to its native orientation ---------- */
  const appVideo = $('.application-video-player'), appVideoFrame = $('.application-video-frame');
  if (appVideo && appVideoFrame) {
    const fitAppVideo = () => {
      if (!appVideo.videoWidth || !appVideo.videoHeight) return;
      const maxHeight = Math.min(innerHeight * .84, 1000);
      const maxWidth = Math.min(520, appVideoFrame.parentElement.clientWidth);
      const scale = Math.min(maxWidth / appVideo.videoWidth, maxHeight / appVideo.videoHeight);
      appVideoFrame.style.width = `${Math.round(appVideo.videoWidth * scale)}px`;
      appVideoFrame.style.height = `${Math.round(appVideo.videoHeight * scale)}px`;
      appVideoFrame.style.aspectRatio = `${appVideo.videoWidth} / ${appVideo.videoHeight}`;
    };
    appVideo.addEventListener('loadedmetadata', fitAppVideo);
    addEventListener('resize', fitAppVideo);
    if (appVideo.readyState >= 1) fitAppVideo();
  }

  /* ---------- journey interactive carousel & built-in file preview modal ---------- */
  (() => {
    const carousel = $('#journeyCarousel'), viewport = $('#jViewport'), rail = $('#jRail');
    const cards = $$('.j-card', rail), steps = $$('.j-step'), pills = $$('.j-pill');
    const prevBtn = $('#jPrev'), nextBtn = $('#jNext'), progressEl = $('#jProgress'), counterEl = $('#jCounterCur');
    if (!carousel || !viewport || !rail || !cards.length) return;

    let idx = 0;
    const total = cards.length;

    const positionRail = (instant = false) => {
      const active = cards[idx];
      if (!active) return;
      if (instant) rail.classList.add('no-trans');
      const offset = (viewport.clientWidth / 2) - (active.offsetLeft + active.offsetWidth / 2);
      rail.style.transform = `translate3d(${offset}px, 0, 0)`;
      if (instant) { rail.offsetHeight; rail.classList.remove('no-trans'); }
    };

    const goTo = (next, instant = false) => {
      idx = Math.max(0, Math.min(total - 1, next));
      cards.forEach((c, i) => {
        c.classList.toggle('on', i === idx);
        c.classList.toggle('near', Math.abs(i - idx) === 1);
      });
      steps.forEach((s, i) => {
        s.classList.toggle('on', i === idx);
        s.classList.toggle('done', i < idx);
        s.setAttribute('aria-selected', i === idx ? 'true' : 'false');
      });
      pills.forEach((p, i) => p.classList.toggle('on', i === idx));
      if (progressEl) progressEl.style.width = total > 1 ? `${(idx / (total - 1)) * 100}%` : '0%';
      if (counterEl) counterEl.textContent = String(idx + 1).padStart(2, '0');
      if (prevBtn) prevBtn.disabled = idx === 0;
      if (nextBtn) nextBtn.disabled = idx === total - 1;
      positionRail(instant);
    };

    prevBtn?.addEventListener('click', () => goTo(idx - 1));
    nextBtn?.addEventListener('click', () => goTo(idx + 1));
    steps.forEach(s => s.addEventListener('click', () => goTo(+s.dataset.index)));
    pills.forEach(p => p.addEventListener('click', () => goTo(+p.dataset.index)));

    // Modal state & helpers
    const modal = $('#fileModal'), modalBackdrop = $('#modalBackdrop'), modalClose = $('#modalClose');
    const modalStage = $('#modalStage'), modalTitle = $('#modalTitle'), modalType = $('#modalType');
    const modalDownload = $('#modalDownload'), modalBody = $('#modalBody'), modalContent = $('#modalStageContent');
    const modalLoading = $('#modalLoading'), modalZoomTools = $('#modalZoomTools');
    const zoomInBtn = $('#zoomIn'), zoomOutBtn = $('#zoomOut'), zoomResetBtn = $('#zoomReset');
    const modalPrev = $('#modalPrev'), modalNext = $('#modalNext'), modalPos = $('#modalPos');

    let modalIdx = -1, lastFocus = null, zoomLevel = 1, activeImgWrap = null, activeImg = null;
    const zoomSteps = [1, 1.4, 1.9, 2.5];

    const applyZoom = z => {
      zoomLevel = Math.max(1, Math.min(2.5, z));
      if (!activeImg || !activeImgWrap) return;
      const isZoomed = zoomLevel > 1.01;
      activeImgWrap.classList.toggle('zoomed', isZoomed);
      activeImg.style.width = isZoomed ? `${Math.round(zoomLevel * 100)}%` : '';
      if (zoomResetBtn) zoomResetBtn.textContent = isZoomed ? `${Math.round(zoomLevel * 100)}%` : 'Fit';
    };

    const detectType = (file, explicitType) => {
      if (explicitType) return explicitType;
      const ext = (file.split('.').pop() || '').toLowerCase().split('?')[0];
      if (ext === 'pdf') return 'pdf';
      if (['png', 'jpg', 'jpeg', 'webp', 'gif', 'svg'].includes(ext)) return 'image';
      if (['mp4', 'webm', 'ogg'].includes(ext)) return 'video';
      if (['mp3', 'wav'].includes(ext)) return 'audio';
      if (['txt', 'md', 'csv', 'json'].includes(ext)) return 'text';
      return 'other';
    };

    const renderModalContent = cardIndex => {
      modalIdx = cardIndex;
      const card = cards[cardIndex];
      if (!card) return;
      const file = card.dataset.file || '';
      const title = card.dataset.title || 'Preview';
      const stageLabel = card.dataset.stage || `Stage ${String(cardIndex + 1).padStart(2, '0')}`;
      const kind = detectType(file, card.dataset.type);
      const extLabel = (file.split('.').pop() || kind).toUpperCase().split('?')[0];

      modalStage.textContent = stageLabel;
      modalTitle.textContent = title;
      modalType.textContent = extLabel;
      modalDownload.href = file;
      modalDownload.setAttribute('download', file.split('/').pop() || title);
      modalPos.textContent = `${cardIndex + 1} / ${total}`;
      modalPrev.disabled = cardIndex === 0;
      modalNext.disabled = cardIndex === total - 1;

      modalContent.innerHTML = '';
      activeImgWrap = null; activeImg = null; zoomLevel = 1;
      modalZoomTools.hidden = kind !== 'image';
      if (zoomResetBtn) zoomResetBtn.textContent = 'Fit';
      modalLoading.hidden = kind !== 'pdf' && kind !== 'image';

      if (kind === 'pdf') {
        const wrap = document.createElement('div');
        wrap.className = 'modal-pdf-wrap';
        const frame = document.createElement('iframe');
        frame.className = 'modal-pdf';
        frame.title = `${title} PDF preview`;
        frame.src = `${file}#view=FitH`;
        const bar = document.createElement('div');
        bar.className = 'modal-pdf-bar';
        bar.innerHTML = `<span>Scroll inside the document to read all pages.</span><a href="${file}" download>Having trouble viewing? Download PDF</a>`;
        const done = () => { modalLoading.hidden = true; };
        frame.addEventListener('load', done);
        setTimeout(done, 4000);
        wrap.append(frame, bar);
        modalContent.append(wrap);
      } else if (kind === 'image') {
        const wrap = document.createElement('div');
        wrap.className = 'modal-img-wrap';
        const img = document.createElement('img');
        img.alt = title;
        img.src = file;
        img.addEventListener('load', () => { modalLoading.hidden = true; });
        img.addEventListener('error', () => {
          modalLoading.hidden = true;
          modalContent.innerHTML = `<div class="modal-fallback"><h4>Unable to load image</h4><p>You can download the file directly instead.</p><a class="pill-btn solid" href="${file}" download>Download file</a></div>`;
        });
        img.addEventListener('click', () => applyZoom(zoomLevel > 1.01 ? 1 : 1.75));
        wrap.append(img);
        modalContent.append(wrap);
        activeImgWrap = wrap; activeImg = img;
      } else if (kind === 'video') {
        const v = document.createElement('video');
        v.controls = true; v.playsInline = true; v.src = file;
        v.style.cssText = 'max-width:100%;max-height:100%;border-radius:12px;background:#000';
        modalContent.append(v);
      } else if (kind === 'text') {
        const wrap = document.createElement('div');
        wrap.className = 'modal-text-wrap';
        const pre = document.createElement('pre');
        pre.textContent = 'Loading…';
        wrap.append(pre);
        modalContent.append(wrap);
        fetch(file).then(r => r.text()).then(t => { pre.textContent = t; }).catch(() => { pre.textContent = 'Could not preview text file. Use the Download button above.'; });
      } else {
        modalContent.innerHTML = `<div class="modal-fallback"><h4>Preview unavailable</h4><p>Inline preview is not supported for <b>.${extLabel.toLowerCase()}</b> files in this browser.</p><a class="pill-btn solid" href="${file}" download>Download ${extLabel}</a></div>`;
      }

      if (cardIndex !== idx) goTo(cardIndex);
    };

    const openModal = cardIndex => {
      if (!modal) return;
      lastFocus = document.activeElement;
      renderModalContent(cardIndex);
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
      setTimeout(() => modalClose?.focus(), 40);
    };

    const closeModal = () => {
      if (!modal || !modal.classList.contains('open')) return;
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
      modalContent.innerHTML = '';
      modalLoading.hidden = true;
      modalIdx = -1;
      if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
    };

    zoomInBtn?.addEventListener('click', () => {
      const next = zoomSteps.find(z => z > zoomLevel + .05) || 2.5;
      applyZoom(next);
    });
    zoomOutBtn?.addEventListener('click', () => {
      const prev = [...zoomSteps].reverse().find(z => z < zoomLevel - .05) || 1;
      applyZoom(prev);
    });
    zoomResetBtn?.addEventListener('click', () => applyZoom(1));
    modalPrev?.addEventListener('click', () => modalIdx > 0 && renderModalContent(modalIdx - 1));
    modalNext?.addEventListener('click', () => modalIdx < total - 1 && renderModalContent(modalIdx + 1));
    modalClose?.addEventListener('click', closeModal);
    modalBackdrop?.addEventListener('click', closeModal);

    // Card click / preview interactions
    cards.forEach((card, i) => {
      const preview = $('.j-preview', card);
      const openBtn = $('.j-open', card);
      const handleOpen = e => {
        e.stopPropagation();
        if (i !== idx) goTo(i);
        openModal(i);
      };
      openBtn?.addEventListener('click', handleOpen);
      preview?.addEventListener('click', handleOpen);
      preview?.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleOpen(e); }
      });
      card.addEventListener('click', e => {
        if (e.target.closest('a,button')) return;
        if (i !== idx) goTo(i);
      });
    });

    // Pointer swipe / drag on viewport
    let dragStartX = 0, dragDelta = 0, dragging = false;
    viewport.addEventListener('pointerdown', e => {
      if (e.target.closest('a,button')) return;
      dragging = true; dragStartX = e.clientX; dragDelta = 0;
      viewport.classList.add('dragging');
      rail.classList.add('no-trans');
    });
    addEventListener('pointermove', e => {
      if (!dragging) return;
      dragDelta = e.clientX - dragStartX;
      const active = cards[idx];
      const baseOffset = (viewport.clientWidth / 2) - (active.offsetLeft + active.offsetWidth / 2);
      rail.style.transform = `translate3d(${baseOffset + dragDelta}px, 0, 0)`;
    }, { passive: true });
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      viewport.classList.remove('dragging');
      rail.classList.remove('no-trans');
      if (dragDelta < -50 && idx < total - 1) goTo(idx + 1);
      else if (dragDelta > 50 && idx > 0) goTo(idx - 1);
      else positionRail();
    };
    addEventListener('pointerup', endDrag);
    addEventListener('pointercancel', endDrag);

    // Keyboard support for carousel & modal
    carousel.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(idx - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); goTo(idx + 1); }
    });
    addEventListener('keydown', e => {
      if (!modal || !modal.classList.contains('open')) return;
      if (e.key === 'Escape') closeModal();
      else if (e.key === 'ArrowLeft' && modalIdx > 0) renderModalContent(modalIdx - 1);
      else if (e.key === 'ArrowRight' && modalIdx < total - 1) renderModalContent(modalIdx + 1);
    });

    // Initialize and keep centered on resize / font load
    let resizeT;
    addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(() => positionRail(true), 80); });
    if ('ResizeObserver' in window) new ResizeObserver(() => positionRail(true)).observe(viewport);
    goTo(0, true);
  })();

  /* ---------- CTA WebGL liquid distortion text animation ---------- */
  (() => {
    const wrap = $('#ctaLiquidWrap'), heading = $('#ctaHeading'), canvas = $('#ctaLiquidCanvas');
    if (!wrap || !heading || !canvas || reduce) return;

    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true })
            || canvas.getContext('experimental-webgl', { alpha: true, premultipliedAlpha: true, antialias: true });
    if (!gl) return;

    const vsSrc = `
      attribute vec2 aPos;
      varying vec2 vUv;
      void main() {
        vUv = aPos * 0.5 + 0.5;
        vUv.y = 1.0 - vUv.y;
        gl_Position = vec4(aPos, 0.0, 1.0);
      }
    `;
    const fsSrc = `
      precision highp float;
      varying vec2 vUv;
      uniform sampler2D uTex;
      uniform float uTime;
      uniform vec2 uRes;

      void main() {
        vec2 p = vUv * uRes;
        float t = uTime * 0.52;

        float w1 = sin(p.x * 0.017 - t * 1.1 + sin(p.y * 0.024 + t * 0.58) * 0.85);
        float w2 = cos(p.y * 0.023 - t * 0.82 + cos(p.x * 0.014 - t * 0.48) * 0.78);
        float w3 = sin((p.x + p.y) * 0.011 + t * 0.65);

        vec2 offsetPx = vec2(
          w1 * 1.55 + w3 * 0.65,
          w2 * 1.35 - w3 * 0.55
        );

        vec2 uv = clamp(vUv + offsetPx / uRes, 0.0, 1.0);
        vec4 tex = texture2D(uTex, uv);

        float crest = smoothstep(0.38, 1.0, (w1 + w2) * 0.5);
        vec3 col = mix(tex.rgb, vec3(0.75, 0.94, 1.0) * tex.a, crest * 0.16);
        gl_FragColor = vec4(col, tex.a);
      }
    `;

    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { gl.deleteShader(sh); return null; }
      return sh;
    };
    const vs = compile(gl.VERTEX_SHADER, vsSrc), fs = compile(gl.FRAGMENT_SHADER, fsSrc);
    if (!vs || !fs) return;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    const uTime = gl.getUniformLocation(prog, 'uTime');
    const uRes = gl.getUniformLocation(prog, 'uRes');

    const pad = 16;
    let cssW = 0, cssH = 0, ready = false, visible = true;

    const bakeTexture = () => {
      const rect = heading.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const cs = getComputedStyle(heading);
      const dpr = Math.min(devicePixelRatio || 1, 2);
      cssW = Math.ceil(rect.width) + pad * 2;
      cssH = Math.ceil(rect.height) + pad * 2;

      canvas.style.left = `-${pad}px`;
      canvas.style.top = `-${pad}px`;
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);

      const off = document.createElement('canvas');
      off.width = canvas.width; off.height = canvas.height;
      const ctx = off.getContext('2d');
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, cssW, cssH);
      ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      ctx.fillStyle = '#ffffff';
      ctx.textBaseline = 'alphabetic';

      const rawLines = heading.innerHTML.split(/<br\s*\/?>/i).map(s => s.replace(/<[^>]+>/g, '').trim()).filter(Boolean);
      const lh = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.14;
      const fsPx = parseFloat(cs.fontSize);
      const ls = parseFloat(cs.letterSpacing) || 0;
      const measureText = s => {
        if (!s) return 0;
        if (Math.abs(ls) < 0.05) return ctx.measureText(s).width;
        let w = 0;
        for (const ch of s) w += ctx.measureText(ch).width + ls;
        return w - ls;
      };
      const lines = [];
      const maxW = rect.width + 2;
      rawLines.forEach(p => {
        const words = p.split(/\s+/);
        let cur = '';
        words.forEach(w => {
          const test = cur ? cur + ' ' + w : w;
          if (cur && measureText(test) > maxW) { lines.push(cur); cur = w; }
          else cur = test;
        });
        if (cur) lines.push(cur);
      });

      lines.forEach((line, li) => {
        const y = pad + fsPx * .88 + li * lh;
        if (Math.abs(ls) < 0.05) {
          ctx.fillText(line, pad, y);
        } else {
          let x = pad;
          for (const ch of line) {
            ctx.fillText(ch, x, y);
            x += ctx.measureText(ch).width + ls;
          }
        }
      });

      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, off);
      wrap.classList.add('liquid-active');
      ready = true;
    };

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => { visible = es[0].isIntersecting; }, { threshold: 0.01 }).observe(wrap);
    }

    const start = performance.now();
    const render = now => {
      requestAnimationFrame(render);
      if (!ready || !visible || document.hidden) return;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      gl.uniform1f(uTime, (now - start) * 0.001);
      gl.uniform2f(uRes, cssW, cssH);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const rebake = () => bakeTexture();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(rebake);
    else rebake();
    if ('ResizeObserver' in window) new ResizeObserver(rebake).observe(heading);
    let rt;
    addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(rebake, 120); });
    addEventListener('load', rebake);
    requestAnimationFrame(render);
  })();
})();