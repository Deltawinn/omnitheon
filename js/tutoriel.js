// Le tutoriel : six leçons, six sceaux, trente cartes. Deux leçons enchaînent deux combats courts. Puis ce qu'on retrouve dans les Réglages.
import { D } from './outils.js'; import { LIENS } from './donnees.js'; import { nouvelle, dresser } from './moteur.js'; import { guider } from './guide.js';

// ------------------------------------------------------------ dresser la table d'une leçon
export const FLAVIA = { nom: 'Flavia', av: 'camille' };
// tour : le nombre de tours déjà pris par le joueur ; moi et lui : [ligne, colonne, carte, réglages] ; deck : les prochaines cartes piochées, dans l'ordre
function table({ tour = 4, ferv = Math.min(7, tour + 1), res = 0, terr = 'c', moi = [], lui = [], main = [], deck = ['camille', 'lemure', 'pegase', 'enee', 'kappa', 'harpie', 'momie', 'orihime'], lp = [2000, 1000], gard = 'momie' }) {
  const S = nouvelle({ graine: 7, premier: 1, terr, joueurs: [{ g: gard, deck: Array(8).fill(['ankh', 0]), lp: 2000 }, { g: 'la-louve', deck: Array(20).fill(['ankh', 0]), lp: 1000, auto: 1 }] }); let u = 500; const c = n => ({ u: ++u, n, e: 0 });
  S.tour = 2 * tour; S.actif = 0; S.j[0].tours = tour; S.j[1].tours = tour; S.j[0].avant = S.j[1].avant = 0; S.j[0].ferv = ferv; S.j[0].res = res; S.j[1].res = 6; lp.forEach((n, k) => { S.j[k].lp = n; S.j[k].lpmax = Math.max(n, [2000, 1000][k]); });
  S.j[0].main = main.map(c); S.j[0].deck = [...deck].reverse().map(c); S.j[1].main = ['pegase', 'ankh', 'harpie', 'draugr'].map(c); S.j[1].deck = Array.from({ length: 24 }, () => c('lemure')); for (const [k, L] of [[0, moi], [1, lui]]) for (const [l, x, n, o] of L) dresser(S, k, l, x, c(n), o); return S;
}
const nomMain = (S, u) => S.j[0].main.find(c => c.u === u)?.n, F = 'front', B = 'back';
const FIN = { s: '.bt.fin', ok: a => a.t === 'f' }, lit = (t, z, x) => ({ t, z, ...x });           // lit : une explication à lire, avec le bouton Suite
const attaque = (n, c, i, nom, cc = c) => ({ jeton: n, att: nom, ok: a => a.t === 'x' && a.c === c && a.i === i && a.cc === cc });
const pose = (n, l, c, sac) => ({ main: n, case: `0${l}${c}`, ok: (a, S) => a.t === 'p' && nomMain(S, a.u) === n && a.l === l && a.c === c && (!sac || a.sac.length === sac) });
const x1 = c => S => S.j[1].front[c]?.pret && !S.j[1].front[c].fait ? { t: 'x', c, i: 0, cc: c, l: F } : null, p1 = (n, l, c) => S => { const x = S.j[1].main.find(z => z.n === n); return x ? { t: 'p', u: x.u, l, c, sac: [] } : null; };
const front0 = ['[data-c="0front0"]', '[data-c="0front1"]', '[data-c="0front2"]'];

