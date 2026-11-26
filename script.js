// ---------- Connecting-dots hero background ----------
(() => {
  const canvas = document.querySelector('.hero__canvas');
  const ctx = canvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const COLORS = ['#ff4d5a', '#51a2e9', '#fafafa'];
  const LINK_DIST = 120;
  const mouse = { x: -9999, y: -9999 };
  let dots = [];
  let w, h, dpr;

  function resize() {
    dpr = window.devicePixelRatio || 1;
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(140, Math.floor((w * h) / 11000));
    dots = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      r: Math.random() * 1.6 + 0.8,
      c: COLORS[Math.floor(Math.random() * COLORS.length)],
    }));
  }

  function frame() {
    ctx.clearRect(0, 0, w, h);
    for (const d of dots) {
      d.x += d.vx;
      d.y += d.vy;
      if (d.x < 0 || d.x > w) d.vx *= -1;
      if (d.y < 0 || d.y > h) d.vy *= -1;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = d.c;
      ctx.fill();
    }
    // Links between nearby dots, but only those near the cursor (like a flashlight)
    for (let i = 0; i < dots.length; i++) {
      const a = dots[i];
      const nearMouse = Math.hypot(a.x - mouse.x, a.y - mouse.y) < 220;
      for (let j = i + 1; j < dots.length; j++) {
        const b = dots[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < LINK_DIST) {
          const alpha = (1 - dist / LINK_DIST) * (nearMouse ? 0.8 : 0.18);
          ctx.strokeStyle = `rgba(250,250,250,${alpha})`;
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
    if (!reduceMotion) requestAnimationFrame(frame);
  }

  const hero = document.querySelector('.hero');
  hero.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left;
    mouse.y = e.clientY - r.top;
  });
  hero.addEventListener('mouseleave', () => { mouse.x = mouse.y = -9999; });
  window.addEventListener('resize', resize);
  resize();
  frame();
})();

// ---------- Scroll reveal ----------
(() => {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  // Stagger the skill tiles
  document.querySelectorAll('.skill').forEach((el, i) => {
    el.style.transitionDelay = `${i * 70}ms`;
  });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
})();

// ---------- Active nav link ----------
(() => {
  const links = [...document.querySelectorAll('.nav__link')];
  const sections = links.map((l) => document.querySelector(l.getAttribute('href')));
  const update = () => {
    const y = window.scrollY + window.innerHeight * 0.35;
    let current = 0;
    sections.forEach((s, i) => { if (s.offsetTop <= y) current = i; });
    links.forEach((l, i) => l.classList.toggle('is-active', i === current));
  };
  window.addEventListener('scroll', update, { passive: true });
  update();
})();

// ---------- Contact form (opens the visitor's mail app; no backend needed) ----------
(() => {
  const CONTACT_EMAIL = 'rohatretki@icloud.com';
  const form = document.querySelector('.contact__form');
  const error = form.querySelector('.contact__error');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const { name, email, message } = form.elements;
    [name, email, message].forEach((f) => f.classList.remove('is-invalid'));

    let msg = '';
    if (!name.value.trim()) { msg = 'Please enter your name.'; name.classList.add('is-invalid'); }
    else if (!/^\S+@\S+\.\S+$/.test(email.value)) { msg = 'Please enter a valid email.'; email.classList.add('is-invalid'); }
    else if (!message.value.trim()) { msg = 'Please enter a message.'; message.classList.add('is-invalid'); }
    error.textContent = msg;
    if (msg) return;

    const subject = encodeURIComponent(`Portfolio message from ${name.value.trim()}`);
    const body = encodeURIComponent(`${message.value.trim()}\n\n${name.value.trim()}\n${email.value.trim()}`);
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  });
})();

document.querySelector('.year').textContent = new Date().getFullYear();
