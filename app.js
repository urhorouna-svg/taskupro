{
  const E = Engine, $ = s => document.querySelector(s), view = $('#view'), nav = $('#nav'), sheet = $('#sheet'), panel = $('#panel');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const nf = (v, d = 0) => { const r = Number(v).toFixed(d); return (Number(r) === 0 ? (0).toFixed(d) : r).replace('.', ',').replace('-', '−'); };
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const day = (s, y) => { const [a, b, c] = s.split('-'); return `${+c}.${+b}.${y ? a : ''}`; };
  const plus = n => { const d = new Date(); d.setDate(d.getDate() + n); return d; };
  const PRICE = { m: { p: 9.9, n: 'Kuukausi', per: 'kk' }, y: { p: 69, n: 'Vuosi', per: 'vuosi' } }, TRIAL = 14, FREE_SWINGS = 3;

  // ---------- Tila ----------
  const R = (d, course, cr, slope, par, score, fir, gir, putts, pen, ud, udAtt, hl) => ({ hl, id: d, d, course, cr, slope, par, score, fir, gir, putts, pen, ud, udAtt });
  const HL = a => a.split(' ').map(q => { const [par, s, p, side, appr, drive] = q.split(','); return { par: +par, s: +s, p: +p, ...(side && side !== '-' ? { side } : {}), ...(appr && appr !== '-' ? { appr: { s: 'short', l: 'long', x: 'side' }[appr] } : {}), ...(drive ? { drive: +drive } : {}) }; });
  const HL1 = '4,5,2,R,s,188 4,4,2,-,-,196 3,4,2,-,s 5,6,2,-,x,201 4,6,2,R,s,176 4,6,2,-,s,190 3,3,2 4,5,2,R,x,194 5,5,2,-,-,199 4,4,1,-,s,203 4,5,1,R,s,185 3,4,2 5,8,2,R,-,172 4,6,2,L,s,181 4,5,2,-,s,192 3,4,2,-,x 4,7,2,R,s,170 5,6,3,-,-,195';
  const HL2 = '4,5,2,-,s,195 4,5,2,R,-,184 3,3,2 5,5,2,-,-,204 4,6,2,R,s,179 4,6,3,-,s,193 3,3,1 4,4,2,-,x,198 4,5,2,R,s,187 4,5,2,-,s,191 4,5,2,L,-,183 3,4,2 5,7,2,R,s,177 4,6,2,R,s,189 4,5,1,-,-,194 3,4,2,-,s 4,7,2,R,-,168 5,7,2,R,x,190';
  const blank = () => ({ ...seed(), rounds: [], swings: [], done: {}, hcp0: null, home: null, hand: 'R', fresh: true, on: 0 });
  const seed = () => ({
    v: 1, hand: 'R', days: 3, places: ['k', 'r'], target: 15, plan: 'free', bill: 'm', trial: null, used: 0, month: iso(new Date()).slice(0, 7), done: { w1s1sway1: 1, w1s1short1: 1, w1s1putt1: 1 }, draft: null,
    rounds: [
      R('2026-05-09', 'Kotikenttä', 70.8, 128, 72, 105, 4, 1, 39, 4, 1, 14), R('2026-05-24', 'Kotikenttä', 70.8, 128, 72, 102, 5, 2, 38, 4, 1, 13),
      R('2026-06-07', 'Rantakenttä', 71.6, 131, 72, 100, 5, 2, 38, 3, 2, 14), R('2026-06-20', 'Kotikenttä', 70.8, 128, 72, 98, 6, 3, 37, 3, 1, 13),
      R('2026-07-05', 'Metsäkenttä', 69.9, 125, 71, 97, 5, 3, 37, 3, 2, 13), R('2026-07-18', 'Kotikenttä', 70.8, 128, 72, 96, 6, 3, 36, 2, 1, 14),
      R('2026-08-08', 'Rantakenttä', 71.6, 131, 72, 97, 6, 2, 36, 3, 2, 14), R('2026-08-23', 'Kotikenttä', 70.8, 128, 72, 94, 6, 3, 35, 2, 1, 13),
      R('2026-09-12', 'Kotikenttä', 70.8, 128, 72, 93, 7, 4, 35, 2, 2, 13, HL(HL1)), R('2026-10-03', 'Metsäkenttä', 69.9, 125, 71, 92, 6, 3, 35, 2, 2, 13, HL(HL2))],
    swings: [{ d: '2026-08-15', vals: { tempo: 1.9, shoulder: 62, hip: 34, sway: 13, head: 11, arm: 118, rise: 6 } }, { d: '2026-09-20', vals: { tempo: 2.1, shoulder: 68, hip: 36, sway: 12, head: 8, arm: 122, rise: 5 } }, { d: '2026-10-11', vals: E.analyse(E.sampleFrames(30)).list.reduce((o, m) => (o[m.id] = m.val, o), {}) }]
  });
  // Kaksi demoa: esimerkkipelaaja ja uusi pelaaja (?uusi). Molemmilla on omat tietonsa.
  const MODE = 'taskupro.tila', q = new URLSearchParams(location.search); let mode = 'esim', KEY;
  try { mode = q.has('uusi') ? 'uusi' : q.has('esimerkki') ? 'esim' : localStorage.getItem(MODE) || 'esim'; } catch { }
  let st;
  function loadState() {
    KEY = mode === 'uusi' ? 'taskupro.uusi' : 'taskupro.v1'; st = null;
    try { localStorage.setItem(MODE, mode); st = JSON.parse(localStorage.getItem(KEY)); } catch { }
    if (!st || st.v !== 1) st = mode === 'uusi' ? blank() : seed();
    if (mode === 'esim') for (const r of seed().rounds) { const o = st.rounds.find(z => z.id === r.id); if (o && r.hl && !o.hl) o.hl = r.hl; }
  }
  loadState();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { } };
  if (st.month !== iso(new Date()).slice(0, 7)) { st.month = iso(new Date()).slice(0, 7); st.used = 0; }

  const trialLeft = () => { if (st.plan !== 'trial') return 0; const [y, m, d] = st.trial.split('-').map(Number), n = new Date(); return Math.max(0, TRIAL - Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate()) - new Date(y, m - 1, d)) / 864e5)); };
  if (st.plan === 'trial' && !trialLeft()) { st.plan = 'free'; st.ended = true; }
  const pro = () => st.plan !== 'free';
  const lastSwing = () => { const s = st.swings.at(-1); return s && { d: s.d, ...E.report(s.vals, {}, { soft: s.soft }) }; };
  const detail = r => r.putts != null && r.gir != null, detailed = () => st.rounds.filter(detail), recent = n => detailed().slice(-n);
  // Itse ilmoitettu tasoitus pätee, kunnes sovelluksella on kahdeksan täyttä kierrosta
  const hcp = () => st.hcp0 != null && st.rounds.filter(E.counts).length < 8 ? st.hcp0 : E.handicap(st.rounds);
  let span = 5, tab = 'koti', src = null, player = null, focusM = null, stop = null, cam = null, bad = null, week = 0, open = null, first = false;
  try { first = !q.has('esimerkki') && !localStorage.getItem('taskupro.avaus'); } catch { }

  const dna = () => DNA.learn({
    rounds: detailed(), swings: st.swings.map(s => ({ bad: E.report(s.vals, {}, { soft: s.soft }).order.map(m => m.id) })), done: st.done, areas: r => E.losses(r, st.target).list,
    metric: Object.fromEntries(Object.entries(E.METRICS).map(([k, m]) => [k, m.name])), fix: Object.fromEntries(E.DRILLS.filter(d => d.fix).map(d => [d.fix, d.id]))
  });
  function makePlan() {
    let l = detailed().length ? E.losses(recent(5), st.target).list.map(x => x.id) : ['short', 'putt', 'approach', 'tee'];
    if (st.focus) l = [st.focus, ...l.filter(x => x !== st.focus)];
    const n = dna(); return E.plan({ days: st.days, places: st.places, areas: l, fault: lastSwing()?.order[0]?.id, prefer: n.prefer, lvl: n.lvl });
  }
  function ctx() {
    const D = detailed(), x = { loss: D.length ? E.losses(recent(5), st.target) : null, h: hcp(), target: st.target, focus: st.focus, plan: st.plan === 'free' ? 'ilmaisversio' : 'Pro-kokeilu' };
    const last3 = st.rounds.slice(-3), b3 = st.rounds.slice(-6, -3); if (last3.length) { x.now = E.stats(last3); if (b3.length === 3) x.before = E.stats(b3); }
    const r = D.at(-1); if (r) { x.last = { course: r.course, score: r.score, putts: r.putts, gir: r.gir, holes: r.holes }; x.lastArea = E.losses([r], st.target).list[0].id; }
    const s = lastSwing(); if (s) { const m = s.order[0]; x.swing = { score: s.score, ...(m ? { t: m.text.t, fix: m.text.fix, drill: E.DRILLS.find(d => d.fix === m.id).id } : {}) }; x.tempo = st.swings.at(-1).vals.tempo; }
    const n = nextSession(); x.next = n && n.s.drills.map(d => d.n).join(', '); x.dna = dna(); x.sum = Coach.summary(x); x.area = x.sum.area; return x;
  }
  const sesDone = s => s.drills.every(d => st.done[s.id + d.id]);
  function nextSession() { const w = makePlan(); for (const x of w) for (const s of x.ses) if (!sesDone(s)) return { w: x, s }; return null; }

  const ICON = {
    koti: '<path d="M4 11.5 12 5l8 6.5V20h-5.5v-5h-5v5H4z"/>', swingi: '<path d="M4 8h3.5L9 6h6l1.5 2H20v11H4z"/><circle cx="12" cy="13" r="3.2"/>',
    treeni: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', kierrokset: '<path d="M7 21V4l10 3.6L7 11"/>', coach: '<path d="M5 5h14v10.5H11L7 19v-3.5H5z"/>'
  };
  const TABS = { koti: 'Koti', treeni: 'Treeni', swingi: 'Swingi', kierrokset: 'Kierrokset', coach: 'Coach' };
  const svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;
  const top = t => `<header class="top"><h1>${t}</h1><button class="icon" data-act="profile" aria-label="Oma profiili ja tilaus">OP</button></header>`;
  const proBand = (t, p) => pro() ? '' : `<section class="pro"><h2>${t}</h2><p>${p}</p><button class="btn y" data-act="paywall">Kokeile ${TRIAL} päivää ilmaiseksi</button></section>`;

  // ---------- Näkymät ----------
  const V = {
    koti() {
      if (st.fresh) return welcome();
      const h = hcp(), hist = E.history(st.rounds), from = st.hcp0 ?? hist[0]?.v ?? h, k = h == null ? 0 : E.clamp((from - h) / Math.max(0.1, from - st.target), 0, 1);
      const n = nextSession(), s = lastSwing(), c = ctx(), todo = !st.rounds.length || !st.swings.length, worst = c.loss?.list[0];
      const d = n && (n.s.drills.find(x => x.kind === E.AREAS[n.s.main]) || n.s.drills[0]), play = `<button class="btn o" data-act="gplay">${st.play ? `Jatka kierrosta, ${hl(st.play.holes[st.play.cur])}` : 'Aloita kierros'}</button>`;
      return `<section id="hero"><header class="top"><h1>Your Golf Coach</h1><button class="icon" data-act="profile" aria-label="Oma profiili ja tilaus">OP</button></header>
        <p class="lab"><span>Tasoitus</span><span>Tavoite ${nf(st.target, 1)}</span></p>
        <button class="big" data-go="kehitys">${ball(k)}<span class="num">${h == null ? '–' : nf(h, 1)}</span><span class="to">${h == null ? (st.hcp0 === null ? 'Ei vielä tasoitusta' : 'Lisää kolme kierrosta') : h <= st.target ? 'Tavoite saavutettu' : `${nf(h - st.target, 1)} tavoitteeseen`}</span></button></section>
      <section class="next">${n ? `<h2>Tänään: ${d.n[0].toLowerCase() + d.n.slice(1)}</h2><p>${worst && worst.id === n.s.main && worst.v > 0.2 ? `${worst.name} ${worst.id === 'short' ? 'vie' : 'vievät'} sinulta eniten lyöntejä. ` : ''}${n.s.drills.length} harjoitusta, ${n.s.min} min.</p><div class="btns ${st.play ? '' : 'two'}"><button class="btn y" data-act="session" data-id="${n.s.id}">Harjoittele</button>${play}</div>` : `<h2>Kuukauden treenit on tehty</h2><p>Kuvaa swingi uudelleen, niin näet, mikä muuttui.</p><div class="btns ${st.play ? '' : 'two'}"><button class="btn y" data-go="swingi">Kuvaa swingi</button>${play}</div>`}</section>
      ${todo ? `<section class="sec"><h2>Näin pääset alkuun</h2><div>${[[st.rounds.length, 'Lisää kierros', 'näen, mihin lyönnit menevät', 'data-act="round"'], [st.swings.length, 'Kuvaa swingi', 'saat yhden selvän ohjeen', 'data-go="swingi"'], [Object.keys(st.done).length, 'Tee ensimmäinen treeni', 'opin, mikä on sinulle sopiva taso', 'data-go="treeni"']].map(([d, a, b, g]) => `<button class="row" ${g}><span><b>${a}</b><small>${d ? 'tehty' : b}</small></span><span class="dot ${d ? 'on' : ''}">${d ? '✓' : ''}</span></button>`).join('')}</div></section>` : ''}
      <section class="coach"><p>Valmentajan ohje</p><h2>${c.sum.title}</h2><p>${c.sum.tip || c.sum.body}</p><div class="btns two"><button class="btn o" data-go="coach">Kysy lisää</button><button class="btn o" data-go="dna">Golf DNA</button></div></section>
      <section class="sec rows">
        ${s ? `<button class="row" data-go="swingi"><span><b>${s.order[0] ? s.order[0].text.t : 'Swingissä ei selvää korjattavaa'}</b><small>swingi ${day(s.d)}, pisteet sadasta</small></span><span class="num">${s.score}</span></button>` : ''}
        <button class="row" data-go="kehitys"><span><b>Kehitys</b><small>tasoitus, kierrokset ja swingit ajan mukana</small></span><span>›</span></button>
        <button class="row" data-act="round"><span><b>Lisää kierros käsin</b><small>${st.rounds.length ? 'viimeisin ' + day(st.rounds.at(-1).d) + ', ' + st.rounds.at(-1).score + ' lyöntiä' : 'lyönnit riittävät alkuun'}</small></span><span class="num">+</span></button></section>
      ${proBand('Koko valmentaja käyttöön', 'Kaikki mittaukset, neljän viikon ohjelma ja tarkka erittely lyönneistä.')}
      ${mode === 'esim' ? '<p class="fine note">Valmiit kierrokset ja swingit ovat esimerkkejä. <button class="lnk" data-act="mode">Aloita uutena pelaajana</button></p>' : ''}`;
    },

    swingi() {
      if (cam) return camView();
      if (stop) return `${top('Swingi')}<div class="busy"><h2 id="bt">Valmistellaan</h2><progress id="bp" max="1" value="0"></progress><p class="fine" style="margin-top:12px">Video analysoidaan tällä laitteella. Sitä ei lähetetä minnekään.</p><div class="btns"><button class="btn o" data-act="stop">Keskeytä</button></div></div>`;
      src ||= Swing.sampleSource();
      const r = src.res, first = r.order[0], left = Math.max(0, FREE_SWINGS - st.used), lead0 = src.kind === 'sample' && !st.swings.length;
      const maybe = r.list.find(m => m.state !== 'ok');
      const drill = first && E.DRILLS.find(d => d.fix === first.id);
      const met = m => { const M = E.METRICS[m.id], [a, b] = M.scale, x = v => 100 * E.clamp((v - a) / (b - a), 0, 1), w = { ok: 'Kunnossa', warn: 'Hiottavaa', bad: 'Korjaa' }[m.state];
        return `<button class="m" data-act="metric" data-id="${m.id}" aria-pressed="${focusM === m.id}"><span class="h"><span>${M.name}</span><span>${nf(m.val, M.dec)}${M.unit}</span></span><span class="track"><i style="left:${x(M.good[0])}%;right:${100 - x(M.good[1])}%"></i><u style="left:${x(m.val)}%"></u></span><span class="st ${m.state}">${w}</span>${m.soft ? '<span class="fine"> (suuntaa antava)</span>' : ''}${m.text ? `<span class="fine"> ${m.text.t}. ${m.text.fix}</span>` : ''}</button>`; };
      const how = `<section class="sec"><h2>${src.kind === 'sample' ? 'Kuvaa oma swingisi' : 'Kuvaa uudelleen'}</h2>
        <div class="btns"><button class="btn" data-act="film">Kuvaa swingi</button><button class="btn o" data-act="pick">Valitse video puhelimesta</button>${src.kind === 'video' ? '<button class="btn o" data-act="sample">Näytä esimerkki</button>' : ''}</div>
        <p class="fine" style="margin-top:10px">${src.kind === 'sample' ? (lead0 ? 'Alla näet esimerkin tuloksesta. ' : 'Yllä oleva pelaaja on esimerkki. ') : ''}${pro() ? '' : `Ilmaisia analyyseja jäljellä tässä kuussa: ${left}. `}Video ei lähde puhelimesta.</p>
        <ol class="how"><li>Laita puhelin eteesi noin kolmen metrin päähän, vyötärön korkeudelle ja pystyasentoon.</li><li>Koko kehon pitää näkyä päästä jalkoihin, myös kädet ylhäällä.</li><li>Kuvaa yksi swingi alusta loppuun. Myös hidastuskuva käy.</li></ol></section>`;
      return `${top('Swingi')}${bad ? `<div class="err" role="alert"><h3>Analyysi ei onnistunut</h3><p>${esc(bad)}</p></div>` : ''}
      ${lead0 ? how + '<section class="sec"><h2>Esimerkki tuloksesta</h2><p>Tämä ei ole sinun swingisi.</p></section>' : ''}<div id="film"><canvas id="cv" role="img" aria-label="Swingi ja siihen piirretty kehon asento"></canvas>
        <div class="ctl"><button data-act="play" id="pb" aria-label="Toista"></button><input type="range" id="scrub" min="0" max="1000" value="0" aria-label="Kohta videossa"><button data-act="rate" id="rb" aria-label="Toistonopeus">0,5×</button></div>
        <div class="chips">${[['start', 'Aloitus'], ['top', 'Ylhäällä'], ['impact', 'Osuma'], ['finish', 'Loppu']].map(([k, n]) => `<button data-act="phase" data-id="${k}" aria-pressed="false">${n}</button>`).join('')}</div></div>
      ${first ? `<section class="first"><p>Korjaa tämä ensin</p><h2>${first.text.t}</h2><p><strong>${first.text.fix}</strong></p><p>${first.text.why}</p><button class="btn" data-act="drill" data-id="${drill.id}">Harjoitus: ${drill.n}</button></section>` : `<section class="first"><h2>Ei selvää korjattavaa</h2><p>Luotettavimmat mittaukset ovat kunnossa.${maybe ? ` Kannattaa silti katsoa: ${E.METRICS[maybe.id].name.toLowerCase()}. Arvio on epävarma, joten tarkista se videosta itse.` : ' Pidä sama liike ja siirrä treeni lähipeliin.'}</p></section>`}
      ${lead0 ? '' : how}
      <section class="sec"><div class="scorebar"><span class="num">${r.score}</span><h2>pistettä sadasta</h2></div>
        <p class="fine">Napauta mittausta, niin näet sen kuvassa. Vaalea alue on tavoite.</p>
        ${pro() ? r.list.map(met).join('') : (first ? met(first) : met(r.list[0])) + `<div class="lock"><h3>${r.list.length - 1} muuta mittausta</h3><p>${r.list.filter(m => m.id !== (first || r.list[0]).id).map(m => E.METRICS[m.id].name.toLowerCase()).join(', ')}.</p><div class="btns"><button class="btn y" data-act="paywall">Avaa kaikki mittaukset</button></div></div>`}
        <p class="fine" style="margin-top:14px">Mitat on arvioitu yhdestä videosta. Senttien ja asteiden tarkkuus riittää suunnan näyttämiseen, ei millimetreihin. Mailaa ja pallon lentoa demo ei mittaa.</p></section>`;
    },

    treeni() {
      const w = makePlan(), all = w.flatMap(x => x.ses), dn = all.filter(sesDone).length, l = detailed().length ? E.losses(recent(5), st.target).list : [], s = lastSwing(), mine = w.flatMap(x => x.ses.flatMap(q => q.drills)).filter(d => d.why || d.lvl).length;
      week = Math.min(week, 3); const cur = w[week], locked = !pro() && week > 0;
      return `${top('Treeniohjelma')}<section class="sec"><p>${st.focus ? `Painotus: <b>${Coach.NAME[st.focus]}</b>, koska valitsit sen. <button class="lnk" data-act="unfocus">Poista valinta</button>` : l[0] ? `Painotus: <b>${l[0].name.toLowerCase()}</b> ja ${l[1].name.toLowerCase()}, koska niissä menee eniten lyöntejä.` : 'Lisää kierros puttien ja greenien kanssa, niin ohjelma painottuu heikoimpaan osa-alueeseen.'} ${s?.order[0] ? `Swingistä mukana: ${E.METRICS[s.order[0].id].name.toLowerCase()}.` : ''}${mine ? ` <button class="lnk" data-go="dna">${mine} harjoitusta on valittu Golf DNA:si perusteella</button>` : ''}</p>
        <div class="meter" role="img" aria-label="${dn} treeniä ${all.length}:stä tehty"><i style="width:${100 * dn / all.length}%"></i></div><p class="fine">${dn}/${all.length} treeniä tehty</p>${l[0] && (st.focus || l[0].id) === 'short' && !st.places.some(p => p !== 'k') ? '<p class="why">Lähipeliä treenataan rangella tai kentällä. Lisää paikka sivun alareunasta, niin se tulee mukaan ohjelmaan.</p>' : ''}
        <div class="light chips">${w.map((x, i) => `<button data-act="week" data-id="${i}" aria-pressed="${i === week}">Viikko ${x.n}</button>`).join('')}</div></section>
      <section class="sec"><h2>${cur.title}</h2>${locked ? `<div class="lock"><p>Viikot 2–4 vaikeutuvat sitä mukaa, kun tulokset paranevat.</p><div class="btns"><button class="btn y" data-act="paywall">Avaa koko ohjelma</button></div></div>` :
        `<div>${cur.ses.map((x, i) => `<div class="ses"><button data-act="session" data-id="${x.id}"><span class="dot ${sesDone(x) ? 'on' : ''}">${sesDone(x) ? '✓' : i + 1}</span><span><b>${x.main ? E.AREAS[x.main] : 'Swingi'}</b><small class="fine" style="display:block">${x.drills.map(d => d.n).join(', ')}</small></span><span class="fine">${x.min} min</span></button></div>`).join('')}</div>`}</section>
      <section class="sec"><h2>Muokkaa ohjelmaa</h2>${planForm()}</section>`;
    },

    kierrokset() {
      const start = `<div class="btns"><button class="btn y" data-act="gplay">${st.play ? `Jatka kierrosta, ${hl(st.play.holes[st.play.cur])}` : 'Aloita kierros'}</button><button class="btn o" data-act="round">Lisää käsin</button></div>`;
      const listed = `<div>${[...st.rounds].reverse().map(r => `<button class="row" data-act="rdetail" data-id="${esc(r.id)}"><span><b>${esc(r.course)}</b><small>${day(r.d, 1)}${r.holes && r.holes < 18 ? `, ${r.holes} reikää` : ''}${detail(r) ? `, ${r.putts} puttia, ${r.gir}/${r.holes || 18} greeniä` : ', vain lyönnit'}</small></span><span class="num">${r.score}</span></button>`).join('')}</div>`;
      if (!detailed().length) return `${top('Kierrokset')}<section class="sec"><h2>${st.rounds.length ? 'Lisää putit ja greenit' : 'Ei vielä kierroksia'}</h2><p>${st.rounds.length ? 'Pelkistä lyönneistä en näe vielä, mihin ne menevät. Aloita kierros kentällä, niin tiedot täyttyvät itsestään.' : 'Aloita kierros kentällä tai lisää vanha tuloskortista. Pelkät lyönnit riittävät alkuun.'}</p>${start}</section>${st.rounds.length ? `<section class="sec"><h2>Pelatut kierrokset</h2>${listed}</section>` : ''}`;
      const n = Math.min(span, detailed().length), a = E.losses(recent(n), st.target), t = a.list[0], mx = Math.max(1, ...a.list.map(x => Math.abs(x.v))), show = pro() ? a.list : a.list.slice(0, 1);
      const tips = { short: `Pelastat ${nf(a.s.ud ?? 0)} % ohi menneistä greeneistä. Tavoitetasolla luku on noin ${nf(a.b.ud)} %.`, putt: `Sinulla on ${nf(a.s.putts, 1)} puttia kierroksella. Tavoitetasolla niitä on noin ${nf(a.b.putts)}.`, approach: `Osut ${nf(a.s.gir * 0.18, 1)} greeniin kierroksella. Tavoitetasolla osumia on noin ${nf(a.b.gir * 0.18, 1)}.`, tee: `${a.s.fir == null ? 'Väylätietoa ei ole,' : `Osut ${nf(a.s.fir)} %:iin väylistä`} ja saat ${nf(a.s.pen, 1)} rangaistusta kierroksella.` };
      return `${top('Kierrokset')}<section class="act">${start}</section><section class="sec"><h2>${t.v > 0.2 ? `${t.name} ${t.id === 'short' ? 'maksaa' : 'maksavat'} ${nf(t.v, 1)} lyöntiä kierroksella` : 'Pelaat jo tavoitetasollasi'}</h2><p>${tips[t.id]}</p>
        <div class="light chips">${[3, 5, 10].map(k => `<button data-act="span" data-id="${k}" aria-pressed="${span === k}">${k} viimeistä</button>`).join('')}</div>
        <div class="bars">${show.map((x, i) => `<div class="bar ${i === 0 && x.v > 0.2 ? 'w' : ''}"><div class="h"><span>${x.name}</span><span>${x.v > 0.05 ? nf(x.v, 1) + ' lyöntiä' : x.v < -0.05 ? 'vahvuus, ' + nf(-x.v, 1) + ' parempi' : 'tavoitetasolla'}</span></div><div class="t"><i style="width:${x.v > 0.05 ? 100 * x.v / mx : 0}%"></i></div></div>`).join('')}</div>
        ${pro() ? '' : `<div class="lock"><h3>Kolme muuta osa-aluetta</h3><p>Näe myös ${a.list.slice(1).map(x => x.name.toLowerCase()).join(', ')}.</p><div class="btns"><button class="btn y" data-act="paywall">Avaa koko erittely</button></div></div>`}
        <p class="fine" style="margin-top:14px">Verrattu tasoituksen ${nf(st.target, 1)} pelaajaan, ${n} kierroksen keskiarvo. Vertailutaso on demossa karkea arvio.</p></section>
      <section class="sec"><h2>Pelatut kierrokset</h2>${listed}</section>`;
    },

    kehitys() {
      const h = hcp(), hist = E.history(st.rounds), n = Math.min(3, Math.floor(st.rounds.length / 2)), s = st.swings.map(x => ({ d: x.d, v: E.report(x.vals, {}, { soft: x.soft }).score }));
      const ch = hist.length ? (st.hcp0 ?? hist[0].v) - h : 0, wait = st.hcp0 != null && st.rounds.filter(E.counts).length < 8;
      const A = n ? E.stats(st.rounds.slice(0, n)) : null, B = n ? E.stats(st.rounds.slice(-n)) : null;
      const rows = n ? [['Lyönnit', 'score', 1, 0], ['Putit', 'putts', 1, 0], ['Greenit', 'gir', 0, 1], ['Väylät', 'fir', 0, 1], ['Pelastukset', 'ud', 0, 1], ['Rangaistukset', 'pen', 1, 0]].filter(r => A[r[1]] != null && B[r[1]] != null) : [];
      return `${top('Kehitys')}<section class="sec"><h2>${h == null ? 'Tasoitus lasketaan kolmesta kierroksesta' : wait ? `Tasoituksesi on ${nf(h, 1)}` : ch > 0 ? `Tasoitus on laskenut ${nf(ch, 1)}` : ch < 0 ? `Tasoitus on noussut ${nf(-ch, 1)}` : 'Tasoitus on ennallaan'}</h2>
        ${h == null ? '' : `<p>${h > st.target ? `Nyt ${nf(h, 1)}. Tavoitteeseen on ${nf(h - st.target, 1)}.` : `Nyt ${nf(h, 1)}. Tavoite on saavutettu.`} <button class="lnk" data-act="profile">Muuta tavoitetta</button></p>${wait ? `<p class="fine">Luku on itse ilmoittamasi. Käyrä ja sovelluksen oma arvio alkavat, kun kahdeksan täyttä kierrosta on koossa. Nyt niitä on ${st.rounds.filter(E.counts).length}.</p>` : `<div class="chart" id="hc"></div>`}
        <p class="fine">Laskettu kahdeksasta parhaasta tuloksesta 20:stä tai pienemmällä määrällä kierroksia virallisen taulukon mukaan. Luku on arvio, ei virallinen tasoitus.</p>`}</section>
      <section class="sec rows"><button class="row" data-go="dna"><span><b>Golf DNA</b><small>mitä sovellus on oppinut pelistäsi</small></span><span class="num">${nf(dna().know * 100)} %</span></button></section>
      ${n ? `<section class="sec"><h2>Näin peli on muuttunut</h2><table><thead><tr><th scope="col">Per kierros</th><th scope="col">Ensin</th><th scope="col">Nyt</th><th scope="col">Muutos</th></tr></thead><tbody>${rows.map(([a, k, inv, pc]) => { const d = B[k] - A[k], good = inv ? d < 0 : d > 0, z = Math.abs(d) < 0.05; return `<tr><td>${a}</td><td>${nf(A[k], pc ? 0 : 1)}${pc ? ' %' : ''}</td><td>${nf(B[k], pc ? 0 : 1)}${pc ? ' %' : ''}</td><td class="${z ? '' : good ? 'ok' : 'bad'}">${z ? '–' : (d > 0 ? '▲ ' : '▼ ') + nf(Math.abs(d), pc ? 0 : 1)}</td></tr>`; }).join('')}</tbody></table><p class="fine" style="margin-top:8px">${n} ensimmäistä ja ${n} viimeisintä kierrosta. Vihreä muutos on parannus.</p></section>` : ''}
      <section class="sec"><h2>Swingin pisteet</h2><div>${[...s].reverse().slice(0, pro() ? 12 : 3).map(x => `<div class="bar" style="margin-top:12px"><div class="h"><span>${day(x.d, 1)}</span><span>${x.v}</span></div><div class="t"><i style="width:${x.v}%"></i></div></div>`).join('') || '<p>Kuvaa ensimmäinen swingi, niin kehitys alkaa näkyä.</p>'}</div></section>
      ${proBand('Seuraa koko kautta', 'Pro säilyttää kaikki swingit ja vertaa niitä toisiinsa.')}`;
    },

    peli: () => playView(), coach: () => coachView(), dna: () => dnaView()
  };

  // Golfpallo: kuopat jaetaan tasaisesti pallon pinnalle ja litistyvät reunaa kohti
  const sphere = (R, id) => {
    let d = ''; const r1 = n => +n.toFixed(1), c = Math.cos(0.5), s = Math.sin(0.5);
    for (let i = 0; i < 400; i++) { const y = 1 - 2 * (i + 0.5) / 400, q = Math.sqrt(1 - y * y), a = i * 2.399963, X = q * Math.cos(a), Z = q * Math.sin(a), Y = y * c - Z * s, z = y * s + Z * c; if (z > 0.1) d += `<ellipse rx="${r1(0.073 * R * z)}" ry="${r1(0.073 * R)}" transform="translate(${r1(X * R)} ${r1(Y * R)}) rotate(${r1(Math.atan2(Y, X) * 57.3)})" opacity="${r1(0.35 + 0.65 * z)}"/>`; }
    return `<defs><radialGradient id="b${id}" cx=".34" cy=".26" r=".86"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#f3f4f6"/><stop offset=".78" stop-color="#c3c9d2"/><stop offset="1" stop-color="#8b94a3"/></radialGradient><linearGradient id="d${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b6677" stop-opacity=".42"/><stop offset=".55" stop-color="#8f99a8" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity=".9"/></linearGradient><radialGradient id="v${id}"><stop offset="0" stop-color="#5d6675" stop-opacity=".55"/><stop offset="1" stop-color="#5d6675" stop-opacity="0"/></radialGradient></defs><ellipse cx="${R * 0.06}" cy="${R * 1.02}" rx="${R * 1.06}" ry="${R * 0.15}" fill="url(#v${id})"/><circle r="${R}" fill="url(#b${id})"/><g fill="url(#d${id})">${d}</g>`;
  };
  const BALL = sphere(134, 'k');
  // k = matka lähtötasoituksesta tavoitteeseen, 0–1
  const ball = k => { const R = 156, a = v => { const t = (-230 + 280 * v) * Math.PI / 180; return [(195 + R * Math.cos(t)).toFixed(1), (166 + R * Math.sin(t)).toFixed(1)].join(' '); }, arc = (v, c) => `<path d="M${a(0)}A${R} ${R} 0 ${v * 280 > 180 ? 1 : 0} 1 ${a(v)}" fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round"/>`; return `<svg viewBox="0 0 390 326" aria-hidden="true"><g transform="translate(195 166)">${BALL}<circle r="96" fill="url(#wk)"/></g><defs><radialGradient id="wk"><stop offset="0" stop-color="#f7f8fa" stop-opacity=".9"/><stop offset=".55" stop-color="#f4f5f8" stop-opacity=".72"/><stop offset="1" stop-color="#f4f5f8" stop-opacity="0"/></radialGradient></defs>${arc(1, '#d2d6de')}${k > 0.01 ? arc(k, '#2447ff') : ''}</svg>`; };
  // Ensimmäinen näkymä, kun sovellus avataan
  const intro = () => `<section class="intro"><h1>Your Golf Coach</h1><h2>Parempi golf, <br>yksi asia <br>kerrallaan</h2><svg viewBox="-262 -262 524 560" aria-hidden="true">${sphere(262, 'i')}</svg><div><button class="btn" data-act="alku" data-id="uusi">Aloita</button><button class="btn w" data-act="alku" data-id="esim">Esimerkki</button></div></section>`;

  const planForm = () => `<fieldset><legend>Treenejä viikossa</legend><div class="light chips">${[2, 3, 4].map(n => `<button type="button" data-act="days" data-id="${n}" aria-pressed="${st.days === n}">${n}</button>`).join('')}</div></fieldset>
    <fieldset><legend>Missä voit treenata nyt?</legend><div class="light chips">${Object.entries(E.PLACE).map(([k, n]) => `<button type="button" data-act="place" data-id="${k}" aria-pressed="${st.places.includes(k)}">${n}</button>`).join('')}</div></fieldset>`;

  // ---------- Paneelit ----------
  let back = null;
  function openSheet(title, html) {
    if (sheet.hidden) back = document.activeElement;
    panel.innerHTML = `<div class="x"><h2 id="pt">${title}</h2><button data-act="close" aria-label="Sulje">✕</button></div>${html}`;
    panel.setAttribute('aria-labelledby', 'pt'); sheet.hidden = false; stopVids(); Drills.posters(panel, st.hand); view.inert = nav.inert = true; panel.scrollTop = 0; panel.focus();
  }
  function closeSheet() { if (sheet.hidden) return; stopVids(); open = null; sheet.hidden = true; view.inert = nav.inert = false; panel.innerHTML = ''; if (back?.isConnected) back.focus(); }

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
      ${mode === 'uusi' ? `<label class="fl" for="hcp0">Virallinen tasoitus<input id="hcp0" type="text" inputmode="decimal" value="${st.hcp0 == null ? '' : nf(st.hcp0, 1)}" placeholder="ei vielä"></label><p style="height:12px"></p>` : ''}${aimer()}
      <fieldset><legend>Kätisyys</legend><div class="light chips">${[['R', 'Oikea'], ['L', 'Vasen']].map(([k, n]) => `<button data-act="hand" data-id="${k}" aria-pressed="${st.hand === k}">${n}</button>`).join('')}</div></fieldset>${planForm()}
      <div class="btns" style="margin-top:22px"><button class="btn" data-act="close">Valmis</button><button class="btn o" data-act="mode">${mode === 'uusi' ? 'Näytä esimerkkipelaaja' : 'Aloita uutena pelaajana'}</button><button class="btn o" data-act="reset">Palauta demo alkuun</button></div><p class="fine" style="margin-top:10px">Tiedot tallentuvat vain tähän laitteeseen.</p>`);
  }
  // [avain, nimi, tyyppi, oletus, leveys, pienin, suurin, pakollinen]
  const FIELDS = [['course', 'Kenttä', 'text', '', 'w'], ['d', 'Päivä', 'date', ''], ['score', 'Lyönnit', 0, '', '', 54, 200, 1], ['putts', 'Putit', 0, '', '', 14, 80], ['gir', 'Osutut greenit (18)', 0, '', '', 0, 18], ['fir', 'Osutut väylät (14)', 0, '', '', 0, 14], ['pen', 'Rangaistuslyönnit', 0, '', '', 0, 40], ['ud', 'Onnistuneet pelastukset', 0, '', '', 0, 18], ['udAtt', 'Pelastusyritykset', 0, '', '', 0, 18], ['par', 'Kentän par', 0, 72, '', 54, 76, 1], ['cr', 'Course rating', 'dec', '', '', 50, 85], ['slope', 'Slope', 0, '', '', 55, 155]];
  const aimer = () => `<div class="aim"><label for="target">Tavoitetasoitus</label><b id="tv" class="num">${nf(st.target, 1)}</b><div><button type="button" data-act="aim" data-id="-0.5" aria-label="Pienennä tavoitetta">−</button><input type="range" id="target" min="0" max="36" step="0.5" value="${st.target}" style="--p:${st.target / 36}"><button type="button" data-act="aim" data-id="0.5" aria-label="Suurenna tavoitetta">+</button></div></div>`;
  const named = () => (clubs || []).filter(c => c.n !== 'Nimetön kenttä');
  const courseList = () => `<datalist id="clubs">${named().map(c => `<option value="${esc(c.n)}">`).join('')}</datalist>`;
  const parOf = n => { const c = (clubs || []).find(c => c.n === n && c.h.length === 18); return c ? c.h.reduce((s, h) => s + h[1], 0) : null; };
  function roundSheet() {
    const last = st.rounds.findLast(r => r.cr) || st.rounds.at(-1), v = st.draft || { course: last?.course ?? st.home ?? '', d: iso(new Date()), par: last?.par ?? parOf(st.home) ?? 72, cr: last?.cr && String(last.cr).replace('.', ','), slope: last?.slope };
    const field = ([k, n, t, def, w]) => `<label class="${w || ''}" for="r-${k}">${n}<input id="r-${k}" name="${k}" ${t === 'date' ? 'type="date"' : t === 'text' ? 'type="text" maxlength="40" list="clubs" autocomplete="off"' : `type="text" inputmode="${t === 'dec' ? 'decimal' : 'numeric'}"`} value="${esc(v[k] ?? def)}"></label>`;
    openSheet('Lisää kierros', `<form id="rf" novalidate>${courseList()}<div class="f">${FIELDS.slice(0, 4).map(field).join('')}</div>
      <p class="fine" style="margin-top:10px">Lyönnit riittävät. Mitä enemmän täytät, sitä tarkemmin näet, mihin lyönnit menevät.</p>
      <h3 style="margin-top:18px">Jos muistat</h3><div class="f">${FIELDS.slice(4, 9).map(field).join('')}</div><p class="fine" style="margin-top:10px">Pelastus: green meni ohi, mutta sait pallon reikään yhdellä lyönnillä ja yhdellä putilla.</p>
      <h3 style="margin-top:18px">Kenttä tuloskortista</h3><div class="f">${FIELDS.slice(9).map(field).join('')}</div><p class="fine" style="margin-top:10px">Course rating ja slope tarvitaan, jotta kierros vaikuttaa tasoitukseen.</p>
      <p id="re" class="bad" role="alert" style="margin-top:8px;font-weight:600"></p><div class="btns"><button class="btn">Tallenna ja analysoi</button></div></form>`);
    fillClubs();
  }
  const fillClubs = () => loadClubs().then(() => { const l = $('#clubs'); if (l) l.outerHTML = courseList(); }).catch(() => { });
  function addRound(r) {
    const was = hcp(); r.id = r.d + '-' + Date.now() + '-' + st.rounds.length; st.rounds.push(r); st.rounds.sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : 0); save();
    const now = hcp(); return !E.counts(r) || now == null ? 'Kierros tallennettu.' : was != null && now < was ? `Hyvä kierros! Tasoitus laski: ${nf(was, 1)} → ${nf(now, 1)}` : `Kierros tallennettu. Tasoitus on ${nf(now, 1)}.`;
  }
  function saveRound(f) {
    const r = {}, miss = (k, t) => { $('#re').textContent = t; $('#r-' + k).focus(); };
    for (const [k, n, t, , , lo, hi, must] of FIELDS) {
      const raw = f.elements[k].value.trim();
      if (t === 'text') { r[k] = raw || 'Kenttä'; continue; }
      if (t === 'date') { if (!raw || raw > iso(new Date())) return miss(k, 'Tarkista päivä. Se ei voi olla tulevaisuudessa.'); r[k] = raw; continue; }
      if (raw === '' && !must) { r[k] = null; continue; }
      const x = Number(raw.replace(',', '.'));
      if (raw === '' || !isFinite(x) || x < lo || x > hi || (t !== 'dec' && x % 1)) return miss(k, `Tarkista kohta ${n.toLowerCase()}: luvun pitää olla ${lo}–${hi}.`);
      r[k] = x;
    }
    if (r.putts != null && r.putts >= r.score) return miss('putts', 'Putteja ei voi olla yhtä paljon kuin lyöntejä.');
    if (r.ud != null && r.udAtt == null) return miss('udAtt', 'Lisää myös pelastusyritykset.');
    if (r.udAtt != null && r.ud == null) return miss('ud', 'Lisää myös onnistuneet pelastukset.');
    if (r.ud > r.udAtt) return miss('ud', 'Onnistuneita pelastuksia ei voi olla enemmän kuin yrityksiä.');
    if (r.gir != null && r.udAtt > 18 - r.gir) return miss('udAtt', `Pelastusyrityksiä voi olla enintään ${18 - r.gir}, koska osuit ${r.gir} greeniin.`);
    st.draft = null; const t = addRound(r); closeSheet(); go('kierrokset'); toast(t);
  }
  function roundDetail(id) {
    const r = st.rounds.find(x => x.id === id), N = r.holes || 18, a = E.losses([r], st.target), t = a.list[0], g = a.list.at(-1), sc = (v, k) => nf(v * N / 18, k), u = v => v ?? '–';
    openSheet(esc(r.course), `<p>${day(r.d, 1)}</p><div class="scorebar" style="margin:12px 0"><span class="num">${r.score}</span><p>${r.score === r.par ? 'Tasan par' : `${rel(r.score - r.par)} pariin nähden`}${N < 18 ? `, ${N} reikää` : ''}<br>${E.counts(r) ? `Tasoitustulos ${nf(E.diff(r), 1)}` : 'Ei vaikuta tasoitukseen'}</p></div>
      ${!detail(r) ? '<p>Tästä kierroksesta tiedetään vain lyönnit, joten erittelyä ei ole.</p>' : `${t.v > 0.2 ? `<p>Eniten lyöntejä vei <b>${t.name.toLowerCase()}</b> (${nf(t.v, 1)}).${g.v < 0 ? ` Parasta oli ${g.name.toLowerCase()}.` : ''}</p>` : '<p>Kierros oli tavoitetasolla kaikilla osa-alueilla.</p>'}
      <table style="margin-top:12px"><thead><tr><th scope="col"></th><th scope="col">Sinä</th><th scope="col">Tavoitetaso</th></tr></thead><tbody>${[['Putit', r.putts, sc(a.b.putts, 1)], ['Greenit', r.gir, sc(a.b.gir * 0.18, 1)], ['Väylät (14)', u(r.fir), nf(a.b.fir * 0.14, 1)], ['Pelastukset', r.udAtt == null ? '–' : `${r.ud}/${r.udAtt}`, nf(a.b.ud) + ' %'], ['Rangaistukset', u(r.pen), sc(a.b.pen, 1)]].map(x => `<tr><td>${x[0]}</td><td>${x[1]}</td><td>${x[2]}</td></tr>`).join('')}</tbody></table>`}${r.hl ? `<h3 style="margin-top:18px">Reiät</h3><div class="card">${r.hl.map((h, i) => `<span class="${h.s < h.par ? 'u' : h.s > h.par + 1 ? 'o' : ''}"><small>${h.n || i + 1}</small>${h.s}</span>`).join('')}</div>` : ''}
      <div class="btns"><button class="btn o" data-act="rdel" data-id="${esc(id)}">Poista kierros</button></div>`);
  }
  function session(id) {
    const wk = +id[1] - 1; if (wk > 0 && !pro()) return paywall();
    const s = makePlan().flatMap(w => w.ses).find(x => x.id === id); if (!s) return; open = id;
    openSheet(`${s.main ? E.AREAS[s.main] : 'Swingi'}, ${s.min} min`, `<p class="fine" style="margin-bottom:12px">Viikko ${id[1]}, treeni ${id[3]}</p>${s.drills.map(d => drillCard(d, id)).join('')}`);
  }
  const drillCard = (d, id) => {
    const on = id && st.done[id + d.id], b = (v, t) => `<button class="btn o" data-act="tick" data-v="${v}" data-id="${id + d.id}" data-s="${id}">${t}</button>`;
    return `<article class="drill"><p class="fine">${d.kind}, ${d.place.toLowerCase()}, ${d.min} min</p><h3>${d.n}</h3>${d.why ? `<p class="why"><b>Miksi juuri sinulle:</b> ${d.why}</p>` : ''}
      <div class="dv" data-drill="${d.id}"><canvas width="720" height="540" role="img" aria-label="Esimerkkivideo: ${d.n}"></canvas><button data-act="dplay" aria-label="Toista esimerkkivideo: ${d.n}"><svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg></button></div>
      <ol>${d.how.map(h => `<li>${h}</li>`).join('')}</ol><p class="goal">Tavoite: ${d.goal}${d.lvl ? `<span class="fine"> (${d.lvl > 0 ? 'vaikeutettu' : 'helpotettu'} palautteesi perusteella)</span>` : ''}</p>${id ? on ? `<button class="btn o" data-act="tick" data-id="${id + d.id}" data-s="${id}">✓ Tehty${{ e: ', oli helppo', o: ', sopiva', d: ', oli vaikea' }[on] || ''}</button>` : `<p class="fine">Merkitse tehdyksi. Miltä se tuntui?</p><div class="btns three">${b('e', 'Helppo')}${b('o', 'Sopiva')}${b('d', 'Vaikea')}</div>` : ''}</article>`;
  };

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

  // ---------- Kierros kentällä ----------
  const hn = h => h.s ? `${h.s} ${h.n}` : `Reikä ${h.n}`, hl = h => h.s ? hn(h) : `reikä ${h.n}`;
  let clubs = null, pick = null, course = null, watch = null, fix = null, gpsErr = '', simT = 0;
  const loadClubs = async () => clubs ||= await (async () => { const r = await fetch('kentat.json'); if (!r.ok) throw Error('kentat ' + r.status); return r.json(); })();
  const P = () => st.play, cur = () => P().holes[P().cur], geo = h => h.i != null ? course?.holes[h.i] : null;
  const gpsOff = () => { if (watch != null) navigator.geolocation.clearWatch(watch); watch = null; clearTimeout(simT); fix = null; };
  const addHole = g => { P().holes.push({ i: g?.i ?? null, ...(g?.sec ? { s: g.sec } : {}), n: g?.n ?? P().holes.length % 18 + 1, par: g?.par ?? 4, est: !g || g.est, shots: [], pen: 0, putts: null, fw: null }); P().cur = P().holes.length - 1; };
  const spots = () => Round.simulate(geo(cur()), P().seed + cur().i);
  const simMove = (k, ms) => { clearTimeout(simT); const s = spots(); simT = setTimeout(() => tab === 'peli' && P()?.demo && onFix(s[Math.min(k, s.length - 1)], 4), ms); };
  function onFix(p, acc) {
    fix = { p, acc, t: Date.now() }; gpsErr = '';
    if (!P()) return;
    const s = cur().shots.at(-1); if (s && !s.p && s.w && fix.t - s.w < 15000 && acc < 40) { s.p = p; delete s.w; save(); }
    tick();
  }
  function tick() {
    if (tab !== 'peli' || !P()) return;
    const h = cur(), g = geo(h);
    if (g && fix && !h.on && h.shots.length && h.putts == null && h.out !== h.shots.length && Round.lie(g, fix.p) === 'green') { h.on = true; save(); navigator.vibrate?.(40); return render(true); }
    if ($('#pm')) { $('#pm').innerHTML = holeMap(g, h); $('#pd').innerHTML = distText(g); $('#ps').textContent = shotText(g, h); } if ($('#pg')) $('#pg').textContent = gpsText();
  }
  const gpsText = () => P().demo ? 'Esimerkki: sijainti on keksitty.' : gpsErr || (fix ? `GPS-tarkkuus noin ${Math.round(fix.acc)} m${fix.acc > 25 ? '. Odota hetki, niin se paranee.' : ''}` : 'Haetaan sijaintia.');
  const distText = g => !g ? '' : fix ? (d => d > 900 ? '' : `<span class="num">${Math.round(d)}</span> m greenin keskelle`)(Round.dist(fix.p, g.pin)) : `<span class="num">${Math.round(g.len)}</span> m tiiltä`;
  function shotText(g, h) {
    const n = h.shots.length, a = h.shots.at(-1)?.p; if (!n) return 'Mene pallon luo ja paina nappia ennen lyöntiä.';
    const d = a && fix && Round.dist(a, fix.p), l = g && fix && Round.lie(g, fix.p);
    return `${n} ${n === 1 ? 'lyönti' : 'lyöntiä'}${h.pen ? ` ja ${h.pen} rangaistus${h.pen > 1 ? 'ta' : ''}` : ''}.${d > 8 && d < 400 ? ` Viimeisin ${Math.round(d)} m${l === 'fair' ? ', olet väylällä' : l === 'green' ? ', olet greenillä' : ', olet väylän ulkopuolella'}.` : ''}`;
  }
  function holeMap(g, h) {
    if (!g) return '';
    const W = 390, H = 300, a = g.line[0], k = Round.kx(a[0]), dx = (g.pin[1] - a[1]) * k, dy = (g.pin[0] - a[0]) * Round.KY, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    const m = p => { const x = (p[1] - a[1]) * k, y = (p[0] - a[0]) * Round.KY; return [x * uy - y * ux, x * ux + y * uy]; };
    const key = [...g.line, ...(g.green || [g.pin])].map(m), x0 = Math.min(...key.map(p => p[0])), x1 = Math.max(...key.map(p => p[0])), y0 = Math.min(...key.map(p => p[1])) - 12, y1 = Math.max(...key.map(p => p[1])) + 14, s = Math.min((H - 24) / (y1 - y0), 250 / (x1 - x0 + 40));
    const q = p => { const [x, y] = m(p); return [(W * 0.6 + (x - (x0 + x1) / 2) * s).toFixed(1), (H - 12 - (y - y0) * s).toFixed(1)]; }, poly = (r, f) => `<path d="M${r.map(p => q(p).join(' ')).join('L')}Z" fill="${f}"/>`;
    const S = h.shots.filter(x => x.p).map(x => q(x.p)), me = fix && Round.dist(fix.p, g.pin) < 900 && q(fix.p), pin = q(g.pin), path = me && h.putts == null && S.length ? [...S, me] : S;
    return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Reiän ${h.n} kartta"><rect width="${W}" height="${H}" fill="#146341"/>${g.fair.map(r => poly(r, '#3f9b57')).join('')}${g.green ? poly(g.green, '#8fdc8a') : `<circle cx="${pin[0]}" cy="${pin[1]}" r="${14 * s}" fill="#8fdc8a"/>`}
      <path d="M${g.line.map(p => q(p).join(' ')).join('L')}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1.5" stroke-dasharray="3 6"/><path d="M${pin.join(' ')}v-26l15 6-15 6" fill="#e23b2a" stroke="#fff" stroke-width="1.5"/>
      ${path.length > 1 ? `<path d="M${path.map(p => p.join(' ')).join('L')}" fill="none" stroke="#ffd91a" stroke-width="2.5"/>` : ''}${S.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="8" fill="#ffd91a"/><text x="${p[0]}" y="${+p[1] + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="#0a2f1f">${i + 1}</text>`).join('')}
      ${me ? `<circle cx="${me[0]}" cy="${me[1]}" r="13" fill="#fff" opacity=".35"/><circle cx="${me[0]}" cy="${me[1]}" r="7" fill="#1f6feb" stroke="#fff" stroke-width="2.5"/>` : ''}</svg>`;
  }
  const rel = n => n === 0 ? 'par' : (n > 0 ? '+' : '−') + Math.abs(n);
  function playView() {
    const p = P(); if (!p) return V.kierrokset();
    if (p.name && !course) return `${top('Kierros')}<div class="busy"><h2>Avataan kenttäkarttaa</h2></div>`;
    const h = cur(), g = geo(h), r = Round.result(h, g), t = Round.total(p.holes, course), put = h.on || h.putts != null, last = p.cur === p.holes.length - 1;
    const step = (id, n, v) => `<div class="step"><span>${n}</span><button data-act="pstep" data-id="${id}-" aria-label="${n}, vähennä">−</button><b class="num">${v}</b><button data-act="pstep" data-id="${id}+" aria-label="${n}, lisää">+</button></div>`;
    return `<header class="top hd"><button class="icon" data-act="phole" data-id="-1" ${p.cur ? '' : 'disabled'} aria-label="Edellinen reikä">‹</button><div><h1>${esc(hn(h))}</h1><p class="fine">${h.est ? `<button class="lnk" data-act="ppar">Par ${h.par}, muuta</button>` : `Par ${h.par}`}${g ? `, ${Math.round(g.len)} m` : ''}</p></div><button class="icon" data-act="phole" data-id="1" aria-label="${last ? 'Ohita reikä' : 'Seuraava reikä'}">›</button></header>
      ${put ? `<section class="sec put"><h2>Montako puttia?</h2><div class="pads">${[0, 1, 2, 3, 4, 5].map(n => `<button data-act="putts" data-id="${n}" aria-pressed="${h.putts === n}">${n}</button>`).join('')}</div>
        ${step('s', 'Lyöntejä ennen greeniä', h.shots.length)}${step('r', 'Rangaistuksia', h.pen)}${h.par > 3 ? `<div class="step"><span>Avaus väylällä</span><button class="wide" data-act="pfw" aria-pressed="${r.fir === true}">${r.fir == null ? 'Valitse' : r.fir ? 'Kyllä' : 'Ei'}</button></div>` : ''}
        ${h.putts == null ? '<button class="lnk" data-act="pout">En ole vielä greenillä</button>' : `<p><b>Tulos ${r.s} (${rel(r.s - h.par)})</b></p>`}</section>`
        : `${g ? `<div class="map"><div id="pm">${holeMap(g, h)}</div><p id="pd">${distText(g)}</p></div>` : ''}<section class="sec"><p id="ps" role="status">${shotText(g, h)}</p><button class="btn y hit" data-act="shot">Lyön tästä</button>
        <div class="btns three"><button class="btn o" data-act="pundo" ${h.shots.length || h.pen ? '' : 'disabled'}>Kumoa</button><button class="btn o" data-act="ppen">Rangaistus</button><button class="btn o" data-act="pon" ${h.shots.length ? '' : 'disabled'}>Greenillä</button></div></section>`}
      <section class="sec"><div class="row" style="padding-top:0"><span><b>${t.holes ? `${t.score} lyöntiä, ${rel(t.score - t.par)}` : 'Kierros alkoi'}</b><small>${t.holes} reikää pelattu${p.name ? `, ${esc(p.name)}` : ''}</small></span><button class="lnk" data-act="pend">Lopeta kierros</button></div><p class="fine" id="pg">${gpsText()}</p>${p.demo ? '<button class="lnk" data-act="pauto">Pelaa loput puolestani</button>' : '<p class="fine">Puhelimen voi pitää taskussa lyöntien välissä. Kierros tallentuu koko ajan.</p>'}${p.name ? '<p class="fine">Kenttäkartat: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMapin tekijät</a></p>' : ''}</section>`;
  }
  async function playMount() {
    const p = P(); if (!p) return;
    if (p.name && !course) {
      try { const c = (await loadClubs()).find(c => c.n === p.name && Round.dist(c.c, p.at) < 3000); if (!c) throw Error('kenttä puuttuu'); course = Round.open(c); }
      catch (e) { console.error(e); gpsErr = 'Kenttäkarttaa ei saatu auki. Voit jatkaa ilman sitä.'; p.name = null; p.holes.forEach(h => h.i = null); }
      return render(true);
    }
    if (p.demo) { if (!fix) simMove(cur().shots.length, 0); }
    else if (watch == null && navigator.geolocation) watch = navigator.geolocation.watchPosition(e => onFix([e.coords.latitude, e.coords.longitude], e.coords.accuracy), e => { gpsErr = e.code === 1 ? 'Sijaintilupa puuttuu. Lyönnit lasketaan silti, ja voit merkitä väylän ja greenin itse.' : 'Sijaintia ei saada juuri nyt. Lyönnit lasketaan silti.'; tick(); }, { enableHighAccuracy: true, maximumAge: 2000, timeout: 20000 });
  }
  function playSheet() {
    if (P()) { closeSheet(); return go('peli'); }
    openSheet('Aloita kierros', `<div id="gs"><h3>Etsitään kenttää</h3><p class="fine">Salli sijainti, niin tunnistan kentän ja reiän. Sijainti ei lähde puhelimesta.</p></div>
      <section style="border-top:1px solid var(--line);margin-top:20px;padding-top:16px"><h3>Hae kenttä itse</h3><label class="fl" for="dq" style="margin-top:10px">Kentän nimi<input id="dq" type="search" autocomplete="off" autocorrect="off" placeholder="esim. Kankaisten Golf"></label><div id="dl"><p class="fine">Ladataan kenttiä.</p></div></section>`);
    const say = h => { if ($('#gs')) $('#gs').innerHTML = h; }, mapped = l => l.filter(c => c.h.length).length, free = '<div class="btns"><button class="btn o" data-act="pfree">Aloita ilman kenttäkarttaa</button></div>';
    const ready = loadClubs().then(l => { hits(''); return l; });
    ready.catch(() => say(`<h3>Kenttiä ei saatu ladattua</h3><p>Tarkista verkkoyhteys. Voit silti laskea lyönnit.</p>${free}`));
    if (!navigator.geolocation) return say(`<h3>Sijainti ei ole käytössä</h3><p>Tämä selain ei anna sijaintia.</p>${free}`);
    navigator.geolocation.getCurrentPosition(async e => {
      const p = [e.coords.latitude, e.coords.longitude], l = await ready.catch(() => null); if (!l) return; const c = Round.nearest(l, p, 4000);
      if (!c) return say(`<h3>Lähellä ei ole tuttua kenttää</h3><p>Kartalla on ${mapped(l)} Suomen kenttää. Voit laskea lyönnit myös ilman karttaa.</p>${free}`);
      if (!c.h.length) { pick = c.n; hits(''); return say(`<h3>${esc(c.n)}</h3><p>Tämän kentän reikiä ei ole vielä kartalla. Lyönnit lasketaan silti, ja merkitset greenin itse.</p>${free}`); }
      course = Round.open(c); onFix(p, e.coords.accuracy); say(`<h3>${esc(c.n)}</h3><p>${c.h.length} reikää kartalla. Aloitat: ${esc(hl((h => ({ n: h.n, s: h.sec }))(Round.first(course, p))))}.</p><div class="btns"><button class="btn y" data-act="pgo">Aloita kierros</button></div>`);
    }, e => say(`<h3>${e.code === 1 ? 'Sijaintilupaa ei annettu' : 'Sijaintia ei löytynyt'}</h3><p>${e.code === 1 ? 'Voit sallia sijainnin selaimen asetuksista tai laskea lyönnit ilman karttaa.' : 'Yritä uudelleen ulkona tai laske lyönnit ilman karttaa.'}</p>${free}`), { enableHighAccuracy: true, timeout: 15000, maximumAge: 5000 });
  }
  // Kenttähaku: kirjoitusasu saa taipua, yleissanat (golf, kenttä) eivät vaikuta
  const plain = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  function findClubs(q) {
    const w = plain(q).split(' ').filter(x => x && !/^(golf\w*|kent\w*|club|klubi)$/.test(x)); if (!w.length) return plain(q) ? named().filter(c => plain(c.n).includes(plain(q))) : [];
    const score = c => { const n = plain(c.n); let s = 0; for (const x of w) { if (n.startsWith(x)) s += 4; else if ((' ' + n).includes(' ' + x)) s += 3; else if (n.includes(x)) s += 2; else if (x.length > 4 && (' ' + n).includes(' ' + x.slice(0, Math.max(4, x.length - 3)))) s += 1; else return 0; } return s; };
    return named().map(c => ({ c, s: score(c) })).filter(x => x.s).sort((a, b) => b.s - a.s || a.c.n.localeCompare(b.c.n, 'fi')).map(x => x.c);
  }
  function hits(q) {
    const e = $('#dl'); if (!e || !clubs) return; const typed = plain(q), all = typed ? findClubs(q) : named().filter(c => c.n === [pick, st.home, 'Aura Golf'].find(n => clubs.some(c => c.n === n))), l = all.slice(0, 6);
    if (!l.some(c => c.n === pick)) pick = l.length === 1 || (!typed && l.length) ? l[0].n : null;
    const c = l.find(c => c.n === pick), act = (a, t, k) => `<button class="btn ${k}" data-act="${a}">${t}</button>`;
    e.innerHTML = l.length ? `<div class="hits">${l.map(c => `<button data-act="pickc" data-id="${esc(c.n)}" aria-pressed="${c.n === pick}"><b>${esc(c.n)}</b><small>${c.h.length ? `${c.h.length} reikää kartalla` : 'ei vielä karttaa'}</small></button>`).join('')}</div>${all.length > 6 ? `<p class="fine">${all.length - 6} muuta. Tarkenna hakua.</p>` : ''}${c ? `<div class="btns">${c.h.length ? act('pdemo', 'Kokeile esimerkkikierrosta', '') + act('preal', 'Aloita oikea kierros', 'o') : act('preal', 'Aloita ilman kenttäkarttaa', 'o')}</div>${c.h.length ? '<p class="fine" style="margin-top:8px">Esimerkkikierrosta ei tallenneta.</p>' : ''}` : ''}`
      : '<p style="margin-top:10px">Kenttää ei löytynyt. Tarkista nimi tai laske lyönnit ilman karttaa.</p><div class="btns"><button class="btn o" data-act="pfree">Aloita ilman kenttäkarttaa</button></div>';
  }
  const begin = (o, g) => { st.play = { name: null, at: null, demo: false, holes: [], cur: 0, d: iso(new Date()), ...o }; addHole(g); save(); closeSheet(); go('peli'); view.focus({ preventScroll: true }); };
  function playEnd() {
    const p = P(), t = Round.total(p.holes, course), known = st.cards?.[p.name] || st.rounds.findLast(r => r.course === p.name && r.cr) || {};
    if (!t.holes) return openSheet('Lopetetaanko kierros?', '<p>Yhtään reikää ei ole vielä pelattu loppuun.</p><div class="btns"><button class="btn" data-act="close">Jatka kierrosta</button><button class="btn o" data-act="pdrop">Lopeta</button></div>');
    const fw = t.fN ? `${t.fHit}/${t.fN}` : '–', full = t.holes === 18;
    openSheet(`${t.score} lyöntiä`, `<p>${esc(p.name || 'Kierros')}, ${t.holes} reikää, ${rel(t.score - t.par)}</p><table style="margin-top:8px"><tbody>${[['Putit', t.putts], ['Greenit', `${t.gir}/${t.holes}`], ['Väylät', fw], ['Pelastukset', `${t.ud}/${t.udAtt}`], ['Rangaistukset', t.pen]].map(x => `<tr><td>${x[0]}</td><td>${x[1]}</td></tr>`).join('')}</tbody></table>
      <div class="card">${p.holes.map((h, i) => h.putts == null ? '' : (r => `<button data-act="pjump" data-id="${i}" class="${r.s < h.par ? 'u' : r.s > h.par + 1 ? 'o' : ''}" aria-label="${esc(hn(h))}, ${r.s} lyöntiä, korjaa"><small>${h.n}</small>${r.s}</button>`)(Round.result(h, geo(h)))).join('')}</div><p class="fine">Napauta reikää, jos jokin meni väärin.</p>
      ${p.demo ? '<p style="margin-top:14px">Tämä oli esimerkki, joten kierrosta ei tallenneta.</p><div class="btns"><button class="btn" data-act="pdrop">Lopeta kokeilu</button><button class="btn o" data-act="close">Jatka</button></div>' : t.holes < 9 ? '<p style="margin-top:14px">Kierroksen voi tallentaa, kun vähintään yhdeksän reikää on pelattu.</p><div class="btns"><button class="btn" data-act="close">Jatka kierrosta</button><button class="btn o" data-act="pdrop">Hylkää kierros</button></div>'
        : `<form id="pf" novalidate>${full ? `<div class="f"><label for="pcr">Course rating<input id="pcr" name="cr" type="text" inputmode="decimal" value="${known.cr ? nf(known.cr, 1) : ''}"></label><label for="psl">Slope<input id="psl" name="slope" type="text" inputmode="numeric" value="${known.slope || ''}"></label></div><p class="fine" style="margin-top:8px">Löydät ne tuloskortista. Ne muistetaan ensi kerralla. Ilman niitä kierros ei vaikuta tasoitukseen.</p>` : '<p class="fine" style="margin-top:12px">Tasoitukseen lasketaan vain täydet 18 reiän kierrokset.</p>'}<p id="pe" class="bad" role="alert" style="font-weight:600"></p><div class="btns"><button class="btn y">Tallenna kierros</button><button type="button" class="btn o" data-act="close">Jatka kierrosta</button><button type="button" class="lnk" data-act="pdrop">Hylkää kierros</button></div></form>`}`);
  }
  function playSave(f) {
    const p = P(), t = Round.total(p.holes, course), num = k => { const v = f.elements[k]?.value.trim(); return v ? Number(v.replace(',', '.')) : null; }, cr = num('cr'), slope = num('slope');
    if ((cr != null && !(cr >= 50 && cr <= 85)) || (slope != null && !(slope >= 55 && slope <= 155)) || (cr == null) !== (slope == null)) return $('#pe').textContent = 'Tarkista luvut: course rating on 50–85 ja slope 55–155. Täytä molemmat tai jätä molemmat tyhjiksi.';
    if (cr && p.name) (st.cards ||= {})[p.name] = { cr, slope };
    const r = { d: p.d, course: p.name || 'Kierros', cr, slope, par: t.par, score: t.score, fir: t.fir, gir: t.gir, putts: t.putts, pen: t.pen, ud: t.ud, udAtt: t.udAtt, holes: t.holes, hl: p.holes.filter(h => h.putts != null).map(h => ({ n: h.n, ...Round.learn(h, geo(h)) })) };
    gpsOff(); st.play = null; course = null; const m = addRound(r); closeSheet(); go('kierrokset'); toast(m);
  }

  // ---------- Coach ----------
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; let ai = null, dict = null, ear = null, busy = false, aloud = false;
  const aiP = window.claude?.use ? Promise.all([claude.use('sample').then(x => ai = x), claude.use('dictation').then(x => dict = x)].map(p => p.catch(() => null))) : null;
  aiP?.then(() => { if (tab === 'coach' && !busy) render(true); });
  const btnHtml = b => b?.length ? `<div class="acts">${b.map(x => `<button ${x.go ? `data-go="${esc(x.go)}"` : `data-act="${esc(x.act)}"`} data-id="${esc(x.id ?? '')}">${esc(x.l)}</button>`).join('')}</div>` : '';
  function coachView() {
    const x = ctx(), m = st.chat ||= [];
    return `<div class="talk">${top('Coach')}<button class="dnarow" data-go="dna">${helix(x.dna.know, 1)}<span><b>Golf DNA</b><small>${x.dna.traits.length ? x.dna.traits[0].title : 'Opin pelistäsi jokaisesta kierroksesta'}</small></span></button>
      <div class="msgs" id="msgs" role="log"><div class="msg c"><p>${x.sum.title}. ${x.sum.body}</p><p>Mitä haluat kehittää? Voit kysyä myös, mistä jokin löytyy.</p></div>${m.map(q => `<div class="msg ${q.r}"><p>${esc(q.t)}</p>${btnHtml(q.b)}</div>`).join('')}</div>
      ${m.length ? '' : `<div class="light chips asks">${['Mitä treenaan nyt?', 'Miten viime kierros meni?', 'Miten aloitan kierroksen?', 'Miten pääsen eroon slaissista?'].map(t => `<button data-act="ask" data-id="${t}">${t}</button>`).join('')}</div>`}
      <form id="cf" class="say"><input id="ci" name="q" type="text" maxlength="300" autocomplete="off" placeholder="${ear ? 'Kuuntelen…' : 'Kysy valmentajalta'}" aria-label="Kysymys valmentajalle"><button type="button" class="mic" data-act="mic" aria-pressed="${!!ear}" aria-label="${ear ? 'Lopeta puhuminen' : 'Puhu valmentajalle'}"><svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button><button class="send" aria-label="Lähetä"><svg viewBox="0 0 24 24"><path d="M4 12h15M13 6l6 6-6 6"/></svg></button></form>
      <p class="fine src">${ai ? 'Vastaukset kirjoittaa tekoäly (Claude). Se voi erehtyä.' : 'Vastaukset tulevat sovelluksen omista ohjeista ja sinun tiedoistasi.'}${m.length ? ' <button class="lnk" data-act="cclear">Tyhjennä keskustelu</button>' : ''}</p></div>`;
  }
  const chatEnd = () => { if (st.chat?.length) view.scrollTop = view.scrollHeight; };
  const speak = t => { if (!aloud || !window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'fi-FI'; const v = speechSynthesis.getVoices().find(v => v.lang.startsWith('fi')); if (v) u.voice = v; speechSynthesis.speak(u); };
  async function ask(q) {
    q = q.trim().slice(0, 300); if (!q || busy) return; busy = true;
    const x = ctx(), m = st.chat ||= []; m.push({ r: 'u', t: q });
    if (/^(haluan|haluaisin|tavoitteeni|minulla on|mulla on|en osaa|pelkään|vaikeinta)/i.test(q) && q.length < 140 && !(st.mem ||= []).includes(q)) st.mem = [...st.mem, q].slice(-8);
    x.mem = st.mem; const me = { r: 'c', t: 'Mietin…' }; m.push(me); render(true); let ok = false;
    if (aiP && !ai) await Promise.race([aiP, new Promise(r => setTimeout(r, 4000))]);
    const paint = () => { const e = document.querySelector('#msgs .msg:last-child p'); if (e) { e.textContent = me.t; chatEnd(); } };
    if (ai) try {
      const h = m.slice(-11, -1).map(z => ({ role: z.r === 'u' ? 'user' : 'assistant', content: z.t })); while (h[0].role !== 'user') h.shift(); h[0] = { role: 'user', content: Coach.prompt(x, E.DRILLS) + '\n\nPELAAJAN VIESTI: ' + h[0].content };
      const r = await ai(h, { cache: false, onText: ({ text }) => { me.t = text.replace(/\n?\s*NAPIT:[\s\S]*$/, ''); paint(); } }); Object.assign(me, Coach.parse(r.text, E.DRILLS)); ok = !!me.t;
    } catch (e) { console.warn('coach', e?.code); if (e?.code === 'not_granted') ai = null; }
    if (!ok) { if (!ai) await new Promise(r => setTimeout(r, 350)); const r = Coach.answer(q, x); me.t = r.t; me.b = r.b; }
    st.chat = m.slice(-40); busy = false; save(); if (tab === 'coach') render(true); speak(me.t);
  }
  const chatSend = f => { const q = f.elements.q.value; aloud = false; f.elements.q.value = ''; ask(q); };
  function mic() {
    if (ear) return ear.stop();
    window.speechSynthesis?.cancel(); window.speechSynthesis?.speak(new SpeechSynthesisUtterance(''));
    const show = t => { const i = $('#ci'); if (i) i.value = t; }, off = msg => { ear = null; const t = $('#ci')?.value.trim(); if (tab === 'coach') render(true); if (msg) toast(msg); else if (t) { aloud = true; ask(t); } };
    const NO = 'Mikrofonia ei voi käyttää tässä. Voit kirjoittaa tai käyttää näppäimistön mikrofonia.';
    if (dict) {
      let fin = '', done = false; const end = m => { if (!done) { done = true; off(m); } };
      dict.onPartial(({ text }) => !done && show(fin + text)); dict.onFinal(({ text }) => { if (!done) { fin += text + ' '; show(fin); } }); dict.onState(({ state }) => { if (state === 'idle' && ear) end(); });
      const p = dict.start(); ear = { stop: () => dict.stop().then(() => end(), () => end()) }; p.catch(() => end(NO)); return render(true);
    }
    if (!SR) { $('#ci')?.focus(); return toast('Tämä selain ei tunnista puhetta. Käytä näppäimistön mikrofonia.'); }
    const r = new SR(); let err = ''; r.lang = 'fi-FI'; r.interimResults = true;
    r.onresult = e => show([...e.results].map(x => x[0].transcript).join('')); r.onerror = e => { if (e.error !== 'aborted') err = e.error === 'no-speech' ? 'En kuullut mitään. Yritä uudelleen.' : NO; }; r.onend = () => off(err);
    ear = r; try { r.start(); render(true); } catch { off(NO); }
  }

  // ---------- Golf DNA ----------
  function helix(k, small) {
    const N = small ? 6 : 15, W = small ? 64 : 350, H = small ? 44 : 120, a = small ? 15 : 42, y = H / 2, p = i => [small ? 7 + i * (W - 14) / (N - 1) : 15 + i * (W - 30) / (N - 1), Math.sin(i * (small ? 1.05 : 0.72))], on = i => i < Math.round(k * N);
    const curve = s => { let d = ''; for (let i = 0; i <= (N - 1) * 6; i++) { const [x, q] = p(i / 6); d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${(y + s * q * a).toFixed(1)}`; } return d; };
    return `<svg class="helix" viewBox="0 0 ${W} ${H}" role="img" aria-label="Golf DNA, ${Math.round(k * 100)} % opittu">${Array.from({ length: N }, (_, i) => { const [x, q] = p(i); return `<path d="M${x} ${y - q * a}V${y + q * a}" stroke="${on(i) ? '#2447ff' : 'currentColor'}" stroke-opacity="${on(i) ? 1 : 0.25}" stroke-width="${small ? 3 : 5}" stroke-linecap="round"/>`; }).join('')}<path d="${curve(1)}" fill="none" stroke="currentColor" stroke-width="${small ? 2.5 : 4}"/><path d="${curve(-1)}" fill="none" stroke="currentColor" stroke-opacity=".6" stroke-width="${small ? 2.5 : 4}"/></svg>`;
  }
  function dnaView() {
    const x = dna(), name = id => E.DRILLS.find(d => d.id === id)?.n, pref = Object.entries(x.prefer), good = x.traits.filter(t => t.good), bads = x.traits.filter(t => !t.good), item = t => `<div class="trait ${t.good ? 'g' : ''}"><b>${t.title}</b><p>${t.text}</p></div>`;
    return `<section class="dna"><header class="top"><h1>Golf DNA</h1><button class="icon" data-go="coach" aria-label="Takaisin valmentajaan">✕</button></header>${helix(x.know)}<p class="big"><span class="num">${nf(x.know * 100)} %</span> opittu pelistäsi</p></section>
      ${x.traits.length ? '' : '<section class="sec"><h2>Tutustutaan ensin</h2><p>Pelaa kierroksia sovelluksen kanssa, kuvaa swingejä ja kerro harjoituksista, olivatko ne helppoja vai vaikeita. Havainnot ilmestyvät tähän, kun niille on tarpeeksi näyttöä.</p></section>'}
      ${bads.length ? `<section class="sec"><h2>Tässä on eniten voitettavaa</h2>${bads.map(item).join('')}</section>` : ''}${good.length ? `<section class="sec"><h2>Vahvuudet ja omat luvut</h2>${good.map(item).join('')}</section>` : ''}
      ${pref.length || x.easy.length || x.hard.length ? `<section class="sec"><h2>Näin treenisi on muuttunut</h2><div>${pref.map(([id, w]) => `<button class="row" data-act="drill" data-id="${id}"><span><b>${name(id)}</b><small>${w}</small></span><span>›</span></button>`).join('')}</div>${x.easy.length ? `<p style="margin-top:10px">Vaikeutettu: ${x.easy.map(name).join(', ').toLowerCase()}.</p>` : ''}${x.hard.length ? `<p style="margin-top:10px">Helpotettu: ${x.hard.map(name).join(', ').toLowerCase()}.</p>` : ''}<div class="btns"><button class="btn" data-go="treeni">Avaa oma ohjelma</button></div></section>` : ''}
      ${st.mem?.length ? `<section class="sec"><h2>Olet kertonut</h2><div>${st.mem.map((t, i) => `<div class="row"><span>${esc(t)}</span><button class="lnk" data-act="forget" data-id="${i}">Unohda</button></div>`).join('')}</div></section>` : ''}
      <section class="sec"><h2>Mistä tämä on opittu</h2>${x.parts.map(p => `<div class="bar" style="margin-top:12px"><div class="h"><span>${p.n}</span><span>${p.v}</span></div><div class="t"><i style="width:${Math.min(100, 100 * p.v / p.m)}%"></i></div></div>`).join('')}<p class="fine" style="margin-top:14px">${x.need ? `Opin nopeimmin lisää näistä: ${x.need.toLowerCase()}. ` : ''}Havainto näytetään vasta, kun siitä on useita tapauksia. Tiedot ovat vain tässä laitteessa.</p></section>`;
  }

  // ---------- Uusi pelaaja ----------
  function welcome() {
    const n = st.on || 0, box = (h, p, body, ok, skip) => `<section class="hello"><header class="top"><h1>Your Golf Coach</h1><button class="icon" data-act="mode" aria-label="Näytä esimerkkipelaaja" style="width:auto;padding:0 14px;border-radius:22px">Esimerkki</button></header><div class="dots" role="img" aria-label="Vaihe ${n + 1}/4">${[0, 1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</div><h2>${h}</h2><p>${p}</p></section>
      <form id="wf" class="sec" novalidate>${body}<p id="we" class="bad" role="alert" style="margin-top:8px;font-weight:600"></p><div class="btns"><button class="btn y">${ok}</button>${skip ? `<button type="button" class="btn o" data-act="wskip">${skip}</button>` : ''}${n ? '<button type="button" class="lnk" data-act="wback">Takaisin</button>' : ''}</div></form>`;
    if (n === 0) return box('Mikä on tasoituksesi?', 'Tästä lähdetään. Voit muuttaa sitä myöhemmin.', `<label class="fl" for="w-h">Tasoitus<input id="w-h" name="h" class="huge" type="text" inputmode="decimal" value="${st.hcp0 == null ? '' : nf(st.hcp0, 1)}" placeholder="esim. 24,5"></label>`, 'Jatka', 'Minulla ei ole vielä tasoitusta');
    if (n === 1) return box('Missä pelaat useimmin?', 'Listalla on noin 140 suomalaista kenttää.', `${courseList()}<label class="fl" for="w-c">Kotikenttä<input id="w-c" name="c" type="text" maxlength="40" list="clubs" autocomplete="off" value="${esc(st.home || '')}" placeholder="Kirjoita kentän nimi"></label>`, 'Jatka', 'Ohita');
    if (n === 2) return box('Mihin tähtäät?', 'Teen treeniohjelman tämän mukaan.', `${aimer()}<fieldset><legend>Kätisyys</legend><div class="light chips">${[['R', 'Oikea'], ['L', 'Vasen']].map(([k, t]) => `<button type="button" data-act="hand" data-id="${k}" aria-pressed="${st.hand === k}">${t}</button>`).join('')}</div></fieldset>${planForm()}`, 'Jatka');
    return box('Lisää viimeiset kierroksesi', 'Lyönnit riittävät. Muut tiedot voit lisätä myöhemmin.', `${courseList()}${[0, 1, 2].map(i => `<div class="f wr"><label class="w" for="w-c${i}">Kenttä<input id="w-c${i}" name="c${i}" type="text" maxlength="40" list="clubs" autocomplete="off" value="${i ? '' : esc(st.home || '')}"></label><label for="w-d${i}">Päivä<input id="w-d${i}" name="d${i}" type="date" value="${iso(plus(-7 * (i + 1)))}"></label><label for="w-s${i}">Lyönnit<input id="w-s${i}" name="s${i}" type="text" inputmode="numeric"></label></div>`).join('')}`, 'Valmis', 'Ohita, lisään myöhemmin');
  }
  function welcomeNext(f) {
    const n = st.on || 0, err = (t, id) => { $('#we').textContent = t; $('#' + id)?.focus(); }, v = k => f.elements[k].value.trim();
    if (n === 0) { const h = Number(v('h').replace(',', '.').replace('−', '-')); if (v('h') === '' || !(h >= -8 && h <= 54)) return err('Tasoitus on yleensä 0–54. Käytä pilkkua, esimerkiksi 24,5.', 'w-h'); st.hcp0 = h; st.target = E.clamp(Math.round((h - 5) * 2) / 2, 0, 36); }
    if (n === 1) st.home = v('c') || null;
    if (n === 3) {
      const add = []; for (const i of [0, 1, 2]) { if (!v('s' + i)) continue; const s = Number(v('s' + i)), d = v('d' + i); if (!(s >= 54 && s <= 200) || s % 1) return err('Lyöntejä on 18 reiällä yleensä 54–200.', 'w-s' + i); if (!d || d > iso(new Date())) return err('Tarkista päivä. Se ei voi olla tulevaisuudessa.', 'w-d' + i); const c = v('c' + i) || st.home || 'Kenttä'; add.push({ d, course: c, score: s, par: parOf(c) ?? 72, cr: null, slope: null, putts: null, gir: null, fir: null, pen: null, ud: null, udAtt: null }); }
      add.forEach(addRound); return welcomeDone();
    }
    step1();
  }
  const step1 = () => { st.on = (st.on || 0) + 1; save(); render(); };
  const welcomeDone = () => { st.fresh = false; save(); go('koti'); toast('Valmista. Valmentajan ohje on nyt etusivulla.'); };

  let vids = []; const stopVids = () => { vids.forEach(v => v.stop()); vids = []; };
  const MORE = {
    gplay: playSheet, pgo: () => begin({ name: course.name, at: course.c }, Round.first(course, fix?.p)), pfree: () => { course = null; begin({}, null); },
    pickc: d => { pick = d.id; hits($('#dq').value); },
    preal: () => { const c = clubs?.find(c => c.n === pick); if (!c) return; gpsOff(); course = Round.open(c); begin({ name: c.n, at: c.c }, c.h.length ? Round.first(course, null) : null); },
    pdemo: async () => { const c = (await loadClubs()).find(c => c.n === pick); if (!c?.h.length) return; gpsOff(); course = Round.open(c); begin({ name: c.n, at: c.c, demo: true, seed: 1 + Math.floor(Math.random() * 900) }, Round.first(course, null)); },
    shot: () => { const h = cur(), ok = fix && Date.now() - fix.t < (P().demo ? 1e9 : 6000) && fix.acc < 40; h.shots.push(ok ? { p: fix.p } : { p: null, w: Date.now() }); h.out = null; navigator.vibrate?.(30); save(); render(true); if (P().demo) simMove(h.shots.length, 700); },
    pundo: () => { const h = cur(); if (h.last === 'pen' && h.pen) h.pen--; else if (h.shots.length) h.shots.pop(); else h.pen = Math.max(0, h.pen - 1); h.last = null; h.out = h.shots.length; save(); render(true); if (P().demo) simMove(h.shots.length, 0); },
    ppen: () => { const h = cur(); h.pen++; h.last = 'pen'; save(); render(true); }, pon: () => { cur().on = true; save(); render(true); }, pout: () => { const h = cur(); h.on = false; h.out = h.shots.length; save(); render(true); },
    ppar: () => { const h = cur(); h.par = h.par >= 5 ? 3 : h.par + 1; save(); render(true); },
    pstep: d => { const h = cur(), up = d.id[1] === '+'; if (d.id[0] === 'r') h.pen = E.clamp(h.pen + (up ? 1 : -1), 0, 9); else if (up) h.shots.push({ p: null }); else if (h.shots.length > 1) h.shots.pop(); save(); render(true); },
    pfw: () => { const h = cur(); h.fw = !Round.result(h, geo(h)).fir; save(); render(true); },
    putts: d => {
      const h = cur(), p = P(); h.putts = +d.id; h.on = true; const r = Round.result(h, geo(h)), last = p.cur === p.holes.length - 1; toast(`${hn(h)}: ${r.s} lyöntiä (${rel(r.s - h.par)})`);
      if (!last) p.cur = p.holes.length - 1; else if (p.holes.filter(x => x.putts != null).length >= Math.min(18, course && course.holes.length >= 18 ? 18 : 18)) { save(); render(); return playEnd(); } else addHole(geo(h) && Round.next(course, geo(h), p.holes.map(x => x.i)));
      save(); render(); if (p.demo) { fix = null; simMove(cur().shots.length, 0); }
    },
    phole: d => { const p = P(), k = p.cur + +d.id; if (k < 0) return; if (k < p.holes.length) p.cur = k; else addHole(geo(cur()) && Round.next(course, geo(cur()), p.holes.map(x => x.i))); save(); render(); if (p.demo) { fix = null; simMove(cur().shots.length, 0); } },
    pjump: d => { P().cur = +d.id; save(); closeSheet(); render(); }, pend: playEnd, pdrop: () => { gpsOff(); st.play = null; course = null; save(); closeSheet(); go('kierrokset'); },
    pauto: () => { const p = P(); clearTimeout(simT); while (p.holes.filter(h => h.putts != null).length < 18) { const h = cur(); if (h.putts == null) { const s = spots(); h.shots = s.slice(0, -1).map(q => ({ p: q })); h.on = true; h.putts = [2, 2, 1, 2, 3, 2][(h.i + p.seed) % 6]; } if (p.holes.filter(x => x.putts != null).length < 18) addHole(Round.next(course, geo(h), p.holes.map(x => x.i))); } save(); render(); playEnd(); },
    ask: d => { aloud = false; ask(d.id); }, mic, cclear: () => { st.chat = []; save(); render(); }, forget: d => { st.mem.splice(+d.id, 1); save(); render(true); },
    focus: d => { st.focus = d.id; save(); toast(`Treeni painottuu nyt ${Coach.INTO[d.id]}.`); if (tab === 'treeni') render(true); }, unfocus: () => { st.focus = null; save(); render(true); },
    mode: () => { gpsOff(); closeSheet(); mode = mode === 'uusi' ? 'esim' : 'uusi'; course = null; src = null; player = null; focusM = null; week = 0; loadState(); go('koti'); toast(mode === 'uusi' ? 'Tyhjä sovellus uudelle pelaajalle.' : 'Esimerkkipelaajan tiedot.'); },
    wskip: () => { if (st.on === 3) return welcomeDone(); if (!st.on) { st.hcp0 = null; st.target = 36; } step1(); }, wback: () => { st.on--; save(); render(); },
    dplay: (d, b) => { const box = b.closest('.dv'), v = vids.find(v => v.box === box); if (v?.on) return v.stop(); vids.forEach(q => q !== v && q.stop()); (v || (vids.push(Drills.mount(box, st.hand)), vids.at(-1))).play(); }
  };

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
    const y = view.scrollTop; player?.pause(); chartRO.disconnect(); if (tab !== 'peli') gpsOff();
    if (first || st.fresh) tab = 'koti'; view.innerHTML = first ? intro() : V[tab](); if (!keep) view.scrollTop = 0; else view.scrollTop = y;
    nav.hidden = first || !!st.fresh; nav.innerHTML = Object.entries(TABS).map(([k, n]) => `<button data-go="${k}" ${k === 'swingi' ? 'class="mid"' : ''} ${k === ({ peli: 'kierrokset', dna: 'coach', kehitys: 'koti' }[tab] || tab) ? 'aria-current="page"' : ''}><span>${svg(k)}</span>${n}</button>`).join('');
    if (tab === 'swingi') { if (cam) { const v = $('#live'); v.srcObject = cam; v.play().catch(() => { }); } else if (!stop) mountPlayer(); }
    if ($('#hc')) { drawChart(); chartRO.observe($('#hc')); }
    if (st.fresh && !clubs) fillClubs(); if (tab === 'peli') playMount(); if (tab === 'coach') chatEnd();
  }
  function go(t) { if (t !== tab) { if (cam && t !== 'swingi') camOff(); bad = null; } tab = t; render(); }

  const ACT = {
    alku: d => { seen(); if (d.id !== mode) { mode = d.id; loadState(); } go('koti'); },
    close: closeSheet, paywall, profile, film, round: roundSheet, ...MORE, session: d => session(d.id), rdetail: d => roundDetail(d.id),
    pick: () => allowed() && $('#file-lib').click(), stop: () => { stop.on = true; stop = null; render(); }, camoff: () => { camOff(); render(); }, rec: record,
    sample: () => { player?.destroy(); player = null; src = null; focusM = null; bad = null; render(); },
    play: () => player.on ? player.pause() : player.play(), rate: (d, b) => { const r = { 0.25: 0.5, 0.5: 1, 1: 0.25 }[player.rate]; player.setRate(r); b.textContent = nf(r, r === 0.25 ? 2 : r === 0.5 ? 1 : 0) + '×'; },
    phase: d => player.go(src.res.phases[d.id]),
    metric: d => { focusM = player.focus = d.id; document.querySelectorAll('.m').forEach(m => m.setAttribute('aria-pressed', m.dataset.id === d.id)); player.go(src.res.phases[E.METRICS[d.id].phase]); $('#film').scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); },
    drill: d => { const x = E.DRILLS.find(q => q.id === d.id); openSheet('Harjoitus', drillCard({ ...x, goal: x.goal(0), kind: 'Swingi', place: [...x.place].map(p => E.PLACE[p]).join(' tai ') }) + '<p class="fine">Harjoitus on mukana treeniohjelmassasi, kun se perustuu viimeisimpään swingiisi.</p><div class="btns"><button class="btn" data-go="treeni">Avaa treeniohjelma</button></div>'); },
    week: d => { week = +d.id; render(true); }, span: d => { span = +d.id; render(true); },
    days: d => { st.days = +d.id; save(); refresh(); },
    place: d => { const has = st.places.includes(d.id); if (has && st.places.length === 1) return toast('Valitse vähintään yksi paikka.'); st.places = has ? st.places.filter(p => p !== d.id) : [...st.places, d.id]; save(); refresh(); },
    aim: d => { aim(st.target + +d.id); save(); if (!sheet.hidden) render(true); },
    hand: d => { st.hand = d.id; save(); refresh(); },
    bill: d => { st.bill = d.id; save(); paywall(); },
    trial: () => { st.plan = 'trial'; st.trial = iso(new Date()); st.ended = false; save(); closeSheet(); render(); toast(`Pro on auki ${TRIAL} päivää. Maksuja ei veloiteta.`); },
    cancel: () => { st.plan = 'free'; save(); profile(); render(true); toast('Kokeilu peruttiin. Mitään ei veloiteta.'); },
    reset: () => { gpsOff(); course = null; st = mode === 'uusi' ? blank() : seed(); save(); src = null; player = null; focusM = null; week = 0; closeSheet(); first = true; go('koti'); toast('Demo on alkutilassa.'); },
    tick: d => { if (st.done[d.id]) delete st.done[d.id]; else st.done[d.id] = d.v; save(); const y = panel.scrollTop; session(d.s); panel.scrollTop = y; render(true); const s = makePlan().flatMap(w => w.ses).find(x => x.id === d.s); if (st.done[d.id]) toast(s && sesDone(s) ? 'Treeni tehty. Hyvää työtä!' : { e: 'Hyvä. Seuraava kerta on vaikeampi.', o: 'Hyvä. Taso pysyy samana.', d: 'Selvä. Seuraava kerta on helpompi.' }[d.v]); },
    rdel: (d, b) => { if (b.dataset.sure) { st.rounds = st.rounds.filter(r => r.id !== d.id); save(); closeSheet(); render(true); toast('Kierros poistettu.'); } else { b.dataset.sure = 1; b.textContent = 'Vahvista poisto'; } }
  };
  const seen = () => { first = false; try { localStorage.setItem('taskupro.avaus', 1); } catch { } };
  const refresh = () => { const s = !sheet.hidden; render(true); if (s) { const y = panel.scrollTop; profile(); panel.scrollTop = y; } };

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act],[data-go]'); if (!b) return;
    if (first && b.dataset.act !== 'alku') seen();
    if (b.dataset.go) { closeSheet(); go(b.dataset.go); } else ACT[b.dataset.act](b.dataset, b);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
  document.addEventListener('submit', e => { e.preventDefault(); ({ rf: saveRound, cf: chatSend, wf: welcomeNext, pf: playSave }[e.target.id])?.(e.target); });
  // Säädintä vedettäessä päivitetään vain luku ja palkki. Muu näkymä piirretään, kun sormi nousee.
  const aim = v => { st.target = Math.min(36, Math.max(0, v)); const r = $('#target'); if (+r.value !== st.target) r.value = st.target; r.style.setProperty('--p', st.target / 36); $('#tv').textContent = nf(st.target, 1); };
  document.addEventListener('change', e => { if (e.target.id === 'target') { save(); if (!sheet.hidden) render(true); } });
  document.addEventListener('input', e => {
    if (e.target.id === 'target') aim(+e.target.value);
    else if (e.target.id === 'dq') hits(e.target.value);
    else if (e.target.id === 'hcp0') { const v = Number(e.target.value.replace(',', '.')); st.hcp0 = e.target.value.trim() === '' || !(v >= -8 && v <= 54) ? null : v; save(); render(true); }
    else if (e.target.form?.id === 'rf') { st.draft = Object.fromEntries(new FormData(e.target.form)); save(); }
  });
  for (const id of ['#file-cam', '#file-lib']) $(id).addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f) analyse(f); });
  window.addEventListener('pagehide', camOff);
  window.Taskupro = { analyse };
  render();
}
