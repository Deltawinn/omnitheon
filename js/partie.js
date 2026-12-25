// La progression du joueur, gardée dans ce navigateur : collection, decks, ressources, temple, missions.
import { D, IDS, MYTHES, ver } from './outils.js';
const CLE = 'omnitheon.1', MIN = 60000;
export const HISTOIRE = false;           // le mode Histoire et ses missions « Et si… » : à concevoir, donc fermés
export const REG = { attente: 10, reserve: 3, prix: 300, essais: 3, saison: 30 };           // chiffres provisoires du prototype
export const NIV = 15, PAS = 100;           // niveaux du temple ; points de gloire par sous-rang de l'Arène
const neuve = () => ({ v: 1, nom: '', av: null, col: {}, decks: [], actif: 0, oboles: 600, ichor: 20, ambroisie: 10, poussiere: 10, sceaux: 3, t0: Date.now(), temple: 1, travaux: null, autel: 1, arene: { p: 0, h: 0, s: 1, debut: Date.now(), max: 0, serie: 0 }, duel: { serie: 0, record: 0, e: 0 }, n15: 1, liens: [], etsi: {}, objets: {}, jour: null, cadeau: { n: 0, j: null }, stats: { victoires: 0, combats: 0, sceaux: 0 }, vitrine: [], reg: { son: true, musique: true, rapide: false }, combat: null, vues: {}, aide: 0, tuto: { e: 0, vus: {}, faits: {} } });
export let G = neuve();
try { const s = JSON.parse(localStorage.getItem(CLE)); if (s?.v === 1) { G = { ...neuve(), ...s, reg: { ...neuve().reg, ...s.reg }, arene: { ...neuve().arene, ...s.arene }, duel: { ...neuve().duel, ...s.duel } }; if (!s.n15) agrandir(s); for (const id in G.col) if (!D[id]) delete G.col[id]; if (!HISTOIRE && G.combat?.c.mode === 'etsi') G.combat = null; if (!s.tuto) G.tuto = { e: s.decks?.length ? 3 : 0, vus: s.decks?.length ? null : {}, faits: {} }; } } catch { }
// Les parties d'avant les quinze niveaux et les six grades : le temple garde son apparence et ne perd rien, l'Arène garde sa place.
function agrandir(s) { const t = s.temple || 1, a = s.arene || {}, q = Math.min(29, (a.r || 0) * 5 + Math.min(4, a.g || 0)); G.temple = t < 2 ? 1 : Math.min(NIV, Math.ceil(t * 1.5)); if (G.travaux) G.travaux.vers = Math.min(NIV, G.temple + 1); G.arene = { ...neuve().arene, p: q * PAS, h: q, max: q, s: a.s || 1, debut: a.debut || Date.now() }; }
export const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(G)); } catch { } };
export function effacer() { G = neuve(); garder(); }
try { navigator.storage?.persist?.(); } catch { }

