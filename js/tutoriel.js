// Le tutoriel : un premier combat guidé, la visite du temple, et les leçons qu'on retrouve dans les Réglages.
import { D } from './outils.js'; import { nouvelle } from './moteur.js'; import { guider } from './guide.js';

// ------------------------------------------------------------ le premier combat : quatre tours écrits à l'avance
export const FLAVIA = { nom: 'Flavia', av: 'camille' };
export function combatEcole() {
  const S = nouvelle({ graine: 7, premier: 1, terr: 'c', joueurs: [{ g: 'hercule', deck: Array(12).fill(['ankh', 0]), lp: 2000 }, { g: 'la-louve', deck: Array(20).fill(['ankh', 0]), lp: 1000, auto: 1 }] }); let u = 500; const c = n => ({ u: ++u, n, e: 0 });
  S.j[0].main = ['la-louve', 'huginn', 'romulus'].map(c); S.j[0].deck = ['camille', 'augure', 'pegase', 'enee', 'triomphe', 'mjollnir', 'harpie', 'momie'].map(c); S.j[1].main = ['lemure', 'draugr', 'harpie', 'pegase', 'ankh'].map(c); S.j[1].deck = Array.from({ length: 24 }, () => c('camille')); return S;
}
const pose = (S, n, l, c) => { const x = S.j[1].main.find(z => z.n === n); return x ? { t: 'p', u: x.u, l, c, sac: [] } : null; };
function coupFlavia(S) { const j = S.j[1], x = c => j.front[c]?.pret && !j.front[c].fait ? { t: 'x', c, i: 0, cc: c, l: 'front' } : null; return { 1: [() => pose(S, 'lemure', 'front', 1)], 2: [() => x(1)], 3: [() => pose(S, 'draugr', 'front', 0)], 4: [() => x(0), () => pose(S, 'harpie', 'front', 2)] }[j.tours]?.map(f => f()).find(Boolean) || { t: 'f' }; }

const FIN = { s: '.bt.fin', ok: a => a.t === 'f' }, attaque = (n, c, i, nom) => ({ jeton: n, att: nom, ok: a => a.t === 'x' && a.c === c && a.i === i });
const ETAPES = [
  { t: 'Voici la table. Flavia est en face de toi : fais tomber ses points de vie à zéro.', s: '[data-lp="1"]', suite: 1 },
  { t: 'La Ferveur paie tout : les cartes et les attaques. Tu en gagnes à chaque tour.', s: '[data-fv]', rond: 40, suite: 1 },
  { t: 'Glisse La Louve au centre, face au Lémure.', main: 'la-louve', case: '0front1', voir: [[1, 'lemure']], ok: (a, S) => a.t === 'p' && nomMain(S, a.u) === 'la-louve' && a.l === 'front' && a.c === 1 },
  { t: 'Elle pourra attaquer à ton prochain tour. La Ferveur qui te reste part en réserve : termine ton tour.', ...FIN },
  { t: 'Derrière un guerrier, un personnage devient son soutien et le renforce. Glisse Huginn derrière La Louve.', main: 'huginn', case: '0back1', voir: [[0, 'la-louve']], ok: (a, S) => a.t === 'p' && nomMain(S, a.u) === 'huginn' && a.l === 'back' && a.c === 1 },
  { t: 'Entouré d’or, un guerrier peut attaquer. Touche La Louve.', t2: 'Choisis son attaque : le rond bleu est son prix, le nombre rouge ses dégâts.', ...attaque('la-louve', 1, 0, 'Crocs de la mère') },
  { t: 'Le Lémure est tombé, et les 100 dégâts en trop ont touché Flavia. Termine ton tour.', ...FIN, avec: '[data-lp="1"]' },
  { t: 'À partir de 4 étoiles, un personnage demande un sacrifice. Glisse Romulus face au Draugr.', t2: 'Touche Huginn : il laisse sa place à Romulus.', main: 'romulus', case: '0front0', voir: [[1, 'draugr']], choix: 'huginn', ok: (a, S) => a.t === 'p' && nomMain(S, a.u) === 'romulus' && a.l === 'front' && a.c === 0 && a.sac.length === 1 && S.j[0].back[1]?.u === a.sac[0] },
  { t: 'Personne en face de La Louve : son attaque touchera directement Flavia. Touche-la.', t2: 'Attaque Flavia.', ...attaque('la-louve', 1, 0, 'Crocs de la mère') },
  { t: 'Bien joué. Romulus attaquera au prochain tour : termine le tien.', ...FIN },
  { t: 'Hercule est ton Gardien. Il veille hors de la table, et prête son pouvoir une fois par combat. Touche-le.', t2: 'Lance son pouvoir.', t3: 'Donne sa force à Romulus.', s: '[data-gd="0"]', rond: 40, dans: '.feu [data-v="g"]', choix: 'romulus', ok: a => a.t === 'g' },
  { t: 'Romulus frappe beaucoup plus fort. Touche-le.', t2: 'Prends sa plus grosse attaque.', ...attaque('romulus', 0, 1, 'Les sept collines') },
  { t: 'Plus personne ne protège le centre. Touche La Louve et termine ce combat.', t2: 'Attaque Flavia.', ...attaque('la-louve', 1, 0, 'Crocs de la mère') },
];
const nomMain = (S, u) => S.j[0].main.find(c => c.u === u)?.n;
// Ce que le combat demande au guide : le coup de Flavia, si un geste est le bon, et quand c'est à nous.
export function maitre({ passer }) {
  let i = 0, on = false, S = null, R = null, g = null, essai = false; const jeton = (n, k = 0) => [...R.querySelectorAll('.jet')].find(e => e.dataset.n === n && e._k === k), derriere = n => { const e = jeton(n); return e && (e._l === 'back' ? { el: e, part: S.j[0].front[e._c] ? 'bas' : null } : e); };
  const lire = () => {
    const s = ETAPES[i]; if (!s || !R || R.querySelector('.rev,.const,.ult,.ban')) return null; const feuille = R.querySelector('.zoom,.feu,.parmi'), v = (zones, texte, x) => ({ zones: zones.filter(Boolean), texte, ...x });
    if (feuille) { const b = s.att ? [...R.querySelectorAll('.att:not(:disabled)')].find(z => z.textContent.includes(s.att)) : s.dans && R.querySelector(s.dans); return b ? v([{ el: b, rond: 24 }], s.t2) : null; }
    if (s.choix && R.querySelector('.consigne.la') && R.querySelector('.jet.lit')) return v([derriere(s.choix)], s.t3 || s.t2); if (!on || S.actif !== 0) return null;
    if (s.main) { const c = S.j[0].main.find(z => z.n === s.main), a = c && R.querySelector(`.hc[data-m="${c.u}"]`), b = R.querySelector(`[data-c="${s.case}"]`), z = { el: b, part: s.case.includes('back') ? 'bas' : null, marge: 3 }; return R.querySelector('.tire') ? v([z], '') : v([a, z], s.t, { geste: [a, z], garder: s.voir.map(([k, n]) => jeton(n, k)).filter(Boolean) }); }
    if (s.jeton) return v([jeton(s.jeton)], s.t); return v([{ el: R.querySelector(s.s), rond: s.rond ?? 22 }, s.avec && R.querySelector(s.avec)], s.t, s.suite ? { bouton: 'Suite', bloque: true } : {});
  };
  return {
    brancher(r, H, haut, bas) { R = r; g?.arreter(); g = guider({ hote: r, H, haut, bas, lire, suite: () => { i++; g.voir(); }, passer }); }, etat(o, s) { on = o; S = s; }, coup: coupFlavia,
    ok(a) { const s = ETAPES[i]; if (!s?.ok || s.ok(a, S)) { essai = !!s?.ok; on = false; g.voir(); return true; } g.secouer(); return false; }, fait(f) { if (essai && f) i++; essai = false; },
  };
}

