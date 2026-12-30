// La Trinité : trois champions contre trois, un choix secret à chaque manche, aucun hasard. Les règles et l'adversaire, sans aucun affichage.
import { D } from './donnees.js'; import { LIENS } from './donnees.js';

// ------------------------------------------------------------ un champion : ce que sa carte donne dans ce mode
const V = (id, e) => D[id].v[Math.min(e, D[id].v.length - 1)], nombre = (t, r) => { const m = t.match(r); return m ? +m[1].replace(/\s/g, '') : 0; };
export const etoiles = (id, e = 0) => { const v = V(id, e); return v.niv * (v.r === 5 ? 2 : 1); };           // dorées et rouges comprises ; celles d'un Prime comptent double
export function champion(id, e = 0) {
  const d = D[id], v = V(id, e), t = v.sup.replace(/[\u00a0\u202f]/g, ' '), a = v.att, deux = a.length > 1;
  return { id, e: Math.min(e, d.v.length - 1), nom: d.nom, myth: d.myth, type: d.type, roy: d.roy, et: etoiles(id, e), pv: v.pv, r: v.r, vif: deux || a[0][1] < 3 ? a[0] : null, lourd: deux ? a.at(-1) : a[0][1] >= 3 ? a[0] : null, ult: v.ult?.[0],
    sd: nombre(t, /\+(\d[\d ]*) dégâts/), sp: nombre(t, /protège de (\d[\d ]*) dégâts/), ss: nombre(t, /soigne (\d[\d ]*) PV/), sf: nombre(t, /ajoute (\d) Ferveur/), sv: nombre(t, /adversaire perd (\d) Ferveur/) };
}
const amis = new Set(); for (const l of LIENS) for (const a of l.c) for (const b of l.c) if (a !== b) amis.add(a + ':' + b);
export const lies = (a, b) => amis.has(a + ':' + b);

// ------------------------------------------------------------ les accords d'un trio
export const ACCORDS = {
  'Égyptien': ['Outre-tombe', 'Un champion tombé donne encore son soutien.'], 'Romain': ['Légion', '200 dégâts de plus tant que les trois sont debout.'], 'Nordique': ['Fureur', '400 dégâts de plus sous les deux tiers de ses PV.'], 'Japonais': ['Mirage', 'Changer est gratuit, et celui qui entre subit 100 dégâts de moins.'], 'Inca': ['Plein soleil', '200 dégâts de plus avec 5 Ferveur ou plus.'],
  royaumes: ['Les trois mondes', 'Un côté de ton triangle est toujours allumé.'], 'Monstre': ['La Meute', '100 dégâts de plus.'], 'Héros': ['Les Horaces', '300 dégâts de plus par champion déjà tombé.'], 'Divinité': ['La Triade', 'Leur garde riposte avec leur attaque forte.'],
};
export const QUI = { 'Égyptien': 'Trois Égyptiens', 'Romain': 'Trois Romains', 'Nordique': 'Trois Nordiques', 'Japonais': 'Trois Japonais', 'Inca': 'Trois Incas', royaumes: 'Un champion de chaque royaume', 'Monstre': 'Trois Monstres', 'Héros': 'Trois Héros', 'Divinité': 'Trois Divinités' };
export function accords(T) { if (T.length < 3) return []; const a = []; if (T.every(c => c.myth === T[0].myth)) a.push(T[0].myth); if (new Set(T.map(c => c.roy)).size === 3) a.push('royaumes'); if (T.every(c => c.type === T[0].type)) a.push(T[0].type); return a; }

