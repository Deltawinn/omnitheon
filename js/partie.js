// La progression du joueur, gardée dans ce navigateur : collection, decks, ressources, temple, missions.
import { D, IDS, MYTHES, ver } from './outils.js';
const CLE = 'omnitheon.1', MIN = 60000;
export const HISTOIRE = false;           // le mode Histoire et ses missions « Et si… » : à concevoir, donc fermés
export const REG = { attente: 10, reserve: 3, prix: 300, essais: 3, saison: 30 };           // chiffres provisoires du prototype
const neuve = () => ({ v: 1, nom: '', av: null, col: {}, decks: [], actif: 0, oboles: 600, ichor: 20, ambroisie: 10, poussiere: 10, sceaux: 3, t0: Date.now(), temple: 1, travaux: null, autel: 1, arene: { r: 0, g: 0, s: 1, debut: Date.now(), max: 0 }, liens: [], etsi: {}, objets: {}, jour: null, cadeau: { n: 0, j: null }, stats: { victoires: 0, combats: 0, sceaux: 0 }, vitrine: [], reg: { son: true, musique: true, rapide: false }, combat: null, vues: {}, aide: 0, tuto: { e: 0, vus: {}, faits: {} } });
export let G = neuve();
try { const s = JSON.parse(localStorage.getItem(CLE)); if (s?.v === 1) { G = { ...neuve(), ...s, reg: { ...neuve().reg, ...s.reg }, arene: { ...neuve().arene, ...s.arene } }; for (const id in G.col) if (!D[id]) delete G.col[id]; if (!HISTOIRE && G.combat?.c.mode === 'etsi') G.combat = null; if (!s.tuto) G.tuto = { e: s.decks?.length ? 3 : 0, vus: s.decks?.length ? null : {}, faits: {} }; } } catch { }
export const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(G)); } catch { } };
export function effacer() { G = neuve(); garder(); }
try { navigator.storage?.persist?.(); } catch { }

// ------------------------------------------------------------ collection : deux exemplaires jouables au plus, le reste en doublons
export const possede = id => (G.col[id]?.ex.length || 0) + (G.col[id]?.d || 0), nbCartes = () => IDS.filter(possede).length;
export function recevoir(id) { const n = !G.col[id], c = G.col[id] ||= { ex: [], d: 0 }; if (c.ex.length < 2) c.ex.push(0); else c.d++; return { neuve: n, d: c.d, ex: c.ex.length }; }
const tri = id => G.col[id].ex.sort((a, b) => b - a), estPerso = id => D[id].et > 0;
export const meilleur = id => G.col[id]?.ex.length ? (estPerso(id) || D[id].type === 'Territoire' ? Math.max(...G.col[id].ex) : G.col[id].ex[0]) : 0;
// Ce qu'il faut pour faire progresser une carte. Un personnage s'éveille, un Artefact s'enchante, un Territoire s'améliore.
export const PALIER = [0, 3, 5];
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
export const DIFF = [{ nom: 'Mortel', flou: 1500, lp: -600, niveau: 1, c: 'var(--bronze)' }, { nom: 'Héros', flou: 200, lp: -100, niveau: 2, c: 'var(--argent)' }, { nom: 'Divin', flou: 0, lp: 100, niveau: 4, c: 'var(--dore)' }];
export const ENTR = [{ id: 'flavia', nom: 'Flavia', myth: 'Romain', g: 'la-louve', av: 'camille', titre: 'La vestale' }, { id: 'nebet', nom: 'Nebet', myth: 'Égyptien', g: 'momie', av: 'sphinx', titre: 'La scribe' }, { id: 'runa', nom: 'Runa', myth: 'Nordique', g: 'huginn', av: 'hervor', titre: 'La graveuse de runes' }, { id: 'haruka', nom: 'Haruka', myth: 'Japonais', g: 'kitsune', av: 'orihime', titre: 'La gardienne du sanctuaire' }, { id: 'quilla', nom: 'Quilla', myth: 'Inca', g: 'puma', av: 'mama-ocllo', titre: 'La tisserande' }];
export const ATEL = [{ id: 'vulcain', nom: 'Vulcain', lieu: 'Sous l’Etna', myth: 'Romain', g: 'pegase', av: 'mjollnir' }, { id: 'ptah', nom: 'Ptah', lieu: 'Memphis', myth: 'Égyptien', g: 'imhotep' }, { id: 'brokk', nom: 'Brokk et Eitri', lieu: 'La forge des nains', myth: 'Nordique', g: 'fafnir' }, { id: 'ishikoridome', nom: 'Ishikoridome', lieu: 'La grotte céleste', myth: 'Japonais', g: 'hikoboshi' }, { id: 'cuzco', nom: 'Les orfèvres de Cuzco', lieu: 'Cuzco', myth: 'Inca', g: 'yacana' }];
export const MISSIONS = IDS.filter(id => D[id].v.some(v => v.mission)).map(id => ({ id, nom: D[id].v.find(v => v.mission).mission, objet: D[id].v.find(v => v.objet)?.objet, myth: D[id].myth }));
export const etsiOuvert = id => (G.col[id]?.ex || []).some(e => ver(id, e).r >= 4);           // le personnage doit être Légendaire
const NOMS = ['Yggdra', 'Selkis92', 'Kintsugi', 'NoxAeterna', 'Brumaire', 'Oubaste', 'Camarade_Ursus', 'Ananké', 'Tlaloc_7', 'Vesper', 'Hinode', 'Ravnheim', 'Séléné', 'Q’ente', 'Marius_II'];
export function adversaireArene() { const g = Math.floor(Math.random() * 1e9), r = hasard(g), m = MYTHES[Math.floor(r() * 5)], f = Math.min(2, Math.floor((G.arene.r + (r() < .4 ? 1 : 0)) / 2)), P = IDS.filter(id => D[id].et && D[id].myth === m); return { nom: NOMS[Math.floor(r() * NOMS.length)], myth: m, g: P[Math.floor(r() * P.length)], av: P[Math.floor(r() * P.length)], force: f, graine: g }; }