// ------------------------------------------------------------ la visite du temple, puis un mot à la première ouverture de chaque page
export const VISITE = [
  { s: ['[data-car]'], t: 'Les sceaux renferment tes cartes, cinq à chaque fois. Glisse pour choisir le tien : chacun favorise un royaume.', rond: 30, marge: 0 },
  { s: ['.nav [data-go="codex"]'], t: 'Dans le Codex, retrouve toutes tes cartes et compose tes decks.' },
  { s: ['.nav [data-go="jouer"]'], t: 'Jouer t’ouvre l’Entraînement, les Ateliers, l’Arène et le Duel.' },
  { s: ['.nav [data-go="pantheon"]'], t: 'Le Panthéon est ton temple. Plus il grandit, plus tes personnages peuvent s’éveiller.' },
  { s: ['.pg [data-go="missions"]'], t: 'Chaque jour, des missions et un cadeau t’attendent ici.', rond: 22 },
];
export const OUVRIR = { s: ['[data-ouvrir]'], t: 'À toi maintenant : ouvre ton premier sceau.', toucher: 1, rond: 32 }, PROFIL = { s: ['[data-go="profil"]'], t: 'Et si tu as un doute, le tutoriel reste dans ton profil, sous Réglages.', rond: 26, b: 'Compris' };
export const CONSEILS = {
  codex: { s: ['.tete [data-go="decks"]'], t: 'Tes cartes se rangent ici par numéro. Une place vide est une carte à trouver. Tes decks sont juste à côté.' },
  decks: { s: ['[data-i="0"]'], t: 'Touche un deck pour le changer. Il lui faut 40 cartes, dont au moins 24 personnages, et un Gardien.', rond: 24 },
  jouer: { s: ['[data-b="entrainement"]'], t: 'Commence par l’Entraînement, en Mortel : tu y gagnes des oboles pour ton temple et tes sceaux.', rond: 24 },
  ateliers: { s: ['.pied'], t: 'La poussière d’or gagnée ici enchante tes Artefacts. Tu as trois essais par jour.', rond: 20 },
  pantheon: { s: ['[data-t]'], t: 'Améliore ton temple avec des oboles. Ses quinze niveaux t’apportent des PV, ouvrent l’éveil de tes cartes et bien plus.', rond: 30 },
  arene: { s: ['[data-ok]'], t: 'Chaque victoire te rapporte de la gloire. Tous les 100 points, tu montes d’un sous-rang et tu gagnes une récompense. Attention, tu as 60 secondes par tour.', rond: 30 },
  duel: { s: ['[data-sel]'], t: 'Le Duel se joue avec 20 cartes de ton deck, en six tours chacun. Tu peux les choisir ici, ou me laisser faire.', rond: 24 },
};

