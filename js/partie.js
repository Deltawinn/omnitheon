// La progression du joueur, gardée dans ce navigateur : collection, decks, ressources, temple, missions.
import { D, IDS, MYTHES, ver } from './outils.js';
const CLE = 'omnitheon.1', MIN = 60000;
export const HISTOIRE = false;           // le mode Histoire et les missions What If : à concevoir, donc fermés
// Le rythme du jeu : un sceau toutes les six heures. Tous les combats rapportent des ressources, une défaite seulement quelques oboles. Tout le reste s’achète avec du temps et des choix.
export const REG = { attente: 360, reserve: 2, prix: 500, essais: 2, saison: 30, defaite: 3 };
export const NIV = 10, PAS = 100;           // états du Panthéon ; points par sous-rang, dans l'Arène comme en solo
// Un joueur commence sans rien : huit leçons lui donnent huit sceaux, donc ses quarante premières cartes.
const neuve = () => ({ v: 1, nom: '', av: null, col: {}, decks: [], actif: 0, oboles: 0, ichor: 0, ambroisie: 0, poussiere: 0, sceaux: 0, t0: Date.now(), temple: 1, travaux: null, autel: 1, arene: { p: 0, h: 0, s: 1, debut: Date.now(), max: 0, adv: null }, solo: { p: 0, h: 0, max: 0 }, entr: {}, duel: { serie: 0, record: 0, e: 0 }, n15: 1, n10: 1, liens: [], etsi: {}, objets: {}, jour: null, cadeau: { n: 0, j: null }, stats: { victoires: 0, combats: 0, sceaux: 0 }, vitrine: [], reg: { son: true, musique: true, rapide: false }, combat: null, vues: {}, aide: 0, tuto: { e: 0, vus: {}, faits: {} } });
export let G = neuve();
try { const s = JSON.parse(localStorage.getItem(CLE)?.replace(/"sleipnir"/g, '"eikthyrnir"') ?? null); if (s?.v === 1) { G = { ...neuve(), ...s, reg: { ...neuve().reg, ...s.reg }, arene: { ...neuve().arene, ...s.arene }, duel: { ...neuve().duel, ...s.duel } }; if (!s.n15) agrandir(s); if (!s.n10) dixEtats(); for (const id in G.col) if (!D[id]) delete G.col[id]; if (!HISTOIRE && G.combat?.c.mode === 'etsi') G.combat = null; if (!s.tuto) G.tuto = { e: s.decks?.length ? 3 : 0, vus: s.decks?.length ? null : {}, faits: {} }; if (G.decks.length && G.tuto.e < 2) G.tuto.e = 2; } } catch { }
// Les parties d'avant les quinze niveaux et les six grades : l'Arène garde sa place.
function agrandir(s) { const t = s.temple || 1, a = s.arene || {}, q = Math.min(29, (a.r || 0) * 5 + Math.min(4, a.g || 0)); G.temple = t < 2 ? 1 : Math.min(15, Math.ceil(t * 1.5)); G.arene = { ...neuve().arene, p: q * PAS, h: q, max: q, s: a.s || 1, debut: a.debut || Date.now() }; }
// Des quinze niveaux aux dix états : chacun retrouve un Panthéon de même valeur. Un combat ou des travaux en cours continuent.
function dixEtats() { G.temple = [1, 2, 3, 3, 4, 5, 5, 6, 7, 7, 8, 9, 9, 10, 10][Math.min(15, G.temple) - 1]; if (G.travaux) { if (G.temple < 10) G.travaux.vers = G.temple + 1; else G.travaux = null; } if (G.combat) { const c = G.combat.c, d = c.diff || 0; c.diff = [0, 2, 3][d] ?? 2; c.temple = 1 + 3 * d; if (c.retour?.[0] === 'difficulte') c.retour = [...c.retour.slice(0, 2), c.diff]; } G.n10 = 1; }
export const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(G)); } catch { } };
export function effacer() { G = neuve(); garder(); }
export const debut = () => G.tuto.e < 2;           // les premiers pas : leçons, sceaux, premier deck
try { navigator.storage?.persist?.(); } catch { }

