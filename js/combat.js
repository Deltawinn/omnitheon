// Le combat : la table, les gestes et la mise en scène. Les règles viennent de moteur.js.
import * as M from './moteur.js'; import { D, LIENS } from './donnees.js';
import { h, ic, nb, pl, dort as dormir, grande, mini, dos, cj, med, fvr, ver, role, ROY, RAR, rayons, ech, eclat } from './outils.js';
import { carteEnMain } from './manier.js'; import * as FX from './fx.js'; import { son, ambiance, muet, couper } from './son.js';
const ANN = Symbol('annuler'), lienDe = Object.fromEntries(LIENS.map(l => [l.id, l]));
const POUR = { c: 'Royaume céleste', t: 'Royaume terrestre', a: 'Royaume abyssal' };

export function lancerCombat({ racine, H, sat, sab, etat, moi, adv, flou, rapide, sauver, compter, fini, quitter, regles, aider, guide, temps = 0, depart, bas0, eclats }) {
  let S = etat, occupe = true, mort = false, mode = null, V = M.vue(S); const vit = rapide ? .5 : 1, dort = ms => dormir(ms * vit), nom = [moi.nom, adv.nom];
  // ------------------------------------------------------------ la disposition, sur la hauteur du téléphone
  // Les guerriers au centre, en grand ; les soutiens derrière eux, un peu plus petits ; ma main en éventail, celle de l'adversaire à demi hors de l'écran.
  const top = sat ? sat + 2 : 8, WM = 84, HM = WM * 1.4, YM = H - HM - Math.max(6, sab * .55), YJ = YM - 43, T0 = top + 43, lib = YJ - 5 - T0, W = Math.max(66, Math.min(100, (lib - 52) / 4.844)), HC = W * 1.4, reste0 = Math.max(0, lib - 52 - 4.844 * W), BANDE = 42 + Math.min(10, reste0 * .3), bot = Math.max(10, sab + 6);
  const LG = { '1back': W * .74, '1front': W * .92, '0front': W, '0back': W * .8 }, X = c => 195 + (c - 1) * (W + 8), y0 = T0 + reste0 * .3 + 1, G = 5;
  const YAS = y0 + LG['1back'] * .7, YAF = YAS + LG['1back'] * .7 + G + LG['1front'] * .7, YC = YAF + LG['1front'] * .7 + BANDE / 2, YMF = YC + BANDE / 2 + HC / 2, YMS = YMF + HC / 2 + G + LG['0back'] * .7, DEMI = HC / 2, PL = 36, AH = { x: 116, y: top + 8 };
  const place = (k, l, c) => ({ x: X(c), y: k ? (l === 'front' ? YAF : YAS) : l === 'front' ? YMF : YMS, w: LG[k + l], h: LG[k + l] * 1.4 });
  const P = { dk: [{ x: 370, y: YMS - 6 }, { x: 20, y: YAS - 6 }], df: [{ x: 20, y: YMS - 6 }, { x: 370, y: YAS - 6 }], gd: [{ x: 21, y: YMF + 4 }, { x: 369, y: YAF - 4 }], lp: [{ x: 130, y: YJ + 20 }, { x: 330, y: top + 20 }], fv: [{ x: 360, y: YJ + 16 }, { x: 250, y: top + 22 }], tc: { x: 20, y: YAF + 8 } };
  racine.innerHTML = '';
  const R = h(`<div id="combat"><div class="table" style="top:${YC - 480}px"><img alt="" draggable="false"><i style="background-image:none"></i></div>
    <button class="a evt" data-main1 aria-label="Main adverse" style="left:${AH.x - 100}px;top:${top - 34}px"></button>
    <div class="a ong adv" style="top:${top}px"><span class="n">${ech(nom[1])}</span>${eclats ? `<span class="ecl" aria-label="Éclats">${eclat(15, 0).repeat(3)}</span>` : ''}<b class="lp" data-lp="1"></b></div>
    <button class="a rd mnu" data-menu aria-label="Menu du combat" style="left:8px;top:${YJ + 1}px">${ic('reglages', 19)}</button><div class="a ong moi" style="top:${YJ + 1}px"><span class="n">${ech(nom[0])}</span><b class="lp" data-lp="0"></b></div>
    <div class="a fer" style="top:${YJ - 8}px"><span data-res></span><span class="fvr" data-fv aria-label="Ferveur" style="width:48px;height:48px;font-size:29px;line-height:48px"></span></div>
    ${temps ? `<div class="a meche" style="top:${YC - 1}px"><i></i></div><b class="a chh" style="top:${top + 48}px"></b>` : ''}<span class="a tr" style="top:${YC - 14}px"><span></span>${temps ? '<b class="ch"></b>' : ''}</span><button class="a bt fin" style="top:${YC - 19}px">Fin du tour</button>
    ${[0, 1].map(k => `<button class="pile a" data-dk="${k}" style="left:${P.dk[k].x - 18}px;top:${P.dk[k].y - 25}px" aria-label="Pioche"><i></i><b></b></button><button class="pile a" data-df="${k}" style="left:${P.df[k].x - 18}px;top:${P.df[k].y - 25}px" aria-label="Défausse"><i></i><b></b></button><button class="a gdn" data-gd="${k}" style="left:${P.gd[k].x - 18}px;top:${P.gd[k].y - 18}px" aria-label="Gardien"></button>`).join('')}
    <button class="a terr" style="left:${P.tc.x - 18}px;top:${P.tc.y - 25}px" aria-label="Territoire"></button><div class="cases"></div><div class="jets"></div><div class="maincartes"></div><div class="consigne" style="top:${YJ - 42}px"></div></div>`);
  racine.append(R); const q = s => R.querySelector(s), qa = s => [...R.querySelectorAll(s)], jets = new Map(), mains = new Map(), cases = {};
  for (const k of [1, 0]) for (const l of ['back', 'front']) for (let c = 0; c < 3; c++) { const p = place(k, l, c), e = h(`<div class="cs ${l}" data-c="${k}${l}${c}" style="left:${p.x - p.w / 2}px;top:${p.y - p.h / 2}px;width:${p.w}px;height:${p.h}px"></div>`); cases[k + l + c] = e; q('.cases').append(e); }
  const local = e => { const r = R.getBoundingClientRect(), z = r.width / 390; return { x: (e.clientX - r.left) / z, y: (e.clientY - r.top) / z }; };

  // ------------------------------------------------------------ peindre une image de la table
  const pv = (e, x) => { const p = e.querySelector('.pv'); if (!p) return; const v = Math.max(0, Math.min(1, x.pv / x.max)); p.textContent = nb(x.pv); const j = e.querySelector('.jv'); if (j) { j.style.setProperty('--v', x.pv <= 0 ? 0 : Math.max(.07, v)); j.style.setProperty('--c', v > .5 ? '#54c47e' : v > .25 ? '#f2a93b' : '#e8485d'); } };
  // ce que ses soutiens, le royaume et les effets ajoutent à l'attaque d'un guerrier
  const bonus = (k, c) => { const x = S.j[k].front[c]; if (!x) return 0; const d = []; try { M.degats(S, k, c, 0, S.j[1 - k].front[c], undefined, d); } catch { return 0; } return d.reduce((a, [, n]) => a + n, 0); };
  function jeton(x, k, l, c) {
    let e = jets.get(x.u); const p = place(k, l, c); if (!e) { e = cj(x.n, x.e, p.w); e.classList.add('jet'); e.dataset.u = x.u; e.append(h('<span class="bon"></span>'), h('<span class="pat"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M5.500 2h13v2.600h-1.300c0 3.300-2.200 5.300-3.700 7.400 1.500 2.100 3.700 4.100 3.700 7.400h1.300V22h-13v-2.600h1.300c0-3.300 2.200-5.300 3.700-7.400-1.500-2.100-3.700-4.100-3.700-7.400H5.500z"/></svg></span>')); jets.set(x.u, e); q('.jets').append(e); }
    e.style.setProperty('--u', p.w / 100 + 'px'); e.style.left = p.x - p.w / 2 + 'px'; e.style.top = p.y - p.h / 2 + 'px'; e.style.zIndex = l === 'front' ? 3 : 2; e._p = p; e._k = k; e._l = l; e._c = c; pv(e, x);
    e.classList.toggle('sou', l === 'back'); e.classList.toggle('patiente', !x.pret && l === 'front' && !k); for (const s of ['stun', 'dort', 'statue', 'maud', 'garde']) e.classList.toggle(s, !!x[s]);
    const n = x.eq.map(a => a.n + a.e).join(); if (e._eq !== n) { e._eq = n; e.querySelectorAll('.lame').forEach(z => z.remove()); x.eq.slice(0, 3).forEach((a, i) => e.append(h(`<i class="lame" style="--i:${i}"></i>`))); } return e;
  }
  const bonifier = () => { for (const [u, e] of jets) { const b = e.querySelector('.bon'), n = e._l === 'front' && M.ou(S, +u) ? bonus(e._k, e._c) : 0; b.className = `bon ${n > 0 ? 'la' : n < 0 ? 'la m' : ''}`; b.textContent = n > 0 ? `▲ ${n}` : n < 0 ? `▼ ${-n}` : ''; } };
  function peindre(v) {
    V = v; const vus = new Set(); for (const k of [0, 1]) for (const l of M.L2) for (let c = 0; c < 3; c++) { const x = v.j[k][l][c], C = cases[k + l + c]; if (x) { vus.add(x.u); jeton(x, k, l, c); } C.classList.toggle('plein', !!x); C.classList.toggle('clos', !x && l === 'back' && !v.j[k].front[c]); }
    for (const [u, e] of jets) if (!vus.has(u)) { e.remove(); jets.delete(u); }
    const m = v.j[0].main, la = new Set(m.map(c => c.u)); for (const [u, e] of mains) if (!la.has(u)) { e.remove(); mains.delete(u); } m.forEach(c => { if (!mains.has(c.u)) carteMain(c); }); ranger();
    for (const k of [0, 1]) { const j = v.j[k]; q(`[data-lp="${k}"]`).textContent = nb(j.lp); q(`[data-lp="${k}"]`).classList.toggle('peril', j.lp <= j.lpmax * .3); pile(k, j); garde(k, j); }
    q('[data-fv]').textContent = v.j[0].ferv + v.j[0].res; q('[data-res]').innerHTML = v.j[0].res ? `dont <b>${v.j[0].res}</b> en réserve` : ''; q('.tr span').textContent = S.lim ? `Tour ${Math.max(1, Math.ceil(v.tour / 2))} sur ${S.lim / 2}` : `Tour ${v.tour}`; if (eclats) briser(v.j[1]); mainAdv(v.j[1]); sol(v.terr, v.tc);
  }
  function pile(k, j) { const d = q(`[data-dk="${k}"]`), f = q(`[data-df="${k}"]`), c = j.def.at(-1); d.lastChild.textContent = j.deck; if (d._n !== !!j.deck) { d._n = !!j.deck; d.firstChild.innerHTML = j.deck ? dos(PL, 'box-shadow:0 1px 0 #d9c9a4,0 2px 0 #b79f6c,0 3px 0 #d9c9a4,0 5px 9px rgba(20,12,4,.45)') : '<span class="creux"></span>'; } f.lastChild.textContent = j.def.length || ''; const n = c ? c.n + c.e : ''; if (f._n !== n) { f._n = n; f.firstChild.innerHTML = c ? mini(c.n, c.e, PL) : '<span class="creux"></span>'; } }
  function garde(k, j) { const g = q(`[data-gd="${k}"]`); if (!g.firstChild) g.append(h(med(j.gn, 36, '', 'var(--dore)', j.ge)), h('<span class="us"></span>')); g.lastChild.innerHTML = '<i></i>'.repeat(Math.max(0, j.pouv)); g.classList.toggle('use', !j.pouv); }
  function mainAdv(j) { const z = q('[data-main1]'), n = j.main.length, vu = M.voit(S, 0), cle = n + (vu ? j.main.map(c => c.n).join() : ''); if (z._n === cle) return; z._n = cle; z.innerHTML = ''; const pas = Math.min(24, 150 / Math.max(1, n)); for (let i = 0; i < n; i++) { const t = i - (n - 1) / 2, e = h(vu ? mini(j.main[i].n, j.main[i].e, 46) : dos(46, 'box-shadow:0 2px 6px rgba(20,14,6,.5)')); e.style.cssText += `;position:absolute;left:${100 + t * pas - 23}px;top:${8 - Math.abs(t) * Math.abs(t) * .7}px;transform:rotate(${Math.max(-16, Math.min(16, -t * 3.4))}deg)`; z.append(e); } }
  let terrVu = null; function sol(r, tc) { const t = q('.terr'), n = r + (tc ? tc.n + tc.e : ''); if (t._n !== n) { t._n = n; t.innerHTML = tc ? mini(tc.n, tc.e, 36) : `<span class="roy" style="background-image:url(art/cadre-${r}.webp)">${ic('montagne', 20)}</span>`; const f = q('.table i'); f.style.backgroundImage = tc ? `url(art/ill/${tc.n}.webp)` : 'none'; f.classList.toggle('la', !!tc); } if (terrVu === r) return; terrVu = r; R.dataset.terr = r; q('.table img').src = `art/table-${r}.webp`; FX.decor(r); ambiance(r); }

  // ------------------------------------------------------------ la main
  let ordre = [];
  function carteMain(c) { const x = S.j[0].main.find(z => z.u === c.u) || c, base = ver(c.n, c.e).cout, e = cj(c.n, c.e, WM, true, M.coutC(S, 0, x), base); e.classList.add('hc'); e.dataset.m = c.u; mains.set(c.u, e); q('.maincartes').append(e); e.style.transition = 'none'; e.style.transform = `translate(${P.dk[0].x - WM / 2}px,${P.dk[0].y - HM / 2}px) scale(${PL / WM})`; e.offsetWidth; e.style.transition = ''; return e; }
  function ranger() {
    ordre = V.j[0].main.map(c => c.u); const n = ordre.length, pas = Math.min(64, (372 - WM) / Math.max(1, n - 1)), m = (n - 1) / 2, on = !occupe && S.actif === 0 && S.fini == null;
    ordre.forEach((u, i) => { const e = mains.get(u); if (!e) return; const t = i - m, c = S.j[0].main.find(z => z.u === u); e.style.zIndex = 20 + i; if (e._tire) return; const w = on && c ? M.empeche(S, 0, c) : null; e.style.transform = `translate(${195 + t * pas - WM / 2}px,${YM + Math.min(24, Math.abs(t) ** 1.7 * 2.6) - (w === '' ? 7 : 0)}px) rotate(${(t * Math.min(3.4, 17 / Math.max(1, n))).toFixed(2)}deg)`; e.classList.toggle('non', !!w); e.classList.toggle('ok', w === ''); if (c) { const f = e.querySelector('.fv'), k = M.coutC(S, 0, c); f.textContent = k; f.classList.toggle('moins', k < ver(c.n, c.e).cout); } });
  }
  const empeche = c => M.empeche(S, 0, c);
  // les endroits où poser une carte
  function endroits(c) { const d = D[c.n], j = S.j[0]; if (d.type === 'Artefact') return { u: M.ciblesArt(S, 0, c).map(x => x.u) }; if (!d.et) return { table: 1 }; const s = M.sacN(S, 0, c), o = []; for (const l of M.L2) if (M.coutPose(S, 0, c, l) <= M.dispo(j)) for (let k = 0; k < 3; k++) if (M.permis(S, 0, l, k) && (!j[l][k] || (s && !j[l][k].statue))) o.push('0' + l + k); return { cs: o }; }

  // ------------------------------------------------------------ éclairer, choisir sur la table
  const eteindre = () => { qa('.vise,.lit,.choisi,.cible').forEach(e => e.classList.remove('vise', 'lit', 'choisi', 'cible')); qa('.nbc').forEach(e => e.remove()); };
  const eclairer = (e, cl) => { for (const u of e.u || []) jets.get(u)?.classList.add(cl || 'lit'); for (const c of e.cs || []) { cases[c].classList.add('cible'); const x = V.j[+c[0]][c.slice(1, -1)][+c.at(-1)]; if (x) jets.get(x.u)?.classList.add('lit'); } if (e.table) q('.jets').parentNode.classList.add('large'); };
  function consigne(t, b = []) { const z = q('.consigne'); z.innerHTML = ''; z.classList.toggle('la', !!t); if (!t) return; z.append(h(`<span>${t}</span>`)); for (const [n, f] of b) { const e = h(`<button>${n}</button>`); e.onclick = () => { son('tap'); f(); }; z.append(e); } }
  // un choix sur la table : rend ce que l'on touche parmi les options
  function surTable(o, t, { cl = 'lit', boutons = [] } = {}) { return new Promise(ok => { eteindre(); eclairer(o, cl); const fin = v => { mode = null; R.classList.remove('large'); eteindre(); consigne(''); ok(v); }; mode = { o, fin }; consigne(t, boutons.map(([n, v]) => [n, () => fin(v)])); }); }

  // ------------------------------------------------------------ les choix demandés par le moteur
  async function demander(B, etat, annulable) {
    const autres = []; if (B.libre) autres.push([B.non || 'Passer', null]); if (annulable) autres.push(['Annuler', ANN]);
    if (B.genre === 'perso') { const ad = B.o.some(u => M.ou(etat, u)?.k === 1); return surTable({ u: B.o }, B.q, { cl: ad ? 'vise' : 'lit', boutons: autres }); }
    if (B.genre === 'case') { const v = await surTable({ cs: B.o.map(c => (B.camp || 0) + c) }, B.q, { boutons: autres }); return typeof v === 'string' ? v.slice(1) : v; }
    if (B.genre === 'colonne') { const cs = B.o.flatMap(c => [`${B.camp}front${c}`, `${B.camp}back${c}`]), v = await surTable({ cs }, B.q, { boutons: autres }); return typeof v === 'string' ? +v.at(-1) : v; }
    if (B.genre === 'repartir') return repartir(B);
    if (B.genre === 'carte') return parmiCartes(B, autres);
    if (B.genre === 'royaume') return feuille(`<div class="t">${B.q}</div><div class="roys">${B.o.map(r => `<button data-v="${r}" style="background-image:url(art/sol-${r}.webp)" class="r${r}"><span>${POUR[r]}</span></button>`).join('')}</div>`);
    const L = B.t.map((t, i) => `<button class="bt ${i ? 'bl' : ''}" data-i="${i}" style="width:100%;font-size:15.5px;${t.length > 28 ? 'white-space:normal;height:auto;min-height:54px;padding:12px 18px;line-height:1.25;' : ''}">${t}</button>`).join(''), im = B.sur && M.ou(etat, B.sur) ? mini(M.ou(etat, B.sur).x.n, M.ou(etat, B.sur).x.e, 84) : B.z ? mini(B.z[0].n, B.z[0].e, 110) : '';
    const v = await feuille(`<div class="f" style="gap:16px;margin-bottom:18px">${im}<div class="t" style="font-size:20px;line-height:1.25">${B.q}</div></div><div class="f" style="flex-direction:column;gap:11px">${L}${annulable ? '<button class="lien" data-i="x">Annuler</button>' : ''}</div>`); return v === 'x' ? ANN : B.o[+v];
  }
  const calque = e => { R.append(e); return e; };
  function feuille(html) { return new Promise(ok => { const e = calque(h(`<div class="a sur"><div class="ombre"></div><div class="feu">${html}</div></div>`)); e.querySelectorAll('[data-v],[data-i]').forEach(b => b.onclick = () => { son('tap'); e.remove(); ok(b.dataset.v ?? b.dataset.i); }); }); }
  // plusieurs cartes à regarder : l'une en grand, les autres en ruban
  function parmiCartes(B, autres = [], lire) {
    return new Promise(ok => {
      const w = Math.min(230, (H - top - bot - 300) / 1.4), e = calque(h(`<div class="a sur"><div class="ombre fort"></div><div class="parmi" style="padding-top:${top + 4}px;padding-bottom:${bot + 6}px"><div class="t">${B.q}</div>${B.reste > 1 ? `<p>${B.reste} cartes à choisir</p>` : ''}<div class="gr"></div><div class="ruban dh"><div>${B.z.map((c, i) => `<button data-i="${i}">${mini(c.n, c.e, 64)}</button>`).join('')}</div></div><div class="rang2 bas">${autres.map(([n], i) => `<button class="bt bl P" data-a="${i}">${n}</button>`).join('')}${lire ? '<button class="bt P" data-ok>Fermer</button>' : '<button class="bt P" data-ok>Choisir</button>'}</div></div></div>`)); let s = 0;
      const voir = i => { s = i; e.querySelector('.gr').innerHTML = grande(B.z[i].n, B.z[i].e, w); e.querySelectorAll('[data-i]').forEach((b, k) => b.classList.toggle('on', k === i)); }; voir(0); e.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { son('tap'); voir(+b.dataset.i); });
      e.querySelector('[data-ok]').onclick = () => { son('tap'); e.remove(); ok(B.z[s].u); }; e.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { son('tap'); e.remove(); ok(autres[+b.dataset.a][1]); });
    });
  }
  function repartir(B) {
    return new Promise(ok => { const r = [], fin = () => { mode = null; eteindre(); consigne(''); ok(r); }, maj = () => { qa('.nbc').forEach(e => e.remove()); for (const u of B.o) { const n = r.filter(x => x === u).length, e = jets.get(u); if (n && e) e.append(h(`<b class="nbc">${n}</b>`)); } consigne(`${B.q}. Reste ${B.n - r.length}`, [...(r.length ? [['Effacer', () => { r.length = 0; maj(); }]] : []), ['Valider', fin]]); };
      eteindre(); eclairer({ u: B.o }, 'vise'); mode = { o: { u: B.o }, garder: 1, fin: u => { if (r.length < B.n && r.filter(x => x === u).length < B.max) { r.push(u); son('coup'); maj(); if (r.length === B.n) setTimeout(() => { if (r.length === B.n) fin(); }, 260); } } }; maj(); });
  }

  // ------------------------------------------------------------ jouer une action jusqu'au bout
  // ------------------------------------------------------------ le chronomètre : il court tant que c'est au joueur d'agir, jamais pendant les animations
  const LIM = temps * 1000; let reste = LIM ? depart || LIM : 0, attend = 0, coupe = null, hier = performance.now(), sec = 99, bas = bas0 ?? S.j[1].lpmax, brise = -1;
  const nettoyer = () => { qa('.sur').forEach(e => e.remove()); mode = null; R.classList.remove('large'); eteindre(); consigne(''); if (g) { if (g.el) { g.el._tire = 0; g.el.classList.remove('tire'); g.el.style.transform = ''; } g = null; ranger(); } };
  const parDefaut = (B, an) => { if (an) return ANN; if (B.libre) return null; if (B.genre !== 'repartir') return B.o[0]; const r = []; for (const u of B.o) for (let i = 0; i < B.max && r.length < B.n; i++) r.push(u); return r; };
  async function demanderC(B, etat, an) { if (!LIM) return demander(B, etat, an); attend++; try { return await Promise.race([demander(B, etat, an), new Promise(ok => { coupe = () => { coupe = null; nettoyer(); ok(parDefaut(B, an)); }; })]); } finally { attend--; coupe = null; } }
  function battre() {
    const t = performance.now(), d = Math.min(400, t - hier); hier = t; if (mort) return clearInterval(pouls); const tour = V.actif === 0 && S.fini == null, court = attend || (S.actif === 0 && !occupe && S.fini == null); if (court && !document.hidden) reste = Math.max(0, reste - d);
    const s = Math.ceil(reste / 1000), c = q('.ch'), vu = tour || attend; c.textContent = vu ? s : ''; c.classList.toggle('vite', vu && s <= 10); const w = q('.chh'); w.textContent = `${s} s`; w.classList.toggle('la', !!(vu && court && q('.sur'))); w.classList.toggle('vite', s <= 10); q('.meche i').style.transform = `scaleX(${vu ? reste / LIM : 0})`; q('.meche').classList.toggle('vite', vu && s <= 10); if (court && s < sec && s <= 5 && s > 0) son('tic', s === 1); sec = s;
    if (court && !reste) { if (attend) coupe?.(); else { nettoyer(); son('temps'); consigne('Temps écoulé'); faire({ t: 'f' }); } }
  }
  const pouls = LIM && setInterval(battre, 100);
  // à l'Exécution, chaque tiers des points de vie adverses brise un éclat
  function briser(j) { bas = Math.min(bas, j.lp); const n = eclats(bas, j.lpmax, j.lp <= 0); if (n <= brise) return; const z = q('.ecl'), neuf = brise; brise = n; [...z.children].forEach((e, i) => { if (i < n) { const x = h(eclat(15)); e.replaceWith(x); if (neuf >= 0 && i >= neuf) { x.classList.add('neuf'); son('brise'); } } }); }

  async function executer(a) {
    const rep = []; let vu = 0; for (;;) {
      const r = M.jouer(S, a, rep), an = r.besoin && r.besoin.an && !rep.length && S.actif === 0; if (!an) { for (const e of r.log.slice(vu)) { await scene(e); if (mort) return; } vu = r.log.length; }
      if (!r.besoin) { S = r.s; peindre(M.vue(S)); sauver(S, { reste, bas }); return true; } const v = await demanderC(r.besoin, r.s, an); if (mort) return; if (v === ANN) { peindre(M.vue(S)); return false; } rep.push(v);
    }
  }
  async function faire(a) { if (occupe || S.fini != null) return; if (guide && !guide.ok(a)) return maj(); occupe = true; consigne(''); maj(); compter(a, S); const f = await executer(a); if (mort) return; guide?.fait(f); await suite(); }
  async function suite() {
    while (S.fini == null && S.actif === 1 && !mort) { maj(); await dort(420); if (mort) return; const t0 = performance.now(), a = guide ? guide.coup(S) : M.meilleur(S, flou); await dort(Math.max(0, 200 - (performance.now() - t0))); if (mort) return; await executer(a); }
    if (mort) return; occupe = false; if (S.fini != null) { occupe = true; maj(); await dort(900); if (!mort) fini(S.fini === 0, S, false, bas); return; } maj();
  }
  function maj() {
    const on = !occupe && S.actif === 0; for (const [u, e] of jets) e.classList.toggle('pret', on && e._k === 0 && e._l === 'front' && ([0, 1].some(i => M.peutAttaquer(S, 0, e._c, i)) || M.ultPret(S, 0, e._c)));
    const f = q('.fin'); f.disabled = !on; f.textContent = S.actif === 0 ? 'Fin du tour' : 'Tour adverse'; const rien = on && !S.j[0].main.some(c => !empeche(c)) && ![0, 1, 2].some(c => [0, 1].some(i => M.peutAttaquer(S, 0, c, i))); f.classList.toggle('appel', rien); q('[data-gd="0"]').classList.toggle('pret', on && M.pouvoirPret(S, 0)); bonifier(); ranger();
    if (on && !mode) consigne(S.j[0].main.length > M.MAIN.limite ? `Tu garderas ${M.MAIN.limite} cartes à la fin du tour` : aider ? aider(S) : ''); guide?.etat(on, S);
  }

  // ------------------------------------------------------------ la mise en scène, événement par événement
  const posU = u => { const e = jets.get(u); return e ? e._p : { x: 195, y: YC }; };
  const nombre = (p, t, cl = '') => { const e = h(`<div class="nbre ${cl}" style="left:${p.x}px;top:${p.y - 8}px">${t}</div>`); R.append(e); setTimeout(() => e.remove(), 1100); };
  const dire = (p, t, ms = 1150) => { const e = h(`<div class="dit" style="left:${Math.max(80, Math.min(310, p.x))}px;top:${p.y - DEMI * .55}px;animation-duration:${ms * vit}ms">${t}</div>`); R.append(e); setTimeout(() => e.remove(), ms * vit); };
  const trembler = fort => { const n = R.querySelector('.jets'); for (const e of [n, q('.cases')]) e.animate([{ transform: 'none' }, { transform: `translate(${fort ? 7 : 3}px,${fort ? -5 : -2}px)` }, { transform: `translate(${fort ? -6 : -3}px,${fort ? 4 : 2}px)` }, { transform: 'none' }], { duration: fort ? 300 : 170 }); };
  const voler = (e, a, b, s0, s1, d = 330) => { e.style.cssText += ';position:absolute;left:0;top:0;z-index:60;margin:0'; R.append(e); const f = (p, s) => `translate(${p.x}px,${p.y}px) translate(-50%,-50%) scale(${s})`; return e.animate([{ transform: f(a, s0) }, { transform: f({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - 22 }, (s0 + s1) / 2 * 1.05), offset: .5 }, { transform: f(b, s1) }], { duration: d * vit, easing: 'cubic-bezier(.4,.1,.3,1)', fill: 'forwards' }).finished.then(() => e.remove(), () => e.remove()); };
  async function banniere(t, s = '') { const e = h(`<div class="ban" style="top:${YC}px"><div class="t">${t}</div>${s ? `<p>${s}</p>` : ''}</div>`); R.append(e); await dort(900); e.classList.add('part'); setTimeout(() => e.remove(), 260); }
  async function reveler(n, e0, ms = 1000, k = 1) { const w = Math.min(236, (H - 220) / 1.4), e = h(`<div class="a rev"><div class="ombre"></div>${grande(n, e0, w, `position:absolute;left:${195 - w / 2}px;top:${H * .44 - w * .7}px`)}</div>`); R.append(e); e.querySelector('img').animate([{ transform: `translateY(${k ? -160 : 160}px) scale(.3)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260 * vit, easing: 'cubic-bezier(.2,1.1,.3,1)' }); son('dieu'); await dort(ms); e.classList.add('part'); setTimeout(() => e.remove(), 220); await dort(120); }
  async function splash(id, e0, titre, sous) { const e = h(`<div class="a ult"><div class="ombre fort"></div>${rayons(195, H * .4, 520, 26, '255,214,120', .75, H)}<div class="im" style="top:${H * .4 - 130}px"><span class="med" style="display:block;width:260px;height:260px"></span></div><div class="t" style="top:${H * .4 + 150}px">${titre}</div><p style="top:${H * .4 + 192}px">${sous}</p></div>`); e.querySelector('.med').replaceWith(h(med(id, 260, '', 'var(--ichor)', e0))); R.append(e); son('dieu'); son('foudre'); FX.etoiles(195, H * .4, { n: 40, r: 190 }); await dort(1250); e.classList.add('part'); setTimeout(() => e.remove(), 260); }
  async function scene(e) {
    const p = e.u != null ? posU(e.u) : null, el = e.u != null && jets.get(e.u), x = e.u != null && e.v ? [0, 1].flatMap(k => [...e.v.j[k].front, ...e.v.j[k].back]).find(z => z?.u === e.u) : null;
    switch (e.t) {
      case 'limite': await banniere('Fin des six tours', 'Celui qui a le plus de points de vie l’emporte'); await dort(500); return;
      case 'tour': if (LIM) { reste = e.k ? 15000 : LIM; sec = 99; } peindre(e.v); son(e.k ? 'tourAdv' : 'tour'); await banniere(e.k ? `Tour de ${ech(nom[1])}` : 'À toi de jouer'); return;
      case 'pioche': if (e.k) { voler(h(dos(34)), P.dk[1], AH, 1.1, 1.3, 260); son('pioche'); await dort(130); peindre(e.v); } else { son('pioche'); peindre(e.v); await dort(170); } return;
      case 'retour': if (!e.k) { peindre(e.v); const m = mains.get(e.u); if (m) { m.style.transition = 'none'; m.style.transform = `translate(${195 - WM / 2}px,${YC - HM / 2}px) scale(1.2)`; m.offsetWidth; m.style.transition = ''; ranger(); } son('revele', 1); await dort(420); } else { await voler(h(dos(44)), { x: 195, y: YC }, AH, 1, 1, 300); peindre(e.v); } return;
      case 'defausse': { const a = e.k ? AH : { x: 195, y: YM + 30 }; voler(h(mini(e.n, e.e, W)), a, P.df[e.k], .8, PL / W, 340); son('pioche'); peindre(e.v); await dort(e.k ? 380 : 220); return; }
      case 'pose': { if (e.k && !e.foudre && !el) await reveler(x?.n ?? e.v.j[e.k][e.l][e.c].n, x?.e ?? 0, 850); peindre(e.v); const n = jets.get(e.u); if (n) { son('pose'); if (x && ver(x.n, x.e).r >= 4) son('dieu'); n.animate([{ transform: 'translateY(-26px) scale(1.22)', filter: 'brightness(1.5)' }, { transform: 'none', filter: 'none' }], { duration: 260 * vit, easing: 'cubic-bezier(.4,0,.9,.6)' }); const z = n._p; setTimeout(() => { FX.onde(z.x, z.y, { r: 66, d: .4, e: 6 }); FX.eclat(z.x, z.y + HC * .4, { n: 12, v: 120, c: ['#FFE9A8', '#fff'], g: 60, s: 5 }); }, 200 * vit); } if (e.foudre) { FX.foudre(posU(e.u).x, 0, posU(e.u).x, posU(e.u).y); son('foudre'); } await dort(380); return; }
      case 'attaque': { if (!el) return; const d = place(1 - e.k, e.l, e.cc), dx = d.x - p.x, dy = d.y - p.y, l = Math.hypot(dx, dy) || 1, r = Math.min(.62, 96 / l); dire(p, e.nom, 900); son('attaque'); el.style.zIndex = 30; el.animate([{ transform: 'none' }, { transform: `translate(${-dx * .10}px,${-dy * .10}px) scale(1.08)`, offset: .45, easing: 'cubic-bezier(.6,0,1,.6)' }, { transform: `translate(${dx * r}px,${dy * r}px) scale(1.05)`, offset: .72 }, { transform: 'none' }], { duration: 560 * vit }); setTimeout(() => { el.style.zIndex = 3; }, 560 * vit); await dort(390); return; }
      case 'touche': { FX.flash(p.x, p.y, { r: e.fort ? 120 : 80 }); FX.eclat(p.x, p.y, { n: e.fort ? 30 : 18, v: e.fort ? 260 : 180 }); FX.entaille(p.x, p.y, { l: 62 }); son(e.fort ? 'gros' : 'coup'); trembler(e.fort); nombre(p, '−\u202f' + nb(e.n)); peindreSaufMort(e.v); await dort(430); return; }
      case 'perd': { FX.eclat(p.x, p.y, { n: 14, v: 130, c: ['#D9A6FF', '#FF9AA8'] }); son('coup'); nombre(p, '−\u202f' + nb(e.n), 'eff'); peindreSaufMort(e.v); await dort(330); return; }
      case 'soin': if (e.n) nombre(p, '+\u202f' + nb(e.n), 'soin'); FX.monter(p.x, p.y); son('soin'); peindre(e.v); await dort(260); return;
      case 'lp': { const z = P.lp[e.k]; if (e.n < 0) { FX.flash(z.x, z.y, { r: 90, c: '#FF9AA8' }); FX.eclat(z.x, z.y, { n: 26, v: 220, c: ['#FF6A7E', '#FFD36B'] }); son('gros'); trembler(true); nombre({ x: z.x + 6, y: z.y }, '−\u202f' + nb(-e.n), 'gd'); } else { nombre(z, '+\u202f' + nb(e.n), 'soin'); FX.monter(z.x, z.y); son('soin'); } peindre(e.v); await dort(e.n < 0 ? 620 : 300); return; }
      case 'mort': { if (el) { son('brise'); FX.eclat(p.x, p.y, { n: 34, v: 240, c: e.ban ? ['#B79CFF', '#5a3bb0'] : ['#FFD36B', '#fff', '#c98b4a'], g: 260 }); if (e.ban) { FX.aspirer(p.x, p.y, { c: ['#B79CFF', '#5a3bb0', '#fff'] }); son('bannir'); } el.style.zIndex = 40; await el.animate([{ transform: 'none', filter: 'none', opacity: 1 }, { transform: 'scale(1.12)', filter: 'brightness(2.4) saturate(0)', opacity: 1, offset: .3 }, { transform: `scale(.4) rotate(${e.k ? 14 : -14}deg)`, filter: 'brightness(.4)', opacity: 0 }], { duration: 420 * vit, fill: 'forwards' }).finished; } peindre(e.v); await dort(90); return; }
      case 'sacrifice': if (el) { son('ferveur'); FX.monter(p.x, p.y, { n: 24, c: ['#FFE9A8', '#fff'], h: 120 }); await el.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-34px) scale(.8)', filter: 'brightness(3)', opacity: 0 }], { duration: 360 * vit, fill: 'forwards' }).finished; } peindre(e.v); return;
      case 'part': if (el) await el.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(.5)', opacity: 0 }], { duration: 300 * vit, fill: 'forwards' }).finished; peindre(e.v); return;
      case 'bouge': son('prendre'); peindre(e.v); await dort(330); return;
      case 'effet': if (el) { dire(p, e.nom); FX.onde(p.x, p.y, { r: 62, d: .5, e: 5 }); son('buff'); peindreSaufMort(e.v); await dort(520); } return;
      case 'ferveur': { const z = P.fv[e.k]; nombre({ x: z.x, y: z.y }, (e.n > 0 ? '+\u202f' : '−\u202f') + Math.abs(e.n), 'fer'); son('ferveur'); peindre(e.v); await dort(170); return; }
      case 'ultime': await splash(e.n, e.e, e.nom, D[e.n].nom); peindre(e.v); return;
      case 'gardien': await splash(e.n, V.j[e.k].ge, e.nom, `Gardien de ${ech(nom[e.k])}`); peindre(e.v); return;
      case 'rituel': await reveler(e.n, 0, e.k ? 1300 : 650, e.k); peindre(e.v); FX.onde(195, YC, { r: 200, d: .7 }); return;
      case 'terr': { const c = e.v.tc; await reveler(c.n, c.e, e.k ? 1200 : 600, e.k); peindre(e.v); return; }
      case 'royaume': son('territoire'); peindre(e.v); await banniere(POUR[e.r]); return;
      case 'equipe': if (x) { const a = x.eq.find(z => z.u === e.qu), E = a?.e || 0; const mien = jets.get(e.u)?._k === 0; if (V.j[1].main.some(c => c.u === e.qu) || (!mien && !V.j[0].main.some(c => c.u === e.qu))) await reveler(e.q, E, 850); await voler(h(mini(e.q, E, W)), { x: 195, y: YC }, p, 1, .55, 280); son('gemme', 2); FX.eclat(p.x, p.y, { n: 16, c: ['#fff', '#BFD4E8'] }); peindre(e.v); await dort(220); } return;
      case 'lien': await constellation(e.id, e.k); peindre(e.v); return;
      case 'immo': son('pierre'); dire(p, e.faible ? 'Affaibli' : 'Immobilisé'); FX.onde(p.x, p.y, { c: '#BFD4E8', r: 60 }); peindre(e.v); await dort(420); return;
      case 'statue': son('pierre'); FX.eclat(p.x, p.y, { c: ['#cfcfcf', '#8c8c8c'] }); dire(p, 'Statue'); peindre(e.v); await dort(520); return;
      case 'maudit': son('bannir'); FX.aspirer(p.x, p.y); dire(p, 'Maudit'); peindre(e.v); await dort(520); return;
      case 'tient': case 'echec': case 'piege': if (p) { dire(p, e.nom); FX.onde(p.x, p.y, { r: 70 }); son(e.t === 'tient' ? 'gemme' : 'non', 3); } peindre(e.v); await dort(560); return;
      case 'renvoi': dire(p, 'Renvoyé'); son('foudre'); FX.onde(p.x, p.y, { r: 90, c: '#fff' }); await dort(420); return;
      case 'illusion': dire(p, 'Illusion'); FX.trait(p.x, p.y, posU(e.vers).x, posU(e.vers).y); son('buff'); await dort(480); return;
      case 'pantin': FX.trait(p.x, p.y, posU(e.vers).x, posU(e.vers).y, { n: 3 }); son('attaque'); await dort(420); return;
      case 'pare': case 'garde': { const z = e.u != null ? p : P.gd[e.k]; dire(z, e.t === 'pare' ? 'Aucun dégât' : 'Protégé'); FX.onde(z.x, z.y, { r: 80, c: '#BFE0FF' }); son('buff'); peindre(e.v); await dort(420); return; }
      case 'force': dire(p, e.n ? `+\u202f${nb(e.n)} dégâts` : 'Deux attaques'); FX.onde(p.x, p.y, { r: 80 }); FX.monter(p.x, p.y); son('buff'); peindre(e.v); await dort(480); return;
      case 'annule': dire({ x: 195, y: YC }, 'Annulé'); son('non'); peindre(e.v); await dort(600); return;
      case 'elan': for (const z of [0, 1, 2]) if (e.v.j[e.k].front[z]) FX.monter(X(z), place(e.k, 'front', z).y); son('buff'); peindre(e.v); await dort(420); return;
      case 'gel': case 'sommeil': dire({ x: 195, y: place(e.k, 'front', 1).y }, e.t === 'gel' ? 'Affaiblis' : 'Endormis'); son('bannir'); peindre(e.v); await dort(560); return;
      case 'baton': FX.foudre(X(e.c), 0, X(e.c), place(e.k, 'front', 1).y, { c: '#FFD36B' }); son('territoire'); peindre(e.v); await dort(560); return;
      case 'banni': await voler(h(mini(e.n, 0, W)), P.df[e.k], { x: 195, y: YC }, PL / W, 1, 300); FX.aspirer(195, YC); son('bannir'); peindre(e.v); await dort(300); return;
      case 'fin': peindre(e.v); if (guide && !e.g) { const z = P.lp[1]; son('victoire'); FX.eclat(z.x, z.y, { n: 60, v: 380, c: ['#FFE9A8', '#ffffff', '#FFC65A'] }); FX.etoiles(195, YC, { n: 60, r: 230 }); await banniere('Flavia est vaincue'); } return;
    } peindre(e.v);
  }
  // un personnage à 0 PV reste visible jusqu'à son événement « mort »
  function peindreSaufMort(v) { for (const k of [0, 1]) for (const l of M.L2) for (const x of v.j[k][l]) if (x) { const e = jets.get(x.u); if (e) pv(e, x); } }
  async function constellation(id, k) { const l = lienDe[id], neuf = !k && compter({ t: 'lien', id }, S); const e = h(`<div class="a const"><div class="ombre"></div><div class="pan"><div class="f c" style="gap:0">${l.c.slice(0, 5).map((n, i) => `${i ? '<i></i>' : ''}${med(n, 58, '', 'var(--or)')}`).join('')}</div><p class="o b8 s14">${l.fam === 'Rivalité' ? 'Rivalité' : neuf ? 'Constellation découverte' : 'Constellation'}</p><div class="t">${l.nom}</div><p class="s15">${l.ef}</p></div></div>`); R.append(e); son('lien'); FX.etoiles(195, H * .42, { n: 44, r: 170 }); let ok; const att = new Promise(r => ok = r); e.onclick = () => ok(); await Promise.race([att, dort(neuf ? 3000 : 1700)]); e.classList.add('part'); setTimeout(() => e.remove(), 220); }

  // ------------------------------------------------------------ voir une carte en grand
  function etats(x, k) { const o = [], t = M.ou(S, x.u); if (x.statue) o.push('Statue'); if (x.stun) o.push(x.stun > 1 ? 'Immobilisé deux tours' : 'Immobilisé'); if (x.dort) o.push('Endormi'); if (x.repue) o.push('Repue'); if (x.maud) o.push('Maudit'); if (x.ven) o.push('Empoisonné'); if (x.garde || x.brume) o.push('Protégé'); if (t?.l === 'front' && M.fureur(S, k, x)) o.push('Fureur'); return o; }
  const effetTexte = (a, k) => { const o = a.effets.map(z => z.tombe ? `${D[z.n].nom} tombe` : `${D[z.n].nom} garde ${nb(z.pv)} PV`); if (a.lp > 0) o.push(`${ech(nom[1])} perd ${nb(a.lp)} PV`); return a.fin ? 'Victoire' : o.length ? o.slice(0, 3).join(', ') : 'Aucun effet'; };
  function voir(id, e0, { u, m, x, k } = {}) {
    const J = !occupe && S.actif === 0, t = u ? M.ou(S, u) : null, z = t?.x, bs = [], bas = []; let info = '';
    if (z && t.k === 0 && t.l === 'front' && J) {
      ver(z.n, z.e).att.forEach((a, i) => { if (!M.peutAttaquer(S, 0, t.c, i)) { if (z.pret && (!z.fait || z.bis) && !z.stun && !z.statue && !z.dort && !z.repue) { const c = M.coutAtt(S, 0, t.c, i); if (c > M.dispo(S.j[0])) bs.push({ c, n: a[0], d: '', s: `Il te manque ${c - M.dispo(S.j[0])} Ferveur`, non: 1 }); } return; } const C = M.cibles(S, 0, t.c, i), [cc, l] = C[0], A = M.apercu(S, { t: 'x', c: t.c, i, cc, l }), det = A.det.filter(d => d[0] !== D[z.n].nom); bs.push({ c: z.fait && z.bis ? 0 : M.coutAtt(S, 0, t.c, i), n: a[0], d: A.premier ?? M.degats(S, 0, t.c, i, S.j[1].front[t.c] || S.j[1].back[t.c]), s: C.length > 1 ? 'Choisis une cible' : effetTexte(A), ok: A.fin || A.effets.some(q => q.tombe), f: () => attaquer(t.c, i, C), det }); });
      if (ver(z.n, z.e).ult) { const c = !z.fait && z.pret && !z.stun, v = M.ultPret(S, 0, t.c); if (v || (c && !S.once['ul' + z.u] && M.dispo(S.j[0]) < 6)) bs.push({ c: 6, n: ver(z.n, z.e).ult[0], d: '', s: v ? 'Ultime' : `Ultime, il te manque ${6 - M.dispo(S.j[0])} Ferveur`, ult: v, non: !v, f: () => faire({ t: 'u', c: t.c }) }); }
      if (!z.pret) info = 'Vient d’être invoqué : il attaquera à ton prochain tour'; else if (z.fait && !z.bis && !bs.length) info = 'A déjà attaqué ce tour';
    }
    if (z && t.k === 0 && J) { for (const g of M.ultEqPret(S, 0, z)) bs.push({ c: 6, n: ver(g.n, g.e).ult[0], d: '', s: D[g.n].nom, ult: 1, f: () => faire({ t: 'ue', u: z.u, q: g.u }) }); for (const g of M.extras(S, 0)) if (g.u === z.u) bs.push({ c: 0, n: g.nom, d: '', s: 'Une fois par tour', f: () => faire({ t: g.t }) }); if (M.peutBouger(S, 0, t.l, t.c)) { const c = M.coutBouge(S, 0, z); bas.push([`Déplacer${c ? ` ${fvr(c, 24)}` : ''}`, () => deplacer(t)]); } }
    if (m && J) { const w = empeche(m); if (w) info = w; else bas.push([D[id].type === 'Rituel' ? 'Jouer' : D[id].type === 'Artefact' ? 'Équiper' : 'Poser', () => poser(m), 1]); }
    if (z) { const s = etats(z, t.k); if (t.l === 'back') s.unshift('En soutien'); if (s.length) info = [info, s.join(' · ')].filter(Boolean).join('<br>'); }
    const L = bs.map(b => b.det).find(d => d?.length); if (L && !info) { const g = {}; for (const [n, v] of L) g[n] = (g[n] || 0) + v; info = Object.entries(g).slice(0, 4).map(([n, v]) => `${v > 0 ? '+' : '−'}\u202f${nb(Math.abs(v))} ${n}`).join(', '); }
    const eq = z?.eq || [], hb = bs.length * 71 + (info ? 38 : 0) + (eq.length ? 86 : 0) + 74, w = Math.max(170, Math.min(290, (H - top - bot - hb - 24) / 1.4)), libre = H - top - bot - hb - w * 1.4;
    const e = calque(h(`<div class="a sur zoom"><div class="ombre fort"></div><div class="col" style="padding-top:${top + Math.max(6, Math.min(40, libre * .4))}px;padding-bottom:${bot}px"><div data-main></div>${eq.length ? `<div class="f c eqz">${eq.map((a, i) => `<button data-e="${i}">${mini(a.n, a.e, 52)}</button>`).join('')}</div>` : ''}<div class="atts">${bs.map((b, i) => `<button class="att ${b.ok || b.ult ? 'ok' : ''}" data-b="${i}" ${b.non ? 'disabled' : ''}>${fvr(b.c, 38)}<span class="w1"><b>${b.n}</b><small class="${b.ok ? 've' : ''}">${b.s}</small></span>${b.d !== '' ? `<em>${nb(b.d)}</em>` : ''}</button>`).join('')}</div>${info ? `<p class="inf">${info}</p>` : ''}<div class="f c" style="gap:14px;margin-top:4px">${bas.map((b, i) => `<button class="bt ${b[2] ? '' : 'bl'} S" style="height:48px;border-radius:24px;padding:0 24px;font-size:15.5px" data-z="${i}">${b[0]}</button>`).join('')}<button class="rd" data-x aria-label="Fermer" style="width:48px;height:48px;background:#fff">${ic('fermer', 17)}</button></div></div></div>`));
    son('prendre'); const ferme = () => e.remove(); e.querySelector('[data-main]').replaceWith(carteEnMain(id, e0, w, { zoom: 1.8, touche: ferme })); e.querySelector('[data-x]').onclick = () => { son('tap'); ferme(); }; e.querySelector('.ombre').onclick = e.querySelector('.col').onclick = v => { if (v.target === v.currentTarget || v.target.classList.contains('ct')) ferme(); };
    e.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { ferme(); bs[+b.dataset.b].f(); }); e.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { son('tap'); ferme(); bas[+b.dataset.z][1](); }); e.querySelectorAll('[data-e]').forEach(b => b.onclick = () => { ferme(); voir(eq[+b.dataset.e].n, eq[+b.dataset.e].e); });
  }
  async function attaquer(c, i, C) { let [cc, l] = C[0]; if (C.length > 1) { const cs = C.map(([d, m]) => S.j[1][m][d] ? null : `1${m}${d}`).filter(Boolean), u = C.map(([d, m]) => S.j[1][m][d] || (m === 'front' ? S.j[1].back[d] : null)).filter(Boolean).map(x => x.u), v = await surTable({ u, cs }, 'Choisis ta cible', { cl: 'vise', boutons: [['Annuler', null]] }); if (v == null) return maj(); if (typeof v === 'string') { cc = +v.at(-1); l = 'front'; } else { const t = M.ou(S, v); cc = t.c; l = C.some(([d, m]) => d === t.c && m === t.l) ? t.l : 'front'; } } faire({ t: 'x', c, i, cc, l }); }
  const versCase = t => M.versOu(S, 0, t.l, t.c).map(([l, c]) => '0' + l + c);
  async function deplacer(t, v) { v ??= await surTable({ cs: versCase(t) }, `Où placer ${D[t.x.n].nom} ?`, { boutons: [['Annuler', null]] }); if (v == null) return maj(); faire({ t: 'b', de: [t.l, t.c], vers: [v.slice(1, -1), +v.at(-1)] }); }
  async function poser(c, ou0) {
    const d = D[c.n]; if (d.type === 'Rituel') return faire({ t: 'r', u: c.u }); if (d.type === 'Territoire') return faire({ t: 't', u: c.u });
    if (d.type === 'Artefact') { const v = ou0 ?? await surTable(endroits(c), `Qui porte ${d.nom} ?`, { cl: c.n === 'gleipnir' ? 'vise' : 'lit', boutons: [['Annuler', null]] }); return v == null ? maj() : faire({ t: 'a', u: c.u, ci: v }); }
    const n = M.sacN(S, 0, c); let cs = ou0, sac = []; if (cs == null) { cs = await surTable({ cs: endroits(c).cs }, n ? `Où poser ${d.nom} ? Il faudra ${pl(n, 'sacrifice')}` : `Où poser ${d.nom} ?`, { boutons: [['Annuler', null]] }); if (cs == null) return maj(); }
    const l = cs.slice(1, -1), k = +cs.at(-1), oc = S.j[0][l][k]; if (n) { sac = await sacrifices(n, oc?.u); if (!sac) return maj(); } faire({ t: 'p', u: c.u, l, c: k, sac });
  }
  function sacrifices(n, pre) {
    return new Promise(ok => { const L = M.pers(S, 0), s = pre ? [pre] : [], val = () => s.reduce((a, u) => a + M.sacV(M.ou(S, u).x), 0), fin = v => { mode = null; eteindre(); consigne(''); ok(v); }; if (val() >= n) return ok(s);
      const maj2 = () => { eteindre(); eclairer({ u: L.map(x => x.u) }, 'lit'); for (const u of s) jets.get(u)?.classList.add('choisi'); consigne(n - val() > 1 ? `Choisis ${n - val()} personnages à sacrifier` : 'Choisis un personnage à sacrifier', [['Annuler', () => fin(null)]]); };
      mode = { o: { u: L.map(x => x.u) }, garder: 1, fin: u => { const i = s.indexOf(u); if (i >= 0) { if (u !== pre) s.splice(i, 1); } else s.push(u); son('gemme', s.length); maj2(); if (val() >= n) fin(s); } }; maj2(); });
  }

  // ------------------------------------------------------------ les gestes : toucher pour voir, glisser pour poser ou déplacer
  let g = null; const sousDoigt = p => { for (const k of [0, 1]) for (const l of ['front', 'back']) for (let c = 0; c < 3; c++) { const z = place(k, l, c); if (Math.abs(p.x - z.x) <= z.w / 2 + 4 && Math.abs(p.y - z.y) <= z.h / 2 + 3) return { k, l, c, x: V.j[k][l][c] }; } return null; }, touche = sousDoigt;
  R.addEventListener('pointerdown', e => {
    if (e.target.closest('.sur,.rev,.const,button:not(.pile):not(.terr):not(.gdn)') || g) return; const p = local(e), m = e.target.closest('.hc'); g = { id: e.pointerId, p, m: m && +m.dataset.m, el: m }; if (!m) { const t = touche(p); if (t?.x) { g.t = t; g.el = jets.get(t.x.u); } } try { R.setPointerCapture(e.pointerId); } catch { }
  });
  R.addEventListener('pointermove', e => {
    if (!g || e.pointerId !== g.id) return; const p = local(e); if (!g.tire) {
      if (Math.hypot(p.x - g.p.x, p.y - g.p.y) < 9 || mode || occupe || S.actif !== 0) return; if (g.m) { const c = S.j[0].main.find(z => z.u === g.m); if (!c || p.y > g.p.y + 4 && Math.abs(p.x - g.p.x) < 9) return; const w = empeche(c); if (w) { if (!g.dit) { g.dit = 1; son('non'); consigne(w); setTimeout(() => { if (!mode) maj(); }, 1500); } return; } g.c = c; g.o = endroits(c); } else if (g.t?.k === 0 && M.peutBouger(S, 0, g.t.l, g.t.c)) { g.o = { cs: versCase(g.t) }; g.t.x = S.j[0][g.t.l][g.t.c]; } else return;
      g.tire = 1; g.el._tire = 1; g.el.classList.add('tire'); eteindre(); eclairer(g.o, g.c?.n === 'gleipnir' ? 'vise' : 'lit'); son('prendre'); if (g.o.table) consigne('Lâche la carte sur la table'); }
    const dx = p.x - g.p.x, dy = p.y - g.p.y; if (g.m) g.el.style.transform = `translate(${p.x - WM / 2}px,${p.y - HM * .62}px) rotate(${Math.max(-7, Math.min(7, dx * .03))}deg) scale(1.1)`; else g.el.style.transform = `translate(${dx}px,${dy}px) scale(1.06)`;
    const t = sousDoigt(p), cle = t && t.k + t.l + t.c; qa('.dessus').forEach(z => z.classList.remove('dessus')); if (t && (g.o.cs?.includes(cle) || g.o.u?.includes(t.x?.u))) (t.x && jets.get(t.x.u) !== g.el ? jets.get(t.x.u) : cases[cle]).classList.add('dessus');
  });
  const lever = e => {
    if (!g || e.pointerId !== g.id) return; const z = g, p = local(e); g = null; qa('.dessus').forEach(q0 => q0.classList.remove('dessus'));
    if (z.tire) { z.el._tire = 0; z.el.classList.remove('tire'); eteindre(); R.classList.remove('large'); consigne(''); const t = sousDoigt(p), cle = t && t.k + t.l + t.c, ok = e.type !== 'pointercancel'; if (ok && z.o.table && p.y < YJ + 6) { poser(z.c); return; } if (ok && z.c && z.o.u && t?.x && z.o.u.includes(t.x.u)) return poser(z.c, t.x.u); if (ok && z.o.cs?.includes(cle)) { if (z.c) return poser(z.c, cle); z.el.style.transform = ''; return deplacer(z.t, cle); } z.el.style.transform = ''; ranger(); maj(); return; }
    if (e.type === 'pointercancel' || Math.hypot(p.x - z.p.x, p.y - z.p.y) > 14) return;
    if (mode) { const t = touche(p); if (!t) return; const cle = t.k + t.l + t.c, o = mode.o; if (t.x && o.u?.includes(t.x.u)) { son('gemme', 1); return mode.fin(t.x.u); } if (o.cs?.includes(cle)) { son('gemme', 1); return mode.fin(cle); } const t2 = sousDoigt(p); if (t2 && o.cs?.includes(t2.k + t2.l + t2.c)) { son('gemme', 1); mode.fin(t2.k + t2.l + t2.c); } return; }
    if (z.m) { const c = S.j[0].main.find(q0 => q0.u === z.m) || V.j[0].main.find(q0 => q0.u === z.m); if (c) voir(c.n, c.e, { m: c }); return; } if (z.t?.x) { const x = V.j[z.t.k][z.t.l][z.t.c]; if (x) voir(x.n, x.e, { u: x.u }); return; }
    const b = e.target.closest?.('.pile,.terr,.gdn') || document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.pile,.terr,.gdn'); if (b) bouton(b);
  };
  R.addEventListener('pointerup', lever); R.addEventListener('pointercancel', lever);
  function bouton(b) {
    son('tap'); if (b.dataset.df != null) { const L = V.j[+b.dataset.df].def; if (L.length) parmiCartes({ q: +b.dataset.df ? 'Défausse adverse' : 'Ta défausse', z: [...L].reverse() }, [], true); return; }
    if (b.dataset.dk != null) { const n = V.j[+b.dataset.dk].deck; consigne(`${pl(n, 'carte')} dans ${+b.dataset.dk ? 'le deck adverse' : 'ton deck'}`); setTimeout(() => { if (!mode) maj(); }, 1500); return; }
    if (b.dataset.gd != null) { const k = +b.dataset.gd, j = V.j[k], v = ver(j.gn, j.ge).gar, ok = !k && !occupe && M.pouvoirPret(S, 0), x = !k && !occupe && M.extras(S, 0).find(z => z.t === 'h'); feuille(`<div class="f" style="gap:16px">${med(j.gn, 74, '', 'var(--dore)', j.ge)}<div><div class="t">${D[j.gn].nom}</div><div class="d s15">Gardien de ${ech(nom[k])}</div></div></div><p style="margin-top:18px"><b class="b8">${v[0]}</b><br>${v[1]}</p><p style="margin-top:14px"><b class="b8">${v[2]}</b><br>${v[3]}</p><p class="d s15" style="margin-top:10px">${j.pouv ? `Encore ${j.pouv > 1 ? j.pouv + ' utilisations' : 'une utilisation'}` : 'Pouvoir déjà utilisé'}</p><div class="rang2" style="margin-top:20px"><button class="bt bl P" data-v="">Fermer</button>${ok ? '<button class="bt P" data-v="g">Lancer</button>' : x ? '<button class="bt P" data-v="h">Échanger une carte</button>' : ''}</div>`).then(v0 => { if (v0) faire({ t: v0 }); }); return; }
    const c = V.tc; if (c) return voir(c.n, c.e); feuille(`<div class="t">${POUR[V.terr]}</div><p style="margin:12px 0 20px">Les personnages de ce royaume infligent 100 dégâts de plus. Poser un Territoire change le royaume du combat.</p><button class="bt" data-v="">Compris</button>`);
  }
  q('.fin').onclick = () => { if (mode || occupe) return; son('tap'); faire({ t: 'f' }); };
  q('[data-main1]').onclick = () => { if (M.voit(S, 0) && S.j[1].main.length) parmiCartes({ q: 'Main adverse', z: S.j[1].main }, [], true); };
  q('[data-menu]').onclick = async () => { son('tap'); if (guide) { const v = await feuille('<div class="t" style="margin-bottom:18px">Tutoriel</div><div class="f" style="flex-direction:column;gap:11px"><button class="bt" data-v="" style="width:100%">Reprendre</button><button class="bt bl" data-v="r" style="width:100%">Règles</button><button class="lien po" data-v="q">Revenir aux leçons</button></div>'); if (v === 'r') regles(); if (v === 'q') quitter(); return; } const v = await feuille(`<div class="t" style="margin-bottom:18px">Combat</div><div class="f" style="flex-direction:column;gap:11px"><button class="bt" data-v="" style="width:100%">Reprendre</button><button class="bt bl" data-v="r" style="width:100%">Règles</button><button class="bt bl" data-v="s" style="width:100%">${muet() ? 'Remettre le son' : 'Couper le son'}</button><button class="bt bl" data-v="q" style="width:100%">Quitter, garder la partie</button><button class="lien po" data-v="a">Abandonner</button></div>`); if (v === 'r') regles(); if (v === 's') couper(!muet()); if (v === 'q') quitter(); if (v === 'a') { const w = await feuille('<div class="t" style="margin-bottom:18px">Abandonner ce combat ?</div><div class="rang2"><button class="bt bl P" data-v="">Continuer</button><button class="bt rg P" data-v="o">Abandonner</button></div>'); if (w) { mort = true; fini(false, S, true, bas); } } };

  guide?.brancher(R, H, top + 46, bot + 6); (async () => { peindre(V); if (!S.tour) { await banniere(POUR[S.terr], S.premier ? `${ech(nom[1])} commence` : 'Tu commences'); if (mort) return; await executer({ t: 'debut' }); } await suite(); })();
  return { detruire() { mort = true; clearInterval(pouls); FX.decor(null); ambiance(null); R.remove(); }, get etat() { return S; }, get reste() { return reste; }, get bas() { return bas; } };
}
