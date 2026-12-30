// Valmentaja: etusivun ohje ja vastaukset ilman verkkoa. Claude-versiossa sama tieto annetaan tekoälylle.
(root => {
  const nf = (v, d = 0) => Number(v).toFixed(d).replace('.', ',').replace('-', '−');
  const INTO = { short: 'lähipeliin', approach: 'lähestymisiin', putt: 'putteihin', tee: 'avauksiin' };
  const NAME = { short: 'lähipeli', approach: 'lähestymiset', putt: 'putit', tee: 'avaukset' };
  const DRILL = { short: 'short2', approach: 'app2', putt: 'putt2', tee: 'tee1' };
  const B = {
    treeni: { l: 'Avaa treeni', go: 'treeni' }, swingi: { l: 'Avaa swingi', go: 'swingi' }, kierrokset: { l: 'Avaa kierrokset', go: 'kierrokset' }, kehitys: { l: 'Avaa kehitys', go: 'kehitys' },
    kierros: { l: 'Aloita kierros', act: 'gplay' }, kasin: { l: 'Lisää kierros käsin', act: 'round' }, profiili: { l: 'Avaa profiili', act: 'profile' }, hinta: { l: 'Näytä hinnat', act: 'paywall' }
  };
  const drill = (id, l = 'Näytä harjoitus') => ({ l, act: 'drill', id }), focus = a => ({ l: `Painota treenissä: ${NAME[a]}`, act: 'focus', id: a });

  function why(a, x) {
    const s = x.loss.s, b = x.loss.b;
    if (a === 'short') return s.ud == null ? 'Pelastuksista ei ole vielä tietoa.' : `Saat ohi menneen greenin jälkeen pallon kahdella lyönnillä reikään ${nf(s.ud)} % kerroista. Tavoitetasolla luku on noin ${nf(b.ud)} %.`;
    if (a === 'putt') return `Sinulla on ${nf(s.putts, 1)} puttia kierroksella. Tavoitetasolla niitä on noin ${nf(b.putts)}.`;
    if (a === 'approach') return `Osut ${nf(s.gir * 0.18, 1)} greeniin kierroksella. Tavoitetasolla osumia on noin ${nf(b.gir * 0.18, 1)}.`;
    return `${s.fir == null ? 'Väyläosumista ei ole vielä tietoa' : `Osut ${nf(s.fir)} %:iin väylistä`} ja saat ${nf(s.pen, 1)} rangaistusta kierroksella.`;
  }
  const DO = { short: 'Harjoittele yhtä peruschippiä ennen kuin lisäät muita lyöntejä.', putt: 'Harjoittele ennen kaikkea pitkien puttien pituutta.', approach: 'Ota mailaa yksi lisää ja tähtää greenin keskelle, älä lippuun.', tee: 'Valitse avaukseen maila, jolla pallo pysyy pelissä.' };

  function summary(x) {
    if (!x.loss && x.now) return { title: 'Seuraavaksi selvitetään, mihin lyönnit menevät', body: `${x.now.n === 1 ? 'Viimeisin kierroksesi oli' : 'Viime kierrostesi keskiarvo on'} ${nf(x.now.score)} lyöntiä. Pelkistä lyönneistä en näe vielä, mitä kannattaa harjoitella. Paina ensi kierroksella Aloita kierros, niin putit, väylät ja greenit tallentuvat itsestään.`, area: x.focus || null };
    if (!x.loss) return { title: 'Aloitetaan ensimmäisestä kierroksesta', body: 'Pelaa tai lisää yksi kierros, niin näen, mihin lyönnit menevät, ja teen ohjelman sen mukaan.', area: null };
    const l = x.loss.list[0], a = x.focus || l.id, parts = [], n = x.now.n;
    const diff = x.before ? x.before.score - x.now.score : 0;
    parts.push(`${n === 1 ? 'Viimeisin kierros oli' : `${n === 2 ? 'Kahden' : 'Kolmen'} viimeisen kierroksen keskiarvo on`} ${nf(x.now.score)} lyöntiä${Math.abs(diff) >= 0.5 ? `, ${nf(Math.abs(diff), Math.abs(diff) % 1 < 0.05 || Math.abs(diff) % 1 > 0.95 ? 0 : 1)} ${diff > 0 ? 'parempi' : 'heikompi'} kuin sitä ennen` : ''}.`);
    if (!x.focus && l.v <= 0.2) return { title: 'Pelaat jo tavoitetasollasi', body: parts[0] + ' Nosta tavoitetta profiilista, niin löydetään seuraava kehityskohde.', area: null };
    parts.push(why(a, x)); parts.push(DO[a]);
    return { title: `Seuraavaksi keskitytään ${INTO[a]}`, body: parts.join(' '), tip: parts.slice(1).join(' '), area: a, own: !!x.focus && x.focus !== l.id };
  }

  // [tunnistus, vastaus]. Ensimmäinen osuma voittaa, joten tarkemmat ovat ylempänä.
  const T = [
    [/kipu|kipe|sattu|särk|vamma|vihlo/, () => ['Lopeta lyöminen, jos johonkin sattuu, ja käy lääkärissä tai fysioterapeutilla ennen kuin jatkat. En voi arvioida kipua. Puttia voi yleensä harjoitella kevyemmin, mutta kysy siitäkin ammattilaiselta.']],
    [/game ?book/, () => ['Golf GameBookiin ei ole vielä yhteyttä, joten sen kierrokset eivät siirry tänne itsestään. Helpoin tapa on Aloita kierros: paina nappia pallon luona, ja lyönnit, väylät ja greenit täyttyvät puolestasi.', B.kierros, B.kasin]],
    [/poista.*kierro|kierro.*poista/, () => ['Avaa Kierrokset, napauta kierrosta listasta ja paina alhaalta Poista kierros.', B.kierrokset]],
    [/(muuta|korja|väärin|unohd).*(lyön|kierro|reikä|reiä|putt)|(lyön|reikä).*(väärin|unohd)/, () => ['Kierroksen aikana Kumoa poistaa viimeisen lyönnin. Aiemman reiän korjaat nuolista reiän numeron vieressä: vaihda lyöntien, puttien tai rangaistusten määrä.', B.kierros]],
    [/kierro.*(käsin|jälkeen|vanha)|vanha.*kierro|(lisä|syötä|kirja).*kierro/, () => ['Avaa Kierrokset ja paina Lisää käsin. Tarvitset tuloskortista lyönnit, putit, väylät ja greenit. Jos olet kentällä, Aloita kierros täyttää ne puolestasi.', B.kasin, B.kierros]],
    [/gps|sijain|(aloi|seura|käynnis).*kierro|kierro.*(aloi|seura)|lyönti.*(lask|tunnis)/, () => ['Paina Aloita kierros, niin sovellus tunnistaa kentän ja reiän. Paina isoa nappia joka kerta pallon luona ennen lyöntiä. Greenillä valitset vain puttien määrän. Voit kokeilla sitä kotonakin esimerkkikentällä.', B.kierros]],
    [/course rating|slope|\bcr\b/, () => ['Course rating ja slope kertovat, kuinka vaikea kenttä on. Ne lukevat tuloskortissa oman tiisi kohdalla. Sovellus tarvitsee ne, jotta kierros vaikuttaa tasoitukseen.', B.kierrokset]],
    [/peruu|lopeta.*(tilau|kokeil)|irtisano/, () => ['Avaa oikean yläkulman OP-nappi. Kokeilun voi perua siellä kohdasta Peruuta. Tämä on demo, joten mitään ei veloiteta.', B.profiili]],
    [/hinta|maksaa|maksu|tilau|kokeilu|\bpro\b/, () => ['Pro maksaa 9,90 € kuukaudessa tai 69 € vuodessa, ja ensimmäiset 14 päivää ovat ilmaisia. Ilmaisversiossa saat kolme swingianalyysia kuussa. Demo ei veloita mitään.', B.hinta]],
    [/yksity|tietosuo|video.*(lähe|tallen|menee)|lähte.*video|kuka näkee/, () => ['Swingivideo analysoidaan puhelimessasi, eikä sitä lähetetä minnekään. Myös kierrokset ja sijainti pysyvät puhelimessa. Jos käytät mikrofonia, puhelimen oma puheentunnistus voi lähettää äänen Applelle tai Googlelle.']],
    [/vasen|kätis/, () => ['Vaihda kätisyys profiilista: oikean yläkulman OP-nappi ja sitten Kätisyys. Se vaikuttaa mittaukseen ja harjoitusvideoihin.', B.profiili]],
    [/(muuta|vaihda|aseta|missä|mistä).*tavoit|tavoit.*(muuta|vaihda|aseta|missä)/, x => [`Tavoitteesi on nyt ${nf(x.target, 1)}. Muuta sitä profiilista liukusäätimellä. Treeniohjelma ja vertailu päivittyvät heti.`, B.profiili]],
    [/nolla|alkuun|tyhjennä/, () => ['Avaa profiili ja paina Palauta demo alkuun. Se poistaa omat kierroksesi ja swingisi.', B.profiili]],
    [/(kuvaa|kuvaan|kuvata|kamera|analyso).*|video.*swing|swing.*video/, () => ['Avaa Swingi ja paina Kuvaa swingi. Laita puhelin eteesi noin kolmen metrin päähän vyötärön korkeudelle ja pystyyn. Koko kehon pitää näkyä, myös kädet ylhäällä.', B.swingi]],
    [/esimerkkivideo|ohjevideo|miten.*harjoitu|harjoitu.*(video|teh)|missä.*harjoitu/, x => ['Jokaisessa harjoituksessa on esimerkkivideo. Avaa Treeni, valitse treenikerta ja paina videon toistonappia.', B.treeni, ...(x.area ? [drill(DRILL[x.area])] : [])]],
    [/slais|slice|leikk/, () => ['Slaissi syntyy, kun lapa on osumassa auki suhteessa mailan liikerataan. Tarkista ensin ote: aloitusasennossa näet etummaisesta kädestä kaksi rystystä. Lyö sitten puolikkaita lyöntejä niin, että lapa sulkeutuu osuman jälkeen. Korjaa vain yksi asia kerrallaan.', drill('arm1'), B.swingi]],
    [/hook|huuk|hukk/, () => ['Hukissa lapa on osumassa kiinni suhteessa liikerataan. Kokeile vähän heikompaa otetta, eli kierrä etummaista kättä aavistus kohti maalia. Pidä rintakehä liikkeessä osuman läpi, jotta kädet eivät käännä lapaa yksin.', drill('rise1')]],
    [/shank|sokett|sokk/, () => ['Shankissa pallo osuu mailan kantaan. Usein paino siirtyy varpaille ja kädet kauemmas kehosta. Laita pallon ulkopuolelle tyhjä pallokotelo ja lyö osumatta siihen.', drill('hip1')]],
    [/topp|topat|ohue|ohut/, () => ['Topissa maila osuu pallon yläosaan. Yleisin syy on, että yläkroppa nousee ennen osumaa. Pidä pään korkeus samana ja lyö ensin puolikkaita.', drill('rise1')]],
    [/duff|paksu|maahan ennen|turve/, () => ['Kun maila osuu maahan ennen palloa, kaaren pohja on liian takana. Siirrä paino etujalalle ennen osumaa. Harjoittele viivan kanssa: osuman pitää tulla viivan jälkeen.', drill('app1')]],
    [/bunk|hiekka/, () => ['Greenibunkkerissa avaa lapa ensin ja ota ote vasta sitten. Lyö hiekkaan noin viisi senttiä ennen palloa ja vie swingi loppuun asti. Yleisin virhe on hidastaa ennen osumaa.', drill('short3')]],
    [/jännit|paine|hermo|keskitty/, () => ['Tee joka lyönnille sama lyhyt rutiini: valitse maali, yksi harjoitusswingi, yksi hengitys ja lyönti. Kun rutiini on sama, huono lyönti ei vaikuta seuraavaan yhtä helposti.', drill('tee2')]],
    [/lämmit|ennen kierrosta/, () => ['Lämmittele 15 minuuttia: ensin kierrot ilman mailaa, sitten kymmenen puolikasta wedgellä ja viisi lyöntiä raudalla 7. Lopuksi pitkiä putteja, jotta greenin nopeus tulee tutuksi.', drill('putt2')]],
    [/talvi|sisäll|kotona|lumi/, x => ['Talvella kehittyvät parhaiten putti, chippi ja swingin asennot. Valitse Treenissä paikaksi Koti, niin ohjelma vaihtuu kotona tehtäviin.', B.treeni, drill('putt1')]],
    [/rytm|tempo|kiire|liian nope/, x => [`Hyvä nyrkkisääntö on kolme yhteen: takaswingi kestää kolme kertaa niin kauan kuin alaswingi.${x.tempo ? ` Viimeisimmässä swingissäsi suhde oli ${nf(x.tempo, 1)}:1.` : ''}`, drill('tempo1')]],
    [/pituu|pidem|kauemm|draiv|driver|nopeut/, () => ['Pituus tulee ensin osumasta lavan keskelle ja vasta sitten nopeudesta. Lyö rangella viisi palloa 80 prosentin teholla ja katso, mihin kohtaan lapaa ne osuvat. Lisää kiertoa hartioihin ennen kuin lisäät voimaa.', drill('shoulder1'), drill('tee1', 'Väylä rangella')]],
    [/maila.*valin|valin.*maila|mikä maila|millä mailalla/, () => ['Valitse maila keskipituuden mukaan, älä parhaan osuman. Lyö viisi palloa kolmella raudalla ja kirjaa keskiarvo. Useimmat jäävät lyhyiksi, joten epäselvissä tilanteissa ota yksi maila lisää.', drill('app3')]],
    [/viime.*(kierro|peli)|miten.*(pela|men)|kierrokse?ni/, x => x.last ? [`${x.last.course}, ${x.last.score} lyöntiä: ${x.last.putts} puttia ja ${x.last.gir}/${x.last.holes || 18} greeniä. Eniten lyöntejä vei ${NAME[x.lastArea]}. ${x.sum.title}.`, B.kierrokset, focus(x.lastArea)] : [x.sum.body, B.kierros]],
    [/putt|putat|viheriö/, x => [`${x.loss ? why('putt', x) + ' ' : ''}Kolmen putin reiät johtuvat yleensä ensimmäisen putin pituudesta, eivät suunnasta. Aloita siis pituudesta ja tee vasta sitten lyhyitä putteja.`, drill('putt2'), focus('putt')]],
    [/chip|chipp|pitch|lähipel|pelast|wedge/, x => [`${x.loss ? why('short', x) + ' ' : ''}Valitse yksi luottolyönti: paino etujalalla, kädet pallon edellä ja sama maila joka kerta. Muuta vain swingin pituutta.`, drill('short2'), focus('short')]],
    [/lähesty|rauta|raudat|raudoi|gree|griin/, x => [`${x.loss ? why('approach', x) + ' ' : ''}Tähtää greenin keskelle ja ota epäselvässä paikassa maila lisää. Suurin osa ohi menneistä jää lyhyiksi.`, drill('app2'), focus('approach')]],
    [/avau|väyl|tiiltä|rangaist|out|ulos|metsä|vesi/, x => [`${x.loss ? why('tee', x) + ' ' : ''}Jos avaus karkaa usein, vaihda hetkeksi lyhyempään mailaan. Yksi säästetty rangaistuslyönti on arvokkaampi kuin 20 metriä lisää pituutta.`, drill('tee1'), focus('tee')]],
    [/swing|lyönti|hartia|lantio|käsi|\bpää/, x => [x.swing ? `Viimeisin swingisi sai ${x.swing.score} pistettä. ${x.swing.t ? `Korjaa ensin tämä: ${x.swing.t.toLowerCase()}. ${x.swing.fix}` : 'Siinä ei ollut selvää korjattavaa.'}` : 'Kuvaa ensin yksi swingi, niin kerron, mitä korjata.', B.swingi, ...(x.swing?.drill ? [drill(x.swing.drill)] : [])]],
    [/tasoit|handicap|hcp|paremma|kehitty|kehittää|keskity|mitä.*(tree|harjoi|teen|pitä)|neuvo|ohje|apua/, x => [`${x.sum.title}. ${x.sum.body}${x.h != null && x.h > x.target ? ` Tasoituksesi on ${nf(x.h, 1)}, ja tavoitteeseen on ${nf(x.h - x.target, 1)}.` : ''}`, B.treeni, ...(x.area ? [drill(DRILL[x.area])] : [])]],
    [/tree|harjoit|ohjelma/, x => [`${x.next ? `Seuraavaksi vuorossa: ${x.next}. ` : ''}Ohjelma painottuu siihen, missä menee eniten lyöntejä. Voit muuttaa treenien määrää ja paikkaa Treeni-näkymän alareunasta.`, B.treeni]],
    [/kiito|kiitti|hyvä juttu|selvä/, () => ['Ole hyvä. Kysy lisää, kun jokin mietityttää.']],
    [/^(moi|hei|terve|moro|moikka)/, x => [`Moi! ${x.sum.title}. Kerro, mitä haluat kehittää, tai kysy, mistä jokin löytyy.`, B.treeni]]
  ];
  function answer(q, x) {
    const s = q.toLowerCase().trim(), hit = T.find(([re]) => re.test(s));
    if (!hit) return { t: 'En osaa vastata tähän vielä. Osaan auttaa puteissa, lähipelissä, lähestymisissä, avauksissa, swingissä ja sovelluksen käytössä. Kokeile kysyä lyhyemmin, esimerkiksi ”miten pääsen eroon slaissista”.', b: [], miss: true };
    const [t, ...b] = hit[1](x); return { t, b };
  }

  // Tekoälylle annettava ohje. Nappien avaimet muutetaan takaisin napeiksi.
  function prompt(x, drills) {
    return `Olet Your Golf Coach -golfsovelluksen valmentaja. Vastaa suomeksi, puhekielisen selkeästi, enintään 70 sanaa, ilman markdownia, luetteloita ja ajatusviivoja. Anna yksi konkreettinen asia kerrallaan. Käytä pelaajan lukuja, älä keksi niitä. Jos pelaaja kertoo kivusta, ohjaa lääkärille äläkä arvioi vammaa. Kysy enintään yksi tarkentava kysymys.
PELAAJA: ${JSON.stringify({ tasoitus: x.h, tavoite: x.target, valmentajan_yhteenveto: x.sum.title + '. ' + x.sum.body, lyontihavikki: x.loss?.list.map(l => [l.name, +l.v.toFixed(1)]), viimeisin_kierros: x.last, swingi: x.swing, golf_dna: x.dna?.traits.map(t => t.title + ': ' + t.text), pelaajan_kertomaa: x.mem, seuraava_treeni: x.next, tilaus: x.plan })}
SOVELLUS: Koti: tasoitus ja valmentajan ohje. Treeni: neljän viikon ohjelma, jokaisessa harjoituksessa esimerkkivideo. Swingi: kuvaus edestä 3 metrin päästä. Kierrokset: Aloita kierros (GPS tunnistaa kentän, paina nappia pallon luona ennen lyöntiä, greenillä valitse puttien määrä) tai Lisää käsin. Kehitys: tasoituksen käyrä. OP-nappi oikealla ylhäällä: tavoite, kätisyys, tilaus, palautus alkuun. Pro 9,90 €/kk tai 69 €/v, 14 päivää ilmaiseksi, demo ei veloita. Golf GameBook -yhteyttä ei ole.
HARJOITUKSET: ${drills.map(d => d.id + '=' + d.n).join(', ')}
Lopuksi voit lisätä omalle rivilleen enintään kaksi nappia muodossa NAPIT: avain, avain. Avaimet: treeni, swingi, kierrokset, kehitys, kierros, kasin, profiili, hinta, harjoitus:<id>, painota:<short|approach|putt|tee>.`;
  }
  function parse(text, drills) {
    const m = text.match(/^\s*NAPIT:(.*)$/m), b = [];
    for (const k of (m ? m[1].split(',') : [])) { const [a, id] = k.trim().replace(/\.$/, '').split(':'); if (B[a]) b.push(B[a]); else if (a === 'harjoitus' && drills.some(d => d.id === id)) b.push(drill(id)); else if (a === 'painota' && NAME[id]) b.push(focus(id)); }
    return { t: text.replace(/^\s*NAPIT:.*$/m, '').trim(), b: b.slice(0, 2) };
  }
  const api = { summary, answer, prompt, parse, INTO, NAME };
  if (typeof module !== 'undefined') module.exports = api; else root.Coach = api;
})(typeof window !== 'undefined' ? window : globalThis);
