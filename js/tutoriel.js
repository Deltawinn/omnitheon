// Le tutoriel : dix leçons courtes, jouées sur une vraie table, puis ce qu'on retrouve dans les Réglages.
import { D } from './outils.js'; import { nouvelle, dresser } from './moteur.js'; import { guider } from './guide.js';

// ------------------------------------------------------------ dresser la table d'une leçon
export const FLAVIA = { nom: 'Flavia', av: 'camille' };
// tour : le nombre de tours déjà pris par le joueur ; moi et lui : [ligne, colonne, carte, réglages] ; deck : les prochaines cartes piochées, dans l'ordre
function table({ tour = 4, ferv = tour, res = 0, terr = 'c', moi = [], lui = [], main = [], deck = ['camille', 'augure', 'pegase', 'enee', 'triomphe', 'harpie', 'momie', 'orihime'], lp = [2000, 1000], gard = 'momie' }) {
  const S = nouvelle({ graine: 7, premier: 1, terr, joueurs: [{ g: gard, deck: Array(8).fill(['ankh', 0]), lp: 2000 }, { g: 'la-louve', deck: Array(20).fill(['ankh', 0]), lp: 1000, auto: 1 }] }); let u = 500; const c = n => ({ u: ++u, n, e: 0 });
  S.tour = 2 * tour; S.actif = 0; S.j[0].tours = tour; S.j[1].tours = tour; S.j[0].avant = S.j[1].avant = 0; S.j[0].ferv = ferv; S.j[0].res = res; S.j[1].res = 6; lp.forEach((n, k) => { S.j[k].lp = n; S.j[k].lpmax = Math.max(n, [2000, 1000][k]); });
  S.j[0].main = main.map(c); S.j[0].deck = [...deck].reverse().map(c); S.j[1].main = ['pegase', 'ankh', 'harpie', 'draugr'].map(c); S.j[1].deck = Array.from({ length: 24 }, () => c('augure')); for (const [k, L] of [[0, moi], [1, lui]]) for (const [l, x, n, o] of L) dresser(S, k, l, x, c(n), o); return S;
}
const nomMain = (S, u) => S.j[0].main.find(c => c.u === u)?.n, F = 'front', B = 'back';
const FIN = { s: '.bt.fin', ok: a => a.t === 'f' }, lit = (t, z, x) => ({ t, z, ...x });           // lit : une explication à lire, avec le bouton Suite
const attaque = (n, c, i, nom, cc = c) => ({ jeton: n, att: nom, ok: a => a.t === 'x' && a.c === c && a.i === i && a.cc === cc });
const pose = (n, l, c, sac) => ({ main: n, case: `0${l}${c}`, ok: (a, S) => a.t === 'p' && nomMain(S, a.u) === n && a.l === l && a.c === c && (!sac || a.sac.length === sac) });
const x1 = c => S => S.j[1].front[c]?.pret && !S.j[1].front[c].fait ? { t: 'x', c, i: 0, cc: c, l: F } : null, p1 = (n, l, c) => S => { const x = S.j[1].main.find(z => z.n === n); return x ? { t: 'p', u: x.u, l, c, sac: [] } : null; };
const front0 = ['[data-c="0front0"]', '[data-c="0front1"]', '[data-c="0front2"]'];

