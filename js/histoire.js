// Le mode Histoire, « Les Cinq Nuits » : les nuits, leurs combats, ce que l'on s'y dit, et ce qu'on y gagne. Aucun affichage ici.
import { D, LIENS } from './donnees.js'; import * as P from './partie.js';

// ------------------------------------------------------------ les règles particulières, et ce que fait un accusé à la moitié de ses points de vie
export const REGLE = {
  hiver: ['L’hiver sans fin', 'Chaque tour donne 1 Ferveur de moins, à toi comme à ton adversaire.'],
  mortiers: ['La nuit des mortiers', 'Au début de son tour, chaque personnage perd 100 PV par Artefact qu’il porte.'],
  voleur: ['Mains légères', 'Au début de son tour, Mercure échange une de tes cartes contre une des siennes, au hasard.'],
  barque: ['La barque de Râ', 'Tiens six tours. Tes points de vie sont ceux de la barque : 1 200, pas un de plus.'],
  autre: ['L’autre arrive', 'À son 6e tour, la variante entre en scène avec la loi de son monde.'],
};
export const PHASE = {
  pluton: ['Les morts se relèvent', 'Un tour sur deux, Pluton rappelle le dernier tombé de sa défausse.'], apophis: ['Il avale ta réserve', 'Ta réserve est vidée. Il t’en reprend 2 à chacun de ses tours.'], fenrir: ['Il brise sa chaîne', 'À chacun de ses tours, son plus fort guerrier attaque deux fois.'],
  susanoo: ['La tempête se lève', 'Au début de chacun de tes tours, deux de tes personnages échangent leur place.'], 'geant-de-tiwanaku': ['Avant le soleil', 'Plus personne ne garde de Ferveur en réserve.'], hermes: ['Il échange vos mains', 'Tes cartes sont à lui, les siennes sont à toi. À chacun de ses tours, il te vole 1 Ferveur.'],
};

// ------------------------------------------------------------ les défis : chacun donne une flamme
const F = (t, f) => ({ t, f }), nbF = s => s.j[0].front.filter(Boolean).length;
export const DEFI = {
  front3: F('Finis avec trois guerriers au front', s => nbF(s) === 3), vite10: F('Gagne en dix de tes tours au plus', s => s.j[0].tours <= 10), pv: F('Garde au moins la moitié de tes points de vie', s => s.j[0].lp >= s.j[0].lpmax / 2), chute2: F('Perds deux personnages au plus', s => s.nb[1] <= 2), res6: F('Finis avec 6 Ferveur ou plus', s => s.j[0].res + s.j[0].ferv >= 6),
  art2: F('Équipe deux Artefacts', s => (s.j[0].na || 0) >= 2), mort7: F('Fais tomber sept personnages', s => s.nb[0] >= 7), terr1: F('Finis avec ton Territoire sur la table', s => s.tc?.k === 0), lien1: F('Révèle une Constellation', s => LIENS.some(l => l.fam !== 'Rivalité' && s.j[0].liens[l.id])), gardien: F('Lance le pouvoir de ton Gardien', s => s.j[0].pouv < D[s.j[0].gn].v[Math.min(s.j[0].ge, D[s.j[0].gn].v.length - 1)].gar[4]), sacre: F('Fais au moins un sacrifice', s => (s.j[0].ns || 0) >= 1), main3: F('Finis avec trois cartes en main ou plus', s => s.j[0].main.length >= 3),
  soutien2: F('Finis avec deux soutiens derrière tes guerriers', s => s.j[0].back.filter(Boolean).length >= 2), trois: F('Garde tes trois champions debout', s => s.j[0].pv.every(v => v > 0)),
};

