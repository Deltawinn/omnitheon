// Démarrage, mise à l'échelle, passage d'un écran à l'autre.
import { $, h, dort, precharger, IDS, D, ver, ech } from './outils.js'; import * as P from './partie.js'; import E, { relier, bulle, regles } from './ecrans.js';
import { lancerCombat } from './combat.js'; import { ouvrirSceau } from './sceau.js'; import { nouvelle } from './moteur.js'; import * as T from './tutoriel.js'; import { visite } from './guide.js'; import * as FX from './fx.js'; import { son, reveiller, couper, musique, ambiance } from './son.js';
const jeu = $('#jeu'), ecran = $('#ecran'), voile = $('#voile'), A = { H: 780, h: 10, p: 0 }; let courant = 'titre', args = [], combat = null, minuteur = null, sat = 0, sab = 0, ecole = null, guide = null;
FX.lancerFx($('#fx'));

// ------------------------------------------------------------ la scène : 390 points de large, la hauteur du téléphone
const zone = h('<div style="position:fixed;visibility:hidden;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)"></div>'); document.body.append(zone);
const FIXES = ['titre', 'premier', 'accueil', 'sceau', 'difficulte', 'arene', 'duel', 'pantheon', 'fiche', 'eveil', 'jouer', 'deck', 'resultat'];
function taille(force) {
  const L = innerWidth, h0 = innerHeight, s = getComputedStyle(zone), k0 = Math.min(L / 390, h0 / 640), H = Math.min(900, h0 / k0), change = Math.abs(H - A.H) > 1; sat = parseFloat(s.paddingTop) / k0 || 0; sab = parseFloat(s.paddingBottom) / k0 || 0; const k = Math.min(L / 390, h0 / H);
  A.H = H; A.h = Math.max(10, sat); A.p = Math.min(18, sab * .55); const st = jeu.style; st.setProperty('--H', H + 'px'); st.setProperty('--h', A.h + 'px'); st.setProperty('--p', A.p + 'px'); st.setProperty('--p0', sab * .6 + 'px'); st.setProperty('--nav', '62px'); st.transform = `translate(${(L - 390 * k) / 2}px,${(h0 - H * k) / 2}px) scale(${k})`; FX.tailleFx(H, k);
  const actif = document.activeElement?.tagName === 'INPUT'; if ((force || (change && FIXES.includes(courant) && !actif)) && !combat) aller(courant, ...args); else if (change && combat && !actif) { if (courant === 'combat') reprendre(); else if (courant === 'ecole') classe(); }
}
let tt; addEventListener('resize', () => { clearTimeout(tt); tt = setTimeout(taille, 140); }); addEventListener('orientationchange', () => setTimeout(taille, 300));

// ------------------------------------------------------------ navigation
function aller(nom, ...a) {
  if (combat) { combat.detruire(); combat = null; } guide?.arreter(); guide = null; clearInterval(minuteur); FX.decor(null); if (nom !== courant) voile.querySelectorAll(':scope>:not(.bulle)').forEach(e => e.remove()); courant = nom; args = a; const e = E[nom](...a); ecran.innerHTML = ''; ecran.append(e); brancher(e); conseiller(nom);
}
function retour(v) { if (!v) return aller('accueil'); const [n, ...r] = v.split(':'); aller(n, ...(n === 'deck' ? [+r[0]] : r)); }
function brancher(e) { e.querySelectorAll('[data-go]').forEach(b => b.onclick ??= () => { son('tap'); aller(b.dataset.go); }); e.querySelectorAll('[data-retour]').forEach(b => b.onclick = () => { son('tap'); retour(b.dataset.retour); }); }
const fixer = (...a) => { args = a; };
const horloge = f => { clearInterval(minuteur); minuteur = setInterval(f, 1000); };

// ------------------------------------------------------------ les sceaux
async function ouvrir(k) {
  if (!P.payerSceau()) return aller('sceau', k); courant = 'ouverture'; voile.innerHTML = ''; reveiller();
  await ouvrirSceau({ ecran, jeu, H: A.H, quel: k, tirer: () => P.tirer(k), quitter: () => { if (!P.G._pris) aller('accueil'); }, codex: () => aller('codex'), encore: () => { P.offrandes(); return P.G.sceaux > 0 ? () => ouvrir(k) : null; } });
}