// ------------------------------------------------------------ les dix leçons
// t : la phrase de Mercure ; t2 : ce qu'il dit une fois la carte ouverte ; coup : ce que joue Flavia, tour après tour
export const LECONS = [
  { id: 'table', nom: 'La table', mot: 'Le but, poser, attaquer', ic: 'combat', don: 'la-louve', table: () => table({ tour: 2, main: ['la-louve'], lui: [[F, 1, 'lemure', { pv: 100 }]], lp: [2000, 300] }), coup: { 3: [x1(1)] }, pas: [
    lit('Voici Flavia, ton adversaire. Fais tomber ses points de vie à zéro et tu gagnes. Elle essaie de faire pareil avec les tiens.', ['[data-lp="1"]', '[data-lp="0"]']),
    lit('La table a trois colonnes. Tes guerriers se placent ici, au front, et chacun se bat contre la colonne d’en face.', front0, { marge: 1, rond: 8 }),
    { t: 'Glisse La Louve au centre, face au Lémure.', ...pose('la-louve', F, 1), voir: [[1, 'lemure']] },
    { t: 'Un personnage attend un tour avant d’attaquer. Termine le tien.', ...FIN },
    lit('Le Lémure a frappé, et La Louve a perdu 100 points de vie. À zéro, une carte part à la défausse.', [{ jeton: 'la-louve' }]),
    { t: 'La Louve est entourée d’or : elle peut attaquer. Touche-la.', t2: 'Choisis son attaque. Le rond bleu est son prix, le nombre rouge ses dégâts.', ...attaque('la-louve', 1, 0, 'Crocs de la mère') },
    lit('Il restait 100 points de vie au Lémure, et tu as infligé 200 dégâts. Le surplus a touché Flavia.', ['[data-lp="1"]']),
    { t: 'Un guerrier attaque une fois par tour. Termine le tien.', ...FIN },
    { t: 'Plus personne au centre : ton attaque ira droit sur Flavia. Touche La Louve et finis ce combat.', t2: 'Attaque Flavia.', ...attaque('la-louve', 1, 0, 'Crocs de la mère') } ] },
  { id: 'carte', nom: 'Lire une carte', mot: 'Prix, étoiles, attaques, soutien', ic: 'cartes', don: 'imhotep', lire: 1 },
  { id: 'ferveur', nom: 'La Ferveur', mot: 'Ce qui paie tout, et la réserve', ic: 'eveil', don: 'puma', table: () => table({ tour: 3, main: ['puma', 'yacana'], lui: [[F, 1, 'kitsune']] }), pas: [
    lit('Ce rond bleu, c’est ta Ferveur. Elle paie tout : les cartes, les attaques et les déplacements.', ['[data-fv]'], { rond: 40 }),
    lit('Le prix d’une carte est écrit en haut à gauche. Le Puma coûte 2, Yacana coûte 3.', [{ main: 'puma', q: '.fv' }, { main: 'yacana', q: '.fv' }], { rond: 30, marge: 3 }),
    { t: 'Tu as 3 Ferveur. Pose le Puma au centre.', ...pose('puma', F, 1), voir: [[1, 'kitsune']] },
    { t: 'Il t’en reste 1. Rien n’est perdu : elle part en réserve, jusqu’à 12. Termine ton tour.', ...FIN, avec: ['[data-res]'] },
    lit('Nouveau tour, nouvelle Ferveur : une de plus à chaque fois, jusqu’à 7. Avec ta réserve, tu en as 5.', ['[data-fv]', '[data-res]'], { rond: 40 }),
    { t: 'Les attaques ont un prix, elles aussi. Touche le Puma.', t2: 'Celle-ci coûte 1.', ...attaque('puma', 1, 0, 'Pas silencieux') },
    { t: 'Il te reste 4 Ferveur : assez pour Yacana. Pose-la à droite.', ...pose('yacana', F, 2) },
    lit('Garder un peu de Ferveur ce tour-ci permet souvent de jouer plus gros au suivant.', ['[data-fv]', '[data-res]'], { rond: 40 }) ] },
  { id: 'tour', nom: 'Le déroulé d’un tour', mot: 'Le début, les actions, la fin', ic: 'fintour', don: 'kappa', table: () => table({ tour: 4, moi: [[F, 1, 'kappa']], main: ['huatyacuri'], lui: [[F, 1, 'draugr'], [F, 2, 'huginn']] }), coup: { 5: [x1(1)] }, pas: [
    lit('Au début de ton tour, tout se fait tout seul : tu reçois ta Ferveur et tu pioches une carte.', ['[data-fv]', '[data-dk="0"]'], { rond: 12 }),
    lit('Ensuite, c’est à toi : poser, équiper, attaquer, déplacer. Dans l’ordre que tu veux, tant qu’il te reste de la Ferveur.', front0, { marge: 1, rond: 8 }),
    { t: 'En face du Kappa, le Draugr a 900 PV. À gauche, il n’y a personne. Glisse le Kappa dans la colonne de gauche.', jeton: 'kappa', case: '0front0', voir: [[1, 'draugr']], ok: a => a.t === 'b' && a.de[0] === F && a.de[1] === 1 && a.vers[0] === F && a.vers[1] === 0 },
    lit('Un déplacement coûte de la Ferveur, et chaque personnage bouge une fois par tour. Il peut encore attaquer.', ['[data-fv]'], { rond: 40 }),
    { t: 'Personne en face : touche le Kappa.', t2: 'Ses dégâts vont droit sur Flavia.', ...attaque('kappa', 0, 0, 'Prise de sumo') },
    { t: 'Pose Huatyacuri au centre pour barrer la route au Draugr.', ...pose('huatyacuri', F, 1), voir: [[1, 'draugr']] },
    { t: 'La fin : ta Ferveur va en réserve, et c’est au tour de Flavia. Termine.', ...FIN },
    lit('Et tout recommence : Ferveur, pioche, actions. Dans l’Arène, tu as 60 secondes pour jouer ton tour.', ['[data-fv]', '[data-dk="0"]'], { rond: 12 }) ] },
  { id: 'soutiens', nom: 'Les soutiens', mot: 'Se placer derrière un guerrier', ic: 'deck', don: 'huginn', table: () => table({ tour: 4, moi: [[F, 1, 'la-louve', { pv: 100 }]], main: ['huginn'], lui: [[F, 1, 'draugr', { pv: 600 }]] }), coup: { 5: [x1(1)] }, pas: [
    lit('Derrière chaque guerrier, il y a une place de soutien.', [{ el: '[data-c="0back1"]', part: 'bas' }], { marge: 1, rond: 8 }),
    { t: 'Glisse Huginn derrière La Louve.', ...pose('huginn', B, 1), voir: [[0, 'la-louve']] },
    lit('Un soutien n’attaque pas. Il donne son bonus au guerrier devant lui : Huginn ajoute 100 dégâts. C’est écrit en bas de chaque carte.', [{ jeton: 'huginn', part: 'bas' }]),
    { t: 'Touche La Louve.', t2: '300 dégâts au lieu de 200, grâce à Huginn.', ...attaque('la-louve', 1, 0, 'Crocs de la mère') },
    { t: 'Le Draugr tient encore debout, et La Louve est blessée. Termine ton tour et regarde.', ...FIN },
    { dans: '.feu [data-i="0"]', t2: 'La Louve est tombée, et le surplus a touché Huginn, puis toi s’il en reste. Son soutien peut prendre sa place : fais-le avancer.', passe: S => S.j[0].front[1]?.n === 'huginn' },
    lit('Huginn tient la colonne à son tour. Tu peux aussi échanger deux personnages en les glissant l’un sur l’autre.', [{ jeton: 'huginn' }]) ] },
  { id: 'sacrifices', nom: 'Les sacrifices', mot: 'Faire venir les plus forts', ic: 'autel', don: 'romulus', table: () => table({ tour: 5, res: 2, moi: [[F, 0, 'kitsune'], [F, 1, 'la-louve'], [B, 1, 'huginn']], main: ['romulus', 'inti'], lui: [[F, 1, 'draugr'], [F, 2, 'kappa']] }), pas: [
    lit('Romulus a 4 étoiles. À partir de là, la Ferveur ne suffit plus : un de tes personnages doit partir à la défausse.', [{ main: 'romulus' }]),
    { t: 'Glisse Romulus à droite, face au Kappa.', t2: 'Touche Kitsune : il laisse sa place à Romulus.', choix: ['kitsune'], ...pose('romulus', F, 2, 1), voir: [[1, 'kappa']] },
    lit('Kitsune est dans ta défausse. Certains personnages ont un effet quand ils y partent : on l’appelle Outre-tombe.', ['[data-df="0"]'], { rond: 8 }),
    lit('À partir de 7 étoiles, il faut deux sacrifices. Inti en a 7.', [{ main: 'inti' }]),
    { t: 'Glisse Inti sur La Louve : elle est sacrifiée, et il prend sa place.', t2: 'Choisis le second : Huginn.', choix: ['huginn'], ...pose('inti', F, 1, 2) },
    lit('Un bon deck a donc beaucoup de petits personnages : ils tiennent la table, puis nourrissent les grands.', [{ jeton: 'inti' }]) ] },
  { id: 'royaumes', nom: 'Royaumes et Territoires', mot: 'Changer le lieu du combat', ic: 'montagne', don: 'hikoboshi', table: () => table({ tour: 4, terr: 'a', moi: [[F, 1, 'hikoboshi']], main: ['yoru-no-osukuni'], lui: [[F, 1, 'puma']] }), pas: [
    lit('Un combat a toujours lieu dans un royaume. Ici, c’est le Royaume abyssal.', ['.terr'], { rond: 8 }),
    lit('Les personnages du royaume en cours infligent 100 dégâts de plus. Hikoboshi a un cadre de marbre blanc : il vient du Royaume céleste, et ici, il ne gagne rien.', [{ jeton: 'hikoboshi' }]),
    { t: 'Yoru no Osukuni est un Territoire céleste. Glisse-le sur la table.', main: 'yoru-no-osukuni', case: '0front1', ok: a => a.t === 't' },
    lit('Nous voilà au Royaume céleste, et poser un Territoire t’a fait piocher une carte.', ['.terr', '[data-dk="0"]'], { rond: 8 }),
    { t: 'Hikoboshi est chez lui maintenant. Touche-le.', t2: '700 dégâts au lieu de 600 : juste ce qu’il faut.', ...attaque('hikoboshi', 1, 1, 'Charge du bœuf') },
    lit('Un Territoire a aussi son propre effet, pour les deux joueurs. Il reste là jusqu’à ce que quelqu’un en pose un autre. Touche-le pour le lire.', ['.terr'], { rond: 8 }) ] },
  { id: 'objets', nom: 'Artefacts et Rituels', mot: 'Équiper et lancer', ic: 'enchant', don: 'bodvar-bjarki', table: () => table({ tour: 7, ferv: 7, moi: [[F, 1, 'bodvar-bjarki']], main: ['magatama', 'colere-du-vesuve'], lui: [[F, 0, 'kitsune'], [F, 1, 'puma'], [F, 2, 'sinouhe']] }), pas: [
    lit('Ces deux cartes ne sont pas des personnages. À gauche un Artefact, à droite un Rituel.', [{ main: 'magatama' }, { main: 'colere-du-vesuve' }]),
    { t: 'Un Artefact se porte. Glisse le Magatama sur Bödvar Bjarki.', main: 'magatama', sur: 'bodvar-bjarki', ok: a => a.t === 'a' },
    lit('Il gagne 200 PV et 200 dégâts. La petite lame sur le bord de sa carte montre qu’il porte un Artefact. S’il quitte la table, l’Artefact part avec lui.', [{ jeton: 'bodvar-bjarki' }]),
    { t: 'Un Rituel agit tout de suite. Glisse la Colère du Vésuve sur la table.', main: 'colere-du-vesuve', case: '0front1', ok: a => a.t === 'r' },
    lit('Chaque personnage adverse a perdu 400 PV, et le Rituel est parti à la défausse.', ['[data-df="0"]'], { rond: 8 }),
    { t: 'Le Puma n’a plus que 300 PV. Touche Bödvar Bjarki.', t2: '400 dégâts, avec le Magatama.', ...attaque('bodvar-bjarki', 1, 0, 'Revers de patte') },
    lit('Perdre des PV à cause d’un effet n’est pas subir une attaque : les protections n’y peuvent rien.', ['[data-lp="1"]']) ] },
  { id: 'gardien', nom: 'Gardien et Ultimes', mot: 'Les pouvoirs qu’on lance une fois', ic: 'couronne', don: 'sinouhe', table: () => table({ tour: 7, ferv: 7, terr: 'a', moi: [[F, 0, 'sinouhe'], [F, 2, 'sekhmet']], main: ['momie'], lui: [[F, 0, 'draugr'], [F, 1, 'huginn'], [F, 2, 'kitsune'], [B, 2, 'harpie']], gard: 'hercule' }), pas: [
    lit('Voici ton Gardien. Tu le choisis avec ton deck. Il reste hors de la table, et sa première capacité agit tout le combat.', ['[data-gd="0"]'], { rond: 40 }),
    { t: 'La seconde se lance quand il brille. Touche Hercule.', t2: 'Lance son pouvoir.', t3: 'Donne sa force à Sinouhé.', s: '[data-gd="0"]', rond: 40, dans: '.feu [data-v="g"]', choix: ['sinouhe'], ok: a => a.t === 'g' },
    { t: 'Sinouhé inflige 500 dégâts de plus ce tour-ci. Touche-le.', t2: '700 dégâts, pour 1 Ferveur.', ...attaque('sinouhe', 0, 0, 'Duel du champion') },
    lit('Sekhmet est Légendaire. Elle possède un Ultime, le coup le plus fort du jeu. Il coûte 6 Ferveur et remplace son attaque.', [{ jeton: 'sekhmet' }]),
    { t: 'Il te reste 6 Ferveur. Touche Sekhmet.', t2: 'Lance Le Carnage.', t3: 'Choisis une cible. Si elle tombe, Sekhmet recommence.', jeton: 'sekhmet', att: 'Le Carnage', vise: 1, ok: a => a.t === 'u' && a.c === 2 },
    lit('Un Ultime ne sert qu’une fois par combat, comme le pouvoir de ton Gardien. Garde-les pour le bon moment.', [{ jeton: 'sekhmet' }, '[data-gd="0"]']) ] },
  { id: 'liens', nom: 'Les liens entre personnages', mot: 'Constellations et rivalités', ic: 'constellations', don: 'huatyacuri', table: () => table({ tour: 4, moi: [[F, 1, 'kitsune']], main: ['huatyacuri', 'camille'], lui: [[F, 0, 'enee'], [F, 1, 'momie']] }), pas: [
    lit('Dans les mythes, certains personnages se connaissent. Réunis, ils révèlent une Constellation : un bonus gratuit.', [{ jeton: 'kitsune' }, { main: 'huatyacuri' }]),
    { t: 'Huatyacuri comprend la langue des renards. Glisse-le derrière Kitsune.', ...pose('huatyacuri', B, 1), voir: [[0, 'kitsune']] },
    lit('La langue des renards : tant qu’ils partagent cette colonne, tu vois la main de Flavia.', ['[data-main1]'], { rond: 10 }),
    lit('D’autres sont ennemis. Énée et Camille se sont fait la guerre : face à face, chacun inflige 200 dégâts de plus à l’autre. C’est une rivalité.', [{ jeton: 'enee', k: 1 }, { main: 'camille' }]),
    { t: 'Glisse Camille face à Énée.', ...pose('camille', F, 0), voir: [[1, 'enee']] },
    lit('Il y a 38 Constellations et 6 rivalités à découvrir. Celles que tu trouves restent dans l’Observatoire de ton temple.', [{ jeton: 'camille' }, { jeton: 'enee', k: 1 }]),
    lit('Ici, tu retrouves toutes les règles à tout moment, même en plein combat. Fureur, Légion, Mirage : chaque mot des cartes y est expliqué.', ['[data-menu]'], { rond: 22 }) ] },
];
export const lecon = id => LECONS.find(l => l.id === id), restantes = f => LECONS.filter(l => !f[l.id]);