// ------------------------------------------------------------ les nuits
// Une réplique : [qui, texte]. '' : le récit. * au début du texte : une bête, qui ne parle pas. avant et apres encadrent le combat ; indice : ce qu'on note dans le carnet.
// f : la force du deck adverse, de 0 à 4, par demis. flou : ses erreurs. lp : ses points de vie.
export const PROLOGUE = [
  ['', 'Quatre soleils se sont éteints à la même heure.'], ['', 'À Rome, en Égypte, dans le Nord et au Japon, la nuit est tombée en plein jour. Les rois des dieux ont disparu avec la lumière : Jupiter, Râ, Odin, Amaterasu.'],
  ['mercure', 'Te voilà. Ton feu brûle encore, c’est bien. C’est le dernier que je connaisse.'], ['mercure', 'Tu es le Veilleur. Tant que l’Omnithéon est éclairé, les dieux ont un endroit où revenir.'],
  ['mercure', 'Un seul soleil brille encore, celui des Andes. Là-bas, on raconte qu’un jour le soleil est mort, et que la nuit a duré cinq jours.'], ['mercure', 'Cinq nuits, donc. Après, le jour ne reviendra plus. Chaque peuple a déjà trouvé son coupable. Commençons par Rome : elle accuse Pluton.'],
];
export const NUITS = [
  { id: 'r', n: 1, pays: 'Rome', de: 'de Rome', titre: 'La porte des Enfers', myth: 'Romain', roi: 'Jupiter', accuse: 'pluton', fond: 'champs-elysees', mot: 'Légion', cartes: ['la-louve', 'lemure', 'camille', 'enee'], combats: [
    { nom: 'Au bord du Tibre', qui: 'La Louve', av: 'la-louve', terr: 't', f: 0, flou: 1500, lp: 1000, defi: 'front3',
      avant: [['', 'Rome, à midi. On n’y voit pas à trois pas.'], ['mercure', 'Les Romains ont fermé leurs portes. Il ne reste qu’une gardienne dehors.'], ['la-louve', '*Elle s’est couchée en travers du pont. Elle gronde.'], ['mercure', 'Occupe tes trois cases de front. Rome appelle ça une Légion, et certaines cartes n’attendent que ça.']],
      apres: [['la-louve', '*Elle te renifle, puis s’écarte.'], ['mercure', 'Elle a nourri deux enfants perdus. Elle reconnaît ceux qui cherchent.']] },
    { nom: 'Les maisons ouvertes', qui: 'Les Lémures', av: 'lemure', terr: 'a', f: 0, flou: 1100, lp: 1200, defi: 'vite10',
      avant: [['mercure', 'D’habitude, les Lémures ne sortent que quelques nuits par an, au mois de mai. Mais la nuit ne finit plus.'], ['lemure', '*Ils entrent dans les maisons et s’assoient à table, à la place des vivants.']],
      apres: [['mercure', 'Une poignée de fèves noires, et ils reculent. Les vieux remèdes marchent encore.']] },
    { nom: 'Le festin volé', qui: 'Les Harpies', av: 'harpie', terr: 'c', f: 0, flou: 1000, lp: 1200, defi: 'res6',
      avant: [['harpie', 'Plus de soleil, plus de maîtres. Tout est à nous.'], ['mercure', 'Elles prennent le pain et gâtent le reste. Si on les laisse faire, la ville aura faim avant l’aube.']],
      apres: [['harpie', 'Le soleil, ce n’est pas nous. Ça ne se mange pas.']] },
    { nom: 'Trois contre trois', qui: 'Les champions d’Albe', av: 'enee', special: 'trinite', moi: [['romulus', 0], ['camille', 0], ['la-louve', 1]], lui: [['enee', 0], ['meduse', 0], ['pegase', 0]], acMoi: 'Romain', acLui: 'Romain', habitude: .5, manie: 'L', defi: 'trois',
      avant: [['romulus', 'Les gens d’Albe disent que Rome a éteint le ciel. Les miens accusent Albe. Demain, ils se battront tous.'], ['mercure', 'Rome a déjà évité une guerre comme celle-là. Trois champions de chaque côté, et personne d’autre ne meurt.'], ['romulus', 'Alors je serai le premier. Choisis bien qui passe devant.'], ['mercure', 'Regarde-les faire : ils frappent fort, et souvent. Un geste vif casse un geste lourd.']],
      apres: [['romulus', 'Albe rentre chez elle. Trois combattants ont suffi.'], ['mercure', 'On appelle ça une Trinité. Tu peux maintenant composer la tienne, dans l’onglet Combats.']] },
    { nom: 'Plus vite que le vent', qui: 'Camille', av: 'camille', terr: 't', f: 0, flou: 900, lp: 1100, defi: 'chute2',
      avant: [['camille', 'Quelqu’un est tombé du ciel au moment où la lumière s’est éteinte. J’ai couru.'], ['camille', 'Personne ne court plus vite que moi, et je ne l’ai pas rattrapé. Et voilà que deux inconnus sortent du noir.']],
      apres: [['camille', 'Tu te bats en face. Lui, il fuyait. Ce n’est pas toi.']], indice: 'Le voleur court plus vite que Camille.' },
    { nom: 'La descente', qui: 'Énée', av: 'enee', lieu: 'champs-elysees', f: 0, flou: 900, lp: 1400, defi: 'soutien2',
      avant: [['enee', 'Je connais ce chemin. Je l’ai descendu vivant, un rameau d’or à la main, et j’en suis remonté.'], ['enee', 'Je ne le montre pas à quelqu’un qui ne saurait pas en revenir.']],
      apres: [['enee', 'J’ai cherché parmi les ombres. Aucun roi n’a passé la porte. Jupiter n’est pas mort.'], ['mercure', 'Pas mort. Volé, alors.']], indice: 'Aucun roi des dieux n’a passé la porte des Enfers. Ils sont vivants.' },
    { nom: 'Trois gueules fermées', qui: 'Cerbère', av: 'cerbere', lieu: 'champs-elysees', f: 0, flou: 1000, lp: 1200, defi: 'sacre',
      avant: [['cerbere', '*Trois têtes se lèvent. Aucune n’aboie.'], ['mercure', 'Il t’a senti arriver. Prépare de quoi faire venir un grand : il ne cédera pas devant des petits.']],
      apres: [['mercure', 'Les ombres disent qu’il n’a pas aboyé non plus, la nuit du vol. Un chien pareil ne se tait que devant quelqu’un qu’il connaît.']], indice: 'Cerbère n’a pas aboyé. Il connaissait le voleur.' },
    { nom: 'Le maître des Enfers', qui: 'Pluton', av: 'pluton', lieu: 'champs-elysees', boss: 'pluton', f: 0, flou: 1300, lp: 1300, defi: 'pv',
      avant: [['pluton', 'Le ciel s’éteint, et l’on descend me demander des comptes. C’est toujours la nuit qu’on accuse.'], ['mercure', 'Rome veut son soleil, Pluton.'], ['pluton', 'Et c’est toi qui viens me le dire. Tu ne manques pas d’aplomb, après ce que tu m’as pris.'], ['mercure', 'Ce que je t’ai pris ?'], ['pluton', 'Approche, Veilleur. Voyons si ton feu tient ici.']],
      apres: [['pluton', 'Assez. Toi, au moins, tu ne mens pas.'], ['pluton', 'On m’a volé mon casque, celui qui rend invisible. La même nuit que vos soleils. Avec lui, on entre partout, même au ciel.'], ['pluton', 'J’accueille tout le monde, mais je ne vais chercher personne. Trouve le voleur. Cette fois, je viens avec toi.'], ['mercure', 'Un voleur invisible. L’Égypte a perdu Râ, allons voir s’il y a laissé des traces.']], indice: 'Le casque d’invisibilité de Pluton a disparu la même nuit que les soleils.' },
  ] },
  { id: 'e', n: 2, pays: 'L’Égypte', de: 'd’Égypte', titre: 'La barque vide', myth: 'Égyptien', roi: 'Râ', accuse: 'apophis', fond: 'decheret', mot: 'Outre-tombe', pret: 'pluton', cartes: ['momie', 'sinouhe', 'setne', 'djedi'], combats: [
    { nom: 'La terre rouge', qui: 'Sinouhé', av: 'sinouhe', lieu: 'decheret', f: 0, flou: 800, lp: 1400, defi: 'chute2',
      avant: [['sinouhe', 'J’ai fui l’Égypte une nuit, il y a longtemps. Cette fois, c’est la nuit qui ne me lâche plus.'], ['sinouhe', 'Des soldats cherchent un étranger. Tu en es un. Je l’ai été aussi, alors je te laisse une chance.'], ['mercure', 'Ici, tomber n’est pas toujours la fin. Certaines cartes agissent quand elles partent à la défausse : on appelle ça Outre-tombe.']],
      apres: [['sinouhe', 'Passe. Mais ne te fie pas aux étoiles. Elles ne bougent plus.']] },
    { nom: 'Les scellés rompus', qui: 'La Momie', av: 'momie', terr: 'a', f: .5, flou: 800, lp: 1300, defi: 'sacre',
      avant: [['mercure', 'Chaque nuit, Râ traverse le monde des morts et leur apporte un peu de lumière. Hier, il n’est pas passé.'], ['momie', '*Les bandelettes se tendent. Elle est déjà debout.']],
      apres: [['mercure', 'Recouche-toi. On cherche ta lumière.']] },
    { nom: 'Le voleur de livres', qui: 'Setné', av: 'setne', terr: 'a', f: .5, flou: 800, lp: 1400, defi: 'art2',
      avant: [['setne', 'Voleur, moi ? Oui, de livres. J’en ai pris un à un mort, et il me l’a fait payer. Je ne recommencerais pas avec un soleil.'], ['setne', 'Mais jouons, puisque tu fouilles mes affaires. Le perdant répond aux questions.']],
      apres: [['setne', 'Va voir la rive où accoste la barque de Râ. Il y a des traces de pas. Elles arrivent au bateau. Aucune n’en repart.']], indice: 'Sur la rive, des pas arrivent à la barque de Râ. Aucun n’en repart.' },
    { nom: 'La barque vide', qui: 'Les gueules de la Douat', av: 'sobek', lieu: 'decheret', regle: 'barque', f: 1, flou: 500, lp: 3000, defi: 'pv',
      avant: [['', 'La barque de Râ dérive sans personne à bord. Autour d’elle, l’eau commence à bouger.'], ['mercure', 'Si elle n’arrive pas à l’aube, il n’y aura plus jamais d’aube ici. Tiens six tours, c’est tout ce qu’il lui faut.']],
      apres: [['mercure', 'Elle est passée. Sans soleil, mais elle est passée.']] },
    { nom: 'Cent dix ans', qui: 'Djédi', av: 'djedi', terr: 't', f: .5, flou: 700, lp: 1500, defi: 'soutien2',
      avant: [['djedi', 'J’ai cent dix ans, je recolle les têtes coupées, et un lion me suit sans laisse. On ne m’impressionne plus.'], ['djedi', 'Ces pas sur la rive, je les ai regardés longtemps. Bats-moi, et je te les lirai.']],
      apres: [['djedi', 'Regarde les talons, pas les orteils. Il marchait à reculons. Il n’arrivait pas, il partait.'], ['djedi', 'C’est une ruse de voleur de bétail. Elle ne vient pas d’ici.']], indice: 'Le voleur marchait à reculons. Une ruse de voleur de bétail, venue d’ailleurs.' },
    { nom: 'Au-dessus du lion', qui: 'Le Griffon', av: 'griffon', lieu: 'decheret', f: .5, flou: 700, lp: 1600, defi: 'mort7',
      avant: [['griffon', '*Il tourne au-dessus du désert. Sans lumière, tout est une proie.'], ['mercure', 'On dit ici que toute bête en trouve une plus forte qu’elle. Lui, il cherche encore.']],
      apres: [['mercure', 'Il s’incline. Pas devant toi, devant ton feu.']] },
    { nom: 'Le pied de la balance', qui: 'Ammit', av: 'ammit', terr: 'a', f: 0, flou: 650, lp: 1700, defi: 'gardien',
      avant: [['ammit', '*Au pied de la balance, les cœurs s’entassent. Personne ne les pèse plus.'], ['mercure', 'Sans juge, elle va tous les prendre, les lourds comme les légers.']],
      apres: [['mercure', 'Les cœurs attendront leur juge. Il ne reste plus qu’à entrer dans la gueule du serpent.']] },
    { nom: 'Le mangeur de soleil', qui: 'Apophis', av: 'apophis', terr: 'a', boss: 'apophis', f: .5, flou: 650, lp: 1900, defi: 'front3',
      avant: [['apophis', 'Enfin. Une nuit entière, sans personne pour me trancher la gorge.'], ['mercure', 'Rends Râ, Apophis.'], ['apophis', 'Le rendre ? Regarde-moi. Tu crois que j’aurais encore faim, si je l’avais mangé ?']],
      apres: [['apophis', 'Quand j’ai ouvert la gueule, la barque était déjà vide. On m’a volé mon ennemi.'], ['apophis', 'Je veux le chaos, mais le mien. Emmène-moi. J’avalerai celui qui a fait ça.'], ['mercure', 'Pluton, puis Apophis. Tu te fais de drôles d’amis, Veilleur. Dans le Nord, ils accusent un loup.']], indice: 'La barque de Râ était vide avant l’attaque d’Apophis.' },
  ] },
  { id: 'n', n: 3, pays: 'Le Nord', de: 'du Nord', titre: 'L’hiver sans fin', myth: 'Nordique', roi: 'Odin', accuse: 'fenrir', fond: 'thrudheim', mot: 'Fureur', pret: 'apophis', cartes: ['huginn', 'bodvar-bjarki', 'hervor', 'sigurd'], combats: [
    { nom: 'Sans quitter son siège', qui: 'Bödvar Bjarki', av: 'bodvar-bjarki', terr: 't', f: 0, flou: 650, lp: 1500, defi: 'pv',
      avant: [['bodvar-bjarki', 'Trois hivers en trois jours. Les vieux disent que c’est le signe.'], ['bodvar-bjarki', 'Bats-toi si tu veux. Je n’ai pas besoin de me lever pour ça.'], ['mercure', 'Méfie-toi des blessés. À la moitié de leurs points de vie, la Fureur se réveille. La tienne aussi.']],
      apres: [['bodvar-bjarki', 'Bien. La bête retourne dormir. Suis les corbeaux, s’il en reste.']] },
    { nom: 'Deux lueurs dans le tertre', qui: 'Le Draugr', av: 'draugr', terr: 'a', f: 0, flou: 650, lp: 1600, defi: 'vite10',
      avant: [['draugr', '*Deux lueurs au fond du tertre. Puis il se lève, et il grandit.'], ['mercure', 'Les morts d’ici gardent leur or. Sans jour pour les arrêter, ils gardent aussi la route.']],
      apres: [['mercure', 'Il est retourné s’asseoir. On ne le dérangera plus.']] },
    { nom: 'Sur le toit du Valhalla', qui: 'Eikthyrnir', av: 'eikthyrnir', lieu: 'thrudheim', f: 0, flou: 600, lp: 1600, defi: 'soutien2',
      avant: [['eikthyrnir', '*Le cerf ne broute plus. L’eau de ses bois est prise dans la glace.'], ['mercure', 'Il protège quelque chose entre ses pattes. Un corbeau.']],
      apres: [['mercure', 'C’est Huginn. Il respire, mais rien ne le réveille.'], ['mercure', 'Un sommeil de baguette. Je connais ce tour. Je le connais même très bien.'], ['', 'Il n’en dit pas plus.']], indice: 'Le corbeau d’Odin a été endormi d’un coup de baguette.' },
    { nom: 'L’hiver sans fin', qui: 'Hervor', av: 'hervor', lieu: 'thrudheim', regle: 'hiver', f: 0, flou: 600, lp: 1300, defi: 'art2',
      avant: [['hervor', 'La neige éteint tout, même la Ferveur. Ici, on ne gaspille rien.'], ['hervor', 'Mon épée ne retourne pas au fourreau sans avoir servi. Faisons vite, pour nous deux.']],
      apres: [['hervor', 'Elle est calmée. Toi, tu trembles encore.']] },
    { nom: 'Le cercle de flammes', qui: 'Brynhild', av: 'brynhild', terr: 'c', f: 0, flou: 600, lp: 1700, defi: 'chute2',
      avant: [['brynhild', 'Odin m’a punie pour avoir désobéi. Et pourtant, je monte la garde devant son trône vide.'], ['brynhild', 'Je choisis ceux qui tombent, c’est mon métier. Voyons si je dois te choisir.']],
      apres: [['brynhild', 'Pas ce soir. Son trône était encore tiède quand je l’ai trouvé. Rien de renversé, pas une goutte de sang.']], indice: 'Aucune trace de lutte autour du trône d’Odin.' },
    { nom: 'La langue des oiseaux', qui: 'Sigurd', av: 'sigurd', terr: 't', f: 0, flou: 950, lp: 1300, defi: 'mort7',
      avant: [['sigurd', 'Le sang du dragon m’a donné une drôle d’oreille : je comprends les oiseaux. Depuis trois jours, ils se taisent.'], ['sigurd', 'Sauf un. Bats-toi bien, et je te répéterai ce qu’il a dit.']],
      apres: [['sigurd', 'Il a dit : « Le vent avait des pieds. »'], ['mercure', 'Continuons.']], indice: 'Un oiseau a vu passer « un vent qui avait des pieds ».' },
    { nom: 'La main gauche', qui: 'Tyr', av: 'tyr', lieu: 'thrudheim', f: 0, flou: 550, lp: 1700, defi: 'terr1',
      avant: [['tyr', 'J’ai donné ma main pour que ce loup soit attaché. Personne ne s’approche de sa chaîne.'], ['mercure', 'On veut seulement la regarder.'], ['tyr', 'C’est ce que disait le dernier.']],
      apres: [['tyr', 'Le dernier te ressemblait, messager. J’ai cru que c’était toi.']], indice: 'Tyr a vu passer quelqu’un qui ressemblait à Mercure.' },
    { nom: 'Le loup et le ruban', qui: 'Fenrir', av: 'fenrir', terr: 'a', boss: 'fenrir', f: 0, flou: 900, lp: 1600, defi: 'pv',
      avant: [['', 'Autour de son cou, un ruban fin comme la soie. Il est intact.'], ['mercure', 'Gleipnir tient toujours. Ce n’est donc pas lui qui a mangé le soleil.'], ['fenrir', 'Tu es venu vérifier ma laisse, Veilleur. Approche. Je veux voir ton feu de près.']],
      apres: [['fenrir', 'Regarde ce ruban. Il tenait depuis toujours. C’est contre toi que je l’ai rompu.'], ['fenrir', 'Odin n’est pas dans mon ventre. Pas encore. Je veux celui qui me l’a pris.'], ['mercure', 'Un loup sans laisse. Il ne manquait plus que ça.']], indice: 'La chaîne de Fenrir était intacte. Il ne l’a rompue que contre toi.' },
  ] },
  { id: 'j', n: 4, pays: 'Le Japon', de: 'du Japon', titre: 'La grotte vide', myth: 'Japonais', roi: 'Amaterasu', accuse: 'susanoo', fond: 'yoru-no-osukuni', mot: 'Mirage', pret: 'fenrir', cartes: ['kappa', 'kitsune', 'hikoboshi', 'yamato-takeru'], combats: [
    { nom: 'La politesse', qui: 'Le Kappa', av: 'kappa', terr: 't', f: 0, flou: 550, lp: 1700, defi: 'vite10',
      avant: [['kappa', '*Il attend au milieu du gué, un concombre à la main.'], ['mercure', 'Salue-le. Très bas.'], ['', 'Le Kappa s’incline aussi. L’eau de son crâne coule dans la rivière. Il te regarde, vexé.'], ['mercure', 'Ici, bouger est une arme. Certaines cartes s’éveillent quand elles changent de place : on appelle ça un Mirage.']],
      apres: [['kappa', 'Tu es poli, et tu tapes fort. C’est rare, les deux.']] },
    { nom: 'Le pont qui ne vient pas', qui: 'Hikoboshi', av: 'hikoboshi', lieu: 'yoru-no-osukuni', f: 0, flou: 500, lp: 1700, defi: 'chute2',
      avant: [['hikoboshi', 'Une fois par an, les pies font un pont, et je la rejoins. Sans jours, il n’y a plus d’années.'], ['hikoboshi', 'On m’a dit que tu amenais la nuit avec toi. Rends-moi l’été.']],
      apres: [['hikoboshi', 'Tu cherches la lumière, toi aussi. Pardonne-moi. Si tu la trouves, dis-lui de se presser.']] },
    { nom: 'Air de luth', qui: 'Jorogumo', av: 'jorogumo', terr: 'a', f: .5, flou: 500, lp: 1700, defi: 'pv',
      avant: [['jorogumo', 'Tu as marché toute la nuit. Assieds-toi. Je vais te jouer quelque chose.'], ['mercure', 'Ta cheville.'], ['', 'Un fil brille autour de ta cheville. Puis un autre.']],
      apres: [['jorogumo', 'Dommage. L’autre aussi s’est échappé. Mes fils s’étaient refermés sur lui, et il n’y avait personne dedans.']], indice: 'Les fils de Jorogumo se sont refermés sur quelqu’un d’invisible.' },
    { nom: 'La fin de l’hiver', qui: 'Les Oni', av: 'oni', terr: 'a', f: .5, flou: 500, lp: 1700, defi: 'mort7',
      avant: [['oni', 'On nous chassait des maisons à la fin de l’hiver, avec des haricots.'], ['oni', 'Il n’y a plus de fin de l’hiver. Alors on reste.']],
      apres: [['mercure', 'Ils repartent. Garde quand même quelques haricots.']] },
    { nom: 'Ce que disent les astres', qui: 'Abe no Seimei', av: 'abe-no-seimei', terr: 't', f: .5, flou: 450, lp: 1800, defi: 'lien1',
      avant: [['abe-no-seimei', 'Je t’attendais. J’ai lu dans le ciel qu’un voleur passerait ce pont ce soir.'], ['abe-no-seimei', 'Tu n’as pas l’air d’un voleur. Mais les astres ne se trompent pas, alors je vérifie.']],
      apres: [['abe-no-seimei', 'Le ciel disait vrai. Le voleur marche à côté de toi.'], ['mercure', 'À côté de lui, il n’y a que moi.'], ['abe-no-seimei', 'Va jusqu’à la grotte. Le miroir se souvient.']], indice: 'Seimei a lu dans les astres que le voleur marche à côté de toi.' },
    { nom: 'Le visage dans le miroir', qui: 'Mercure', av: 'mercure', myth: 'Romain', portrait: 'mercure', lieu: 'yoru-no-osukuni', regle: 'voleur', f: .5, flou: 450, lp: 1800, defi: 'main3',
      avant: [['', 'La grotte d’Amaterasu est ouverte, et vide. À l’entrée, le grand miroir est resté à sa place.'], ['', 'Il ne reflète ni les rochers, ni toi. Il a gardé le dernier visage qu’il a vu.'], ['', 'C’est celui de Mercure.'], ['mercure', 'Ce n’est pas moi.'], ['mercure', 'Je sais ce que tu penses. À ta place, je le penserais aussi. Alors viens, et juge toi-même.']],
      apres: [['mercure', 'Tu vois. Un coupable aurait fui.'], ['mercure', 'On raconte que j’ai volé un troupeau, le soir de ma naissance. C’est vrai. Mais c’était avant Rome, avant qu’on me donne ce nom.'], ['mercure', 'Avant…'], ['', 'Il se tait. Dehors, le tonnerre approche.']], indice: 'Le miroir d’Amaterasu a gardé le visage de Mercure.' },
    { nom: 'L’orage devant la grotte', qui: 'Raiju', av: 'raiju', terr: 'c', f: .5, flou: 450, lp: 1800, defi: 'sacre',
      avant: [['raiju', '*La foudre tombe devant la grotte. Elle a des griffes.'], ['mercure', 'La bête de l’orage. L’orage n’est pas loin derrière.']],
      apres: [['mercure', 'Elle file. Il arrive.']] },
    { nom: 'Le frère du soleil', qui: 'Susanoo', av: 'susanoo', lieu: 'yoru-no-osukuni', boss: 'susanoo', f: 0, flou: 800, lp: 1600, defi: 'front3',
      avant: [['susanoo', 'Vous êtes dans la grotte de ma sœur. Elle n’y est pas. Et lui, il y est.'], ['mercure', 'C’est toi qu’on accuse, Susanoo. Tu l’avais déjà poussée à s’y cacher.'], ['susanoo', 'Une fois. On m’a chassé du ciel pour ça. Depuis le premier soir, je la cherche.']],
      apres: [['susanoo', 'Tu frappes juste. Alors écoute. J’ai regardé ce miroir avant toi, et ce visage m’a parlé.'], ['susanoo', 'Il parlait grec.'], ['mercure', 'Personne ne parle plus grec chez les dieux. Rome y a veillé.'], ['susanoo', 'Lui, si. Je viens avec vous.']], indice: 'Dans le miroir, le voleur parlait grec.' },
  ] },
  { id: 'a', n: 5, pays: 'Les Andes', de: 'des Andes', titre: 'La nuit des mortiers', myth: 'Inca', roi: 'Inti', accuse: 'geant-de-tiwanaku', fond: 'titicaca', mot: 'Plein soleil', pret: 'susanoo', cartes: ['puma', 'huatyacuri', 'yacana', 'kuntur'], combats: [
    { nom: 'Le côté noir du monde', qui: 'Huatyacuri', av: 'huatyacuri', lieu: 'titicaca', f: .5, flou: 450, lp: 1800, defi: 'res6',
      avant: [['huatyacuri', 'Tu viens du côté noir du monde. Ici, il fait encore jour. Profites-en.'], ['huatyacuri', 'On raconte chez nous qu’un jour le soleil est mort. La nuit a duré cinq jours, et les mortiers dévoraient les gens.'], ['mercure', 'Garde 6 Ferveur en réserve, et le Plein soleil se lève. Ici, c’est la lumière qui fait la force.']],
      apres: [['huatyacuri', 'C’est ta cinquième nuit, n’est-ce pas ? Alors dépêche-toi.']] },
    { nom: 'Le troupeau du ciel', qui: 'Yacana', av: 'yacana', terr: 'c', f: .5, flou: 400, lp: 1800, defi: 'chute2',
      avant: [['yacana', '*Le lama céleste est descendu boire. Derrière lui, les troupeaux ont cessé d’obéir.'], ['huatyacuri', 'Dans le récit, c’est comme ça que tout commence : les lamas se mettent à mener les hommes.']],
      apres: [['mercure', 'Il remonte à sa place. Pour combien de temps ?']] },
    { nom: 'Un marché', qui: 'Muki', av: 'muki', terr: 'a', f: .5, flou: 400, lp: 1900, defi: 'art2',
      avant: [['muki', 'Un marché ! Tu gagnes, je te raconte qui est passé par ma mine. Tu perds, tu y restes.']],
      apres: [['muki', 'Un voyageur, avec un sac qui brillait à travers la toile. Il m’a payé pour regarder ailleurs.'], ['muki', 'Je lui ai demandé où l’on cache des choses pareilles. Il a ri. « Là où personne ne regarde : en pleine lumière. »']], indice: 'Le voleur cache les soleils « là où personne ne regarde : en pleine lumière ».' },
    { nom: 'Les prières sans réponse', qui: 'Kuntur', av: 'kuntur', terr: 'c', f: .5, flou: 400, lp: 1700, defi: 'vite10',
      avant: [['kuntur', '*Le condor tourne sous le dernier soleil. Il a porté mille prières. Il redescend sans réponse.'], ['mercure', 'Le Soleil ne dit plus rien. Il écoute quelqu’un d’autre, ou il a peur.']],
      apres: [['mercure', 'Regarde la lumière. Elle tremble.']] },
    { nom: 'La nuit des mortiers', qui: 'Les mortiers', av: 'amaru', lieu: 'titicaca', regle: 'mortiers', f: .5, flou: 350, lp: 1900, defi: 'mort7',
      avant: [['', 'La terre gronde. Dans les maisons, les pierres à moudre se mettent à tourner toutes seules.'], ['huatyacuri', 'Lâchez vos armes ! Cette nuit, les objets se vengent de ceux qui les portent.']],
      apres: [['huatyacuri', 'Ils se calment. Le soleil est encore là. De justesse.']] },
    { nom: 'La maison du Soleil', qui: 'Manco Cápac', av: 'manco-capac', terr: 'c', f: .5, flou: 350, lp: 2000, defi: 'soutien2',
      avant: [['manco-capac', 'Le Soleil est mon père. Personne n’approche de sa maison.'], ['mercure', 'On vient le protéger.'], ['manco-capac', 'Tu me l’as déjà dit ce matin.'], ['mercure', 'Je n’étais pas ici ce matin.']],
      apres: [['manco-capac', 'Alors, qui ai-je laissé entrer ?']], indice: 'Manco Cápac a laissé entrer un Mercure ce matin. Ce n’était pas le tien.' },
    { nom: 'La grotte murée', qui: 'Ayar Cachi', av: 'ayar-cachi', terr: 'a', f: 0, flou: 500, lp: 1700, defi: 'lien1',
      avant: [['ayar-cachi', 'Mes frères m’ont muré vivant. La montagne a tremblé, et le mur est tombé. Quelqu’un va payer.']],
      apres: [['ayar-cachi', 'Ce n’est pas toi que je cherchais. Le Géant est au bord du lac. Il regarde le soleil comme on regarde un ennemi.']] },
    { nom: 'Avant la lumière', qui: 'Le Géant de Tiwanaku', av: 'geant-de-tiwanaku', lieu: 'titicaca', boss: 'geant-de-tiwanaku', f: .5, flou: 300, lp: 2400, defi: 'pv',
      avant: [['geant-de-tiwanaku', 'On m’a fait avant la lumière. Puis on a allumé ça, et on m’a changé en pierre.'], ['geant-de-tiwanaku', 'Quatre sont éteints. Je suis venu voir mourir le cinquième.']],
      apres: [['geant-de-tiwanaku', 'Je n’ai rien volé. On ne vole pas ce qu’on déteste.'], ['', 'Au-dessus du lac, le dernier soleil se plie comme une étoffe qu’on range. Puis il n’y a plus rien.'], ['mercure', 'Là ! Sur la rive !'], ['', 'Mercure est à côté de toi. Mercure est aussi de l’autre côté de l’eau, un sac sur l’épaule.'], ['hermes', 'Bonsoir, petit Romain.'], ['mercure', 'Hermès.'], ['hermes', 'Tu te souviens de mon nom. Tu es bien le dernier.']], indice: 'Il y a deux Mercure. L’autre s’appelle Hermès.' },
  ] },
  { id: 'o', n: 6, pays: 'L’Omnithéon', de: 'de l’Omnithéon', titre: 'Sous ton propre feu', myth: 'Romain', roi: 'Le Veilleur', accuse: 'mercure', fond: null, mot: '', pret: 'geant-de-tiwanaku', cartes: [], combats: [
    { nom: 'Le voleur de soleils', qui: 'Hermès', av: 'mercure', portrait: 'hermes', terr: 'c', boss: 'hermes', miroir: 1, f: 2, flou: 250, lp: 2800, defi: 'pv',
      avant: [['', 'L’Omnithéon. Ton feu brûle, plus clair que jamais.'], ['mercure', '« Là où personne ne regarde. En pleine lumière. » Veilleur, depuis quand ton feu brille-t-il autant ?'], ['hermes', 'Depuis le premier soir. À chaque pierre que tu posais, une lumière de plus. Qui aurait compté ?'], ['', 'Sous les braises, cinq soleils.'],
        ['hermes', 'Rome a pris nos temples et nos statues, puis elle nous a donné d’autres noms. On prie Mercure. Qui appelle encore Hermès ?'], ['hermes', 'Dans le noir, les hommes finissent toujours par appeler les vieux noms.'], ['hermes', 'Tu veux rendre le jour ? Bats-toi. Je t’ai regardé jouer cinq nuits. Je t’ai même pris ton deck.']],
      apres: [['hermes', 'Bien joué. Toi, au moins, tu te souviendras de moi.'], ['mercure', 'Rends-les, Hermès. Tous.'], ['hermes', 'Ils sont à vous. Mais je ne suis qu’un messager. Tu ne t’es pas demandé qui m’envoyait ?'], ['', 'Les soleils remontent un par un. Râ retrouve sa barque, Amaterasu sort de l’ombre, Odin reprend son trône et Huginn ouvre un œil.'], ['', 'À Rome, les portes du ciel s’ouvrent. Quelqu’un est assis sur le trône de Jupiter.'], ['?', 'Je m’appelle Zeus.'], ['', 'Fin du premier livre. Les missions What If sont ouvertes : les destins qui n’ont pas eu lieu t’attendent.']], indice: 'Les soleils étaient cachés sous ton propre feu.' },
  ] },
];
for (const N of NUITS) N.combats.forEach((c, i) => { c.id = N.id + (i + 1); c.nuit = N.id; });