// ------------------------------------------------------------ collection : deux exemplaires jouables au plus, le reste en doublons
export const possede = id => (G.col[id]?.ex.length || 0) + (G.col[id]?.d || 0), nbCartes = () => IDS.filter(possede).length;
export function recevoir(id) { const n = !G.col[id], c = G.col[id] ||= { ex: [], d: 0 }; if (c.ex.length < 2) c.ex.push(0); else c.d++; return { neuve: n, d: c.d, ex: c.ex.length }; }
const tri = id => G.col[id].ex.sort((a, b) => b - a), estPerso = id => D[id].et > 0;
export const meilleur = id => G.col[id]?.ex.length ? (estPerso(id) || D[id].type === 'Territoire' ? Math.max(...G.col[id].ex) : G.col[id].ex[0]) : 0;
// l'apparence d'un éveil reste cachée tant qu'aucun exemplaire ne l'a atteinte
export const vu = (id, e) => !e || !!G.col[id]?.ex.some(x => D[id].type === 'Artefact' ? x === e : x >= e);
// Ce qu'il faut pour faire progresser une carte. Un personnage s'éveille, un Artefact s'enchante, un Territoire s'améliore.
export const PALIER = [0, 3, 5], NECTAR = [0, 15, 40, 100, 250], FORGE = [30, 60, 120, 120, 120];           // ambroisie selon la rareté atteinte ; poussière d’or selon la rareté de l’Artefact
export function progres(id, choixE) {
  const c = G.col[id], d = D[id]; if (!c || d.type === 'Rituel') return null;
  if (d.type === 'Artefact') { const i = c.ex.findIndex(e => !e), k = i < 0 ? 0 : i, e = choixE || 1, neuf = i >= 0; return { i: k, de: c.ex[k], vers: e, verbe: 'Enchanter', d: neuf ? d.v[e].doublons : 0, res: ['poussiere', FORGE[d.v[0].r]], niveau: 1, neuf }; }
  const max = d.v.length - 1; let i = -1; c.ex.forEach((e, k) => { if (e < max && (i < 0 || e > c.ex[i])) i = k; }); if (i < 0) return null; const e = c.ex[i] + 1, v = d.v[e], prime = v.r === 5;
  return { i, de: c.ex[i], vers: e, verbe: d.type === 'Territoire' ? 'Améliorer' : 'Éveiller', d: v.doublons || 0, res: d.type === 'Territoire' ? null : prime ? ['objet', 1] : ['ambroisie', NECTAR[v.r]], niveau: prime ? PALIER[2] : PALIER[e], prime };
}
const aRes = (id, r) => !r || (r[0] === 'objet' ? (G.objets[id] || 0) >= r[1] : G[r[0]] >= r[1]);
export const manque = (id, p) => ({ d: Math.max(0, p.d - G.col[id].d), res: !aRes(id, p.res), niveau: G.temple < p.niveau });
export const pret = (id, e) => { const p = progres(id, e); if (!p) return false; const m = manque(id, p); return !m.d && !m.res && !m.niveau; };
export function progresser(id, e) { const p = progres(id, e); if (!p || !pret(id, e)) return null; const c = G.col[id]; c.d -= p.d; if (p.res) { if (p.res[0] === 'objet') G.objets[id] -= p.res[1]; else G[p.res[0]] -= p.res[1]; } c.ex[p.i] = p.vers; if (D[id].type !== 'Artefact') tri(id); garder(); return p; }
// L'Autel : un doublon contre des oboles
export const VALEUR = [2, 4, 10, 40, 120], rendAutel = id => Math.round(VALEUR[Math.min(4, D[id].v[0].r)] * (1 + .25 * (G.autel - 1)));
export function sacrifierDoublon(id, n = 1) { const c = G.col[id]; n = Math.min(n, c.d); c.d -= n; const o = n * rendAutel(id); G.oboles += o; garder(); return o; }