// ------------------------------------------------------------ collection : deux exemplaires jouables au plus, le reste en doublons
export const possede = id => (G.col[id]?.ex.length || 0) + (G.col[id]?.d || 0), nbCartes = () => IDS.filter(possede).length;
export function recevoir(id) { const n = !G.col[id], c = G.col[id] ||= { ex: [], d: 0 }; if (c.ex.length < 2) c.ex.push(0); else c.d++; return { neuve: n, d: c.d, ex: c.ex.length }; }
const tri = id => G.col[id].ex.sort((a, b) => b - a), estPerso = id => D[id].et > 0;
export const meilleur = id => G.col[id]?.ex.length ? (estPerso(id) || D[id].type === 'Territoire' ? Math.max(...G.col[id].ex) : G.col[id].ex[0]) : 0;
// Ce qu'il faut pour faire progresser une carte. Un personnage s'éveille, un Artefact s'enchante, un Territoire s'améliore.
export const PALIER = [0, 4, 7];
export function progres(id, choixE) {
  const c = G.col[id], d = D[id]; if (!c || d.type === 'Rituel') return null;
  if (d.type === 'Artefact') { const i = c.ex.findIndex(e => !e), k = i < 0 ? 0 : i, e = choixE || 1, neuf = i >= 0; return { i: k, de: c.ex[k], vers: e, verbe: 'Enchanter', d: neuf ? d.v[e].doublons : 0, res: ['poussiere', 20], niveau: 1, neuf }; }
  const max = d.v.length - 1; let i = -1; c.ex.forEach((e, k) => { if (e < max && (i < 0 || e > c.ex[i])) i = k; }); if (i < 0) return null; const e = c.ex[i] + 1, v = d.v[e], prime = v.r === 5;
  return { i, de: c.ex[i], vers: e, verbe: d.type === 'Territoire' ? 'Améliorer' : 'Éveiller', d: v.doublons || 0, res: d.type === 'Territoire' ? null : prime ? ['objet', 1] : ['ambroisie', e * 10], niveau: prime ? PALIER[2] : PALIER[e], prime };
}
const aRes = (id, r) => !r || (r[0] === 'objet' ? (G.objets[id] || 0) >= r[1] : G[r[0]] >= r[1]);
export const manque = (id, p) => ({ d: Math.max(0, p.d - G.col[id].d), res: !aRes(id, p.res), niveau: G.temple < p.niveau });
export const pret = (id, e) => { const p = progres(id, e); if (!p) return false; const m = manque(id, p); return !m.d && !m.res && !m.niveau; };
export function progresser(id, e) { const p = progres(id, e); if (!p || !pret(id, e)) return null; const c = G.col[id]; c.d -= p.d; if (p.res) { if (p.res[0] === 'objet') G.objets[id] -= p.res[1]; else G[p.res[0]] -= p.res[1]; } c.ex[p.i] = p.vers; if (D[id].type !== 'Artefact') tri(id); garder(); return p; }
// L'Autel : un doublon contre des oboles
export const VALEUR = [20, 40, 80, 160, 400], rendAutel = id => Math.round(VALEUR[Math.min(4, D[id].v[0].r)] * (1 + .25 * (G.autel - 1)));
export function sacrifierDoublon(id, n = 1) { const c = G.col[id]; n = Math.min(n, c.d); c.d -= n; const o = n * rendAutel(id); G.oboles += o; garder(); return o; }

// ------------------------------------------------------------ decks : 40 cartes, deux exemplaires au plus, le nom du joueur
export const deck = (i = G.actif) => G.decks[i], total = d => Object.values(d.c).reduce((a, n) => a + n, 0);
export const listeDeck = d => { const o = []; for (const id of IDS) for (let q = 0; q < (d.c[id] || 0); q++) o.push([id, G.col[id]?.ex[q] ?? 0]); return o; };
export const manquants = d => IDS.reduce((a, id) => a + Math.max(0, (d.c[id] || 0) - (G.col[id]?.ex.length || 0)), 0);
export const LIM = { cartes: 40, persos: 24, territoires: 3 };
export function fautes(d) { const l = [], t = total(d), p = IDS.reduce((a, id) => a + (D[id].et ? d.c[id] || 0 : 0), 0), r = IDS.reduce((a, id) => a + (D[id].type === 'Territoire' ? d.c[id] || 0 : 0), 0), m = manquants(d); if (t < 40) l.push(`Il manque ${40 - t} carte${t < 39 ? 's' : ''}`); if (t > 40) l.push(`${t - 40} carte${t > 41 ? 's' : ''} en trop`); if (p < 24 && t >= 40) l.push('Il faut au moins 24 personnages'); if (r > 3) l.push('Trois Territoires au maximum'); if (m) l.push('Des cartes de ce deck ne sont plus à toi'); if (!d.g || !possede(d.g)) l.push('Choisis un Gardien'); return l; }
export const jouable = d => d && !fautes(d).length;