// ------------------------------------------------------------ où en est le joueur
export const NIVEAUX = [{ nom: 'Récit', mot: 'L’histoire, à ton rythme' }, { nom: 'Héros', mot: 'La même nuit, plus dure' }, { nom: 'Céleste', mot: 'Pour ceux qui l’ont déjà vaincue' }];
export const contre = q => 'Contre ' + (/^(Les|Le|La) |^L’/.test(q) ? q[0].toLowerCase() + q.slice(1) : q);
export const nuit = id => NUITS.find(n => n.id === id), combat = id => nuit(id[0]).combats[+id.slice(1) - 1];
export const fait = id => P.G.hist.v[id] || 0, finie = (n, niv = 1) => n.combats.every(c => fait(c.id) >= niv);
export const ouverte = n => { const i = NUITS.indexOf(n); return P.ESSAI || i === 0 || finie(NUITS[i - 1]); };
// Un combat est ouvert quand le précédent est gagné au même niveau ; un niveau, quand la nuit entière est gagnée au niveau d'avant.
export const ouvert = (id, niv = 1) => { const n = nuit(id[0]), i = +id.slice(1); return P.ESSAI || (ouverte(n) && (niv === 1 || finie(n, niv - 1)) && (i === 1 || fait(n.id + (i - 1)) >= niv)); };
export const prochaine = () => NUITS.find(n => !finie(n)), prochain = (n, niv = 1) => n.combats.find(c => fait(c.id) < niv);
export const flammes = n => n.combats.filter(c => P.G.hist.f[c.id]).length;
export const indices = () => NUITS.flatMap(n => n.combats.filter(c => c.indice && fait(c.id)).map(c => [n.pays, c.indice]));
export const ouEnEst = () => { const n = prochaine(); return n ? n.n > 5 ? 'Le dernier combat' : `Nuit ${n.n}, ${n.pays.replace(/^L(?=[e’])/, 'l')}` : 'L’aube est revenue'; };

