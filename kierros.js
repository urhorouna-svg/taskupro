// Kierroksen seuranta: kenttäkartta, sijainnin tulkinta ja reiän tulos. Ei käyttöliittymää, toimii myös Nodessa.
(root => {
  const KY = 111132, kx = lat => Math.cos(lat * Math.PI / 180) * 111320;
  const dist = (a, b) => Math.hypot((a[1] - b[1]) * kx(a[0]), (a[0] - b[0]) * KY);
  const dec = d => { let a = 0, b = 0; const o = []; for (let i = 0; i < d.length; i += 2) o.push([(a += d[i]) / 1e5, (b += d[i + 1]) / 1e5]); return o; };
  const inside = (p, g) => { let c = false; for (let i = 0, j = g.length - 1; i < g.length; j = i++) if ((g[i][0] > p[0]) !== (g[j][0] > p[0]) && p[1] < (g[j][1] - g[i][1]) * (p[0] - g[i][0]) / (g[j][0] - g[i][0]) + g[i][1]) c = !c; return c; };
  const seg = (p, a, b) => { const k = kx(p[0]), ax = (a[1] - p[1]) * k, ay = (a[0] - p[0]) * KY, dx = (b[1] - a[1]) * k, dy = (b[0] - a[0]) * KY, t = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(ax + t * dx, ay + t * dy); };
  const edge = (p, g) => { if (inside(p, g)) return 0; let m = 1e9; for (let i = 0; i < g.length; i++) m = Math.min(m, seg(p, g[i], g[(i + 1) % g.length])); return m; };
  const centre = g => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const p of g) { a = Math.min(a, p[0]); b = Math.max(b, p[0]); c = Math.min(c, p[1]); d = Math.max(d, p[1]); } return [(a + b) / 2, (c + d) / 2]; };

  function open(c) {
    return { name: c.n, c: c.c, holes: c.h.map(([n, par, est, l, g, ...f], i) => { const line = dec(l), green = g ? dec(g) : null; return { i, sec: c.s?.[i] || '', n: n || i + 1, par, est: !!est, line, green, pin: green ? centre(green) : line.at(-1), fair: f.map(dec), len: line.reduce((s, p, k) => k ? s + dist(line[k - 1], p) : 0, 0) }; }) };
  }
  const nearest = (list, pos, max = 5000) => { let b = null, m = max; for (const c of list) { const d = dist(c.c, pos); if (d < m) { m = d; b = c; } } return b; };
  const toGreen = (h, p) => h.green ? edge(p, h.green) : Math.max(0, dist(p, h.pin) - 14);
  // Puhelimen sijainti heittää muutaman metrin, siksi rajoissa on pieni vara.
  function lie(h, p) { return toGreen(h, p) <= 2 ? 'green' : h.fair.some(g => edge(p, g) <= 4) ? 'fair' : 'rough'; }

  const near = (hs, p) => hs.reduce((b, h) => !b || dist(h.line[0], p) < dist(b.line[0], p) ? h : b, null);
  function first(course, pos) {
    const h = pos && near(course.holes, pos);
    return h && dist(h.line[0], pos) < 150 ? h : near(course.holes.filter(x => x.n === Math.min(...course.holes.map(y => y.n))), pos || course.c);
  }
  function next(course, cur, played) {
    const all = course.holes.filter(h => !played.includes(h.i)), own = all.filter(h => h.sec === cur.sec);
    // Lenkki pelataan loppuun, sitten siirrytään lähimmän pelaamattoman lenkin ykköselle
    if (cur.sec) { const c = own.filter(h => h.n > cur.n).sort((a, b) => a.n - b.n)[0] || near(all.filter(h => h.sec !== cur.sec && h.n === 1), cur.pin); if (c) return c; }
    const free = all, max = Math.max(...course.holes.map(h => h.n)), end = cur.pin;
    for (let k = 1; k <= max; k++) { const c = free.filter(h => h.n === (cur.n + k - 1) % max + 1); if (c.length) return near(c, end); }
    return near(course.holes.filter(h => h.n === cur.n % max + 1), end) || course.holes[(cur.i + 1) % course.holes.length];
  }

  // Yhden reiän tulos. h = { par, shots:[{p}], pen, putts, fw }, g = reiän kartta tai null
  function result(h, g) {
    const to = h.shots.length, s = to + h.pen + (h.putts || 0), gir = to + h.pen <= h.par - 2, out = { s, gir, fir: null, att: false, ud: false };
    if (h.par > 3) {
      if (h.fw != null) out.fir = h.fw;
      else if (g && (g.fair.length || to === 1)) { const p = h.shots[1]?.p; out.fir = to === 1 ? true : p ? lie(g, p) !== 'rough' : null; }
    }
    if (!gir) {
      const known = g && h.shots.length && h.shots.every(x => x.p);
      if (known) { const n = h.shots.filter((x, i) => i && toGreen(g, x.p) <= 50).length; out.att = n > 0; out.ud = n === 1 && h.putts <= 1; }
      else { out.att = true; out.ud = s <= h.par; }
    }
    return out;
  }
  // Reiästä opittavat asiat: avauksen pituus ja puoli, lähestymisen pituus
  function learn(h, g) {
    const r = result(h, g), o = { par: h.par, s: r.s, p: h.putts }, P = h.shots.map(x => x.p);
    if (!g) return o;
    if (h.par > 3 && P[0] && P[1]) {
      o.drive = Math.round(dist(P[0], P[1]));
      if (r.fir === false) { let b = null; for (let i = 1; i < g.line.length; i++) { const d = seg(P[1], g.line[i - 1], g.line[i]); if (!b || d < b.d) b = { d, a: g.line[i - 1], c: g.line[i] }; } const k = kx(P[1][0]), z = (b.c[1] - b.a[1]) * k * (P[1][0] - b.a[0]) * KY - (b.c[0] - b.a[0]) * KY * (P[1][1] - b.a[1]) * k; if (b.d > 8) o.side = z < 0 ? 'R' : 'L'; }
    }
    const i = P.findIndex(p => p && dist(p, g.pin) <= 200 && toGreen(g, p) > 50);
    if (i >= 0 && P[i + 1] && lie(g, P[i + 1]) !== 'green') { const d = dist(P[i], P[i + 1]) - dist(P[i], g.pin); o.appr = d < -8 ? 'short' : d > 8 ? 'long' : 'side'; }
    return o;
  }
  function total(holes, course) {
    const o = { holes: 0, score: 0, par: 0, putts: 0, gir: 0, pen: 0, ud: 0, udAtt: 0, fHit: 0, fN: 0 };
    for (const h of holes) if (h.putts != null) {
      const r = result(h, course?.holes[h.i]); o.holes++; o.score += r.s; o.par += h.par; o.putts += h.putts; o.pen += h.pen; o.gir += r.gir; o.udAtt += r.att; o.ud += r.ud;
      if (r.fir != null) { o.fN++; o.fHit += r.fir; }
    }
    o.fir = o.fN ? Math.round(14 * o.fHit / o.fN) : null;
    return o;
  }

  // Esimerkkipelaaja: lyöntipaikat reiällä, sama siemen antaa aina saman reiän
  function simulate(g, seed) {
    let x = seed * 7919 + 13; const rnd = () => (x = (x * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) rnd();
    const along = d => { for (let i = 1; i < g.line.length; i++) { const L = dist(g.line[i - 1], g.line[i]); if (d <= L || i === g.line.length - 1) { const t = Math.min(1, d / L), a = g.line[i - 1], b = g.line[i]; return { p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], u: [(b[0] - a[0]) * KY / L, (b[1] - a[1]) * kx(a[0]) / L] }; } d -= L; } };
    const off = (q, m) => [q.p[0] - q.u[1] * m / KY, q.p[1] + q.u[0] * m / kx(q.p[0])], spots = [g.line[0]]; let d = 0;
    while (spots.length < 7) {
      const left = g.len - d;
      if (left < 165) { if (left > 45 && rnd() < 0.6) { d = g.len - 18 - rnd() * 10; const q = off(along(d), (rnd() < 0.5 ? -1 : 1) * 14); if (lie(g, q) !== 'green') { spots.push(q); } } break; }
      d += spots.length === 1 ? 165 + rnd() * 40 : 135 + rnd() * 30; if (g.len - d < 30) d = g.len - 45; spots.push(off(along(d), (rnd() - 0.5) * 44));
    }
    spots.push([g.pin[0] + (rnd() - 0.5) * 6 / KY, g.pin[1] + (rnd() - 0.5) * 6 / kx(g.pin[0])]); return spots;
  }

  const api = { dist, open, nearest, toGreen, lie, first, next, result, learn, total, simulate, kx, KY };
  if (typeof module !== 'undefined') module.exports = api; else root.Round = api;
})(typeof window !== 'undefined' ? window : globalThis);
