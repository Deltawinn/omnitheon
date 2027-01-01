// Démarrage, mise à l'échelle, passage d'un écran à l'autre.
import { $, h, dort, precharger, IDS, D, ver, ech } from './outils.js'; import * as P from './partie.js'; import E, { relier, bulle, regles } from './ecrans.js';
import * as N from './histoire.js'; import './recit.js'; import { triangle, lancerDuel, defier } from './trio.js'; import { lancerCombat } from './combat.js'; import { ouvrirSceau } from './sceau.js'; import { nouvelle } from './moteur.js'; import * as T from './tutoriel.js'; import { visite } from './guide.js'; import * as FX from './fx.js'; import { son, reveiller, couper, musique, ambiance } from './son.js';
const jeu = $('#jeu'), ecran = $('#ecran'), voile = $('#voile'), A = { H: 780, h: 10, p: 0 }; let courant = 'titre', args = [], combat = null, minuteur = null, sat = 0, sab = 0, ecole = null, guide = null, duel = null;
FX.lancerFx($('#fx'));

// ------------------------------------------------------------ la scène : 390 points de large, la hauteur du téléphone
const zone = h('<div style="position:fixed;visibility:hidden;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)"></div>'); document.body.append(zone);
const FIXES = ['titre', 'bienvenue', 'pas', 'accueil', 'sceau', 'difficulte', 'arene', 'face', 'trinite', 'trio', 'histoire', 'nuit', 'bilan', 'finNuit', 'pantheon', 'fiche', 'eveil', 'jouer', 'deck', 'resultat', 'reussie'];
function taille(force) {
  // Sur iPhone, une app ouverte depuis l'écran d'accueil annonce parfois une hauteur amputée de la barre d'état : on prend celle de l'écran.
  const L = innerWidth, plein = navigator.standalone === true && L < innerHeight && L === screen.width ? Math.max(screen.width, screen.height) : 0, h0 = plein > innerHeight && plein - innerHeight < 90 ? plein : innerHeight, s = getComputedStyle(zone), k0 = Math.min(L / 390, h0 / 640), H = Math.min(900, h0 / k0), change = Math.abs(H - A.H) > 1; sat = parseFloat(s.paddingTop) / k0 || 0; sab = parseFloat(s.paddingBottom) / k0 || 0; const k = Math.min(L / 390, h0 / H);
  for (const x of [document.documentElement, document.body]) x.style.height = h0 > innerHeight ? h0 + 'px' : '';
  A.H = H; A.h = Math.max(10, sat); A.p = Math.min(18, sab * .55); const st = jeu.style; st.setProperty('--H', H + 'px'); st.setProperty('--h', A.h + 'px'); st.setProperty('--p', A.p + 'px'); st.setProperty('--p0', sab * .6 + 'px'); st.setProperty('--nav', '62px'); st.transform = `translate(${(L - 390 * k) / 2}px,${(h0 - H * k) / 2}px) scale(${k})`; FX.tailleFx(H, k);
  const actif = document.activeElement?.tagName === 'INPUT'; if ((force || (change && FIXES.includes(courant) && !actif)) && !combat) aller(courant, ...args); else if (change && combat && !actif) { if (courant === 'combat') reprendre(); else if (courant === 'ecole') classe(); else if (courant === 'duel3') duel3(combat.etat); }
}
let tt; addEventListener('resize', () => { clearTimeout(tt); tt = setTimeout(taille, 140); }); addEventListener('orientationchange', () => setTimeout(taille, 300));