// ------------------------------------------------------------ decks : 40 cartes, deux exemplaires au plus, le nom du joueur
export const deck = (i = G.actif) => G.decks[i], total = d => Object.values(d.c).reduce((a, n) => a + n, 0);
export const listeDeck = d => { const o = []; for (const id of IDS) for (let q = 0; q < (d.c[id] || 0); q++) o.push([id, G.col[id]?.ex[q] ?? 0]); return o; };
export const manquants = d => IDS.reduce((a, id) => a + Math.max(0, (d.c[id] || 0) - (G.col[id]?.ex.length || 0)), 0);
export const LIM = { cartes: 40, persos: 24, territoires: 3 };
export function fautes(d) { const l = [], t = total(d), p = IDS.reduce((a, id) => a + (D[id].et ? d.c[id] || 0 : 0), 0), r = IDS.reduce((a, id) => a + (D[id].type === 'Territoire' ? d.c[id] || 0 : 0), 0), m = manquants(d); if (t < 40) l.push(`Il manque ${40 - t} carte${t < 39 ? 's' : ''}`); if (t > 40) l.push(`${t - 40} carte${t > 41 ? 's' : ''} en trop`); if (p < 24 && t >= 40) l.push('Il faut au moins 24 personnages'); if (r > 3) l.push('Trois Territoires au maximum'); if (m) l.push('Des cartes de ce deck ne sont plus à toi'); if (!d.g || !possede(d.g)) l.push('Choisis un Gardien'); return l; }
export const jouable = d => d && !fautes(d).length;
// « Compléter pour moi » : au moins 24 personnages, les mythologies déjà présentes d'abord, les cartes les plus rares ensuite.
export function completer(d) { const g = G, n = { p: 0, T: 0, g: 0, t: 0 }; for (const id in d.c) { const q = Math.min(d.c[id], g.col[id]?.ex.length || 0); if (!q) { delete d.c[id]; continue; } d.c[id] = q; n.t += q; if (D[id].et) n.p += q; if (D[id].type === 'Territoire') n.T += q; if (D[id].et >= 4) n.g += q; } const m = {}; for (const id in d.c) m[D[id].myth] = (m[D[id].myth] || 0) + d.c[id]; if (d.g) m[D[d.g].myth] = (m[D[d.g].myth] || 0) + 3; const val = id => (m[D[id].myth] || 0) * 3 + D[id].v[0].r * 14 + (D[id].et >= 4 ? -8 : 6) + (D[id].n * 7 % 5); const R = IDS.filter(id => g.col[id]).sort((a, b) => val(b) - val(a)); for (let tour = 0; tour < 3 && n.t < 40; tour++) for (const id of R) { if (n.t >= 40) break; const x = D[id]; while ((d.c[id] || 0) < g.col[id].ex.length && n.t < 40) { if (x.type === 'Territoire' && n.T >= 2 + (tour > 1)) break; if (x.et && n.p >= 27 && !tour) break; if (!x.et && 40 - n.t <= 24 - n.p && tour < 2) break; if (!x.et && n.t - n.p >= 14 && !tour) break; if (x.et >= 4 && n.g >= 11 && !tour) break; d.c[id] = (d.c[id] || 0) + 1; n.t++; if (x.et) n.p++; if (x.type === 'Territoire') n.T++; if (x.et >= 4) n.g++; } } if (!d.g) d.g = R.find(id => D[id].et); }

