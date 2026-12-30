// Your Golf Coachin laskenta: swingin mittaus, tasoitus, lyöntihävikki ja treeniohjelma.
// Ei käytä DOM:ia, joten tämän voi testata sellaisenaan Nodella.
(function (root) {
  const D = 180 / Math.PI;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mid = (a, b) => a.map((v, i) => (v + b[i]) / 2);
  const sub = (a, b) => a.map((v, i) => v - b[i]);
  const add = (a, b) => a.map((v, i) => v + b[i]);
  const mul = (a, k) => a.map(v => v * k);
  const len = a => Math.hypot(...a);
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
  const median = a => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };

  // ---------- Swingi ----------
  // Ruutu: {t, im:{nivel:[x,y]}, w:{nivel:[x,y,z]}, vis}. y kasvaa alaspäin, z pienenee kameraa kohti.
  const JOINTS = { nose: 0, ls: 11, rs: 12, le: 13, re: 14, lw: 15, rw: 16, lh: 23, rh: 24, lk: 25, rk: 26, la: 27, ra: 28 };

  function fromMediaPipe(result, t, W, H) {
    const L = result.landmarks && result.landmarks[0], G = result.worldLandmarks && result.worldLandmarks[0];
    if (!L || !G) return null;
    const f = { t, im: {}, w: {}, vis: 0 };
    let v = 0;
    for (const k in JOINTS) {
      const i = JOINTS[k];
      f.im[k] = [L[i].x * W, L[i].y * H];
      f.w[k] = [G[i].x, G[i].y, G[i].z];
      if (k !== 'nose') v += L[i].visibility ?? 1;
    }
    f.vis = v / 12;
    return f;
  }

  // Käsien korkeus lantiosta selän pituuksina: 0 = lantio, 1 = hartiat.
  function track(frames) {
    const torso = median(frames.map(f => len(sub(mid(f.im.ls, f.im.rs), mid(f.im.lh, f.im.rh)))));
    const raw = frames.map(f => {
      const h = mid(f.im.lw, f.im.rw), hip = mid(f.im.lh, f.im.rh);
      return { x: h[0] / torso, y: h[1] / torso, h: (hip[1] - h[1]) / torso };
    });
    const m3 = k => raw.map((_, i) => median([raw[Math.max(0, i - 1)][k], raw[i][k], raw[Math.min(raw.length - 1, i + 1)][k]]));
    return { torso, x: m3('x'), y: m3('y'), h: m3('h') };
  }

  // Etsii kohdan, jossa kädet ovat ylhäällä, putoavat nopeasti ja nousevat taas.
  // Hidastuskuvassa sama liike kestää 2–10 kertaa kauemmin, joten kokeillaan nopeuksia järjestyksessä.
  function findSwing(frames) {
    for (const slow of [1, 2, 4, 8]) { const r = findAt(frames, slow); if (r) return r; }
    return null;
  }
  function findAt(frames, slow) {
    if (frames.length < 6) return null;
    const tr = track(frames), n = frames.length, T = i => frames[i].t / slow, h = tr.h;
    let best = null;
    for (let i = 1; i < n - 2; i++) {
      if (h[i] < 0.55 || h[i] < h[i - 1] || h[i] < h[i + 1]) continue;
      let lo = i;
      for (let j = i + 1; j < n && T(j) - T(i) <= 0.75; j++) if (h[j] < h[lo]) lo = j;
      if (h[lo] > 0.3) continue;
      let hi = lo;
      for (let j = lo + 1; j < n && T(j) - T(lo) <= 1.2; j++) if (h[j] > h[hi]) hi = j;
      if (h[hi] < 0.45) continue;
      const v = (h[i] - h[lo]) / (T(lo) - T(i));
      if (!best || v > best.v) best = { top: i, impact: lo, finish: hi, v };
    }
    if (!best) return null;
    // Huipun tasanne: alaswingi alkaa viimeisestä lähes ylimmästä ruudusta.
    const peak = h[best.top];
    while (best.top + 1 < best.impact && h[best.top + 1] > peak - 0.02) best.top++;
    // Aloitus: kelataan taaksepäin, kunnes kädet ovat alhaalla ja paikallaan.
    // Raja on osuus alaswingin huippunopeudesta, joten se toimii samalla tavalla hidastuskuvassa.
    const speed = i => i < 1 ? 0 : Math.hypot(tr.x[i] - tr.x[i - 1], tr.y[i] - tr.y[i - 1]) / Math.max(1e-3, T(i) - T(i - 1));
    let vmax = 0; for (let i = best.top + 1; i <= best.impact; i++) vmax = Math.max(vmax, speed(i));
    const still = Math.max(0.04, vmax * 0.05);
    let s = best.top, found = false;
    while (s > 1) {
      if (h[s] < 0.35 && speed(s) < still && speed(s - 1) < still) { found = true; break; }
      s--;
    }
    if (!found) {
      s = 0;
      for (let i = 0; i < best.top; i++) if (T(best.top) - T(i) < 5 * (T(best.impact) - T(best.top)) && h[i] <= h[s]) s = i;
    }
    best.start = s;
    // Osuma: kädet palaavat aloituspaikan kohdalle. Käsien alin kohta tulee hieman ennen osumaa.
    const dir = Math.sign(tr.x[best.impact] - tr.x[best.top]) || 1;
    for (let i = best.impact; i < best.finish && T(i) - T(best.impact) < 0.6 * (T(best.impact) - T(best.top)); i++) if ((tr.x[i] - tr.x[s]) * dir >= 0) { best.impact = i > best.impact && Math.abs(tr.x[i - 1] - tr.x[s]) < Math.abs(tr.x[i] - tr.x[s]) ? i - 1 : i; break; }
    best.slow = Math.max(1, slow * (T(best.impact) - T(best.top)) / 0.3);
    return best;
  }

  const angle3 = (a, b, c) => {
    const u = sub(a, b), v = sub(c, b);
    return Math.acos(clamp(u.reduce((s, x, i) => s + x * v[i], 0) / (len(u) * len(v) || 1), -1, 1)) * D;
  };
  const turn = (f, l, r) => Math.atan2(f.w[l][2] - f.w[r][2], f.w[l][0] - f.w[r][0]) * D;
  // Yhden kameran malli menettää syvyyden usein aivan huipulla, joten kierto luetaan takaswingin suurimmasta tasoitetusta arvosta.
  const peakTurn = (fr, l, r) => {
    const a0 = median(fr.slice(0, 3).map(f => turn(f, l, r))), v = fr.map(f => wrap(turn(f, l, r) - a0));
    return Math.max(...v.map((_, i) => median(v.slice(Math.max(0, i - 2), i + 3))));
  };
  // Toinen arvio: kun hartiat kiertyvät, niiden näkyvä leveys kapenee.
  const narrowTurn = fr => {
    const w = fr.map(f => Math.abs(f.im.ls[0] - f.im.rs[0])), w0 = Math.max(1, median(w.slice(0, 5)));
    return Math.acos(clamp(Math.min(...w.map((_, i) => median(w.slice(Math.max(0, i - 2), i + 3)))) / w0, 0, 1)) * D;
  };
  const wrap = a => Math.abs(((a + 540) % 360) - 180);

  const METRICS = {
    tempo: {
      name: 'Rytmi', unit: ' : 1', dec: 1, good: [2.6, 3.4], scale: [1, 5], tol: 1.3, weight: 1, phase: 'top', joints: ['lw', 'rw'],
      low: { t: 'Alaswingi lähtee liian aikaisin', fix: 'Anna takaswingin loppua ennen kuin lähdet alas. Laske mielessäsi ”yy-kaa-koo” taakse ja ”nyt” alas.', why: 'Kiire ylhäällä vie mailan pois linjalta, ja pallo lähtee joka kerta eri tavalla.' },
      high: { t: 'Takaswingi on liian hidas alaswingiin nähden', fix: 'Vie maila taakse yhdellä tasaisella liikkeellä ilman pysähdystä.', why: 'Pitkä viivyttely katkaisee liikkeen, ja voima joudutaan repimään käsillä.' }
    },
    shoulder: {
      name: 'Hartioiden kierto', unit: '°', dec: 0, good: [70, 108], scale: [30, 130], tol: 40, weight: 1, phase: 'top', joints: ['ls', 'rs'],
      low: { t: 'Hartiat kiertyvät vajaaksi', fix: 'Käännä selkä kohti maalia. Etummaisen olkapään pitäisi olla ylhäällä leuan alla.', why: 'Vajaa kierto syö pituutta ja pakottaa kädet tekemään työn.' },
      high: { t: 'Hartiat kiertyvät yli', fix: 'Lopeta takaswingi, kun selkä osoittaa maaliin. Lyhyempi swingi pysyy paremmin hallinnassa.', why: 'Ylikierto vie tasapainon ja tekee osumasta epätarkan.' }
    },
    hip: {
      name: 'Lantion kierto', unit: '°', dec: 0, good: [28, 58], scale: [0, 90], tol: 30, weight: 0.7, phase: 'top', joints: ['lh', 'rh'],
      low: { t: 'Lantio jää jumiin', fix: 'Anna takataskun kääntyä taaksepäin takaswingissä ja etummaisen polven antaa vähän periksi.', why: 'Jos lantio ei käänny, selkä joutuu kovemmalle ja kierto jää lyhyeksi.' },
      high: { t: 'Lantio kiertyy liikaa', fix: 'Pidä takimmainen polvi lähes paikallaan ja tunne paine takajalan sisäreunalla.', why: 'Jos lantio pyörii hartioiden mukana, ylävartalon ja lantion välille ei synny jännitettä.' }
    },
    sway: {
      name: 'Lantion sivuliike', unit: ' cm', dec: 0, good: [0, 5], scale: [0, 18], tol: 8, weight: 1.15, phase: 'top', joints: ['lh', 'rh'],
      high: { t: 'Lantio valuu sivulle takaswingissä', fix: 'Kierrä paikallasi, älä siirry. Kuvittele seisovasi tynnyrissä: takalantio kääntyy taakse, mutta ei kosketa reunaa.', why: 'Kun lantio valuu, swingin alin kohta siirtyy, ja lyönnit osuvat välillä maahan ja välillä pallon yläosaan.' }
    },
    head: {
      name: 'Pään sivuliike', unit: ' cm', dec: 0, good: [0, 8], scale: [0, 22], tol: 9, weight: 0.9, phase: 'impact', joints: ['nose'],
      high: { t: 'Pää liikkuu sivulle ennen osumaa', fix: 'Pidä katse pallon takareunassa, kunnes pallo on lähtenyt.', why: 'Pää on swingin keskipiste. Jos se siirtyy, osumakohta siirtyy samalla.' }
    },
    arm: {
      name: 'Etukäsi ylhäällä', unit: '°', dec: 0, good: [145, 180], scale: [90, 180], tol: 40, weight: 0.95, phase: 'top', joints: ['lead'],
      low: { t: 'Etukäsi koukistuu ylhäällä', fix: 'Pidä etukäsi pitkänä ja lopeta takaswingi, kun kyynärpää alkaa taipua.', why: 'Koukkuun mennyt käsi lyhentää kaaren, ja se pitää ehtiä suoristaa ennen osumaa.' }
    },
    rise: {
      name: 'Pään korkeus osumassa', unit: ' cm', dec: 0, good: [-11, 4], scale: [-14, 14], tol: 8, weight: 0.85, phase: 'impact', joints: ['nose'],
      low: { t: 'Painut alas kohti palloa', fix: 'Säilytä polvien kulma aloituksesta osumaan. Pituutesi ei muutu swingin aikana.', why: 'Painuminen vie mailan maahan ennen palloa.' },
      high: { t: 'Nouset ylös osumassa', fix: 'Pidä rintakehä pallon päällä osuman yli ja anna pään nousta vasta, kun pallo on ilmassa.', why: 'Nouseminen vie mailan irti maasta, ja pallosta osutaan yläosaan.' }
    }
  };

  // Yhden kameran kierto on epätarkka, joten se on aina suuntaa antava eikä siitä tehdä pääohjetta.
  const SOFT = ['shoulder', 'hip'];
  function judge(id, val, soft) {
    const m = METRICS[id], [lo, hi] = m.good;
    const off = val < lo ? lo - val : val > hi ? val - hi : 0;
    const side = val < lo ? 'low' : 'high';
    const score = Math.round(100 * (1 - clamp(off / m.tol, 0, 1) * 0.95));
    return { id, val, score, soft, state: off === 0 ? 'ok' : soft || score >= 60 ? 'warn' : 'bad', side: off ? side : null, text: off ? m[side] : null };
  }

  function analyse(frames, hand = 'R') {
    const seen = frames.filter(f => f && f.vis > 0.45);
    if (seen.length < 12 || seen.length < frames.length * 0.6)
      return { error: 'body', msg: 'En nähnyt koko kehoa tarpeeksi hyvin. Kuvaa niin, että pää ja jalat mahtuvat kuvaan ja valoa on riittävästi.' };
    const ph = findSwing(seen);
    if (!ph) return { error: 'swing', msg: 'Videosta ei löytynyt kokonaista swingiä. Kuvaa yksi swingi aloitusasennosta loppuasentoon asti.' };
    const F = { start: seen[ph.start], top: seen[ph.top], impact: seen[ph.impact], finish: seen[ph.finish] };
    const near = i => seen.slice(Math.max(0, i - 2), i + 2);
    const sw = f => Math.abs(f.im.ls[0] - f.im.rs[0]), tl = f => len(sub(mid(f.im.ls, f.im.rs), mid(f.im.lh, f.im.rh)));
    if (median(near(ph.start).map(f => sw(f) / tl(f))) < 0.48)
      return { error: 'angle', msg: 'Video näyttää olevan kuvattu sivulta. Tämä demo mittaa swingin edestä: laita puhelin rintamuksesi eteen, noin kolmen metrin päähän.' };
    const wtl = f => len(sub(mid(f.w.ls, f.w.rs), mid(f.w.lh, f.w.rh)));
    const cm = 100 * median(near(ph.start).map(f => wtl(f) / tl(f)));
    const L = hand === 'R' ? 'l' : 'r';
    const hipX = f => mid(f.im.lh, f.im.rh)[0];
    const back = F.top.t - F.start.t, down = F.impact.t - F.top.t;
    // Mahdoton ajoitus tarkoittaa, että vaiheet tunnistettiin väärin. Silloin ei anneta neuvoja.
    if (ph.impact - ph.top < 2 || ph.top - ph.start < 4 || back / down < 1.2 || back / down > 7)
      return { error: 'timing', msg: 'Swingin vaiheita ei saatu mitattua luotettavasti. Kuvaa uudelleen suoraan edestä hyvässä valossa, ja pidä puhelin paikallaan.' };
    const vals = {
      tempo: back / Math.max(down, 1 / 60),
      shoulder: Math.max(peakTurn(seen.slice(ph.start, ph.top + 1), 'ls', 'rs'), narrowTurn(seen.slice(ph.start, ph.top + 1))),
      hip: peakTurn(seen.slice(ph.start, ph.top + 1), 'lh', 'rh'),
      sway: Math.abs(hipX(F.top) - hipX(F.start)) * cm,
      head: Math.max(...seen.slice(ph.start, ph.impact + 1).map(f => Math.abs(f.im.nose[0] - F.start.im.nose[0]))) * cm,
      arm: median(near(ph.top).map(f => angle3(f.w[L + 's'], f.w[L + 'e'], f.w[L + 'w']))),
      rise: (F.start.im.nose[1] - F.impact.im.nose[1]) * cm
    };
    return report(vals, { start: F.start.t, top: F.top.t, impact: F.impact.t, finish: F.finish.t }, { back, down, hand, slow: ph.slow, soft: ph.impact - ph.top < 6 ? [...SOFT, 'tempo'] : SOFT });
  }

  function report(vals, phases, extra) {
    const soft = extra.soft || SOFT, list = Object.keys(METRICS).map(id => judge(id, vals[id], soft.includes(id)));
    const wt = m => METRICS[m.id].weight * (m.soft ? 0.4 : 1), W = list.reduce((s, m) => s + wt(m), 0);
    const score = Math.round(list.reduce((s, m) => s + m.score * wt(m), 0) / W);
    // Pääohje vaatii selvän poikkeaman: saman swingin toistomittaukset vaihtelivat noin 10 pistettä.
    const order = list.filter(m => m.score < 85 && !m.soft).sort((a, b) => (100 - b.score) * METRICS[b.id].weight - (100 - a.score) * METRICS[a.id].weight);
    return { score, list, order, phases, ...extra };
  }

  // ---------- Esimerkkiswingi: laskettu 3D-malli, joka kulkee saman mittauksen läpi ----------
  const SAMPLE = { W: 720, H: 960, start: 0.7, top: 1.52, impact: 1.88, finish: 2.45, dur: 3.1 };
  const ease = x => x * x * (3 - 2 * x);

  function ik(a, b, l1, l2, pole) {
    let d = sub(b, a), dist = len(d);
    const dd = Math.min(dist, (l1 + l2) * 0.999), u = mul(d, 1 / (dist || 1));
    const x = (l1 * l1 - l2 * l2 + dd * dd) / (2 * dd), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
    const k = u.reduce((s, v, i) => s + v * pole[i], 0);
    let p = sub(pole, mul(u, k)); p = mul(p, 1 / (len(p) || 1));
    return add(add(a, mul(u, x)), mul(p, h));
  }

  // o.amp ja o.fin: takaswingin ja läpiviennin laajuus, o.sway/o.dip: sivuliikkeen ja korkeuden kerroin, o.arm: käsien koukistus
  // Mailan pään paikka osumassa: samaan kohtaan se asetetaan myös alkuasennossa
  const hitAt = {}, ballX = (sway, dip) => hitAt[sway + '_' + dip] ??= samplePose(SAMPLE.impact, { sway, dip }).club[0];
  function samplePose(t, o = {}) {
    const S = SAMPLE, { amp = 1, fin = 1, sway: kS = 1, dip: kD = 1, arm: kA = 1 } = o;
    const b = ease(clamp((t - S.start) / (S.top - S.start), 0, 1));
    const dRaw = clamp((t - S.top) / (S.impact - S.top), 0, 1), d = Math.pow(dRaw, 1.8), dh = ease(dRaw);
    const f = 1 - Math.pow(1 - clamp((t - S.impact) / (S.finish - S.impact), 0, 1), 2.2);
    const seq = (top, imp, end, dd = d) => b * amp * top + dd * (imp - amp * top) + f * fin * (end - imp);
    const phi = seq(152, 0, -158) / D, sh = seq(64, -18, -95) / D, hp = seq(40, -38, -88, dh) / D;
    const sway = kS * seq(-0.095, 0.05, 0.1, dh), headX = kS * seq(-0.05, -0.02, 0.08), dip = kD * seq(0.02, 0.01, -0.06);
    const hip = [sway, -0.93, 0], chest = [sway * 0.5 + seq(-0.01, -0.03, 0.05), -1.38 + dip * 0.6, -0.2 + f * 0.16];
    const pair = (c, w, a, tilt) => [[c[0] + w * Math.cos(a), c[1] + tilt, c[2] - w * Math.sin(a)], [c[0] - w * Math.cos(a), c[1] - tilt, c[2] + w * Math.sin(a)]];
    const [ls, rs] = pair(chest, 0.195, sh, seq(0.06, -0.05, 0.02) - 0.015), [lh, rh] = pair(hip, 0.125, hp, 0);
    const beta = 0.62, R = 0.6;
    let hand = add(chest, [-R * Math.sin(phi), R * Math.cos(phi) * Math.cos(beta) + 0.03, -R * Math.cos(phi) * Math.sin(beta) * 0.9 - 0.06]);
    const reach = (from, max) => { const v = sub(hand, from), l = len(v); if (l > max) hand = add(from, mul(v, max / l)); };
    reach(rs, 0.575); reach(ls, 0.578 - kA * 0.045 * b * (1 - d) - 0.08 * f * fin);
    const psi = phi + seq(95, 0, -70) / D;
    // Mailan pää käy maassa pallon takana sekä alkuasennossa että osumassa, muualla se kulkee swingin tasossa
    const cdir = [-Math.sin(psi), Math.cos(psi) * Math.cos(0.5), -Math.cos(psi) * Math.sin(0.5) - 0.12], u = mul(cdir, 1 / len(cdir)), low = Math.pow(Math.max(0, Math.cos(psi)), 6);
    const uy = u[1] + (clamp(-0.045 - hand[1], 0, 0.99) - u[1]) * low, still = Math.pow(1 - b, 8), ux = still > 0.01 ? u[0] + (ballX(kS, kD) - hand[0] - u[0]) * still : u[0], rest = Math.sqrt(Math.max(0, 1 - ux * ux - uy * uy)), club = add(hand, [ux, uy, u[2] <= 0 ? -rest : rest]);
    const la = [0.24, -0.06, 0], ra = [-0.24, -0.06 - f * fin * 0.09, f * fin * 0.05];
    const rk = ik(rh, ra, 0.45, 0.45, [-0.1 + f * fin * 0.9, 0, -1]), lk = ik(lh, la, 0.45, 0.45, [0.1, 0, -1]);
    const j = { nose: [headX, -1.63 + dip, -0.36 + f * 0.2], ls, rs, le: ik(ls, hand, 0.29, 0.29, [0.5, 1, 0]), re: ik(rs, hand, 0.29, 0.29, [-0.5, 1, 0.1]), lw: add(hand, [0.015, -0.02, 0]), rw: add(hand, [-0.015, 0.02, 0]), lh, rh, lk, rk, la, ra };
    return { t, j, hand, club, sh };
  }

  function sampleFrame(t) {
    const p = samplePose(t), k = 408, f = { t, im: {}, w: {}, vis: 1 }, c = mid(p.j.lh, p.j.rh);
    const px = q => [SAMPLE.W * 0.5 + q[0] * k, SAMPLE.H * 0.875 + q[1] * k - q[2] * 40];
    for (const n in p.j) { f.im[n] = px(p.j[n]); f.w[n] = sub(p.j[n], c); }
    f.hand = px(p.hand); f.club = px(p.club); f.sh = p.sh;
    return f;
  }
  const sampleFrames = (fps = 30) => Array.from({ length: Math.floor(SAMPLE.dur * fps) }, (_, i) => sampleFrame(i / fps));

  // ---------- Kierrokset ----------
  const diff = r => (r.score - r.cr) * 113 / r.slope;
  // Maailman tasoitusjärjestelmän taulukko: [kierroksia, parhaita, korjaus]
  const WHS = [[3, 1, -2], [4, 1, -1], [5, 1, 0], [6, 2, -1], [8, 2, 0], [11, 3, 0], [14, 4, 0], [16, 5, 0], [18, 6, 0], [19, 7, 0], [20, 8, 0]];
  // Tasoitukseen lasketaan vain täydet kierrokset, joista tiedetään kentän vaikeus
  const counts = r => r.cr > 0 && r.slope > 0 && (r.holes || 18) === 18;
  function handicap(rounds) {
    const last = rounds.filter(counts).slice(-20).map(diff).sort((a, b) => a - b), n = last.length;
    if (n < 3) return null;
    const [, k, adj] = WHS.find(r => n <= r[0]);
    return Math.min(54, Math.round((mean(last.slice(0, k)) + adj) * 10) / 10);
  }
  const history = all => { const rounds = all.filter(counts); return hist(rounds); };
  const hist = rounds => rounds.map((r, i) => ({ d: r.d, v: handicap(rounds.slice(0, i + 1)) })).filter(x => x.v != null);

  // Suuntaa antava vertailutaso tasoituksen mukaan: väylät %, greenit %, putit, pelastukset %, rangaistukset
  const BENCH = [[0, 55, 60, 31, 50, 0.6], [5, 52, 46, 32, 40, 0.9], [10, 49, 34, 33, 32, 1.3], [15, 47, 25, 34, 26, 1.8], [20, 44, 18, 35, 21, 2.4], [30, 38, 8, 37.5, 14, 3.6], [54, 28, 2, 41, 7, 6]];
  function bench(h) {
    h = clamp(h, 0, 54);
    const i = Math.max(1, BENCH.findIndex(b => h <= b[0])), a = BENCH[i - 1], b = BENCH[i], k = (h - a[0]) / (b[0] - a[0]);
    const v = a.map((x, n) => x + (b[n] - x) * k);
    return { fir: v[1], gir: v[2], putts: v[3], ud: v[4], pen: v[5] };
  }
  function stats(rounds) {
    const n = rounds.length, f = rounds.filter(r => r.fir != null), s = k => rounds.reduce((a, r) => a + (r[k] || 0), 0);
    const per = k => { const q = rounds.filter(r => r[k] != null); return q.length ? q.reduce((a, r) => a + r[k] * 18 / (r.holes || 18), 0) / q.length : null; }, gir = per('gir');
    return { n, score: per('score'), fir: f.length ? 100 * f.reduce((a, r) => a + r.fir, 0) / (14 * f.length) : null, gir: gir == null ? null : 100 * gir / 18, putts: per('putts'), pen: per('pen'), ud: s('udAtt') ? 100 * s('ud') / s('udAtt') : null };
  }
  const AREAS = { short: 'Lähipeli', approach: 'Lähestymiset', putt: 'Putit', tee: 'Avaukset' };
  function losses(rounds, target) {
    const s = stats(rounds), b = bench(target), g = (b.gir - s.gir) / 100 * 18;
    const v = {
      tee: (s.fir == null ? 0 : (b.fir - s.fir) / 100 * 14 * 0.35) + (s.pen - b.pen),
      approach: g * 0.8,
      short: s.ud == null ? 0 : (b.ud - s.ud) / 100 * 18 * (1 - s.gir / 100),
      putt: s.putts - (b.putts - g * 0.35)
    };
    return { s, b, list: Object.keys(v).map(id => ({ id, name: AREAS[id], v: v[id] })).sort((x, y) => y.v - x.v) };
  }

  // ---------- Treeniohjelma ----------
  // place: k = koti, r = range, g = kenttä tai harjoitusalue
  const DRILLS = [
    { id: 'tempo1', fix: 'tempo', place: 'kr', min: 10, n: 'Yy-kaa-koo-nyt', how: ['Ota rauta 7 ja puolikas swingi.', 'Laske taakse ”yy-kaa-koo” ja lyö sanalla ”nyt”.', 'Tee 10 ilman palloa ja sen jälkeen 15 pallolla.'], goal: w => `${6 + w}/10 lyöntiä samalla rytmillä` },
    { id: 'shoulder1', fix: 'shoulder', place: 'kr', min: 10, n: 'Maila hartioilla', how: ['Aseta maila hartioillesi ja ota aloitusasento.', 'Kierrä, kunnes mailan pää osoittaa palloon.', 'Pidä kaksi sekuntia ja palaa.'], goal: w => `${8 + w * 2} toistoa niin, että mailan pää osoittaa palloon` },
    { id: 'hip1', fix: 'hip', place: 'k', min: 8, n: 'Takamus seinään', how: ['Seiso selkä seinään päin, noin 5 cm irti.', 'Kosketa takaswingissä seinää takimmaisella pakaralla.', 'Kosketa alaswingissä etummaisella.'], goal: w => `${10 + w * 2} puhdasta toistoa` },
    { id: 'sway1', fix: 'sway', place: 'kr', min: 10, n: 'Tuoli lantion vieressä', how: ['Aseta tuoli tai bägi parin sentin päähän takalantiosta.', 'Tee takaswingi koskematta siihen.', 'Jos kosketat, aloita sarja alusta.'], goal: w => `${6 + w * 2} swingiä peräkkäin ilman kosketusta` },
    { id: 'head1', fix: 'head', place: 'k', min: 8, n: 'Otsa seinää vasten', how: ['Nojaa otsalla kevyesti seinään, pyyhe välissä.', 'Laita kädet ristiin rinnalle ja kierrä hitaasti taakse ja eteen.', 'Paine otsalla pysyy samana koko ajan.'], goal: w => `${10 + w * 2} hidasta toistoa` },
    { id: 'arm1', fix: 'arm', place: 'kr', min: 10, n: 'Kolmen vartin swingi', how: ['Lopeta takaswingi, kun etukäsi on vaakatasossa.', 'Tarkista, että kyynärpää on suorana.', 'Lyö siitä läpi loppuun asti.'], goal: w => `${6 + w}/10 lyöntiä etukäsi suorana` },
    { id: 'rise1', fix: 'rise', place: 'kr', min: 8, n: 'Rintakehä pallon päällä', how: ['Tee puolikas swingi.', 'Pysäytä osuman jälkeen, kun maila on vyötärön korkeudella.', 'Katseen pitää olla yhä pallon paikassa.'], goal: w => `${8 + w} pysäytystä hyvässä asennossa` },
    { id: 'short1', area: 'short', place: 'rg', min: 15, n: 'Chippi tiin viereen', how: ['Laske tii merkiksi greenille, noin kahden askeleen päähän reunasta.', 'Chippaa 10 palloa muutaman metrin päästä greenin ulkopuolelta. Ensimmäinen pomppu tiin viereen, paino etujalalla.', 'Anna pallon rullata loput ja katso, mihin se pysähtyy. Siirrä tiitä, kunnes pallot jäävät reiän lähelle.'], goal: w => `${3 + w}/10 pomppua alle metrin päähän tiistä` },
    { id: 'short2', area: 'short', place: 'rg', min: 20, n: 'Yhdeksän pallon pelastus', how: ['Heitä yhdeksän palloa eri paikkoihin greenin ympärille.', 'Pelaa jokainen reikään asti yhdellä chipillä ja putilla.', 'Kirjaa, montako onnistui.'], goal: w => `${1 + w}/9 pelastusta` },
    { id: 'short3', area: 'short', place: 'rg', min: 15, n: 'Kolme laskeutumispaikkaa', how: ['Merkitse laskeutumispaikat 5, 10 ja 15 metriin.', 'Lyö viisi palloa jokaiseen samalla mailalla.', 'Vaihda vain swingin pituutta.'], goal: w => `${6 + w}/15 palloa metrin sisään` },
    { id: 'app1', area: 'approach', place: 'k', min: 10, n: 'Osuma viivalle', how: ['Vedä matolle viiva teipillä.', 'Ota viiva pallon paikaksi.', 'Mailan pitää koskea mattoon vasta viivan jälkeen.'], goal: w => `${5 + w}/10 osumaa viivan etupuolelle` },
    { id: 'app2', area: 'approach', place: 'r', min: 20, n: 'Virtuaalinen green', how: ['Valitse kaksi merkkiä noin 20 metrin välein.', 'Lyö 10 palloa raudalla 8 ja 10 raudalla 6.', 'Tee aloitusrutiini joka lyönnille.'], goal: w => `${8 + w * 2}/20 merkkien väliin` },
    { id: 'app3', area: 'approach', place: 'rg', min: 15, n: 'Oikea mitta mailoille', how: ['Lyö viisi palloa raudoilla 9, 7 ja 5.', 'Kirjaa kaaren pituus, älä pisintä lyöntiä.', 'Valitse kentällä maila tämän mukaan.'], goal: () => 'Kolmen mailan keskipituus kirjattuna' },
    { id: 'putt1', area: 'putt', place: 'kg', min: 10, n: 'Portti kahdella tiillä', how: ['Aseta kaksi tiitä mailanpään levyiseksi portiksi.', 'Puttaa 1,5 metristä portin läpi.', 'Aloita alusta, jos osut tiihin.'], goal: w => `${10 + w * 3} puttia peräkkäin` },
    { id: 'putt2', area: 'putt', place: 'kg', min: 10, n: 'Pituustikkaat', how: ['Merkitse 3, 5 ja 7 metriä (kotona 2, 3 ja 4).', 'Puttaa jokaiseen kolme palloa.', 'Pallo saa jäädä enintään mailan mitan yli.'], goal: w => `${4 + w}/9 oikean mittaista` },
    { id: 'putt3', area: 'putt', place: 'g', min: 15, n: 'Kello', how: ['Aseta kahdeksan palloa metrin päähän reiän ympärille.', 'Upota kaikki järjestyksessä.', 'Siirry askel kauemmas, kun kierros on täysi.'], goal: w => `${5 + Math.min(w, 3)}/8 sisään` },
    { id: 'tee1', area: 'tee', place: 'r', min: 15, n: 'Väylä rangella', how: ['Valitse 30 metriä leveä väylä kahdesta merkistä.', 'Lyö 10 avausta samalla rutiinilla.', 'Jos kaksi peräkkäin menee ohi, vaihda lyhyempään mailaan.'], goal: w => `${4 + w}/10 väylälle` },
    { id: 'tee2', area: 'tee', place: 'kr', min: 8, n: 'Avausrutiini', how: ['Valitse maali ja välipiste metrin päähän pallosta.', 'Yksi harjoitusswingi, yksi hengitys, lyönti.', 'Koko rutiini alle 20 sekunnissa.'], goal: w => `${8 + w} samanlaista rutiinia` }
  ];
  const PLACE = { k: 'Koti', r: 'Range', g: 'Kenttä' };

  // prefer: { harjoitus: miksi juuri tälle pelaajalle }, lvl: { harjoitus: tason muutos palautteen mukaan }
  function plan({ days, places, areas, fault, prefer = {}, lvl = {} }) {
    const okPlace = d => [...d.place].some(p => places.includes(p));
    const pool = a => { const all = DRILLS.filter(d => d.area === a), ok = all.filter(okPlace); return ok.sort((x, y) => !!prefer[y.id] - !!prefer[x.id]); };
    const swing = DRILLS.find(d => d.fix === fault && okPlace(d));
    const usable = areas.filter(a => pool(a).length);
    const must = DRILLS.filter(d => prefer[d.id] && d.area && !usable.slice(0, 2).includes(d.area) && okPlace(d));
    const weeks = [], use = {};
    const next = a => { const p = pool(a); use[a] = (use[a] || 0) + 1; return p[(use[a] - 1) % p.length]; };
    for (let w = 0; w < 4; w++) {
      const ses = [];
      for (let s = 0; s < days; s++) {
        const main = usable[s % 2 === 0 || usable.length < 2 ? 0 : 1], side = usable[(s % 2 === 0 ? 1 + ((w + s / 2) % Math.max(1, usable.length - 1)) : 0) % Math.max(1, usable.length)];
        const ds = [];
        const put = d => { if (d && !ds.some(x => x.id === d.id)) ds.push(d); };
        if (swing) put(swing);
        if (main) { put(next(main)); }
        if (must.length && s % 2 === 1) put(must[w % must.length]); else if (side) { put(next(side)); }
        if (ds.length < 3 && main) put(next(main));
        ses.push({ id: `w${w + 1}s${s + 1}`, main, drills: ds.map(d => ({ id: d.id, n: d.n, min: d.min, how: d.how, goal: d.goal(clamp(w + (lvl[d.id] || 0), 0, 4)), lvl: lvl[d.id] || 0, why: prefer[d.id], kind: d.fix ? 'Swingi' : AREAS[d.area], place: PLACE[[...d.place].find(p => places.includes(p))] })), min: ds.reduce((a, d) => a + d.min, 0) });
      }
      weeks.push({ n: w + 1, title: ['Oikea liike', 'Toistoja', 'Painetta mukaan', 'Mittaa tulos'][w], ses });
    }
    return weeks;
  }

  const api = { counts, JOINTS, METRICS, AREAS, SAMPLE, PLACE, DRILLS, fromMediaPipe, findSwing, analyse, report, samplePose, sampleFrame, sampleFrames, handicap, history, bench, stats, losses, plan, diff, mid, clamp };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Engine = api;
})(typeof self !== 'undefined' ? self : this);