// ------------------------------------------------------------ construire un deck pour l'ordinateur, ou le premier deck du joueur
export const hasard = g => () => { g = (g + 0x6D2B79F5) | 0; let t = Math.imul(g ^ (g >>> 15), 1 | g); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const parM = (m, f = () => true) => IDS.filter(id => D[id].myth === m && f(D[id]));
export function deckPremier(m) {           // le premier deck : les cartes simples de sa mythologie, une seule Ultra Rare
  const o = {}, r = id => D[id].v[0].r, k = MYTHES.indexOf(m), autre = MYTHES[(k + 2) % 5], A = parM(m), ultra = { Romain: 'mercure', Égyptien: 'sobek', Nordique: 'tyr', Japonais: 'susanoo', Inca: 'inti' }[m];
  for (const id of A) if (r(id) < 2) o[id] = 2; else if (r(id) === 2) o[id] = 1; o[ultra] = 1; let n = Object.values(o).reduce((a, b) => a + b, 0);
  for (const id of parM(autre, d => d.et && d.et <= 3)) { if (n >= 40) break; const q = Math.min(2, 40 - n); if (r(id) < 2) { o[id] = q; n += q; } } for (const id of parM(autre, d => !d.et && d.v[0].r < 2)) { if (n >= 40) break; o[id] = 1; n++; } return { c: o, ultra, autre };
}
export function commencer(m) { const p = deckPremier(m); for (const id in p.c) for (let q = 0; q < p.c[id]; q++) recevoir(id); G.decks = [{ nom: 'Mon premier deck', g: p.ultra, c: p.c }]; G.actif = 0; G.av = p.ultra; G.vitrine = [p.ultra]; garder(); }
export function deckAdverse({ myth, force = 0, graine, avec = [], sans2 }) {
  const r = hasard(graine), k = MYTHES.indexOf(myth), autre = sans2 ? null : MYTHES[(k + 1 + Math.floor(r() * 4)) % 5], P = [], max = [1, 3, 6][force];
  for (const id of IDS) { const d = D[id]; if (d.myth !== myth && d.myth !== autre) continue; const q = d.v[0].r >= (force ? 3 : 2) ? 1 : 2; for (let i = 0; i < q; i++) P.push([id, r() + (d.myth === myth ? .35 : 0) - (force === 0 ? d.v[0].r * .3 : 0)]); }
  P.sort((a, b) => b[1] - a[1]); const L = [], n = { g: 0, T: 0, p: 0, x: 0 }, e = id => { const m = D[id].v.length - 1; if (!force) return 0; if (force === 1) return Math.min(m, r() < .25 ? 1 : 0); const z = r(); return Math.min(m, z < .2 ? 2 : z < .7 ? 1 : 0); };
  for (const id of avec) { L.push([id, force > 1 ? D[id].v.length - 1 : e(id)]); if (D[id].et) n.p++; else n.x++; if (D[id].v[0].r >= 3) n.g++; }
  for (const [id] of P) { if (L.length >= 40) break; const d = D[id]; if (L.filter(c => c[0] === id).length >= 2 || (avec.includes(id) && d.v[0].r >= 3)) continue; if (d.type === 'Territoire' && n.T >= 2) continue; if (d.v[0].r >= 3 && n.g >= max) continue; if (!d.et && n.x >= 14) continue; if (d.et && n.p >= 27) continue; L.push([id, e(id)]); d.et ? n.p++ : n.x++; if (d.type === 'Territoire') n.T++; if (d.v[0].r >= 3) n.g++; }
  return L;
}
// Les adversaires. Mortel, Héros, Divin : le deck, l'éveil et la justesse de l'ordinateur changent.
export const DIFF = [{ nom: 'Mortel', flou: 1500, lp: -600, niveau: 1, c: 'var(--bronze)' }, { nom: 'Héros', flou: 200, lp: -100, niveau: 3, c: 'var(--argent)' }, { nom: 'Divin', flou: 0, lp: 100, niveau: 6, c: 'var(--dore)' }];
export const ENTR = [{ id: 'flavia', nom: 'Flavia', myth: 'Romain', g: 'la-louve', av: 'camille', titre: 'La vestale' }, { id: 'nebet', nom: 'Nebet', myth: 'Égyptien', g: 'momie', av: 'sphinx', titre: 'La scribe' }, { id: 'runa', nom: 'Runa', myth: 'Nordique', g: 'huginn', av: 'hervor', titre: 'La graveuse de runes' }, { id: 'haruka', nom: 'Haruka', myth: 'Japonais', g: 'kitsune', av: 'orihime', titre: 'La gardienne du sanctuaire' }, { id: 'quilla', nom: 'Quilla', myth: 'Inca', g: 'puma', av: 'mama-ocllo', titre: 'La tisserande' }];
export const ATEL = [{ id: 'vulcain', nom: 'Vulcain', lieu: 'Sous l’Etna', myth: 'Romain', g: 'pegase', av: 'mjollnir' }, { id: 'ptah', nom: 'Ptah', lieu: 'Memphis', myth: 'Égyptien', g: 'imhotep' }, { id: 'brokk', nom: 'Brokk et Eitri', lieu: 'La forge des nains', myth: 'Nordique', g: 'fafnir' }, { id: 'ishikoridome', nom: 'Ishikoridome', lieu: 'La grotte céleste', myth: 'Japonais', g: 'hikoboshi' }, { id: 'cuzco', nom: 'Les orfèvres de Cuzco', lieu: 'Cuzco', myth: 'Inca', g: 'yacana' }];
export const MISSIONS = IDS.filter(id => D[id].v.some(v => v.mission)).map(id => ({ id, nom: D[id].v.find(v => v.mission).mission, objet: D[id].v.find(v => v.objet)?.objet, myth: D[id].myth }));
export const etsiOuvert = id => (G.col[id]?.ex || []).some(e => ver(id, e).r >= 4);           // le personnage doit être Légendaire
const NOMS = ['Yggdra', 'Selkis92', 'Kintsugi', 'NoxAeterna', 'Brumaire', 'Oubaste', 'Camarade_Ursus', 'Ananké', 'Tlaloc_7', 'Vesper', 'Hinode', 'Ravnheim', 'Séléné', 'Q’ente', 'Marius_II'];
export function adversaire(force) { const g = Math.floor(Math.random() * 1e9), r = hasard(g), m = MYTHES[Math.floor(r() * 5)], P = IDS.filter(id => D[id].et && D[id].myth === m); return { nom: NOMS[Math.floor(r() * NOMS.length)], myth: m, g: P[Math.floor(r() * P.length)], av: P[Math.floor(r() * P.length)], diff: force, graine: g }; }

// ------------------------------------------------------------ l'Arène : six grades, cinq sous-rangs chacun, un par mythologie
export const sousRang = (p = G.arene.p) => Math.min(29, Math.floor(p / PAS)), gradeDe = q => Math.floor(q / 5);
export const GLOIRE = [[45, 0], [42, 10], [38, 15], [34, 20], [30, 20], [28, 22]];           // ce que gagne une victoire, ce que perd une défaite, par grade
export function palier(q) {           // la récompense d'un sous-rang, une fois par saison : le premier de chaque grade est le plus gros
  const g = gradeDe(q), k = q % 5; if (!q) return []; return [[['sceaux', [0, 2, 2, 3, 3, 5][g]], ['ichor', [0, 10, 15, 20, 30, 60][g]]], [['oboles', 100 + 60 * g]], [['ambroisie', 4 + 3 * g]], [['poussiere', 8 + 4 * g]], [['sceaux', g < 3 ? 1 : 2], ['oboles', 100 + 60 * g]]][k];
}
export const adversaireArene = () => adversaire(Math.min(2, Math.floor((gradeDe(sousRang()) + (Math.random() < .4 ? 1 : 0)) / 2)));
export function monter() { const a = G.arene, q = sousRang(), o = {}; if (q <= a.h) return null; const de = a.h; while (a.h < q) for (const [k, n] of palier(++a.h)) { G[k] += n; o[k] = (o[k] || 0) + n; } a.max = Math.max(a.max, q); garder(); return { q, grade: gradeDe(q) > gradeDe(de), dons: Object.entries(o) }; }

// ------------------------------------------------------------ le Duel : vingt cartes choisies dans le deck, les mêmes points de vie pour tous
export const TEMPS = { arene: 60, duel: 30 }, DUEL = { pv: 1000, cartes: 20, persos: 12, tours: 6, avance: 3, eclats: 10 };           // secondes par tour ; six tours chacun, 4 Ferveur dès le premier ; dix éclats forment un sceau
export function vingt(L) {           // vingt cartes parmi quarante : une base de personnages rapides, puis les plus fortes
  const o = [], n = { p: 0, g: 0, m: 0, a: 0, r: 0, T: 0 }, val = ([id, e]) => D[id].v[0].r * 10 + e * 8 + (D[id].et ? 6 : 0), R = [...L].sort((a, b) => val(b) - val(a)), pris = new Set();
  const va = (f, max) => { R.forEach((c, i) => { if (o.length >= DUEL.cartes || max <= 0 || pris.has(i) || !f(c[0])) return; const d = D[c[0]], k = d.type === 'Territoire' ? 'T' : d.type === 'Rituel' ? 'r' : d.type === 'Artefact' ? 'a' : d.et >= 7 ? 'g' : d.et >= 4 ? 'm' : 'p'; if (n[k] >= { p: 20, g: 2, m: 5, a: 3, r: 2, T: 1 }[k]) return; pris.add(i); n[k]++; max--; o.push(c); }); };
  va(id => D[id].et && D[id].et <= 3, 9); va(id => D[id].et >= 4, 6); va(id => !D[id].et, 5); va(() => true, 20); R.forEach((c, i) => { if (o.length < DUEL.cartes && !pris.has(i)) { pris.add(i); o.push(c); } }); return o;
}
export function duelDe(d) {           // la sélection du joueur, remise d'aplomb si le deck a changé
  const c = {}; let t = 0; for (const id in d.duel || {}) { const q = Math.min(d.duel[id], d.c[id] || 0); if (q > 0) { c[id] = q; t += q; } } if (t === DUEL.cartes && persosDe(c) >= DUEL.persos) return c;
  const o = {}; for (const [id] of vingt(listeDeck(d))) o[id] = (o[id] || 0) + 1; return o;
}
export const persosDe = c => Object.keys(c).reduce((a, id) => a + (D[id].et ? c[id] : 0), 0);
export const listeDuel = d => { const c = duelDe(d), o = []; for (const id of IDS) for (let q = 0; q < (c[id] || 0); q++) o.push([id, G.col[id]?.ex[q] ?? 0]); return o; };
export const adversaireDuel = () => adversaire(G.duel.serie < 3 ? 0 : G.duel.serie < 6 ? 1 : 2);
export const eclats = (bas, max, gagne) => gagne ? 3 : bas <= max / 3 ? 2 : bas <= max * 2 / 3 ? 1 : 0;

// ------------------------------------------------------------ temps : sceaux offerts, travaux du temple, missions du jour
export function offrandes() { const n = Date.now(); const R = reserve(), t = attente() * MIN; if (G.sceaux >= R) { G.t0 = n; return 0; } while (G.sceaux < R && n - G.t0 >= t) { G.sceaux++; G.t0 += t; garder(); } return G.sceaux >= R ? 0 : t - (n - G.t0); }
export const duree = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return s >= 3600 ? `${Math.floor(s / 3600)} h ${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}` : s >= 60 ? `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')}` : `${s} s`; };
// Quinze niveaux, trois par âge. Le premier niveau d'un âge ouvre quelque chose, les deux autres ajoutent 100 points de vie.
export const TEMPLE = [0, 300, 500, 800, 1200, 1700, 2300, 3000, 3900, 5000, 6300, 7800, 9600, 11800, 14500], ATTEN = [0, 1, 2, 5, 10, 20, 30, 45, 60, 90, 120, 180, 240, 360, 480], AUTEL = [0, 400, 900, 1600, 2500];
export const age = n => Math.ceil(n / 3), AGES = ['Le bois', 'La pierre', 'Le marbre', 'L’or', 'L’anneau'], pvDepart = (n = G.temple) => 2100 + 100 * (n - 1 - Math.floor((n - 1) / 3));
export const reserve = (n = G.temple) => REG.reserve + (n >= 10) + (n >= 15), attente = (n = G.temple) => n >= 13 ? 8 : REG.attente, essais = (n = G.temple) => REG.essais + (n >= 8) + (n >= 12);
export function nouveau(n) {           // ce qu'apporte le niveau n
  const o = []; if (pvDepart(n) > pvDepart(n - 1)) o.push(['Points de vie au départ', '+ 100']); if (n === PALIER[1]) o.push(['Premier éveil des cartes', 'Ouvert']); if (n === PALIER[2]) o.push(['Second éveil et Primes', 'Ouverts']); for (const d of DIFF) if (d.niveau === n && n > 1) o.push([`Difficulté ${d.nom}`, 'Ouverte']);
  if (reserve(n) > reserve(n - 1)) o.push(['Sceaux en réserve', String(reserve(n))]); if (attente(n) < attente(n - 1)) o.push(['Un sceau offert toutes les', attente(n) + ' min']); if (essais(n) > essais(n - 1)) o.push(['Essais par jour aux Ateliers', String(essais(n))]); return o;
}
export function travaux() { const t = G.travaux; if (!t) return 0; const r = t.fin - Date.now(); if (r > 0) return r; return -1; }
export function ameliorerTemple() { const c = TEMPLE[G.temple]; if (G.temple >= NIV || G.travaux || G.oboles < c) return false; G.oboles -= c; G.travaux = { fin: Date.now() + ATTEN[G.temple] * MIN, vers: G.temple + 1 }; garder(); return true; }
export function finirTravaux() { if (!G.travaux) return 0; G.temple = G.travaux.vers; G.travaux = null; garder(); return G.temple; }
export const prixPresser = () => Math.max(1, Math.ceil(Math.pow(Math.max(0, G.travaux.fin - Date.now()) / MIN, .62)));
const aujourdhui = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
export const DUJOUR = [['victoire', 'Gagner un combat', 1, 'oboles', 150], ['poser', 'Poser 10 personnages', 10, 'oboles', 120], ['sceau', 'Ouvrir un sceau', 1, 'oboles', 100], ['gardien', 'Lancer le pouvoir de ton Gardien', 3, 'ichor', 5], ['lien', 'Découvrir une Constellation', 1, 'ichor', 10]];
export const CADEAUX = [['oboles', 100], ['poussiere', 5], ['oboles', 200], ['sceaux', 1], ['ambroisie', 10], ['ichor', 15], ['sceaux', 2]];
export function jour() { const j = aujourdhui(); if (G.jour?.j !== j) { G.jour = { j, p: {}, pris: {}, essais: essais() }; garder(); } const a = G.arene; if (Date.now() - a.debut > REG.saison * 864e5) { a.debut = Date.now(); a.s++; a.h = Math.max(0, gradeDe(sousRang()) - 1) * 5; a.p = a.h * PAS; a.serie = 0; garder(); } return G.jour; }
export const avancer = (k, n = 1) => { jour().p[k] = (G.jour.p[k] || 0) + n; garder(); };
export const aPrendre = () => { const j = jour(); return DUJOUR.filter(m => (j.p[m[0]] || 0) >= m[2] && !j.pris[m[0]]).length + (G.cadeau.j !== j.j ? 1 : 0); };
export function prendre(k) { const j = jour(), m = DUJOUR.find(m => m[0] === k); if (!m || j.pris[k] || (j.p[k] || 0) < m[2]) return null; j.pris[k] = 1; G[m[3]] += m[4]; garder(); return [m[3], m[4]]; }
export function prendreCadeau() { const j = jour(); if (G.cadeau.j === j.j) return null; const c = CADEAUX[G.cadeau.n % 7]; G.cadeau = { n: G.cadeau.n + 1, j: j.j }; G[c[0]] += c[1]; garder(); return c; }