// Ce que le combat demande au guide : le coup de Flavia, si un geste est le bon, et quand c'est à nous.
export function maitre({ L, passer, reussir }) {
  let i = 0, on = false, S = null, R = null, g = null, essai = false, clos = false; const PAS = L.pas, jeton = (n, k = 0) => [...R.querySelectorAll('.jet')].find(e => e.dataset.n === n && e._k === k), demi = e => e && (e._l === 'back' ? { el: e, part: S.j[e._k].front[e._c] ? (e._k ? 'haut' : 'bas') : null } : e);
  const enMain = n => { const c = S.j[0].main.find(z => z.n === n); return c && R.querySelector(`.hc[data-m="${c.u}"]`); };
  // une zone : un sélecteur, { jeton, k, part }, { main, q } ou { el, part }
  const zone = (z, s) => { if (typeof z === 'string') return { el: R.querySelector(z), rond: s.rond ?? 22, marge: s.marge }; if (z.jeton) { const e = jeton(z.jeton, z.k); return e && { ...(e._l === 'back' ? demi(e) : { el: e }), rond: 12 }; } if (z.main) { const e = enMain(z.main), q = e && z.q ? e.querySelector(z.q) : e; return q && { el: q, rond: s.rond ?? 12, marge: s.marge }; } return { el: R.querySelector(z.el), part: z.part, rond: s.rond, marge: s.marge }; };
  const finir = () => { if (clos) return; clos = true; g?.arreter(); setTimeout(reussir, 350); };
  const lire = () => {
    const s = PAS[i]; if (!s || !R || clos || R.querySelector('.rev,.const,.ult,.ban')) return null; const feuille = R.querySelector('.zoom,.feu,.parmi'), v = (zones, texte, x) => ({ zones: zones.filter(z => z && (z.el || z.getBoundingClientRect)), texte, ...x });
    if (feuille) { const b = s.att ? [...R.querySelectorAll('.att:not(:disabled)')].find(z => z.textContent.includes(s.att)) : s.dans && R.querySelector(s.dans); return b ? v([{ el: b, rond: 24 }], s.t2) : null; }
    if ((s.choix || s.vise) && R.querySelector('.consigne.la') && R.querySelector('.jet.lit,.jet.vise')) return v(s.vise ? [...R.querySelectorAll('.jet.vise,.jet.lit')].map(demi) : s.choix.map(n => demi(jeton(n))), s.t3 || s.t2); if (!on || S.actif !== 0 || s.passe) return null;
    if (s.z) return v(s.z.map(z => zone(z, s)), s.t, { bouton: i === PAS.length - 1 ? 'Terminer' : 'Suite', bloque: true });
    if (s.main || (s.jeton && s.case)) { const a = s.main ? enMain(s.main) : jeton(s.jeton), b = s.sur ? jeton(s.sur) : R.querySelector(`[data-c="${s.case}"]`), z = { el: b, part: s.case?.includes('back') ? 'bas' : null, marge: 3 }; return R.querySelector('.tire') ? v([z], '') : v([a, z], s.t, { geste: [a, z], garder: (s.voir || []).map(([k, n]) => jeton(n, k)).filter(Boolean) }); }
    if (s.jeton) return v([demi(jeton(s.jeton))], s.t); return v([{ el: R.querySelector(s.s), rond: s.rond ?? 22 }, ...(s.avec || []).map(q => R.querySelector(q))], s.t);
  };
  const avancer = () => { while (PAS[i]?.passe?.(S)) i++; if (i >= PAS.length) finir(); };
  return {
    brancher(r, H, haut, bas) { R = r; g?.arreter(); if (!clos) g = guider({ hote: r, H, haut, bas, lire, suite: () => { i++; if (i >= PAS.length) finir(); else g.voir(); }, passer }); }, etat(o, s) { on = o; S = s; if (on && !essai) avancer(); }, coup(s) { for (const f of L.coup?.[s.j[1].tours] || []) { const a = f(s); if (a) return a; } return { t: 'f' }; },
    ok(a) { const s = PAS[i]; if (clos) return false; if (!s?.ok || s.ok(a, S)) { essai = !!s?.ok; on = false; g.voir(); return true; } g.secouer(); return false; }, fait(f) { if (essai && f) i++; essai = false; }, etape: () => i, finir, dire: () => PAS[i],
  };
}

