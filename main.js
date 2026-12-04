/* =========================================================
   Surabhi Web Design — scroll journey
   GSAP + ScrollTrigger + Lenis load from a CDN (see index.html).
   If they fail, or the visitor prefers reduced motion, html.fx is
   never added and the page stays a normal, readable stacked page.
   ========================================================= */
(() => {
  'use strict';

  const root = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = matchMedia('(max-width: 767px)').matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  const fx = hasGsap && !reduce;
  let lenis = null;

  if (fx) {
    gsap.registerPlugin(ScrollTrigger);
    root.classList.add('fx');
    if (window.Lenis) {
      lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    }
  }

  /* ---------- In-page links (smooth with Lenis when present) ---------- */
  const goTo = (hash) => {
    const el = hash === '#top' ? document.body : $(hash);
    if (!el) return;
    if (lenis) lenis.scrollTo(hash === '#top' ? 0 : el, { offset: 0, duration: 1.4 });
    else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || a.classList.contains('skip-link')) return;
    const hash = a.getAttribute('href');
    if (hash.length < 2 || !$(hash)) return;
    e.preventDefault();
    if (!menu.hidden) closeMenu(false);
    goTo(hash);
    history.replaceState(null, '', hash);
  });

  /* ---------- Menu overlay ---------- */
  const menuBtn = $('.pill--menu');
  const menu = $('#menu');
  const openMenu = () => {
    menu.hidden = false;
    root.classList.add('menu-open');
    menuBtn.setAttribute('aria-expanded', 'true');
    menuBtn.lastElementChild.textContent = 'Close';
    document.body.style.overflow = 'hidden';
    if (lenis) lenis.stop();
    $('a', menu).focus();
  };
  const closeMenu = (refocus = true) => {
    menu.hidden = true;
    root.classList.remove('menu-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.lastElementChild.textContent = 'Menu';
    document.body.style.overflow = '';
    if (lenis) lenis.start();
    if (refocus) menuBtn.focus();
  };
  menuBtn.addEventListener('click', () => (menu.hidden ? openMenu() : closeMenu()));
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !menu.hidden) closeMenu();
    if (e.key === 'Tab' && !menu.hidden) { // keep focus inside menu + its toggle
      const items = [menuBtn, ...$$('a', menu)];
      const i = items.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); items[items.length - 1].focus(); }
      else if (!e.shiftKey && i === items.length - 1) { e.preventDefault(); items[0].focus(); }
    }
  });

  /* ---------- Drifting specks (independent of the cursor) ---------- */
  (() => {
    const cv = $('.specks');
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const N = mobile ? 45 : 80;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const colors = ['0,240,255', '142,124,200', '255,251,232'];
    let W = 0, H = 0, specks = [];
    const rnd = (a, b) => a + Math.random() * (b - a);
    const size = () => {
      W = innerWidth; H = innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    specks = Array.from({ length: N }, () => ({
      x: rnd(0, W), y: rnd(0, H), r: rnd(0.5, 1.7),
      vx: rnd(-0.05, 0.05), vy: rnd(-0.14, -0.02),
      c: colors[Math.random() < 0.25 ? 0 : Math.random() < 0.5 ? 1 : 2],
      a: rnd(0.35, 0.85), ph: rnd(0, 6.28), sp: rnd(0.4, 1.4)
    }));
    const draw = (t) => {
      ctx.clearRect(0, 0, W, H);
      for (const s of specks) {
        const tw = reduce ? 1 : 0.55 + 0.45 * Math.sin(t * 0.001 * s.sp + s.ph);
        const al = s.a * tw;
        ctx.fillStyle = `rgba(${s.c},${al})`;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.fill();
        if (s.r > 1.2) { ctx.fillStyle = `rgba(${s.c},${al * 0.12})`; ctx.beginPath(); ctx.arc(s.x, s.y, s.r * 4, 0, 6.283); ctx.fill(); }
      }
    };
    let last = performance.now();
    const loop = (t) => {
      const dt = Math.min(t - last, 50) / 16.7; last = t;
      for (const s of specks) {
        s.x += s.vx * dt; s.y += s.vy * dt;
        if (s.y < -6) { s.y = H + 6; s.x = rnd(0, W); }
        if (s.x < -6) s.x = W + 6; else if (s.x > W + 6) s.x = -6;
      }
      draw(t);
      requestAnimationFrame(loop);
    };
    let rz;
    addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { size(); if (reduce) draw(0); }, 150); });
    if (reduce) draw(0); else requestAnimationFrame(loop);
  })();

  /* ---------- "Built for" trade cycler ---------- */
  if (!reduce) {
    const items = $$('.builtfor__list li');
    let k = 0;
    root.classList.add('cycling');
    setInterval(() => {
      if (document.hidden) return;
      items[k].classList.remove('on');
      k = (k + 1) % items.length;
      items[k].classList.add('on');
    }, 2000);
  }

  /* ---------- Fail-safe reveals ---------- */
  const reveals = $$('.rv').filter((el) => !(fx && el.closest('.statement')));
  if (fx) $$('.statement .rv').forEach((el) => el.classList.remove('rv'));
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      let i = 0;
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.style.setProperty('--d', `${Math.min(i++ * 0.09, 0.36)}s`);
        e.target.classList.add('in');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });
    root.classList.add('js-ready');
    reveals.forEach((el) => io.observe(el));
    const safety = () => reveals.forEach((el) => {
      if (!el.classList.contains('in') && el.getBoundingClientRect().top < innerHeight) el.classList.add('in');
    });
    addEventListener('load', () => setTimeout(safety, 1200));
    let st;
    addEventListener('scroll', () => { clearTimeout(st); st = setTimeout(safety, 300); }, { passive: true });
  }

  /* ---------- Count-up ---------- */
  const countUp = (el) => {
    const to = +el.dataset.to;
    const o = { v: 0 };
    gsap.to(o, { v: to, duration: 1.4, ease: 'power3.out', onUpdate: () => { el.textContent = Math.round(o.v); } });
  };

  if (fx) {
    /* ---------- Scene 1 → 2: fly through the glowing door ---------- */
    const hero = $('.hero');
    const center = $('.hero__center');
    const corners = $$('.hero__corner, .hero__scroll');
    const house = $('.hero__house');
    const flood = $('.hero__flood');
    const voidEl = $('.hero__void');

    // Swap the hero's <use> for a live copy of the house so each layer can be animated.
    const hsvg = $('.hero__house svg');
    const NS = 'http://www.w3.org/2000/svg';
    hsvg.replaceChildren(...Array.from(document.getElementById('house').children, (n) => n.cloneNode(true)));
    const clip = document.createElementNS(NS, 'clipPath');
    clip.id = 'hRise';
    const riseRect = document.createElementNS(NS, 'rect');
    Object.entries({ x: 0, y: 560, width: 600, height: 0 }).forEach(([k, v]) => riseRect.setAttribute(k, v));
    clip.appendChild(riseRect);
    const hdefs = document.createElementNS(NS, 'defs');
    hdefs.appendChild(clip);
    hsvg.prepend(hdefs);
    const q = (s) => hsvg.querySelector(s);
    const L = { aura: q('.h-aura'), walls: q('.h-walls'), glass: q('.h-glass'), lights: q('.h-lights'), trim: q('.h-trim'), roof: q('.h-roof'), door: q('.h-door'), frame: q('.h-frame') };
    const lines = hsvg.querySelectorAll('.h-frame [pathLength]');
    L.walls.setAttribute('clip-path', 'url(#hRise)');
    gsap.set([L.aura, L.glass, L.lights, L.trim, L.roof], { opacity: 0 });
    gsap.set(L.door, { opacity: 0.35 });
    gsap.set(L.frame, { opacity: 1 });
    gsap.set(lines, { strokeDasharray: 1, strokeDashoffset: 1 });
    // On load: the blueprint framing draws itself in.
    gsap.to(lines, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut', stagger: 0.07, delay: 0.3 });
    gsap.fromTo(q('.h-studs'), { opacity: 0 }, { opacity: 1, duration: 1, delay: 1.1 });

    const heroTl = gsap.timeline({
      defaults: { ease: 'none', immediateRender: false },
      scrollTrigger: {
        trigger: hero, start: 'top top', pin: true, scrub: 0.6, anticipatePin: 1,
        end: () => `+=${innerHeight * (mobile ? 1.5 : 2.45)}`
      }
    });
    // Explicit start values: the CSS load-in animations are still running when this
    // is built, so GSAP must not read "opacity 0" as the resting state.
    const B = 0.64; // build phase ends here; the fly-through follows
    heroTl
      // Build: walls rise, roof drops in, glass, then the lights come on
      .fromTo(corners, { opacity: 1, y: 0 }, { opacity: 0, y: 16, duration: 0.14 }, 0)
      .fromTo(riseRect, { attr: { y: 560, height: 0 } }, { attr: { y: 100, height: 460 }, duration: 0.3, ease: 'power1.inOut' }, 0.02)
      .fromTo(L.frame, { opacity: 1 }, { opacity: 0.3, duration: 0.3 }, 0.05)
      .fromTo(L.roof, { opacity: 0, y: -60 }, { opacity: 1, y: 0, duration: 0.18, ease: 'power2.out' }, 0.24)
      .fromTo([L.glass, L.trim], { opacity: 0 }, { opacity: 1, duration: 0.12 }, 0.36)
      .fromTo(L.frame, { opacity: 0.3 }, { opacity: 0, duration: 0.12 }, 0.4)
      .fromTo(L.lights, { opacity: 0 }, { opacity: 1, duration: 0.12 }, 0.48)
      .fromTo(L.door, { opacity: 0.35 }, { opacity: 1, duration: 0.1 }, 0.5)
      .fromTo(L.aura, { opacity: 0 }, { opacity: 1, duration: 0.12 }, 0.5)
      // Fly-through the glowing door
      .fromTo(center, { opacity: 1, y: 0, filter: 'blur(0px)' },
        { opacity: 0, y: -24, filter: mobile ? 'blur(0px)' : 'blur(6px)', duration: 0.2, ease: 'power1.in' }, 0.46)
      .fromTo(house, { scale: 1 }, { scale: 40, duration: 0.66, ease: 'power3.in' }, B + 0.02)
      .fromTo(flood, { opacity: 0 }, { opacity: 1, duration: 0.2 }, B + 0.42)
      .fromTo(house.firstElementChild, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.02 }, B + 0.66)
      .fromTo(voidEl, { scale: 0 }, { scale: 3.4, duration: 0.3, ease: 'power2.out' }, B + 0.62)
      .to([flood, voidEl], { opacity: 0, duration: 0.12 }, B + 0.88);

    /* ---------- Scene 3: statement fades up as it enters, out as it leaves ---------- */
    const sItems = [$('.statement__title'), $('.statement__side')];
    gsap.timeline({ scrollTrigger: { trigger: '.statement', start: 'top 80%', end: 'bottom 10%', scrub: 0.6 } })
      .fromTo(sItems, { opacity: 0, y: 70 }, { opacity: 1, y: 0, stagger: 0.08, duration: 0.35, ease: 'power2.out' })
      .to(sItems, { opacity: 0, y: -50, stagger: 0.05, duration: 0.25, ease: 'power1.in' }, 0.75);

    /* ---------- Scene 4: portfolio in 3D space ---------- */
    const stage = $('.work__stage');
    const cards = $$('.pcard');
    const N = cards.length;
    const tilts = [-6, 5, -4, 7, -8];
    const drift = [3, -4, 5, -3, 4];
    const now = $('.work__now');
    const live = $('.work__live');
    const liveSr = $('.work__live-sr');
    let active = -1;
    const render = (p) => {
      cards.forEach((c, i) => {
        const d = i - p;
        const ad = Math.min(Math.abs(d), 2.4);
        const near = Math.min(ad, 1);
        gsap.set(c, {
          xPercent: d * (mobile ? 92 : 72),
          yPercent: drift[i] * near + ad * 4,
          rotation: tilts[i] * near,
          rotationY: gsap.utils.clamp(-18, 18, -d * 12),
          scale: 1 - near * 0.32 - Math.max(0, ad - 1) * 0.12,
          opacity: ad > 2 ? 0 : 1 - near * 0.35 - Math.max(0, ad - 1) * 0.5,
          zIndex: 100 - Math.round(ad * 10)
        });
      });
      const a = Math.round(p);
      if (a !== active) {
        active = a;
        cards.forEach((c, i) => c.classList.toggle('is-active', i === a));
        now.textContent = String(a + 1).padStart(2, '0');
        const link = $('.pcard__live', cards[a]);
        live.href = link.href;
        liveSr.textContent = `(${$('.pcard__name', cards[a]).textContent}, opens in a new tab)`;
      }
    };
    render(0);
    ScrollTrigger.create({
      trigger: stage, start: 'top top', pin: true, anticipatePin: 1,
      end: () => `+=${innerHeight * (mobile ? 0.55 : 0.85) * (N - 1)}`,
      onUpdate: (self) => render(self.progress * (N - 1)),
      snap: { snapTo: 1 / (N - 1), duration: { min: 0.2, max: 0.6 }, delay: 0.08, ease: 'power2.inOut' }
    });

    /* ---------- Scene 7: timeline line draws on scroll ---------- */
    const mm = gsap.matchMedia();
    mm.add('(min-width: 900px)', () => {
      gsap.fromTo('.timeline__fill', { scaleX: 0, scaleY: 1 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.timeline', start: 'top 75%', end: 'bottom 55%', scrub: 0.6 } });
    });
    mm.add('(max-width: 899px)', () => {
      gsap.fromTo('.timeline__fill', { scaleY: 0, scaleX: 1 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.timeline', start: 'top 70%', end: 'bottom 60%', scrub: 0.6 } });
    });

    /* ---------- Scene 8: price count-up ---------- */
    $$('.pricing .count').forEach((el) => {
      ScrollTrigger.create({ trigger: el, start: 'top 85%', once: true, onEnter: () => countUp(el) });
    });

    // Re-measure once fonts and images have settled
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
    addEventListener('load', () => ScrollTrigger.refresh());
  }

  /* ---------- Scene 5: comparison slider ---------- */
  (() => {
    const slider = $('.slider');
    const frame = $('.slider__frame', slider);
    const range = $('#compare-range');
    const labelL = $('.slider__label--l', slider);
    const labelR = $('.slider__label--r', slider);
    let sweep = null;
    const setPos = (v) => {
      const pos = Math.max(0, Math.min(100, v));
      const r = Math.round(pos);
      slider.style.setProperty('--pos', `${pos}%`);
      range.value = r;
      labelL.classList.toggle('off', pos < 22);
      labelR.classList.toggle('off', pos > 78);
      range.setAttribute('aria-valuetext', r >= 98 ? 'Template fully shown' : r <= 2 ? 'Custom site fully shown' : `${r}% template, ${100 - r}% custom`);
    };
    const stopSweep = () => { if (sweep) { sweep.kill(); sweep = null; } };
    const fromPointer = (e) => { const b = frame.getBoundingClientRect(); setPos(((e.clientX - b.left) / b.width) * 100); };
    let dragging = false;
    frame.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      stopSweep(); dragging = true; frame.classList.add('dragging');
      frame.setPointerCapture(e.pointerId); fromPointer(e);
    });
    frame.addEventListener('pointermove', (e) => { if (dragging) fromPointer(e); });
    const endDrag = () => { dragging = false; frame.classList.remove('dragging'); };
    frame.addEventListener('pointerup', endDrag);
    frame.addEventListener('pointercancel', endDrag);
    range.addEventListener('input', () => { stopSweep(); setPos(+range.value); });
    setPos(100);
    const runSweep = () => {
      if (!fx) { setPos(50); return; }
      const o = { v: 100 };
      sweep = gsap.timeline({ delay: 0.3, onUpdate: () => setPos(o.v), onComplete: () => { sweep = null; } })
        .to(o, { v: 8, duration: 1.6, ease: 'power2.inOut' })
        .to(o, { v: 50, duration: 0.9, ease: 'power3.out' });
    };
    if ('IntersectionObserver' in window) {
      const sio = new IntersectionObserver(([e]) => { if (e.isIntersecting) { sio.disconnect(); runSweep(); } }, { threshold: 0.5 });
      sio.observe(frame);
    } else setPos(50);
  })();

  /* ---------- FAQ accordion ---------- */
  $$('.acc__btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.acc');
      const open = !item.classList.contains('open');
      item.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
      if (fx) setTimeout(() => ScrollTrigger.refresh(), 500);
    });
  });

  /* ---------- Quote form ---------- */
  const form = $('#qform');
  const card = $('.form-card');
  const success = $('.qsuccess', card);
  const failure = $('.qerror', card);
  const status = $('.qform__status', form);
  const MAIL = 'surabhisaste22@gmail.com';
  const rules = {
    name: (v) => v.trim().length >= 2 || 'Please enter your name.',
    business: (v) => v.trim().length >= 2 || 'Please enter your business name.',
    trade: (v) => !!v || 'Please choose your trade.',
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || 'Please enter a valid email so I can reply.'
  };
  const check = (field) => {
    const res = rules[field.name](field.value);
    const wrap = field.closest('.field');
    const ok = res === true;
    wrap.classList.toggle('invalid', !ok);
    field.setAttribute('aria-invalid', String(!ok));
    $('.field__err', wrap).textContent = ok ? '' : res;
    return ok;
  };
  Object.keys(rules).forEach((name) => {
    const f = form.elements[name];
    f.addEventListener('blur', () => { if (f.value || f.dataset.touched) check(f); f.dataset.touched = '1'; });
    f.addEventListener('input', () => { if (f.closest('.field').classList.contains('invalid')) check(f); });
    f.addEventListener('change', () => { if (f.tagName === 'SELECT') check(f); });
  });
  const mailtoFromForm = () => {
    const d = new FormData(form);
    const body = [
      `Name: ${d.get('name') || ''}`, `Business: ${d.get('business') || ''}`, `Trade: ${d.get('trade') || ''}`,
      `Phone: ${d.get('phone') || ''}`, `Email: ${d.get('email') || ''}`, `Current website: ${d.get('current_website') || ''}`,
      '', `${d.get('message') || ''}`
    ].join('\n');
    return `mailto:${MAIL}?subject=${encodeURIComponent('Website quote request')}&body=${encodeURIComponent(body)}`;
  };
  const showPanel = (panel) => {
    form.hidden = true;
    panel.hidden = false;
    panel.focus({ preventScroll: true });
    if (fx) { ScrollTrigger.refresh(); gsap.fromTo(panel, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }); }
  };
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.textContent = '';
    if (form.elements.botcheck.checked) return;
    const fields = Object.keys(rules).map((n) => form.elements[n]);
    const results = fields.map(check);
    if (results.includes(false)) {
      fields[results.indexOf(false)].focus();
      status.textContent = 'Please fix the highlighted fields.';
      return;
    }
    $('#qerror-mailto').href = mailtoFromForm();
    const key = form.elements.access_key.value;
    if (!key || key.startsWith('YOUR_')) { showPanel(failure); return; } // endpoint not configured yet
    form.classList.add('sending');
    const btn = $('.qform__submit', form);
    btn.disabled = true;
    try {
      const data = Object.fromEntries(new FormData(form));
      data.replyto = data.email;
      const res = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data)
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success !== false) { form.reset(); showPanel(success); } else showPanel(failure);
    } catch (err) {
      showPanel(failure);
    } finally {
      form.classList.remove('sending');
      btn.disabled = false;
    }
  });
  $('.qerror__retry').addEventListener('click', () => {
    failure.hidden = true;
    form.hidden = false;
    form.elements.name.focus();
    if (fx) ScrollTrigger.refresh();
  });
})();