// ------------------------------------------------------------ les huit combats d'école : chacun se termine par la défaite de Flavia
// t : la phrase de Mercure ; t2 : ce qu'il dit une fois la carte ouverte ; coup : ce que joue Flavia, tour après tour
const COMBATS = [
  { id: 'table', nom: 'La table', mot: 'Le but, invoquer, attaquer', ic: 'combat', table: () => table({ tour: 2, main: ['la-louve'], lui: [[F, 1, 'lemure', { pv: 100 }]], lp: [2000, 300] }), coup: { 3: [x1(1)] }, pas: [
    lit('Voici Flavia, ton adversaire. Fais tomber ses points de vie à zéro et tu gagnes. Les tiens sont en bas.', ['[data-lp="1"]', '[data-lp="0"]']),
    lit('La table a trois colonnes. Tes guerriers se placent ici, au front, et chacun se bat contre la colonne d’en face.', front0, { marge: 1, rond: 8 }),
    { t: 'Glisse La Louve au centre, face au Lémure.', ...pose('la-louve', F, 1), voir: [[1, 'lemure']] },
    { t: 'Le sablier le rappelle : une carte qui vient d’être invoquée n’attaque pas ce tour-ci, sauf si un effet le permet. Termine ton tour.', ...FIN, avec: ['[data-c="0front1"]'] },
    lit('Le Lémure a frappé. Les points de vie d’une carte sont en haut à droite. À zéro, elle part à la défausse.', [{ jeton: 'la-louve' }]),
    { t: 'La Louve est entourée d’or : elle peut attaquer. Touche-la.', t2: 'Choisis son attaque. Le rond bleu est son prix, le nombre rouge ses dégâts.', ...attaque('la-louve', 1, 0, 'Crocs de la mère') },
    lit('Il restait 100 points de vie au Lémure, et tu as infligé 200 dégâts. Le surplus a touché Flavia.', ['[data-lp="1"]']),
    { t: 'Un guerrier attaque une fois par tour. Termine le tien.', ...FIN },
    { t: 'Plus personne au centre : ton attaque ira droit sur Flavia. Touche La Louve et finis ce combat.', t2: 'Attaque Flavia.', ...attaque('la-louve', 1, 0, 'Crocs de la mère') } ] },
  { id: 'ferveur', nom: 'La Ferveur', mot: 'Ce qui paie tout, et la réserve', ic: 'eveil', table: () => table({ tour: 2, terr: 'a', moi: [[F, 0, 'yacana']], main: ['puma', 'hercule'], lui: [[F, 0, 'kitsune', { pv: 200 }]], lp: [2000, 400] }), pas: [
    lit('Ce rond bleu, c’est ta Ferveur. Elle paie tout : les cartes, les attaques et les déplacements.', ['[data-fv]'], { rond: 40 }),
    lit('Le prix d’une carte est écrit en haut à gauche. Le Puma coûte 2, Hercule coûte 4.', [{ main: 'puma', q: '.fv' }, { main: 'hercule', q: '.fv' }], { rond: 30, marge: 3 }),
    lit('Les cartes que tu peux jouer maintenant sont entourées d’or. Tu as 3 Ferveur : le Puma oui, Hercule non.', [{ main: 'puma' }], { rond: 8, marge: 3 }),
    { t: 'Pose le Puma au centre.', ...pose('puma', F, 1) },
    { t: 'La grosse attaque de Yacana coûte 3, et il te reste 1. Rien n’est perdu : ce que tu ne dépenses pas part en réserve, jusqu’à 12. Termine ton tour.', ...FIN, avec: ['[data-fv]'] },
    lit('Nouveau tour, nouvelle Ferveur : une de plus à chaque fois, jusqu’à 7. Avec ta réserve, tu en as 5.', ['[data-fv]', '[data-res]'], { rond: 40 }),
    { t: 'Assez pour frapper fort. Touche Yacana.', t2: 'Celle-ci coûte 3 et inflige 400 dégâts.', ...attaque('yacana', 0, 1, 'Boire à la source') },
    { t: 'Il te reste 2 Ferveur, et personne ne garde le centre. Termine ce combat avec le Puma.', t2: 'Attaque Flavia.', ...attaque('puma', 1, 0, 'Pas silencieux') } ] },
  { id: 'tour', nom: 'Le déroulé d’un tour', mot: 'Le début, les actions, la fin', ic: 'fintour', table: () => table({ tour: 4, moi: [[F, 1, 'kappa']], main: ['huatyacuri'], lui: [[F, 1, 'draugr'], [F, 2, 'huginn']], lp: [2000, 400] }), coup: { 5: [x1(1)] }, pas: [
    lit('Flavia en redemande : même leçon, seconde table. Tu sais ce que paie la Ferveur, voici comment se déroule un tour.', ['[data-lp="1"]']),
    lit('Au début de ton tour, tout se fait tout seul : tu reçois ta Ferveur et tu pioches une carte.', ['[data-fv]', '[data-dk="0"]'], { rond: 12 }),
    lit('Ensuite, c’est à toi : invoquer, équiper, attaquer, déplacer. Dans l’ordre que tu veux, tant qu’il te reste de la Ferveur.', front0, { marge: 1, rond: 8 }),
    { t: 'En face du Kappa, le Draugr a 900 points de vie. À gauche, il n’y a personne. Glisse le Kappa dans la colonne de gauche.', jeton: 'kappa', case: '0front0', voir: [[1, 'draugr']], ok: a => a.t === 'b' && a.de[0] === F && a.de[1] === 1 && a.vers[0] === F && a.vers[1] === 0 },
    lit('Un déplacement coûte de la Ferveur, et chaque personnage bouge une fois par tour. Il peut encore attaquer.', ['[data-fv]'], { rond: 40 }),
    { t: 'Personne en face : touche le Kappa.', t2: 'Ses dégâts vont droit sur Flavia.', ...attaque('kappa', 0, 0, 'Prise de sumo') },
    { t: 'Pose Huatyacuri au centre pour barrer la route au Draugr.', ...pose('huatyacuri', F, 1), voir: [[1, 'draugr']] },
    { t: 'La fin : ta Ferveur va en réserve, tu gardes sept cartes en main au plus, et c’est au tour de Flavia. Termine.', ...FIN },
    lit('Et tout recommence : Ferveur, pioche, actions. Dans l’Arène, tu as 60 secondes pour jouer ton tour.', ['[data-fv]', '[data-dk="0"]'], { rond: 12 }),
    { t: 'Huatyacuri a tenu bon. La colonne du Kappa est toujours libre : finis ce combat.', t2: 'Attaque Flavia.', ...attaque('kappa', 0, 0, 'Prise de sumo') } ] },
  { id: 'soutiens', nom: 'Les soutiens', mot: 'Se placer derrière un guerrier', ic: 'deck', table: () => table({ tour: 4, moi: [[F, 1, 'la-louve', { pv: 100 }]], main: ['huginn'], lui: [[F, 1, 'draugr', { pv: 400 }]], lp: [2000, 100] }), coup: { 5: [x1(1)] }, pas: [
    lit('Derrière chaque guerrier, il y a une place de soutien.', ['[data-c="0back1"]'], { marge: 1, rond: 8 }),
    lit('Sans guerrier devant, la place reste fermée : on ne pose jamais un soutien dans une colonne vide.', ['[data-c="0back0"]', '[data-c="0back2"]'], { marge: 1, rond: 8 }),
    { t: 'Glisse Huginn derrière La Louve.', ...pose('huginn', B, 1), voir: [[0, 'la-louve']] },
    lit('Un soutien n’attaque pas. Il donne son bonus au guerrier devant lui : Huginn ajoute 100 dégâts. La flèche d’or te le montre.', [{ jeton: 'la-louve' }]),
    { t: 'Touche La Louve.', t2: '300 dégâts au lieu de 200, grâce à Huginn.', ...attaque('la-louve', 1, 0, 'Crocs de la mère') },
    { t: 'Le Draugr tient encore debout, et La Louve est blessée. Termine ton tour et regarde.', ...FIN },
    lit('La Louve est tombée. Quand un guerrier tombe, son soutien doit avancer et prendre sa place : ce n’est pas un choix.', [{ jeton: 'huginn' }]),
    { t: 'Huginn est au front, à lui de finir ce combat. Touche-le.', t2: 'Le Draugr n’a plus que 100 points de vie : le surplus ira sur Flavia.', ...attaque('huginn', 1, 0, 'Coup de bec') } ] },
  { id: 'sacrifices', nom: 'Les sacrifices', mot: 'Faire venir les plus forts', ic: 'autel', table: () => table({ tour: 5, res: 2, moi: [[F, 0, 'kitsune'], [F, 1, 'la-louve'], [B, 1, 'huginn']], main: ['romulus', 'inti'], lui: [[F, 1, 'draugr'], [F, 2, 'kappa']], lp: [2000, 200] }), pas: [
    lit('Romulus a 4 étoiles. À partir de là, la Ferveur ne suffit plus : un de tes personnages doit partir à la défausse.', [{ main: 'romulus' }]),
    { t: 'Glisse Romulus à droite, face au Kappa.', t2: 'Touche Kitsune : il laisse sa place à Romulus.', choix: ['kitsune'], ...pose('romulus', F, 2, 1), voir: [[1, 'kappa']] },
    lit('Kitsune est dans ta défausse. Certains personnages ont un effet quand ils y partent : on l’appelle Outre-tombe.', ['[data-df="0"]'], { rond: 8 }),
    lit('À partir de 7 étoiles, il faut deux sacrifices. Inti en a 7. À partir de 10, il en faut trois. Compte les étoiles dorées : les rouges montrent seulement jusqu’où la carte peut grandir.', [{ main: 'inti' }]),
    { t: 'Glisse Inti sur La Louve : elle est sacrifiée, et il prend sa place.', t2: 'Choisis le second : Huginn.', choix: ['huginn'], ...pose('inti', F, 1, 2) },
    { t: 'Un bon deck a donc beaucoup de petits personnages : ils tiennent la table, puis nourrissent les grands. Termine ton tour.', ...FIN },
    { t: 'Inti est prêt. Touche-le.', t2: 'Zénith : 1 100 dégâts dans son royaume. Le Draugr n’y résistera pas, Flavia non plus.', ...attaque('inti', 1, 1, 'Zénith') } ] },
  { id: 'royaumes', nom: 'Royaumes et Territoires', mot: 'Changer le lieu du combat', ic: 'montagne', table: () => table({ tour: 4, terr: 'a', moi: [[F, 1, 'hikoboshi']], main: ['yoru-no-osukuni'], lui: [[F, 1, 'puma', { pv: 500 }]], lp: [2000, 200] }), pas: [
    lit('Un combat a toujours lieu dans un royaume. Ici, c’est le Royaume abyssal.', ['.terr'], { rond: 8 }),
    lit('Les personnages du royaume en cours infligent 100 dégâts de plus. Hikoboshi vient du Royaume céleste : ici, il ne gagne rien.', [{ jeton: 'hikoboshi' }]),
    { t: 'Yoru no Osukuni est un Territoire céleste. Glisse-le sur la table.', main: 'yoru-no-osukuni', case: '0front2', ok: a => a.t === 't' },
    lit('Nous voilà au Royaume céleste, et poser un Territoire t’a fait piocher une carte.', ['.terr', '[data-dk="0"]'], { rond: 8 }),
    lit('Un Territoire a aussi son propre effet, pour les deux joueurs, jusqu’à ce que quelqu’un en pose un autre. Touche-le quand tu veux pour le lire.', ['.terr'], { rond: 8 }),
    { t: 'Hikoboshi est chez lui maintenant. Touche-le et finis ce combat.', t2: '700 dégâts au lieu de 600 : juste ce qu’il faut.', ...attaque('hikoboshi', 1, 1, 'Charge du bœuf') } ] },
  { id: 'objets', nom: 'Les Artefacts', mot: 'Armer un personnage, et trouver le bon', ic: 'amphore', table: () => table({ tour: 6, terr: 't', moi: [[F, 0, 'bodvar-bjarki'], [F, 1, 'hervor']], main: ['tyrfing'], lui: [[F, 1, 'draugr'], [F, 2, 'kitsune']], lp: [2000, 100] }), pas: [
    lit('Même leçon, seconde table. Tu sais changer de royaume, il te reste à armer tes personnages.', ['[data-lp="1"]']),
    lit('Cette carte n’est pas un personnage. C’est un Artefact : une arme, un bijou ou un livre sorti des mythes.', [{ main: 'tyrfing' }]),
    lit('Chaque Artefact a un propriétaire, écrit au bas de sa carte. N’importe qui peut le porter, mais dans les mains de son propriétaire, il fait plus.', [{ main: 'tyrfing' }]),
    { t: 'Tyrfing est l’épée d’Hervor. Glisse-la sur elle.', main: 'tyrfing', sur: 'hervor', ok: (a, S) => a.t === 'a' && a.ci === S.j[0].front[1]?.u },
    lit('300 dégâts de plus, et 100 encore parce que l’épée est à elle. La petite lame sur le bord de sa carte montre qu’elle est armée. Si elle quitte la table, l’Artefact part avec elle.', [{ jeton: 'hervor' }]),
    lit('Équiper un Artefact te fait aussi piocher une carte, comme poser un Territoire.', ['[data-dk="0"]'], { rond: 8 }),
    { t: 'Le Draugr a 900 PV. Touche Hervor et finis ce combat.', t2: 'Le Feu du tertre passe de 600 à 1 000 dégâts.', ...attaque('hervor', 1, 1, 'Feu du tertre') } ] },
  { id: 'gardien', nom: 'Gardien et attaques ultimes', mot: 'Tes coups les plus forts, et les liens cachés', ic: 'couronne', table: () => table({ tour: 6, terr: 'a', moi: [[F, 0, 'sinouhe'], [F, 2, 'sekhmet']], main: ['momie'], lui: [[F, 0, 'huginn'], [F, 1, 'kitsune'], [F, 2, 'harpie']], lp: [2000, 700], gard: 'hercule' }), pas: [
    lit('Dans les mythes, certains personnages se connaissent. Réunis, ils révèlent une Constellation : un bonus gratuit. À toi de les découvrir, il y en a ' + LIENS.filter(l => l.fam !== 'Rivalité').length + '.', []),
    lit('Sekhmet est Légendaire. Elle possède une attaque ultime, le coup le plus fort du jeu. Elle coûte 6 Ferveur et remplace son attaque.', [{ jeton: 'sekhmet' }]),
    { t: 'Tu as 7 Ferveur. Touche Sekhmet.', t2: 'Lance Le Carnage.', t3: 'Choisis une cible. Si elle tombe, Sekhmet recommence.', jeton: 'sekhmet', att: 'Le Carnage', vise: 1, ok: a => a.t === 'u' && a.c === 2 },
    lit('Une attaque ultime ne sert qu’une fois par combat. Le pouvoir de ton Gardien aussi. Le voici : tu le choisis avec ton deck, et il veille hors de la table.', ['[data-gd="0"]'], { rond: 40 }),
    { t: 'Il brille : son pouvoir est prêt. Touche Hercule.', t2: 'Lance son pouvoir.', t3: 'Donne sa force à Sinouhé.', s: '[data-gd="0"]', rond: 40, dans: '.feu [data-v="g"]', choix: ['sinouhe'], ok: a => a.t === 'g' },
    { t: 'Sinouhé inflige 500 dégâts de plus ce tour-ci, et plus personne ne protège Flavia. Termine ta dernière leçon.', t2: '700 dégâts, pour 1 Ferveur.', ...attaque('sinouhe', 0, 0, 'Duel du champion') } ] },
];
// Six leçons pour le joueur : la Ferveur se poursuit par le déroulé du tour, les Territoires par les Artefacts. Un sceau par leçon.
const SUITE = { ferveur: 'tour', royaumes: 'objets' }, NOMS = { ferveur: ['La Ferveur et le tour', 'Ce qui paie tout, le début, la fin'], royaumes: ['Royaumes et Artefacts', 'Changer de lieu, armer un personnage'] };
for (const l of COMBATS) { if (SUITE[l.id]) l.suite = SUITE[l.id]; if (NOMS[l.id]) [l.nom, l.mot] = NOMS[l.id]; }
export const LECONS = COMBATS.filter(l => !Object.values(SUITE).includes(l.id));
export const lecon = id => COMBATS.find(l => l.id === id), restantes = f => LECONS.filter(l => !f[l.id]);