// ------------------------------------------------------------ construire un deck pour l'ordinateur, ou le premier deck du joueur
export const hasard = g => () => { g = (g + 0x6D2B79F5) | 0; let t = Math.imul(g ^ (g >>> 15), 1 | g); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const parM = (m, f = () => true) => IDS.filter(id => D[id].myth === m && f(D[id]));
// Une leçon réussie offre un sceau, et rien d'autre. Une seule fois, pendant les premiers pas.
export function offrir(lecon) { const t = G.tuto; if (t.faits[lecon]) return false; t.faits[lecon] = 1; if (!debut()) { garder(); return false; } G.sceaux++; garder(); return true; }
// Avant le premier deck : si le hasard a donné trop peu de personnages ou de cartes jouables, Mercure complète.
export function assurer() {
  const n = f => IDS.reduce((a, id) => a + (f(D[id]) ? Math.min(2, G.col[id]?.ex.length || 0) : 0), 0), o = [], P = IDS.filter(id => D[id].et && D[id].et <= 3).sort((a, b) => (G.col[a]?.ex.length || 0) - (G.col[b]?.ex.length || 0) || D[a].v[0].r - D[b].v[0].r);
  for (const id of [...P, ...P]) { if (n(d => d.et) >= 24 && n(d => d.et) + n(d => !d.et && d.type !== 'Territoire') + Math.min(3, n(d => d.type === 'Territoire')) >= 40) break; if ((G.col[id]?.ex.length || 0) < 2) { recevoir(id); o.push(id); } } if (o.length) garder(); return o;
}
// Un deck pour l'ordinateur. force va de 0 à 4 : des cartes plus rares, plus souvent éveillées.
const FORCE = [{ rare: 1, haut: 2, e: [0, 0] }, { rare: 2, haut: 3, e: [0, .1] }, { rare: 3, haut: 3, e: [0, .25] }, { rare: 6, haut: 3, e: [.2, .7] }, { rare: 8, haut: 3, e: [.5, .95] }];
export function deckAdverse({ myth, force = 0, graine, avec = [], sans2 }) {
  const F = FORCE[force], r = hasard(graine), k = MYTHES.indexOf(myth), autre = sans2 ? null : MYTHES[(k + 1 + Math.floor(r() * 4)) % 5], P = [], max = F.rare;
  for (const id of IDS) { const d = D[id]; if (d.myth !== myth && d.myth !== autre) continue; const q = d.v[0].r >= F.haut ? 1 : 2; for (let i = 0; i < q; i++) P.push([id, r() + (d.myth === myth ? .35 : 0) + d.v[0].r * [-.3, -.12, 0, 0, .08][force]]); }
  P.sort((a, b) => b[1] - a[1]); const L = [], n = { g: 0, T: 0, p: 0, x: 0 }, e = id => { const m = D[id].v.length - 1; if (!force) return 0; const z = r(); return Math.min(m, z < F.e[0] ? 2 : z < F.e[1] ? 1 : 0); };
  for (const id of avec) { L.push([id, force > 2 ? D[id].v.length - 1 : e(id)]); if (D[id].et) n.p++; else n.x++; if (D[id].v[0].r >= 3) n.g++; }
  for (const [id] of P) { if (L.length >= 40) break; const d = D[id]; if (L.filter(c => c[0] === id).length >= 2 || (avec.includes(id) && d.v[0].r >= 3)) continue; if (d.type === 'Territoire' && n.T >= 2) continue; if (d.v[0].r >= 3 && n.g >= max) continue; if (!d.et && n.x >= 14) continue; if (d.et && n.p >= 27) continue; L.push([id, e(id)]); d.et ? n.p++ : n.x++; if (d.type === 'Territoire') n.T++; if (d.v[0].r >= 3) n.g++; }
  return L;
}
// Cinq difficultés. Le deck, l'éveil, les points de vie et la justesse de l'ordinateur changent. or : oboles gagnées ; pts : points de maîtrise.
export const DIFF = [{ nom: 'Mortel', mot: 'Pour commencer', flou: 1500, lp: -600, niveau: 1, c: 'var(--bronze)', or: 10, amb: 0, pous: 1, pts: 6 }, { nom: 'Roi', mot: 'Il connaît ses cartes', flou: 650, lp: -300, niveau: 2, c: '#a8343f', or: 16, amb: 1, pous: 2, pts: 10 }, { nom: 'Héros', mot: 'Un vrai combat', flou: 200, lp: -100, niveau: 3, c: 'var(--argent)', or: 24, amb: 2, pous: 3, pts: 16 }, { nom: 'Divin', mot: 'Sans pitié', flou: 0, lp: 100, niveau: 6, c: 'var(--dore)', or: 34, amb: 4, pous: 4, pts: 24 }, { nom: 'Céleste', mot: 'Au-dessus des dieux', flou: 0, lp: 700, niveau: 8, c: 'linear-gradient(180deg,#2a63c9,#6b35c9 55%,#c446b0)', or: 46, amb: 6, pous: 6, pts: 34 }];
export const ENTR = [{ id: 'flavia', nom: 'Flavia', myth: 'Romain', g: 'la-louve', av: 'camille', titre: 'La vestale' }, { id: 'nebet', nom: 'Nebet', myth: 'Égyptien', g: 'momie', av: 'sphinx', titre: 'La scribe' }, { id: 'runa', nom: 'Runa', myth: 'Nordique', g: 'huginn', av: 'hervor', titre: 'La graveuse de runes' }, { id: 'haruka', nom: 'Haruka', myth: 'Japonais', g: 'kitsune', av: 'orihime', titre: 'La gardienne du sanctuaire' }, { id: 'quilla', nom: 'Quilla', myth: 'Inca', g: 'puma', av: 'mama-ocllo', titre: 'La tisserande' }];
ENTR.sort((a, b) => MYTHES.indexOf(a.myth) - MYTHES.indexOf(b.myth));
export const ATEL = [{ id: 'vulcain', nom: 'Vulcain', lieu: 'Sous l’Etna', myth: 'Romain', g: 'pegase', av: 'mjollnir' }, { id: 'ptah', nom: 'Ptah', lieu: 'Memphis', myth: 'Égyptien', g: 'imhotep' }, { id: 'brokk', nom: 'Brokk et Eitri', lieu: 'La forge des nains', myth: 'Nordique', g: 'fafnir' }, { id: 'ishikoridome', nom: 'Ishikoridome', lieu: 'La grotte céleste', myth: 'Japonais', g: 'hikoboshi' }, { id: 'cuzco', nom: 'Les orfèvres de Cuzco', lieu: 'Cuzco', myth: 'Inca', g: 'yacana' }];
ATEL.sort((a, b) => MYTHES.indexOf(a.myth) - MYTHES.indexOf(b.myth));
export const MISSIONS = IDS.filter(id => D[id].v.some(v => v.mission)).map(id => ({ id, nom: D[id].v.find(v => v.mission).mission, objet: D[id].v.find(v => v.objet)?.objet, myth: D[id].myth }));
export const etsiOuvert = id => (G.col[id]?.ex || []).some(e => ver(id, e).r >= 4);           // le personnage doit être Légendaire
const NOMS = ['Yggdra', 'Selkis92', 'Kintsugi', 'NoxAeterna', 'Brumaire', 'Oubaste', 'Camarade_Ursus', 'Ananké', 'Tlaloc_7', 'Vesper', 'Hinode', 'Ravnheim', 'Séléné', 'Q’ente', 'Marius_II'];
// Un adversaire se reconnaît à son Panthéon : plus il est avancé, plus son deck, ses éveils et ses points de vie sont forts.
export const diffDe = t => Math.min(4, Math.floor((t - 1) / 2));
export function adversaire(temple) { const g = Math.floor(Math.random() * 1e9), r = hasard(g), m = MYTHES[Math.floor(r() * 5)], P = IDS.filter(id => D[id].et && D[id].myth === m); return { nom: NOMS[Math.floor(r() * NOMS.length)], myth: m, g: P[Math.floor(r() * P.length)], av: P[Math.floor(r() * P.length)], temple, diff: diffDe(temple), graine: g }; }

// ------------------------------------------------------------ les grades : six, cinq sous-rangs chacun. Une échelle pour l'Arène, une pour le solo.
export const sousRang = (p = G.arene.p) => Math.min(29, Math.floor(p / PAS)), gradeDe = q => Math.floor(q / 5);
// Arène : une victoire vaut plus contre un Panthéon avancé. Une défaite coûte toujours : plus on est haut, plus elle coûte ; contre un Panthéon plus avancé que le sien, elle coûte moins.
export const gainArene = t => 16 + 2 * t, perteArene = (t, q = sousRang(), mien = G.temple) => Math.max(5, 10 + 4 * gradeDe(q) - 2 * Math.max(0, t - mien));
// Solo : une victoire vaut selon la difficulté choisie, une défaite coûte selon le grade. Une difficulté devenue trop facile pour son grade ne rapporte plus qu'un point.
export const gainSolo = (d, q = sousRang(G.solo.p)) => gradeDe(q) > d + 1 ? 1 : DIFF[d].pts, perteSolo = (q = sousRang(G.solo.p)) => 4 + 3 * gradeDe(q);
const bouge = (e, n) => { const a = e.p; e.p = Math.max(0, e.p + n); return e.p - a; };
// La récompense d'un sous-rang : le premier de chaque grade est le plus gros. Une fois par saison dans l'Arène, une seule fois en solo.
export function palier(q, solo) {
  const g = gradeDe(q), k = q % 5; if (!q) return []; if (solo) return [[['sceaux', 1], ['ichor', 2 + 2 * g]], [['oboles', 30 + 20 * g]], [['ambroisie', 2 + g]], [['poussiere', 2 + g]], [['oboles', 50 + 30 * g]]][k];
  return [[['sceaux', [0, 1, 1, 1, 2, 3][g]], ['ichor', [0, 3, 5, 8, 12, 25][g]]], [['oboles', 40 + 20 * g]], [['ambroisie', 2 + g]], [['poussiere', 2 + g]], [['oboles', 60 + 30 * g]]][k];
}
// L'Arène s'ouvrira à un moment de l'Histoire. En attendant qu'elle existe : vaincre les cinq maîtres de l'Entraînement au niveau Roi.
export const CLE_ARENE = 1, vaincus = () => ENTR.filter(m => (G.entr[m.id] || 0) > CLE_ARENE).length, areneOuverte = () => G.arene.max > 0 || G.arene.p > 0 || vaincus() >= ENTR.length;
// L'adversaire d'Arène reste le même tant qu'on ne l'a pas affronté : on ne choisit pas le plus facile.
export function adversaireArene() { const a = G.arene; if (!a.adv) { const t = .6 * (1 + sousRang() * 9 / 29) + .4 * G.temple + (Math.random() - .5) * 3.4; a.adv = adversaire(Math.min(NIV, Math.max(1, Math.round(t)))); garder(); } return a.adv; }
export function monter(solo) { const a = solo ? G.solo : G.arene, q = sousRang(a.p), o = {}; if (q <= a.h) return null; const de = a.h; while (a.h < q) for (const [k, n] of palier(++a.h, solo)) { G[k] += n; o[k] = (o[k] || 0) + n; } a.max = Math.max(a.max, q); garder(); return { q, solo, grade: gradeDe(q) > gradeDe(de), dons: Object.entries(o) }; }

// ------------------------------------------------------------ l'Exécution (« duel » dans le code) : vingt cartes choisies dans le deck, les mêmes points de vie pour tous
export const TEMPS = { arene: 60, duel: 30 }, DUEL = { pv: 1000, cartes: 20, persos: 12, tours: 6, avance: 2, eclats: 20 };           // secondes par tour ; six tours chacun, 4 Ferveur dès le premier ; vingt éclats forment un sceau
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
export const adversaireDuel = () => adversaire(G.duel.serie < 3 ? 1 : G.duel.serie < 6 ? 5 : 7);


// ------------------------------------------------------------ temps : sceaux offerts, travaux du temple, missions du jour
export function offrandes() { const n = Date.now(); const R = reserve(), t = attente() * MIN; if (G.sceaux >= R) { G.t0 = n; return 0; } while (G.sceaux < R && n - G.t0 >= t) { G.sceaux++; G.t0 += t; garder(); } return G.sceaux >= R ? 0 : t - (n - G.t0); }
export const duree = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return s >= 172800 ? `${Math.floor(s / 86400)} j ${String(Math.floor(s % 86400 / 3600)).padStart(2, '0')} h` : s >= 3600 ? `${Math.floor(s / 3600)} h ${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}` : s >= 60 ? `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')}` : `${s} s`; };
// Dix états. Chacun donne 100 points de vie et ouvre quelque chose.
export const TEMPLE = [0, 400, 1000, 2200, 4500, 8000, 13000, 20000, 30000, 45000], ATTEN = [0, 2, 8, 24, 48, 72, 120, 168, 240, 336].map(x => x * 60), AUTEL = [0, 800, 2000, 5000, 10000];           // ATTEN[n] : minutes de travaux pour quitter l'état n
export const ETATS = ['Le cercle de pierres', 'La cabane', 'Le temple de bois', 'Le temple de pierre', 'La cour sacrée', 'Le temple de marbre', 'Le grand portique', 'La coupole', 'La cité d’or', 'L’Omnithéon'], pvDepart = (n = G.temple) => 2000 + 100 * n;
export const reserve = (n = G.temple) => REG.reserve + (n >= 7) + (n >= 10), attente = () => REG.attente, essais = (n = G.temple) => REG.essais + (n >= 4) + (n >= 9);
export function nouveau(n) {           // ce qu'apporte l'état n
  const o = [['Points de vie au départ', '+ 100']]; if (n === PALIER[1]) o.push(['Premier éveil des cartes', 'Ouvert']); if (n === PALIER[2]) o.push(['Second éveil et Primes', 'Ouverts']); for (const d of DIFF) if (d.niveau === n && n > 1) o.push([`Difficulté ${d.nom}`, 'Ouverte']);
  if (reserve(n) > reserve(n - 1)) o.push(['Sceaux en réserve', String(reserve(n))]); if (essais(n) > essais(n - 1)) o.push(['Essais par jour à l’Atelier', String(essais(n))]); return o;
}
export function travaux() { const t = G.travaux; if (!t) return 0; const r = t.fin - Date.now(); if (r > 0) return r; return -1; }
export function ameliorerTemple() { const c = TEMPLE[G.temple]; if (G.temple >= NIV || G.travaux || G.oboles < c) return false; G.oboles -= c; G.travaux = { fin: Date.now() + ATTEN[G.temple] * MIN, vers: G.temple + 1 }; garder(); return true; }
export function finirTravaux() { if (!G.travaux) return 0; G.temple = G.travaux.vers; G.travaux = null; garder(); return G.temple; }
export const prixPresser = () => Math.max(1, Math.ceil(Math.max(0, G.travaux.fin - Date.now()) / MIN / 30));           // un Ichor pour une demi-heure
const aujourdhui = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
export const DUJOUR = [['victoire', 'Gagner un combat', 1, 'oboles', 40], ['poser', 'Poser 20 personnages', 20, 'oboles', 30], ['sceau', 'Ouvrir un sceau', 1, 'oboles', 20], ['gardien', 'Lancer le pouvoir de ton Gardien', 5, 'ichor', 1], ['lien', 'Découvrir une Constellation', 1, 'ichor', 2]];
export const CADEAUX = [['oboles', 40], ['poussiere', 3], ['oboles', 60], ['ambroisie', 5], ['oboles', 80], ['ichor', 5], ['sceaux', 1]];
export function jour() { const j = aujourdhui(); if (G.jour?.j !== j) { G.jour = { j, p: {}, pris: {}, essais: essais() }; garder(); } const a = G.arene; if (Date.now() - a.debut > REG.saison * 864e5) { a.debut = Date.now(); a.s++; a.h = Math.max(0, gradeDe(sousRang()) - 1) * 5; a.p = a.h * PAS; a.adv = null; garder(); } return G.jour; }
export const avancer = (k, n = 1) => { jour().p[k] = (G.jour.p[k] || 0) + n; garder(); };
export const aPrendre = () => { const j = jour(); return DUJOUR.filter(m => (j.p[m[0]] || 0) >= m[2] && !j.pris[m[0]]).length + (G.cadeau.j !== j.j ? 1 : 0); };
export function prendre(k) { const j = jour(), m = DUJOUR.find(m => m[0] === k); if (!m || j.pris[k] || (j.p[k] || 0) < m[2]) return null; j.pris[k] = 1; G[m[3]] += m[4]; garder(); return [m[3], m[4]]; }
export function prendreCadeau() { const j = jour(); if (G.cadeau.j === j.j) return null; const c = CADEAUX[G.cadeau.n % 7]; G.cadeau = { n: G.cadeau.n + 1, j: j.j }; G[c[0]] += c[1]; garder(); return c; }

