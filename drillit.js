// Harjoitusten esimerkkivideot. Jokaisella on kolme vaihetta, samat kuin harjoituksen kirjallisessa ohjeessa.
{
  const E = Engine, W = 720, H = 540, TAU = 7, S = E.SAMPLE, cl = E.clamp, lerp = (a, b, k) => a + (b - a) * cl(k, 0, 1), ease = x => { x = cl(x, 0, 1); return x * x * (3 - 2 * x); };
  // Avainkohdat: [[p, arvo], …]
  const key = (p, ks) => { if (p <= ks[0][0]) return ks[0][1]; for (let i = 1; i < ks.length; i++) if (p <= ks[i][0]) return lerp(ks[i - 1][1], ks[i][1], (p - ks[i - 1][0]) / (ks[i][0] - ks[i - 1][0])); return ks.at(-1)[1]; };
  const rep = (p, n) => [Math.min(n - 1, Math.floor(p * n)), p * n % 1 || (p >= 1 ? 1 : 0)];
  const swing = (p, hold = 0) => key(p, [[0, 0.62], [0.08, S.start], [0.5, S.top], [0.5 + hold, S.top], [0.66 + hold * 0.6, S.impact], [0.86, S.finish], [1, 2.6]]);
  const slowmo = p => key(p, [[0, S.start], [0.55, S.top], [0.72, S.impact], [0.92, S.finish], [1, 2.6]]);

  // ---- Taustat ja perusmuodot ----
  const G = c => ({
    c,
    rect(x, y, w, h, f, r = 0) { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); },
    dot(x, y, r, f, st, lw = 3) { c.beginPath(); c.arc(x, y, r, 0, TAU); if (f) { c.fillStyle = f; c.fill(); } if (st) { c.strokeStyle = st; c.lineWidth = lw; c.stroke(); } },
    oval(x, y, a, b, f) { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fill(); },
    line(pts, w, col, dash) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.setLineDash(dash || []); c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.stroke(); c.setLineDash([]); },
    arrow(a, b, w, col) { this.line([a, b], w, col); const t = Math.atan2(b[1] - a[1], b[0] - a[0]), q = s => [b[0] - Math.cos(t + s) * w * 3.2, b[1] - Math.sin(t + s) * w * 3.2]; this.line([q(0.6), b, q(-0.6)], w, col); },
    ball(x, y, r = 8, h = 0) { this.oval(x + 3, y + r * 0.7, r, r * 0.45, '#0004'); this.dot(x, y - h, r, '#fff', '#c9d2cc', 1.5); },
    text(t, x, y, o = {}) { const { size = 30, bg = '#0a2f1fdd', col = '#fff', w = 700 } = o; c.save(); if (this.flip) { c.translate(W, 0); c.scale(-1, 1); x = W - x; } c.font = `${w} ${size}px "Barlow Condensed","Arial Narrow",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; const m = c.measureText(t).width / 2 + size * 0.45; x = cl(x, m + 6, W - m - 6); if (bg) { c.fillStyle = bg; c.beginPath(); c.roundRect(x - m, y - size * 0.68, m * 2, size * 1.36, size * 0.4); c.fill(); } c.fillStyle = col; c.fillText(t, x, y + size * 0.06); c.restore(); },
    ok(x, y, yes) { this.dot(x, y, 26, yes ? '#1f8a4c' : '#c22b1c', '#fff', 4); this.line(yes ? [[x - 11, y + 1], [x - 3, y + 10], [x + 12, y - 9]] : [[x - 9, y - 9], [x + 9, y + 9]], 6, '#fff'); if (!yes) this.line([[x + 9, y - 9], [x - 9, y + 9]], 6, '#fff'); },
    flag(x, y, h = 90) { this.oval(x, y, 9, 4, '#0a2f1f'); this.line([[x, y], [x, y - h]], 4, '#fff'); c.fillStyle = '#e23b2a'; c.beginPath(); c.moveTo(x + 2, y - h); c.lineTo(x + h * 0.44, y - h * 0.85); c.lineTo(x + 2, y - h * 0.7); c.fill(); },
    range(mat = true) { const g = c.createLinearGradient(0, 0, 0, 250); g.addColorStop(0, '#7fc0dd'); g.addColorStop(1, '#fbe6b0'); c.fillStyle = g; c.fillRect(0, 0, W, H); this.oval(180, 300, 330, 90, '#7fae90'); this.oval(600, 305, 300, 75, '#4c8c62'); this.rect(0, 285, W, H, '#6fb765'); this.rect(0, 330, W, 26, '#7fc574'); this.rect(0, 400, W, H, '#4e9a50'); if (mat) { c.fillStyle = '#2e7a48'; c.beginPath(); c.moveTo(190, 470); c.lineTo(530, 470); c.lineTo(580, 532); c.lineTo(140, 532); c.fill(); } },
    room() { this.shaft = '#77828a'; this.rect(0, 0, W, H, '#e9e2d2'); this.rect(0, 440, W, 100, '#c49a6c'); for (let i = 0; i < 4; i++) this.rect(0, 440 + i * 27, W, 2, '#a97f54'); this.rect(0, 428, W, 14, '#fbf8f0'); },
    grass(a = '#3f9b57', b = '#47a55f') { this.rect(0, 0, W, H, a); for (let i = 0; i < 8; i += 2) this.rect(i * 90, 0, 90, H, b); }
  });

  // ---- Pelaaja. x = keskikohta, y = maan taso, s = koko, view 'front' tai 'side' ----
  function person(g, t, o = {}) {
    const { x = 360, y = 505, s = 0.6, side = false, cross = false, club = true } = o, q = E.samplePose(t, o), j = q.j, k = 408;
    if (cross) {
      const a = q.sh, f = [-Math.sin(a), 0, -Math.cos(a)], mix = (u, v, m, dy, d) => u.map((z, i) => z + (v[i] - z) * m + f[i] * d + (i === 1 ? dy : 0));
      j.lw = mix(j.ls, j.rs, 0.8, 0.06, 0.1); j.rw = mix(j.ls, j.rs, 0.2, 0.06, 0.12); j.le = mix(j.ls, j.rs, 0.06, 0.24, 0.08); j.re = mix(j.ls, j.rs, 0.94, 0.24, 0.08);
    }
    const im = side ? p => [360 - p[2] * k, 840 + p[1] * k + p[0] * 40] : p => [360 + p[0] * k, 840 + p[1] * k - p[2] * 40], P = {}; for (const n in j) P[n] = im(j[n]);
    const c = g.c, at = p => [x + (p[0] - 360) * s, y + (p[1] - 856) * s];
    c.save(); c.translate(x - 360 * s, y - 856 * s); c.scale(s, s); g.oval(E.mid(P.la, P.ra)[0], 862, side ? 95 : 165, 18, '#0003');
    const behind = side ? q.hand[0] > 0.15 : t > S.start + 0.5 && t < S.top + 0.14 || t > S.impact + 0.32;
    const hd = Swing.drawPlayer(c, P, { hand: im(q.hand), club: club && !cross ? im(q.club) : null, rFront: side || j.rs[2] < j.ls[2], behind, side, cross, shaft: g.shaft, hot: o.hot, look: side ? 26 : o.look ?? (t < S.impact + 0.12 ? 0 : 26 * cl((t - S.impact - 0.12) * 4, 0, 1)) });
    if (o.bar) { const a = q.sh, m = E.mid(j.ls, j.rs), e = r => { const v = [m[0] + r * Math.cos(a), m[1] + 0.05 + r * Math.sin(a) * 0.62, m[2] - 0.12 - r * Math.sin(a) * 0.6]; return im(v); }; g.line([e(-0.4), e(0.72)], 9, g.shaft || '#dfe5e8'); g.line([e(-0.4), e(-0.1)], 13, '#20272b'); g.tip = at(e(0.72)); if (cross) for (const h of [P.lw, P.rw]) g.dot(h[0], h[1], 13, '#c98f68'); }
    c.restore();
    const out = { head: at(hd), hand: at(im(q.hand)) }; for (const n in P) out[n] = at(P[n]); return out;
  }
  const FB = [365, 505 + (884 - 856) * 0.6]; // pallo, kun hahmo on oletuspaikassa
  const fly = (g, k, from = FB) => { if (k < 0) g.ball(from[0], from[1], 7); else if (k < 1) g.dot(from[0] + k * 330, from[1] - k * 520 + k * k * 120, 7 - k * 3, '#fff'); };
  const lob = (g, a, b, h, k, r = 8) => { k = cl(k, 0, 1); g.ball(lerp(a[0], b[0], k), lerp(a[1], b[1], k), r, 4 * h * k * (1 - k)); };
  const roll = (g, a, b, k, r = 9) => { k = 1 - (1 - cl(k, 0, 1)) ** 2; g.ball(lerp(a[0], b[0], k), lerp(a[1], b[1], k), r); };
  const CH = { amp: 0.3, fin: 0.32, sway: 0.2, dip: 0 }, chip = p => key(p, [[0, S.start], [0.4, S.top], [0.55, S.impact], [0.75, S.finish], [1, 2.5]]);
  const green = g => { g.grass(); g.oval(400, 270, 290, 225, '#8fdc8a'); g.oval(400, 270, 265, 203, '#9be596'); };
  const putter = (g, x, y, a = 0) => { const c = g.c; c.save(); c.translate(x, y); c.rotate(a); g.rect(-9, -40, 16, 80, '#39434a', 5); g.line([[-9, 0], [-90, -60]], 6, '#cfd6da'); c.restore(); };
  // Range ylhäältä: maali kahden merkin välissä
  function lane(g, half, hits, n, k, o = {}) {
    g.rect(0, 0, W, H, '#3f9b57'); const x0 = 360 - half, x1 = 360 + half; g.rect(x0, 40, half * 2, 330, '#5fb96f'); g.line([[x0, 370], [x0, 60]], 3, '#ffffff88', [10, 10]); g.line([[x1, 370], [x1, 60]], 3, '#ffffff88', [10, 10]);
    g.flag(x0, 78, 60); g.flag(x1, 78, 60); g.rect(300, 440, 120, 70, '#2e7a48', 8);
    hits.slice(0, n + 1).forEach((h, i) => { const e = [360 + h * half, 95 + Math.abs(i * 37 % 60)], q = i < n ? 1 : k, p = [lerp(360, e[0], q), lerp(470, e[1], q)], yes = Math.abs(h) < 1; g.line([[360, 470], p], 2.5, yes ? '#ffffffaa' : '#ffb3a8aa'); g.dot(p[0], p[1], 8, yes || q < 1 ? '#fff' : '#ff8370'); });
    if (k < 0) g.ball(360, 470, 9); if (o.count) g.text(`${hits.slice(0, n).filter(h => Math.abs(h) < 1).length} väliin`, 110, 480, { size: 34 });
  }

  // ---- Kohtaukset: (g, vaihe, p, sekunnit) ----
  const D = {
    tempo1: { d: [3, 4.2, 4.4], f(g, s, p) {
      g.range();
      if (s === 0) { const [, q] = rep(p, 2); person(g, chip(q), { amp: 0.55, fin: 0.5 }); fly(g, -1); g.text('Puolikas swingi', 360, 40); }
      if (s === 1) { const t = key(p, [[0, S.start], [0.12, S.start], [0.66, S.top], [0.84, S.impact], [0.95, S.finish], [1, 2.5]]); person(g, t); fly(g, -1); const w = p < 0.12 ? '' : p < 0.3 ? 'YY' : p < 0.48 ? 'KAA' : p < 0.66 ? 'KOO' : 'NYT'; if (w) g.text(w, 600, 130, { size: 84, bg: w === 'NYT' ? '#ffd91a' : '#0a2f1fdd', col: w === 'NYT' ? '#0a2f1f' : '#fff' }); }
      if (s === 2) { const [i, q] = rep(p, 2), t = swing(q); person(g, t); if (i) fly(g, (t - S.impact) * 1.8); g.text(i ? '15 kertaa pallolla' : '10 kertaa ilman palloa', 360, 40); }
    } },
    shoulder1: { d: [2.6, 3.4, 3], f(g, s, p) {
      g.room(); g.ball(...FB, 8); const t = s === 0 ? S.start : s === 1 ? key(p, [[0.1, S.start], [0.8, S.top]]) : key(p, [[0, S.top], [0.65, S.top], [1, S.start]]);
      person(g, t, { cross: true, bar: true, sway: 0.15, dip: 0 }); if (s && t > 1.4) { g.line([g.tip, FB], 4, '#c22b1c', [8, 9]); }
      if (s === 2 && p < 0.65) g.text(p < 0.32 ? '1' : '2', 590, 150, { size: 84, bg: '#ffd91a', col: '#0a2f1f' }); g.text(['Maila hartioille', 'Mailan pää kohti palloa', 'Pidä kaksi sekuntia'][s], 360, 40);
    } },
    hip1: { d: [2.6, 3, 3], f(g, s, p) {
      g.room(); const x = 360, edge = x - 58; g.rect(0, 0, edge, 440, '#cfc4ad'); g.rect(edge - 8, 0, 8, 440, '#a99c82');
      const t = s === 0 ? S.start : s === 1 ? key(p, [[0.1, S.start], [0.7, S.top]]) : key(p, [[0, S.top], [0.5, S.impact], [1, S.impact]]), P = person(g, t, { side: true, club: false, cross: true, sway: 0, dip: 0 });
      if (s === 0) g.text('5 cm irti', 200, 330, { size: 34 }); if (s === 0) g.arrow([edge + 40, 330], [edge + 6, 330], 5, '#c22b1c');
      const hit = s === 1 && p > 0.6 || s === 2 && p > 0.42; if (hit) { g.dot(edge + 4, P.rh[1] - 4, 20 + 5 * Math.sin(p * 30), null, '#ffd91a', 7); g.text(s === 1 ? 'Takimmainen pakara' : 'Etummainen pakara', 170, 330, { size: 30 }); } g.text('Kuvattu sivulta', 610, 40, { size: 24 });
    } },
    sway1: { d: [2.8, 3.4, 3.6], f(g, s, p) {
      g.range(); const bad = s === 2 && p < 0.5, t = s === 0 ? S.start : s === 1 ? swing(p) : bad ? key(p * 2, [[0, S.start], [0.6, S.top]]) : swing(p * 2 - 1), P = person(g, t, { sway: bad ? 1.9 : 0.1, dip: 0.2 });
      const X = 262, hit = bad && p > 0.24, tilt = hit ? -0.12 : 0, c = g.c; c.save(); c.translate(X, 505); c.rotate(tilt); g.line([[0, 0], [0, -230]], 9, '#8a5a2b'); g.line([[0, -115], [-74, -115], [-74, 0]], 9, '#8a5a2b'); g.rect(-80, -126, 88, 16, '#c98f4e', 4); c.restore();
      if (s === 0) { g.arrow([200, 340], [X + 28, 340], 5, '#ffd91a'); g.text('Pari senttiä väliä', 360, 40); } if (s === 1) { g.text('Lantio kiertyy, ei liu’u', 360, 40); if (p > 0.85) g.ok(590, 120, true); } if (s === 2) { g.text(bad ? 'Kosketus: aloita alusta' : 'Näin', 360, 40); if (hit || !bad) g.ok(590, 120, !bad); }
      fly(g, s && !bad ? (t - S.impact) * 1.8 : -1);
    } },
    head1: { d: [2.6, 4, 3], f(g, s, p) {
      g.room(); const t = s === 1 ? key(p, [[0.05, S.start], [0.45, 1.4], [0.55, 1.4], [0.95, S.start]]) : S.start, lean = { side: true, club: false, cross: true, sway: 0, dip: 0, x: 330 }, X = 330 + 130 * 0.6 + 21;
      g.rect(X + 14, 0, W, 440, '#cfc4ad'); g.rect(X + 14, 0, 8, 440, '#a99c82'); const P = person(g, t, lean); g.rect(X - 1, P.head[1] - 42, 15, 78, '#fff', 5);
      if (s === 2) { for (const d of [0, 1]) g.dot(X + 6, P.head[1] - 4, 34 + d * 16 + 4 * Math.sin(p * 14), null, d ? '#ffd91a88' : '#ffd91a', 5); } g.text(['Otsa kevyesti pyyhettä vasten', 'Kierrä hitaasti, pää pysyy', 'Sama paine koko ajan'][s], 360, 40); if (s === 0) g.text('Pyyhe', X + 90, P.head[1], { size: 30 });
    } },
    arm1: { d: [3, 2.6, 3.4], f(g, s, p) {
      g.range(); const o = { amp: 0.62, arm: 0, sway: 0.3, dip: 0.2 }, t = s === 0 ? key(p, [[0.1, S.start], [0.7, S.top]]) : s === 1 ? S.top : key(p, [[0.15, S.top], [0.35, S.impact], [0.65, S.finish], [1, 2.6]]), P = person(g, t, { ...o, hot: s < 2 ? 'l' : null });
      if (s < 2 && t > 1.35) g.line([[P.ls[0] + 60, P.ls[1]], [P.ls[0] - 230, P.ls[1]]], 4, '#fff', [10, 10]); if (s === 1) { g.dot(P.le[0], P.le[1], 24 + 3 * Math.sin(p * 20), null, '#fff', 5); g.ok(590, 120, true); } fly(g, (t - S.impact) * 1.8); g.text(['Etukäsi vaakatasoon', 'Kyynärpää suorana', 'Lyö läpi loppuun asti'][s], 360, 40);
    } },
    rise1: { d: [3, 3, 3], f(g, s, p) {
      g.range(); const o = { amp: 0.55, fin: 0.34, sway: 0.2, dip: 0 }, t = s === 0 ? key(p, [[0.1, S.start], [0.6, S.top], [0.95, S.impact]]) : s === 1 ? key(p, [[0, S.impact], [0.25, 2.2]]) : 2.2, P = person(g, t, { ...o, look: 0 });
      if (s) { g.line([[P.head[0] - 90, P.head[1] - 26], [P.head[0] + 90, P.head[1] - 26]], 4, '#ffd91a', [10, 10]); } if (s === 2) { g.line([[P.head[0], P.head[1] + 10], [FB[0], FB[1] - 12]], 4, '#ffd91a', [9, 9]); g.dot(FB[0], FB[1], 15, null, '#ffd91a', 4); } else fly(g, (t - S.impact) * 1.8); g.text(['Puolikas swingi', 'Pysäytä vyötärön korkeudelle', 'Katse pallon paikassa'][s], 360, 40);
    } },
    short1: { d: [2.6, 3.2, 3.2], f(g, s, p) {
      g.room(); const o = { x: 150, y: 500, s: 0.5, ...CH }, b = [153, 514], T = [520, 500]; g.c.fillStyle = '#6cae7a'; g.c.beginPath(); g.c.moveTo(40, 470); g.c.lineTo(690, 470); g.c.lineTo(715, 535); g.c.lineTo(10, 535); g.c.fill(); g.rect(T[0] - 60, T[1] - 14, 120, 28, '#fff', 5); g.rect(T[0] - 60, T[1] - 4, 120, 5, '#4d8fd6');
      const t = s === 0 ? S.start : chip(p), P = person(g, t, o); if (s === 0) { g.arrow([170, 420], [T[0] - 70, 420], 5, '#c22b1c'); g.arrow([T[0] - 70, 420], [170, 420], 5, '#c22b1c'); g.text('3 metriä', 340, 385, { size: 38 }); g.ball(...b, 7); }
      else { const k = (p - 0.55) / 0.25; k < 0 ? g.ball(...b, 7) : k < 1 ? lob(g, b, T, 130, k, 7) : lob(g, T, [600, 505], 22, (p - 0.8) / 0.12, 7); if (k > 1) g.dot(T[0], T[1], 14 + (k - 1) * 40, null, '#ffd91a', 5); }
      if (s === 2) { g.dot(P.lk[0], P.lk[1] + 20, 28, null, '#ffd91a', 6); g.text('Paino etujalalla', 360, 40); } else g.text(['Pyyhe maaliksi', 'Pehmeä pallo, lyhyt swingi'][s], 360, 40);
    } },
    short2: { d: [2.8, 4.4, 2.8], f(g, s, p) {
      green(g); const h = [430, 260], B = [[120, 120], [260, 48], [470, 26], [650, 110], [700, 290], [610, 470], [410, 515], [190, 470], [80, 310]]; g.flag(...h, 110);
      if (s === 0) B.slice(0, Math.ceil(p * 11)).forEach(b => g.ball(...b, 11)); if (s === 1) { B.slice(1).forEach(b => g.ball(...b, 11)); const a = [h[0] - 60, h[1] + 34]; if (p < 0.45) lob(g, B[0], a, 90, (p - 0.08) / 0.32, 11); else { putter(g, a[0] - 16 - 14 * Math.sin(cl((p - 0.5) / 0.2, 0, 1) * 3.14), a[1], -0.5); if (p < 0.92) roll(g, a, h, (p - 0.62) / 0.28, 11); } g.text(p < 0.45 ? '1 chippi' : '1 putti', 110, 500, { size: 38 }); if (p > 0.9) g.ok(600, 60, true); }
      if (s === 2) { B.forEach((b, i) => i < p * 11 && g.ok(b[0], b[1], [0, 3, 7].includes(i))); g.text('3/9', 430, 380, { size: 70 }); }
    } },
    short3: { d: [2.8, 3.4, 3.8], f(g, s, p) {
      g.range(false); const X = [300, 450, 610], b = [103, 514]; X.forEach((x, i) => { if (s || p > i * 0.28) { g.oval(x, 500, 34, 11, '#ffd91a'); g.oval(x, 500, 24, 7, '#4e9a50'); g.text(['5 m', '10 m', '15 m'][i], x, 455, { size: 30 }); } });
      const i = s === 2 ? rep(p, 3)[0] : 0, q = s === 2 ? rep(p, 3)[1] : rep(p, 2)[1], amp = [0.2, 0.34, 0.5][i], t = s ? chip(q) : S.start; person(g, t, { x: 100, y: 500, s: 0.5, amp, fin: amp, sway: 0.2, dip: 0 }); const k = (q - 0.55) / 0.35; s && k > 0 ? lob(g, b, [X[i], 498], 80 + i * 45, k, 7) : g.ball(...b, 7);
      g.text(['Merkitse kolme paikkaa', 'Viisi palloa samaan paikkaan', ['Lyhyt swingi', 'Vähän pidempi swingi', 'Pisin swingi'][i]][s], 360, 40);
    } },
    app1: { d: [2.4, 2.6, 4], f(g, s, p) {
      g.rect(0, 0, W, H, '#e9e2d2'); g.rect(0, 190, W, 350, '#c49a6c'); g.rect(30, 230, 660, 280, '#3a8a55', 10); g.rect(30, 230, 660, 20, '#2e7a48', 10); const L = 350; if (s || p > 0.4) g.line([[L, 262], [L, 262 + 220 * (s ? 1 : cl((p - 0.4) / 0.4, 0, 1))]], 9, '#fff');
      const by = 380; if (s === 1) { g.ball(L, by, 13); g.dot(L, by, 26 + 3 * Math.sin(p * 20), null, '#ffd91a', 5); }
      if (s === 2) { const q = key(p, [[0, 0], [0.35, 0], [0.55, 0.5], [0.75, 1]]), x = L - 260 + q * 520, y = by - 4 - ((q - 0.56) * 2) ** 2 * 190; if (q > 0.5) { g.oval(L + 52, by + 4, 46 * cl((q - 0.5) * 6, 0, 1), 11, '#28603c'); } else g.ball(L, by, 13); if (q > 0.5 && q < 1) g.dot(L + (q - 0.5) * 900, by - (q - 0.5) * 700, 11, '#fff'); g.line([[x, y], [x + (0.5 - q) * 60 + 40, y - 300]], 8, '#cfd6da'); g.rect(x - 14, y - 26, 32, 34, '#39434a', 7); if (p > 0.72) { g.arrow([L + 52, 300], [L + 52, by - 16], 6, '#ffd91a'); g.ok(610, 290, true); } }
      g.text(['Teippi maton poikki', 'Viiva on pallon paikka', 'Osuma mattoon viivan jälkeen'][s], 360, 40);
    } },
    app2: { d: [2.6, 4.2, 3], f(g, s, p) {
      const hits = [0.2, -0.6, 1.5, 0.5, -0.1, -1.4, 0.7]; if (s === 0) { lane(g, 95, hits, -1, -1); g.arrow([345, 215], [272, 215], 6, '#ffd91a'); g.arrow([375, 215], [448, 215], 6, '#ffd91a'); g.text('20 metriä', 360, 150, { size: 36 }); }
      if (s === 1) { const [i, q] = rep(p, 7); lane(g, 95, hits, i, q, { count: true }); g.text(p < 0.5 ? 'Rauta 8' : 'Rauta 6', 600, 480, { size: 38 }); } if (s === 2) { g.range(); person(g, key(p, [[0, S.start], [0.35, S.start], [0.65, S.top], [0.77, S.impact], [0.9, S.finish]])); fly(g, (key(p, [[0.65, S.top], [0.77, S.impact], [0.95, 2.5]]) - S.impact) * 1.8); g.text(p < 0.35 ? 'Katse maaliin, hengitys' : 'Vasta sitten lyönti', 360, 40); }
    } },
    app3: { d: [3.6, 3.4, 2.8], f(g, s, p) {
      g.rect(0, 0, W, H, '#3f9b57'); const cl3 = [['Rauta 9', 330, 130], ['Rauta 7', 440, 270], ['Rauta 5', 540, 410]], off = [-38, -14, 6, 22, 74]; g.rect(20, 80, 70, 380, '#2e7a48', 8); cl3.forEach(([n, x, y], i) => { g.text(n, 130, y - 38, { size: 30 }); g.line([[90, y], [690, y]], 2, '#ffffff55');
        const m = s ? 5 : cl(p * 15 - i * 5, 0, 5); off.forEach((o, z) => { if (z < Math.floor(m)) g.ball(x + o, y + (z * 17 % 23) - 11, 8); else if (z < m) lob(g, [55, y], [x + o, y], 60, m % 1, 8); }); if (s === 0) g.ball(55, y, 8);
        if (s) { g.dot(x + 74, y + (68 % 23) - 11, 17, null, '#ff8370', 5); g.line([[x, y - 34], [x, y + 34]], 6, '#ffd91a'); if (s === 2 || p > 0.4) g.text(['118 m', '138 m', '156 m'][i], x - 4, y + 54, { size: 32, bg: '#ffd91a', col: '#0a2f1f' }); } });
      g.text(['Viisi palloa kullakin', 'Keskipituus, ei pisin lyönti', 'Näillä luvuilla valitset mailan'][s], 400, 36, { size: 32 });
    } },
    putt1: { d: [2.6, 3.4, 3], f(g, s, p) {
      g.rect(0, 0, W, H, '#8fdc8a'); g.rect(0, 180, W, 180, '#9be596'); const h = [620, 270], b = [150, 270], tee = (y, hit) => { g.dot(205, y, 10, hit ? '#c22b1c' : '#ffd91a', '#0a2f1f', 3); }; g.dot(...h, 26, '#0a2f1f'); const bad = s === 2 && p < 0.55, m = Math.sin(cl((p - 0.05) / 0.3, 0, 1) * 3.14) * 46, k = (p - 0.38) / 0.5;
      const a = s === 0 ? key(p, [[0, 0], [1, 1]]) : 1; if (a > 0.3) tee(218, bad && p > 0.3); if (a > 0.6) tee(322); if (s === 0) { putter(g, 130, 270); g.ball(...b, 12); g.arrow([265, 260], [265, 222], 5, '#0a2f1f'); g.arrow([265, 280], [265, 318], 5, '#0a2f1f'); g.text('Mailanpään levyinen portti', 360, 40); }
      if (s === 1) { putter(g, 130 - m + cl(k, 0, 0.14) * 260, 270); k > 0 ? k < 1 && roll(g, b, h, k, 12) : g.ball(...b, 12); g.text('1,5 metriä', 400, 420, { size: 34 }); if (k > 1) g.ok(620, 170, true); g.text('Portin läpi reikään', 360, 40); }
      if (s === 2) { const q = p < 0.55 ? p / 0.55 : (p - 0.55) / 0.45, m2 = Math.sin(cl(q / 0.4, 0, 1) * 3.14) * 46; putter(g, 130 - m2 + cl((q - 0.42) * 2, 0, 0.16) * 260, bad ? 270 - cl(q * 2, 0, 1) * 14 : 270, bad ? -0.12 : 0); bad ? q > 0.5 ? roll(g, [205, 236], [420, 330], (q - 0.5) * 2, 12) : g.ball(...b, 12) : q > 0.45 ? roll(g, b, h, (q - 0.45) * 2, 12) : g.ball(...b, 12); g.text(bad ? 'Osuma tiihin: laske alusta' : 'Seuraava sarja', 360, 40); if (bad && q > 0.6) g.ok(330, 190, false); }
    } },
    putt2: { d: [2.8, 4.4, 3], f(g, s, p) {
      g.rect(0, 0, W, H, '#8fdc8a'); g.rect(0, 170, W, 200, '#9be596'); const X = [300, 450, 600], b = [90, 270]; X.forEach((x, i) => { if (s || p > i * 0.28) { g.line([[x, 185], [x, 355]], 6, '#fff'); g.text(['3 m', '5 m', '7 m'][i], x, 410, { size: 34 }); } });
      const [i, q] = rep(p, 3), dx = [10, 16, 6]; if (s === 1) { for (let z = 0; z < i; z++) g.ball(X[z] + dx[z], 230 + z * 26, 12); putter(g, 70 - Math.sin(cl(q / 0.4, 0, 1) * 3.14) * (22 + i * 16), 270); q > 0.42 ? roll(g, b, [X[i] + dx[i], 230 + i * 26], (q - 0.42) / 0.5, 12) : g.ball(...b, 12); g.text('Pidempi putti, pidempi heilautus', 360, 40); } else { putter(g, 70, 270); g.ball(...b, 12); }
      if (s === 0) g.text('Kolme merkkiä', 360, 40); if (s === 2) { X.forEach(x => g.rect(x, 188, 56, 164, '#ffd91a55')); g.ball(X[1] + 30, 260, 12); if (p > 0.45) { g.ball(X[1] + 96, 300, 12); g.ok(X[1] + 100, 235, false); } g.ok(X[1] + 28, 200, true); g.text('Saa jäädä mailan mitan yli', 360, 40); }
    } },
    putt3: { d: [2.8, 4.6, 3], f(g, s, p) {
      g.rect(0, 0, W, H, '#9be596'); const h = [360, 285], r = s === 2 ? lerp(165, 215, p * 1.6) : 165, B = i => [h[0] + Math.sin(i * Math.PI / 4) * r, h[1] - Math.cos(i * Math.PI / 4) * r]; g.dot(h[0], h[1], r, null, '#ffffff88', 3); g.dot(...h, 24, '#0a2f1f');
      if (s === 0) { for (let i = 0; i < Math.min(8, p * 11); i++) g.ball(...B(i), 12); g.text('Metrin päähän', 360, 36, { size: 28 }); }
      if (s === 1) { const [i, q] = rep(p, 8); for (let z = i + 1; z < 8; z++) g.ball(...B(z), 12); const b = B(i), a = Math.atan2(h[1] - b[1], h[0] - b[0]); g.c.globalAlpha = 0.95; putter(g, b[0] - Math.cos(a) * (18 + 14 * Math.sin(cl(q * 2.4, 0, 1) * 3.14)), b[1] - Math.sin(a) * (18 + 14 * Math.sin(cl(q * 2.4, 0, 1) * 3.14)), a); g.c.globalAlpha = 1; if (q < 0.92) roll(g, b, h, (q - 0.42) / 0.45, 12); g.text(`${i + (q > 0.88 ? 1 : 0)}/8`, 90, 480, { size: 54 }); }
      if (s === 2) { for (let i = 0; i < 8; i++) g.ball(...B(i), 12); g.text('Askel kauemmas', 360, 36, { size: 28 }); }
    } },
    tee1: { d: [2.6, 4.2, 3.4], f(g, s, p) {
      const hits = [0.1, -0.5, 0.6, -0.2, 0.4]; if (s === 0) { lane(g, 135, hits, -1, -1); g.arrow([290, 160], [232, 160], 6, '#ffd91a'); g.arrow([430, 160], [488, 160], 6, '#ffd91a'); g.text('30 metriä', 360, 160, { size: 36 }); } if (s === 1) { const [i, q] = rep(p, 5); lane(g, 135, hits, i, q, { count: true }); g.text('Sama rutiini joka kerta', 360, 405); }
      if (s === 2) { const [i, q] = rep(p, 3); lane(g, 135, [1.35, 1.5, 0.2], i, q); g.text(i < 2 ? 'Kaksi peräkkäin ohi' : 'Vaihda lyhyempään mailaan', 360, 405); if (i === 1 && q > 0.7) g.ok(600, 200, false); if (i === 2 && q > 0.7) g.ok(160, 200, true); }
    } },
    tee2: { d: [3, 4.2, 3.4], f(g, s, p) {
      const sec = Math.round((s === 0 ? p * 6 : s === 1 ? 6 + p * 9 : 15 + Math.min(1, p * 2) * 4));
      if (s === 0) { g.rect(0, 0, W, H, '#3f9b57'); g.rect(250, 0, 220, 400, '#5fb96f'); g.flag(380, 90, 70); g.rect(300, 440, 120, 80, '#2e7a48', 8); g.ball(360, 480, 11); if (p > 0.25) g.line([[360, 470], [380, 95]], 3, '#ffffffaa', [10, 10]); if (p > 0.5) { g.dot(364, 395, 11, '#ffd91a', '#0a2f1f', 3); g.text('Välipiste', 470, 395, { size: 32 }); } g.text('Maali', 480, 70, { size: 32 }); }
      else { g.range(); const t = s === 1 ? p < 0.6 ? swing(p / 0.6) : S.start : swing(p); person(g, t, s === 1 && p < 0.6 ? { x: 300 } : {}); if (s === 1) { fly(g, -1); const b = p > 0.62; if (b) { g.dot(360, 230, 40 + 45 * Math.sin((p - 0.62) / 0.38 * 3.14), null, '#ffffffcc', 6); } g.text(b ? 'Yksi hengitys' : 'Yksi harjoitusswingi', 360, 40); } else { fly(g, (t - S.impact) * 1.8); g.text('Lyönti', 360, 40); } }
      g.text(`${sec} s`, 640, 490, { size: 44, bg: '#ffd91a', col: '#0a2f1f' });
    } }
  };

  // ---- Toistin ----
  function draw(cv, id, t, hand) {
    const c = cv.getContext('2d'), g = G(c), d = D[id], tot = d.d.reduce((a, b) => a + b, 0); t %= tot; let s = 0; while (t > d.d[s]) t -= d.d[s++];
    c.setTransform(1, 0, 0, 1, 0, 0); g.flip = hand === 'L'; if (g.flip) c.setTransform(-1, 0, 0, 1, W, 0);
    d.f(g, s, t / d.d[s]); g.text(String(s + 1), 40, 36, { size: 36, bg: '#ffd91a', col: '#0a2f1f' }); return s;
  }
  function mount(box, hand) {
    const cv = box.querySelector('canvas'), id = box.dataset.drill, li = [...box.parentElement.querySelectorAll('ol li')]; let raf = 0, t = 0;
    const v = {
      box, on: false,
      play() { v.on = true; box.classList.add('on'); let last = performance.now(); const f = n => { if (!v.on) return; if (!cv.isConnected) return v.stop(); t += Math.min(0.1, (n - last) / 1000); last = n; const s = draw(cv, id, t, hand); li.forEach((e, i) => e.classList.toggle('now', i === s)); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); },
      stop() { v.on = false; cancelAnimationFrame(raf); box.classList.remove('on'); li.forEach(e => e.classList.remove('now')); }
    };
    return v;
  }
  const posters = (root, hand) => root.querySelectorAll('.dv').forEach(b => draw(b.querySelector('canvas'), b.dataset.drill, D[b.dataset.drill].d[0] * 0.95, hand));
  window.Drills = { mount, draw, posters, ids: Object.keys(D), length: id => D[id].d.reduce((a, b) => a + b, 0) };
}