// Ce que le combat demande au guide : le coup de Flavia, si un geste est le bon, et quand c'est à nous.
export function maitre({ L, passer, reussir }) {
  let i = 0, on = false, S = null, R = null, g = null, essai = false, clos = false; const PAS = L.pas, jeton = (n, k = 0) => [...R.querySelectorAll('.jet')].find(e => e.dataset.n === n && e._k === k);
  const enMain = n => { const c = S.j[0].main.find(z => z.n === n); return c && R.querySelector(`.hc[data-m="${c.u}"]`); };
  // une zone : un sélecteur, { jeton, k, part }, { main, q } ou { el, part }
  const zone = (z, s) => { if (typeof z === 'string') return { el: R.querySelector(z), rond: s.rond ?? 22, marge: s.marge }; if (z.jeton) { const e = jeton(z.jeton, z.k); return e && { el: e, rond: 9, marge: 3 }; } if (z.main) { const e = enMain(z.main), q = e && z.q ? e.querySelector(z.q) : e; return q && { el: q, rond: s.rond ?? 12, marge: s.marge }; } return { el: R.querySelector(z.el), rond: s.rond, marge: s.marge }; };
  const finir = () => { if (clos) return; clos = true; g?.arreter(); setTimeout(reussir, 350); };
  const lire = () => {
    const s = PAS[i]; if (!s || !R || clos || R.querySelector('.rev,.const,.ult,.ban')) return null; const feuille = R.querySelector('.zoom,.feu,.parmi'), v = (zones, texte, x) => ({ zones: zones.filter(z => z && (z.el || z.getBoundingClientRect)), texte, ...x });
    if (feuille) { const b = s.att ? [...R.querySelectorAll('.att:not(:disabled)')].find(z => z.textContent.includes(s.att)) : s.dans && R.querySelector(s.dans); return b ? v([{ el: b, rond: 24 }], s.t2) : null; }
    if ((s.choix || s.vise) && R.querySelector('.consigne.la') && R.querySelector('.jet.lit,.jet.vise')) return v(s.vise ? [...R.querySelectorAll('.jet.vise,.jet.lit')] : s.choix.map(n => jeton(n)), s.t3 || s.t2); if (!on || S.actif !== 0 || s.passe) return null;
    if (s.z) return v(s.z.map(z => zone(z, s)), s.t, { bouton: 'Suite', bloque: true });
    if (s.main || (s.jeton && s.case)) { const a = s.main ? enMain(s.main) : jeton(s.jeton), b = s.sur ? jeton(s.sur) : R.querySelector(`[data-c="${s.case}"]`), z = { el: b, marge: 3 }; return R.querySelector('.tire') ? v([z], '') : v([a, z], s.t, { geste: [a, z], garder: (s.voir || []).map(([k, n]) => jeton(n, k)).filter(Boolean) }); }
    if (s.jeton) return v([jeton(s.jeton)], s.t); return v([{ el: R.querySelector(s.s), rond: s.rond ?? 22 }, ...(s.avec || []).map(q => R.querySelector(q))], s.t);
  };
  const avancer = () => { while (PAS[i]?.passe?.(S)) i++; if (i >= PAS.length) finir(); };
  return {
    brancher(r, H, haut, bas) { R = r; g?.arreter(); if (!clos) g = guider({ hote: r, H, haut, bas, lire, suite: () => { i++; if (i >= PAS.length) finir(); else g.voir(); }, passer }); }, etat(o, s) { on = o; S = s; if (on && !essai) avancer(); }, coup(s) { for (const f of L.coup?.[s.j[1].tours] || []) { const a = f(s); if (a) return a; } return { t: 'f' }; },
    ok(a) { const s = PAS[i]; if (clos) return false; if (!s?.ok || s.ok(a, S)) { essai = !!s?.ok; on = false; g.voir(); return true; } g.secouer(); return false; }, fait(f) { if (essai && f) i++; essai = false; }, etape: () => i, finir, dire: () => PAS[i],
  };
}

