// Page motion: loading intro, countdown to midnight, moving letters, sparkler trail, confetti
(() => {
  const $ = i => document.getElementById(i), show = $('show'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, pick = a => a[Math.random() * a.length | 0];
  // Letters drop in one by one
  for (const h of document.querySelectorAll('#wish h1,#wish .yr,#wish .from')) { const t = h.textContent; h.setAttribute('role', 'text'); h.setAttribute('aria-label', t); h.textContent = ''; let i = 0; for (const w of t.split(' ')) { const b = document.createElement('span'); b.className = 'w'; b.ariaHidden = 'true'; for (const c of w) { const s = document.createElement('span'); s.className = 'l'; s.style.setProperty('--i', i++); s.textContent = c; b.append(s); } h.append(b, ' '); } }
  requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => { document.body.classList.add('go'); setTimeout(() => $('load')?.remove(), 1200); }, calm ? 0 : 500)));
  // Sparks drawn over the show
  const cv = $('fx'), g = cv.getContext('2d'); let parts = [], run = false, last = 0;
  const size = () => { const r = Math.min(devicePixelRatio || 1, 1.5); cv.width = show.clientWidth * r; cv.height = show.clientHeight * r; g.setTransform(r, 0, 0, r, 0, 0); }; new ResizeObserver(size).observe(show); size();
  const COL = ['#ff4a36', '#ffd27a', '#7fd6ff', '#ff8ad4', '#9dff9a', '#fff3d6'];
  function add(p) { if (parts.length < 420) parts.push(p); if (!run) { run = true; last = performance.now(); requestAnimationFrame(tick); } }
  function tick(now) { const dt = Math.min(.04, (now - last) / 1000); last = now; g.clearRect(0, 0, cv.width, cv.height); parts = parts.filter(p => (p.t += dt) < p.life && p.y < show.clientHeight + 30);
    for (const p of parts) { const a = 1 - p.t / p.life; p.vy += p.g * dt; p.vx *= 1 - p.drag * dt; p.vy *= 1 - p.drag * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.paper) { p.x += Math.sin(p.t * 5 + p.r) * 26 * dt; g.globalCompositeOperation = 'source-over'; g.globalAlpha = Math.min(1, a * 3); g.save(); g.translate(p.x, p.y); g.rotate(p.r + p.t * p.spin); g.scale(1, Math.cos(p.t * p.spin * 1.7 + p.r)); g.fillStyle = p.c; g.fillRect(-p.s, -p.s * .45, p.s * 2, p.s * .9); g.restore(); } else { g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.strokeStyle = p.c; g.lineWidth = p.s * a; g.lineCap = 'round'; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * .035, p.y - p.vy * .035); g.stroke(); } }
    g.globalAlpha = 1; if (parts.length) requestAnimationFrame(tick); else { run = false; g.clearRect(0, 0, cv.width, cv.height); } }
  const spark = (x, y, n, v) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, s = v * (.25 + Math.random()); add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: 260, drag: 1.6, t: 0, life: .35 + Math.random() * .6, s: 1 + Math.random() * 1.8, c: Math.random() < .7 ? '#ffca70' : '#fff4dc' }); } };
  function confetti() { if (calm) return; const w = show.clientWidth, h = show.clientHeight, k = w < 600 ? 45 : 90; for (const side of [0, 1]) for (let i = 0; i < k; i++) { const a = -Math.PI / 2 + (side ? -1 : 1) * (.15 + Math.random() * .75), v = h * (.7 + Math.random() * 1.1); add({ paper: 1, x: side ? w + 10 : -10, y: h * .82, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: h * .55, drag: 1.1, t: 0, life: 3.5 + Math.random() * 2.5, s: 3.5 + Math.random() * 4, r: Math.random() * 6, spin: 3 + Math.random() * 6, c: pick(COL) }); } }
  let mx = 0, my = 0; const at = e => { const r = show.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top, r]; };
  show.addEventListener('pointermove', e => { const [x, y, r] = at(e); if (e.pointerType === 'mouse' && self.NewYear) NewYear.look(x / r.width * 2 - 1, y / r.height * 2 - 1); if (!calm && Math.hypot(x - mx, y - my) > 9) { mx = x; my = y; spark(x, y, 2, 70); } });
  show.addEventListener('pointerdown', e => { if (calm) return; const [x, y] = at(e); spark(x, y, 26, 260); const b = e.target.closest('button,.btn'); if (b) { const q = b.getBoundingClientRect(), i = document.createElement('i'); i.className = 'rip'; i.style.left = e.clientX - q.left + 'px'; i.style.top = e.clientY - q.top + 'px'; b.append(i); setTimeout(() => i.remove(), 700); } });
  // Watches the show: confetti at the start of the party and on reaching the side view
  let lit = false, side = false; new MutationObserver(() => { const a = show.classList.contains('lit'), b = show.classList.contains('final'); if (a && !lit) setTimeout(confetti, 500); if (b && !side) confetti(); lit = a; side = b; }).observe(show, { attributeFilter: ['class'] });
  const cap = $('cap'); let was = cap.textContent; new MutationObserver(() => { if (cap.textContent === was) return; was = cap.textContent; if (!calm) cap.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(.1,.7,.2,1)' }); }).observe(cap, { childList: true, characterData: true, subtree: true });
  new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { $('end').classList.add('in'); o.disconnect(); } }, { threshold: .1 }).observe($('end'));
  // Countdown to midnight on the visitor's own clock
  const box = $('count'), big = $('big'); let goal = new Date(2027, 0, 1).getTime(), shown = '', armed = Date.now() < goal;
  function count() { const s = Math.ceil((goal - Date.now()) / 1000); if (!armed) { box.hidden = true; return; }
    if (s <= 0) { armed = false; box.hidden = true; big.textContent = '2027'; big.className = 'hit last'; setTimeout(() => { big.className = ''; }, 2600); self.NewYear?.midnight(); confetti(); setTimeout(confetti, 1400); return; }
    const d = s / 86400 | 0, t = (d ? d + 'd ' : '') + [s / 3600 % 24 | 0, s / 60 % 60 | 0, s % 60].map(v => String(v).padStart(2, '0')).join(':'); if (t === shown) return;
    const o = box.querySelector('b'); box.hidden = false; if (shown.length !== t.length) { o.textContent = ''; for (const c of t) { const e = document.createElement('span'); e.textContent = c; if (c === ':') e.className = 'c'; o.append(e); } } else [...t].forEach((c, i) => { const e = o.children[i]; if (e.textContent !== c) { e.textContent = c; if (!calm) e.animate([{ transform: 'translateY(-60%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'ease-out' }); } }); shown = t;
    if (s <= 10) { big.textContent = s; big.className = ''; void big.offsetWidth; big.className = 'hit'; } }
  setInterval(count, 200); count();
  self.PageFX = { confetti, set goal(v) { goal = v; armed = true; } }; // used for testing
})();
