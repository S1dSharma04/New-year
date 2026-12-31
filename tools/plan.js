// Works out who parks where and drives which path, with no two cars ever touching. Writes ../moves.js.
// Run: node tools/plan.js
const { CARS, specOf } = require('../cars.js'); const fs = require('fs'), path = require('path');
const ROW = 10.2, VX = 4.7, R = 6.5, ACC = 5, VMAX = 17, DT = .1, H = Math.PI / 2;
const SEG = { t: [[-2.9, -ROW, 0], [2.9, -ROW, 0]], m: [[-2.9, 0, 0], [2.9, 0, 0]], b: [[-2.9, ROW, 0], [2.9, ROW, 0]],
  ur: [[VX, -5.1, H]], lr: [[VX, 5.1, H]], ul: [[-VX, -5.1, H]], ll: [[-VX, 5.1, H]],
  l3: [-5.85, 0, 5.85].map(z => [-VX, z, H]), r3: [-5.85, 0, 5.85].map(z => [VX, z, H]) };
const DIG = { 2: ['t', 'ur', 'm', 'll', 'b'], 0: ['t', 'l3', 'r3', 'b'], 6: ['t', 'ul', 'm', 'll', 'lr', 'b'], 7: ['t', 'r3'] };
const LAY = { wide: { c: [[-26.5, 0], [-9, 0], [9, 0], [26.5, 0]], bx: 39, bz: 42 }, tall: { c: [[-8.3, -14], [8.3, -14], [-8.3, 14], [8.3, 14]], bx: 25, bz: 58 } };
let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const shuffle = a => { for (let i = a.length; i > 1;) { const j = rnd() * i-- | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
function pose(p, s) { // p=[x,z,h,d0,turn], s = distance travelled from the slot
  let [x, z, h, d0, th] = p, d = Math.min(s, d0); x += Math.cos(h) * d; z += Math.sin(h) * d; s -= d;
  if (s > 0 && th) { const g = Math.sign(th), a = Math.min(s / R, Math.abs(th)) * g;
    x += R * g * (Math.sin(h + a) - Math.sin(h)); z -= R * g * (Math.cos(h + a) - Math.cos(h)); h += a; s -= Math.abs(a) * R; }
  if (s > 0) { x += Math.cos(h) * s; z += Math.sin(h) * s; } return [x, z, h]; }
const dist = t => t <= 0 ? 0 : t < VMAX / ACC ? ACC * t * t / 2 : VMAX * t - VMAX * VMAX / ACC / 2;
function hit(a, sa, b, sb, m) { const dx = b[0] - a[0], dz = b[1] - a[1]; if (dx * dx + dz * dz > 36) return false;
  const A = [sa[0] / 2 + m, sa[1] / 2 + m], B = [sb[0] / 2 + m, sb[1] / 2 + m], c = Math.abs(Math.cos(a[2] - b[2])), s = Math.abs(Math.sin(a[2] - b[2]));
  const pr = (h, k) => Math.abs(dx * Math.cos(h + k) + dz * Math.sin(h + k));
  return pr(a[2], 0) < A[0] + B[0] * c + B[1] * s && pr(a[2], H) < A[1] + B[0] * s + B[1] * c && pr(b[2], 0) < B[0] + A[0] * c + A[1] * s && pr(b[2], H) < B[1] + A[0] * s + A[1] * c; }
const M = .12;
function plan(lay, year, fixed) { // fixed: the departures these arrivals must match (same slot, same way round)
  const { c, bx, bz } = LAY[lay]; let slots = [];
  String(year).split('').forEach((d, i) => DIG[d].forEach(k => SEG[k].forEach(s => slots.push([s[0] + c[i][0], s[1] + c[i][1], s[2]]))));
  if (slots.length !== CARS[year].length) throw Error(`${year}: ${slots.length} slots, ${CARS[year].length} cars`);
  shuffle(slots); const put = {}; CARS[year].forEach((q, i) => { if (q[1] === 'pickup') { const j = slots.findIndex(s => s[2] === 0); put[i] = slots.splice(j, 1)[0]; } });
  let left = CARS[year].map((q, i) => ({ i, slot: put[i] || slots.pop(), sz: (s => [s.L, s.W])(specOf(q)) })); const done = []; if (fixed) for (const q of left) { const e = fixed.cars.find(e => e.i === q.i); q.slot = e.p.slice(0, 3); }
  for (const q of left) { q.opt = []; for (const f of [0, Math.PI]) for (const d0 of [.6, 2, 4, 6, 9, 13, 18, 24, 30, 36, 42, 48]) for (const th of [0, H, -H, H / 2, -H / 2]) { if (!th && d0 > 1) continue;
    const p = [q.slot[0], q.slot[1], q.slot[2] + f, d0, th], run = []; let t = 0, w; do { w = pose(p, dist(t)); run.push(w); t += DT; } while (Math.abs(w[0]) < bx && Math.abs(w[1]) < bz); if (Math.abs(w[1]) >= bz) q.opt.push({ p, run, pen: fixed && !f ? 30 : 0 }); } }
  while (left.length) { let best;
    for (const q of left) for (const o of q.opt) {
      if (left.some(r => r !== q && o.run.some(w => hit(w, q.sz, r.slot, r.sz, M)))) continue;
      for (let t0 = 0; t0 < 90; t0++) { if (best && t0 + o.run.length * .25 + o.pen >= best.cost) break;
        const bad = done.some(e => { for (let k = 0; k < o.run.length; k++) { const j = k + t0 - e.t0; if (j >= e.run.length) return false; if (hit(o.run[k], q.sz, e.run[Math.max(0, j)], e.sz, M)) return true; }
          return false; });
        if (!bad) { best = { q, ...o, t0, cost: t0 + o.run.length * .25 + o.pen + rnd() * 2 }; break; } } }
    if (!best) return null; done.push({ i: best.q.i, sz: best.q.sz, p: best.p, run: best.run, t0: best.t0 }); left = left.filter(q => q !== best.q); }
  return { cars: done, len: Math.max(...done.map(e => e.t0 + e.run.length)) }; }
function several(lay, year, fixed) { const r = []; for (let k = 0; k < (fixed ? 3 : 7); k++) { seed = 11 + k * 977; for (let i = 0; i < 5; i++) rnd(); const p = plan(lay, year, fixed); if (p) r.push(p); } return r; }
const lay = process.argv[2];
if (!lay) { // run both layouts at the same time, then merge
  const { execFile } = require('child_process');
  Promise.all(Object.keys(LAY).map(l => new Promise((ok, no) => execFile('node', [__filename, l], { maxBuffer: 1e8 }, (e, o, er) => { if (e) no(e); else { process.stdout.write(er); ok([l, JSON.parse(o)]); } }))))
    .then(r => fs.writeFileSync(path.join(__dirname, '../moves.js'), '// Made by tools/plan.js. Each move: [car, x, z, heading, straight, turn, start time]\nconst MOVES = ' + JSON.stringify(Object.fromEntries(r)).replace(/(\]\]?,)/g, '$1\n') + ';\n'));
} else {
  let outs = several(lay, 2026).map(o => { const e = several(lay, 2026, o).sort((a, b) => a.len - b.len)[0]; if (e) o.ent = e; return o; }).filter(o => o.ent).slice(0, 8); console.error(lay, outs.length, 'ways'); const inns = several(lay, 2027); let out, inn;
  // An arrival is a departure played backwards: car k is on the road during local steps [len-t0-n, len-t0].
  const at = (e, T, off) => { const j = inn.len - (T - off) - e.t0; if (j >= e.run.length) return null; const w = e.run[Math.max(0, j)]; return [w[0], w[1], w[2] + Math.PI]; };
  const clash = off => { for (let T = 0; T <= out.len; T++) for (const a of out.cars) { const j = T - a.t0; if (j >= a.run.length) continue; const wa = a.run[Math.max(0, j)];
    for (const b of inn.cars) { const wb = at(b, T, off); if (wb && hit(wa, a.sz, wb, b.sz, M)) return true; } } return false; };
  let off = 1e9, pick; for (const o of outs) for (const n of inns) { out = o; inn = n; let f = 0; while (clash(f)) f++; if (f + n.len < off + (pick ? pick[1].len : 0)) { off = f; pick = [o, n]; } } [out, inn] = pick;
  const ent = out.ent;
  let worst = 0; for (const s of [ent, out, inn]) for (let T = 0; T <= s.len; T++) for (let a = 0; a < s.cars.length; a++) for (let b = 0; b < a; b++) { const A = s.cars[a], B = s.cars[b], ja = T - A.t0, jb = T - B.t0; if (ja < A.run.length && jb < B.run.length && hit(A.run[Math.max(0, ja)], A.sz, B.run[Math.max(0, jb)], B.sz, 0)) worst++; }
  console.error(`${lay}: ${ent.cars.filter(e => Math.cos(e.p[2] - out.cars.find(o => o.i === e.i).p[2]) > 0).length} reverse out, 2026 arriving ${ent.len * DT}s, leaving ${out.len * DT}s, arriving ${inn.len * DT}s starting at ${off * DT}s, overlaps ${worst}`);
  const f = s => s.cars.map(e => [e.i, ...e.p.map(v => +v.toFixed(4)), +(e.t0 * DT).toFixed(1)]);
  console.log(JSON.stringify({ ent: f(ent), entLen: +(ent.len * DT).toFixed(1), out: f(out), in: f(inn), outLen: +(out.len * DT).toFixed(1), inLen: +(inn.len * DT).toFixed(1), off: +(off * DT).toFixed(1) }));
}
