{
  const E = Engine, $ = s => document.querySelector(s), view = $('#view'), nav = $('#nav'), sheet = $('#sheet'), panel = $('#panel');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const nf = (v, d = 0) => { const r = Number(v).toFixed(d); return (Number(r) === 0 ? (0).toFixed(d) : r).replace('.', ',').replace('-', '−'); };
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const day = (s, y) => { const [a, b, c] = s.split('-'); return `${+c}.${+b}.${y ? a : ''}`; };
  const plus = n => { const d = new Date(); d.setDate(d.getDate() + n); return d; };
  const PRICE = { m: { p: 9.9, n: 'Kuukausi', per: 'kk' }, y: { p: 69, n: 'Vuosi', per: 'vuosi' } }, TRIAL = 14, FREE_SWINGS = 3;

  // ---------- Tila ----------
  const R = (d, course, cr, slope, par, score, fir, gir, putts, pen, ud, udAtt) => ({ id: d, d, course, cr, slope, par, score, fir, gir, putts, pen, ud, udAtt });
  const seed = () => ({
    v: 1, hand: 'R', days: 3, places: ['k', 'r'], target: 15, plan: 'free', bill: 'm', trial: null, used: 0, month: iso(new Date()).slice(0, 7), done: { w1s1sway1: 1, w1s1short1: 1, w1s1putt1: 1 }, draft: null,
    rounds: [
      R('2026-05-09', 'Kotikenttä', 70.8, 128, 72, 105, 4, 1, 39, 4, 1, 14), R('2026-05-24', 'Kotikenttä', 70.8, 128, 72, 102, 5, 2, 38, 4, 1, 13),
      R('2026-06-07', 'Rantakenttä', 71.6, 131, 72, 100, 5, 2, 38, 3, 2, 14), R('2026-06-20', 'Kotikenttä', 70.8, 128, 72, 98, 6, 3, 37, 3, 1, 13),
      R('2026-07-05', 'Metsäkenttä', 69.9, 125, 71, 97, 5, 3, 37, 3, 2, 13), R('2026-07-18', 'Kotikenttä', 70.8, 128, 72, 96, 6, 3, 36, 2, 1, 14),
      R('2026-08-08', 'Rantakenttä', 71.6, 131, 72, 97, 6, 2, 36, 3, 2, 14), R('2026-08-23', 'Kotikenttä', 70.8, 128, 72, 94, 6, 3, 35, 2, 1, 13),
      R('2026-09-12', 'Kotikenttä', 70.8, 128, 72, 93, 7, 4, 35, 2, 2, 13), R('2026-10-03', 'Metsäkenttä', 69.9, 125, 71, 92, 6, 3, 35, 2, 2, 13)],
    swings: [{ d: '2026-08-15', vals: { tempo: 1.9, shoulder: 62, hip: 34, sway: 13, head: 11, arm: 118, rise: 6 } }, { d: '2026-09-20', vals: { tempo: 2.1, shoulder: 68, hip: 36, sway: 12, head: 8, arm: 122, rise: 5 } }, { d: '2026-10-11', vals: E.analyse(E.sampleFrames(30)).list.reduce((o, m) => (o[m.id] = m.val, o), {}) }]
  });
  const KEY = 'taskupro.v1';
  let st; try { st = JSON.parse(localStorage.getItem(KEY)); } catch { }
  if (!st || st.v !== 1) st = seed();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { } };
  if (st.month !== iso(new Date()).slice(0, 7)) { st.month = iso(new Date()).slice(0, 7); st.used = 0; }

  const trialLeft = () => { if (st.plan !== 'trial') return 0; const [y, m, d] = st.trial.split('-').map(Number), n = new Date(); return Math.max(0, TRIAL - Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate()) - new Date(y, m - 1, d)) / 864e5)); };
  if (st.plan === 'trial' && !trialLeft()) { st.plan = 'free'; st.ended = true; }
  const pro = () => st.plan !== 'free';
  const lastSwing = () => { const s = st.swings.at(-1); return s && { d: s.d, ...E.report(s.vals, {}, { soft: s.soft }) }; };
  const recent = n => st.rounds.slice(-n);
  let span = 5, tab = 'koti', src = null, player = null, focusM = null, stop = null, cam = null, bad = null, week = 0, open = null;

  function makePlan() {
    const l = st.rounds.length ? E.losses(recent(5), st.target).list.map(x => x.id) : ['short', 'putt', 'approach', 'tee'];
    return E.plan({ days: st.days, places: st.places, areas: l, fault: lastSwing()?.order[0]?.id });
  }
  const sesDone = s => s.drills.every(d => st.done[s.id + d.id]);
  function nextSession() { const w = makePlan(); for (const x of w) for (const s of x.ses) if (!sesDone(s)) return { w: x, s }; return null; }

  const ICON = {
    koti: '<path d="M4 21V4l11 4-11 4"/><path d="M2 21h20"/>', swingi: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    treeni: '<path d="M5 12l4 4L19 6"/><path d="M4 21h16"/>', kierrokset: '<path d="M5 3h14v18H5z"/><path d="M9 8h6M9 12h6M9 16h3"/>', kehitys: '<path d="M3 6l6 6 4-3 8 9"/><path d="M21 12v6h-6"/>'
  };
  const TABS = { koti: 'Koti', treeni: 'Treeni', swingi: 'Swingi', kierrokset: 'Kierrokset', kehitys: 'Kehitys' };
  const svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;
  const top = t => `<header class="top"><h1>${t}</h1><button class="icon" data-act="profile" aria-label="Oma profiili ja tilaus">OP</button></header>`;
  const proBand = (t, p) => pro() ? '' : `<section class="pro"><h2>${t}</h2><p>${p}</p><button class="btn y" data-act="paywall">Kokeile ${TRIAL} päivää ilmaiseksi</button></section>`;

  // ---------- Näkymät ----------
  const V = {
    koti() {
      const h = E.handicap(st.rounds), hist = E.history(st.rounds), from = hist[0]?.v ?? h, k = h == null ? 0 : E.clamp((from - h) / Math.max(0.1, from - st.target), 0, 1);
      const n = nextSession(), l = st.rounds.length ? E.losses(recent(5), st.target).list[0] : null, s = lastSwing();
      return `<section id="hero"><header class="top"><h1>Taskupro</h1><button class="icon" data-act="profile" aria-label="Oma profiili ja tilaus">OP</button></header>
        <div class="big"><p>Tasoitus</p><p class="num">${h == null ? '–' : nf(h, 1)}</p><p>${h == null ? 'Lisää kolme kierrosta' : h <= st.target ? 'Tavoite saavutettu' : `${nf(h - st.target, 1)} tavoitteeseen`}</p></div>${hole(k)}</section>
      ${n ? `<section class="next"><p>Seuraava treeni, ${n.s.min} min</p><h2>${n.s.main ? E.AREAS[n.s.main] : 'Swingi'}</h2><p>${n.s.drills.map(d => d.n).join(', ')}</p><button class="btn" data-act="session" data-id="${n.s.id}">Aloita treeni</button></section>` : `<section class="next"><h2>Kuukauden treenit on tehty</h2><p>Kuvaa swingi uudelleen, niin näet, mikä muuttui.</p><button class="btn" data-go="swingi">Kuvaa swingi</button></section>`}
      <section class="sec"><h2>Mitä valmentaja näkee nyt</h2><div>
        ${l && l.v > 0.2 ? `<button class="row" data-go="kierrokset"><span><b>${l.name}</b><small>vie eniten lyöntejä kierroksella</small></span><span class="num bad">${nf(l.v, 1)}</span></button>` : ''}
        ${s ? `<button class="row" data-go="swingi"><span><b>${s.order[0] ? s.order[0].text.t : 'Swingissä ei selvää korjattavaa'}</b><small>swingi ${day(s.d)}, pisteet sadasta</small></span><span class="num">${s.score}</span></button>` : ''}
        <button class="row" data-act="round"><span><b>Lisää kierros</b><small>${st.rounds.length ? 'viimeisin ' + day(st.rounds.at(-1).d) + ', ' + st.rounds.at(-1).score + ' lyöntiä' : 'tasoitus lasketaan kolmesta kierroksesta'}</small></span><span class="num">+</span></button>
      </div><p class="fine" style="margin-top:8px">Valmiit kierrokset ja swingit ovat esimerkkejä.</p></section>
      ${proBand('Koko valmentaja käyttöön', 'Kaikki swingin mittaukset, neljän viikon ohjelma ja tarkka erittely siitä, mihin lyönnit menevät.')}`;
    },

    swingi() {
      if (cam) return camView();
      if (stop) return `${top('Swingi')}<div class="busy"><h2 id="bt">Valmistellaan</h2><progress id="bp" max="1" value="0"></progress><p class="fine" style="margin-top:12px">Video analysoidaan tällä laitteella. Sitä ei lähetetä minnekään.</p><div class="btns"><button class="btn o" data-act="stop">Keskeytä</button></div></div>`;
      src ||= Swing.sampleSource();
      const r = src.res, first = r.order[0], left = Math.max(0, FREE_SWINGS - st.used);
      const maybe = r.list.find(m => m.state !== 'ok');
      const drill = first && E.DRILLS.find(d => d.fix === first.id);
      const met = m => { const M = E.METRICS[m.id], [a, b] = M.scale, x = v => 100 * E.clamp((v - a) / (b - a), 0, 1), w = { ok: 'Kunnossa', warn: 'Hiottavaa', bad: 'Korjaa' }[m.state];
        return `<button class="m" data-act="metric" data-id="${m.id}" aria-pressed="${focusM === m.id}"><span class="h"><span>${M.name}</span><span>${nf(m.val, M.dec)}${M.unit}</span></span><span class="track"><i style="left:${x(M.good[0])}%;right:${100 - x(M.good[1])}%"></i><u style="left:${x(m.val)}%"></u></span><span class="st ${m.state}">${w}</span>${m.soft ? '<span class="fine"> (suuntaa antava)</span>' : ''}${m.text ? `<span class="fine"> ${m.text.t}. ${m.text.fix}</span>` : ''}</button>`; };
      return `${top('Swingi')}${bad ? `<div class="err" role="alert"><h3>Analyysi ei onnistunut</h3><p>${esc(bad)}</p></div>` : ''}
      <div id="film"><canvas id="cv" role="img" aria-label="Swingi ja siihen piirretty kehon asento"></canvas>
        <div class="ctl"><button data-act="play" id="pb" aria-label="Toista"></button><input type="range" id="scrub" min="0" max="1000" value="0" aria-label="Kohta videossa"><button data-act="rate" id="rb" aria-label="Toistonopeus">0,5×</button></div>
        <div class="chips">${[['start', 'Aloitus'], ['top', 'Ylhäällä'], ['impact', 'Osuma'], ['finish', 'Loppu']].map(([k, n]) => `<button data-act="phase" data-id="${k}" aria-pressed="false">${n}</button>`).join('')}</div></div>
      ${first ? `<section class="first"><p>Korjaa tämä ensin</p><h2>${first.text.t}</h2><p><strong>${first.text.fix}</strong></p><p>${first.text.why}</p><button class="btn" data-act="drill" data-id="${drill.id}">Harjoitus: ${drill.n}</button></section>` : `<section class="first"><h2>Ei selvää korjattavaa</h2><p>Luotettavimmat mittaukset ovat kunnossa.${maybe ? ` Kannattaa silti katsoa: ${E.METRICS[maybe.id].name.toLowerCase()}. Arvio on epävarma, joten tarkista se videosta itse.` : ' Pidä sama liike ja siirrä treeni lähipeliin.'}</p></section>`}
      <section class="sec"><h2>${src.kind === 'sample' ? 'Kuvaa oma swingisi' : 'Kuvaa uudelleen'}</h2>
        <div class="btns"><button class="btn" data-act="film">Kuvaa swingi</button><button class="btn o" data-act="pick">Valitse video puhelimesta</button>${src.kind === 'video' ? '<button class="btn o" data-act="sample">Näytä esimerkki</button>' : ''}</div>
        <p class="fine" style="margin-top:10px">${src.kind === 'sample' ? 'Yllä oleva pelaaja on esimerkki. ' : ''}${pro() ? '' : `Ilmaisia analyyseja jäljellä tässä kuussa: ${left}. `}Video ei lähde puhelimesta.</p>
        <ol class="how"><li>Laita puhelin eteesi noin kolmen metrin päähän, vyötärön korkeudelle ja pystyasentoon.</li><li>Koko kehon pitää näkyä päästä jalkoihin, myös kädet ylhäällä.</li><li>Kuvaa yksi swingi alusta loppuun. Myös hidastuskuva käy.</li></ol></section>
      <section class="sec"><div class="scorebar"><span class="num">${r.score}</span><h2>pistettä sadasta</h2></div>
        <p class="fine">Napauta mittausta, niin näet sen kuvassa. Vaalea alue on tavoite.</p>
        ${pro() ? r.list.map(met).join('') : (first ? met(first) : met(r.list[0])) + `<div class="lock"><h3>${r.list.length - 1} muuta mittausta</h3><p>${r.list.filter(m => m.id !== (first || r.list[0]).id).map(m => E.METRICS[m.id].name.toLowerCase()).join(', ')}.</p><div class="btns"><button class="btn y" data-act="paywall">Avaa kaikki mittaukset</button></div></div>`}
        <p class="fine" style="margin-top:14px">Mitat on arvioitu yhdestä videosta. Senttien ja asteiden tarkkuus riittää suunnan näyttämiseen, ei millimetreihin. Mailaa ja pallon lentoa demo ei mittaa.</p></section>`;
    },

    treeni() {
      const w = makePlan(), all = w.flatMap(x => x.ses), dn = all.filter(sesDone).length, l = st.rounds.length ? E.losses(recent(5), st.target).list : [], s = lastSwing();
      week = Math.min(week, 3); const cur = w[week], locked = !pro() && week > 0;
      return `${top('Treeniohjelma')}<section class="sec" style="padding-top:8px"><p>${l[0] ? `Painotus: <b>${l[0].name.toLowerCase()}</b> ja ${l[1].name.toLowerCase()}, koska niissä menee eniten lyöntejä.` : 'Lisää kierroksia, niin ohjelma painottuu heikoimpaan osa-alueeseen.'} ${s?.order[0] ? `Swingistä mukana: ${E.METRICS[s.order[0].id].name.toLowerCase()}.` : ''}</p>
        <div class="meter" role="img" aria-label="${dn} treeniä ${all.length}:stä tehty"><i style="width:${100 * dn / all.length}%"></i></div><p class="fine">${dn}/${all.length} treeniä tehty</p>
        <div class="light chips">${w.map((x, i) => `<button data-act="week" data-id="${i}" aria-pressed="${i === week}">Viikko ${x.n}</button>`).join('')}</div></section>
      <section class="sec"><h2>${cur.title}</h2>${locked ? `<div class="lock"><p>Viikot 2–4 vaikeutuvat sitä mukaa, kun tulokset paranevat.</p><div class="btns"><button class="btn y" data-act="paywall">Avaa koko ohjelma</button></div></div>` :
        `<div>${cur.ses.map((x, i) => `<div class="ses"><button data-act="session" data-id="${x.id}"><span class="dot ${sesDone(x) ? 'on' : ''}">${sesDone(x) ? '✓' : i + 1}</span><span><b>${x.main ? E.AREAS[x.main] : 'Swingi'}</b><small class="fine" style="display:block">${x.drills.map(d => d.n).join(', ')}</small></span><span class="fine">${x.min} min</span></button></div>`).join('')}</div>`}</section>
      <section class="sec"><h2>Muokkaa ohjelmaa</h2>${planForm()}</section>`;
    },

    kierrokset() {
      if (!st.rounds.length) return `${top('Kierrokset')}<section class="sec"><h2>Ei vielä kierroksia</h2><p>Lisää ensimmäinen kierros. Analyysi alkaa heti, ja tasoitus lasketaan kolmesta kierroksesta.</p><div class="btns"><button class="btn" data-act="round">Lisää kierros</button></div></section>`;
      const n = Math.min(span, st.rounds.length), a = E.losses(recent(n), st.target), t = a.list[0], mx = Math.max(1, ...a.list.map(x => Math.abs(x.v))), show = pro() ? a.list : a.list.slice(0, 1);
      const tips = { short: `Pelastat ${nf(a.s.ud ?? 0)} % ohi menneistä greeneistä. Tavoitetasolla luku on noin ${nf(a.b.ud)} %.`, putt: `Sinulla on ${nf(a.s.putts, 1)} puttia kierroksella. Tavoitetasolla niitä on noin ${nf(a.b.putts)}.`, approach: `Osut ${nf(a.s.gir * 0.18, 1)} greeniin kierroksella. Tavoitetasolla osumia on noin ${nf(a.b.gir * 0.18, 1)}.`, tee: `Osut ${nf(a.s.fir)} %:iin väylistä ja saat ${nf(a.s.pen, 1)} rangaistusta kierroksella.` };
      return `${top('Kierrokset')}<section class="sec" style="padding-top:8px"><h2>${t.v > 0.2 ? `${t.name} ${t.id === 'short' ? 'maksaa' : 'maksavat'} ${nf(t.v, 1)} lyöntiä kierroksella` : 'Pelaat jo tavoitetasollasi'}</h2><p>${tips[t.id]}</p>
        <div class="light chips">${[3, 5, 10].map(k => `<button data-act="span" data-id="${k}" aria-pressed="${span === k}">${k} viimeistä</button>`).join('')}</div>
        <div class="bars">${show.map((x, i) => `<div class="bar ${i === 0 && x.v > 0.2 ? 'w' : ''}"><div class="h"><span>${x.name}</span><span>${x.v > 0.05 ? nf(x.v, 1) + ' lyöntiä' : x.v < -0.05 ? 'vahvuus, ' + nf(-x.v, 1) + ' parempi' : 'tavoitetasolla'}</span></div><div class="t"><i style="width:${x.v > 0.05 ? 100 * x.v / mx : 0}%"></i></div></div>`).join('')}</div>
        ${pro() ? '' : `<div class="lock"><h3>Kolme muuta osa-aluetta</h3><p>Näe myös ${a.list.slice(1).map(x => x.name.toLowerCase()).join(', ')}.</p><div class="btns"><button class="btn y" data-act="paywall">Avaa koko erittely</button></div></div>`}
        <p class="fine" style="margin-top:14px">Verrattu tasoituksen ${nf(st.target, 1)} pelaajaan, ${n} kierroksen keskiarvo. Vertailutaso on demossa karkea arvio.</p></section>
      <section class="sec"><h2>Pelatut kierrokset</h2><div class="btns" style="margin-top:12px"><button class="btn" data-act="round">Lisää kierros</button></div><div>${[...st.rounds].reverse().map(r => `<button class="row" data-act="rdetail" data-id="${esc(r.id)}"><span><b>${esc(r.course)}</b><small>${day(r.d, 1)}, ${r.putts} puttia, ${r.gir}/18 greeniä</small></span><span class="num">${r.score}</span></button>`).join('')}</div></section>`;
    },

    kehitys() {
      const h = E.handicap(st.rounds), hist = E.history(st.rounds), n = Math.min(3, Math.floor(st.rounds.length / 2)), s = st.swings.map(x => ({ d: x.d, v: E.report(x.vals, {}, { soft: x.soft }).score }));
      const ch = hist.length ? hist[0].v - h : 0;
      const A = n ? E.stats(st.rounds.slice(0, n)) : null, B = n ? E.stats(st.rounds.slice(-n)) : null;
      const rows = n ? [['Lyönnit', 'score', 1, 0], ['Putit', 'putts', 1, 0], ['Greenit', 'gir', 0, 1], ['Väylät', 'fir', 0, 1], ['Pelastukset', 'ud', 0, 1], ['Rangaistukset', 'pen', 1, 0]].filter(r => A[r[1]] != null && B[r[1]] != null) : [];
      return `${top('Kehitys')}<section class="sec" style="padding-top:8px"><h2>${h == null ? 'Tasoitus lasketaan kolmesta kierroksesta' : ch > 0 ? `Tasoitus on laskenut ${nf(ch, 1)}` : ch < 0 ? `Tasoitus on noussut ${nf(-ch, 1)}` : 'Tasoitus on ennallaan'}</h2>
        ${h == null ? '' : `<p>${h > st.target ? `Nyt ${nf(h, 1)}. Tavoitteeseen on ${nf(h - st.target, 1)}.` : `Nyt ${nf(h, 1)}. Tavoite on saavutettu.`} <button class="lnk" data-act="profile">Muuta tavoitetta</button></p><div class="chart" id="hc"></div>
        <p class="fine">Laskettu kahdeksasta parhaasta tuloksesta 20:stä tai pienemmällä määrällä kierroksia virallisen taulukon mukaan. Luku on arvio, ei virallinen tasoitus.</p>`}</section>
      ${n ? `<section class="sec"><h2>Näin peli on muuttunut</h2><table><thead><tr><th scope="col">Per kierros</th><th scope="col">Ensin</th><th scope="col">Nyt</th><th scope="col">Muutos</th></tr></thead><tbody>${rows.map(([a, k, inv, pc]) => { const d = B[k] - A[k], good = inv ? d < 0 : d > 0, z = Math.abs(d) < 0.05; return `<tr><td>${a}</td><td>${nf(A[k], pc ? 0 : 1)}${pc ? ' %' : ''}</td><td>${nf(B[k], pc ? 0 : 1)}${pc ? ' %' : ''}</td><td class="${z ? '' : good ? 'ok' : 'bad'}">${z ? '–' : (d > 0 ? '▲ ' : '▼ ') + nf(Math.abs(d), pc ? 0 : 1)}</td></tr>`; }).join('')}</tbody></table><p class="fine" style="margin-top:8px">${n} ensimmäistä ja ${n} viimeisintä kierrosta. Vihreä muutos on parannus.</p></section>` : ''}
      <section class="sec"><h2>Swingin pisteet</h2><div>${[...s].reverse().slice(0, pro() ? 12 : 3).map(x => `<div class="bar" style="margin-top:12px"><div class="h"><span>${day(x.d, 1)}</span><span>${x.v}</span></div><div class="t"><i style="width:${x.v}%"></i></div></div>`).join('') || '<p>Kuvaa ensimmäinen swingi, niin kehitys alkaa näkyä.</p>'}</div></section>
      ${proBand('Seuraa koko kautta', 'Pro säilyttää kaikki swingit ja vertaa niitä toisiinsa.')}`;
    }
  };

  function hole(k) {
    const P = [[62, 318], [118, 262], [236, 262], [292, 172]], B = t => [0, 1].map(i => (1 - t) ** 3 * P[0][i] + 3 * (1 - t) ** 2 * t * P[1][i] + 3 * (1 - t) * t * t * P[2][i] + t ** 3 * P[3][i]), b = B(0.08 + k * 0.84);
    const tree = (x, y, r) => `<ellipse cx="${x + r * .5}" cy="${y + r * .55}" rx="${r}" ry="${r * .8}" fill="#07301f" opacity=".45"/><circle cx="${x}" cy="${y}" r="${r}" fill="#0b4329"/><circle cx="${x - r * .25}" cy="${y - r * .28}" r="${r * .62}" fill="#17613c"/>`;
    return `<svg viewBox="0 0 390 350" role="img" aria-label="Golfväylä: pallo on ${Math.round(k * 100)} % matkasta tavoitteeseen"><rect width="390" height="350" fill="#146341"/><path d="M0 230Q90 180 180 215T390 90V350H0Z" fill="#19704a"/>
      <path d="M22 350C60 262 128 226 205 224 258 220 246 166 262 132 280 92 350 104 346 162 342 236 268 296 196 304 140 310 118 326 112 350Z" fill="#3f9b57"/><path d="M52 350C82 282 142 246 214 244 268 238 262 184 276 150" fill="none" stroke="#54b069" stroke-width="16" stroke-linecap="round" opacity=".6"/>
      <ellipse cx="300" cy="150" rx="50" ry="36" fill="#7ccd78"/><path d="M214 176q16-18 28 0t-6 24q-26 2-22-24Z" fill="#f0dfae"/><path d="M344 206q18-8 20 12t-20 16q-16-12 0-28Z" fill="#f0dfae"/><path d="M216 180q14-14 24-1" fill="none" stroke="#cdb67c" stroke-width="4"/>
      ${tree(24, 262, 20)}${tree(172, 332, 17)}${tree(352, 268, 24)}${tree(318, 310, 18)}${tree(374, 320, 22)}${tree(372, 96, 18)}${tree(226, 118, 16)}
      <path d="M${P.map(p => p.join(' ')).join(' ').replace(/^(\S+ \S+) /, '$1C')}" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="2 9" stroke-linecap="round"/>
      <ellipse cx="292" cy="172" rx="6" ry="3" fill="#0a2f1f"/><path d="M292 172V92" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><path d="M293 92l44 13-44 14Z" fill="#e23b2a"/><path d="M292 172l34 14" stroke="#0a2f1f" stroke-width="3" opacity=".3"/>
      <text x="292" y="82" text-anchor="middle" fill="#fff" font-family="Barlow Condensed,sans-serif" font-weight="700" font-size="24">${nf(st.target, 1)}</text>
      <ellipse cx="${b[0] + 5}" cy="${b[1] + 8}" rx="11" ry="6" fill="#07301f" opacity=".5"/><circle cx="${b[0]}" cy="${b[1]}" r="10.5" fill="#ffd91a" stroke="#fff" stroke-width="2.5"/></svg>`;
  }

  const planForm = () => `<fieldset><legend>Treenejä viikossa</legend><div class="light chips">${[2, 3, 4].map(n => `<button type="button" data-act="days" data-id="${n}" aria-pressed="${st.days === n}">${n}</button>`).join('')}</div></fieldset>
    <fieldset><legend>Missä voit treenata nyt?</legend><div class="light chips">${Object.entries(E.PLACE).map(([k, n]) => `<button type="button" data-act="place" data-id="${k}" aria-pressed="${st.places.includes(k)}">${n}</button>`).join('')}</div></fieldset>`;

  // ---------- Paneelit ----------
  let back = null;
  function openSheet(title, html) {
    if (sheet.hidden) back = document.activeElement;
    panel.innerHTML = `<div class="x"><h2 id="pt">${title}</h2><button data-act="close" aria-label="Sulje">✕</button></div>${html}`;
    panel.setAttribute('aria-labelledby', 'pt'); sheet.hidden = false; view.inert = nav.inert = true; panel.scrollTop = 0; panel.focus();
  }
  function closeSheet() { if (sheet.hidden) return; open = null; sheet.hidden = true; view.inert = nav.inert = false; panel.innerHTML = ''; if (back?.isConnected) back.focus(); }

  function paywall() {
    const p = PRICE[st.bill];
    openSheet(`Kokeile Prota ${TRIAL} päivää ilmaiseksi`, `<ul class="has"><li>Rajattomat swingianalyysit ja kaikki 7 mittausta</li><li>Neljän viikon ohjelma, joka vaihtuu tulostesi mukaan</li><li>Lyöntien erittely osa-alueittain</li><li>Koko swingi- ja tasoitushistoria</li></ul>
      <div class="pick" role="radiogroup" aria-label="Laskutusväli">${['y', 'm'].map(k => `<button role="radio" aria-checked="${st.bill === k}" data-act="bill" data-id="${k}"><span><b>${PRICE[k].n}</b><small>${k === 'y' ? `${nf(69 / 12, 2)} € kuukaudessa, ${Math.round(100 * (1 - 69 / (9.9 * 12)))} % halvempi` : 'Voit lopettaa milloin vain'}</small></span><span class="num">${nf(PRICE[k].p, 2)} €</span></button>`).join('')}</div>
      <ul class="time"><li><b>Tänään</b><span>Kaikki aukeaa, maksat 0 €.</span></li><li><b>${day(iso(plus(TRIAL - 2)))}</b><span>Muistutus: kokeilu päättyy kahden päivän päästä.</span></li><li><b>${day(iso(plus(TRIAL)))}</b><span>Ensimmäinen maksu ${nf(p.p, 2)} €, ellet ole peruuttanut.</span></li></ul>
      <div class="btns"><button class="btn y" data-act="trial">Aloita ilmainen kokeilu</button><button class="btn o" data-act="close">Jatka ilmaisversiolla</button></div>
      <p class="fine" style="margin-top:12px">Tämä on demo: maksutietoja ei kysytä eikä mitään veloiteta.</p>`);
  }
  function profile() {
    const status = st.plan === 'trial' ? `<b>Pro, ilmainen kokeilu</b><small>${trialLeft()} päivää jäljellä, sitten ${nf(PRICE[st.bill].p, 2)} € / ${PRICE[st.bill].per}</small>` : `<b>Ilmaisversio</b><small>${st.ended ? 'Kokeilu on päättynyt. ' : ''}${FREE_SWINGS} swingianalyysia kuussa</small>`;
    openSheet('Oma profiili', `<div class="row"><span>${status}</span>${st.plan === 'free' ? '' : '<button class="lnk" data-act="cancel">Peruuta</button>'}</div>${st.plan === 'free' ? '<div class="btns" style="margin:0 0 16px"><button class="btn y" data-act="paywall">Kokeile Prota ilmaiseksi</button></div>' : ''}
      <label class="fl" for="target">Tavoitetasoitus: <span><b id="tv">${nf(st.target, 1)}</b></span><input type="range" id="target" min="0" max="36" step="0.5" value="${st.target}"></label>
      <fieldset><legend>Kätisyys</legend><div class="light chips">${[['R', 'Oikea'], ['L', 'Vasen']].map(([k, n]) => `<button data-act="hand" data-id="${k}" aria-pressed="${st.hand === k}">${n}</button>`).join('')}</div></fieldset>${planForm()}
      <div class="btns" style="margin-top:22px"><button class="btn" data-act="close">Valmis</button><button class="btn o" data-act="reset">Palauta demo alkuun</button></div><p class="fine" style="margin-top:10px">Tiedot tallentuvat vain tähän laitteeseen.</p>`);
  }
  const FIELDS = [['course', 'Kenttä', 'text', 'Kotikenttä', 'w'], ['d', 'Päivä', 'date', ''], ['score', 'Lyönnit', 0, '', '', 54, 200], ['putts', 'Putit', 0, '', '', 14, 80], ['gir', 'Osutut greenit (18)', 0, '', '', 0, 18], ['fir', 'Osutut väylät (14)', 0, '', '', 0, 14], ['pen', 'Rangaistuslyönnit', 0, 0, '', 0, 40], ['ud', 'Onnistuneet pelastukset', 0, '', '', 0, 18], ['udAtt', 'Pelastusyritykset', 0, '', '', 0, 18], ['par', 'Kentän par', 0, 72, '', 54, 76], ['cr', 'Course rating', 'dec', '70,8', '', 50, 85], ['slope', 'Slope', 0, 128, '', 55, 155]];
  function roundSheet() {
    const last = st.rounds.at(-1), v = st.draft || { course: last?.course, d: iso(new Date()), par: last?.par, cr: last && String(last.cr).replace('.', ','), slope: last?.slope };
    openSheet('Lisää kierros', `<form id="rf" novalidate><div class="f">${FIELDS.map(([k, n, t, def, w]) => `<label class="${w || ''}" for="r-${k}">${n}<input id="r-${k}" name="${k}" ${t === 'date' ? 'type="date"' : t === 'text' ? 'type="text" maxlength="40"' : `type="text" inputmode="${t === 'dec' ? 'decimal' : 'numeric'}"`} value="${esc(v[k] ?? def)}"></label>`).join('')}</div>
      <p class="fine" style="margin-top:10px">Pelastus: green meni ohi, mutta sait pallon reikään yhdellä lyönnillä ja yhdellä putilla.</p><p id="re" class="bad" role="alert" style="margin-top:8px;font-weight:600"></p><div class="btns"><button class="btn">Tallenna ja analysoi</button></div></form>`);
  }
  function saveRound(f) {
    const r = {}, miss = (k, t) => { $('#re').textContent = t; $('#r-' + k).focus(); };
    for (const [k, n, t, , , lo, hi] of FIELDS) {
      const raw = f.elements[k].value.trim();
      if (t === 'text') { r[k] = raw || 'Kenttä'; continue; }
      if (t === 'date') { if (!raw || raw > iso(new Date())) return miss(k, 'Tarkista päivä. Se ei voi olla tulevaisuudessa.'); r[k] = raw; continue; }
      const x = Number(raw.replace(',', '.'));
      if (raw === '' || !isFinite(x) || x < lo || x > hi || (t !== 'dec' && x % 1)) return miss(k, `Tarkista kohta ${n.toLowerCase()}: luvun pitää olla ${lo}–${hi}.`);
      r[k] = x;
    }
    if (r.putts >= r.score) return miss('putts', 'Putteja ei voi olla yhtä paljon kuin lyöntejä.');
    if (r.ud > r.udAtt) return miss('ud', 'Onnistuneita pelastuksia ei voi olla enemmän kuin yrityksiä.');
    if (r.udAtt > 18 - r.gir) return miss('udAtt', `Pelastusyrityksiä voi olla enintään ${18 - r.gir}, koska osuit ${r.gir} greeniin.`);
    const was = E.handicap(st.rounds); r.id = r.d + '-' + Date.now(); st.rounds.push(r); st.rounds.sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0); st.draft = null; save();
    const now = E.handicap(st.rounds); closeSheet(); go('kierrokset');
    toast(now == null ? 'Kierros tallennettu.' : was != null && now < was ? `Hyvä kierros! Tasoitus laski: ${nf(was, 1)} → ${nf(now, 1)}` : `Kierros tallennettu. Tasoitus on ${nf(now, 1)}.`);
  }
  function roundDetail(id) {
    const r = st.rounds.find(x => x.id === id), a = E.losses([r], st.target), t = a.list[0], g = a.list.at(-1);
    openSheet(esc(r.course), `<p>${day(r.d, 1)}</p><div class="scorebar" style="margin:12px 0"><span class="num">${r.score}</span><p>${r.score >= r.par ? '+' : '−'}${Math.abs(r.score - r.par)} pariin nähden<br>Tasoitustulos ${nf(E.diff(r), 1)}</p></div>
      ${t.v > 0.2 ? `<p>Eniten lyöntejä vei <b>${t.name.toLowerCase()}</b> (${nf(t.v, 1)}).${g.v < 0 ? ` Parasta oli ${g.name.toLowerCase()}.` : ''}</p>` : '<p>Kierros oli tavoitetasolla kaikilla osa-alueilla.</p>'}
      <table style="margin-top:12px"><thead><tr><th scope="col"></th><th scope="col">Sinä</th><th scope="col">Tavoitetaso</th></tr></thead><tbody>${[['Putit', r.putts, nf(a.b.putts, 1)], ['Greenit', r.gir, nf(a.b.gir * 0.18, 1)], ['Väylät', r.fir, nf(a.b.fir * 0.14, 1)], ['Pelastukset', `${r.ud}/${r.udAtt}`, nf(a.b.ud) + ' %'], ['Rangaistukset', r.pen, nf(a.b.pen, 1)]].map(x => `<tr><td>${x[0]}</td><td>${x[1]}</td><td>${x[2]}</td></tr>`).join('')}</tbody></table>
      <div class="btns"><button class="btn o" data-act="rdel" data-id="${esc(id)}">Poista kierros</button></div>`);
  }
  function session(id) {
    const wk = +id[1] - 1; if (wk > 0 && !pro()) return paywall();
    const s = makePlan().flatMap(w => w.ses).find(x => x.id === id); if (!s) return; open = id;
    openSheet(`${s.main ? E.AREAS[s.main] : 'Swingi'}, ${s.min} min`, `<p class="fine" style="margin-bottom:12px">Viikko ${id[1]}, treeni ${id[3]}</p>${s.drills.map(d => drillCard(d, id)).join('')}`);
  }
  const drillCard = (d, id) => { const on = id && st.done[id + d.id]; return `<article class="drill"><p class="fine">${d.kind}, ${d.place.toLowerCase()}, ${d.min} min</p><h3>${d.n}</h3><ol>${d.how.map(h => `<li>${h}</li>`).join('')}</ol><p class="goal">Tavoite: ${d.goal}</p>${id ? `<button class="btn ${on ? 'o' : ''}" data-act="tick" data-id="${id + d.id}" data-s="${id}" aria-pressed="${!!on}">${on ? '✓ Tehty' : 'Merkitse tehdyksi'}</button>` : ''}</article>`; };

  let tq; function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(tq); tq = setTimeout(() => e.classList.remove('on'), 3800); }

  // ---------- Kaavio ----------
  function drawChart() {
    const el = $('#hc'); if (!el) return; const data = E.history(st.rounds), W = el.clientWidth, H = 230, p = { l: 34, r: 40, t: 22, b: 26 };
    if (!W) return;
    const lo = Math.floor(Math.min(st.target, ...data.map(d => d.v)) - 1), hi = Math.ceil(Math.max(st.target, ...data.map(d => d.v)) + 1);
    const T = s => { const [a, b, c] = s.split('-').map(Number); return new Date(a, b - 1, c).getTime(); }, t0 = T(data[0].d), t1 = T(data.at(-1).d);
    const x = d => t1 === t0 ? (p.l + W - p.r) / 2 : p.l + (T(d) - t0) / (t1 - t0) * (W - p.l - p.r), y = v => p.t + (hi - v) / (hi - lo) * (H - p.t - p.b);
    const step = hi - lo > 12 ? 5 : 2, ticks = []; for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) ticks.push(v);
    const L = data.at(-1);
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Tasoitus ${data.map(d => day(d.d) + ' ' + nf(d.v, 1)).join(', ')}">${ticks.map(v => `<line x1="${p.l}" x2="${W - p.r}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${p.l - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('')}
      <line x1="${p.l}" x2="${W - p.r}" y1="${y(st.target)}" y2="${y(st.target)}" stroke="var(--red)" stroke-width="2" stroke-dasharray="6 5"/><text x="${p.l + 4}" y="${y(st.target) - 7}" style="fill:var(--ink)">Tavoite ${nf(st.target, 1)}</text>
      <polyline points="${data.map(d => x(d.d) + ',' + y(d.v)).join(' ')}" fill="none" stroke="var(--link)" stroke-width="2.5" stroke-linejoin="round"/>${data.map(d => `<circle cx="${x(d.d)}" cy="${y(d.v)}" r="4.5" fill="var(--link)" stroke="var(--bg)" stroke-width="2"/>`).join('')}
      <text x="${x(L.d) + 9}" y="${y(L.v) + 5}" style="fill:var(--ink);font-weight:600">${nf(L.v, 1)}</text><text x="${p.l}" y="${H - 6}">${day(data[0].d)}</text>${data.length > 1 ? `<text x="${W - p.r}" y="${H - 6}" text-anchor="end">${day(L.d)}</text>` : ''}</svg><span class="tip" hidden></span>`;
    const tip = el.querySelector('.tip'), s = el.firstChild;
    s.onpointermove = e => { const mx = e.clientX - s.getBoundingClientRect().left, d = data.reduce((a, b) => Math.abs(x(b.d) - mx) < Math.abs(x(a.d) - mx) ? b : a); tip.hidden = false; tip.textContent = `${day(d.d)} tasoitus ${nf(d.v, 1)}`; tip.style.left = E.clamp(x(d.d), 70, W - 70) + 'px'; tip.style.top = Math.max(0, y(d.v) - 42) + 'px'; };
    s.onpointerleave = () => tip.hidden = true;
  }
  const chartRO = new ResizeObserver(() => drawChart());

  // ---------- Kamera ja analyysi ----------
  const camView = () => `${top('Kuvaa swingi')}<div id="film"><video id="live" muted playsinline autoplay></video><svg id="guide" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M150 72a24 24 0 1 1-.1 0ZM104 142q46-22 92 0l-10 92h-72ZM116 234l-14 122M184 234l14 122" fill="none" stroke="#ffd91a" stroke-width="3" stroke-dasharray="7 7"/></svg><p id="count" role="status"></p></div>
    <section class="sec"><p id="cs">Asetu ääriviivan kohdalle. Kun painat aloita, saat kahdeksan sekuntia aikaa, ja kuvaus kestää kuusi sekuntia. Äänimerkki kertoo alun ja lopun.</p><div class="btns two"><button class="btn o" data-act="camoff">Peruuta</button><button class="btn" data-act="rec" id="recb">Aloita</button></div></section>`;
  async function film() {
    if (!allowed()) return;
    const touch = matchMedia('(pointer:coarse)').matches;
    if (touch || !navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return $('#file-cam').click();
    try { cam = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'environment', height: { ideal: 1280 }, frameRate: { ideal: 60 } } }); }
    catch (e) { cam = null; bad = e.name === 'NotFoundError' ? 'Tässä laitteessa ei ole kameraa. Valitse valmis video tai avaa demo puhelimella.' : 'Kameraa ei saatu käyttöön tässä ikkunassa. Kuvaa swingi puhelimen omalla kameralla ja valitse video.'; render(); return; }
    bad = null; go('swingi');
  }
  const camOff = () => { cam?.getTracks().forEach(t => t.stop()); cam = null; };
  async function record() {
    const s = cam, b = $('#recb'); b.disabled = true; const ac = new (window.AudioContext || window.webkitAudioContext)(), beep = (f, d) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.value = 0.25; o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + d); }, pause = ms => new Promise(r => setTimeout(r, ms));
    for (let i = 8; i > 0; i--) { if (cam !== s) return ac.close(); $('#count').textContent = i; if (i <= 3) beep(660, 0.1); await pause(1000); }
    if (cam !== s) return ac.close();
    $('#count').textContent = ''; $('#cs').textContent = 'Kuvataan. Lyö rauhassa.'; beep(990, 0.4);
    const parts = [], rec = new MediaRecorder(s, { videoBitsPerSecond: 6e6 }); rec.ondataavailable = e => e.data.size && parts.push(e.data);
    const done = new Promise(r => rec.onstop = r); rec.start(); await pause(6000); if (rec.state !== 'inactive') rec.stop(); await done; beep(500, 0.4); setTimeout(() => ac.close(), 600);
    if (cam !== s) return; camOff(); analyse(new Blob(parts, { type: rec.mimeType }));
  }
  const allowed = () => { if (pro() || st.used < FREE_SWINGS) return true; paywall(); return false; };
  async function analyse(blob) {
    if (stop) stop.on = true; const me = stop = { on: false }; bad = null; tab = 'swingi'; render();
    const say = (t, v) => { if (stop === me && $('#bt')) { $('#bt').textContent = t; $('#bp').value = v; } };
    let r; try { r = await Swing.videoSource(blob, st.hand, say, me); } catch (e) { console.error(e); r = { error: /malli|fetch|import/i.test(e.message) ? 'Kehon tunnistusta ei saatu ladattua. Tarkista verkkoyhteys ja yritä uudelleen.' : 'Videota ei voitu avata. Kokeile toista videota (MP4 tai MOV).' }; }
    if (stop !== me) return r.free?.();
    stop = null;
    if (r.error) bad = r.error;
    else { player?.destroy(); player = null; src = r; focusM = r.res.order[0]?.id ?? null; st.used++; st.swings.push({ d: iso(new Date()), soft: r.res.soft, vals: Object.fromEntries(r.res.list.map(m => [m.id, m.val])) }); save(); }
    if (tab === 'swingi') { render(); if (!r.error) toast(r.res.order[0] ? 'Swingi analysoitu ja lisätty treeniohjelmaan.' : 'Swingi analysoitu.'); } else toast(r.error ? 'Analyysi ei onnistunut.' : 'Swingi on analysoitu.');
  }

  function mountPlayer() {
    const cv = $('#cv'); if (!cv) return; player?.pause();
    if (focusM === null) focusM = src.res.order[0]?.id ?? null;
    const pb = $('#pb'), sc = $('#scrub'), P = src.res.phases;
    player = new Swing.Player(cv, src, t => {
      if (!cv.isConnected || !player) return;
      sc.value = 1000 * (t - player.a) / (player.b - player.a);
      const h = player.on ? '<svg viewBox="0 0 24 24"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg>';
      if (pb.dataset.on !== String(player.on)) { pb.dataset.on = player.on; pb.innerHTML = h; pb.setAttribute('aria-label', player.on ? 'Pysäytä' : 'Toista'); }
      const near = Object.keys(P).find(k => Math.abs(P[k] - t) < 0.035); document.querySelectorAll('[data-act=phase]').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === near));
    });
    player.focus = focusM; player.go(P[focusM ? E.METRICS[focusM].phase : 'top']);
    sc.oninput = () => player.go(player.a + sc.value / 1000 * (player.b - player.a));
  }

  // ---------- Ohjaus ----------
  function render(keep) {
    const y = view.scrollTop; player?.pause(); chartRO.disconnect();
    view.innerHTML = V[tab](); if (!keep) view.scrollTop = 0; else view.scrollTop = y;
    nav.innerHTML = Object.entries(TABS).map(([k, n]) => `<button data-go="${k}" ${k === 'swingi' ? 'class="mid"' : ''} ${k === tab ? 'aria-current="page"' : ''}><span>${svg(k)}</span>${n}</button>`).join('');
    if (tab === 'swingi') { if (cam) { const v = $('#live'); v.srcObject = cam; v.play().catch(() => { }); } else if (!stop) mountPlayer(); }
    if ($('#hc')) { drawChart(); chartRO.observe($('#hc')); }
  }
  function go(t) { if (t !== tab) { if (cam && t !== 'swingi') camOff(); bad = null; } tab = t; render(); }

  const ACT = {
    close: closeSheet, paywall, profile, film, round: roundSheet, session: d => session(d.id), rdetail: d => roundDetail(d.id),
    pick: () => allowed() && $('#file-lib').click(), stop: () => { stop.on = true; stop = null; render(); }, camoff: () => { camOff(); render(); }, rec: record,
    sample: () => { player?.destroy(); player = null; src = null; focusM = null; bad = null; render(); },
    play: () => player.on ? player.pause() : player.play(), rate: (d, b) => { const r = { 0.25: 0.5, 0.5: 1, 1: 0.25 }[player.rate]; player.setRate(r); b.textContent = nf(r, r === 0.25 ? 2 : r === 0.5 ? 1 : 0) + '×'; },
    phase: d => player.go(src.res.phases[d.id]),
    metric: d => { focusM = player.focus = d.id; document.querySelectorAll('.m').forEach(m => m.setAttribute('aria-pressed', m.dataset.id === d.id)); player.go(src.res.phases[E.METRICS[d.id].phase]); $('#film').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); },
    drill: d => { const x = E.DRILLS.find(q => q.id === d.id); openSheet('Harjoitus', drillCard({ ...x, goal: x.goal(0), kind: 'Swingi', place: [...x.place].map(p => E.PLACE[p]).join(' tai ') }) + '<p class="fine">Harjoitus on mukana treeniohjelmassasi, kun se perustuu viimeisimpään swingiisi.</p><div class="btns"><button class="btn" data-go="treeni">Avaa treeniohjelma</button></div>'); },
    week: d => { week = +d.id; render(true); }, span: d => { span = +d.id; render(true); },
    days: d => { st.days = +d.id; save(); refresh(); },
    place: d => { const has = st.places.includes(d.id); if (has && st.places.length === 1) return toast('Valitse vähintään yksi paikka.'); st.places = has ? st.places.filter(p => p !== d.id) : [...st.places, d.id]; save(); refresh(); },
    hand: d => { st.hand = d.id; save(); refresh(); },
    bill: d => { st.bill = d.id; save(); paywall(); },
    trial: () => { st.plan = 'trial'; st.trial = iso(new Date()); st.ended = false; save(); closeSheet(); render(); toast(`Pro on auki ${TRIAL} päivää. Maksuja ei veloiteta.`); },
    cancel: () => { st.plan = 'free'; save(); profile(); render(true); toast('Kokeilu peruttiin. Mitään ei veloiteta.'); },
    reset: () => { st = seed(); save(); src = null; player = null; focusM = null; week = 0; closeSheet(); go('koti'); toast('Demo on alkutilassa.'); },
    tick: d => { if (st.done[d.id]) delete st.done[d.id]; else st.done[d.id] = 1; save(); const y = panel.scrollTop; session(d.s); panel.scrollTop = y; render(true); const s = makePlan().flatMap(w => w.ses).find(x => x.id === d.s); if (st.done[d.id] && s && sesDone(s)) toast('Treeni tehty. Hyvää työtä!'); },
    rdel: (d, b) => { if (b.dataset.sure) { st.rounds = st.rounds.filter(r => r.id !== d.id); save(); closeSheet(); render(true); toast('Kierros poistettu.'); } else { b.dataset.sure = 1; b.textContent = 'Vahvista poisto'; } }
  };
  const refresh = () => { const s = !sheet.hidden; render(true); if (s) { const y = panel.scrollTop; profile(); panel.scrollTop = y; } };

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act],[data-go]'); if (!b) return;
    if (b.dataset.go) { closeSheet(); go(b.dataset.go); } else ACT[b.dataset.act](b.dataset, b);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
  document.addEventListener('submit', e => { e.preventDefault(); if (e.target.id === 'rf') saveRound(e.target); });
  document.addEventListener('input', e => {
    if (e.target.id === 'target') { st.target = +e.target.value; $('#tv').textContent = nf(st.target, 1); save(); render(true); }
    else if (e.target.form?.id === 'rf') { st.draft = Object.fromEntries(new FormData(e.target.form)); save(); }
  });
  for (const id of ['#file-cam', '#file-lib']) $(id).addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f) analyse(f); });
  window.addEventListener('pagehide', camOff);
  window.Taskupro = { analyse };
  render();
}