// ------------------------------------------------------------ les leçons
export const LECONS = [['combat', 'Premier combat', 'Quatre tours guidés contre Flavia', 'combat'], ['visite', 'Visite du temple', 'À quoi sert chaque page', 'pantheon'], ['carte', 'Lire une carte', 'Prix, attaques, soutien, rareté', 'cartes'], ['pouvoirs', 'Les autres pouvoirs', 'Artefacts, Rituels, Territoires, Ultimes', 'griffe'], ['progres', 'Faire grandir tes cartes', 'Doublons, éveil, temple et grades', 'eveil']];
// zones en pour cent de la carte : gauche, haut, largeur, hauteur
export const CARTE = [
  [[81.5, 2, 15, 12], 'Son prix', 'La Ferveur qu’il te faut pour poser la carte.'],
  [[20.5, 8.2, 21.500, 3.4], 'Ses étoiles', 'À partir de 4 étoiles, tu dois sacrifier un personnage pour la poser. À partir de 7, deux.'],
  [[11.500, 3.8, 9, 7.2], 'Son rôle', 'Le glaive pour l’Assaut, l’étendard pour le Soutien, le bouclier pour le Gardien.'],
  [[5.500, 55.300, 89, 5.200], 'Son type et sa rareté', 'De Commun à Légendaire, puis Prime. Plus une carte est rare, plus elle a de pouvoirs.'],
  [[7, 61, 86, 5.600], 'Ses attaques', 'Le rond bleu est le prix de l’attaque, le nombre rouge ses dégâts.'],
  [[7, 67.500, 86, 12.500], 'Ses capacités', 'Elles agissent toutes seules, au moment décrit.'],
  [[68.200, 89.300, 26.500, 7.300], 'Ses points de vie', 'À zéro, le personnage part à la défausse.'],
  [[7.200, 90.300, 59, 6], 'En soutien', 'Ce qu’il apporte au guerrier placé devant lui.'],
  [[0, 0, 100, 100], 'Son cadre', 'Marbre blanc pour le Royaume céleste, vert pour le Royaume terrestre, noir pour le Royaume abyssal. Le métal désigne les Artefacts et les Rituels.'],
];
export const POUVOIRS = [
  [['deplace', 'camille'], 'Déplacer', 'Glisse un de tes personnages vers une autre case, contre un peu de Ferveur. Pratique pour fuir un guerrier trop fort.'],
  [['carte', 'mjollnir'], 'Les Artefacts', 'Glisse un Artefact sur un personnage : il le porte tant qu’il reste sur la table.'],
  [['carte', 'crue-du-nil'], 'Les Rituels', 'Un effet immédiat, puis la carte part à la défausse.'],
  [['trois', 'thrudheim', 'decheret', 'champs-elysees'], 'Les Territoires', 'Les personnages du royaume en cours infligent 100 dégâts de plus. Un Territoire change le royaume et te fait piocher une carte.'],
  [['carte', 'thor'], 'Les Ultimes', 'Les Légendaires ont un Ultime. Il coûte 6 Ferveur et remplace l’attaque du tour.'],
  [['lien', 'hercule'], 'Les Constellations', 'Certaines cartes jouées ensemble révèlent un lien secret. À toi de les trouver.'],
];
export const PROGRES = [
  [['eveil', 'mercure'], 'L’éveil', 'Avec des doublons et de l’ambroisie, un personnage monte d’une rareté et devient plus fort.'],
  [['eveil', 'mjollnir'], 'L’enchantement', 'Un Artefact demande des doublons et de la poussière d’or, gagnée dans les Ateliers. Choisis entre deux pouvoirs.'],
  [['eveil', 'thrudheim'], 'Les Territoires', 'Des doublons et un temple assez haut suffisent à les améliorer.'],
  [['temple'], 'Ton temple', 'Quinze niveaux, cinq âges. Il te donne des points de vie, ouvre les éveils et ajoute des sceaux en réserve.'],
  [['grades'], 'L’Arène', 'Six grades, du Bois au Céleste, et cinq sous-rangs dans chacun, un par mythologie. Chaque pas rapporte une récompense.'],
  [['autel', 'harpie'], 'L’Autel', 'Sacrifie tes doublons en trop contre des oboles, pour ouvrir d’autres sceaux.'],
];