// ------------------------------------------------------------ les sceaux : cinq cartes, une par mythologie, chacune avec sa position
// Les cartes 1 à 3 sont Communes, Rares ou Super Rares. Les Ultra Rares et les Légendaires ne sortent qu'en 4e et 5e position, et seulement du sceau de leur royaume.
// Communes, Rares et Super Rares sortent des trois sceaux ; celles du royaume du sceau, deux fois plus.
export const SCEAUX = {           // q4 et q5 : la rareté de la 4e et de la 5e carte, en pour cent, de Rare à Légendaire
  thor: { nom: 'Sceau de Thor', r: 'c', adj: 'célestes', roy: 'Royaume céleste', q4: [70, 24.2, 5, .8], q5: [46, 41.8, 10, 2.2] },
  sekhmet: { nom: 'Sceau de Sekhmet', r: 't', adj: 'terrestres', roy: 'Royaume terrestre', q4: [70, 24.7, 4.5, .8], q5: [46, 42.3, 9.5, 2.2] },
  pluton: { nom: 'Sceau de Pluton', r: 'a', adj: 'abyssales', roy: 'Royaume abyssal', q4: [69, 23.5, 7, .5], q5: [43, 40.5, 15, 1.5] } };
export const Q3 = [68, 30, 2];           // les cartes 1 à 3 : Commun, Rare, Super Rare
const rarD = id => D[id].v[0].r, TABLES = {}, hautes = (s, r) => IDS.filter(id => rarD(id) === r && D[id].roy === SCEAUX[s].r), parRar = {};
const pot = (s, m, r) => parRar[s + m + r] ||= (() => { const P = parM(m, d => d.v[0].r === r), w = id => D[id].roy === SCEAUX[s].r ? 2 : 1, t = P.reduce((a, id) => a + w(id), 0); return P.map(id => [id, w(id) / t]); })();
// La chance exacte de chaque carte, position par position : [dans les trois premières, en 4e, en 5e]. Une carte ne sort qu'une fois par sceau, donc les trois s'additionnent.
export function table(s) {
  if (TABLES[s]) return TABLES[s]; const T = {}, S = SCEAUX[s]; for (const id of IDS) T[id] = [0, 0, 0]; const M5 = {};
  for (const m of MYTHES) M5[m] = (S.q5[0] + S.q5[1]) / 500; for (const r of [1, 2]) for (const m of MYTHES) for (const [id, p] of pot(s, m, r)) T[id][2] += S.q5[r - 1] / 500 * p; for (const r of [3, 4]) { const H = hautes(s, r); for (const id of H) { T[id][2] += S.q5[r - 1] / 100 / H.length; M5[D[id].myth] += S.q5[r - 1] / 100 / H.length; } }
  for (const m5 of MYTHES) { const a = M5[m5], A = MYTHES.filter(m => m !== m5), M4 = Object.fromEntries(A.map(m => [m, 0])); let q = [...S.q4]; for (const r of [3, 4]) { const H = hautes(s, r).filter(id => D[id].myth !== m5); if (!H.length) { q[1] += q[r - 1]; q[r - 1] = 0; continue; } for (const id of H) { T[id][1] += a * q[r - 1] / 100 / H.length; M4[D[id].myth] += q[r - 1] / 100 / H.length; } }
    for (const m of A) { M4[m] += (q[0] + q[1]) / 400; for (const r of [1, 2]) for (const [id, p] of pot(s, m, r)) T[id][1] += a * q[r - 1] / 400 * p; }
    for (const m4 of A) for (const m of A) if (m !== m4) for (const r of [0, 1, 2]) for (const [id, p] of pot(s, m, r)) T[id][0] += a * M4[m4] * Q3[r] / 100 * p; }
  return TABLES[s] = T;
}
export const chance = (s, id, p) => { const t = table(s)[id]; return p == null ? t[0] + t[1] + t[2] : p ? t[p] : t[0] / 3; };           // p : 0 pour chacune des trois premières, 1 pour la 4e, 2 pour la 5e
export const chancesRar = (s, p) => { const o = [0, 0, 0, 0, 0]; for (const id of IDS) o[rarD(id)] += chance(s, id, p); return o; };           // pour une position, les cinq font un
const parmi = (l, r = Math.random) => l[Math.floor(r() * l.length)], sort = (q, r = Math.random) => { let x = r() * 100, k = 0; while (k < q.length - 1 && (x -= q[k]) >= 0) k++; return k; };
export function tirage(s, r = Math.random) {           // les cinq cartes d'un sceau, de la première à la dernière
  const S = SCEAUX[s], de = (m, q) => { const P = pot(s, m, q); let x = r(), k = 0; while (k < P.length - 1 && (x -= P[k][1]) >= 0) k++; return P[k][0]; }, libre = new Set(MYTHES);
  const haute = q => { let k = sort(q, r) + 1; if (k > 2) { const H = hautes(s, k).filter(id => libre.has(D[id].myth)); if (H.length) { const id = parmi(H, r); libre.delete(D[id].myth); return id; } k = 2; } const m = parmi([...libre], r); libre.delete(m); return de(m, k); };
  const c5 = haute(S.q5), c4 = haute(S.q4), M = [...libre]; for (let i = 2; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [M[i], M[j]] = [M[j], M[i]]; }
  return [...M.map(m => de(m, sort(Q3, r))).sort((a, b) => rarD(a) - rarD(b)), c4, c5];
}
// Les sceaux des premières leçons forment un deck jouable : au moins trois personnages chacun, jamais une troisième fois la même carte, trois Territoires au plus.
export const DEPART = 8;
function premiers(s) { const T = IDS.reduce((a, id) => a + (D[id].type === 'Territoire' ? possede(id) : 0), 0); let C; for (let i = 0; i < 4000; i++) { C = tirage(s); if (C.filter(id => D[id].et).length >= 3 && C.every(id => possede(id) < 2) && T + C.filter(id => D[id].type === 'Territoire').length <= 3) break; } return C; }
export function tirer(s) {
  const o = debut() ? premiers(s) : tirage(s); G.stats.sceaux++; const infos = o.map(id => recevoir(id)); if (!debut()) avancer('sceau'); if (!G.av) G.av = [...o].reverse().find(id => D[id].et) || null; if (G.vitrine.length < 3) G.vitrine = [...new Set([...G.vitrine, ...[...o].reverse()])].slice(0, 3); garder(); return { cartes: o, infos };
}
// Payer n sceaux : la réserve d'abord, puis des oboles. Pendant les premiers pas, seulement la réserve.
export const MAXI = 10, prixSceaux = n => { offrandes(); const r = Math.min(n, G.sceaux); return { reserve: r, oboles: (n - r) * REG.prix }; };
export const ouvrables = () => { offrandes(); return Math.min(MAXI, G.sceaux + (debut() ? 0 : Math.floor(G.oboles / REG.prix))); };
export function payerSceaux(n = 1) { if (n < 1 || n > ouvrables()) return false; const p = prixSceaux(n); if (p.reserve && G.sceaux >= reserve()) G.t0 = Date.now(); G.sceaux -= p.reserve; G.oboles -= p.oboles; garder(); return true; }