// ------------------------------------------------------------ les règles
export const R = { gain: 2, max: 7, depart: 3, change: 1, cotes: 3, eclipse: 10, limite: 30 };
export const debut = (A, B, a, b) => ({ t: 1, j: [[A, a], [B, b]].map(([T, ac]) => ({ T, pv: T.map(c => c.pv), f: 0, F: R.depart, L: 0, ac: ac || null, g: 0 })), fini: null });
export const debout = j => [0, 1, 2].filter(i => j.pv[i] > 0);
export const cotes = j => j.ac === 'royaumes' ? 2 : R.cotes;
export const prixChange = (j, i) => i === j.f || j.pv[j.f] <= 0 || lies(j.T[i].id, j.T[j.f].id) || j.ac === 'Japonais' ? 0 : R.change;
// Tous les choix possibles d'un camp : [champion, geste, prix]. V vif, L lourd, G garde, T coup de Trinité.
export function options(j) {
  const o = []; for (const i of debout(j)) { const c = j.T[i], p = prixChange(j, i), d = j.F - p; if (d < 0) continue; if (!(j.g && i === j.f)) o.push([i, 'G', p]); if (c.vif && c.vif[1] <= d) o.push([i, 'V', p + c.vif[1]]); if (c.lourd && c.lourd[1] <= d) o.push([i, 'L', p + c.lourd[1]]); if (j.L >= cotes(j)) o.push([i, 'T', p]); } return o.length ? o : [[debout(j)[0], 'G', 0]];
}
// Ce que reçoit le champion i s'il passe devant : dégâts, protection, soins. entre : il vient de changer.
export function appui(j, i, entre) {
  let d = 0, p = 0, s = 0; const v = debout(j), n = v.length; if (j.ac === 'Romain' && n === 3) d += 200; if (j.ac === 'Nordique' && j.pv[i] <= j.T[i].pv * .67) d += 400; if (j.ac === 'Héros') d += (3 - n) * 300; if (j.ac === 'Monstre') d += 100; if (j.ac === 'Inca' && j.F >= 5) d += 200; if (j.ac === 'Japonais' && entre) p += 100;
  for (const q of j.ac === 'Égyptien' ? [0, 1, 2] : v) if (q !== i) { const c = j.T[q]; d += c.sd; p += c.sp; s += c.ss; } return { d, p, s };
}
export const BAT = { V: 'L', L: 'G', G: 'V' };
export function resoudre(s, a, b) {
  const n = { t: s.t + 1, fini: null, j: s.j.map(j => ({ ...j, pv: j.pv.slice() })) }, A = [a, b], ec = s.t >= R.eclipse ? 2 : 1, lu = [0, 0], deg = [0, 0], S = [], tombe = [0, 0], soin = [0, 0];
  for (const k of [0, 1]) { const j = n.j[k]; j.g = A[k][1] === 'G' ? 1 : 0; const entre = A[k][0] !== j.f; j.f = A[k][0]; S[k] = appui(j, j.f, entre); j.F -= A[k][2]; }
  const force = (k, g) => { const j = n.j[k], c = j.T[j.f]; if (g === 'T') return debout(j).reduce((x, q) => x + (j.T[q].vif || j.T[q].lourd)[2], 0) + S[k].d; const v = g === 'V' ? c.vif : c.lourd; return v ? v[2] + S[k].d : 0; };
  for (const k of [0, 1]) {
    const g = A[k][1], h = A[1 - k][1], p = S[1 - k].p, j = n.j[k], c = j.T[j.f]; let x = 0;
    if (g === 'T') { x = force(k, 'T'); j.L = 0; } else if (g === 'V') x = h === 'G' ? 0 : Math.max(100, force(k, 'V') - p); else if (g === 'L') x = h === 'V' ? 0 : Math.max(100, force(k, 'L') - p); else if (h === 'V') x = Math.max(100, force(k, (j.ac === 'Divinité' && c.lourd) || !c.vif ? 'L' : 'V') - p);
    if (g === 'G') j.F++; if (BAT[g] === h) lu[k] = 1; deg[k] = x * ec;
  }
  for (const k of [0, 1]) { const j = n.j[1 - k]; j.pv[j.f] = Math.max(0, j.pv[j.f] - deg[k]); if (lu[k]) n.j[k].L = Math.min(R.cotes, n.j[k].L + 1); }
  for (const k of [0, 1]) { const j = n.j[k]; if (j.pv[j.f] <= 0) { tombe[k] = 1; j.L = Math.min(R.cotes, j.L + 1); j.F = Math.min(R.max, j.F); j.g = 0; } }
  for (const k of [0, 1]) {
    const j = n.j[k], a0 = n.j[1 - k]; if (j.pv[j.f] > 0 && S[k].s) { const av = j.pv[j.f]; j.pv[j.f] = Math.min(j.T[j.f].pv, av + S[k].s); soin[k] = j.pv[j.f] - av; } let g = R.gain; for (const q of debout(j)) if (q !== j.f) g += j.T[q].sf; for (const q of debout(a0)) if (q !== a0.f) g -= a0.T[q].sv; j.F = Math.min(R.max, j.F + Math.max(0, g));
  }
  const v = n.j.map(j => debout(j).length); if (!v[0] || !v[1]) n.fini = !v[0] && !v[1] ? .5 : v[0] ? 1 : 0; else if (n.t > R.limite) { const w = n.j.map(j => j.pv.reduce((x, y) => x + y, 0)); n.fini = w[0] > w[1] ? 1 : w[0] < w[1] ? 0 : .5; }
  n.lu = lu; n.deg = deg; n.tombe = tombe; n.soin = soin; return n;
}