// ------------------------------------------------------------ navigation
function aller(nom, ...a) {
  if (combat) { combat.detruire(); combat = null; } guide?.arreter(); guide = null; clearInterval(minuteur); FX.decor(null); if (nom !== courant) voile.querySelectorAll(':scope>:not(.bulle)').forEach(e => e.remove()); courant = nom; jeu.dataset.e = nom; args = a; const e = E[nom](...a); ecran.innerHTML = ''; ecran.append(e); brancher(e); conseiller(nom);
}
function retour(v) { if (!v) return aller(P.debut() ? 'pas' : 'accueil'); const [n, ...r] = v.split(':'); aller(n, ...(['deck', 'trinite', 'trio'].includes(n) ? [+r[0]] : r)); }
function brancher(e) { e.querySelectorAll('[data-go]').forEach(b => b.onclick ??= () => { son('tap'); aller(b.dataset.go); }); e.querySelectorAll('[data-classeur]').forEach(b => b.onclick = classeur); e.querySelectorAll('[data-refermer]').forEach(b => b.onclick = refermer); e.querySelectorAll('[data-retour]').forEach(b => b.onclick = () => { son('tap'); retour(b.dataset.retour); }); }
// La collection : un onglet qui s'ouvre par-dessus l'écran où l'on est, et se referme sur lui.
let origine = null;
function classeur() { if (courant === 'codex') return; son('tap'); origine = [courant, ...args]; const dessous = [...ecran.children]; guide?.arreter(); guide = null; clearInterval(minuteur); courant = 'codex'; jeu.dataset.e = 'codex'; args = []; const e = E.codex(); e.classList.add('tiroir'); ecran.append(e); brancher(e); setTimeout(() => dessous.forEach(x => x.remove()), 330); conseiller('codex'); }
function refermer() { const [nom, ...a] = origine && E[origine[0]] && !['codex', 'decks', 'deck', 'fiche'].includes(origine[0]) ? origine : ['accueil']; origine = null; son('tap'); const dessus = ecran.lastElementChild; aller(nom, ...a); if (dessus) { dessus.classList.remove('tiroir'); dessus.classList.add('tiroir', 'sort'); dessus.style.pointerEvents = 'none'; ecran.append(dessus); setTimeout(() => dessus.remove(), 300); } }
const fixer = (...a) => { args = a; };
const horloge = f => { clearInterval(minuteur); minuteur = setInterval(f, 1000); };

// ------------------------------------------------------------ les sceaux
async function ouvrir(k, n = 1) {
  if (!P.payerSceaux(n)) return aller('sceau', k); courant = 'ouverture'; jeu.dataset.e = 'ouverture'; voile.innerHTML = ''; reveiller();
  await ouvrirSceau({ ecran, jeu, H: A.H, quel: k, n, tirer: () => P.tirer(k), quitter: () => aller(P.debut() ? 'pas' : 'sceaux'), codex: () => aller('codex'), fin: 'Continuer', encore: () => { P.offrandes(); return P.G.sceaux > 0 ? () => P.debut() ? aller('sceau', k) : ouvrir(k) : null; } });
}

// ------------------------------------------------------------ les premiers pas, puis la visite. tuto.e : 0 premiers pas, 2 visite à faire, 3 terminé
const montre = (etapes, fin, passer) => { guide?.arreter(); guide = visite({ hote: voile, H: A.H, haut: A.h + 6, bas: 14 + A.p, etapes, fin, passer }); };
function conseiller(nom) {
  const t = P.G.tuto; if (nom === 'accueil' && t.e === 2) return montre([...T.VISITE, T.PROFIL, T.PARTIR], () => { t.e = 3; t.vus ||= {}; t.faits.visite = 1; P.garder(); });
  if (nom === 'deck' && P.debut() && !t.compose) { t.compose = 1; P.garder(); return montre(T.COMPOSER); } const q = nom === 'jouer' ? 'jouer' + (P.G.volet || 0) : nom; if (t.e !== 3 || !t.vus || t.vus[q] || !T.CONSEILS[q] || (nom === 'trinite' && P.trioDe(P.G.trin.b).c.length < 3)) return; t.vus[q] = 1; P.garder(); montre([T.CONSEILS[q]]);
}
const entrer = () => aller(!P.G.nom ? 'bienvenue' : P.debut() ? 'pas' : 'accueil');
function premierDeck() { const l = P.assurer(); if (l.length) bulle(`Je complète ta collection : ${l.length > 1 ? `${l.length} cartes de plus` : 'une carte de plus'}.`); if (P.G.decks.length) return aller('deck', 0); aller('nomDeck'); }
function finPas() { P.G.tuto.e = 2; P.G.actif = 0; P.G.t0 = Date.now(); P.garder(); son('victoire'); aller('accueil'); }
// une leçon jouée sur la table
function apprendre(id, tete = id) { const L = T.lecon(id); const partir = () => aller(P.debut() ? 'pas' : 'tutoriel'); ecole = { L, S: L.table(), partir }; ecole.maitre = T.maitre({ L, passer: P.debut() ? null : partir,           // les premiers pas ne se passent pas : le jeu ne s'ouvre qu'après les six leçons
     reussir: () => L.suite ? apprendre(L.suite, tete) : reussir(tete) }); classe(); }           // une leçon en deux combats : le second s'enchaîne, le sceau vient à la fin
