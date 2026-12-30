// Les règles du combat, sans aucun affichage. L'état s est un simple objet que l'on peut copier.
// Un joueur humain fait ses choix : quand il en manque un, agir() lève un « besoin » et l'interface relance l'action avec la réponse.
import { D } from './donnees.js';
export { D };
export const V = x => D[x.n].v[Math.min(x.e || 0, D[x.n].v.length - 1)], perso = n => D[n].et > 0;
for (const n in D) D[n].id = n;
const mul = x => V(x).r === 5 ? 2 : 1, kk = x => D[x.n].wi ? 0 : V(x).r === 5 ? x.e - 1 : x.e;
const E = (x, n, i) => !!x && x.n === n && V(x).ef.length >= i, SU = (x, b) => (b + 100 * kk(x)) * mul(x);
const mon = x => D[x.n].type === 'Monstre', her = x => D[x.n].type === 'Héros', div = x => D[x.n].type === 'Divinité', typ = c => D[c.n].type;
export const L2 = ['front', 'back'];
const alea = s => { s.g = (s.g + 0x6D2B79F5) | 0; let t = Math.imul(s.g ^ (s.g >>> 15), 1 | s.g); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const mel = (s, a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(alea(s) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const cx = x => x && { ...x, eq: x.eq.map(q => ({ ...q })) };
export const cloner = s => ({ ...s, log: null, once: { ...s.once }, dif: s.dif.map(z => z.x ? { ...z, x: cx(z.x) } : { ...z }), att: s.att.slice(), tc: s.tc && { ...s.tc },
  j: s.j.map(j => ({ ...j, main: j.main.slice(), deck: j.deck.slice(), def: j.def.slice(), tart: j.tart.slice(), front: j.front.map(cx), back: j.back.map(cx), dej: { ...j.dej }, bat: j.bat.slice(), trap: j.trap.slice(), piege: j.piege.slice(), liens: { ...j.liens } })) });
const sim = s => { const z = cloner(s); z.auto = [1, 1]; z.sim = 1; z.ch = null; return z; };
export const pers = (s, k) => { const o = [], j = s.j[k]; for (let c = 0; c < 3; c++) { if (j.front[c]) o.push(j.front[c]); if (j.back[c]) o.push(j.back[c]); } return o; };
export const ou = (s, u) => { for (let k = 0; k < 2; k++) for (const l of L2) for (let c = 0; c < 3; c++) if (s.j[k][l][c]?.u === u) return { k, l, c, x: s.j[k][l][c] }; return null; };
const G = (s, k, n) => s.j[k].gn === n, gm = (s, k) => s.j[k].gp ? 2 : 1;
const q_ = (s, k, n, i) => { const j = s.j[k]; for (let c = 0; c < 3; c++) { if (E(j.front[c], n, i)) return j.front[c]; if (E(j.back[c], n, i)) return j.back[c]; } return null; }, a_ = (s, k, n, i) => !!q_(s, k, n, i);
export const eqs = (x, n) => x.eq.find(q => q.n === n);
const sien = (x, n) => D[n].own === x.n;            // l'Artefact est porté par son propriétaire
// Les chiffres des Artefacts : [d'origine, Puissance, Secret], puis ceux des bonus de propriétaire
const X = { ankh: [200, 300, 200], ankhPV: [200, 400, 200], plume: [400, 600, 400], fleches: [300, 400, 300], fronde: [200, 400, 200], ravin: 200, kanabo: [200, 400, 200], kanaboOni: 200, gram: [300, 500, 300], tyrfing: [300, 500, 300], hervor: 100, peauD: [100, 200, 100], peauP: [300, 400, 300], griffes: 100, robe: [300, 400, 300], robePV: [300, 400, 300], envol: 9, tambour: [100, 300, 100], danse: 200,
  kusanagi: [400, 500, 400], mjollnir: [400, 500, 400], tonnerre: [200, 300, 200], tonnerreThor: 100, sceptre: [400, 600, 400], livre: [3, 1, 3], setne: 2, lune: 300, ombre: [200, 300, 200], coeur: 300, gage: 300, rameau: [1, 1, 3], enee: 2 };

// ------------------------------------------------------------ ce que l'on voit : un journal d'événements, chacun avec une image de la table
const vx = x => x && { u: x.u, n: x.n, e: x.e, pv: x.pv, max: x.max, eq: x.eq.map(q => ({ u: q.u, n: q.n, e: q.e })), stun: x.stun > 0 || x.repue > 0, lie: x.lie > 0, dort: x.dort > 0, statue: !!x.statue, maud: !!x.maud, ven: !!x.ven, garde: !!x.garde, pret: !!x.pret, fait: x.fait };
export const voit = (s, k) => a_(s, k, 'griffon', 3) || TESTS.k38(s, k);        // ce camp voit la main adverse
export const vue = s => ({ tour: s.tour, actif: s.actif, terr: s.terr, verrou: s.verrou, tc: s.tc && { ...s.tc }, fini: s.fini, loi: loi(s), ph: s.boss?.ph || 0, j: s.j.map(j => ({ lp: j.lp, lpmax: j.lpmax, ferv: j.ferv, res: j.res, pouv: j.pouv, rit: j.rit ? { ...j.rit } : null, main: j.main.map(c => ({ ...c })), deck: j.deck.length, def: j.def.map(c => ({ ...c })), tart: j.tart.map(c => ({ ...c })), front: j.front.map(vx), back: j.back.map(vx), gn: j.gn, ge: j.ge, bat: j.bat.slice(), trap: j.trap.slice(), piege: j.piege.slice(), libre: !!j.libre })) });
const ev = (s, t, o) => { if (s.log) s.log.push({ t, ...o, v: vue(s) }); };
const dit = (s, x, i) => { if (s.log) s.log.push({ t: 'effet', u: x.u, nom: V(x).ef[i - 1]?.[0] || D[x.n].nom, v: vue(s) }); };

// ------------------------------------------------------------ les choix
// genre : perso, carte, case, royaume, bouton, colonne, repartir. note(option) classe les options pour l'ordinateur.
function choix(s, k, z, note) {
  const o = z.o; if (!o.length) return null; if (s.auto[k]) { if (!note) return o[0]; let b = o[0], t = -Infinity; for (const x of o) { const v = note(x); if (v > t) { t = v; b = x; } } return z.libre && t < 0 ? null : b; }
  if (o.length === 1 && !z.libre && z.genre !== 'repartir') return o[0];
  if (s.ch && s.ci < s.ch.length) return s.ch[s.ci++];
  throw { besoin: { k, ...z }, etat: s };
}
const parNote = (s, k, f) => o => { const z = sim(s); f(z, o); releves(z); return note(z, k); };
const vaut = (s, x) => x.pv * .5 + V(x).att.at(-1)[2] * .6 + V(x).niv * 30;
const U = l => l.map(x => x.u);
const unPerso = (s, k, l, q, score, plus = {}) => { const u = choix(s, k, { genre: 'perso', q, o: U(l), ...plus }, score && (u => score(ou(s, u).x))); return u == null ? null : ou(s, u); };
function repartir(s, k, l, n, max, q, seuil) {      // n coups à répartir, max au plus sur un même personnage
  n = Math.min(n, l.length * max); if (n <= 0) return []; if (!s.auto[k]) return n === l.length * max ? l.flatMap(x => Array(max).fill(x.u)) : choix(s, k, { genre: 'repartir', q, o: U(l), n, max }) || [];
  const r = [], pv = {}, h = {}; for (const x of l) pv[x.u] = x.pv; while (r.length < n) { const z = l.filter(x => pv[x.u] > 0 && (h[x.u] || 0) < max).sort((a, b) => (pv[a.u] <= seuil * (max - (h[a.u] || 0)) ? 0 : 1) - (pv[b.u] <= seuil * (max - (h[b.u] || 0)) ? 0 : 1) || vaut(s, b) - vaut(s, a))[0]; if (!z) break; r.push(z.u); pv[z.u] -= seuil; h[z.u] = (h[z.u] || 0) + 1; } return r;
}
const nue = c => ({ u: c.u, n: c.n, e: c.e }), valC = c => { const v = V(c); return perso(c.n) ? D[c.n].et * 100 + v.r * 60 : 150 + v.r * 60; };
const uneCarte = (s, k, l, q, score, plus = {}) => { const u = choix(s, k, { genre: 'carte', q, o: U(l), z: l.map(nue), ...plus }, score && (u => score(l.find(c => c.u === u)))); return u == null ? null : l.find(c => c.u === u); };
// Un soutien se place toujours derrière un guerrier : la case de soutien d'une colonne sans guerrier est fermée.
export const permis = (s, k, l, c) => l === 'front' || !!s.j[k].front[c];
export const libres = (s, k) => { const o = []; for (const l of L2) for (let c = 0; c < 3; c++) if (!s.j[k][l][c] && permis(s, k, l, c)) o.push([l, c]); return o; };
const uneCase = (s, k, q, n) => { const f = libres(s, k); if (!f.length) return null; const r = choix(s, k, { genre: 'case', q, n, o: f.map(([l, c]) => l + c) }); return [r.slice(0, -1), +r.at(-1)]; };
const unRoyaume = (s, k, o = ['c', 't', 'a']) => { if (s.verrou) return; const b = s.auto[k] ? meilleurRoy(s, k) : 0, r = choix(s, k, { genre: 'royaume', q: 'Choisis le royaume du combat', o }, r => r === b ? 1 : 0); royaume(s, r); };

// ------------------------------------------------------------ Constellations
const col2 = (s, k, a, b) => { const j = s.j[k]; for (let c = 0; c < 3; c++) { const f = j.front[c], d = j.back[c]; if (f && d && ((f.n === a && d.n === b) || (f.n === b && d.n === a))) return c; } return -1; };
const la = (s, k, n) => { const j = s.j[k]; for (let c = 0; c < 3; c++) if (j.front[c]?.n === n || j.back[c]?.n === n) return true; return false; };
const duo = (s, k, a, b) => la(s, k, a) && la(s, k, b);
const SERP = ['meduse', 'apophis', 'jormungandr', 'yamata-no-orochi', 'amaru'], RIV = [['sekhmet', 'apophis'], ['thor', 'jormungandr'], ['tyr', 'fenrir'], ['susanoo', 'yamata-no-orochi'], ['sigurd', 'fafnir'], ['camille', 'enee']];
const serpents = (s, k) => { let n = 0; for (const x of SERP) if (la(s, k, x)) n++; return n >= 3; };
export const TESTS = {
  k01: (s, k) => col2(s, k, 'hercule', 'cerbere') >= 0, k02: (s, k) => duo(s, k, 'pluton', 'mercure'), k03: (s, k) => col2(s, k, 'romulus', 'la-louve') >= 0, k05: (s, k) => col2(s, k, 'pluton', 'cerbere') >= 0,
  k09: (s, k) => duo(s, k, 'sekhmet', 'bennu'), k10: (s, k) => col2(s, k, 'djedi', 'griffon') >= 0,
  k11: (s, k) => col2(s, k, 'sobek', 'ammit') >= 0, k13: (s, k) => col2(s, k, 'inti', 'amaru') >= 0, k14: (s, k) => la(s, k, 'kuntur') && la(s, k, 'puma') && la(s, k, 'amaru'), k15: (s, k) => col2(s, k, 'manco-capac', 'mama-ocllo') >= 0, k16: (s, k) => duo(s, k, 'manco-capac', 'ayar-cachi'),
  k17: (s, k) => duo(s, k, 'geant-de-tiwanaku', 'pachacamac'), k18: (s, k) => col2(s, k, 'orihime', 'hikoboshi') >= 0, k19: (s, k) => col2(s, k, 'abe-no-seimei', 'kitsune') >= 0,
  k22: (s, k) => duo(s, k, 'tsukuyomi', 'susanoo'), k23: (s, k) => col2(s, k, 'jorogumo', 'orihime') >= 0, k24: (s, k) => duo(s, k, 'huginn', 'eikthyrnir'),
  k28: (s, k) => la(s, k, 'fenrir') && la(s, k, 'jormungandr'), k29: (s, k) => col2(s, k, 'sigurd', 'brynhild') >= 0, k30: (s, k) => col2(s, k, 'griffon', 'cerbere') >= 0, k31: (s, k) => col2(s, k, 'sekhmet', 'inti') >= 0, k32: (s, k) => col2(s, k, 'apophis', 'fenrir') >= 0, k33: serpents,
  k34: (s, k) => duo(s, k, 'romulus', 'manco-capac'), k35: (s, k) => col2(s, k, 'orihime', 'mama-ocllo') >= 0, k36: (s, k) => col2(s, k, 'pegase', 'eikthyrnir') >= 0, k37: (s, k) => duo(s, k, 'raiju', 'thor'), k38: (s, k) => col2(s, k, 'huatyacuri', 'kitsune') >= 0,
  ...Object.fromEntries(RIV.map(([a, b], i) => ['k' + (39 + i), (s, k) => [0, 1, 2].some(c => { const f = s.j[k].front[c]?.n, g = s.j[1 - k].front[c]?.n; return (f === a && g === b) || (f === b && g === a); })])),
};
const lienVu = (s, k, id) => { const j = s.j[k]; if (!s.log || j.liens[id]) return; j.liens[id] = 1; ev(s, 'lien', { k, id }); };
const liensVus = s => { if (s.log && s.fini == null) for (const k of [0, 1]) for (const id in TESTS) if (!s.j[k].liens[id] && TESTS[id](s, k)) lienVu(s, k, id); };
const pontDePies = s => { for (const k of [0, 1]) { const j = s.j[k]; if (j.pies || col2(s, k, 'orihime', 'hikoboshi') < 0) continue; j.pies = 1; lienVu(s, k, 'k18'); for (const n of ['orihime', 'hikoboshi']) for (const x of pers(s, k)) if (x.n === n) soin(s, k, x, 9999); pioche(s, k, 2); } };

// ------------------------------------------------------------ mots-clés
const muet = (s, k) => { const f = s.j[1 - k].front; for (let c = 0; c < 3; c++) if (E(f[c], 'apophis', 3)) return true; return false; };
export const legion = (s, k) => { if (muet(s, k)) return false; let n = 0; for (const x of s.j[k].front) if (x) n++; return n >= (G(s, k, 'romulus') ? 2 : 3) - (col2(s, k, 'romulus', 'la-louve') >= 0 ? 1 : 0); };
export const fureur = (s, k, x) => !muet(s, k) && (x.pv <= x.max / 2 || (G(s, k, 'bodvar-bjarki') && x.pv <= x.max * 2 / 3));
const punchao = (s, k) => { for (const x of pers(s, k)) if (x.n === 'inti' && eqs(x, 'disque-de-punchao') && sien(x, 'disque-de-punchao')) return true; return false; };
export const soleil = (s, k) => !muet(s, k) && (loi(s) === 'tsukuyomi' || s.j[k].res >= (punchao(s, k) ? 0 : G(s, k, 'manco-capac') ? 5 : 6) || a_(s, k, 'manco-capac', 3));
const natif = (s, k, x) => (D[x.n].roy === s.terr || TESTS.k14(s, k)) && loi(s) !== 'pluton';
// La loi du monde : celle de la dernière variante arrivée, tant qu'elle est sur le plateau.
export const loi = s => { const L = s.lois; if (L) for (let i = L.length - 1; i >= 0; i--) if (ou(s, L[i].u)) return L[i].n; return null; };
const inerte = x => x.statue || x.dort > 0;
// les soutiens qui profitent à une colonne : le sien, et ceux que partage le Caducée
function sout(s, k, c) { const j = s.j[k], o = []; for (let d = 0; d < 3; d++) { const b = j.back[d]; if (!b || inerte(b)) continue; if (d === c) o.push(b); else { const q = eqs(b, 'caducee-de-mercure'); if (q && Math.abs(d - c) === 1 && (q.e === 1 || d !== 1 || c === (q.c ?? 0))) o.push(b); } }
  for (let d = 0; d < 3; d++) { const f = j.front[d]; if (!f || d === c || f.n !== 'mercure' || inerte(f)) continue; const q = eqs(f, 'caducee-de-mercure'); if (q && sien(f, q.n) && Math.abs(d - c) === 1 && (q.e === 1 || d !== 1 || c === (q.c ?? 0))) o.push(f); } return o; }
const lecon = (s, k, b) => { for (const x of pers(s, k)) if (x !== b && E(x, 'mama-ocllo', 1)) return 100; return 0; };
export function supD(s, k, c, b, g, y) {        // dégâts que le soutien b ajoute au guerrier g, contre la cible y
  const S = v => SU(b, v); let d = 0;
  switch (b.n) {
    case 'ammit': case 'romulus': case 'hercule': case 'mercure': case 'ayar-cachi': case 'apophis': case 'manco-capac': case 'yamata-no-orochi': case 'susanoo': case 'thor': case 'tyr': case 'jorogumo': case 'abe-no-seimei': case 'oni': case 'wi-thor': case 'wi-tsukuyomi': d = S(200); break; case 'sekhmet': case 'wi-sekhmet': d = S(300); break;
    case 'sinouhe': case 'setne': case 'djedi': case 'raiju': case 'yamato-takeru': case 'eikthyrnir': case 'harpie': case 'meduse': d = S(100); break; case 'muki': case 'inti': case 'pegase': d = 100 * kk(b) * mul(b); break;
    case 'kuntur': d = S(soleil(s, k) ? 200 : 100); break; case 'geant-de-tiwanaku': d = S(s.j[k].res === 0 ? 200 : 100); break; case 'huatyacuri': d = S(y && D[y.n].et > D[b.n].et ? 200 : 100); break;
    case 'hikoboshi': d = S(b.m ? 200 : 100); break; case 'tsukuyomi': d = 200 * mul(b); break; case 'huginn': d = S(div(g) ? 200 : 100); break;
    case 'fenrir': d = S(fureur(s, k, g) ? 300 : 200); break; case 'bodvar-bjarki': d = S(fureur(s, k, g) ? 200 : 100); break; case 'hervor': d = S(g.eq.length ? 200 : 100); break; case 'sigurd': d = S(y && mon(y) ? 200 : 100); break;
    case 'lemure': d = legion(s, k) ? 100 : 0; break; case 'camille': d = S(legion(s, k) ? 200 : 100); break;
  } return d ? d + lecon(s, k, b) : 0;
}
export function supP(s, k, c, b, g) {
  const S = v => SU(b, v); let d = 0;
  switch (b.n) {
    case 'scarabee-sacre': case 'momie': case 'amaru': case 'kappa': case 'abe-no-seimei': case 'lemure': d = S(100); break; case 'griffon': case 'sobek': case 'pachacamac': case 'jormungandr': case 'cerbere': case 'pluton': case 'wi-pluton': case 'wi-pachacamac': d = S(200); break;
    case 'puma': d = S(soleil(s, k) ? 200 : 100); break; case 'kitsune': d = S(b.m ? 200 : 100); break; case 'draugr': d = S(fureur(s, k, g) ? 200 : 100); break; case 'fafnir': d = S(g.eq.length ? 300 : 100); break; case 'la-louve': d = S(her(g) ? 200 : 100); break;
    case 'oni': return -100;
  } return d ? d + (supD(s, k, c, b, g) ? 0 : lecon(s, k, b)) : 0;
}
export function supS(s, k, c, b, g) {
  const S = v => SU(b, v); let d = 0;
  switch (b.n) { case 'bennu': d = S(s.terr === 'c' ? 200 : 100); break; case 'imhotep': case 'mama-ocllo': case 'orihime': d = S(100); break; case 'djedi': d = 100; break; case 'sobek': d = 100 * mul(b); break; case 'yacana': d = S(soleil(s, k) ? 200 : 100); break; case 'tsukuyomi': case 'wi-tsukuyomi': d = S(300); break; case 'brynhild': d = S(her(g) ? 200 : 100); break; case 'enee': d = S(legion(s, k) ? 200 : 100); break; }
  return d ? d + (['djedi', 'sobek', 'tsukuyomi'].includes(b.n) ? 0 : lecon(s, k, b)) : 0;
}
export const supF = b => b.n === 'inti' ? 2 : ['muki', 'mama-ocllo', 'manco-capac'].includes(b.n) ? 1 : 0;

// ------------------------------------------------------------ dégâts d'une attaque. det reçoit le détail : [nom, valeur]
export function degats(s, k, c, i, y, base, det, cc) {
  const j = s.j[k], x = j.front[c], v = V(x), a = s.j[1 - k], r = j.res; let d = base ?? v.att[i][2]; const P = (n, t) => { if (!n) return; d += n; if (det) det.push([t, n]); }, moi = D[x.n].nom;
  P(x.plus + x.elan, moi); P(-(x.mal || 0), 'Affaibli');
  if (natif(s, k, x)) P(100, D[x.n].roy === s.terr ? 'Royaume' : 'Les trois mondes'); else if (G(s, k, 'sinouhe') && D[x.n].roy === 't') P(200, 'Gardien');
  if (s.tc?.n === 'thrudheim' && y && V(y).niv > v.niv) P(s.tc.k === k && s.tc.e > 1 ? 200 : 100, 'Thrudheim');
  for (const b of sout(s, k, c)) P(supD(s, k, c, b, x, y), D[b.n].nom);
  for (const q of x.eq) { let n = 0; switch (q.n) {
    case 'plume-de-maat': if (y && y.pv >= x.pv) n = X.plume[q.e]; break; case 'fronde-d-ayar-cachi': n = X.fronde[q.e]; if (q.e > 1 && (cc ?? (y ? [0, 1, 2].find(z => a.front[z] === y || a.back[z] === y) : c) ?? c) !== c) n += 200; break; case 'kanabo': n = X.kanabo[q.e] + (sien(x, q.n) ? X.kanaboOni : 0); break; case 'gram': n = X.gram[q.e]; break; case 'peau-du-lion-de-nemee': n = X.peauD[q.e] + (sien(x, q.n) ? X.griffes : 0); break; case 'hagoromo': if (x.m && q.e > 1) n = 200; break; case 'disque-de-punchao': n = 100; break; case 'sceptre-d-or': n = Math.min(X.sceptre[q.e], 100 * r); break;
    case 'magatama': n = q.e === 1 ? 300 : 200; break;  case 'kusanagi': n = X.kusanagi[q.e]; break; case 'mjollnir': n = X.mjollnir[q.e]; break; case 'tyrfing': n = X.tyrfing[q.e] + (sien(x, q.n) ? X.hervor : 0); break; case 'casque-de-pluton': if (!q.f) n = X.ombre[q.e]; break; } P(n, D[q.n].nom); }
  for (const b of sout(s, k, c)) if (b.n === 'manco-capac') { const q = eqs(b, 'sceptre-d-or'); if (q && sien(b, q.n)) P(Math.min(X.sceptre[q.e], 100 * r), D[q.n].nom); }
  if (y) {
    const bl = y.pv < y.max;
    if (E(x, 'ammit', 1) && bl) P(300, moi); if (E(x, 'geant-de-tiwanaku', 3) && div(y)) P(600, moi); if (E(x, 'sigurd', 1) && mon(y)) P(300, moi);
    if (y.lie > 0 && la(s, k, 'tyr')) P(X.gage, D.gleipnir.nom);
    let g = 0; if (G(s, k, 'ammit') && y.pv <= y.max / 2) g += 100; if (G(s, k, 'sekhmet') && bl) g += 100 * gm(s, k); if (G(s, k, 'yamato-takeru') && her(x) && mon(y)) g += 200; if (G(s, k, 'sigurd') && D[y.n].et > D[x.n].et) g += 100; P(g, 'Gardien');
    if (a.front[c] === y) for (const [p, q] of RIV) if ((x.n === p && y.n === q) || (x.n === q && y.n === p)) P(200, 'Rivalité');
  } else if (G(s, k, 'oni')) P(200, 'Gardien');
  let m = 0; if (E(x, 'geant-de-tiwanaku', 1) && r === 0) m += 100 * mul(x); if (E(x, 'oni', 1)) m += 200 * x.eq.length; if (E(x, 'hikoboshi', 1) && x.m && !muet(s, k)) m += 200 * (x.m2 || 1); if (E(x, 'hikoboshi', 2)) m += Math.min(600, 200 * x.f);
  if (v.ef.length && fureur(s, k, x)) { if (E(x, 'draugr', 1) || E(x, 'hervor', 2)) m += 200; if (E(x, 'bodvar-bjarki', 1)) m += 300; if (E(x, 'thor', 2) || E(x, 'tyr', 2)) m += 300 * mul(x); } if (E(x, 'camille', 2) && legion(s, k)) m += 200;
  if (E(x, 'fafnir', 1)) m += Math.min(600, 200 * (pers(s, 0).reduce((q, z) => q + z.eq.length, 0) + pers(s, 1).reduce((q, z) => q + z.eq.length, 0))); P(m, moi);
  let vu = 0; for (const z of pers(s, k)) { if (E(z, 'romulus', 1) && !(vu & 1) && legion(s, k)) { P(100, 'Romulus'); vu |= 1; } if (E(z, 'manco-capac', 2) && !(vu & 2) && soleil(s, k)) { P(100 * mul(z), 'Manco Cápac'); vu |= 2; } if (E(z, 'inti', 3) && her(x) && !(vu & 4)) { P(300, 'Inti'); vu |= 4; }
    for (const q of z.eq) { if (q.n === 'disque-de-punchao' && q.e > 1 && !(vu & 16) && soleil(s, k)) { P(200, D[q.n].nom); vu |= 16; } } }
  if (x.n === 'hercule' || x.n === 'cerbere') if (col2(s, k, 'hercule', 'cerbere') === c) P(200, 'Constellation'); if (TESTS.k28(s, k)) P(200, 'Constellation'); if (her(x) && duo(s, k, 'romulus', 'manco-capac')) P(200, 'Constellation');
  P(300 * j.bat[c], 'Bâton d’or'); let g = 0; if (c === 1 && G(s, k, 'hercule')) g += 100 * gm(s, k); if (G(s, k, 'fenrir') && j.lp <= 1000) g += 100 * gm(s, k); if (G(s, k, 'camille') && !x.deja) g += 200; if (G(s, k, 'tyr') && x.pv < x.max) g += 100 * gm(s, k); P(g, 'Gardien');
  if (j.malus) P(-j.malus, 'Gardien adverse'); if (G(s, 1 - k, 'lemure') && !x.deja) P(-100, 'Gardien adverse');
  const f = a.front[c]; if (E(f, 'sobek', 2)) P(-200 * mul(f), 'Sobek'); if (E(f, 'jorogumo', 2)) P(-200, 'Jorogumo');
  return Math.max(0, d);
}
export function coutAtt(s, k, c, i) {
  const x = s.j[k].front[c]; let n = V(x).att[i][1]; if (x.gratis === s.tour) return 0; if (E(x, 'fenrir', 2) && fureur(s, k, x)) n--; if (a_(s, k, 'inti', 2) && soleil(s, k)) n--; if (serpents(s, k)) n--; if (E(s.j[1 - k].front[c], 'sobek', 2)) n++; return Math.max(0, n);
}
function prot(s, k, l, c, x) {           // ce qu'une attaque perd avant de toucher x
  let p = 0; if (l === 'front') for (const b of sout(s, k, c)) p += supP(s, k, c, b, x);
  if (E(x, 'griffon', 2) && !x.fait0) p += 300 * mul(x); if (E(x, 'puma', 1) && soleil(s, k)) p += 200; if (E(x, 'yamata-no-orochi', 3)) p += 400; if (E(x, 'draugr', 1) && fureur(s, k, x)) p += 100;
  const z = q_(s, k, 'cerbere', 2); if (z && z !== x) p += 100 * mul(z); if (s.j[k].porte && x.n === 'cerbere') p += 300 * mul(x);
  for (const q of x.eq) { if (q.n === 'peau-du-lion-de-nemee') p += X.peauP[q.e]; if (q.n === 'plume-de-maat' && q.e > 1 && x.pv >= x.max) p += 200; }
  if ((x.n === 'geant-de-tiwanaku' || x.n === 'pachacamac') && duo(s, k, 'geant-de-tiwanaku', 'pachacamac')) p += 200; if (l === 'front' && (x.n === 'griffon' || x.n === 'cerbere') && col2(s, k, 'griffon', 'cerbere') === c) p += 200;
  if (s.j[k].bat[c]) p += 200 * s.j[k].bat[c]; if (x.garde) p += x.garde; if (x.brume) p += x.brume; if (G(s, k, 'kappa') && l === 'front' && s.j[k].lp >= s.j[k].lpmax) p += 100; return p;
}

// ------------------------------------------------------------ Ferveur, pioche, soins
const payer = (s, k, n) => { const j = s.j[k], a = Math.min(j.ferv, n); j.ferv -= a; j.res -= n - a; };
export const plafond = (s, k) => G(s, 1 - k, 'apophis') ? 8 : 12;
const gagner = (s, k, n) => { const j = s.j[k], a = j.res; j.res = Math.max(j.res, Math.min(plafond(s, k), j.res + n)); if (j.res > a) ev(s, 'ferveur', { k, n: j.res - a }); };
const vider = (s, k, n) => { const j = s.j[k], a = Math.min(j.res, n); j.res -= a; if (a) ev(s, 'ferveur', { k, n: -a }); return a; };
const pioche = (s, k, n) => { const j = s.j[k]; for (let i = 0; i < n; i++) { const c = j.deck.pop(); if (!c) return; j.main.push(c); ev(s, 'pioche', { k, u: c.u }); } };
const aride = (s, k) => s.tc?.n === 'decheret' && (s.tc.e < 2 || s.tc.k !== k);
function soinLp(s, k, n, sup) { const j = s.j[k]; if (aride(s, k)) return; const a = j.lp; j.lp = sup ? j.lp + n : Math.max(j.lp, Math.min(j.lpmax, j.lp + n)); if (j.lp > a) ev(s, 'lp', { k, n: j.lp - a }); }
function soin(s, k, x, n, sup, chute) { if (!x || (aride(s, k) && !chute)) return; const a = x.pv; if (G(s, k, 'imhotep')) n += 100; if (sup) { x.pv += n; x.max = Math.max(x.max, x.pv); } else x.pv = Math.max(x.pv, Math.min(x.max, x.pv + n)); if (x.pv > a) ev(s, 'soin', { u: x.u, n: x.pv - a }); }
function fin(s, g) { if (s.fini == null) { s.fini = g; ev(s, 'fin', { g }); } }
function blesserLp(s, k, n, att) {
  const j = s.j[k]; if (n <= 0 || s.fini != null) return 0; if (j.bar) { ev(s, 'pare', { k }); return 0; } if (att && G(s, k, 'cerbere')) n = Math.max(0, n - 100 * gm(s, k));
  if (G(s, k, 'jormungandr')) n = Math.min(n, Math.max(0, 800 - j.perdu)); if (a_(s, k, 'jormungandr', 3)) n = Math.min(n, Math.max(0, 1000 - j.perdu)); if (n <= 0) return 0;
  const mi = s.boss && s.boss.k === k && !s.boss.ph ? Math.ceil(j.lpmax / 200) * 100 : -1; if (mi >= 0 && j.lp - n < mi) n = Math.max(0, j.lp - mi);
  j.lp -= n; j.perdu += n; if (j.lp <= 0 && G(s, k, 'momie') && !j.dej2 && att) { j.dej2 = 1; j.lp = 100; } j.lp = Math.max(0, j.lp); ev(s, 'lp', { k, n: -n }); if (j.lp <= 0) fin(s, 1 - k); else if (mi >= 0 && j.lp <= mi) phase(s); return n;
}
// par : le camp qui choisit les cartes défaussées
function defausser(s, k, n, par = k, q = '') {
  const j = s.j[k]; for (let i = 0; i < n && j.main.length; i++) { const ca = uneCarte(s, par, j.main, q || (par === k ? 'Choisis une carte à défausser' : 'Choisis une carte adverse à défausser'), c => par === k ? -valC(c) : valC(c), { zone: par === k ? 'main' : 'adverse', reste: Math.min(n - i, j.main.length) }); j.main.splice(j.main.indexOf(ca), 1); j.def.push(nue(ca)); ev(s, 'defausse', { k, u: ca.u, n: ca.n, e: ca.e }); }
}
const forcer = (s, k, n) => defausser(s, k, n, a_(s, 1 - k, 'griffon', 3) ? 1 - k : k);
const hasard = (s, k) => { const j = s.j[k]; return j.main.length ? j.main.splice(Math.floor(alea(s) * j.main.length), 1)[0] : null; };
const scelle = (s, k) => a_(s, 1 - k, 'pluton', 1);
const enMainDe = (s, k, c, plus = {}) => { if (D[c.n].wi) { s.j[k].tart.push(nue(c)); ev(s, 'banni', { k, n: c.n }); return; } s.j[k].main.push({ ...nue(c), ...plus }); ev(s, 'retour', { k, u: c.u, n: c.n }); };
function reprendre(s, k, f, q, plus = {}, score = valC) { if (scelle(s, k)) return null; const j = s.j[k], l = j.def.filter(f); if (!l.length) return null; const c = uneCarte(s, k, l, q, score, { zone: 'defausse' }); if (!c) return null; j.def.splice(j.def.indexOf(c), 1); enMainDe(s, k, c, plus); return c; }
function reprendreDernier(s, k, plus) { if (scelle(s, k)) return 0; const j = s.j[k], i = j.def.findLastIndex(c => perso(c.n)); if (i < 0) return 0; const [c] = j.def.splice(i, 1); enMainDe(s, k, c, plus); return 1; }
function chercher(s, k, f, q) { const j = s.j[k], vus = {}, l = j.deck.filter(c => f(c) && !vus[c.n + c.e] && (vus[c.n + c.e] = 1)); if (!l.length) return null; const c = uneCarte(s, k, l, q, valC, { zone: 'deck' }); j.deck.splice(j.deck.indexOf(c), 1); mel(s, j.deck); enMainDe(s, k, c); return c; }

// ------------------------------------------------------------ états
const immo = (s, x, n) => {
  if (!x || x.imm || x.statue) return; const t = ou(s, x.u); if (!t) return; if (E(x, 'pachacamac', 1) || x.n === 'wi-pachacamac' || ((E(x, 'fenrir', 2) || E(x, 'hervor', 2)) && fureur(s, t.k, x)) || (t.l === 'front' && sout(s, t.k, t.c).some(b => b.n === 'tyr'))) return;
  x.stun = Math.max(x.stun, n); ev(s, 'immo', { u: x.u });
};
const protege = (s, x) => { const t = ou(s, x.u); return !!t && t.l === 'front' && s.j[t.k].back[t.c]?.n === 'pachacamac' && !inerte(s.j[t.k].back[t.c]); };
const stable = (s, x) => x.statue || E(x, 'pachacamac', 1) || x.n === 'wi-pachacamac' || protege(s, x);        // l'adversaire ne peut pas le déplacer
const sansBan = x => E(x, 'pachacamac', 1) || x.n === 'wi-pachacamac';
export const fixe = (s, k, l, c) => { const x = s.j[k][l][c]; if (!x) return false; if (x.statue || x.lie > 0 || x.stun > 0) return true; const a = s.j[1 - k]; for (const z of a.front) if (E(z, 'jormungandr', 1)) return true; if (l === 'front' && (E(a.front[c], 'jorogumo', 2) || (a.back[c]?.n === 'jorogumo' && !inerte(a.back[c])))) return true; return a.back[c]?.n === 'jormungandr' && !inerte(a.back[c]); };
const inv = (s, k, l, c, x) => { if (l !== 'back') return false; if (E(s.j[k].front[c], 'enee', 1)) return true; const q = eqs(x, 'caducee-de-mercure'); return !!q && q.e > 1; };
// un personnage perd des PV par un effet : ni protection, ni dégâts restants
function perdre(s, u, n, by) { const t = ou(s, u); if (t && s.ulti === 1 - t.k && casque(t.x)) return; if (t && s.j[t.k].rug === u) return; if (!t || n <= 0 || s.fini != null || inv(s, t.k, t.l, t.c, t.x)) return; t.x.pv = Math.max(0, t.x.pv - n); t.x.dort = 0; ev(s, 'perd', { u, n }); if (t.x.pv <= 0) mort(s, t, by); }
const tousPerd = (s, k, n, by, l) => { for (const u of U(l ? s.j[k][l].filter(Boolean) : pers(s, k))) perdre(s, u, n, by); };

// ------------------------------------------------------------ la chute
function quitter(s, k, x, mortel) {       // les Artefacts d'un personnage qui part
  const j = s.j[k]; for (const q of x.eq) {
    if (q.n === 'mjollnir' && sien(x, q.n)) { enMainDe(s, k, q); continue; } if (q.n === 'tambour-de-huatyacuri' && q.e > 1 && mortel) danse(s, k, 100, false);
    if (q.n === 'livre-de-thot' && mortel && !sien(x, q.n)) { defausser(s, k, X.livre[q.e]); }
    if (q.n === 'magatama' && q.e > 1 && mortel) { const z = unPerso(s, k, pers(s, k).filter(y => y !== x && !eqs(y, 'magatama')), 'Qui reçoit le Magatama ?', y => y.pv); if (z) { poserEq(s, k, z.x, q, true); continue; } }
    (q.n === 'gleipnir' ? s.j[1 - k] : j).def.push(nue(q)); }
  x.eq = [];
}
function mort(s, t, by, o = {}) {
  const { k, l, c, x } = t, j = s.j[k]; if (j[l][c] !== x || s.fini != null) return; if (s.ulti === 1 - k && casque(x) && x.pv > 0) return;
  if (!o.force) {
    const tenir = (n, w) => { x.pv = n; ev(s, 'tient', { u: x.u, nom: w }); };
    const ak = eqs(x, 'ankh'); if (ak && ak.e > 1 && !ak.f) { ak.f = 1; return tenir(100, 'Ankh'); }
    if (E(x, 'hercule', 3) && !s.once['im' + x.u]) { s.once['im' + x.u] = 1; return tenir(Math.ceil(x.max / 200) * 100, 'L’Immortel'); }
    if (E(x, 'fenrir', 3) && !s.once['dj' + x.u]) { s.once['dj' + x.u] = 1; x.der = s.tour; return tenir(100, 'Le dernier jour'); }
    const dj = pers(s, k).find(z => z !== x && E(z, 'djedi', 1) && !s.once['te' + z.u]);
    if (dj && choix(s, k, { genre: 'bouton', q: `Djédi garde ${D[x.n].nom} en jeu avec 200 PV ?`, o: [1, 0], t: ['Garder', 'Laisser tomber'], sur: x.u }, v => v ? D[x.n].et >= 3 ? 1 : -1 : 0)) { s.once['te' + dj.u] = 1; dit(s, dj, 1); return tenir(200, 'Tête recollée'); }
  }
  const qui = by?.x && ou(s, by.x.u), cq = qui && qui.k !== k && qui.l === 'front' ? qui.c : -1;
  const ban = D[x.n].wi || !sansBan(x) && (o.ban || by?.ban || (s.tc?.n === 'decheret' && s.tc.e > 0 && s.tc.k !== k) || a_(s, 1 - k, 'cerbere', 3) || (cq >= 0 && col2(s, 1 - k, 'pluton', 'cerbere') === cq) || (by?.x?.n === 'ammit' && eqs(by.x, 'plume-de-maat') && sien(by.x, 'plume-de-maat')));
  j[l][c] = null; x.pv = 0; ev(s, 'mort', { u: x.u, k, l, c, ban: !!ban }); if (l === 'front' && j.back[c]) s.att.push({ k, c });
  if (x.maud) x.maud = null;
  if (ban) { j.tart.push(nue(x)); quitter(s, k, x, true); if (s.tc?.n === 'decheret' && s.tc.e > 1 && s.tc.k !== k) soinLp(s, 1 - k, 100); chute(s, k, x, l, c, true); return tueur(s, 1 - k, by, x); } j.vainq = by?.x?.u;
  const ra = eqs(x, 'rameau-d-or'), ha = !ra && x.n === 'orihime' && sien(x, 'hagoromo') && eqs(x, 'hagoromo'), sl = !ra && !ha && pers(s, k).find(z => E(z, 'eikthyrnir', 2) && !s.once['he' + z.u]);
  if (ra) { const plus = { red: X.rameau[ra.e], sm: ra.e > 1 ? 1 : 0 }; if (ra.e === 1) { for (const q of x.eq) if (q.n !== 'rameau-d-or' && q.n !== 'gleipnir') enMainDe(s, k, q); x.eq = x.eq.filter(q => q.n === 'rameau-d-or' || q.n === 'gleipnir'); } enMainDe(s, k, x, plus); if (x.n === 'enee' && sien(x, 'rameau-d-or')) { reprendre(s, k, z => perso(z.n), 'Énée ramène un personnage de ta défausse', { red: X.enee }); } quitter(s, k, x, true); }
  else if (ha) { x.eq = x.eq.filter(q => q !== ha); enMainDe(s, k, x, { red: X.envol }); enMainDe(s, k, ha); quitter(s, k, x, true); }
  else if (sl && choix(s, k, { genre: 'bouton', q: `Eikthyrnir ramène ${D[x.n].nom} dans ta main ?`, o: [1, 0], t: ['Ramener', 'Laisser tomber'] }, v => v ? D[x.n].et >= 4 ? 1 : -1 : 0)) { s.once['he' + sl.u] = 1; dit(s, sl, 2); enMainDe(s, k, x); quitter(s, k, x, true); }
  else { j.def.push(nue(x)); quitter(s, k, x, true); outre(s, k, l, c, x, by); }
  chute(s, k, x, l, c); tueur(s, 1 - k, by, x);
}
function chute(s, k, x, l, c, ban) {
  s.tombe = s.tour; s.nb = s.nb.slice(); s.nb[1 - k]++; if (loi(s) === 'sekhmet') gagner(s, 1 - k, 2);
  const j = s.j[k]; j.chute = 1; if (!ban) j.dern = x.u; if (s.fini != null) return;
  for (const q of [k, 1 - k]) { const p = s.j[q]; if (a_(s, q, 'pluton', 2)) gagner(s, q, 1); if (G(s, q, 'pluton') && p.ob < 2) { p.ob++; gagner(s, q, 1); } if (!s.chutes && duo(s, q, 'pluton', 'mercure')) { lienVu(s, q, 'k02'); pioche(s, q, 1); } } s.chutes = 1;
  if (s.tc?.n === 'champs-elysees') { const m = s.tc.k === k; soinLp(s, k, s.tc.e > 1 && m ? 200 : 100); if (s.tc.e && m && !j.dej.champs) { j.dej.champs = 1; pioche(s, k, 1); if (s.tc.e > 1) gagner(s, k, 1); } }
  const so = q_(s, k, 'sobek', 1); if (so) soin(s, k, so, 300 * mul(so)); if (G(s, k, 'brynhild') && her(x)) gagner(s, k, 1);
  if (a_(s, 1 - k, 'sekhmet', 3)) for (const z of pers(s, 1 - k)) soin(s, 1 - k, z, 200, false, true);
  if (x.n === 'ayar-cachi') { if (la(s, k, 'manco-capac')) { lienVu(s, k, 'k16'); gagner(s, k, 5); } if (E(x, 'ayar-cachi', 2)) { dit(s, x, 2); tousPerd(s, 1 - k, 200, { k }); } }
  if (x.n === 'meduse' && !j[l][c]) { const i = j.main.findIndex(z => z.n === 'pegase'); if (i >= 0) { const [ca] = j.main.splice(i, 1); lienVu(s, k, 'k04'); surCase(s, k, ca, l, c); } }
}
function tueur(s, k, by, x) {            // le camp k vient de faire tomber x
  const j = s.j[k]; if (!by || by.k !== k || s.fini != null) return; if (G(s, k, 'harpie')) gagner(s, k, vider(s, 1 - k, 1));
  const t = by.x && ou(s, by.x.u); if (!t || t.k !== k) return; const z = t.x;
  if (E(z, 'wi-sekhmet', 2)) soin(s, k, z, 400, false, true); if (E(z, 'sekhmet', 1)) soin(s, k, z, 200 * mul(z), false, true); if (E(z, 'hercule', 1) && z.f < 12) { z.f++; z.plus += 100 * mul(z); } if (E(z, 'sigurd', 2)) pioche(s, k, 1);
  if (z.n === 'ammit' && eqs(z, 'plume-de-maat') && sien(z, 'plume-de-maat')) { soinLp(s, k, X.coeur); } if (z.n === 'susanoo' && x.n === 'yamata-no-orochi') { const i = j.deck.findIndex(c => c.n === 'kusanagi'); if (i >= 0) { const [c] = j.deck.splice(i, 1); enMainDe(s, k, c); } }
  if (eqs(z, 'gram') && mon(x)) { if (sien(z, 'gram')) z.gram = s.tour; if (eqs(z, 'gram').e > 1) z.plus += 200; }
  { const q = eqs(z, 'casque-de-pluton'); if (q && sien(z, q.n)) { q.g = Math.max(q.g ?? 1, 1); q.f = 0; ev(s, 'invisible', { u: z.u }); } }
  if (z.n === 'thor' && eqs(z, 'mjollnir') && sien(z, 'mjollnir')) tousPerd(s, 1 - k, X.tonnerre[eqs(z, 'mjollnir').e] + X.tonnerreThor, { k }, 'front');
  for (const q of z.eq) { if (q.n === 'sceptre-d-or') gagner(s, k, q.e === 1 ? 3 : 2); }
  if (t.l === 'front') { for (const b of sout(s, k, t.c)) if (b.n === 'harpie') gagner(s, k, vider(s, 1 - k, 1)); if (col2(s, k, 'sobek', 'ammit') === t.c) soin(s, k, z, 300, false, true); }
  if (E(x, 'fafnir', 2)) { dit(s, x, 2); perdre(s, z.u, Math.ceil(z.pv / 200) * 100, null); } const ro = a_(s, 1 - k, 'romulus', 2); if (ro && ou(s, z.u)) perdre(s, z.u, 300, null);
}
function outre(s, k, l, c, x, by) {      // Outre-tombe : le personnage part à la défausse, vaincu ou sacrifié
  if (muet(s, k) || s.fini != null) return; const j = s.j[k], reviens = () => { const i = j.def.findIndex(z => z.u === x.u); if (i >= 0) return j.def.splice(i, 1)[0]; };
  if (l === 'back') { if (x.n === 'scarabee-sacre') gagner(s, k, 1); if (x.n === 'sinouhe') pioche(s, k, 1); if (x.n === 'setne') reprendre(s, k, z => typ(z) === 'Artefact', 'Reprends un Artefact de ta défausse'); }
  if (E(x, 'momie', 1) && by?.x) { const t = ou(s, by.x.u); if (t) { dit(s, x, 1); immo(s, t.x, 1); perdre(s, t.x.u, 300, null); } }
  if (E(x, 'bennu', 1) && !s.once['re' + x.u] && !j[l][c] && !scelle(s, k)) { s.once['re' + x.u] = 1; const ca = reviens(); if (ca) { dit(s, x, 1); const o = inst(s, k, ca); if (la(s, k, 'sekhmet')) lienVu(s, k, 'k09'); else o.pv = 200; o.pret = s.actif !== k || o.pret; j[l][c] = o; ev(s, 'pose', { k, u: o.u, l, c }); } }
  if (E(x, 'apophis', 1) && !scelle(s, k)) { const ca = reviens(); if (ca) { dit(s, x, 1); enMainDe(s, k, ca); } } if (E(x, 'sinouhe', 1) && !s.once['ex' + x.u] && !scelle(s, k)) { s.once['ex' + x.u] = 1; const ca = reviens(); if (ca) { dit(s, x, 1); enMainDe(s, k, ca); } }
}

// ------------------------------------------------------------ l'arrivée
function inst(s, k, ca) {
  const v = V(ca), d = D[ca.n], m = s.j[k], x = { u: ca.u, n: ca.n, e: ca.e, pv: v.pv, max: v.pv, plus: 0, elan: 0, pret: false, fait: 0, fait0: 0, stun: 0, imm: 0, eq: [], m: 0, f: 0 };
  let p = 0; if (G(s, k, 'puma') && d.roy === 't') p += 100; if (G(s, k, 'inti') && d.roy === 'c') p += 100 * gm(s, k); if (G(s, k, 'la-louve') && d.type === 'Héros') p += 100; if (G(s, k, 'hikoboshi') && d.type === 'Monstre' && d.et <= 3) p += 100;
  if (a_(s, k, 'mama-ocllo', 2)) p += 200; if (G(s, 1 - k, 'thor') && d.et >= 4) p -= 100 * gm(s, 1 - k);
  x.max += p; x.pv = x.max; return x;
}
const royaume = (s, r) => { if (!s.verrou && s.terr !== r) { s.terr = r; ev(s, 'royaume', { r }); } };
const meilleurRoy = (s, k) => { let b = s.terr, t = -1; for (const r of ['c', 't', 'a']) { let n = 0; for (const x of pers(s, k)) if (D[x.n].roy === r) n += 2; for (const x of pers(s, 1 - k)) if (D[x.n].roy === r) n -= 2; if (n > t) { t = n; b = r; } } return b; };
function surCase(s, k, ca, l, c, pv) { const x = inst(s, k, ca); if (pv) x.pv = Math.min(pv, x.max); s.j[k][l][c] = x; ev(s, 'pose', { k, u: x.u, l, c }); arrivee(s, k, l, c); return x; }
function arrivee(s, k, l, c) {
  const x = s.j[k][l][c], j = s.j[k], adv = 1 - k;
  if (a_(s, k, 'inti', 3) && her(x)) x.pret = true; if (l === 'front' && sout(s, k, c).some(b => b.n === 'eikthyrnir' || b.n === 'mercure')) x.pret = true; if (E(x, 'camille', 1) || j.caval) x.pret = true; if (G(s, k, 'eikthyrnir') && !j.prem) x.pret = true; j.prem = 1;
  if (V(x).ef.length < 1) return; const W = pers(s, adv);
  if (E(x, 'imhotep', 1)) { const b = pers(s, k).filter(y => y.pv < y.max); if (b.length) { dit(s, x, 1); const z = unPerso(s, k, b, 'Qui regagne 400 PV ?', y => Math.min(400, y.max - y.pv) + y.pv * .01); soin(s, k, z.x, 400); } }
  if (E(x, 'setne', 1) && !scelle(s, k)) { const d = s.j[adv].def, l0 = d.filter(z => typ(z) === 'Artefact'); if (l0.length) { dit(s, x, 1); const z = uneCarte(s, k, l0, 'Vole un Artefact', valC, { zone: 'defausse' }); d.splice(d.indexOf(z), 1); enMainDe(s, k, z); } }
  if (E(x, 'djedi', 2)) { const z = W.filter(mon); if (z.length) { dit(s, x, 2); immo(s, unPerso(s, k, z, 'Quel Monstre immobiliser pendant deux tours ?', y => vaut(s, y)).x, 2); } }
  if (E(x, 'muki', 1)) { dit(s, x, 1); if (choix(s, k, { genre: 'bouton', q: 'Le marché de Muki', o: ['p', 'm'], t: ['Ajouter 1 Ferveur à ta réserve', 'L’adversaire en perd 2'] }, v => v === 'm' ? s.j[adv].res >= 2 ? 1 : 0 : .5) === 'm') vider(s, adv, 2); else gagner(s, k, 1); }
  if (E(x, 'huatyacuri', 1) && s.j[adv].main.length > j.main.length) { dit(s, x, 1); pioche(s, k, 2); } if (E(x, 'inti', 1)) { dit(s, x, 1); gagner(s, k, 3); } if (E(x, 'susanoo', 1)) { dit(s, x, 1); chaos(s, k); } if (E(x, 'huginn', 1)) { dit(s, x, 1); pioche(s, k, 1); }
  if (E(x, 'eikthyrnir', 1) && !s.verrou) { dit(s, x, 1); unRoyaume(s, k); } if (E(x, 'hervor', 1)) { dit(s, x, 1); chercher(s, k, z => typ(z) === 'Artefact', 'Prends un Artefact dans ton deck'); } if (E(x, 'brynhild', 1)) { dit(s, x, 1); reprendreDernier(s, k); }
  if (E(x, 'tyr', 1) && W.some(y => !y.imm && !y.statue) && x.pv > 400) { const z = unPerso(s, k, W.filter(y => !y.imm && !y.statue), 'Perdre 400 PV pour immobiliser qui, pendant deux tours ?', y => vaut(s, y) - 700, { libre: 1, non: 'Garder ses PV' }); if (z) { dit(s, x, 1); x.pv -= 400; ev(s, 'perd', { u: x.u, n: 400 }); immo(s, z.x, 2); } }
  if (E(x, 'lemure', 1)) { const z = s.j[adv].front.filter(Boolean); if (z.length) { dit(s, x, 1); const t = unPerso(s, k, z, 'Qui hanter ?', y => V(y).att.at(-1)[2]); t.x.mal = (t.x.mal || 0) + 300; } }
  if (E(x, 'enee', 2)) reprendre(s, k, z => typ(z) === 'Artefact', 'Reprends un Artefact de ta défausse'); if (E(x, 'mercure', 2)) { const z = hasard(s, adv); if (z) { dit(s, x, 2); enMainDe(s, k, z); } } if (E(x, 'pluton', 3) && !s.verrou) { dit(s, x, 3); unRoyaume(s, k, ['c', 'a']); }
}

// ------------------------------------------------------------ les déplacements
function permuter(s, k, l, c, m, d, force) {      // échange deux cases d'un même camp
  const j = s.j[k], x = j[l][c], y = j[m][d]; if ((l === m && c === d) || (!x && !y)) return; j[l][c] = y; j[m][d] = x; ev(s, 'bouge', { k, a: x?.u, b: y?.u }); if (x) aBouge(s, k, m, d, force); if (y && s.fini == null) { const t = ou(s, y.u); if (t) aBouge(s, k, t.l, t.c, force); }
}
function aBouge(s, k, l, c, force) {
  const x = s.j[k][l][c], adv = 1 - k; if (!x) return; const v = q_(s, adv, 'susanoo', 2); if (v) { perdre(s, x.u, 100 * mul(v), { k: adv }); if (!ou(s, x.u)) return; } if (G(s, adv, 'susanoo') && !force) { perdre(s, x.u, 100 * gm(s, adv), { k: adv }); if (!ou(s, x.u)) return; }
  if (s.actif === k) { const j = s.j[k]; if (G(s, k, 'raiju') && !j.dej.orage) { j.dej.orage = 1; const f = s.j[adv].front[c]; if (f) perdre(s, f.u, 100, { k }); } if (s.tc?.n === 'yoru-no-osukuni' && s.tc.e > 0 && s.tc.k === k) x.brume = s.tc.e > 1 ? 200 : 100; }
  { const h = eqs(x, 'hagoromo'); if (h && !x.m) x.brume = Math.max(x.brume || 0, X.robe[h.e]); if (!x.m) for (const t of pers(s, k)) if (t.n === 'tsukuyomi' && eqs(t, 'magatama') && sien(t, 'magatama')) { soin(s, k, x, X.lune); break; } }
  if (x.m || muet(s, k) || !ou(s, x.u)) { x.m = 1; return; } x.m = 1; x.m2 = a_(s, k, 'tsukuyomi', 2) ? 2 : 1; for (let q = 0; q < x.m2; q++) mirage(s, k, l, c, x);
}
function mirage(s, k, l, c, x) {
  const adv = 1 - k, a = s.j[adv], j = s.j[k]; if (s.fini != null || j[l][c] !== x) return;
  if (E(x, 'raiju', 1)) { dit(s, x, 1); const n = 200 + (duo(s, k, 'raiju', 'thor') ? 100 : 0); for (const m of ['back', 'front']) if (a[m][c]) perdre(s, a[m][c].u, n, { k, x }); } if (l === 'back' && x.n === 'raiju' && a.front[c]) perdre(s, a.front[c].u, 100, { k, x });
  if (E(x, 'kitsune', 1) || E(x, 'abe-no-seimei', 3)) x.ill = (x.ill || 0) + 1; if (E(x, 'orihime', 1) && j.front[c]) { dit(s, x, 1); soin(s, k, j.front[c], 300); } if (E(x, 'susanoo', 1)) { dit(s, x, 1); chaos(s, k); } if (eqs(x, 'kusanagi')) x.fauche = 1;
}
const casesAdv = (s, k) => { const W = []; for (const l of L2) for (let c = 0; c < 3; c++) { const x = s.j[1 - k][l][c]; if (x && !stable(s, x)) W.push([l, c, x]); } return W; };
function chaos(s, k) {                   // échange de place deux personnages adverses
  const adv = 1 - k, W = casesAdv(s, k); if (W.length < 2) return; let b = null;
  if (s.auto[k]) { let t = -Infinity; for (let i = 0; i < W.length; i++) for (let q = i + 1; q < W.length; q++) { const z = sim(s); permuter(z, adv, W[i][0], W[i][1], W[q][0], W[q][1], true); const v = note(z, k); if (v > t) { t = v; b = [W[i][2].u, W[q][2].u]; } } }
  else { const u = choix(s, k, { genre: 'perso', q: 'Échange deux personnages adverses : le premier', o: W.map(z => z[2].u) }); b = [u, choix(s, k, { genre: 'perso', q: 'Et le second', o: W.map(z => z[2].u).filter(z => z !== u), deja: u })]; }
  const p = ou(s, b[0]), q = ou(s, b[1]); permuter(s, adv, p.l, p.c, q.l, q.c, true);
}
function danse(s, k, n, lie) {       // le Tambour : deux personnages adverses échangent leur place
  const adv = 1 - k, W = casesAdv(s, k), av = {}; for (const [l, c, x] of W) av[x.u] = l + c; if (W.length < 2) { if (W.length) perdre(s, W[0][2].u, n, { k }); return; }
  chaos(s, k); for (const [, , x] of W) { const t = ou(s, x.u); if (!t || t.l + t.c === av[x.u]) continue; if (lie) immo(s, x, 1); perdre(s, x.u, n, { k }); }
}
function deplacerAdv(s, k) { const W = casesAdv(s, k); if (!W.length) return; const adv = 1 - k, u = choix(s, k, { genre: 'perso', q: 'Déplace un personnage adverse', o: W.map(z => z[2].u) }), t = ou(s, u), o = []; for (const [l, c] of versOu(s, adv, t.l, t.c)) if (!s.j[adv][l][c] || !stable(s, s.j[adv][l][c])) o.push(l + c); if (!o.length) return; const r = choix(s, k, { genre: 'case', q: 'Vers quelle case ?', o, camp: adv }, s.auto[k] ? parNote(s, k, (z, r) => permuter(z, adv, t.l, t.c, r.slice(0, -1), +r.at(-1), true)) : null); permuter(s, adv, t.l, t.c, r.slice(0, -1), +r.at(-1), true); }
export function coutBouge(s, k, x) {
  const j = s.j[k]; if (j.libre || eqs(x, 'hagoromo') || (E(x, 'raiju', 2) && !j.dej['r' + x.u]) || (mon(x) && a_(s, k, 'abe-no-seimei', 2)) || duo(s, k, 'tsukuyomi', 'susanoo')) return 0; if (G(s, k, 'tsukuyomi') && j.tours % 2) return 0;
  let cr = (a_(s, k, 'mercure', 1) ? 1 : 0) + (a_(s, k, 'tsukuyomi', 1) ? 1 : 0) + (a_(s, k, 'orihime', 2) ? 1 : 0) + (G(s, k, 'amaru') ? 1 : 0); if (s.tc?.n === 'yoru-no-osukuni') cr += s.tc.e > 1 && s.tc.k === k ? 2 : 1; if ((j.dej.mv || 0) < cr) return 0; return V(x).dep + (G(s, 1 - k, 'jorogumo') ? 1 : 0) + (eqs(x, 'kanabo') && !sien(x, 'kanabo') ? 1 : 0);
}
// Les cases où ce personnage peut aller. En soutien, il lui faut un guerrier devant : son propre départ peut laisser la colonne vide.
export const versOu = (s, k, l, c) => { const o = [], j = s.j[k]; for (const m of L2) for (let d = 0; d < 3; d++) { if (m === l && d === c) continue; const y = j[m][d]; if (y?.statue) continue; if (m === 'back' && !y && !(j.front[d] && !(l === 'front' && d === c))) continue; o.push([m, d]); } return o; };
export const peutBouger = (s, k, l, c) => { const x = s.j[k][l][c]; return !!x && (!x.bo || !!s.j[k].libre) && !fixe(s, k, l, c) && coutBouge(s, k, x) <= dispo(s.j[k]); };
function bouger(s, k, de, vers) { const j = s.j[k], x = j[de[0]][de[1]], n = coutBouge(s, k, x); if (n === 0 && !j.libre) { if (E(x, 'raiju', 2) && !j.dej['r' + x.u] && !eqs(x, 'hagoromo')) j.dej['r' + x.u] = 1; else j.dej.mv = (j.dej.mv || 0) + 1; } payer(s, k, n); x.bo = 1; permuter(s, k, de[0], de[1], vers[0], vers[1]); }

// ------------------------------------------------------------ l'attaque
const forte = (x, i) => i === V(x).att.length - 1 && V(x).att.length > 1;
export function cibles(s, k, c, i) {     // colonnes et lignes que ce guerrier peut viser
  const x = s.j[k].front[c], a = s.j[1 - k], o = [[c, 'front']]; if (E(x, 'cerbere', 1) && forte(x, i)) return o; const adj = sout(s, k, c).some(b => b.n === 'pegase'), tout = !!eqs(x, 'fronde-d-ayar-cachi') || E(x, 'pegase', 2) || (G(s, k, 'pegase') && c === 1) || ((x.n === 'pegase' || x.n === 'eikthyrnir') && col2(s, k, 'pegase', 'eikthyrnir') === c);
  for (let d = 0; d < 3; d++) if (d !== c && (tout || (adj && Math.abs(d - c) === 1))) o.push([d, 'front']); if (E(x, 'yamato-takeru', 1) && a.back[c] && a.front[c]) o.push([c, 'back']); return o;
}
export const peutAttaquer = (s, k, c, i) => { const x = s.j[k].front[c]; if (!x || !x.pret || x.stun || x.statue || x.dort || x.repue || (i != null && !V(x).att[i])) return false; if (!x.fait) return i == null || coutAtt(s, k, c, i) <= dispo(s.j[k]); return !!x.bis && !i; };
function frapper(s, k, c, i, cc, li, o = {}) {
  const adv = 1 - k, j = s.j[k], a = s.j[adv], x = j.front[c], bis = x.bis && x.fait; if (!o.gratuit && !bis) payer(s, k, coutAtt(s, k, c, i)); x.fait++; x.fait0 = 1; if (x.rab && !bis) { x.rab = 0; x.fait = 0; } if (bis) x.bis = 0; else if (E(x, 'tyr', 3) && !o.gratuit) x.bis = 1;
  ev(s, 'attaque', { k, u: x.u, c, cc, l: li, nom: V(x).att[i][0], fort: forte(x, i) });
  const ca = eqs(x, 'casque-de-pluton'), casq = ca && ca.e > 1 && !ca.f, ig = eqs(x, 'tyrfing')?.e > 1 || !!eqs(x, 'gram') || casq || (E(x, 'tyr', 2) && fureur(s, k, x)) || x.n === 'wi-pluton', dir = (E(x, 'kuntur', 1) && forte(x, i)) || (j.aile === s.tour && x.n !== 'kuntur');
  if (E(x, 'apophis', 2)) { dit(s, x, 2); vider(s, adv, 2); } if (E(x, 'harpie', 1)) gagner(s, k, vider(s, adv, 1)); if (E(x, 'pegase', 1) && !s.once['mu' + x.u]) { s.once['mu' + x.u] = 1; dit(s, x, 1); pioche(s, k, 2); }
  const large = E(x, 'cerbere', 1) && forte(x, i), kus = eqs(x, 'kusanagi'); let cols = [cc]; if (large) cols = [0, 1, 2]; else if (x.fauche && !dir) cols = [cc, ...[0, 1, 2].filter(d => d !== cc)]; const by = { k, x, ban: eqs(x, 'tyrfing')?.e > 1 || E(x, 'ammit', 2) };
  let touche = 0, tue = 0, prem = null, stop = false; const bonus = o.plus || 0;
  for (const d of cols) {
    if (s.fini != null || j.front[c] !== x || stop) break; const l0 = li === 'back' && d === cc ? 'back' : 'front'; let y = a[l0][d] || (l0 === 'front' ? a.back[d] : a.front[d]), ly = y && (a.front[d] === y ? 'front' : 'back'), dd = d;
    const ru = a.rug && ou(s, a.rug); if (ru && ru.k === adv) { ev(s, 'echec', { u: ru.x.u, nom: 'Rugissement' }); continue; }
    if (dir) { touche += blesserLp(s, adv, Math.max(0, degats(s, k, c, i, null, undefined, null, d) + bonus - (x.n === 'kuntur' ? 0 : 300)), true); continue; }
    const g = a.porte && q_(s, adv, 'cerbere', 1); if (g) { y = g; const t = ou(s, g.u); ly = t.l; dd = t.c; perdre(s, x.u, 300 * mul(g), { k: adv, x: g }); if (j.front[c] !== x) break; }
    if (a.piege.includes(d) && !g) { a.piege.splice(a.piege.indexOf(d), 1); ev(s, 'piege', { u: x.u, nom: 'Le piège du Gardien' }); perdre(s, x.u, 500, { k: adv }); if (j.front[c] !== x) break; } if (a.trap.includes(d)) { a.trap.splice(a.trap.indexOf(d), 1); ev(s, 'piege', { u: x.u, nom: 'La Fosse' }); mort(s, { k, l: 'front', c, x }, { k: adv }); break; }
    if (y && !her(x) && (E(y, 'brynhild', 2) || col2(s, adv, 'sigurd', 'brynhild') === dd)) { ev(s, 'echec', { u: y.u, nom: 'Seuls les Héros passent' }); continue; }
    if (y && j.main.length) { let n = (E(y, 'griffon', 1) ? 1 : 0) + (col2(s, adv, 'djedi', 'griffon') === dd ? 1 : 0); if (n) { dit(s, y.n === 'griffon' ? y : q_(s, adv, 'griffon', 1), 1); forcer(s, k, n); } }
    let n = degats(s, k, c, i, y, undefined, null, dd) + bonus; if (d !== cc && !large && kus && kus.e !== 1) n = Math.ceil(n / 200) * 100;
    if (!y) { touche += blesserLp(s, adv, n, true); continue; }
    if (a.retour) { ev(s, 'renvoi', { u: y.u }); perdre(s, x.u, n, { k: adv }); continue; }
    if (eqs(y, 'peau-du-lion-de-nemee') && sien(y, 'peau-du-lion-de-nemee') && !forte(x, i)) { ev(s, 'echec', { u: y.u, nom: 'La lame glisse' }); continue; }
    if (y.n === 'yamato-takeru' && eqs(y, 'kusanagi') && sien(y, 'kusanagi') && !s.once['ep' + y.u] && choix(s, adv, { genre: 'bouton', q: `Renvoyer à ${D[x.n].nom} ses ${n} dégâts ? Une seule fois par combat.`, o: [1, 0], t: ['Renvoyer', 'Pas maintenant'] }, v => v ? (n >= 300 ? 1 : -1) : 0)) { s.once['ep' + y.u] = 1; ev(s, 'renvoi', { u: y.u }); perdre(s, x.u, n, { k: adv, x: y }); continue; }
    const cq = eqs(y, 'casque-de-pluton'); const c0 = cq && (cq.e === 1 ? 2 : 1); if (cq && (cq.g ?? c0) > 0) { cq.g = (cq.g ?? c0) - 1; ev(s, 'echec', { u: y.u, nom: 'Invisible' }); continue; }
    if (y.ill > 0) { const l = pers(s, adv).filter(q => q !== y).concat(y.n === 'abe-no-seimei' ? pers(s, k).filter(q => q !== x) : []); y.ill--; const z = unPerso(s, adv, l, `${D[y.n].nom} dévie l'attaque vers…`, q => pers(s, k).includes(q) ? 5000 + vaut(s, q) : q.pv); if (z) { ev(s, 'illusion', { u: y.u, vers: z.x.u }); if (z.k === k) { perdre(s, z.x.u, n, { k: adv, x: y }); continue; } y = z.x; ly = z.l; dd = z.c; } }
    prem ||= y; const perce = E(x, 'ayar-cachi', 1) && soleil(s, k); let r = n;
    for (const m of ly === 'front' ? ['front', 'back'] : ['back']) {
      const z = a[m][dd]; if (!z || (z !== y && m === 'front')) continue; if (z !== y && !perce && r <= 0) break; if (z !== y && perce) { if (j.front[c] !== x) break; r = degats(s, k, c, i, z) + bonus; } if (inv(s, adv, m, dd, z)) { ev(s, 'echec', { u: z.u, nom: 'Hors d’atteinte' }); r = 0; break; }
      const p = ig ? 0 : prot(s, adv, m, dd, z); const w = r > 0 ? (p > 0 ? Math.max(Math.min(100, r), r - p) : r - p) : 0, av = z.pv; z.pv = Math.max(0, z.pv - w); z.dort = 0; r = w - av; ev(s, 'touche', { u: z.u, n: w, fort: forte(x, i) });
      if (z.pv <= 0) { if (G(s, k, 'ayar-cachi')) r += 200; const av0 = a[m][dd]; mort(s, { k: adv, l: m, c: dd, x: z }, by); if (a[m][dd] === av0) r = -1; else tue++; }
      else { r = -1; if (apres(s, k, c, x, adv, m, dd, z, i, j.front[c] === x)) stop = true; }
      if (r < 0 && !perce) break;
    }
    if (r > 0 && !a_(s, adv, 'yacana', 1) && li !== 'back') touche += blesserLp(s, adv, r, true);
  }
  if (s.fini != null || j.front[c] !== x) return; x.fauche = 0; if (ca) ca.f = 1; x.deja = 1; x.mal = 0;
  if (touche > 0) { if (E(x, 'kuntur', 2)) pioche(s, k, 1); if (G(s, k, 'kuntur') && !j.dej.pri) { j.dej.pri = 1; gagner(s, k, 1); } if (G(s, adv, 'meduse')) immo(s, x, 1); if (G(s, adv, 'draugr')) perdre(s, x.u, 100, { k: adv }); } if (!ou(s, x.u)) return;
  if (E(x, 'yamata-no-orochi', 1)) { const z = unPerso(s, k, pers(s, adv).filter(q => q !== prem), 'Une autre tête mord qui ?', y => (y.pv <= 200 * mul(x) ? 9999 : 0) + vaut(s, y)); if (z) { dit(s, x, 1); perdre(s, z.x.u, 200 * mul(x), by); } }
  let vo = E(x, 'thor', 1) ? 200 * mul(x) + (duo(s, k, 'raiju', 'thor') ? 100 : 0) : 0; for (const b of sout(s, k, c)) if (b.n === 'thor') vo += 100 * mul(b); if (vo) for (const d of [cc - 1, cc + 1]) if (a.front[d]) perdre(s, a.front[d].u, vo, by);
  if (x.n === 'hercule') { const b = j.back[c]; if (b) { if (V(x).r >= 4) soin(s, k, b, 200 * mul(x)); else if (!tue && prem) perdre(s, b.u, 200, null); } }
  if (eqs(x, 'fronde-d-ayar-cachi') && sien(x, 'fronde-d-ayar-cachi') && a.back[cc]) perdre(s, a.back[cc].u, X.ravin, by);
  if (eqs(x, 'tyrfing') && !tue && !sien(x, 'tyrfing')) perdre(s, x.u, 200, null); if (x.gram === s.tour && !j.dej['gr' + x.u] && ou(s, x.u)) { j.dej['gr' + x.u] = 1; x.fait = 0; x.gratis = s.tour; } else x.gratis = 0; if (a.feu && ou(s, x.u)) perdre(s, x.u, 200, { k: adv }); if (E(x, 'hikoboshi', 2)) x.f = 0; if ((E(x, 'thor', 3) || E(x, 'wi-thor', 2)) && tue && !j.dej['mar' + x.u]) { j.dej['mar' + x.u] = 1; dit(s, x, x.n === 'thor' ? 3 : 2); x.fait = 0; }
}
function apres(s, k, c, x, adv, m, d, z, i, vivant) {   // la cible a survécu
  if (eqs(x, 'kanabo')?.e > 1) z.mal = (z.mal || 0) + 200; if (E(x, 'meduse', 1) && forte(x, i)) immo(s, z, 1); const S = sout(s, k, c); if (S.some(b => b.n === 'meduse')) z.mal = (z.mal || 0) + 100; if (E(x, 'jormungandr', 2)) z.ven = 300 * mul(x);
  if (E(z, 'geant-de-tiwanaku', 2) && z.f < 5) { z.f++; z.plus += 100 * mul(z); } if (E(z, 'pachacamac', 2)) { dit(s, z, 2); tousPerd(s, k, 100 * mul(z), { k: adv, x: z }, 'front'); }
  if (vivant && ou(s, x.u)) { let e = 0; if (E(z, 'yamato-takeru', 2)) e += 200; if (m === 'front') for (const b of sout(s, adv, d)) if (b.n === 'yamato-takeru') e += 100; if (E(z, 'meduse', 2)) immo(s, x, 1); if (e) perdre(s, x.u, e, { k: adv, x: z }); }
  if ((E(x, 'kappa', 1) || S.some(b => b.n === 'susanoo')) && m === 'front' && s.j[adv].back[d] && s.j[adv].front[d] === z && !stable(s, z)) permuter(s, adv, 'front', d, 'back', d, true);
}

// ------------------------------------------------------------ Artefacts, coûts, sacrifices
const PVE = { ankh: X.ankhPV, magatama: [200, 300, 200], hagoromo: X.robePV };
function poserEq(s, k, x, q0, passe) {
  const q = { u: q0.u, n: q0.n, e: q0.e }; if (eqs(x, q.n) || loi(s) === 'thor') { s.j[k].def.push(nue(q)); return; } x.eq.push(q); const adv = 1 - k, pv = PVE[q.n]; if (pv) { x.max += pv[q.e]; x.pv += pv[q.e]; } ev(s, 'equipe', { u: x.u, q: q.n, qu: q.u }); if (passe) return; pioche(s, k, 1);
  if (q.n === 'tambour-de-huatyacuri') danse(s, k, X.tambour[q.e] + (sien(x, q.n) ? X.danse : 0), sien(x, q.n));
  if (q.n === 'mjollnir') tousPerd(s, adv, X.tonnerre[q.e] + (sien(x, 'mjollnir') ? X.tonnerreThor : 0), { k, x }, 'front'); if (q.n === 'caducee-de-mercure' && q.e !== 1) { const t = ou(s, x.u); q.c = t && t.c === 1 ? choix(s, k, { genre: 'colonne', q: 'Quelle colonne profite aussi de son bonus ?', o: [0, 2], camp: k }, c => s.j[k].front[c] ? 1 : 0) : 1; if (q.c === 1) q.c = 0; }
}
export const coutC = (s, k, ca) => {
  if (ca.gra === s.tour) return 0; const d = D[ca.n], j = s.j[k]; let n = V(ca).cout - (ca.red || 0);
  if (d.type === 'Divinité') { let l = 0; for (const x of pers(s, k)) { const q = eqs(x, 'livre-de-thot'); if (q) l = Math.max(l, q.e === 1 ? 2 : 1); } n -= l; if (G(s, 1 - k, 'geant-de-tiwanaku')) n++; if (col2(s, k, 'manco-capac', 'mama-ocllo') >= 0) n -= 2; if (duo(s, k, 'huginn', 'eikthyrnir')) n--; }
  if (d.type === 'Artefact') { if (n > 1 && a_(s, k, 'setne', 2)) n--; if (G(s, k, 'fafnir')) n--; if (G(s, 1 - k, 'abe-no-seimei')) n++; if (G(s, k, 'hervor') && !j.art1) n = 0; } return Math.max(0, n); };
export const coutPose = (s, k, ca, l) => { const n = coutC(s, k, ca), j = s.j[k]; return n > 0 && l === 'back' && perso(ca.n) && G(s, k, 'mama-ocllo') && j.fil < 3 && !j.dej.fil ? n - 1 : n; };
export const sacN = (s, k, ca) => ca.gra === s.tour ? 0 : Math.max(0, V(ca).sac - (ca.sm || 0) - (D[ca.n].type === 'Divinité' && a_(s, k, 'manco-capac', 1) ? 1 : 0));
export const sacV = x => E(x, 'scarabee-sacre', 1) ? 2 : 1, dispo = j => j.ferv + j.res;
const enMain = (s, k, u) => { const m = s.j[k].main, i = m.findIndex(c => c.u === u); return i < 0 ? null : m.splice(i, 1)[0]; };
function sacrifier(s, k, u) {
  const t = ou(s, u), j = s.j[k]; if (!t) return; j[t.l][t.c] = null; ev(s, 'sacrifice', { u, k }); (D[t.x.n].wi ? j.tart : j.def).push(nue(t.x)); quitter(s, k, t.x); if (!D[t.x.n].wi) outre(s, k, t.l, t.c, t.x, null); const so = q_(s, k, 'sobek', 1); if (so && so.u !== u) soin(s, k, so, 300 * mul(so));
  if (G(s, k, 'scarabee-sacre') && !j.dej.sac) { j.dej.sac = 1; gagner(s, k, 1); } if (G(s, k, 'sobek')) soinLp(s, k, 100 * gm(s, k)); if (G(s, k, 'yamata-no-orochi') && !j.dej.fille) { j.dej.fille = 1; const z = unPerso(s, k, s.j[1 - k].front.filter(Boolean), 'Quel guerrier adverse perd des PV ?', y => -y.pv); if (z) perdre(s, z.x.u, 100 * gm(s, k), { k }); }
}
const annule = (s, k) => {                // le Gardien Abe no Seimei annule un Artefact
  const W = s.j[1 - k]; if (W.sceau) { W.sceau = 0; ev(s, 'annule', { k }); return true; } return false;
};

// ------------------------------------------------------------ Rituels : rejouer un moment du mythe pour appeler la variante « Et si »
// Un Rituel se pose face visible. Quand sa scène a lieu, au plus tôt au tour suivant, il transforme le Prime de son personnage. La scène remplace les sacrifices.
const prime = (c, co) => c.n === co && V(c).r === 5;
export function scene(s, k, n) {         // la scène du mythe est-elle rejouée ?
  const j = s.j[k], a = s.j[1 - k];
  switch (D[n].comp) {
    case 'pluton': return s.terr === 'c'; case 'thor': return j.def.some(z => z.n === 'mjollnir') || a.def.some(z => z.n === 'mjollnir'); case 'sekhmet': return s.nb[k] >= 3; case 'tsukuyomi': return s.tour > 2 && (s.tombe || 0) < s.tour - 1;
    case 'pachacamac': { const vu = {}; for (const z of [...j.main, ...pers(s, k)]) if ((vu[z.n] = (vu[z.n] || 0) + 1) > 1) return true; return false; }
  } return false;
}
// Pourquoi ce Rituel ne peut pas être posé. Une réponse vide : il peut l'être.
export function rituelVain(s, k, n) { const j = s.j[k], co = D[n].comp; if (j.rit) return 'Un seul Rituel posé à la fois : accomplis d’abord l’autre'; return [...j.main, ...j.deck, ...pers(s, k)].some(z => prime(z, co)) ? '' : `${D[co].nom} Prime n’est ni dans ton deck, ni dans ta main, ni sur ton plateau`; }
function poserRituel(s, k, u) {
  const j = s.j[k], ca = enMain(s, k, u), co = D[ca.n].comp; payer(s, k, coutC(s, k, ca)); if (j.rit) j.def.push(nue(j.rit)); j.rit = { ...nue(ca), t: s.tour }; ev(s, 'rituel', { k, n: ca.n, u: ca.u });
  if (!j.main.some(z => prime(z, co)) && !pers(s, k).some(z => prime(z, co))) { const i = j.deck.findIndex(z => prime(z, co)); if (i >= 0) { const [z] = j.deck.splice(i, 1); enMainDe(s, k, z); } }
}
// Toutes les façons d'accomplir le Rituel posé : ci, le Prime du plateau ; cu, celui de la main, sur la case l, c.
export function accomplissements(s, k) {
  const j = s.j[k], o = [], R = j.rit; if (!R || s.actif !== k || s.fini != null || s.tour <= R.t || !scene(s, k, R.n)) return o; const co = D[R.n].comp, f = D[R.n].offre, di = dispo(j);
  if (di >= f) for (const x of pers(s, k)) if (prime(x, co)) o.push({ t: 'y', ci: x.u });
  for (const c of j.main) if (prime(c, co)) { if (coutC(s, k, c) + f <= di) for (const [l, d] of libres(s, k)) o.push({ t: 'y', cu: c.u, l, c: d }); break; }
  return o;
}
// Ce qu'il manque au Rituel posé, en une phrase. Une réponse vide : il peut être accompli.
export function rituelManque(s, k) {
  const j = s.j[k], R = j.rit; if (!R) return ''; const d = D[R.n], co = d.comp, f = d.offre, di = dispo(j); if (s.tour <= R.t) return 'Il pourra être accompli à ton prochain tour'; if (!scene(s, k, R.n)) return 'Le moment du mythe n’est pas encore rejoué';
  if (pers(s, k).some(x => prime(x, co))) return di >= f ? '' : `Il te manque ${f - di} Ferveur`; const c = j.main.find(z => prime(z, co)); if (!c) return `${D[co].nom} Prime n’est ni dans ta main, ni sur ton plateau`; const n = coutC(s, k, c) + f; if (n > di) return `Il te manque ${n - di} Ferveur`; return libres(s, k).length ? '' : 'Aucune case libre pour sa variante';
}
function accomplir(s, k, a) {
  const j = s.j[k], R = j.rit, d = D[R.n], w = d.var, adv = 1 - k; let x, t;
  if (a.ci) { payer(s, k, d.offre); t = ou(s, a.ci); const v = t.x; x = inst(s, k, { u: v.u, n: w, e: 0 }); Object.assign(x, { pret: v.pret, fait: v.fait, fait0: v.fait0, plus: v.plus, bo: v.bo }); for (const q of v.eq) { if (q.n === 'gleipnir') { s.j[adv].def.push(nue(q)); continue; } x.eq.push(q); const p = PVE[q.n]; if (p) { x.max += p[q.e]; x.pv += p[q.e]; } } }
  else { const c = enMain(s, k, a.cu); payer(s, k, coutC(s, k, c) + d.offre); x = inst(s, k, { u: c.u, n: w, e: 0 }); t = !j[a.l][a.c] && permis(s, k, a.l, a.c) ? a : (([l, c]) => ({ l, c }))(libres(s, k)[0]); }
  j.rit = null; j.wi = (j.wi || 0) + 1; monde(s, k, x, t.l, t.c);
}
function monde(s, k, x, l, c) {          // une variante arrive : sa loi s'impose aux deux camps, puis son effet d'arrivée
  const w = x.n, adv = 1 - k; s.j[k][l][c] = x; s.lois = [...(s.lois || []), { n: D[w].de, u: x.u, k }]; ev(s, 'variante', { k, u: x.u, n: w, l, c });
  if (loi(s) === 'thor') for (const q of [0, 1]) for (const y of pers(s, q)) { for (const e of y.eq) { if (PVE[e.n]) { y.max -= PVE[e.n][e.e]; y.pv = Math.max(100, Math.min(y.pv, y.max)); } if (e.n === 'gleipnir') y.stun = y.lie = 0; (e.n === 'gleipnir' ? s.j[1 - q] : s.j[q]).def.push(nue(e)); } y.eq = []; }
  const by = { k, x };
  switch (w) {
    case 'wi-pluton': { const l = pers(s, adv).filter(y => V(y).niv <= 6 && !sansBan(y)); if (l.length) { dit(s, x, 1); mort(s, unPerso(s, k, l, 'Qui devient une constellation ?', y => vaut(s, y)), by, { ban: 1, force: 1 }); } break; }
    case 'wi-thor': dit(s, x, 1); tousPerd(s, adv, 300, by, 'front'); break;
    case 'wi-sekhmet': dit(s, x, 1); for (const y of pers(s, adv)) if (y.pv < y.max) perdre(s, y.u, 300, by); break;
    case 'wi-tsukuyomi': dit(s, x, 1); for (const y of pers(s, k)) soin(s, k, y, 500); pioche(s, k, 1); break;
    case 'wi-pachacamac': dit(s, x, 1); if (choix(s, k, { genre: 'bouton', q: 'Quel visage montre-t-il ?', o: [0, 1], t: ['La terre : chaque guerrier adverse perd 300 PV', 'L’oracle : pioche deux cartes'] }, v => v ? 2 - s.j[k].main.length * .4 : s.j[adv].front.filter(Boolean).length)) pioche(s, k, 2); else tousPerd(s, adv, 300, by, 'front'); break;
  }
}
const mirages = (s, k) => { for (const x of pers(s, k)) { const q = ou(s, x.u); if (q && !x.m) { x.m = 1; x.m2 = a_(s, k, 'tsukuyomi', 2) ? 2 : 1; if (!muet(s, k)) for (let i = 0; i < x.m2; i++) mirage(s, k, q.l, q.c, x); } } };

// ------------------------------------------------------------ Ultimes
const forteD = (s, k, y) => Math.max(...V(y).att.map(z => z[2])) + y.plus + (natif(s, k, y) ? 100 : 0);
function ultCibles(s, k, x) {             // null : pas de cible à choisir ; sinon la liste, éventuellement vide
  const adv = 1 - k, W = pers(s, adv).filter(y => !casque(y)), F = s.j[adv].front.filter(y => y && !casque(y)), v = V(x);
  switch (x.n) {
    case 'ammit': return W.filter(y => y.pv <= y.max / 2 && !sansBan(y)); case 'sobek': return F; case 'jorogumo': return W.length > 1 ? F : []; case 'abe-no-seimei': return libres(s, k).length ? W.filter(y => mon(y) && V(y).niv <= v.niv) : []; case 'susanoo': return W.filter(mon); case 'meduse': return W.filter(y => !div(y) && !y.statue); case 'hercule': case 'tyr': case 'sekhmet': return W;
    case 'mercure': return W.concat(pers(s, k).filter(y => y !== x)).filter(y => y.n !== 'mercure' && V(y).niv <= v.niv); case 'geant-de-tiwanaku': case 'ayar-cachi': case 'yamata-no-orochi': case 'tsukuyomi': return W;
  } return null;
}
export function ultPret(s, k, c) {
  const j = s.j[k], x = j.front[c]; if (!x || !V(x).ult || x.fait || !x.pret || x.stun || x.statue || x.dort || x.repue || dispo(j) < 6 || (V(x).r !== 5 && s.once['ul' + x.u])) return false; const l = ultCibles(s, k, x); if (l && !l.length) return false;
  if (D[x.n].wi) return x.n === 'wi-pluton' ? pers(s, 1 - k).some(y => V(y).niv <= V(x).niv && !sansBan(y)) : pers(s, 1 - k).length > 0;
  switch (x.n) { case 'fenrir': return fureur(s, k, x) && pers(s, 1 - k).length > 0; case 'pluton': return pers(s, 1 - k).some(y => y.n !== 'pluton' && V(y).niv <= V(x).niv && !sansBan(y)) || s.j[1 - k].def.some(y => perso(y.n) && y.n !== 'pluton' && V(y).niv <= V(x).niv); case 'brynhild': return j.def.some(z => z.u === j.dern) && libres(s, k).length > 0 && !scelle(s, k); case 'djedi': return j.def.some(z => perso(z.n)) && libres(s, k).length > 0 && !scelle(s, k); case 'inti': return libres(s, k).length > 0; case 'amaru': return j.res > 0; } return true;
}
const casque = x => x.n === 'pluton' && eqs(x, 'casque-de-pluton') && sien(x, 'casque-de-pluton');
function ultime(s, k, c) { s.ulti = k; try { ultime0(s, k, c); } finally { s.ulti = null; } }
function ultime0(s, k, c) {
  const adv = 1 - k, j = s.j[k], W = s.j[adv], x = j.front[c], m = mul(x), by = { k, x }; payer(s, k, 6); x.fait++; x.fait0 = 1; if (V(x).r !== 5) s.once['ul' + x.u] = 1; ev(s, 'ultime', { u: x.u, k, n: x.n, e: x.e, nom: V(x).ult[0] });
  const val = y => vaut(s, y), viser = (q, f = val) => unPerso(s, k, ultCibles(s, k, x), q, f, { an: 1 });
  switch (x.n) {
    case 'wi-pluton': { const t = unPerso(s, k, pers(s, adv).filter(y => V(y).niv <= V(x).niv && !sansBan(y)), 'Qui monte au ciel ?', val, { an: 1 }), n = V(t.x).niv; mort(s, t, by, { ban: 1, force: 1 }); gagner(s, k, n); break; }
    case 'wi-thor': tousPerd(s, adv, 700, by); break;
    case 'wi-sekhmet': for (let q = 0; q < 2; q++) { const n = s.nb[k]; tousPerd(s, adv, 500, by); if (s.fini != null || s.nb[k] === n) break; } break;
    case 'wi-tsukuyomi': tousPerd(s, adv, 300, by); for (const y of pers(s, adv)) if (!y.imm && !y.statue) y.dort = 1; ev(s, 'sommeil', { k: adv }); break;
    case 'wi-pachacamac': tousPerd(s, adv, 500, by); if (s.fini == null) chercher(s, k, () => true, 'Prends une carte dans ton deck'); break;
    case 'bennu': for (const y of j.front) if (y && y !== x) { if (y.fait) y.fait = 0; else y.rab = 1; } ev(s, 'elan', { k }); break;
    case 'ammit': { const t = viser('Quel cœur dévorer ?', y => y.pv + val(y)), n = t.x.pv; mort(s, t, by, { ban: 1, force: 1 }); soinLp(s, k, n); break; }
    case 'griffon': { const n = W.main.length, f = W.front.filter(y => y && !y.imm && !y.statue).length, r = choix(s, adv, { genre: 'bouton', q: 'Fuir ou se figer', o: ['d', 'i'], t: ['Défausser toute ta main', 'Tes guerriers sont immobilisés'] }, v => v === 'd' ? -n * 90 : -f * 260); if (r === 'd') while (W.main.length) { const c = W.main.pop(); W.def.push(nue(c)); ev(s, 'defausse', { k: adv, u: c.u, n: c.n, e: c.e }); } else for (const y of W.front) if (y) immo(s, y, 1); break; }
    case 'apophis': vider(s, adv, 99); W.moitie = 1; break;
    case 'djedi': for (let q = 0; q < 3; q++) { const l = j.def.filter(z => perso(z.n)); if (!l.length || !libres(s, k).length) break; const ca = uneCarte(s, k, l, 'Qui ramener, avec 300 PV ?', valC, { zone: 'defausse', libre: q > 0 }); if (!ca) break; const f = uneCase(s, k, `Où poser ${D[ca.n].nom} ?`, ca.n); j.def.splice(j.def.indexOf(ca), 1); surCase(s, k, ca, ...f, 300); } break;
    case 'sobek': { const t = viser('Qui entraîner sous l’eau ?'); W[t.l][t.c] = null; ev(s, 'part', { u: t.x.u, k: adv }); if (W.back[t.c]) s.att.push({ k: adv, c: t.c }); s.dif.push({ t: 'noye', k: adv, x: t.x, l: t.l, c: t.c, tour: s.tour + 4 }); break; }
    case 'sekhmet': { for (;;) { const l = pers(s, adv); if (!l.length || s.fini != null) break; const t = unPerso(s, k, l, `Qui perd ${500 * m} PV ?`, y => (y.pv <= 500 * m ? 9999 : 0) + val(y)); perdre(s, t.x.u, 500 * m, by); if (ou(s, t.x.u)?.x === t.x) break; } if (ou(s, x.u)) x.repue = 2; break; }
    case 'amaru': { const n = Math.min(8, j.res); vider(s, k, 99); tousPerd(s, adv, 100 * n, by); break; }
    case 'kuntur': j.aile = s.tour; ev(s, 'elan', { k }); break;
    case 'geant-de-tiwanaku': { const n = j.res + W.res; vider(s, k, 99); vider(s, adv, 99); for (const u of repartir(s, k, pers(s, adv), n, 99, `Répartis ${n} coups de ${100 * m} PV`, 100 * m)) perdre(s, u, 100 * m, by); break; }
    case 'ayar-cachi': for (const u of repartir(s, k, pers(s, adv), 4, 1, 'Jusqu’à quatre personnages perdent 500 PV', 500)) perdre(s, u, 500, by); break;
    case 'manco-capac': { const cc = choix(s, k, { genre: 'colonne', q: 'Plante ton bâton dans une colonne', o: [0, 1, 2].filter(q => j.bat[q] < m), camp: k }, q => (j.front[q] ? 2 : 0) + (j.back[q] ? 1 : 0)); if (cc != null) j.bat[cc] = m; ev(s, 'baton', { k, c: cc }); break; }
    case 'inti': for (let q = 0; q < 2; q++) { const vus = {}, l = j.deck.filter(z => typ(z) === 'Héros' && V(z).niv <= V(x).niv && !vus[z.n + z.e] && (vus[z.n + z.e] = 1)); if (!l.length || !libres(s, k).length) break; const ca = uneCarte(s, k, l, 'Quel Héros descend du Soleil ?', valC, { zone: 'deck', libre: 1 }); if (!ca) break; const f = uneCase(s, k, `Où poser ${D[ca.n].nom} ?`, ca.n); j.deck.splice(j.deck.indexOf(ca), 1); surCase(s, k, ca, ...f); } break;
    case 'pachacamac': { const v = m > 1 ? 2 : choix(s, k, { genre: 'bouton', q: 'Choisis un visage', o: [0, 1], t: ['La terre : chaque personnage adverse perd 300 PV', 'L’oracle : défausse deux cartes de la main adverse'], an: 1 }, v => v ? Math.min(2, W.main.length) * 150 : pers(s, adv).length * 200); if (v !== 1) tousPerd(s, adv, 300 * m, by); if (v) defausser(s, adv, 2, k); break; }
    case 'jorogumo': { const t = viser('Quel guerrier tirer par ses fils ?', y => forteD(s, adv, y)), d = forteD(s, adv, t.x), z = unPerso(s, k, pers(s, adv).filter(y => y !== t.x), `Qui ${D[t.x.n].nom} attaque-t-il ?`, y => (y.pv <= d ? 2000 : 0) + val(y)); if (z) { ev(s, 'pantin', { u: t.x.u, vers: z.x.u }); perdre(s, z.x.u, d, by); } break; }
    case 'raiju': j.front[c] = null; ev(s, 'part', { u: x.u, k }); if (j.back[c]) s.att.push({ k, c }); s.dif.push({ t: 'raiju', k, x, tour: s.tour + 2 }); break;
    case 'yamata-no-orochi': for (const u of repartir(s, k, pers(s, adv), 8, 3, `Huit morsures de ${200 * m} PV, trois au plus sur le même`, 200 * m)) perdre(s, u, 200 * m, by); break;
    case 'yamato-takeru': j.retour = 1; ev(s, 'elan', { k }); break;
    case 'abe-no-seimei': { const t = viser('Quel Monstre te servira ?'), f = uneCase(s, k, `Où poser ${D[t.x.n].nom} ?`, t.x.n); W[t.l][t.c] = null; if (t.l === 'front' && W.back[t.c]) s.att.push({ k: adv, c: t.c }); j[f[0]][f[1]] = t.x; t.x.pret = false; t.x.fait = 1; ev(s, 'pose', { k, u: t.x.u, l: f[0], c: f[1] }); break; }
    case 'susanoo': { const t = viser('Quel Monstre enivrer ?'); mort(s, t, by, { force: 1 }); chercher(s, k, z => typ(z) === 'Artefact', 'Prends un Artefact dans ton deck'); break; }
    case 'tsukuyomi': for (const y of pers(s, adv)) if (!y.imm && !y.statue) y.dort = 1; ev(s, 'sommeil', { k: adv }); break;
    case 'fafnir': for (const y of pers(s, adv)) { const l = y.eq.filter(q => q.n !== 'gleipnir'); y.eq = y.eq.filter(q => q.n === 'gleipnir'); for (const q of l) { if (PVE[q.n]) { y.max -= PVE[q.n][q.e]; y.pv = Math.max(100, Math.min(y.pv, y.max)); } poserEq(s, k, x, q, true); } } for (const q of j.def.filter(z => typ(z) === 'Artefact' && z.n !== 'gleipnir')) { if (eqs(x, q.n) || scelle(s, k)) continue; j.def.splice(j.def.indexOf(q), 1); poserEq(s, k, x, q, true); } break;
    case 'fenrir': { const cc = choix(s, k, { genre: 'colonne', q: 'Quelle colonne avaler ?', o: [0, 1, 2].filter(q => W.front[q] || W.back[q]), camp: adv, an: 1 }, q => (W.front[q] ? val(W.front[q]) + 100 : 0) + (W.back[q] ? val(W.back[q]) : 0)); for (const l of ['back', 'front']) { const y = W[l][cc]; if (y) mort(s, { k: adv, l, c: cc, x: y }, by, { force: 1 }); } break; }
    case 'jormungandr': for (const q of [adv, k]) for (const y of pers(s, q)) if (y !== x) { const n = Math.min(y.pv - 100, Math.ceil(y.pv / 200) * 100); if (n > 0) { y.pv -= n; ev(s, 'perd', { u: y.u, n }); } } break;
    case 'brynhild': { const i = j.def.findIndex(z => z.u === j.dern), q = j.vainq && ou(s, j.vainq), f = uneCase(s, k, `Où revient ${D[j.def[i].n].nom} ?`, j.def[i].n), [ca] = j.def.splice(i, 1); surCase(s, k, ca, ...f); if (q && q.k === adv) mort(s, q, by); break; }
    case 'sigurd': { const cc = choix(s, k, { genre: 'colonne', q: 'Où creuser la fosse, en secret ?', o: [0, 1, 2].filter(q => !j.trap.includes(q)), camp: k }, q => W.front[q] ? val(W.front[q]) : 0); if (cc != null) j.trap.push(cc); break; }
    case 'tyr': { const t = viser('Qui entraîner avec lui ?'); mort(s, t, by, { force: 1 }); if (ou(s, x.u)) { if (m > 1) { const n = Math.min(x.pv - 100, Math.ceil(x.pv / 200) * 100); if (n > 0) { x.pv -= n; ev(s, 'perd', { u: x.u, n }); } } else { const q = ou(s, x.u); mort(s, q, null, { force: 1 }); } } break; }
    case 'thor': { const mange = []; for (let q = 0; q < 2; q++) { const l = pers(s, k).filter(y => y !== x); if (!l.length) break; const t = unPerso(s, k, l, 'Qui manger ? Il revient au prochain tour', y => ou(s, y.u).l === 'back' ? 1 + (1 - y.pv / y.max) : -1, { libre: 1, non: 'Personne d’autre' }); if (!t) break; j[t.l][t.c] = null; mange.push(t.x.u); ev(s, 'part', { u: t.x.u, k }); s.dif.push({ t: 'boucs', k, x: t.x, l: t.l, c: t.c, tour: s.tour + 2 }); }
      const d = (400 + 300 * mange.length) * m; for (const e of [0, 1, 2]) { if (s.fini != null) break; let r = d; for (const l of L2) { const y = W[l][e]; if (!y || r <= 0) continue; if (inv(s, adv, l, e, y)) { r = 0; break; } const p = prot(s, adv, l, e, y), w = Math.max(Math.min(100, r), r - p), av = y.pv; y.pv = Math.max(0, y.pv - w); y.dort = 0; r = w - av; ev(s, 'touche', { u: y.u, n: w, fort: true }); if (y.pv <= 0) mort(s, { k: adv, l, c: e, x: y }, by); else r = 0; } if (r > 0 && !a_(s, adv, 'yacana', 1)) blesserLp(s, adv, r, true); } break; }
    case 'meduse': { const t = viser('Qui changer en statue ?'); t.x.statue = 1; ev(s, 'statue', { u: t.x.u }); break; }
    case 'cerbere': j.porte = 1; ev(s, 'elan', { k }); break;
    case 'enee': { for (;;) { const l = pers(s, k).filter(y => y !== x); if (!l.length) break; const t = unPerso(s, k, l, 'Qui reprendre en main ? Il reviendra sans rien coûter', y => y.pv < y.max * .7 ? 1 : -1, { libre: 1, non: 'C’est tout' }); if (!t) break; j[t.l][t.c] = null; ev(s, 'part', { u: t.x.u, k }); for (const q of t.x.eq) (q.n === 'gleipnir' ? W : j).def.push(nue(q)); enMainDe(s, k, t.x, { gra: s.tour, rt: s.tour }); } break; }
    case 'romulus': for (;;) { const l = j.main.filter(z => perso(z.n) && D[z.n].et <= 3); if (!l.length || !libres(s, k).length) break; const ca = uneCarte(s, k, l, 'Qui entre dans Rome ?', valC, { zone: 'main', libre: 1 }); if (!ca) break; const f = uneCase(s, k, `Où poser ${D[ca.n].nom} ?`, ca.n); enMain(s, k, ca.u); surCase(s, k, ca, ...f); } break;
    case 'hercule': { const t = viser('Qui affronter à mains nues ?', y => { const a = forteD(s, k, x), b = forteD(s, adv, y), n = Math.ceil(y.pv / a), p = Math.ceil(x.pv / b); return n <= p ? val(y) : -999; }); let g = 30; while (g-- && x.pv > 0 && t.x.pv > 0) { const d = forteD(s, k, x); t.x.pv = Math.max(0, t.x.pv - d); ev(s, 'touche', { u: t.x.u, n: d, fort: true }); if (!t.x.pv) break; const e = forteD(s, adv, t.x); x.pv = Math.max(0, x.pv - e); ev(s, 'touche', { u: x.u, n: e }); } if (!t.x.pv) mort(s, ou(s, t.x.u), by); else mort(s, ou(s, x.u), { k: adv, x: t.x }); break; }
    case 'mercure': { const t = viser('Qui conduire au bout du voyage ?', y => pers(s, k).includes(y) ? -9999 : val(y)); mort(s, t, by, { force: 1 }); if (m > 1) reprendre(s, k, z => perso(z.n) && z.u !== t.x.u, 'Reprends une autre âme de ta défausse'); break; }
    case 'pluton': { const o = pers(s, adv).filter(y => y.n !== 'pluton' && V(y).niv <= V(x).niv && !sansBan(y)), d = W.def.filter(y => perso(y.n) && y.n !== 'pluton' && V(y).niv <= V(x).niv); const w = o.length && d.length ? choix(s, k, { genre: 'bouton', q: 'L’Enlèvement', o: ['p', 'd'], t: ['Sur le plateau', 'Dans la défausse adverse'], an: 1 }, v => v === 'p' ? 1 : 0) : o.length ? 'p' : 'd'; if (w === 'p') { const t = unPerso(s, k, o, 'Qui enlever ?', val, { an: 1 }); mort(s, t, by, { ban: 1, force: 1 }); } else { const c = uneCarte(s, k, d, 'Qui bannir au Tartare ?', valC, { zone: 'defausse' }); W.def.splice(W.def.indexOf(c), 1); W.tart.push(c); ev(s, 'banni', { k: adv, n: c.n }); } break; }
  }
}
const ULTE = { 'livre-de-thot': 1, 'sceptre-d-or': 1, kusanagi: 1, mjollnir: 1, 'peau-du-lion-de-nemee': 1 };
export const ultEqPret = (s, k, x) => dispo(s.j[k]) >= 6 && !x.stun && !x.statue && !x.dort ? x.eq.filter(q => { if (!ULTE[q.n] || q.e < 2 || s.once['ul' + q.u]) return false; const t = ou(s, x.u); if (q.n === 'livre-de-thot') return s.j[k].deck.length > 0; if (q.n === 'peau-du-lion-de-nemee') return !s.j[t.k].rug; if (t.l !== 'front' || !x.pret) return false; return q.n === 'mjollnir' ? pers(s, 1 - k).length > 0 : !x.fait; }) : [];
function ultimeEq(s, k, u, qu) {
  const t = ou(s, u), j = s.j[k], x = t.x, c = t.c, adv = 1 - k, q = x.eq.find(z => z.u === qu); payer(s, k, 6); s.once['ul' + q.u] = 1; ev(s, 'ultime', { u: x.u, k, n: q.n, e: q.e, nom: V(q).ult[0] });
  if (q.n === 'livre-de-thot') for (let i = 0; i < 2; i++) chercher(s, k, () => true, i ? 'Et une deuxième' : 'Prends deux cartes dans ton deck'); if (q.n === 'sceptre-d-or') { const n = j.res; vider(s, k, 99); frapper(s, k, c, V(x).att.length - 1, c, 'front', { gratuit: 1, plus: 200 * n }); } if (q.n === 'kusanagi') { x.fait++; x.fait0 = 1; for (const y of pers(s, adv)) if (ou(s, y.u) && j.front[c] === x) { const l = ou(s, y.u), w = Math.max(100, degats(s, k, c, 0, y) - prot(s, adv, l.l, l.c, y)); if (inv(s, adv, l.l, l.c, y)) continue; y.pv = Math.max(0, y.pv - w); ev(s, 'touche', { u: y.u, n: w, fort: true }); if (!y.pv) mort(s, l, { k, x }); } }
  if (q.n === 'mjollnir') { const z = unPerso(s, k, pers(s, adv), 'Sur qui lancer le marteau ?', y => (y.pv <= degats(s, k, c, V(x).att.length - 1, y) ? 2000 : 0) + vaut(s, y), { an: 1 }); perdre(s, z.x.u, degats(s, k, c, V(x).att.length - 1, z.x), { k, x }); } if (q.n === 'peau-du-lion-de-nemee') { j.rug = x.u; ev(s, 'garde', { u: x.u }); }
}

// ------------------------------------------------------------ pouvoirs de Gardien
const PC = { ammit: ['adv', 'Qui perd 400 PV ?'], sobek: ['advf', 'Quel guerrier perd des PV ?'], 'ayar-cachi': ['col', 'Quelle colonne frapper ?'], kappa: ['advf', 'Quel guerrier affaiblir ?'], raiju: ['adv', 'Qui perd 400 PV ?'], susanoo: ['adv3', 'Qui renvoyer dans la main adverse ?'], jormungandr: ['advf', 'Quel guerrier immobiliser ?'], meduse: ['adv', 'Qui immobiliser pendant deux tours ?'], momie: ['moi', 'Qui protéger ?'], djedi: ['moi', 'Qui regagne tous ses PV ?'], 'geant-de-tiwanaku': ['moif', 'Quel guerrier renforcer ?'], 'la-louve': ['moi', 'Qui regagne 300 PV ?'], pegase: ['moi', 'Qui soigner ?'], hercule: ['moif', 'Quel guerrier renforcer ?'], tyr: ['moif', 'Quel guerrier attaque deux fois ?'], puma: ['colf', 'Quelle colonne retourner ?'], sigurd: ['coli', 'Où poser le piège ?'] };
function ciblesP(s, k) {
  const j = s.j[k], a = s.j[1 - k], t = PC[j.gn]?.[0]; if (!t) return null; const C = [0, 1, 2];
  switch (t) { case 'adv': return pers(s, 1 - k).filter(x => j.gn !== 'ammit' || x.pv < x.max); case 'adv3': return pers(s, 1 - k).filter(x => D[x.n].et <= 3); case 'advf': return a.front.filter(Boolean); case 'moi': return pers(s, k).filter(x => j.gn === 'momie' || x.pv < x.max); case 'moif': return j.front.filter(x => x && (j.gn !== 'tyr' || x.pret)); case 'colf': return C.filter(c => a.front[c] && a.back[c] && !stable(s, a.front[c]) && !stable(s, a.back[c])); case 'col': return C.filter(c => a.front[c] || a.back[c]); } return C.filter(c => !j.piege.includes(c));
}
export function pouvoirPret(s, k) {
  const j = s.j[k]; if (!(j.pouv > 0) || j.dej.pouv || s.actif !== k || s.fini != null) return false; const l = ciblesP(s, k); if (l) return l.length > 0; const lib = libres(s, k).length > 0;
  switch (j.gn) { case 'bennu': return lib && !scelle(s, k) && j.def.some(c => perso(c.n)); case 'sinouhe': case 'draugr': case 'brynhild': case 'mercure': return !scelle(s, k) && j.def.some(c => perso(c.n) && (j.gn !== 'draugr' || D[c.n].et <= 3)); case 'setne': return !scelle(s, k) && j.def.some(c => typ(c) === 'Artefact'); case 'fafnir': return !scelle(s, k) && j.def.some(c => typ(c) === 'Artefact'); case 'romulus': return lib && j.main.some(c => perso(c.n) && D[c.n].et <= 3); case 'jorogumo': return casesAdv(s, k).length > 1; case 'sekhmet': case 'cerbere': return s.j[1 - k].front.some(Boolean); case 'pachacamac': case 'thor': return s.j[1 - k].back.some(Boolean); case 'fenrir': return pers(s, 1 - k).length > 0; } return true;
}
function pouvoir(s, k) {
  const j = s.j[k], adv = 1 - k, a = s.j[adv], g = gm(s, k), by = { k }, LP = n => soinLp(s, k, n), P = PC[j.gn]; ev(s, 'gardien', { k, n: j.gn, nom: D[j.gn].v[Math.min(j.ge, D[j.gn].v.length - 1)].gar[2] }); let t = null, cc = null;
  if (P) { const l = ciblesP(s, k); if (typeof l[0] === 'number') cc = choix(s, k, { genre: 'colonne', q: P[1], o: l, camp: P[0] === 'coli' ? k : adv, an: 1 }, s.auto[k] ? c => { const f = a.front[c], b = a.back[c]; return P[0] === 'coli' ? f ? vaut(s, f) : 0 : P[0] === 'colf' ? parNote(s, k, z => permuter(z, adv, 'front', c, 'back', c, true))(c) : [f, b].reduce((q, y) => q + (y ? y.pv <= 300 ? 800 : 200 : 0), 0); } : null);
    else { const moi = ['moi', 'moif'].includes(P[0]), n = { ammit: 400, raiju: 400, sobek: 200 * g }[j.gn] || 0; t = unPerso(s, k, l, P[1], moi ? y => ({ djedi: y.max - y.pv, 'la-louve': Math.min(300, y.max - y.pv), pegase: Math.min(ou(s, y.u).l === 'front' && ou(s, y.u).c === 1 ? 600 : 300, y.max - y.pv), momie: vaut(s, y) }[j.gn] ?? V(y).att.at(-1)[2] + (y.pret && !y.fait ? 500 : 0)) : y => (y.pv <= n ? 5000 : 0) + vaut(s, y), { an: 1 }); } }
  j.pouv--; j.dej.pouv = 1; const x = t?.x, u = x?.u, F = j.front.filter(Boolean);
  switch (j.gn) {
    case 'scarabee-sacre': gagner(s, k, 1); pioche(s, k, 1); break; case 'momie': x.garde = 300; ev(s, 'garde', { u }); break; case 'bennu': { const i = j.def.findLastIndex(c => perso(c.n)), f = uneCase(s, k, `Où revient ${D[j.def[i].n].nom} ?`, j.def[i].n), [ca] = j.def.splice(i, 1); surCase(s, k, ca, ...f, 200); break; }
    case 'ammit': case 'raiju': perdre(s, u, 400, by); break; case 'griffon': j.bar = 1; ev(s, 'garde', { k }); break; case 'apophis': vider(s, adv, 5); break; case 'sinouhe': reprendreDernier(s, k, { red: 2 }); break; case 'imhotep': soinLp(s, k, 500, true); break;
    case 'setne': for (let q = 0; q < 2; q++) reprendre(s, k, c => typ(c) === 'Artefact', q ? 'Et un deuxième' : 'Reprends deux Artefacts'); break; case 'djedi': soin(s, k, x, 9999); break; case 'sobek': perdre(s, u, 200 * g, by); break; case 'sekhmet': tousPerd(s, adv, 200 * g, by, 'front'); break;
    case 'puma': permuter(s, adv, 'front', cc, 'back', cc, true); break; case 'muki': gagner(s, k, 2); break; case 'yacana': LP(500); break; case 'amaru': unRoyaume(s, k); pioche(s, k, 1); break; case 'kuntur': blesserLp(s, adv, 200); pioche(s, k, 1); break;
    case 'geant-de-tiwanaku': x.max += 300 * g; x.pv += 300 * g; x.elan += 300 * g; ev(s, 'soin', { u, n: 300 * g }); break; case 'huatyacuri': defausser(s, adv, 1, k); pioche(s, k, 1); break; case 'mama-ocllo': pioche(s, k, 3); defausser(s, k, 1); break; case 'ayar-cachi': for (const l of ['back', 'front']) { const y = a[l][cc]; if (y) perdre(s, y.u, 300, by); } break;
    case 'manco-capac': unRoyaume(s, k); s.verrou = 6; break; case 'inti': gagner(s, k, 2); for (const y of pers(s, k)) soin(s, k, y, 100 * g); break; case 'pachacamac': case 'thor': tousPerd(s, adv, 200 * g, by, 'back'); break; case 'kitsune': LP(300); break; case 'kappa': x.mal = (x.mal || 0) + 300; ev(s, 'immo', { u, faible: 1 }); break;
    case 'oni': for (const y of F) y.elan += 300; ev(s, 'elan', { k }); break; case 'jorogumo': chaos(s, k); break; case 'yamata-no-orochi': for (let i = 0; i < 8; i++) { const W = pers(s, adv).concat(pers(s, k)); if (W.length) perdre(s, W[Math.floor(alea(s) * W.length)].u, 100 * g, by); } break;
    case 'orihime': for (const y of pers(s, k)) soin(s, k, y, 200); break; case 'hikoboshi': j.libre = 1; if (s.auto[k]) mirages(s, k); break; case 'yamato-takeru': j.feu = 1; ev(s, 'elan', { k }); break; case 'abe-no-seimei': j.sceau = 1; ev(s, 'garde', { k }); break;
    case 'susanoo': a[t.l][t.c] = null; ev(s, 'part', { u, k: adv }); quitter(s, adv, x); enMainDe(s, adv, x); if (t.l === 'front' && a.back[t.c]) s.att.push({ k: adv, c: t.c }); break; case 'tsukuyomi': case 'lemure': a.malus = 200 * g; ev(s, 'gel', { k: adv }); break;
    case 'huginn': pioche(s, k, 2); break; case 'draugr': reprendre(s, k, c => perso(c.n) && D[c.n].et <= 3, 'Qui reprendre ?'); break; case 'eikthyrnir': unRoyaume(s, k); for (const y of F) if (natif(s, k, y)) y.elan += 200; break; case 'fafnir': reprendre(s, k, c => typ(c) === 'Artefact', 'Quel Artefact reprendre ?'); break; case 'fenrir': tousPerd(s, adv, 100 * g, by); break;
    case 'jormungandr': immo(s, x, 1); break; case 'bodvar-bjarki': for (const y of F) { y.elan += 400; perdre(s, y.u, 100, null); } break; case 'hervor': chercher(s, k, c => typ(c) === 'Artefact', 'Prends un Artefact dans ton deck'); break; case 'brynhild': reprendreDernier(s, k); reprendreDernier(s, k); break; case 'sigurd': j.piege.push(cc); break;
    case 'tyr': if (x.fait) x.fait = 0; else x.rab = 1; ev(s, 'force', { u }); break; case 'la-louve': soin(s, k, x, 300); break; case 'harpie': gagner(s, k, vider(s, adv, 2)); break; case 'pegase': soin(s, k, x, t.l === 'front' && t.c === 1 ? 600 : 300); break; case 'meduse': immo(s, x, 2); break; case 'cerbere': tousPerd(s, adv, 100 * g, by, 'front'); break;
    case 'camille': j.caval = 1; ev(s, 'elan', { k }); break; case 'enee': { const n = j.main.length; while (j.main.length) { const c = j.main.pop(); j.def.push(nue(c)); ev(s, 'defausse', { k, u: c.u, n: c.n, e: c.e }); } pioche(s, k, n + 2); break; } case 'romulus': { const c = uneCarte(s, k, j.main.filter(c => perso(c.n) && D[c.n].et <= 3), 'Qui poser sans rien payer ?', valC, { zone: 'main', an: 1 }), f = uneCase(s, k, `Où poser ${D[c.n].nom} ?`, c.n); enMain(s, k, c.u); surCase(s, k, c, ...f); break; }
    case 'hercule': x.elan += 500 * g; ev(s, 'force', { u, n: 500 * g }); break; case 'mercure': reprendre(s, k, c => perso(c.n), 'Qui reprendre ?'); break; case 'pluton': LP(Math.min(300 * g, 100 * g * a.def.filter(c => perso(c.n)).length)); break;
  }
}

// ------------------------------------------------------------ déroulement
// joueurs : { g, ge, deck: [[id, éveil], …], lp, auto }
// avance : Ferveur en plus dès le premier tour ; limite : nombre de tours, puis celui qui a le plus de points de vie gagne (le Duel)
// La main : quatre cartes au départ, sept au plus à la fin d'un tour. La Ferveur : 2 au premier tour, puis une de plus à chaque tour, jusqu'à 7. Le second joueur a une carte de plus, et 2 Ferveur en réserve.
export const MAIN = { depart: 4, limite: 7, avance: 1, second: 2 };
export function nouvelle({ graine = 1, joueurs, premier = 0, terr = 'a', avance = 0, limite = 0, regle = null, boss = null, lieu = null }) {
  const s = { g: graine | 0, tour: 0, actif: premier, premier, terr, tc: null, verrou: 0, j: [], att: [], dif: [], once: {}, fini: null, auto: joueurs.map(d => d.auto ? 1 : 0), log: null, ch: null, ci: 0, av: avance, lim: limite, nb: [0, 0], rg: regle, boss: boss ? { k: 1, n: boss, ph: 0 } : null }; let u = 10;
  for (const [i, d] of joueurs.entries()) {
    const gv = D[d.g].v[Math.min(d.ge || 0, D[d.g].v.length - 1)], j = { gn: d.g, ge: d.ge || 0, gp: gv.r === 5 ? 1 : 0, lp: 0, lpmax: 0, ferv: 0, res: 0, tours: 0, pouv: gv.gar[4], main: [], deck: [], def: [], tart: [], front: [null, null, null], back: [null, null, null], dej: {}, bat: [0, 0, 0], trap: [], piege: [], perdu: 0, ob: 0, fil: 0, cent: 0, liens: {} };
    s.j.push(j); j.lp = j.lpmax = (d.lp || 2000) + gv.gar[5] + (d.g === 'griffon' ? 500 * (j.gp ? 2 : 1) : 0); j.res = d.g === 'kitsune' ? 1 : 0; j.deck = mel(s, d.deck.map(c => ({ u: ++u, n: c[0], e: c[1] || 0 })));
    const n = MAIN.depart + (i !== premier ? 1 : 0) + (d.g === 'huginn' ? 1 : 0); for (let q = 0; q < n && j.deck.length; q++) j.main.push(j.deck.pop()); const fac = c => perso(c.n) && !V(c).sac && V(c).cout <= 2; if (!j.main.some(fac)) { const q = j.deck.findIndex(fac); if (q >= 0) { const v = j.main.pop(); j.main.push(j.deck[q]); j.deck[q] = v; } }
    if (d.g === 'setne') { const q = j.deck.findIndex(c => typ(c) === 'Artefact'); if (q >= 0) j.main.push(...j.deck.splice(q, 1)); } if (i !== premier) j.res += MAIN.second; for (const [id, e] of d.tot || []) j.deck.splice(Math.max(0, j.deck.length - 3), 0, { u: ++u, n: id, e }); j.avant = ['enee', 'pachacamac'].includes(d.g) ? 1 : 0;
  } if (lieu) { s.tc = { u: 9, n: lieu, e: 0, k: 1 }; s.terr = D[lieu].roy; } return s;
}
function avant(s, k) {                    // ce qu'un Gardien fait avant le premier tour de son joueur
  const j = s.j[k]; j.avant = 0;
  if (G(s, k, 'enee')) { const jete = []; for (;;) { const c = uneCarte(s, k, j.main, 'Remplace les cartes que tu veux', c => V(c).cout >= 5 || V(c).sac > 1 ? 1 : -1, { zone: 'main', libre: 1, non: 'Garder cette main' }); if (!c) break; j.main.splice(j.main.indexOf(c), 1); jete.push(c); if (jete.length >= 7) break; } for (const c of jete) { if (j.deck.length) j.main.push(j.deck.pop()); } j.deck.unshift(...jete); mel(s, j.deck); }
  if (G(s, k, 'pachacamac') && !s.auto[k]) { const h = j.deck.splice(-5), r = []; while (h.length) { const c = uneCarte(s, k, h, `Range tes prochaines cartes : la ${r.length + 1}${r.length ? 'e' : 're'} à piocher`, null, { zone: 'deck' }); h.splice(h.indexOf(c), 1); r.unshift(c); } j.deck.push(...r); }
}
// Histoire : la règle d'une nuit (regle), et l'accusé qui change de règle à la moitié de ses points de vie (boss).
// regle : { n, qui }. hiver : 1 Ferveur de moins par tour. mortiers : chaque Artefact fait perdre 100 PV à son porteur. voleur : à son tour, l'adversaire échange une carte au hasard. barque : tenir jusqu'à la limite de tours. autre : la variante qui entre au tour t de l'adversaire, le sixième sauf mention contraire.
function phase(s) {                      // l'accusé passe la moitié de ses points de vie
  const k = s.boss.k, j = s.j[k], a = s.j[1 - k]; s.boss = { ...s.boss, ph: 1 }; ev(s, 'phase', { k, n: s.boss.n });
  switch (s.boss.n) { case 'apophis': gagner(s, k, vider(s, 1 - k, 99)); break; case 'geant-de-tiwanaku': vider(s, k, 99); vider(s, 1 - k, 99); break; case 'hermes': { const m = j.main; j.main = a.main; a.main = m; ev(s, 'mains', { k }); break; } case 'pluton': releve(s, k); break; }
}
function releve(s, k) {                  // Pluton rappelle le dernier tombé de sa défausse
  const j = s.j[k], i = j.def.findLastIndex(c => perso(c.n)), f = libres(s, k)[0]; if (i < 0 || !f) return; const [ca] = j.def.splice(i, 1), v = V(ca); surCase(s, k, ca, ...f, Math.max(100, Math.ceil(v.pv / 200) * 100));
}
function nuit(s, k) {                    // au début de chaque tour
  const j = s.j[k], adv = 1 - k, a = s.j[adv], R = s.rg?.n, B = s.boss;
  if (R === 'mortiers') for (const u of U(pers(s, k))) { const t = ou(s, u), n = t && t.k === k ? t.x.eq.filter(q => q.n !== 'gleipnir').length : 0; if (n) perdre(s, u, 100 * n, null); if (s.fini != null) return; }
  if (R === 'voleur' && k === 1 && j.main.length && a.main.length) { const x = hasard(s, 0), y = hasard(s, 1); j.main.push(nue(x)); a.main.push(nue(y)); ev(s, 'echange', { k, pris: x.n, rendu: y.n }); }
  if (R === 'autre' && k === 1 && j.tours === (s.rg.t || 6)) { let c = [1, 0, 2].find(z => !j.front[z]); if (c == null) { c = [0, 1, 2].sort((p, q) => vaut(s, j.front[p]) - vaut(s, j.front[q]))[0]; sacrifier(s, k, j.front[c].u); } if (s.fini == null) monde(s, k, inst(s, k, { u: 8, n: 'wi-' + s.rg.qui, e: 0 }), 'front', c); }
  if (!B?.ph) return;
  if (B.k === k) switch (B.n) { case 'pluton': if (j.tours % 2) releve(s, k); break; case 'apophis': vider(s, adv, 2); break; case 'hermes': gagner(s, k, vider(s, adv, 1)); break; case 'fenrir': { const x = j.front.filter(z => z && !z.stun && !z.statue).sort((p, q) => V(q).att.at(-1)[2] + q.plus - V(p).att.at(-1)[2] - p.plus)[0]; if (x) { x.rab = 1; ev(s, 'force', { u: x.u }); } break; } }
  else if (B.n === 'susanoo') chaos(s, B.k);
}
function debut(s) {
  const k = s.actif, j = s.j[k], adv = 1 - k, a = s.j[adv]; if (j.avant) avant(s, k); s.tour++; j.tours++; s.chutes = 0; if (s.verrou) s.verrou--; j.ferv = Math.min(7, j.tours + MAIN.avance + (s.av || 0)); if (j.moitie) { j.ferv = Math.floor(j.ferv / 2); j.moitie = 0; } if (loi(s) === 'sekhmet') j.ferv = Math.floor(j.ferv / 2); if (s.rg?.n === 'hiver') j.ferv = Math.max(1, j.ferv - 1);
  j.dej = {}; j.bar = j.retour = j.porte = j.rug = j.caval = j.feu = j.libre = j.perdu = 0; a.perdu = 0;
  for (const x of pers(s, k)) { if (E(x, 'hikoboshi', 2) && !x.fait && x.pret) x.f++; x.m = x.ill = x.garde = x.brume = x.fait = x.fait0 = x.bo = x.bis = x.rab = 0; x.m2 = 1; x.pret = true; } for (const x of pers(s, adv)) x.fauche = 0;
  ev(s, 'tour', { k }); if (s.rg || s.boss) { nuit(s, k); if (s.fini != null) return; } if (loi(s) === 'tsukuyomi') { mirages(s, k); if (s.fini != null) return; } for (const z of pers(s, k)) if (E(z, 'wi-tsukuyomi', 2)) gagner(s, k, 2); if (s.tc?.n === 'titicaca') gagner(s, k, s.tc.e > 1 && s.tc.k === k ? 2 : 1);
  for (const z of s.dif.filter(z => z.k === k && z.tour <= s.tour)) { s.dif.splice(s.dif.indexOf(z), 1); const x = z.x;
    if (z.t === 'raiju') { const f = uneCase(s, k, 'Où Raiju retombe-t-il ?', 'raiju'); if (!f) { (D[x.n].wi ? j.tart : j.def).push(nue(x)); continue; } j[f[0]][f[1]] = x; x.pret = true; x.fait = 0; ev(s, 'pose', { k, u: x.u, l: f[0], c: f[1], foudre: 1 }); for (const l of ['back', 'front']) if (a[l][f[1]]) perdre(s, a[l][f[1]].u, 1000, { k, x }); }
    else { const f = !j[z.l][z.c] ? [z.l, z.c] : libres(s, k)[0]; x.pv = z.t === 'noye' ? Math.max(100, Math.ceil(x.max / 200) * 100) : x.max; x.pret = true; x.fait = 0; if (f) { j[f[0]][f[1]] = x; ev(s, 'pose', { k, u: x.u, l: f[0], c: f[1] }); } else (D[x.n].wi ? j.tart : j.def).push(nue(x)); } if (s.fini != null) return; }
  if (s.tour > 1) { if (s.tc?.n === 'thrudheim' && s.tc.e && s.tc.k === k && j.main.length <= (s.tc.e > 1 ? 2 : 1)) pioche(s, k, 1); if (a_(s, k, 'pachacamac', 3) && j.deck.length) { const h = j.deck.slice(-5), c = uneCarte(s, k, h, 'Choisis ta carte de ce tour', valC, { zone: 'deck' }); j.deck.splice(j.deck.indexOf(c), 1); j.deck.push(c); } pioche(s, k, 1); }
  if (G(s, k, 'huatyacuri') && j.deck.length > 1) { const c = j.deck.at(-1); if (choix(s, k, { genre: 'bouton', q: 'La prochaine carte de ton deck', o: [0, 1], t: ['La laisser', 'La mettre dessous'], z: [nue(c)] }, v => v === (V(c).cout > j.tours + j.res + 1 ? 1 : 0) ? 1 : 0)) j.deck.unshift(j.deck.pop()); }
  for (let c = 0; c < 3; c++) { const f = j.front[c]; for (const b of sout(s, k, c)) if (f) { const n = supS(s, k, c, b, f); if (n) soin(s, k, f, n); } const b = j.back[c]; if (b && !inerte(b)) { if (supF(b)) gagner(s, k, supF(b)); if (b.n === 'apophis') vider(s, adv, 1); if (b.n === 'yamata-no-orochi' && a.back[c]) perdre(s, a.back[c].u, 100 * mul(b), { k, x: b }); } }
  if (col2(s, k, 'inti', 'amaru') >= 0) gagner(s, k, 2); if (col2(s, k, 'sekhmet', 'inti') >= 0) soinLp(s, k, 200); if (col2(s, k, 'apophis', 'fenrir') >= 0) vider(s, adv, 2); { const c = col2(s, k, 'jorogumo', 'orihime'); if (c >= 0 && a.front[c]) perdre(s, a.front[c].u, 200, { k }); const d = col2(s, k, 'orihime', 'mama-ocllo'); if (d >= 0) soin(s, k, j.front[d], 200); }
  for (const u of U(pers(s, k))) { const t = ou(s, u); if (!t || t.k !== k || s.fini != null) continue; const x = t.x;
    if (x.maud) perdre(s, u, x.maud.n, { k: adv }); if (x.ven) { const v = x.ven; x.ven = 0; perdre(s, u, v, { k: adv }); } const gl = eqs(x, 'gleipnir'); if (gl && gl.e > 1 && x.lie > 0) perdre(s, u, 200, { k: adv }); if (ou(s, u)?.x !== x) continue;
    for (const q of x.eq) { if (q.n === 'ankh') { const n = X.ankh[q.e]; soin(s, k, x, n); if (sien(x, q.n)) for (const z of pers(s, k)) if (z !== x) soin(s, k, z, n); } if (q.n === 'fleches-de-sekhmet') { const n = X.fleches[q.e]; for (const y of sien(x, q.n) ? a.front.slice() : [a.front[t.c]]) if (y) { if (q.e > 1) y.mal = (y.mal || 0) + 200; perdre(s, y.u, n, { k, x }); } } if (q.n === 'livre-de-thot') pioche(s, k, sien(x, q.n) ? X.setne : 1); if (q.n === 'disque-de-punchao') gagner(s, k, q.e === 1 ? 2 : 1); }
    const bl = () => pers(s, k).filter(y => y.pv < y.max).sort((p, q) => (q.max - q.pv) - (p.max - p.pv))[0];
    if (E(x, 'bennu', 2)) soin(s, k, bl(), 200); if (E(x, 'imhotep', 2) && x.f < 6 && j.front[t.c]) { x.f++; soin(s, k, j.front[t.c], 100, true); } if (E(x, 'sobek', 3)) for (const z of pers(s, k)) soin(s, k, z, 200);
    if (E(x, 'sekhmet', 2)) for (const z of a.front) if (z && z.pv < z.max) perdre(s, z.u, 100 * mul(x), { k, x }); if (E(x, 'yacana', 2) && soleil(s, k)) pioche(s, k, 1); if (E(x, 'susanoo', 3)) { dit(s, x, 3); chaos(s, k); } if (E(x, 'tsukuyomi', 3)) soin(s, k, bl(), 9999);
    if (E(x, 'fenrir', 1) && x.f < 3) { x.f++; x.plus += 100 * mul(x); } if (E(x, 'la-louve', 1)) { const h = pers(s, k).filter(y => her(y) && y.pv < y.max); if (h.length) soin(s, k, h.sort((p, q) => (q.max - q.pv) - (p.max - p.pv))[0], 200); } }
  if (G(s, k, 'bennu') && j.chute && j.cent < 2) { j.cent++; gagner(s, k, 1); } j.chute = 0; if (G(s, k, 'djedi') && j.lp < a.lp) soinLp(s, k, 100); if (G(s, k, 'muki') && !j.res && j.cent < 2) { j.cent++; gagner(s, k, 1); } if (G(s, k, 'yacana') && j.res >= 6) soinLp(s, k, 100); if (G(s, k, 'orihime') && j.front[1]) soin(s, k, j.front[1], 100);
}
function finTour(s) {
  const k = s.actif, j = s.j[k]; if (j.main.length > MAIN.limite) defausser(s, k, j.main.length - MAIN.limite, k, `${MAIN.limite} cartes en main au plus : choisis celle que tu défausses`); { const x = q_(s, k, 'amaru', 1); if (x) { if (!x.fait0) gagner(s, k, 1); if (E(x, 'amaru', 2) && soleil(s, k)) { dit(s, x, 2); tousPerd(s, 1 - k, 100, { k, x }, 'front'); } } }
  for (const x of pers(s, k)) { x.imm = 0; if (x.stun > 0 && !--x.stun) x.imm = 1; if (x.dort > 0 && !--x.dort) x.imm = 1; if (x.repue > 0) x.repue--; if (x.lie > 0 && !--x.lie) { const g = x.eq.find(q => q.n === 'gleipnir'); if (g) { x.eq = x.eq.filter(q => q !== g); s.j[1 - k].def.push(nue(g)); } } x.elan = 0; x.mal = 0; x.fauche = 0; if (x.der && x.der < s.tour) { x.der = 0; const t = ou(s, x.u); mort(s, t, null, { force: 1 }); } }
  if (loi(s) === 'pachacamac') for (let c = 0; c < 3; c++) { const f = j.front[c], b = j.back[c]; if (f && b && !f.statue && !b.statue && f.n !== 'wi-pachacamac' && b.n !== 'wi-pachacamac') permuter(s, k, 'front', c, 'back', c, true); if (s.fini != null) return; }
  j.malus = 0; j.libre = 0; j.res = Math.max(j.res, Math.min(plafond(s, k), j.res + j.ferv)); if (s.boss?.ph && s.boss.n === 'geant-de-tiwanaku') j.res = 0; j.ferv = 0; j.main = j.main.map(c => c.rt === s.tour ? nue(c) : c); s.actif = 1 - k; releves(s); if (s.fini == null && s.rg?.n === 'barque' && s.tour >= s.lim) { ev(s, 'limite'); fin(s, 0); } else if (s.fini == null && s.lim && s.tour >= s.lim && s.j[0].lp !== s.j[1].lp) { ev(s, 'limite'); fin(s, s.j[0].lp > s.j[1].lp ? 0 : 1); } if (s.fini == null) debut(s);
}
function releves(s) {                     // une colonne sans guerrier : son soutien avance, toujours et sans choix
  s.att = []; for (let g = 0; g < 12 && s.fini == null; g++) { let v = null; for (const k of [s.actif, 1 - s.actif]) for (let c = 0; c < 3 && !v; c++) if (!s.j[k].front[c] && s.j[k].back[c]) v = [k, c]; if (!v) return;
    const [k, c] = v, j = s.j[k], x = j.front[c] = j.back[c]; j.back[c] = null; ev(s, 'bouge', { k, a: x.u, avance: 1 }); aBouge(s, k, 'front', c, true); }
}
// Dresser une table à la main, pour les leçons : un personnage déjà posé, prêt à agir.
export function dresser(s, k, l, c, ca, plus = {}) { const x = inst(s, k, ca); Object.assign(x, { pret: true }, plus); s.j[k][l][c] = x; return x; }
export function demarrer(s) { debut(s); suite(s); }
function suite(s) { releves(s); pontDePies(s); liensVus(s); }
export function agir(s, a) {
  const k = s.actif, j = s.j[k], adv = 1 - k; if (s.fini != null) return;
  switch (a.t) {
    case 'p': { const c0 = j.main.find(c => c.u === a.u), n = coutPose(s, k, c0, a.l), ca = enMain(s, k, a.u); payer(s, k, n); if (n < coutC(s, k, c0)) { j.dej.fil = 1; j.fil++; } if (a.sac?.length) j.ns = (j.ns || 0) + 1; for (const u of a.sac || []) if (ou(s, u)) sacrifier(s, k, u); let f = [a.l, a.c]; if (j[a.l][a.c] || !permis(s, k, ...f)) f = !j.front[a.c] ? ['front', a.c] : libres(s, k)[0]; if (f) surCase(s, k, ca, ...f); else j.def.push(nue(ca)); break; }
    case 'a': { if (loi(s) === 'thor') return; const c0 = j.main.find(c => c.u === a.u), n = coutC(s, k, c0), ca = enMain(s, k, a.u); payer(s, k, n); j.art1 = 1; j.na = (j.na || 0) + 1; { const se = q_(s, adv, 'abe-no-seimei', 1), nb = se ? s.once['pe' + se.u] || 0 : 9; if (se && (nb < 1 || (nb < 2 && col2(s, adv, 'abe-no-seimei', 'kitsune') >= 0))) { s.once['pe' + se.u] = nb + 1; dit(s, se, 1); ev(s, 'annule', { k }); j.def.push(nue(ca)); break; } } if (annule(s, k)) { j.def.push(nue(ca)); break; } const t = ou(s, a.ci); if (!t) { j.def.push(nue(ca)); break; }
      if (ca.n === 'gleipnir') { if (!E(t.x, 'pachacamac', 1) && t.x.n !== 'wi-pachacamac' && !eqs(t.x, 'gleipnir') && !((E(t.x, 'fenrir', 2) || E(t.x, 'hervor', 2)) && fureur(s, adv, t.x))) { const n = (ca.e === 1 ? 3 : 2) + (la(s, k, 'tyr') ? 1 : 0); t.x.stun = Math.max(t.x.stun, n); t.x.lie = n; t.x.eq.push({ u: ca.u, n: ca.n, e: ca.e }); ev(s, 'equipe', { u: t.x.u, q: ca.n, qu: ca.u }); pioche(s, k, 1); } else j.def.push(nue(ca)); } else poserEq(s, k, t.x, ca); break; }
    case 'r': poserRituel(s, k, a.u); break; case 'y': accomplir(s, k, a); break;
    case 't': { const ca = j.main.find(c => c.u === a.u), n = coutC(s, k, ca); enMain(s, k, a.u); payer(s, k, n); if (s.tc) s.j[s.tc.k].def.push({ u: s.tc.u, n: s.tc.n, e: s.tc.e }); s.tc = { u: ca.u, n: ca.n, e: ca.e, k }; ev(s, 'terr', { k, n: ca.n }); royaume(s, D[ca.n].roy); pioche(s, k, 1); if (ca.n === 'titicaca' && ca.e) gagner(s, k, ca.e > 1 ? 3 : 2); break; }
    case 'x': frapper(s, k, a.c, a.i, a.cc, a.l); break; case 'u': j.nu = (j.nu || 0) + 1; ultime(s, k, a.c); break; case 'ue': j.nu = (j.nu || 0) + 1; ultimeEq(s, k, a.u, a.q); break; case 'b': bouger(s, k, a.de, a.vers); break;
    case 'l': { const x = q_(s, k, 'jorogumo', 1), t = ou(s, x.u), W = casesAdv(s, k).filter(z => !(z[0] === 'front' && z[1] === t.c)); j.dej.luth = 1; const u = choix(s, k, { genre: 'perso', q: 'Qui attirer en face de Jorogumo ?', o: W.map(z => z[2].u), an: 1 }, s.auto[k] ? parNote(s, k, (z, u) => { const q = ou(z, u); permuter(z, adv, q.l, q.c, 'front', t.c, true); }) : null); dit(s, x, 1); const q = ou(s, u); permuter(s, adv, q.l, q.c, 'front', t.c, true); break; }
    case 'm': { j.dej.mv = (j.dej.mv || 0) + 1; j.dej.maree = 1; dit(s, q_(s, k, 'tsukuyomi', 1), 1); deplacerAdv(s, k); break; }
    case 'o': { const x = q_(s, k, 'yamata-no-orochi', 2); j.dej.trib = 1; const t = unPerso(s, k, pers(s, k).filter(y => y !== x), 'Quel tribut offrir ?', y => -vaut(s, y), { an: 1 }); dit(s, x, 2); sacrifier(s, k, t.x.u); if (ou(s, x.u)) soin(s, k, x, 9999); break; }
    case 'h': { j.dej.ech = 1; const c = uneCarte(s, k, j.main, 'Défausse une carte pour en piocher une', c => -valC(c), { zone: 'main', an: 1 }); j.main.splice(j.main.indexOf(c), 1); j.def.push(nue(c)); ev(s, 'defausse', { k, u: c.u, n: c.n, e: c.e }); pioche(s, k, 1); break; }
    case 'g': pouvoir(s, k); break; case 'f': finTour(s); break;
  } suite(s);
}
// les petites actions gratuites d'un personnage ou du Gardien, une fois par tour
export function extras(s, k) {
  const j = s.j[k], o = []; if (s.actif !== k || s.fini != null) return o; const x = q_(s, k, 'jorogumo', 1); if (x && !j.dej.luth && !inerte(x)) { const t = ou(s, x.u); if (!(s.j[1 - k].front[t.c] && stable(s, s.j[1 - k].front[t.c])) && casesAdv(s, k).some(z => !(z[0] === 'front' && z[1] === t.c))) o.push({ t: 'l', u: x.u, nom: 'Air de luth' }); }
  const y = q_(s, k, 'tsukuyomi', 1); if (y && !j.dej.maree && !inerte(y) && (j.dej.mv || 0) < 1 && casesAdv(s, k).length) o.push({ t: 'm', u: y.u, nom: 'Marées' }); const z = q_(s, k, 'yamata-no-orochi', 2); if (z && !j.dej.trib && pers(s, k).length > 1 && z.pv < z.max) o.push({ t: 'o', u: z.u, nom: 'Le tribut' });
  if (G(s, k, 'mercure') && !j.dej.ech && j.main.length) o.push({ t: 'h', u: 0, nom: 'Échanger une carte' }); return o;
}
// Une action, avec les réponses déjà données : rend le nouvel état et le journal, ou le choix qui manque.
export function jouer(s, a, rep = []) {
  const z = cloner(s); z.log = []; z.ch = rep; z.ci = 0; z.sim = 0; try { a.t === 'debut' ? demarrer(z) : agir(z, a); const log = z.log; z.log = z.ch = null; return { s: z, log }; } catch (b) { if (!b?.besoin) throw b; return { besoin: b.besoin, log: z.log, s: z }; }
}

// ------------------------------------------------------------ l'ordinateur : il essaie chaque coup et garde le meilleur
export function note(s, k) {
  if (s.fini === k) return 1e6; if (s.fini === 1 - k) return -1e6; const moi = s.j[k], lui = s.j[1 - k];
  const force = (q, c) => { const x = s.j[q].front[c], v = V(x), y = s.j[1 - q].front[c], d = v.att.map((a, i) => degats(s, q, c, i, y)), f = d[0] * .8, g = d[1] ? d[1] * .45 : 0; return Math.max(f, f * .55 + g) * ((x.n === 'cerbere' && d[1]) || x.fauche ? 1.5 : 1); };
  const bonusP = [0, 100, 250, 700], camp = q => { let v = 0; const j = s.j[q]; for (let c = 0; c < 3; c++) { const f = j.front[c], b = j.back[c];
      if (f) { const bl = f.statue ? 0 : f.stun || f.dort || f.repue ? .45 : 1; v += 60 + force(q, c) * bl + Math.min(f.pv, 2600) * .5 + (q === k ? bonusP[V(f).sac] : 0) + Math.max(0, prot(s, q, 'front', c, f)) * .5 + extra(f); if (f.maud) v -= 200; if (f.ill) v += 120; }
      if (b) { v += 60 + Math.min(b.pv, 2600) * .5 + V(b).att.at(-1)[2] * .3 + (q === k ? bonusP[V(b).sac] : 0) + extra(b); if (b.maud) v -= 200; if (!b.statue) { v += supF(b) * 75; if (f) v += 80 + supS(s, q, c, b, f) * .5; } } } return v; };
  const menace = (q, z) => { let d = 0; const F = Math.min(7, s.j[q].tours + 1) + s.j[q].res; for (let c = 0; c < 3; c++) { const x = s.j[q].front[c]; if (!x || x.stun || x.statue || x.dort) continue; let r = 0; const v = V(x); v.att.forEach((a, i) => { if (a[1] <= Math.max(1, F * .7)) r = Math.max(r, degats(s, q, c, i, s.j[z].front[c])); }); if (x.n === 'kuntur') { d += r; continue; } for (const l of L2) { const y = s.j[z][l][c]; if (y) r -= y.pv + prot(s, z, l, c, y); } if (r > 0) d += r; } return d; };
  const m = moi.bar || moi.rug ? 0 : menace(1 - k, k), n = menace(k, 1 - k); let t = 0; for (const q of [0, 1]) for (const x of pers(s, q)) if (natif(s, q, x)) t += q === k ? 25 : -25; if (s.tc) t += s.tc.k === k ? 40 + 30 * s.tc.e : 0;
  if (moi.rit) { const co = D[moi.rit.n].comp; t += 230 + (pers(s, k).some(x => prime(x, co)) ? 120 : moi.main.some(z => prime(z, co)) ? 60 : 0) + (scene(s, k, moi.rit.n) ? 140 : 0) + (accomplissements(s, k).length ? 450 : 0); } if (moi.wi) t += 1000 * moi.wi; if (s.lois && loi(s)) t += pers(s, k).some(x => D[x.n].wi) ? 200 : -200;
  return moi.lp * 1.1 - lui.lp * 1.35 + camp(k) - camp(1 - k) * 1.1 - (m >= moi.lp ? 4000 : m * .9) + n * .35 + Math.min(moi.main.length, 4) * 110 + Math.max(0, Math.min(moi.main.length, 9) - 4) * 85 - lui.main.length * 40 + Math.min(12, moi.res + moi.ferv) * 30 - lui.res * 18 + moi.pouv * 130 + (moi.trap.length * 350 + moi.piege.length * 160 + (moi.porte ? 260 : 0) + (moi.retour ? 420 : 0) + (moi.rug ? 420 : 0) + (moi.feu ? 150 : 0) + (moi.sceau ? 90 : 0)) + (lui.moitie ? 200 : 0) + (lui.malus ? lui.malus * .9 : 0) + t + s.dif.reduce((a, z) => a + (z.t === 'noye' ? (z.k === k ? 1 : -1) * vaut(s, z.x) * .5 : z.t === 'raiju' ? (z.k === k ? 700 : -700) : (z.k === k ? 1 : -1) * (vaut(s, z.x) + 100)), 0) - moi.tart.length * 8;
}
const VEQ = { ankh: 70, 'plume-de-maat': 90, 'fleches-de-sekhmet': 120, 'livre-de-thot': 190, 'tambour-de-huatyacuri': 0, 'fronde-d-ayar-cachi': 90, 'disque-de-punchao': 130, 'sceptre-d-or': 90, magatama: 40, kanabo: 60, hagoromo: 60, kusanagi: 90, gram: 70, tyrfing: 60, mjollnir: 60, 'caducee-de-mercure': 110, 'casque-de-pluton': 150, 'rameau-d-or': 130, 'peau-du-lion-de-nemee': 110 };
const VPR = { ankh: 60, 'plume-de-maat': 50, 'fleches-de-sekhmet': 200, 'livre-de-thot': 60, 'tambour-de-huatyacuri': 0, 'fronde-d-ayar-cachi': 90, 'disque-de-punchao': 70, 'sceptre-d-or': 60, magatama: 60, kanabo: 60, hagoromo: 130, kusanagi: 60, gram: 90, tyrfing: 60, mjollnir: 80, 'caducee-de-mercure': 40, 'casque-de-pluton': 60, 'rameau-d-or': 60, 'peau-du-lion-de-nemee': 150 };
const VEF = { griffon: 90, apophis: 80, djedi: 80, sobek: 80, sekhmet: 90, yacana: 60, amaru: 70, 'geant-de-tiwanaku': 40, 'mama-ocllo': 90, 'manco-capac': 80, inti: 60, pachacamac: 60, jorogumo: 70, 'yamata-no-orochi': 110, 'abe-no-seimei': 70, susanoo: 50, tsukuyomi: 90, fafnir: 30, fenrir: 60, jormungandr: 80, thor: 90, tyr: 60, cerbere: 60, enee: 50, romulus: 70, pluton: 90, 'wi-pluton': 150, 'wi-thor': 150, 'wi-sekhmet': 150, 'wi-tsukuyomi': 150, 'wi-pachacamac': 150 };
const extra = x => { let v = 0; for (const q of x.eq) v += (VEQ[q.n] || 0) + (sien(x, q.n) ? VPR[q.n] || 0 : 0); return V(x).ef.length ? v + (VEF[x.n] || 25) : v; };
const valS = (s, x) => x.pv * .5 + V(x).cout * 60 + D[x.n].et * 20 + x.plus + x.eq.length * 80 - (E(x, 'apophis', 1) || E(x, 'bennu', 1) || (E(x, 'sinouhe', 1) && !s.once['ex' + x.u]) ? 150 : 0) - (x.statue ? 500 : 0);
export function coups(s) {
  const k = s.actif, j = s.j[k], a = s.j[1 - k], o = [], di = dispo(j), vus = new Set(), P = pers(s, k), W = pers(s, 1 - k);
  for (const c of j.main) { const cle = c.n + ':' + c.e + ':' + (c.red || 0) + (c.gra || 0); if (vus.has(cle)) continue; vus.add(cle); if (coutC(s, k, c) > di + (G(s, k, 'mama-ocllo') ? 1 : 0)) continue; const d = D[c.n];
    if (d.et) { const n = sacN(s, k, c), sac = []; if (n) { const L = P.slice().sort((p, q) => valS(s, p) - (n > 1 && sacV(p) > 1 ? 300 : 0) - valS(s, q) + (n > 1 && sacV(q) > 1 ? 300 : 0)); let t = 0; for (const x of L) { if (t >= n) break; sac.push(x.u); t += sacV(x); } if (t < n) continue; } else if (!libres(s, k).length) continue;
      for (const l of L2) { if (coutPose(s, k, c, l) > di) continue; for (let q = 0; q < 3; q++) { const oc = j[l][q], f = j.front[q]; if (oc && !sac.includes(oc.u)) continue; if (l === 'back' && (!f || sac.includes(f.u))) continue; o.push({ t: 'p', u: c.u, l, c: q, sac }); } } }
    else if (d.type === 'Artefact') { if (coutC(s, k, c) > di || loi(s) === 'thor') continue; for (const x of ciblesArt(s, k, c)) o.push({ t: 'a', u: c.u, ci: x.u }); } else if (d.type === 'Territoire') { if (coutC(s, k, c) <= di) o.push({ t: 't', u: c.u }); } else if (coutC(s, k, c) <= di && !rituelVain(s, k, c.n)) o.push({ t: 'r', u: c.u }); }
  for (const y of accomplissements(s, k)) if (y.l !== 'back') o.push(y);
  for (let c = 0; c < 3; c++) { const x = j.front[c]; if (!x) continue; V(x).att.forEach((z, i) => { if (peutAttaquer(s, k, c, i)) for (const [cc, l] of cibles(s, k, c, i)) o.push({ t: 'x', c, i, cc, l }); }); if (ultPret(s, k, c)) o.push({ t: 'u', c }); }
  for (const x of P) for (const q of ultEqPret(s, k, x)) o.push({ t: 'ue', u: x.u, q: q.u });
  for (const l of L2) for (let c = 0; c < 3; c++) { if (!peutBouger(s, k, l, c)) continue; const n = coutBouge(s, k, j[l][c]); for (const [m, d] of versOu(s, k, l, c)) if (!j[m][d] || n === 0) o.push({ t: 'b', de: [l, c], vers: [m, d] }); }
  for (const e of extras(s, k)) if (e.t !== 'o' || q_(s, k, 'yamata-no-orochi', 2).pv < q_(s, k, 'yamata-no-orochi', 2).max * .6) if (e.t !== 'h' || j.main.length > 2) o.push({ t: e.t }); if (pouvoirPret(s, k)) o.push({ t: 'g' }); return o;
}
export const ciblesArt = (s, k, c) => c.n === 'gleipnir' ? pers(s, 1 - k).filter(x => !eqs(x, 'gleipnir') && !x.statue) : pers(s, k).filter(x => !eqs(x, c.n));
// Pourquoi une carte de la main ne peut pas être jouée maintenant. Une réponse vide : elle est jouable, et l'écran l'entoure d'or.
export function empeche(s, k, c) {
  const j = s.j[k], d = D[c.n], di = dispo(j), il = n => `Il te manque ${n - di} Ferveur`, n = coutC(s, k, c);
  if (d.et) { const m = Math.min(n, coutPose(s, k, c, 'back')), q = sacN(s, k, c); if (m > di) return il(m); const t = pers(s, k).reduce((a, x) => a + sacV(x), 0); if (q > t) return q > 1 ? `Il faut ${q} sacrifices` : 'Il faut un personnage à sacrifier'; if (q && n > di && !j.front.some(f => f && t - sacV(f) >= q)) return il(n); if (!q) { const L = libres(s, k); if (!L.length) return 'Aucune place : pose d’abord un guerrier au front, ou attends qu’une case se libère'; if (!L.some(([l]) => coutPose(s, k, c, l) <= di)) return il(n); } return ''; }
  if (n > di) return il(n); if (d.type === 'Artefact' && loi(s) === 'thor') return 'Un monde sans armes : plus aucun Artefact ne se joue'; if (d.type === 'Artefact' && !ciblesArt(s, k, c).length) return c.n === 'gleipnir' ? 'Aucun personnage adverse à lier' : 'Aucun personnage pour le porter'; if (d.type === 'Rituel') return rituelVain(s, k, c.n); return '';
}
// flou : une part de hasard, pour un adversaire moins fort
export function meilleur(s, flou = 0) {
  const k = s.actif; let b = null, t = note(s, k) + 12; for (const a of coups(s)) { const z = sim(s); agir(z, a); const v = note(z, k) - (a.t === 'b' ? 6 : 0) + (flou ? (Math.random() - .5) * flou : 0); if (v > t) { t = v; b = a; } } return b || { t: 'f' };
}
// ce qu'une attaque va faire, pour l'annoncer au joueur
export function apercu(s, a) {
  const k = s.actif, adv = 1 - k, z = sim(s), det = []; if (a.t === 'x') { const l = a.l === 'back' ? 'back' : 'front', W = s.j[adv], y = W[l][a.cc] || W.back[a.cc]; degats(s, k, a.c, a.i, y, undefined, det); } z.att = []; z.j[adv].trap = []; z.log = []; agir(z, a); const o = []; const touches = z.log.filter(e => e.t === 'touche');
  for (const x of pers(s, adv)) { const q = ou(z, x.u); if (!q || q.k !== adv) o.push({ u: x.u, n: x.n, tombe: 1 }); else if (q.x.pv !== x.pv) o.push({ u: x.u, n: x.n, pv: q.x.pv }); } return { effets: o, lp: s.j[adv].lp - z.j[adv].lp, fin: z.fini === k, det, premier: touches[0]?.n };
}
