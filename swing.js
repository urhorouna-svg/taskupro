// Swingi: esimerkkihahmon piirto, videon analysointi puhelimessa ja toistin.
{
  const E = Engine, S = E.SAMPLE;
  const BONES = [['ls', 'rs'], ['lh', 'rh'], ['ls', 'lh'], ['rs', 'rh'], ['ls', 'le'], ['le', 'lw'], ['rs', 're'], ['re', 'rw'], ['lh', 'lk'], ['lk', 'la'], ['rh', 'rk'], ['rk', 'ra']];

  // ---- Esimerkkipelaaja ----
  // ---- Pelaajan piirto ----
  const tint = (h, k) => { const v = parseInt(h.slice(1), 16), f = x => Math.round(k < 0 ? x * (1 + k) : x + (255 - x) * k); return `rgb(${f(v >> 16)},${f(v >> 8 & 255)},${f(v & 255)})`; };
  const vec = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  // Kapeneva, pyöreäksi varjostettu raaja. Valo tulee ylhäältä vasemmalta.
  function limb(c, a, b, ra, rb, col, dk = -0.34) {
    const t = Math.atan2(b[1] - a[1], b[0] - a[0]), n = [-Math.sin(t), Math.cos(t)], s = n[0] * -0.7 + n[1] * -0.7 > 0 ? 1 : -1, m = vec(a, b, 0.5), r = Math.max(ra, rb), g = c.createLinearGradient(m[0] + n[0] * s * r, m[1] + n[1] * s * r, m[0] - n[0] * s * r, m[1] - n[1] * s * r);
    g.addColorStop(0, tint(col, 0.1)); g.addColorStop(0.35, tint(col, 0.03)); g.addColorStop(1, tint(col, dk)); c.fillStyle = g;
    c.beginPath(); c.arc(a[0], a[1], ra, t + Math.PI / 2, t - Math.PI / 2); c.arc(b[0], b[1], rb, t - Math.PI / 2, t + Math.PI / 2); c.closePath(); c.fill();
  }
  const stroke = (c, pts, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.stroke(); };
  function iron(c, h, e) {
    const a = Math.atan2(e[1] - h[1], e[0] - h[0]), L = Math.hypot(e[0] - h[0], e[1] - h[1]), short = L < 150;
    c.save(); c.translate(...h); c.rotate(a);
    const g = c.createLinearGradient(0, -4, 0, 4); g.addColorStop(0, '#f3f6f7'); g.addColorStop(0.5, '#aab4ba'); g.addColorStop(1, '#5d686f');
    c.fillStyle = g; c.beginPath(); c.moveTo(-20, -3.2); c.lineTo(L, -2); c.lineTo(L, 2); c.lineTo(-20, 3.2); c.fill();
    c.fillStyle = '#1c2327'; c.beginPath(); c.roundRect(-34, -5.5, Math.min(92, L * 0.5), 11, 5); c.fill();
    c.translate(L, 0); if (short) c.scale(0.7, 1);
    // Lapa: osumapinta on kohti maalia (−y), kärki poispäin varresta
    c.fillStyle = '#20282c'; c.fillRect(-16, -3.4, 12, 6.8);
    const m = c.createLinearGradient(0, -11, 0, 15); m.addColorStop(0, '#f7fafb'); m.addColorStop(0.45, '#9ea9af'); m.addColorStop(1, '#4b565c');
    c.fillStyle = m; c.beginPath(); c.moveTo(-8, -4); c.lineTo(-2, -9); c.lineTo(19, -10); c.quadraticCurveTo(24, -9, 24, -2); c.quadraticCurveTo(23, 9, 14, 13); c.quadraticCurveTo(2, 13, -8, 4); c.closePath(); c.fill(); c.strokeStyle = '#39434a'; c.lineWidth = 1.2; c.stroke();
    c.restore();
  }
  // Pallon paikka: lapa on osumahetkellä täsmälleen sen takana
  const ballAt = (e, r = 9) => [e[0] + 10 + r, e[1] + 21 - r];
  const SKIN = '#d79c74', SHIRT = '#f5f3ea', PANTS = '#2b4566';
  // p = nivelten kuvapisteet. o: hand, club (puuttuu = ei mailaa), rFront, behind, look, side (sivulta), cross (kädet ristissä), hot (korostettu käsi), trail (mailan aiemmat paikat), front (kuvan etummainen käsi)
  function drawPlayer(c, p, o) {
    const side = o.side, gy = 856;
    if (o.trail?.length > 1) { const T = o.trail; for (let i = 1; i < T.length; i++) { const k = 1 - i / T.length; c.fillStyle = `rgba(255,255,255,${0.3 * k})`; c.beginPath(); c.moveTo(...vec(T[i - 1].h, T[i - 1].e, 0.35)); c.lineTo(...T[i - 1].e); c.lineTo(...T[i].e); c.lineTo(...vec(T[i].h, T[i].e, 0.35)); c.fill(); } }
    if (o.behind && o.club) iron(c, o.hand, o.club);
    // Jalat ja kengät
    const leg = (h, k, a, far) => {
      const col = far ? tint2(PANTS, -0.2) : PANTS, lift = 815 - a[1] > 7, out = a[0] > (p.la[0] + p.ra[0]) / 2 ? 1 : -1, heel = side ? [a[0] - 7, gy - 12] : lift ? [a[0] + 2, a[1] + 8] : [a[0] + out * 2, gy - 15], toe = side ? [a[0] + 38, gy - 7] : lift ? [a[0] + 20, gy - 9] : [a[0] + out * 15, gy - 8], shoe = far ? '#d5d8d6' : '#fbfbf8';
      if (!lift) { c.fillStyle = '#23282b'; c.beginPath(); c.roundRect(Math.min(heel[0], toe[0]) - 13, gy - 5, Math.abs(toe[0] - heel[0]) + 26, 9, 5); c.fill(); }
      limb(c, a, heel, 13, 13, '#e9e9e4'); limb(c, heel, toe, 14, side ? 9 : 12, shoe, -0.25); stroke(c, [vec(heel, toe, 0.4), vec(heel, toe, 0.75)], 2, '#9aa3a6');
      limb(c, h, k, side ? 34 : 31, 23, col); limb(c, k, a, 23, 15, col);
      const e = vec(k, a, 0.98), u = [(a[1] - k[1]), -(a[0] - k[0])], q = Math.hypot(...u) || 1; stroke(c, [[e[0] - u[0] / q * 14, e[1] - u[1] / q * 14], [e[0] + u[0] / q * 14, e[1] + u[1] / q * 14]], 2, '#0004');
      stroke(c, [[k[0] - 14, k[1] + 5], [k[0] + 5, k[1] + 10]], 2.5, '#0003'); stroke(c, [[k[0] + 12, k[1] - 14], [k[0] - 4, k[1] - 8]], 2, '#0002'); stroke(c, [vec(h, k, 0.25), vec(h, k, 0.9)], 1.5, '#ffffff14');
    };
    limb(c, vec(p.lh, p.rh, 0.12), vec(p.rh, p.lh, 0.12), 31, 31, tint2(PANTS, -0.08));
    if (side) { leg(p.lh, p.lk, p.la, true); leg(p.rh, p.rk, p.ra); } else { leg(p.rh, p.rk, p.ra, true); leg(p.lh, p.lk, p.la); }
    // Kädet
    const arm = (s, e, w, k) => {
      const hot = o.hot === k; if (hot) { stroke(c, [s, e, w], 50, '#ffd91a'); }
      limb(c, e, w, 14, 9.5, SKIN); limb(c, vec(s, e, 0.45), e, 16, 14, SKIN); limb(c, s, vec(s, e, 0.62), 25, 20, SHIRT, -0.2);
      const m = vec(s, e, 0.74), u = [e[1] - s[1], s[0] - e[0]], q = Math.hypot(...u) || 1, f = z => [m[0] + u[0] / q * z, m[1] + u[1] / q * z]; stroke(c, [f(-18), f(18)], 3, '#0f5132');
      stroke(c, [vec(s, e, 0.3), [vec(s, e, 0.42)[0] + 9, vec(s, e, 0.42)[1] + 5]], 2, '#0001');
    }, la = () => arm(p.ls, p.le, p.lw, 'l'), ra = () => arm(p.rs, p.re, p.rw, 'r');
    if (!o.cross && !o.both) o.rFront ? la() : ra();
    // Vartalo: olkalinja, kyljet ja vyötärö
    const ext = (a, b, min, pad) => { const l = a[0] < b[0] ? a : b, r = l === a ? b : a, m = E.mid(a, b), w = Math.max((r[0] - l[0]) / 2, min) + pad, k = (r[1] - l[1]) / Math.max(1, r[0] - l[0]), z = E.clamp(k, -0.5, 0.5) * w; return [[m[0] - w, m[1] - z], [m[0] + w, m[1] + z], m]; };
    const [sl, sr, sm] = ext(p.ls, p.rs, side ? 22 : 40, 21), [hl, hr, hm] = ext(p.lh, p.rh, side ? 24 : 38, side ? 16 : 14), up = 30, wl = [hl[0] + 4, hl[1] - up], wr = [hr[0] - 4, hr[1] - up];
    { const z = c.createLinearGradient(hl[0], 0, hr[0], 0); z.addColorStop(0, tint(PANTS, 0.08)); z.addColorStop(1, tint(PANTS, -0.3)); c.fillStyle = z; c.beginPath(); c.moveTo(...wl); c.lineTo(...wr); c.quadraticCurveTo(hr[0] + 1, hr[1] - 16, hr[0], hr[1]); c.lineTo(hl[0], hl[1]); c.quadraticCurveTo(hl[0] - 1, hl[1] - 16, ...wl); c.fill(); }
    if (side) { c.fillStyle = PANTS; c.beginPath(); c.ellipse(hm[0] - 16, hm[1] + 2, 28, 31, 0, 0, 7); c.fill(); }
    const body = () => { c.beginPath(); c.moveTo(sm[0] - 21, sm[1] - 36); c.quadraticCurveTo(sl[0] + 10, sl[1] - 25, sl[0], sl[1] + 2); c.bezierCurveTo(sl[0] + 2, sl[1] + 50, wl[0] - 4, wl[1] - 60, wl[0], wl[1]); c.quadraticCurveTo(hm[0], (wl[1] + wr[1]) / 2 + 9, wr[0], wr[1]); c.bezierCurveTo(wr[0] + 4, wr[1] - 60, sr[0] - 2, sr[1] + 50, sr[0], sr[1] + 2); c.quadraticCurveTo(sr[0] - 10, sr[1] - 25, sm[0] + 21, sm[1] - 36); c.closePath(); };
    const g = c.createLinearGradient(sl[0], 0, sr[0], 0); g.addColorStop(0, '#fffef9'); g.addColorStop(0.45, SHIRT); g.addColorStop(1, '#c3c1b4'); c.fillStyle = g; body(); c.fill();
    c.save(); body(); c.clip(); const tw = E.clamp((p.ls[0] - p.rs[0]) / 160, -1, 1), dir = tw < 0.55 ? (p.ls[1] > p.rs[1] ? 1 : -1) : 0; c.strokeStyle = '#8f8d7d40'; c.lineWidth = 5; c.lineCap = 'round';
    for (let i = 0; i < 4; i++) { const y = sm[1] + 62 + i * 27, w = 34 + i * 7; c.beginPath(); c.moveTo(hm[0] - w, y - dir * 12); c.quadraticCurveTo(hm[0], y + 12, hm[0] + w * (0.5 + i * 0.12), y + dir * 14); c.stroke(); }
    const sh = c.createLinearGradient(0, wl[1] - 34, 0, wl[1] + 6); sh.addColorStop(0, '#0000'); sh.addColorStop(1, '#0000002b'); c.fillStyle = sh; c.fillRect(wl[0] - 30, wl[1] - 60, wr[0] - wl[0] + 60, 90); c.restore();
    c.lineCap = 'butt'; c.strokeStyle = '#16191b'; c.lineWidth = 11; c.beginPath(); c.moveTo(wl[0], wl[1] + 2); c.quadraticCurveTo(hm[0], (wl[1] + wr[1]) / 2 + 12, wr[0], wr[1] + 2); c.stroke();
    if (!side && tw > 0.35) { c.fillStyle = '#d9dee1'; c.fillRect((wl[0] + wr[0]) / 2 - 8 + (1 - tw) * 14, (wl[1] + wr[1]) / 2 + 1, 15, 11); }
    // Kaula, kaulus ja pää
    const n = [sm[0], sm[1] - 23], look = o.look || 0, hd = [p.nose[0] * 0.75 + sm[0] * 0.25, p.nose[1] + (side ? 0 : 7)], [x, y] = hd, tn = look / 26;
    limb(c, n, [x - (side ? 12 : 0), y + 22], 22, 18, tint2(SKIN, -0.12)); c.fillStyle = '#0f5132'; c.beginPath(); c.moveTo(n[0] - 24, n[1] - 9); c.quadraticCurveTo(n[0], n[1] + 5, n[0] + 24, n[1] - 9); c.lineTo(n[0] + 17, n[1] + 11); c.lineTo(n[0] + 2, n[1] + 4); c.lineTo(n[0] - 15, n[1] + 11); c.closePath(); c.fill();
    if (!side && tw > 0.35) stroke(c, [[n[0] + 1, n[1] + 6], [n[0] + (1 - tw) * 10, n[1] + 44]], 2, '#0f513266');
    c.save(); c.translate(x, y - 6); c.scale(1.17, 1.17); c.translate(-x, -y + 6);
    const fg = c.createLinearGradient(x - 30, y - 30, x + 30, y + 30); fg.addColorStop(0, '#e7b08a'); fg.addColorStop(0.5, SKIN); fg.addColorStop(1, '#a56b48');
    if (side) {
      c.fillStyle = fg; c.beginPath(); c.moveTo(x - 24, y - 20); c.bezierCurveTo(x - 32, y + 8, x - 22, y + 24, x - 6, y + 30); c.quadraticCurveTo(x + 8, y + 41, x + 19, y + 34); c.quadraticCurveTo(x + 24, y + 28, x + 22, y + 22); c.quadraticCurveTo(x + 28, y + 18, x + 25, y + 13); c.lineTo(x + 35, y + 6); c.quadraticCurveTo(x + 26, y - 8, x + 25, y - 18); c.closePath(); c.fill();
      c.fillStyle = '#4b2f1e'; c.beginPath(); c.moveTo(x - 27, y - 18); c.bezierCurveTo(x - 33, y + 4, x - 27, y + 16, x - 17, y + 20); c.lineTo(x - 9, y - 4); c.lineTo(x - 6, y - 18); c.fill();
      c.fillStyle = '#c98a63'; c.beginPath(); c.ellipse(x - 5, y + 5, 6, 10, 0.2, 0, 7); c.fill(); stroke(c, [[x + 15, y - 2], [x + 23, y - 1]], 3, '#3a2517'); stroke(c, [[x + 14, y + 23], [x + 22, y + 22]], 2, '#8a4f38');
      hat(x - 1, y - 14, 31, 0); c.fillStyle = '#0a3d25'; c.beginPath(); if (!o.nobrim) c.moveTo(x + 18, y - 20); if (o.nobrim) { c.moveTo(x - 22, y - 20); c.quadraticCurveTo(x - 48, y - 18, x - 56, y - 6); c.quadraticCurveTo(x - 40, y - 10, x - 24, y - 10); } else { c.quadraticCurveTo(x + 46, y - 20, x + 58, y - 8); c.quadraticCurveTo(x + 40, y - 11, x + 18, y - 11); } c.fill();
    } else {
      c.fillStyle = '#c98a63'; if (tn < 0.7) { c.beginPath(); c.ellipse(x + 30 - tn * 8, y + 3, 6, 10, 0, 0, 7); c.fill(); } c.beginPath(); c.ellipse(x - 30 + tn * 12, y + 3, 6, 10, 0, 0, 7); c.fill();
      c.fillStyle = '#4b2f1e'; c.beginPath(); c.ellipse(x - tn * 3, y - 6, 31, 22, 0, 0, 7); c.fill();
      c.fillStyle = fg; c.beginPath(); c.moveTo(x - 27, y - 16); c.bezierCurveTo(x - 29, y + 12, x - 22, y + 27, x - 8 + tn * 6, y + 36); c.quadraticCurveTo(x + tn * 8, y + 40, x + 8 + tn * 7, y + 36); c.bezierCurveTo(x + 22 + tn * 5, y + 27, x + 29, y + 12, x + 27, y - 16); c.closePath(); c.fill();
      const f = tn * 13, d = o.look ? 0 : 3; for (const s of [-1, 1]) { const ex = x + f + s * 11 * (1 - tn * 0.2); stroke(c, [[ex - 5, y + 4 + d], [ex, y + 5.5 + d], [ex + 5, y + 4 + d]], 2.6, '#3a2517'); stroke(c, [[ex - 6, y - 3 + d], [ex + 6, y - 3.5 + d]], 2.4, '#5a3a26'); }
      stroke(c, [[x + f + 1, y + 5 + d], [x + f + 4, y + 15 + d], [x + f - 2, y + 16 + d]], 2, '#a3694a'); stroke(c, [[x + f - 7, y + 25 + d], [x + f, y + 26 + d], [x + f + 7, y + 25 + d]], 2.2, '#96553d');
      c.fillStyle = '#0003'; c.beginPath(); c.ellipse(x + f * 0.6, y - 7, 28, 8, 0, 0, 7); c.fill();
      hat(x, y - 12, 31, tn); c.fillStyle = '#0a3d25'; c.beginPath(); c.ellipse(x + look * 1.05, y - 12, 31 - tn * 2, 9, tn * 0.06, 0, 7); c.fill(); c.strokeStyle = '#ffffff30'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(x + look * 1.05, y - 13, 30 - tn * 2, 8, tn * 0.06, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
    }
    function hat(X, Y, r, k) { const z = c.createRadialGradient(X - 12, Y - 20, 3, X, Y - 6, r * 1.3); z.addColorStop(0, '#2f8a5c'); z.addColorStop(0.5, '#146341'); z.addColorStop(1, '#0a3d25'); c.fillStyle = z; c.beginPath(); c.moveTo(X - r - 2, Y + 2); c.bezierCurveTo(X - r - 2, Y - 38, X + r + 2, Y - 38, X + r + 2, Y + 2); c.quadraticCurveTo(X, Y + 8, X - r - 2, Y + 2); c.fill(); c.strokeStyle = '#0a2f1f55'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X, Y - 28); c.quadraticCurveTo(X + 13 + k * 8, Y - 16, X + 13 + k * 10, Y + 2); c.moveTo(X, Y - 28); c.quadraticCurveTo(X - 13 + k * 8, Y - 16, X - 13 + k * 10, Y + 2); c.stroke(); c.fillStyle = '#0a3d25'; c.beginPath(); c.arc(X, Y - 28, 3, 0, 7); c.fill(); }
    c.restore();
    if (o.cross) { la(); ra(); } else { if (o.both) o.rFront ? la() : ra(); o.rFront ? ra() : la(); }
    if (!o.behind && o.club) iron(c, o.hand, o.club);
    // Kämmenet: hanska etukädessä, takakäsi sen alapuolella varrella
    const palm = (q, a, col, glove) => { c.save(); c.translate(...q); c.rotate(a); const m = c.createLinearGradient(0, -12, 0, 12); m.addColorStop(0, tint(col, 0.12)); m.addColorStop(1, tint(col, -0.3)); c.fillStyle = m; c.beginPath(); c.roundRect(-11, -11.5, 23, 23, 9); c.fill(); c.strokeStyle = glove ? '#0002' : '#7a452c55'; c.lineWidth = 1.4; for (const z of [-4, 1.5, 7]) { c.beginPath(); c.moveTo(z, -8); c.lineTo(z, 9); c.stroke(); } c.restore(); };
    if (o.cross) { palm(p.lw, 0.5, SKIN); palm(p.rw, -0.5, SKIN); }
    else if (o.club) { const a = Math.atan2(o.club[1] - o.hand[1], o.club[0] - o.hand[0]), u = [Math.cos(a), Math.sin(a)], at = z => [o.hand[0] + u[0] * z, o.hand[1] + u[1] * z]; palm(at(-9), a, '#fdfdfb', 1); palm(at(10), a, SKIN); }
    else { palm(p.lw, 1.2, SKIN); palm(p.rw, 1.2, SKIN); }
    return hd;
  }
  const tint2 = (h, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(h.slice(i, i + 2), 16) * (1 + k)).toString(16).padStart(2, '0')).join('');
  // Mailan liike-epäterävyys: muutama aiempi paikka, vain kun maila liikkuu nopeasti
  function trail(t, o, px) { const T = []; for (let i = 0; i < 13; i++) { const q = E.samplePose(t - i * 0.005, o); T.push({ h: px(q.hand), e: px(q.club) }); } return Math.hypot(T[0].e[0] - T[4].e[0], T[0].e[1] - T[4].e[1]) > 34 ? T : null; }
  function pill(c, x, y, r) { const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(0.65, '#f1f3f1'); g.addColorStop(1, '#a9b2ad'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  // Lyönti: pallo lepää lavan edessä, osumassa välähdys ja maasta irtoava roiske, sitten matala nopea lähtö
  function strike(c, b, dt, k, r = 9 * k) {
    if (dt < 0) { c.fillStyle = '#0004'; c.beginPath(); c.ellipse(b[0] + 3 * k, b[1] + r * 0.85, r * 1.1, r * 0.4, 0, 0, 7); c.fill(); return pill(c, b[0], b[1], r); }
    const u = dt / 0.15, at = v => [b[0] + v * 420 * k, b[1] - (v * 0.5 - v * v * 0.035) * 420 * k];
    if (dt < 0.5) {
      const n = Math.min(u, 2.4), A = Math.max(0, 1 - dt / 0.5); c.lineCap = 'round'; for (let i = 0; i < 10; i++) { const p = at(n * i / 10), q = at(n * (i + 1) / 10); c.strokeStyle = `rgba(255,255,255,${A * (0.15 + 0.075 * i)})`; c.lineWidth = (2 + i * 0.35) * k; c.beginPath(); c.moveTo(...p); c.lineTo(...q); c.stroke(); }
      if (u < 2.6) pill(c, ...at(u), Math.max(3 * k, r * (1 - u * 0.2)));
    }
    if (dt < 0.05) { const z = dt / 0.05; c.strokeStyle = `rgba(255,236,150,${1 - z})`; c.lineWidth = 4 * k; for (let i = 0; i < 7; i++) { const a = -1.5 + i * 0.42, p = (12 + z * 16) * k, q = (20 + z * 30) * k; c.beginPath(); c.moveTo(b[0] + Math.cos(a) * p, b[1] + Math.sin(a) * p); c.lineTo(b[0] + Math.cos(a) * q, b[1] + Math.sin(a) * q); c.stroke(); } }
    if (dt < 0.3) for (let i = 0; i < 9; i++) { const v = 90 + i * 37 % 110, a = 0.5 + (i * 53 % 60) / 70, x = b[0] + (6 + v * dt * 3 * Math.cos(a)) * k, y = b[1] + r * 0.7 - (v * dt * 5 * Math.sin(a) - 900 * dt * dt) * k; if (y < b[1] + r) { c.fillStyle = i % 2 ? '#2b6b3a' : '#1d4a2a'; c.beginPath(); c.arc(x, y, (1.5 + i % 3) * k, 0, 7); c.fill(); } }
  }
  function drawSample(c, t) {
    const f = E.sampleFrame(t), p = f.im, W = S.W, H = S.H, g = c.createLinearGradient(0, 0, 0, H * 0.62);
    const bg = window.Drills?.scene(); if (bg) c.drawImage(bg, (720 - 405) / 2, 0, 405, 540, 0, 0, W, H); else { g.addColorStop(0, '#7fc0dd'); g.addColorStop(1, '#4e9a50'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    c.fillStyle = '#0003'; c.beginPath(); c.ellipse(E.mid(p.la, p.ra)[0], p.la[1] + 22, 165, 20, 0, 0, 7); c.fill();
    const px = q => [W * 0.5 + q[0] * 408, H * 0.875 + q[1] * 408 - q[2] * 40], ball = ballAt(px(E.samplePose(S.impact).club)), fly = t - S.impact;
    drawPlayer(c, p, { hand: f.hand, club: f.club, trail: trail(t, {}, px), rFront: f.w.rs[2] < f.w.ls[2], both: Math.max(f.w.lw[2], f.w.rw[2]) < Math.min(f.w.ls[2], f.w.rs[2]) + 0.04, behind: t > S.start + 0.5 && t < S.top + 0.14 || t > S.impact + 0.32, look: t < S.impact + 0.12 ? 0 : 26 * E.clamp((t - S.impact - 0.12) * 4, 0, 1) });
    strike(c, ball, fly, 1);
  }

  function overlay(c, res, frames, t, focus) {
    if (!frames.length) return;
    let i = frames.findIndex(f => f.t >= t); if (i < 0) i = frames.length - 1;
    const a = frames[Math.max(0, i - 1)], b = frames[i], k = b.t > a.t ? E.clamp((t - a.t) / (b.t - a.t), 0, 1) : 1;
    if (t < frames[0].t - 0.2 || t > frames[frames.length - 1].t + 0.2) return;
    const p = {}; for (const n in b.im) p[n] = b.im[n].map((v, q) => a.im[n][q] + (v - a.im[n][q]) * k);
    const u = c.canvas.width / 720, s0 = frames.reduce((m, f) => Math.abs(f.t - res.phases.start) < Math.abs(m.t - res.phases.start) ? f : m, frames[0]).im;
    const lead = res.hand === 'L' ? 'r' : 'l', hot = new Set((focus ? E.METRICS[focus].joints : []).flatMap(j => j === 'lead' ? [lead + 's', lead + 'e', lead + 'w'] : [j]));
    c.lineCap = 'round';
    const ln = (x, y, w, col) => { c.strokeStyle = col; c.lineWidth = w * u; c.beginPath(); c.moveTo(...x); c.lineTo(...y); c.stroke(); };
    BONES.forEach(([x, y]) => ln(p[x], p[y], 8, '#0009'));
    BONES.forEach(([x, y]) => { const h = hot.has(x) && hot.has(y); ln(p[x], p[y], h ? 9 : 4, h ? '#ffd91a' : '#fff'); });
    for (const n in p) if (n !== 'nose') { c.fillStyle = hot.has(n) ? '#ffd91a' : '#fff'; c.beginPath(); c.arc(...p[n], (hot.has(n) ? 11 : 7) * u, 0, 7); c.fill(); }
    const guide = (x, y0, y1) => { c.setLineDash([14 * u, 10 * u]); ln([x, y0], [x, y1], 4, '#ffd91a'); c.setLineDash([]); };
    if (focus === 'sway') { const h = E.mid(s0.lh, s0.rh), n = E.mid(p.lh, p.rh); guide(h[0], h[1] - 150 * u, s0.la[1]); ln([h[0], n[1]], n, 9, '#ff5a45'); }
    if (focus === 'head') { guide(s0.nose[0], s0.nose[1] - 90 * u, s0.lh[1]); ln([s0.nose[0], p.nose[1]], p.nose, 9, '#ff5a45'); }
    if (focus === 'rise') { c.setLineDash([14 * u, 10 * u]); ln([s0.nose[0] - 130 * u, s0.nose[1]], [s0.nose[0] + 130 * u, s0.nose[1]], 4, '#ffd91a'); c.setLineDash([]); }
    c.strokeStyle = hot.has('nose') ? '#ffd91a' : '#fff'; c.lineWidth = 4 * u; c.beginPath(); c.arc(p.nose[0], p.nose[1], 46 * u, 0, 7); c.stroke();
  }

  // ---- Lähteet: esimerkki tai oikea video ----
  function sampleSource() {
    const frames = E.sampleFrames(60);
    return { kind: 'sample', W: S.W, H: S.H, dur: S.dur, frames, res: E.analyse(E.sampleFrames(30), 'R'), paint: (c, t) => drawSample(c, t) };
  }

  const wait = (el, ev, ms) => new Promise((ok, no) => { const d = () => { clearTimeout(q); el.removeEventListener(ev, d); ok(); }, q = setTimeout(() => { el.removeEventListener(ev, d); no(new Error(ev)); }, ms); el.addEventListener(ev, d); });

  async function openVideo(blob) {
    const v = document.createElement('video');
    v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = typeof blob === 'string' ? blob : URL.createObjectURL(blob);
    if (typeof blob === 'string') v.crossOrigin = 'anonymous';
    v.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:.01;pointer-events:none';
    document.body.append(v); v.load();
    if (v.readyState < 2) await wait(v, 'loadeddata', 20000);
    if (!isFinite(v.duration)) { v.currentTime = 1e7; await wait(v, 'durationchange', 5000).catch(() => {}); v.currentTime = 0; await wait(v, 'seeked', 4000).catch(() => {}); }
    return v;
  }
  async function seek(v, t) {
    if (Math.abs(v.currentTime - t) < 1e-4 && !v.seeking) return;
    const p = wait(v, 'seeked', 2500).catch(() => {}); v.currentTime = t; await p;
  }

  let model = null;
  function loadModel(say) {
    return model ||= (async () => {
      const bytes = async (url, total, from, to) => {
        const r = await fetch(url); if (!r.ok) throw new Error('malli ' + r.status);
        const rd = r.body.getReader(), parts = []; let n = 0;
        for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; say(`Ladataan kehon tunnistusta, ${Math.round(n / 1e6)} / ${Math.round(total / 1e6)} Mt`, from + (to - from) * Math.min(1, n / total)); }
        const out = new Uint8Array(n); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; } return out;
      };
      const base = new URL('pose/', document.baseURI).href;
      const [vis, buf] = await Promise.all([import(base + 'vision.js'), bytes(base + 'pose_landmarker_lite.task', 5777746, 0, 0.12)]);
      say('Käynnistetään tunnistusta', 0.13);
      return vis.PoseLandmarker.createFromOptions({ wasmLoaderPath: base + 'vision_wasm_internal.js', wasmBinaryPath: base + 'vision_wasm_internal.wasm' },
        { baseOptions: { modelAssetBuffer: buf, delegate: 'CPU' }, runningMode: 'IMAGE', numPoses: 1 });
    })().catch(e => { model = null; throw e; });
  }

  async function videoSource(blob, hand, say, stop, range) {
    say('Avataan videota', 0.01);
    const [v, lm] = await Promise.all([openVideo(blob), loadModel(say)]);
    const fail = (msg, frames) => { v.remove(); return { error: msg, frames }; };
    if (v.duration < 1) return fail('Video on liian lyhyt. Kuvaa koko swingi aloituksesta loppuun.');
    const k = Math.min(1, 720 / Math.max(v.videoWidth, v.videoHeight)), W = Math.round(v.videoWidth * k), H = Math.round(v.videoHeight * k);
    const cv = Object.assign(document.createElement('canvas'), { width: W, height: H }), c = cv.getContext('2d', { willReadFrequently: true });
    const at = async t => { await seek(v, t); c.drawImage(v, 0, 0, W, H); return E.fromMediaPipe(lm.detect(cv), t, W, H); };
    const breathe = () => new Promise(r => setTimeout(r));
    const seekScan = async (a, b, step, from, to, label) => {
      const out = [], n = Math.max(1, Math.floor((b - a) / step));
      for (let i = 0; i <= n; i++) { if (stop.on) return out; out.push(await at(Math.min(a + i * step, v.duration - 0.01))); say(label, from + (to - from) * i / n); if (i % 3 === 0) await breathe(); }
      return out;
    };
    // Toisto on selvästi nopeampi kuin kelaus. Jos ruutuja ei tule tarpeeksi, käytetään kelausta.
    const playScan = async (a, b, rate, grab) => {
      if (!v.requestVideoFrameCallback) return false;
      await seek(v, a); v.playbackRate = rate;
      let last = a, dog; const run = new Promise(ok => {
        const end = r => { clearTimeout(dog); v.removeEventListener('ended', fin); ok(r); }, fin = () => end(true), feed = () => { clearTimeout(dog); dog = setTimeout(() => end(false), 2500); };
        const cb = (_, m) => { if (stop.on) return end(true); feed(); last = m.mediaTime; if (last >= a - 0.05) grab(last); last >= b ? end(true) : v.requestVideoFrameCallback(cb); };
        v.addEventListener('ended', fin); feed(); v.requestVideoFrameCallback(cb); v.play().catch(() => end(false));
      });
      const ok = await run; v.pause(); return ok;
    };
    const coarse = async (a, b) => {
      const label = 'Etsitään swingi videosta'; let best = [];
      for (const rate of [1, 0.4]) {
        const out = [], ok = await playScan(a, b, rate, t => { if (out.length && t - out.at(-1).t < 0.06) return; c.drawImage(v, 0, 0, W, H); out.push({ t, f: E.fromMediaPipe(lm.detect(cv), t, W, H) }); say(label, 0.15 + 0.3 * (t - a) / (b - a)); });
        if (stop.on) return [];
        if (!ok && !out.length) return seekScan(a, b, 0.1, 0.15, 0.45, label);
        if (out.length > best.length) best = out;
        if (best.length > (b - a) * 6) break;
      }
      return best.map(o => o.f);
    };
    const dense = async (a, b, slow) => {
      const step = slow / 30, label = 'Mitataan asentoa ruutu ruudulta'; let best = [];
      // Jos laite ei ehdi näyttää kaikkia ruutuja, toistetaan kohta uudelleen hitaammin.
      for (const rate of [Math.min(2, slow), Math.min(1, slow / 2)]) {
        const shots = [], ok = await playScan(a, b, rate, t => { if (shots.length && t - shots.at(-1).t < step * 0.75) return; const k = document.createElement('canvas'); k.width = W; k.height = H; k.getContext('2d').drawImage(v, 0, 0, W, H); shots.push({ t, k }); say(label, 0.45 + 0.2 * (t - a) / (b - a)); });
        if (stop.on) return [];
        if (!ok && !shots.length) return seekScan(a, b, step, 0.45, 1, label);
        const [keep, drop] = shots.length > best.length ? [shots, best] : [best, shots]; drop.forEach(q => q.k.width = 0); best = keep;
        if (best.length > (b - a) / step * 0.6) break;
      }
      const out = [];
      for (const q of best) { if (!stop.on) { out.push(E.fromMediaPipe(lm.detect(q.k), q.t, W, H)); say(label, 0.65 + 0.35 * out.length / best.length); } q.k.width = 0; if (out.length % 3 === 0) await breathe(); }
      return out;
    };
    const from = range ? range[0] : 0, end = Math.min(v.duration, range ? range[1] : 25), rough = await coarse(from, end);
    if (stop.on) return fail('Keskeytetty.');
    if (rough.length < (end - from) * 4) return fail('Selain ei ehtinyt toistaa videota. Pidä tämä sivu näkyvissä analyysin ajan ja yritä uudelleen.', rough);
    const okR = rough.filter(Boolean);
    if (okR.length < rough.length * 0.4) return fail('Videosta ei löytynyt pelaajaa. Kuvaa niin, että koko keho näkyy ja valoa on riittävästi.');
    const ph = E.findSwing(okR);
    if (!ph) return fail('Videosta ei löytynyt kokonaista swingiä. Kuvaa yksi swingi aloitusasennosta loppuasentoon asti.', rough);
    const a = Math.max(0, okR[ph.top].t - 2 * ph.slow), b = Math.min(v.duration, okR[ph.impact].t + 1.1 * ph.slow);
    const fine = await dense(a, b, ph.slow);
    if (stop.on) return fail('Keskeytetty.');
    const res = E.analyse(fine, hand);
    if (res.error) return fail(res.msg, fine);
    return { kind: 'video', W, H, dur: v.duration, from: a, to: b, frames: fine.filter(Boolean), res, video: v, paint: c2 => c2.drawImage(v, 0, 0, W, H), free: () => { v.pause(); v.remove(); URL.revokeObjectURL(v.src); } };
  }

  // ---- Toistin ----
  class Player {
    constructor(cv, src, onTime) {
      Object.assign(this, { cv, src, onTime, focus: null, lines: true, rate: 0.5, t: 0, on: false });
      this.a = src.from ?? 0; this.b = src.to ?? src.dur; cv.width = src.W; cv.height = src.H; this.c = cv.getContext('2d');
      this.go(src.res.phases.top);
    }
    draw() { this.src.paint(this.c, this.t); if (this.lines) overlay(this.c, this.src.res, this.src.frames, this.t, this.focus); this.onTime(this.t); }
    async go(t) {
      this.pause(); this.t = E.clamp(t, this.a, this.b);
      if (this.src.video) { this.want = this.t; if (this.busy) return; this.busy = true; while (this.want != null) { const w = this.want; this.want = null; await seek(this.src.video, w); } this.busy = false; }
      if (this.cv.isConnected) this.draw();
    }
    pause() { this.on = false; this.src.video?.pause(); cancelAnimationFrame(this.r); this.onTime(this.t); }
    async play() {
      if (this.t >= this.b - 0.05) await this.go(this.a);
      this.on = true; const v = this.src.video; let last = performance.now();
      if (v) { v.playbackRate = this.rate; try { await v.play(); } catch { return this.pause(); } }
      const step = now => {
        if (!this.on) return; if (!this.cv.isConnected) return this.pause();
        this.t = v ? v.currentTime : this.t + (now - last) / 1000 * this.rate; last = now;
        if (this.t >= this.b) { this.t = this.b; this.draw(); return this.pause(); }
        this.draw(); this.r = requestAnimationFrame(step);
      };
      this.r = requestAnimationFrame(step);
    }
    setRate(r) { this.rate = r; if (this.src.video) this.src.video.playbackRate = r; }
    destroy() { this.pause(); this.src.free?.(); }
  }
  window.Swing = { drawPlayer, ballAt, trail, strike, pill, sampleSource, videoSource, Player };
}