// ------------------------------------------------------------ le tutoriel : 0 à faire, 2 la visite reste à voir, 3 terminé
const montre = (etapes, fin, passer) => { guide?.arreter(); guide = visite({ hote: voile, H: A.H, haut: A.h + 6, bas: 14 + A.p, etapes, fin, passer }); };
function conseiller(nom) { const t = P.G.tuto; if (nom === 'accueil' && t.e === 2) return montre([...T.VISITE, T.PROFIL, T.OUVRIR], () => { t.e = 3; t.faits.visite = 1; P.garder(); }, () => finTuto()); if (t.e !== 3 || !t.vus || t.vus[nom] || !T.CONSEILS[nom]) return; t.vus[nom] = 1; P.garder(); montre([T.CONSEILS[nom]]); }
function finTuto() { const t = P.G.tuto; t.e = 3; t.vus = null; P.garder(); aller('accueil'); bulle('Tu retrouveras le tutoriel dans ton profil, sous Réglages.'); }
const entrer = () => aller(!P.G.decks.length ? 'premier' : P.G.tuto.e < 2 ? 'bienvenue' : 'accueil');
function apprendre(premier) { ecole = { S: T.combatEcole(), premier }; const partir = () => { if (premier) finTuto(); else aller('tutoriel'); }; ecole.quitter = partir; ecole.maitre = T.maitre({ passer: partir }); classe(); }
function classe() {
  if (combat) combat.detruire(); clearInterval(minuteur); courant = 'ecole'; args = []; voile.innerHTML = ''; ecran.innerHTML = ''; reveiller(); precharger(['la-louve', 'huginn', 'romulus', 'lemure', 'draugr', 'hercule', 'mercure'].map(n => `art/ill/${n}.webp`)); const g = P.G;
  combat = lancerCombat({ racine: ecran, H: A.H, sat, sab, etat: ecole.S, moi: { nom: g.nom || 'Toi', av: g.av || 'mercure' }, adv: T.FLAVIA, flou: 0, rapide: g.reg.rapide, regles, guide: ecole.maitre, sauver: s => { ecole.S = s; }, quitter: ecole.quitter, compter: () => false, aider: () => '', fini: () => { const p = ecole.premier, t = g.tuto; t.faits.combat = 1; if (p) t.e = 2; P.garder(); aller('diplome', p); } });
}
const visiter = () => { aller('accueil'); montre([...T.VISITE, T.PROFIL], () => { P.G.tuto.faits.visite = 1; P.garder(); aller('tutoriel'); }, () => aller('tutoriel')); };