// ------------------------------------------------------------ l'adversaire : il cherche l'équilibre du jeu, puis se trompe un peu selon la table
const val = j => { let v = 0; for (const i of debout(j)) { const c = j.T[i], f = (c.vif?.[2] || 0) * .6 + (c.lourd?.[2] || 0) * .4 + 150; v += j.pv[i] * f + 60000 + (c.sd + c.sp + c.ss) * 120 + c.sf * 40000; } return v + j.F * 14000 + j.L * 45000; };
const note = s => { if (s.fini != null) return s.fini; const a = val(s.j[0]), b = val(s.j[1]); return .02 + .96 / (1 + Math.pow(b / a, 1.6)); };
function equilibre(M, it) {           // stratégies d'équilibre, par appariement des regrets
  const m = M.length, n = M[0].length, ra = new Float64Array(m), rb = new Float64Array(n), sa = new Float64Array(m), sb = new Float64Array(n), pa = new Float64Array(m), pb = new Float64Array(n), ua = new Float64Array(m), ub = new Float64Array(n); let V = 0, w = 0;
  for (let t = 1; t <= it; t++) { let x = 0, y = 0; for (let i = 0; i < m; i++) x += ra[i]; for (let i = 0; i < n; i++) y += rb[i]; for (let i = 0; i < m; i++) pa[i] = x > 0 ? ra[i] / x : 1 / m; for (let i = 0; i < n; i++) pb[i] = y > 0 ? rb[i] / y : 1 / n; ua.fill(0); ub.fill(0);
    let v = 0; for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { ua[i] += M[i][j] * pb[j]; ub[j] += M[i][j] * pa[i]; } for (let i = 0; i < m; i++) v += pa[i] * ua[i]; for (let i = 0; i < m; i++) { ra[i] = Math.max(0, ra[i] + ua[i] - v); sa[i] += t * pa[i]; } for (let j = 0; j < n; j++) { rb[j] = Math.max(0, rb[j] + v - ub[j]); sb[j] += t * pb[j]; } V += t * v; w += t; }
  return { v: V / w, a: Array.from(sa, z => z / w), b: Array.from(sb, z => z / w) };
}
export function analyse(s, d = 2) { const oa = options(s.j[0]), ob = options(s.j[1]), M = oa.map(a => ob.map(b => { const z = resoudre(s, a, b); return z.fini != null || d <= 1 ? note(z) : analyse(z, d - 1).v; })); return { ...equilibre(M, d > 1 ? 260 : 60), oa, ob }; }
const tire = (p, r) => { let x = r(); for (let i = 0; i < p.length; i++) if ((x -= p[i]) <= 0) return i; return p.length - 1; };
// habitude : la part des manches où l'adversaire suit une habitude au lieu de réfléchir, de 0 à 1. manie : son geste préféré.
export function choisir(s, { habitude = 0, manie = 'L' } = {}, r = Math.random) {
  const q = analyse(s, 2), o = q.ob; if (r() < habitude) { const j = s.j[1], L = o.filter(z => (z[0] === j.f || j.pv[j.f] <= 0)), m = L.filter(z => z[1] === 'T').concat(L.filter(z => z[1] === manie)); if (m.length) return m[0]; if (L.length) return L[Math.floor(r() * L.length)]; } return o[tire(q.b, r)];
}
// Un trio pour l'ordinateur : le budget de la table presque entier, un accord la plupart du temps.
export function trioAdverse(b, r = Math.random, ids = Object.keys(D).filter(i => D[i].et && !D[i].wi)) {
  const C = ids.flatMap(i => D[i].v.map((v, e) => [i, e])).filter(([i, e]) => etoiles(i, e) <= b - 2); for (let g = 0; g < 60000; g++) { const t = []; while (t.length < 3) { const c = C[Math.floor(r() * C.length)]; if (!t.some(z => z[0] === c[0])) t.push(c); } const n = t.reduce((a, [i, e]) => a + etoiles(i, e), 0); if (n > b || n < b - 1) continue; const T = t.map(c => champion(...c)), a = accords(T); if (!a.length && r() < .8) continue; return { c: t, ac: a[0] || null }; } return { c: [['la-louve', 0], ['camille', 0], ['harpie', 0]], ac: 'Romain' };
}
