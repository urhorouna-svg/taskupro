// Golf DNA: mitä pelaajasta on opittu ja miten se muuttaa treeniä. Jokaisella havainnolla on vähimmäismäärä dataa.
(root => {
  const nf = (v, d = 0) => Number(v).toFixed(d).replace('.', ',').replace('-', '−'), avg = a => a.reduce((s, v) => s + v, 0) / a.length;
  const AREA = { short: 'Lähipeli', approach: 'Lähestymiset', putt: 'Putit', tee: 'Avaukset' };

  // Merkintä: 'e' helppo, 'o' sopiva, 'd' vaikea (vanha 1 = sopiva)
  function levels(done) {
    const l = {}; for (const [k, v] of Object.entries(done)) { const id = k.replace(/^w\ds\d/, ''); l[id] = (l[id] || 0) + (v === 'e' ? 1 : v === 'd' ? -1 : 0); }
    for (const id in l) l[id] = Math.max(-2, Math.min(3, l[id])); return l;
  }

  // x = { rounds, swings:[{bad:[id]}], done, mem, areas(rounds) -> [{id,v}], metric:{id:nimi}, fix:{metric:drillId} }
  function learn(x) {
    const tr = [], prefer = {}, add = (k, title, text, o = {}) => tr.push({ k, title, text, ...o }), like = (id, t) => prefer[id] ||= t;
    const tracked = x.rounds.filter(r => r.hl?.length), H = tracked.flatMap(r => r.hl), lvl = levels(x.done), fb = Object.keys(x.done).length;

    const miss = H.filter(h => h.side), R = miss.filter(h => h.side === 'R').length;
    if (miss.length >= 5) { const k = Math.max(R, miss.length - R), right = R * 2 > miss.length; if (k / miss.length >= 0.65) { add('side', `Avaukset karkaavat ${right ? 'oikealle' : 'vasemmalle'}`, `Väylän ohi meni ${miss.length} avausta, ja niistä ${k} ${right ? 'oikealle' : 'vasemmalle'}.`, { area: 'tee' }); like('tee1', `Avauksesi karkaavat useimmin ${right ? 'oikealle' : 'vasemmalle'}. Valitse väylän keskikohta merkkien mukaan ja katso, siirtyykö osumakuvio.`); } }
    const ap = H.filter(h => h.appr), sh = ap.filter(h => h.appr === 'short').length;
    if (ap.length >= 6 && sh / ap.length >= 0.6) { add('short', 'Lähestymiset jäävät lyhyiksi', `Greenin ohi meni ${ap.length} lähestymistä, ja niistä ${sh} jäi greenin eteen.`, { area: 'approach' }); like('app3', 'Lähestymisesi jäävät lyhyiksi. Tällä löydät mailojesi oikean pituuden.'); }
    const after = [], all = []; for (const r of tracked) r.hl.forEach((h, i) => { all.push(h.s - h.par); if (i && r.hl[i - 1].s - r.hl[i - 1].par >= 2) after.push(h.s - h.par); });
    if (after.length >= 5) { const d = avg(after) - avg(all); if (d >= 0.4) { add('tilt', 'Huono reikä vaikuttaa seuraavaan', `Tuplabogin jälkeen pelaat seuraavan reiän ${nf(d, 1)} lyöntiä heikommin kuin yleensä.`); like('tee2', 'Huonon reiän jälkeen seuraava menee sinulla usein huonommin. Sama rutiini katkaisee sen.'); } else if (d <= 0) add('calm', 'Palaudut huonosta reiästä hyvin', 'Tuplabogin jälkeen pelaat seuraavan reiän vähintään yhtä hyvin kuin yleensä.', { good: true }); }
    const full = tracked.filter(r => r.hl.length === 18);
    if (full.length >= 2) { const f = q => avg(full.map(r => q(r.hl).reduce((s, h) => s + h.s - h.par, 0))), d = f(h => h.slice(9)) - f(h => h.slice(0, 9)); if (d >= 1.5) { add('back', 'Loppukierros on raskaampi', `Jälkimmäiset yhdeksän reikää menevät keskimäärin ${nf(d, 1)} lyöntiä heikommin.`); like('tee2', 'Loppukierroksella tuloksesi heikkenee. Rutiini pitää lyönnin samana väsyneenäkin.'); } else if (d <= -1.5) add('back', 'Paranet kierroksen edetessä', `Jälkimmäiset yhdeksän reikää menevät keskimäärin ${nf(-d, 1)} lyöntiä paremmin.`, { good: true }); }
    const three = H.filter(h => h.p >= 3).length;
    if (H.length >= 18 && three / H.length >= 0.17) { add('three', 'Kolmen putin reikiä on paljon', `Reikiä on mitattu ${H.length}, ja niistä ${three} vaati vähintään kolme puttia.`, { area: 'putt' }); like('putt2', 'Sinulla on paljon kolmen putin reikiä, ja ne johtuvat yleensä ensimmäisen putin pituudesta.'); }
    const D = H.filter(h => h.drive > 60).map(h => h.drive).sort((a, b) => a - b);
    if (D.length >= 6) add('drive', `Avaus on tyypillisesti ${nf(D[D.length >> 1])} metriä`, `Mitattu ${D.length} avauksesta.`, { good: true });

    const sw = x.swings.slice(-3), cnt = {}; sw.forEach(s => s.bad.forEach(id => cnt[id] = (cnt[id] || 0) + 1));
    const rep = Object.entries(cnt).filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1])[0];
    if (rep) { add('swing', `Sama piirre toistuu: ${x.metric[rep[0]].toLowerCase()}`, `Se näkyi ${rep[1]} kertaa ${sw.length} viimeisimmässä swingissäsi.`); like(x.fix[rep[0]], 'Tämä piirre on toistunut useassa swingissäsi, joten harjoitus pysyy ohjelmassa, kunnes se korjaantuu.'); }

    const n = Math.min(3, Math.floor(x.rounds.length / 2)); let best = null;
    if (n) { const a = x.areas(x.rounds.slice(0, n)), b = x.areas(x.rounds.slice(-n)), ch = b.map(q => ({ id: q.id, d: a.find(w => w.id === q.id).v - q.v })).sort((p, q) => q.d - p.d)[0]; if (ch.d >= 0.7) { best = ch.id; add('trend', `${AREA[ch.id]} ${ch.id === 'short' ? 'kehittyy' : 'kehittyvät'} nopeimmin`, `Säästät ${ch.id === 'short' ? 'siinä' : 'niissä'} ${nf(ch.d, 1)} lyöntiä kierroksella verrattuna ensimmäisiin kierroksiin.`, { good: true, area: ch.id }); } }

    const easy = Object.entries(lvl).filter(([, v]) => v > 0).map(([k]) => k), hard = Object.entries(lvl).filter(([, v]) => v < 0).map(([k]) => k);
    const parts = [['Kierroksia', x.rounds.length, 10, 0.3], ['GPS-reikiä', H.length, 54, 0.3], ['Swingejä', x.swings.length, 5, 0.2], ['Arvioituja harjoituksia', fb, 12, 0.2]];
    const know = parts.reduce((s, [, v, m, w]) => s + w * Math.min(1, v / m), 0), need = [...parts].sort((a, b) => a[3] * Math.min(1, a[1] / a[2]) / a[3] - b[3] * Math.min(1, b[1] / b[2]) / b[3])[0];
    return { traits: tr.sort((a, b) => !!a.good - !!b.good), prefer, lvl, easy, hard, best, know, parts: parts.map(([n, v, m]) => ({ n, v, m })), need: need[1] < need[2] ? need[0] : null };
  }
  const api = { learn, levels };
  if (typeof module !== 'undefined') module.exports = api; else root.DNA = api;
})(typeof window !== 'undefined' ? window : globalThis);
