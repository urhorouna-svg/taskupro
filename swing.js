// Swingi: esimerkkihahmon piirto, videon analysointi puhelimessa ja toistin.
{
  const E = Engine, S = E.SAMPLE;
  const BONES = [['ls', 'rs'], ['lh', 'rh'], ['ls', 'lh'], ['rs', 'rh'], ['ls', 'le'], ['le', 'lw'], ['rs', 're'], ['re', 'rw'], ['lh', 'lk'], ['lk', 'la'], ['rh', 'rk'], ['rk', 'ra']];

  // ---- Esimerkkipelaaja ----
  // p = nivelten kuvapisteet. o: hand, club (puuttuu = ei mailaa), rFront, behind, look, side (kuvattu sivulta), hot (korostettu käsi)
  function drawPlayer(c, p, o) {
    const line = (pts, w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.stroke(); };
    const club = () => {
      if (!o.club) return;
      line([o.hand, o.club], 5, o.shaft || '#dfe5e8');
      const a = Math.atan2(o.club[1] - o.hand[1], o.club[0] - o.hand[0]);
      c.save(); c.translate(...o.club); c.rotate(a); c.fillStyle = '#39434a'; c.beginPath(); c.roundRect(-10, -26, 20, 34, 6); c.fill(); c.restore();
      line([o.hand, [o.hand[0] + (o.club[0] - o.hand[0]) * 0.22, o.hand[1] + (o.club[1] - o.hand[1]) * 0.22]], 8, '#20272b');
    };
    if (o.behind) club();
    const leg = (h, k, a, col) => { line([h, k], 44, col); line([k, a], 34, col); c.fillStyle = '#f6f6f2'; c.beginPath(); c.ellipse(a[0] + (o.side ? 12 : 0), a[1] + 16, o.side ? 38 : 30, 15, 0, 0, 7); c.fill(); };
    const R = () => leg(p.rh, p.rk, p.ra, '#1d2f45'), L = () => leg(p.lh, p.lk, p.la, '#26405e'); if (o.side) { L(); R(); } else { R(); L(); }
    const arm = (s, e, w, k) => { line([s, e], 27, o.hot === k ? '#ffd91a' : '#e8e4d8'); line([e, w], 19, o.hot === k ? '#ffd91a' : '#c98f68'); }, la = () => arm(p.ls, p.le, p.lw, 'l'), ra = () => arm(p.rs, p.re, p.rw, 'r');
    if (!o.cross) o.rFront ? la() : ra();
    c.fillStyle = '#26405e'; c.strokeStyle = '#26405e'; c.lineWidth = o.side ? 62 : 42; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(...p.lh); c.lineTo(...p.rh); c.stroke();
    c.fillStyle = c.strokeStyle = '#f4f1e6'; c.lineWidth = o.side ? 56 : 40; c.beginPath(); [p.ls, p.rs, p.rh, p.lh].forEach((q, i) => i ? c.lineTo(q[0], q[1] - (i > 1 ? 24 : 0)) : c.moveTo(...q)); c.closePath(); c.stroke(); c.fill();
    const n = E.mid(p.ls, p.rs), hd = [p.nose[0] * 0.75 + n[0] * 0.25, p.nose[1] - 4];
    line([n, hd], 30, '#b97f5a');
    c.fillStyle = '#c98f68'; c.beginPath(); c.ellipse(hd[0], hd[1], 33, 41, 0, 0, 7); c.fill();
    c.fillStyle = '#0f5132'; c.beginPath(); c.ellipse(hd[0], hd[1] - 14, 36, 32, 0, Math.PI, 0); c.fill();
    c.beginPath(); c.ellipse(hd[0] + (o.look || 0), hd[1] - 12, 34, 8, 0, 0, 7); c.fill();
    if (o.cross) { la(); ra(); } else o.rFront ? ra() : la();
    if (!o.behind) club();
    if (!o.cross) { c.fillStyle = '#fff'; c.beginPath(); c.arc(o.hand[0], o.hand[1], 15, 0, 7); c.fill(); }
    return hd;
  }
  function drawSample(c, t) {
    const f = E.sampleFrame(t), p = f.im, W = S.W, H = S.H, g = c.createLinearGradient(0, 0, 0, H * 0.62);
    g.addColorStop(0, '#7fc0dd'); g.addColorStop(1, '#fbe6b0'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const hill = (y, a, col, ph) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 20) c.lineTo(x, y + Math.sin(x / 95 + ph) * a + Math.sin(x / 37 + ph * 2) * a * 0.4); c.lineTo(W, H); c.fill(); };
    hill(500, 22, '#7fae90', 1); hill(545, 16, '#4c8c62', 3.1);
    c.fillStyle = '#6fb765'; c.fillRect(0, 585, W, H);
    c.fillStyle = '#7fc574'; for (let i = 0; i < 4; i++) c.fillRect(0, 600 + i * i * 22, W, 10 + i * 9);
    [[90, 604, '#e23b2a'], [610, 596, '#ffd91a'], [500, 588, '#fff']].forEach(([x, y, col]) => { c.fillStyle = '#f4f4f0'; c.fillRect(x, y - 46, 3, 46); c.fillStyle = col; c.beginPath(); c.moveTo(x + 3, y - 46); c.lineTo(x + 30, y - 38); c.lineTo(x + 3, y - 29); c.fill(); });
    c.fillStyle = '#4e9a50'; c.fillRect(0, 760, W, H);
    c.fillStyle = '#2e7a48'; c.beginPath(); c.moveTo(130, 775); c.lineTo(590, 775); c.lineTo(680, 925); c.lineTo(40, 925); c.fill();
    c.fillStyle = '#0003'; c.beginPath(); c.ellipse(E.mid(p.la, p.ra)[0], p.la[1] + 22, 165, 20, 0, 0, 7); c.fill();
    const ball = [W * 0.5 + 8, 884], fly = t - S.impact;
    drawPlayer(c, p, { hand: f.hand, club: f.club, rFront: f.w.rs[2] < f.w.ls[2], behind: t > S.start + 0.5 && t < S.top + 0.14 || t > S.impact + 0.32, look: t < S.impact + 0.12 ? 0 : 26 * E.clamp((t - S.impact - 0.12) * 4, 0, 1) });
    if (fly < 0.02) { c.fillStyle = '#ffd91a'; c.beginPath(); c.arc(...ball, 9, 0, 7); c.fill(); }
    else if (fly < 0.4) { c.fillStyle = '#ffd91a'; c.beginPath(); c.arc(ball[0] + fly * 950, ball[1] - fly * 1500, 9 - fly * 14, 0, 7); c.fill(); }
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
  window.Swing = { drawPlayer, sampleSource, videoSource, Player };
}