// ------------------------------------------------------------ les sceaux : cinq cartes, une par mythologie ; le royaume du sceau sort deux fois plus
export const SCEAUX = { thor: { nom: 'Sceau de Thor', r: 'c', adj: 'célestes' }, sekhmet: { nom: 'Sceau de Sekhmet', r: 't', adj: 'terrestres' }, pluton: { nom: 'Sceau de Pluton', r: 'a', adj: 'abyssales' } };
export const TAUX = [46, 30, 16, 6.5, 1.5];
export function tirer(s) {
  const roy = SCEAUX[s].r, o = [], ordre = [...MYTHES].sort(() => Math.random() - .5); ordre.forEach((m, i) => { let t = TAUX.slice(); if (i === 4) { t[1] += t[0]; t[0] = 0; } let x = Math.random() * 100, r = 0; while (r < 4 && (x -= t[r]) >= 0) r++; const P = parM(m, d => d.v[0].r === r), w = P.map(id => D[id].roy === roy ? 2 : 1); let y = Math.random() * w.reduce((a, b) => a + b, 0), k = 0; while ((y -= w[k]) >= 0) k++; o.push(P[k]); });
  o.sort((a, b) => D[a].v[0].r - D[b].v[0].r); G.stats.sceaux++; const infos = o.map(id => recevoir(id)); avancer('sceau'); garder(); return { cartes: o, infos };
}
export function payerSceau() { offrandes(); if (G.sceaux > 0) { if (G.sceaux >= reserve()) G.t0 = Date.now(); G.sceaux--; garder(); return true; } if (G.oboles >= REG.prix) { G.oboles -= REG.prix; garder(); return true; } return false; }