// ------------------------------------------------------------ la visite du temple, puis un mot à la première ouverture de chaque page
export const VISITE = [
  { s: ['[data-car]'], t: 'Bienvenue dans ton temple. Ici, tu ouvres des sceaux. Un nouveau t’est offert toutes les dix minutes, et chaque royaume a le sien.', rond: 30, marge: 0 },
  { s: ['.nav [data-go="codex"]'], t: 'Dans le Codex, retrouve toutes tes cartes et change tes decks.' },
  { s: ['.nav [data-go="jouer"]'], t: 'Jouer t’ouvre l’Aventure, les Combats et l’Atelier.' },
  { s: ['.nav [data-go="pantheon"]'], t: 'Le Panthéon est à toi. Pour l’instant, c’est un cercle de pierres. Dix états plus tard, ce sera l’Omnithéon.' },
  { s: ['.pg [data-go="missions"]'], t: 'Chaque jour, des missions et un cadeau t’attendent ici.', rond: 22 },
];
export const PARTIR = { s: ['.pg [data-go="jouer"].f'], t: 'Ton deck est prêt, et toi aussi. Va livrer ton premier vrai combat.', toucher: 1, rond: 22, pose: 'content' }, PROFIL = { s: ['[data-go="profil"]'], t: 'Et si tu as un doute, toutes les leçons restent dans ton profil, sous Réglages.', rond: 26, b: 'Compris' };
export const CONSEILS = {
  codex: { s: ['.tete [data-go="decks"]'], t: 'Tes cartes se rangent ici par numéro. Une place vide est une carte à trouver : touche-la pour voir ses chances. Tes decks sont juste à côté.' },
  jouer: { s: ['[data-b="entrainement"]'], t: 'Commence par l’Entraînement, en Mortel. Tu y gagnes des oboles et ton premier grade.', rond: 24 },
  arene: { s: ['[data-ok]'], t: 'Une victoire rapporte plus de points contre un Panthéon avancé. Une défaite en retire toujours. Tous les 100 points, tu changes de sous-rang.', rond: 30 },
  pantheon: { s: ['[data-t]'], t: 'Améliore ton Panthéon avec des oboles. Chacun de ses dix états te donne des PV et ouvre quelque chose.', rond: 30 },
  duel: { s: ['[data-sel]'], t: 'L’Exécution se joue avec 20 cartes de ton deck, en six tours chacun. Tu peux les choisir ici, ou me laisser faire.', rond: 24 },
};
// composer le premier deck
export const COMPOSER = [
  { s: ['[data-grille]'], t: 'Ton deck, c’est ici : 40 cartes, dont au moins 24 personnages et 3 Territoires au plus.', rond: 14, marge: 2 },
  { s: ['[data-gd]'], t: 'Choisis d’abord ton Gardien, parmi tes personnages. Son pouvoir donne le ton du deck.', rond: 14 },
  { s: ['[data-mes]'], t: 'Tes cartes sont en bas. Touche une carte pour l’ajouter, touche-la en haut pour la retirer. Deux exemplaires au plus.', rond: 14, marge: 0 },
  { s: ['[data-plus]'], t: 'Tu hésites ? Dans les options, je peux compléter le deck pour toi. Tu changeras ce que tu veux ensuite.', rond: 24, b: 'Compris' },
];