// ------------------------------------------------------------ temps : sceaux offerts, travaux du temple, missions du jour
export function offrandes() { const n = Date.now(); if (G.sceaux >= REG.reserve) { G.t0 = n; return 0; } while (G.sceaux < REG.reserve && n - G.t0 >= REG.attente * MIN) { G.sceaux++; G.t0 += REG.attente * MIN; garder(); } return G.sceaux >= REG.reserve ? 0 : REG.attente * MIN - (n - G.t0); }
export const duree = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return s >= 3600 ? `${Math.floor(s / 3600)} h ${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}` : s >= 60 ? `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')}` : `${s} s`; };
export const TEMPLE = [0, 300, 600, 1000, 1500, 2200, 3000, 4000, 5200, 6500], ATTEN = [0, 1, 2, 5, 10, 15, 20, 30, 45, 60], AUTEL = [0, 400, 900, 1600, 2500];
export const age = n => Math.ceil(n / 2), AGES = ['Le bois', 'La pierre', 'Le marbre', 'L’or', 'L’anneau'], pvDepart = (n = G.temple) => 2000 + 100 * n;
export function travaux() { const t = G.travaux; if (!t) return 0; const r = t.fin - Date.now(); if (r > 0) return r; return -1; }
export function ameliorerTemple() { const c = TEMPLE[G.temple]; if (G.temple >= 10 || G.travaux || G.oboles < c) return false; G.oboles -= c; G.travaux = { fin: Date.now() + ATTEN[G.temple] * MIN, vers: G.temple + 1 }; garder(); return true; }
export function finirTravaux() { if (!G.travaux) return 0; G.temple = G.travaux.vers; G.travaux = null; garder(); return G.temple; }
export const prixPresser = () => Math.max(1, Math.ceil(Math.max(0, G.travaux.fin - Date.now()) / MIN));
const aujourdhui = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
export const DUJOUR = [['victoire', 'Gagner un combat', 1, 'oboles', 150], ['poser', 'Poser 10 personnages', 10, 'oboles', 120], ['sceau', 'Ouvrir un sceau', 1, 'oboles', 100], ['gardien', 'Lancer le pouvoir de ton Gardien', 3, 'ichor', 5], ['lien', 'Découvrir une Constellation', 1, 'ichor', 10]];
export const CADEAUX = [['oboles', 100], ['poussiere', 5], ['oboles', 200], ['sceaux', 1], ['ambroisie', 10], ['ichor', 15], ['sceaux', 2]];
export function jour() { const j = aujourdhui(); if (G.jour?.j !== j) { G.jour = { j, p: {}, pris: {}, essais: REG.essais }; garder(); } const a = G.arene; if (Date.now() - a.debut > REG.saison * 864e5) { a.debut = Date.now(); a.s++; a.r = Math.max(0, a.r - 1); a.g = 0; garder(); } return G.jour; }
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
export function payerSceau() { offrandes(); if (G.sceaux > 0) { if (G.sceaux >= REG.reserve) G.t0 = Date.now(); G.sceaux--; garder(); return true; } if (G.oboles >= REG.prix) { G.oboles -= REG.prix; garder(); return true; } return false; }

// ------------------------------------------------------------ récompenses d'un combat
export function recompenser(c, gagne) {
  G.stats.combats++; const o = []; const don = (k, n) => { if (!n) return; if (k === 'objet') G.objets[c.mission] = (G.objets[c.mission] || 0) + n; else G[k] += n; o.push([k, n]); };
  if (gagne) { G.stats.victoires++; avancer('victoire'); }
  if (c.mode === 'libre') { don('oboles', gagne ? [60, 110, 180][c.diff] : 20); if (gagne && c.diff) don('ambroisie', c.diff * 3); }
  if (c.mode === 'etsi') { if (gagne) { const f = (G.etsi[c.mission] || 0) <= c.diff; don('oboles', [80, 140, 200][c.diff]); don('ambroisie', [4, 10, 12][c.diff]); if (c.diff === 2) don('objet', 1); if (f) G.etsi[c.mission] = c.diff + 1; } else don('oboles', 20); }
  if (c.mode === 'atelier') { if (gagne) { don('poussiere', [6, 12, 20][c.diff]); don('oboles', 50); } else don('poussiere', 1); }
  if (c.mode === 'arene') { const a = G.arene; if (gagne) { a.g++; don('oboles', 120 + a.r * 20); o.push(['gemme', 1]); if (a.g >= 5) o.monte = true; } else { if (a.g > 0) { a.g--; o.push(['gemme', -1]); } don('oboles', 20); } }
  garder(); return o;
}
export const RECR = [[['sceaux', 1]], [['sceaux', 2], ['ambroisie', 20]], [['sceaux', 3], ['poussiere', 20]], [['sceaux', 4], ['ichor', 30]], [['sceaux', 5], ['ichor', 60]]];
export function monterRang() { const a = G.arene; if (a.g < 5) return null; const g = RECR[a.r] || []; for (const [k, n] of g) G[k] += n; if (a.r < 5) { a.r++; a.g = 0; a.max = Math.max(a.max, a.r); } else a.g = 5; garder(); return g; }