function reussir(id) { const neuf = P.offrir(id); aller('reussie', id, neuf); }
function classe() {
  if (combat) combat.detruire(); clearInterval(minuteur); courant = 'ecole'; jeu.dataset.e = 'ecole'; args = []; voile.innerHTML = ''; ecran.innerHTML = ''; reveiller(); const g = P.G, S = ecole.S; precharger([...new Set(S.j.flatMap(j => [...j.main, ...j.front, ...j.back].filter(Boolean).map(x => x.n)))].flatMap(n => [`art/ill/${n}.webp?8`, `art/cartes/${n}-0.webp?8`]));
  combat = lancerCombat({ racine: ecran, H: A.H, sat, sab, etat: S, moi: { nom: g.nom || 'Toi', av: g.av || 'la-louve' }, adv: T.FLAVIA, flou: 0, rapide: g.reg.rapide, regles, guide: ecole.maitre, sauver: s => { ecole.S = s; }, quitter: ecole.partir, compter: a => { if (a.t === 'lien' && !g.liens.includes(a.id)) { g.liens.push(a.id); P.garder(); return true; } return false; }, aider: () => '', fini: () => ecole.maitre.finir() });
}
const visiter = () => { aller('accueil'); montre([...T.VISITE, T.PROFIL], () => { P.G.tuto.faits.visite = 1; P.garder(); aller('tutoriel'); }, () => aller('tutoriel')); };

// ------------------------------------------------------------ les combats
function combattre(c) {
  const g = P.G, H = c.mode === 'histoire', d = P.deck(); if (!P.jouable(d)) { bulle(`« ${ech(d.nom)} » n’est pas prêt : ${P.fautes(d)[0].toLowerCase()}.`); return aller('deck', g.actif); } if (c.mode === 'atelier') { P.jour().essais--; }
  if (c.mode === 'arene') P.G.arene.adv = null; const D0 = P.DIFF[Math.floor(c.diff)], pv = c.pv || P.pvDepart(), pvA = H ? c.lp : c.mode === 'arene' ? P.pvDepart(c.temple) : Math.max(1500, pv + (c.autre ? -300 : D0.lp)), mien = P.listeDeck(d), L = c.miroir ? mien : P.deckAdverse({ myth: c.myth, force: c.autre ? 2 : c.diff, graine: c.graine, avec: c.avec }), regle = c.autre ? { n: 'autre', qui: c.mission } : c.regle || null;
  const S = nouvelle({ graine: c.graine ^ 0x5bd1, premier: Math.random() < .5 ? 0 : 1, terr: c.terr || 'cta'[Math.floor(Math.random() * 3)], lieu: c.lieu || null, limite: regle?.n === 'barque' ? 12 : 0, regle, boss: c.boss || null, joueurs: [{ g: d.g, ge: P.meilleur(d.g), deck: mien, lp: pv, tot: c.pret ? [[c.pret, 0]] : [] }, { g: c.g, ge: Math.min([0, 0, 1, 2, 2][Math.floor(c.diff)], D[c.g].v.length - 1), deck: L, lp: pvA, auto: 1 }] });
  if (c.pv) S.j[0].lp = S.j[0].lpmax = c.pv;           // la barque de Râ : ni plus, ni moins
  g.combat = { c, S }; P.garder(); reprendre();
}
function reprendre() {
  const { c, S } = P.G.combat; if (combat) { if (combat.etat === S) P.G.combat.reste = combat.reste; combat.detruire(); } clearInterval(minuteur); courant = 'combat'; jeu.dataset.e = 'combat'; args = []; voile.innerHTML = ''; ecran.innerHTML = ''; reveiller(); const g = P.G; precharger(S.j.flatMap(j => [...new Set([...j.main, ...j.deck].map(x => x.n))]).map(n => `art/ill/${n}.webp?8`)); precharger(S.j[0].main.map(x => `art/cartes/${x.n}-${Math.min(x.e, D[x.n].v.length - 1)}.webp?8`)); precharger([...new Set(S.j.flatMap(j => [...j.main, ...j.deck].map(x => D[x.n].var)).concat(S.rg?.qui ? 'wi-' + S.rg.qui : []).filter(Boolean))].flatMap(n => [`art/ill/${n}.webp?8`, `art/cartes/${n}-0.webp?8`]));
  combat = lancerCombat({
    racine: ecran, H: A.H, sat, sab, etat: S, moi: { nom: g.nom, av: g.av }, adv: { nom: c.nom, av: c.av }, flou: c.flou ?? P.DIFF[c.diff].flou, rapide: g.reg.rapide, regles, textes: { regle: N.REGLE, phase: N.PHASE }, temps: P.TEMPS[c.mode] || 0, depart: g.combat.reste, sauver: (s, x) => { if (g.combat) { Object.assign(g.combat, x, { S: s }); P.garder(); } }, quitter: () => { aller(...c.retour); bulle('Ton combat t’attend dans l’onglet Jouer.'); },
    compter: (a, s) => { if (a.t === 'p') P.avancer('poser'); if (a.t === 'g') P.avancer('gardien'); if (a.t === 'lien' && !g.liens.includes(a.id)) { g.liens.push(a.id); P.avancer('lien'); return true; } return false; },
    aider: s => { if (g.stats.combats) return ''; const j = s.j[0]; if (j.tours === 1 && !j.front.some(Boolean)) return 'Glisse un personnage sur une case'; if (j.tours === 1 && s.tour < 3) return 'Garde ta Ferveur ou termine ton tour'; if (j.front.some(x => x?.pret && !x.fait) && j.tours < 4) return 'Touche un guerrier entouré d’or'; return ''; },
    fini: (gagne, s, abandon) => { const tour = s.tour, p0 = c.mode === 'arene' ? g.arene.p : c.mode === 'libre' ? g.solo.p : null; g.combat = null; if (combat) { combat.detruire(); combat = null; } if (c.mode === 'histoire') return aller('bilan', gagne, N.gagner(c, gagne, s, { abandon }), c, tour); const dons = P.recompenser(c, gagne, { abandon }); c.p0 = p0; aller('resultat', gagne, dons, c, tour); },
  });
}
function apres(dons, c, encore) {
  const m = c.mode === 'arene' ? P.monter() : c.mode === 'libre' || c.mode === 'atelier' ? P.monter(true) : null; if (m) { const e = E.nouveauRang(m, () => suite()); ecran.innerHTML = ''; ecran.append(e); return; } suite();
  function suite() {
    if (c.mode === 'arene') return aller(encore ? 'face' : 'arene'); if (c.mode === 'trinite') return encore ? defier(c.table) : aller('trinite', c.table); if (!encore) return aller(...(c.mode === 'libre' || c.mode === 'etsi' ? ['difficulte', `${c.mode}:${c.mission || c.entr || c.retour[1].split(':')[1]}`] : c.retour));
    if (c.mode === 'atelier' && !P.jour().essais) { aller('jouer', 2); return bulle('Plus d’essai aujourd’hui. Les artisans rouvrent demain.'); } combattre({ ...c, graine: Math.floor(Math.random() * 1e9) });
  }
}