// ------------------------------------------------------------ la visite du temple, puis un mot à la première ouverture de chaque page
export const VISITE = [
  { s: ['[data-temple]'], t: 'Bienvenue chez toi. Voici ton Panthéon : pour l’instant, un cercle de pierres. Il a dix états, et tu découvriras chacun en le bâtissant.', rond: 30, marge: 0 },
  { s: ['.nav [data-go="sceaux"]'], t: 'Ici, tu ouvres des sceaux. Un nouveau t’est offert toutes les six heures, et chaque royaume a le sien.' },
  { s: ['.lang'], t: 'Ta collection est dans cet onglet. Ouvre-le pour retrouver toutes tes cartes et changer tes decks, puis referme-le.', rond: 22 },
  { s: ['.nav [data-go="jouer"]'], t: 'Jouer t’ouvre l’Aventure, les Combats et l’Atelier.' },
  { s: ['.nav [data-go="pantheon"]'], t: 'Ton Panthéon s’améliore avec des oboles. Chaque état te donne des PV et ouvre quelque chose.' },
  { s: ['.pg [data-go="missions"]'], t: 'Chaque jour, des missions et un cadeau t’attendent ici.', rond: 22 },
];
export const PARTIR = { s: ['.pg [data-go="jouer"].f'], t: 'Ton deck est prêt, et toi aussi. Va livrer ton premier vrai combat.', toucher: 1, rond: 22, pose: 'content' }, PROFIL = { s: ['[data-go="profil"]'], t: 'Et si tu as un doute, toutes les leçons restent dans ton profil, sous Réglages.', rond: 26, b: 'Compris' };
export const CONSEILS = {
  codex: { s: ['.tete [data-go="decks"]'], t: 'Tes cartes se rangent ici par numéro. Une place vide est une carte à trouver : touche-la pour voir ses chances. Tes decks sont juste à côté.' },
  jouer0: { s: ['[data-b="histoire"]'], t: 'Quatre soleils viennent de s’éteindre. L’Histoire commence ici : elle ouvre les autres modes et te donne des cartes.', rond: 24 },
  jouer1: { s: ['[data-b="entrainement"]'], t: 'L’Entraînement rapporte des ressources et compte pour ton grade en solo. La Trinité et l’Arène s’ouvrent en avançant dans l’Histoire.', rond: 24 },
  arene: { s: ['[data-ok]'], t: 'Une victoire rapporte plus de points contre un Panthéon avancé. Une défaite en retire toujours. Tous les 100 points, tu changes de sous-rang.', rond: 30 },
  pantheon: { s: ['[data-t]'], t: 'Améliore ton Panthéon avec des oboles. Chacun de ses dix états te donne des PV et ouvre quelque chose.', rond: 30 },
trinite: { s: ['[data-co]'], t: 'Trois champions, dans une limite d’étoiles. Celui du haut commence devant. Un trio bien assorti gagne un accord.', rond: 14 },
};
// composer le premier deck
export const COMPOSER = [
  { s: ['[data-grille]'], t: 'Ton deck, c’est ici : 30 cartes, dont au moins 18 personnages et 3 Territoires au plus.', rond: 14, marge: 2 },
  { s: ['[data-gd]'], t: 'Choisis d’abord ton Gardien, parmi tes personnages. Son pouvoir donne le ton du deck.', rond: 14 },
  { s: ['[data-mes]'], t: 'Tes cartes sont en bas. Touche une carte pour l’ajouter, touche-la en haut pour la retirer. Deux exemplaires au plus.', rond: 14, marge: 0 },
  { s: ['[data-plus]'], t: 'Tu hésites ? Dans les options, je peux compléter le deck pour toi. Tu changeras ce que tu veux ensuite.', rond: 24, b: 'Compris' },
];