// ------------------------------------------------------------ les combats
function combattre(c) {
  const g = P.G, d = P.deck(); if (!P.jouable(d)) { bulle(`« ${ech(d.nom)} » n’est pas prêt : ${P.fautes(d)[0].toLowerCase()}.`); return aller('deck', g.actif); } if (c.mode === 'atelier') { P.jour().essais--; }
  const D0 = P.DIFF[c.diff], duel = c.mode === 'duel', pv = duel ? P.DUEL.pv : P.pvDepart(), L0 = P.deckAdverse({ myth: c.myth, force: c.diff, graine: c.graine, avec: c.avec }), L = duel ? P.vingt(L0) : L0, ge = c.diff === 2 ? D[c.g].v.length - 1 : c.diff === 1 ? 1 : 0;
  const S = nouvelle({ graine: c.graine ^ 0x5bd1, premier: Math.random() < .5 ? 0 : 1, terr: 'cta'[Math.floor(Math.random() * 3)], avance: duel ? P.DUEL.avance : 0, limite: duel ? P.DUEL.tours * 2 : 0, joueurs: [{ g: d.g, ge: P.meilleur(d.g), deck: duel ? P.listeDuel(d) : P.listeDeck(d), lp: pv }, { g: c.g, ge: Math.min(ge, D[c.g].v.length - 1), deck: L, lp: duel ? pv : Math.max(1500, pv + D0.lp), auto: 1 }] });
  g.combat = { c, S }; P.garder(); reprendre();
}
function reprendre() {
  const { c, S } = P.G.combat; if (combat) { if (combat.etat === S) Object.assign(P.G.combat, { reste: combat.reste, bas: combat.bas }); combat.detruire(); } clearInterval(minuteur); courant = 'combat'; args = []; voile.innerHTML = ''; ecran.innerHTML = ''; reveiller(); const g = P.G; precharger(S.j.flatMap(j => [...new Set([...j.main, ...j.deck].map(x => x.n))]).map(n => `art/ill/${n}.webp`)); precharger(S.j[0].main.map(x => `art/cartes/${x.n}-${Math.min(x.e, D[x.n].v.length - 1)}.webp`));
  combat = lancerCombat({
    racine: ecran, H: A.H, sat, sab, etat: S, moi: { nom: g.nom, av: g.av }, adv: { nom: c.nom, av: c.av }, flou: P.DIFF[c.diff].flou, rapide: g.reg.rapide, regles, temps: P.TEMPS[c.mode] || 0, depart: g.combat.reste, bas0: g.combat.bas, eclats: c.mode === 'duel' ? P.eclats : null, sauver: (s, x) => { if (g.combat) { Object.assign(g.combat, x, { S: s }); P.garder(); } }, quitter: () => { aller(...c.retour); bulle('Ton combat t’attend dans l’onglet Jouer.'); },
    compter: (a, s) => { if (a.t === 'p') P.avancer('poser'); if (a.t === 'g') P.avancer('gardien'); if (a.t === 'lien' && !g.liens.includes(a.id)) { g.liens.push(a.id); P.avancer('lien'); return true; } return false; },
    aider: s => { if (g.stats.combats || g.tuto.faits.combat) return ''; const j = s.j[0]; if (j.tours === 1 && !j.front.some(Boolean)) return 'Glisse un personnage sur une case'; if (j.tours === 1 && s.tour < 3) return 'Garde ta Ferveur ou termine ton tour'; if (j.front.some(x => x?.pret && !x.fait) && j.tours < 4) return 'Touche un guerrier entouré d’or'; return ''; },
    fini: (gagne, s, abandon, bas) => { const tour = s.tour, p0 = g.arene.p; g.combat = null; const dons = P.recompenser(c, gagne, { abandon, bas, max: s.j[1].lpmax }); if (c.mode === 'arene') c.p0 = p0; if (combat) { combat.detruire(); combat = null; } aller('resultat', gagne, dons, c, tour); },
  });
}
function apres(dons, c, encore) { const m = c.mode === 'arene' ? P.monter() : null; if (m) { const e = E.nouveauRang(m, () => suite()); ecran.innerHTML = ''; ecran.append(e); return; } suite(); function suite() { if (!encore) return aller(...(c.mode === 'libre' || c.mode === 'etsi' ? ['difficulte', `${c.mode}:${c.mission || c.retour[1].split(':')[1]}`] : c.retour)); if (c.mode === 'arene' || c.mode === 'duel') return combattre({ ...c, ...(c.mode === 'duel' ? P.adversaireDuel() : P.adversaireArene()) }); if (c.mode === 'atelier' && !P.jour().essais) { aller('ateliers'); return bulle('Plus d’essai aujourd’hui. Les artisans rouvrent demain.'); } combattre({ ...c, graine: Math.floor(Math.random() * 1e9) }); } }

window.__A = A; Object.assign(A, { entrer, apprendre, visiter, finTuto, aller, fixer, horloge, combattre, ouvrir, apres, reprendre }); relier(A);
addEventListener('pointerdown', reveiller, { passive: true }); addEventListener('touchend', reveiller, { passive: true }); document.addEventListener('visibilitychange', () => { if (document.hidden) ambiance(null); }); document.addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('gesturestart', e => e.preventDefault());
couper(!P.G.reg.son); musique(P.G.reg.musique); P.jour(); taille(true); try { if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { }); } catch { }