// ------------------------------------------------------------ la Trinité : un duel à part, avec ses propres règles
function affronter(c) { duel = c; duel3(); }
function duel3(etat) {
  if (combat) { combat.detruire(); combat = null; } guide?.arreter(); guide = null; clearInterval(minuteur); courant = 'duel3'; jeu.dataset.e = 'duel3'; args = []; voile.innerHTML = ''; ecran.innerHTML = ''; reveiller(); const g = P.G, c = duel; precharger([...c.moi, ...c.lui].map(([id, e]) => `art/cartes/${id}-${Math.min(e, D[id].v.length - 1)}.webp?8`));
  const neuf = !g.trin.vu; if (neuf) { g.trin.vu = 1; P.garder(); }
  combat = lancerDuel({ racine: ecran, H: A.H, sat, sab, etat, moi: { nom: g.nom || 'Toi' }, adv: { nom: c.nom }, c, rapide: g.reg.rapide, neuf: neuf && !etat, fini: (v, S, abandon) => {
    const gagne = v === 1, tour = Math.max(1, S.t - 1); if (combat) { combat.detruire(); combat = null; } if (c.mode === 'histoire') return aller('bilan', gagne, N.gagner(c, gagne, S, { abandon }), c, tour); const nul = v === .5; aller('resultat', gagne, P.recompenser(c, gagne, { abandon, nul }), { ...c, nul }, tour); } });
}

window.__A = A; Object.assign(A, { affronter, triangle, ouEnEst: N.ouEnEst, entrer, apprendre, reussir, premierDeck, finPas, visiter, aller, fixer, horloge, combattre, ouvrir, apres, reprendre }); relier(A); Object.defineProperty(A, 'combat', { get: () => combat }); Object.defineProperty(A, 'ecole', { get: () => ecole });
addEventListener('pointerdown', reveiller, { passive: true }); addEventListener('touchend', reveiller, { passive: true }); document.addEventListener('visibilitychange', () => { if (document.hidden) ambiance(null); }); document.addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('gesturestart', e => e.preventDefault());
couper(!P.G.reg.son); musique(P.G.reg.musique); P.jour(); taille(true); try { if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { }); } catch { }