// ------------------------------------------------------------ récompenses d'un combat
export function recompenser(c, gagne, { abandon, bas = 1, max = 1 } = {}) {
  G.stats.combats++; const o = []; const don = (k, n) => { if (!n || abandon) return; if (k === 'objet') G.objets[c.mission] = (G.objets[c.mission] || 0) + n; else G[k] += n; o.push([k, n]); };
  if (gagne) { G.stats.victoires++; avancer('victoire'); }
  if (c.mode === 'libre') { don('oboles', gagne ? [60, 110, 180][c.diff] : 20); if (gagne && c.diff) don('ambroisie', c.diff * 3); }
  if (c.mode === 'etsi') { if (gagne) { const f = (G.etsi[c.mission] || 0) <= c.diff; don('oboles', [80, 140, 200][c.diff]); don('ambroisie', [4, 10, 12][c.diff]); if (c.diff === 2) don('objet', 1); if (f) G.etsi[c.mission] = c.diff + 1; } else don('oboles', 20); }
  if (c.mode === 'atelier') { if (gagne) { don('poussiere', [6, 12, 20][c.diff]); don('oboles', 50); } else don('poussiere', 1); }
  if (c.mode === 'arene') { const a = G.arene, g = gradeDe(sousRang()); if (gagne) { a.serie++; const n = GLOIRE[g][0] + 5 * Math.min(3, a.serie - 1); a.p += n; o.push(['gloire', n]); don('oboles', 120 + g * 20); } else { a.serie = 0; const n = Math.min(GLOIRE[g][1], a.p - g * 5 * PAS); a.p -= n; if (n) o.push(['gloire', -n]); don('oboles', 20); } }
  if (c.mode === 'duel') { const d = G.duel, n = abandon ? 0 : eclats(bas, max, gagne); if (gagne) { d.serie++; d.record = Math.max(d.record, d.serie); } else d.serie = 0; if (n) { d.e += n; o.push(['eclats', n]); } don('oboles', 10 * n + (gagne ? 10 * Math.min(4, d.serie) : 0)); if (d.e >= DUEL.eclats) { d.e -= DUEL.eclats; don('sceaux', 1); } }
  garder(); return o;
}