// ------------------------------------------------------------ préparer un combat
const SEUIL = [[0, 0, 0], [1, .55, 300], [2, .2, 700]];           // par niveau : force en plus, part des erreurs gardées, points de vie en plus
export function preparer(id, niv = 1) {           // ce que l'application donne au combat, à garder tel quel dans la sauvegarde
  const c = combat(id), N = nuit(id[0]), [df, kf, dl] = SEUIL[niv - 1]; return { mode: 'histoire', id, niv, nom: c.qui, av: c.av, g: c.av, myth: c.myth || N.myth, diff: Math.min(4, c.f + df), flou: niv > 1 ? c.flou * kf : c.flou, lp: c.lp + dl, terr: c.terr || null, lieu: c.lieu || null, regle: c.regle ? { n: c.regle } : null, boss: c.boss || null, miroir: c.miroir || 0, pret: N.pret || null, special: c.special || null, pv: c.regle === 'barque' ? 1200 : 0, graine: Math.floor(Math.random() * 1e9), avec: [c.av], retour: ['nuit', N.id] };
}

// ------------------------------------------------------------ ce que l'on gagne
const PRIX = { oboles: [0, 26, 32, 38, 44, 50, 150], ambroisie: [0, 1, 1, 2, 2, 3, 10] };
export function gagner(c, gagne, s, { abandon } = {}) {
  const G = P.G, H = G.hist, o = [], K = combat(c.id), N = nuit(c.id[0]), don = (k, n) => { if (!n || abandon) return; if (k === 'carte') P.recevoir(n); else if (k !== 'flammes' && k !== 'fragments') G[k] += n; o.push([k, n]); }; G.stats.combats++;
  if (!gagne) { don('oboles', P.REG.defaite); P.garder(); return { dons: o }; }
  G.stats.victoires++; P.avancer('victoire'); const av = fait(c.id), neuf = av < c.niv, finiAvant = finie(N, c.niv); if (neuf) { H.v[c.id] = c.niv; don('oboles', Math.round(PRIX.oboles[N.n] * [1, 1.5, 2][c.niv - 1])); don('ambroisie', PRIX.ambroisie[N.n] + c.niv - 1); } else don('oboles', 6);
  const defi = DEFI[K.defi], tenu = defi.f(s); if (tenu && !H.f[c.id]) { H.f[c.id] = 1; don('flammes', 1); if (N.combats.length > 1 && flammes(N) === N.combats.length) don('sceaux', 1); }
  if (K.boss && neuf && K.boss !== 'hermes') { const n = H.frag[K.boss] = (H.frag[K.boss] || 0) + 1; don('fragments', 1); if (n === 3) don('carte', K.boss); }
  let nuitFinie = false; if (neuf && c.niv === 1 && !finiAvant && finie(N)) { nuitFinie = true; if (!H.dons[N.id]) { H.dons[N.id] = 1; for (const q of N.cartes) don('carte', q); } }
  P.garder(); return { dons: o, defi: defi.t, tenu, neuf, nuitFinie };
}