// ------------------------------------------------------------ les leçons à lire
// zones en pour cent de la carte : gauche, haut, largeur, hauteur
export const CARTE = [
  [[81.5, 2, 15, 12], 'Son prix', 'La Ferveur qu’il te faut pour poser la carte.'],
  [[20.5, 8.2, 21.5, 3.4], 'Ses étoiles', 'À partir de 4 étoiles, tu dois sacrifier un personnage pour la poser. À partir de 7, deux.'],
  [[11.5, 3.8, 9, 7.2], 'Son rôle', 'Le glaive pour l’Assaut, l’étendard pour le Soutien, le bouclier pour le Gardien. C’est là qu’il est le meilleur.'],
  [[5.5, 55.3, 89, 5.2], 'Son type et sa rareté', 'Monstre, Héros ou Divinité. De Commun à Légendaire, puis Prime : plus une carte est rare, plus elle a de pouvoirs.'],
  [[7, 61, 86, 5.6], 'Ses attaques', 'Le rond bleu est le prix de l’attaque, le nombre rouge ses dégâts.'],
  [[7, 67.5, 86, 12.5], 'Ses capacités', 'Elles agissent toutes seules, au moment décrit.'],
  [[68.2, 89.3, 26.5, 7.3], 'Ses points de vie', 'À zéro, le personnage part à la défausse.'],
  [[7.2, 90.3, 59, 6], 'En soutien', 'Ce qu’il apporte au guerrier placé devant lui.'],
  [[0, 0, 100, 100], 'Son cadre', 'Marbre blanc pour le Royaume céleste, vert pour le Royaume terrestre, noir pour le Royaume abyssal. Le métal désigne les Artefacts et les Rituels.'],
];
export const MOTS = [
  [['carte', 'bodvar-bjarki'], 'Fureur', 'La carte se réveille quand elle est à la moitié de ses points de vie, ou moins.'],
  [['carte', 'camille'], 'Légion', 'Le bonus joue tant que tes trois cases de front sont occupées.'],
  [['carte', 'puma'], 'Plein soleil', 'Le bonus joue tant que tu as au moins 6 Ferveur en réserve.'],
  [['deplace', 'kitsune'], 'Mirage', 'L’effet se déclenche quand la carte se déplace, une fois par tour.'],
  [['carte', 'sinouhe'], 'Outre-tombe', 'L’effet se déclenche quand la carte part à la défausse, même sacrifiée.'],
  [['carte', 'fimbulvetr'], '« Inflige » et « perd »', '« Inflige » parle d’une attaque : les protections la réduisent. « Perd des PV » parle d’un effet : rien ne l’arrête.'],
];
export const PROGRES = [
  [['eveil', 'mercure'], 'L’éveil', 'Avec des doublons et de l’ambroisie, un personnage monte d’une rareté et devient plus fort.'],
  [['eveil', 'mjollnir'], 'L’enchantement', 'Un Artefact demande des doublons et de la poussière d’or, gagnée à l’Atelier. Choisis entre deux pouvoirs.'],
  [['eveil', 'thrudheim'], 'Les Territoires', 'Des doublons et un Panthéon assez avancé suffisent à les améliorer.'],
  [['temple'], 'Ton Panthéon', 'Dix états, du cercle de pierres à l’Omnithéon. Il te donne des points de vie, ouvre les éveils et ajoute des sceaux en réserve.'],
  [['grades'], 'Les grades', 'Six grades, de Bois à Céleste, et cinq sous-rangs dans chacun. Tu as un grade dans l’Arène, et un autre en solo.'],
  [['autel', 'harpie'], 'L’Autel', 'Sacrifie tes doublons en trop contre des oboles, pour ouvrir d’autres sceaux.'],
];
// ce qu'on relit depuis les Réglages, après les dix leçons
export const RELIRE = [['mots', 'Les mots des cartes', 'Fureur, Légion, Mirage, Outre-tombe', 'griffe'], ['progres', 'Faire grandir tes cartes', 'Doublons, éveil, Panthéon et grades', 'trophee'], ['visite', 'Visite du temple', 'À quoi sert chaque page', 'pantheon']];