// ------------------------------------------------------------ les leçons à lire
// zones en pour cent de la carte : gauche, haut, largeur, hauteur
export const CARTE = [
  [[2.5, 1.8, 13, 9.2], 'Son prix', 'La Ferveur qu’il te faut pour poser la carte.'],
  [[3.8, 53, 23, 3.4], 'Ses étoiles', 'Compte les dorées. À partir de 4, tu sacrifies un personnage pour la poser. À partir de 7, deux. À partir de 10, trois.'],
  [[3.8, 47.2, 6.5, 6], 'Son rôle', 'Le glaive pour l’Assaut, l’étendard pour le Soutien, le bouclier pour le Gardien. C’est là qu’il est le meilleur.'],
  [[71, 53, 25.5, 3.4], 'Son type et sa rareté', 'Monstre, Héros ou Divinité. De Commun à Légendaire, puis Prime : plus une carte est rare, plus elle a de pouvoirs.'],
  [[3.5, 57.3, 93, 8.2], 'Ses attaques', 'Le rond bleu est le prix de l’attaque, le nombre à droite ses dégâts.'],
  [[3.5, 65.7, 93, 9], 'Ses capacités', 'Elles agissent toutes seules, au moment décrit.'],
  [[70, 2, 27.5, 8], 'Ses points de vie', 'À zéro, le personnage part à la défausse.'],
  [[3.5, 91.4, 84, 4.2], 'En soutien', 'Ce qu’il apporte au guerrier placé devant lui.'],
  [[0, 0, 100, 100], 'Son cadre', 'Marbre blanc pour le Royaume céleste, vert pour le Royaume terrestre, noir pour le Royaume abyssal. Le métal clair désigne les Artefacts, le métal sombre les Rituels.'],
];
export const MOTS = [
  [['carte', 'bodvar-bjarki'], 'Fureur', 'La carte se réveille quand elle est à la moitié de ses points de vie, ou moins.'],
  [['carte', 'camille'], 'Légion', 'Le bonus joue tant que tes trois cases de front sont occupées.'],
  [['carte', 'puma'], 'Plein soleil', 'Le bonus joue tant que tu as au moins 6 Ferveur en réserve.'],
  [['deplace', 'kitsune'], 'Mirage', 'L’effet se déclenche quand la carte se déplace, une fois par tour.'],
  [['carte', 'sinouhe'], 'Outre-tombe', 'L’effet se déclenche quand la carte part à la défausse, même sacrifiée.'],
  [['carte', 'kitsune'], 'Constellation', 'Certains personnages réunis sur la table révèlent un lien et son bonus. Kitsune et Huatyacuri en partagent un.'],
  [['carte', 'enee'], 'Rivalité', 'Deux ennemis des mythes placés face à face s’infligent plus de dégâts. Énée et Camille se sont fait la guerre.'],
  [['trois', 'tyrfing', 'mjollnir', 'gram'], 'Propriétaire', 'Chaque Artefact appartient à un personnage du jeu. Porté par lui, il gagne le bonus écrit au bas de sa carte.'],
  [['carte', 'jormungandr'], '« Inflige » et « perd »', '« Inflige » parle d’une attaque : les protections la réduisent. « Perd des PV » parle d’un effet : rien ne l’arrête.'],
];
export const PROGRES = [
  [['eveil', 'mercure'], 'L’éveil', 'Avec des doublons et de l’ambroisie, un personnage monte d’une rareté et devient plus fort.'],
  [['eveil', 'mjollnir'], 'L’enchantement', 'Un Artefact demande des doublons et de la poussière d’or, gagnée à l’Atelier. Choisis entre deux pouvoirs.'],
  [['eveil', 'thrudheim'], 'Les Territoires', 'Des doublons et un Panthéon assez avancé suffisent à les améliorer.'],
  [['eveil', 'thor'], 'Les étoiles d’un Prime', 'Au dernier éveil, toutes les étoiles rouges deviennent dorées. La carte est bien plus forte, et demande plus de sacrifices.'],
  [['temple'], 'Ton Panthéon', 'Dix états, du cercle de pierres à l’Omnithéon. Il te donne des points de vie, ouvre les éveils et ajoute des sceaux en réserve.'],
  [['grades'], 'Les grades', 'Six grades, de Bois à Céleste, et cinq sous-rangs dans chacun. Tu as un grade dans l’Arène, et un autre en solo.'],
  [['autel', 'harpie'], 'L’Autel', 'Sacrifie tes doublons en trop contre quelques oboles. Réfléchis bien : un doublon sert aussi à éveiller sa carte.'],
];
// ce qu'on relit depuis les Réglages, après les huit leçons
export const RELIRE = [['carte', 'Lire une carte', 'Prix, étoiles, attaques, soutien', 'cartes'], ['mots', 'Les mots des cartes', 'Fureur, Légion, Constellations, rivalités', 'griffe'], ['progres', 'Faire grandir tes cartes', 'Doublons, éveil, Panthéon et grades', 'trophee'], ['visite', 'Visite du temple', 'À quoi sert chaque page', 'pantheon']];
