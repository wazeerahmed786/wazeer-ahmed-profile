(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  document.body.classList.add('loading');
  $('#year').textContent = new Date().getFullYear();

  /* ---------- Preloader ---------- */
  const loader = $('#loader');
  const bar = $('.loader-bar span');
  const count = $('#loaderCount');
  let p = 0;
  const tick = setInterval(() => {
    p = Math.min(100, p + Math.random() * 18 + 6);
    bar.style.width = p + '%';
    count.textContent = Math.floor(p) + '%';
    if (p >= 100) {
      clearInterval(tick);
      setTimeout(() => {
        loader.classList.add('done');
        document.body.classList.remove('loading');
        document.body.classList.add('ready');
        startTyping();
      }, 250);
    }
  }, reduced ? 10 : 90);

  /* ---------- Typewriter ---------- */
  const roles = ['Senior React Native Developer', 'Mobile App Engineer', 'iOS & Android Builder', 'Team Lead & Mentor'];
  const typed = $('#typed');
  function startTyping() {
    let r = 0, i = 0, del = false;
    const step = () => {
      const word = roles[r];
      typed.textContent = word.slice(0, i);
      if (!del && i < word.length) i++;
      else if (!del) { del = true; return setTimeout(step, 1800); }
      else if (i > 0) i--;
      else { del = false; r = (r + 1) % roles.length; }
      setTimeout(step, del ? 35 : 70);
    };
    step();
  }

  /* ---------- Scroll reveal ---------- */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      $$('.bar i', e.target).forEach((b) => b.style.setProperty('--w', b.dataset.w + '%'));
      $$('.counter', e.target).forEach(runCounter);
      io.unobserve(e.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
  $$('.reveal').forEach((el) => io.observe(el));

  function runCounter(el) {
    if (el.dataset.done) return;
    el.dataset.done = 1;
    const to = +el.dataset.to, suffix = el.dataset.suffix || '';
    const start = performance.now(), dur = 1600;
    const frame = (t) => {
      const k = Math.min(1, (t - start) / dur);
      el.textContent = Math.round(to * (1 - Math.pow(1 - k, 4))) + suffix;
      if (k < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  /* ---------- Nav, progress, timeline ---------- */
  const nav = $('#nav'), progress = $('#scrollProgress'), fill = $('#timelineFill'), timeline = $('#timeline');
  const links = $$('.nav-links a');
  const sections = links.map((a) => $(a.getAttribute('href')));
  const onScroll = () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = (y / h) * 100 + '%';
    nav.classList.toggle('scrolled', y > 40);
    const r = timeline.getBoundingClientRect();
    const k = Math.min(1, Math.max(0, (innerHeight * 0.7 - r.top) / r.height));
    fill.style.height = k * 100 + '%';
    let current = -1;
    sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * 0.4) current = i; });
    links.forEach((a, i) => a.classList.toggle('active', i === current));
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const burger = $('#burger'), navLinks = $('#navLinks');
  burger.addEventListener('click', () => { burger.classList.toggle('open'); navLinks.classList.toggle('open'); });
  links.forEach((a) => a.addEventListener('click', () => { burger.classList.remove('open'); navLinks.classList.remove('open'); }));

  /* ---------- Auto slideshows ---------- */
  $$('[data-autoslide]').forEach((wrap, n) => {
    const imgs = $$('img', wrap);
    let i = 0;
    imgs[0].classList.add('on');
    if (imgs.length < 2 || reduced) return;
    setTimeout(() => setInterval(() => {
      imgs[i].classList.remove('on');
      i = (i + 1) % imgs.length;
      imgs[i].classList.add('on');
    }, 3200), n * 600);
  });

  /* ---------- Project filters ---------- */
  const filterBtns = $$('#filters button'), glider = $('#glider');
  const moveGlider = (btn) => { glider.style.left = btn.offsetLeft + 'px'; glider.style.width = btn.offsetWidth + 'px'; };
  const activeBtn = () => $('#filters button.active');
  requestAnimationFrame(() => moveGlider(activeBtn()));
  addEventListener('resize', () => moveGlider(activeBtn()));
  document.fonts && document.fonts.ready.then(() => moveGlider(activeBtn()));
  filterBtns.forEach((btn) => btn.addEventListener('click', () => {
    filterBtns.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    moveGlider(btn);
    btn.parentElement.scrollTo({ left: btn.offsetLeft - 20, behavior: 'smooth' });
    const f = btn.dataset.f;
    $$('.project').forEach((p) => {
      const show = f === 'all' || p.dataset.cat === f;
      p.classList.toggle('hide', !show);
      if (show) {
        p.classList.remove('in');
        requestAnimationFrame(() => requestAnimationFrame(() => p.classList.add('in')));
      }
    });
  }));

  if (!finePointer || reduced) { startParticles(); return; }

  /* ---------- Custom cursor ---------- */
  const dot = $('#cursorDot'), ring = $('#cursorRing');
  let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
  addEventListener('mousemove', (e) => { mx = e.clientX; my = e.clientY; dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`; });
  (function loop() {
    rx += (mx - rx) * 0.15; ry += (my - ry) * 0.15;
    ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
    requestAnimationFrame(loop);
  })();
  $$('a, button, .tilt').forEach((el) => {
    el.addEventListener('mouseenter', () => ring.classList.add('hover'));
    el.addEventListener('mouseleave', () => ring.classList.remove('hover'));
  });

  /* ---------- Magnetic buttons ---------- */
  $$('.magnetic').forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      el.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
    });
    el.addEventListener('mouseleave', () => { el.style.transform = ''; });
  });

  /* ---------- 3D tilt ---------- */
  $$('.tilt').forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = `perspective(1000px) rotateY(${px * 10}deg) rotateX(${-py * 10}deg) scale(1.02)`;
    });
    el.addEventListener('mouseleave', () => { el.style.transition = 'transform .7s cubic-bezier(.22,1,.36,1)'; el.style.transform = ''; setTimeout(() => (el.style.transition = ''), 700); });
  });

  /* ---------- Spotlight on cards ---------- */
  $$('.glass-card, .skill-card, .contact-card').forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', e.clientX - r.left + 'px');
      el.style.setProperty('--my', e.clientY - r.top + 'px');
    });
  });

  /* ---------- Parallax blobs ---------- */
  const blobs = $$('.blob');
  addEventListener('mousemove', (e) => {
    const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
    blobs.forEach((b, i) => (b.style.translate = `${x * (i + 1) * 30}px ${y * (i + 1) * 30}px`));
  });

  startParticles();

  /* ---------- Particle constellation ---------- */
  function startParticles() {
    const c = $('#particles'), ctx = c.getContext('2d');
    let w, h, pts;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const resize = () => {
      w = c.width = innerWidth * dpr; h = c.height = innerHeight * dpr;
      c.style.width = innerWidth + 'px'; c.style.height = innerHeight + 'px';
      const n = Math.min(90, Math.floor((innerWidth * innerHeight) / 18000));
      pts = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.3 * dpr, vy: (Math.random() - 0.5) * 0.3 * dpr }));
    };
    resize();
    addEventListener('resize', resize);
    let mouse = { x: -9999, y: -9999 };
    addEventListener('mousemove', (e) => { mouse = { x: e.clientX * dpr, y: e.clientY * dpr }; });
    const link = 130 * dpr;
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of pts) {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
        if (d < 120 * dpr) { p.x += dx / d; p.y += dy / d; }
        ctx.fillStyle = 'rgba(200,190,255,.6)';
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.3 * dpr, 0, Math.PI * 2); ctx.fill();
      }
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
        const a = pts[i], b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < link) {
          ctx.strokeStyle = `rgba(139,92,246,${(1 - d / link) * 0.25})`;
          ctx.lineWidth = dpr * 0.7;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      if (!reduced) requestAnimationFrame(draw);
    };
    draw();
  }
})();
