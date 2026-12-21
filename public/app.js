(() => {
  const THEMES = { cyber: ['#38bdf8', '#a855f7', '#f472b6'], sunset: ['#fb7185', '#f97316', '#facc15'], aurora: ['#34d399', '#2dd4bf', '#818cf8'], solar: ['#facc15', '#fb923c', '#f59e0b'] };
  const TKEYS = Object.keys(THEMES), MODES = ['float', 'gravity', 'orbit'];
  const MSGS = [['Prism Surge', 'Particles synchronized across the viewport.'], ['Pulse Wave', 'Shockwave ring emitted from center stage.'], ['Chroma Shift', 'Theme CSS variables updated live.'], ['Overdrive', 'Reach 100% energy to trigger a super-burst.']];
  const cv = document.getElementById('fx'), ctx = cv.getContext('2d');
  const $ = (id) => document.getElementById(id);
  let ti = 0, mi = 0, bursts = 0, energy = 0, cards = 0, pts = [], waves = [], tt;
  const resize = () => { cv.width = innerWidth; cv.height = innerHeight; };
  resize(); addEventListener('resize', resize);
  const notify = (m) => { const el = $('toast'); el.textContent = m; el.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('on'), 1800); };
  const ripple = (btn, e) => { const r = btn.getBoundingClientRect(), d = document.createElement('span'), s = Math.max(r.width, r.height); d.className = 'rip'; d.style.cssText = `width:${s}px;height:${s}px;left:${(e ? e.clientX - r.left : r.width / 2) - s / 2}px;top:${(e ? e.clientY - r.top : r.height / 2) - s / 2}px`; btn.appendChild(d); setTimeout(() => d.remove(), 550); };
  const burst = (x, y, n = 34) => { bursts++; $('n-bursts').textContent = bursts; const pal = THEMES[TKEYS[ti]]; for (let i = 0; i < n; i++) { const a = Math.PI * 2 * i / n + Math.random() * .2, sp = 2 + Math.random() * 5; pts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 3 + Math.random() * 4, c: pal[i % pal.length], a: 1 }); } };
  const wave = (x, y) => waves.push({ x, y, r: 10, a: .9, c: THEMES[TKEYS[ti]][0] });
  const pulse = () => { document.body.classList.remove('pulse'); void document.body.offsetWidth; document.body.classList.add('pulse'); wave(cv.width / 2, cv.height / 2); };
  const charge = (d) => { energy += d; if (energy >= 100) { energy = 0; burst(cv.width / 2, cv.height / 2, 72); pulse(); notify('Overdrive Super-Burst!'); } $('fill').style.width = `${energy}%`; $('bar').setAttribute('aria-valuenow', String(energy)); };
  const spawn = () => { const [t, b] = MSGS[cards++ % MSGS.length], el = document.createElement('article'); el.className = 'card'; const h = document.createElement('h3'), p = document.createElement('p'); h.textContent = t; p.textContent = b; el.append(h, p); $('cards').prepend(el); if ($('cards').children.length > 6) $('cards').lastElementChild.remove(); };
  const act = {
    burst: (e) => { burst(e ? e.clientX : cv.width / 2, e ? e.clientY : cv.height / 2); charge(15); notify('Particle burst!'); },
    wave: (e) => { wave(e ? e.clientX : cv.width / 2, e ? e.clientY : cv.height / 2); charge(10); notify('Shockwave!'); },
    theme: () => { ti = (ti + 1) % TKEYS.length; const k = TKEYS[ti]; document.documentElement.dataset.theme = k; $('n-theme').textContent = k; burst(cv.width / 2, cv.height / 3, 24); notify(`Theme: ${k}`); },
    mode: () => { mi = (mi + 1) % MODES.length; $('n-mode').textContent = MODES[mi]; notify(`Physics: ${MODES[mi]}`); },
    charge: () => { charge(25); burst(cv.width / 2, cv.height / 2, 18); },
    card: () => { spawn(); charge(10); notify('Card spawned!'); },
    pulse: () => { pulse(); charge(15); notify('Screen pulse!'); },
    clear: () => { pts = []; waves = []; $('cards').innerHTML = ''; energy = 0; $('fill').style.width = '0%'; $('bar').setAttribute('aria-valuenow', '0'); notify('Stage cleared'); }
  };
  document.querySelectorAll('.btn').forEach((b) => b.addEventListener('click', (e) => { ripple(b, e); act[b.dataset.act]?.(e); }));
  document.addEventListener('click', (e) => { if (!e.target.closest('button')) { burst(e.clientX, e.clientY, 20); wave(e.clientX, e.clientY); } });
  const keys = { b: 'burst', s: 'wave', t: 'theme', p: 'mode', c: 'charge', k: 'card', m: 'pulse', r: 'clear' };
  document.addEventListener('keydown', (e) => { const a = keys[e.key.toLowerCase()]; if (a) document.querySelector(`[data-act="${a}"]`)?.click(); });
  const loop = () => {
    ctx.clearRect(0, 0, cv.width, cv.height);
    const m = MODES[mi];
    pts = pts.filter((p) => p.a > .02);
    for (const p of pts) {
      if (m === 'gravity') { p.vy += .2; p.vx *= .99; } else if (m === 'orbit') { const dx = cv.width / 2 - p.x, dy = cv.height / 2 - p.y, d = Math.max(Math.hypot(dx, dy), 24); p.vx = (p.vx + dx / d * .25 - dy / d * .2) * .96; p.vy = (p.vy + dy / d * .25 + dx / d * .2) * .96; } else { p.vx *= .985; p.vy *= .985; }
      p.x += p.vx; p.y += p.vy; p.a -= .015;
      ctx.globalAlpha = Math.max(0, p.a); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    waves = waves.filter((w) => w.a > .02);
    for (const w of waves) { ctx.globalAlpha = w.a; ctx.strokeStyle = w.c; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2); ctx.stroke(); w.r += 7; w.a *= .93; }
    ctx.globalAlpha = 1; requestAnimationFrame(loop);
  };
  loop();
})();