// ------------------------------------------------------------ récompenses d'un combat
export function recompenser(c, gagne, { abandon, bas = 1, max = 1 } = {}) {
  const o = [], X = DIFF[c.diff]; G.stats.combats++; if (gagne) { G.stats.victoires++; avancer('victoire'); } const don = (k, n) => { if (!n || abandon) return; if (k === 'objet') G.objets[c.mission] = (G.objets[c.mission] || 0) + n; else G[k] += n; o.push([k, n]); }, oboles = n => don('oboles', gagne ? n : REG.defaite);           // un abandon ne rapporte rien
  if (c.mode === 'libre') { o.push(['maitrise', bouge(G.solo, gagne ? gainSolo(c.diff) : -perteSolo())]); oboles(X.or); if (gagne) { don('ambroisie', X.amb); if (c.entr) G.entr[c.entr] = Math.max(G.entr[c.entr] || 0, c.diff + 1); } }
  if (c.mode === 'etsi') { oboles(X.or); if (gagne) { don('ambroisie', X.amb); if (c.diff === 4) don('objet', 1); if ((G.etsi[c.mission] || 0) <= c.diff) G.etsi[c.mission] = c.diff + 1; } }
  if (c.mode === 'atelier') { if (gagne) don('poussiere', X.pous); else oboles(0); }           // l'Atelier ne compte pas pour le grade
  if (c.mode === 'arene') { const a = G.arene; o.push(['gloire', bouge(a, gagne ? gainArene(c.temple) : -perteArene(c.temple))]); a.adv = null; oboles(16 + 4 * c.temple); }
  if (c.mode === 'duel') { const d = G.duel; if (gagne) { d.serie++; d.record = Math.max(d.record, d.serie); d.e++; o.push(['eclats', 1]); } else d.serie = 0; oboles(10); if (d.e >= DUEL.eclats) { d.e -= DUEL.eclats; don('sceaux', 1); } }
  garder(); return o;
}
