# Omnithéon

Le jeu de cartes des mythes. *Tous les dieux. Un seul Panthéon.*

Bêta 7, 30 décembre 2026 : le premier set, Éclipse Divine, dans sa version validée, avec le mode Histoire, la Trinité et les nouveaux Rituels, jouable contre l'ordinateur sur un iPhone.

## Ce qu'on peut y faire

- Combattre sur une table ovale propre à chaque royaume, avec des decks de 30 cartes : 85 cartes de sceaux, 5 Rituels, 29 Constellations et 6 rivalités. Les cartes jouables sont entourées d'or.
- Équiper 20 Artefacts, chacun avec un propriétaire légitime et un bonus quand il le porte. Équiper un Artefact fait piocher une carte.
- Poser un Rituel, rejouer un moment du mythe et transformer un Prime en variante What If. La loi de son monde s'impose alors aux deux joueurs.
- Commencer sans aucune carte : huit leçons avec Mercure, huit victoires, un sceau à chaque fois. Ces 40 cartes forment un premier deck.
- Suivre l'Histoire, « Les Cinq Nuits » : 41 combats en cinq nuits et un final, des dialogues, un défi par combat, des boss en deux temps, trois niveaux (Récit, Héros, Céleste). Elle ouvre la Trinité pendant la première nuit, l'Arène à la fin de la deuxième, What If à la fin.
- Jouer la Trinité : trois champions dans une limite de 12, 18 ou 24 étoiles, un choix secret à chaque manche (Vif, Lourd, Garde), un triangle à allumer pour frapper à trois. Une victoire donne un éclat, vingt éclats forment un sceau.
- Monter dans l'Arène : six grades de cinq sous-rangs, de Bois I à Céleste V, 60 secondes par tour. S'entraîner contre les cinq mythologies, en cinq difficultés, avec un grade en solo à part.
- Gagner les objets de Prime dans les missions What If, puis y battre « l'autre » personnage pour obtenir son Rituel.
- Faire grandir son Panthéon (dix états), ouvrir les sceaux de Thor, Sekhmet et Pluton avec la chance exacte de chaque carte, éveiller et enchanter ses cartes.

## Le mode essai

Sur l'écran titre, « Mode essai, tout débloqué » ouvre une autre partie, à part : toutes les cartes, tous les éveils, tous les modes et cinq decks prêts à jouer. La vraie progression n'est jamais touchée, et on y revient par le même bouton ou par les Réglages.

## Ce qui est provisoire

La boutique et les adversaires en ligne ne sont pas là. Les illustrations des personnages et des Territoires sont définitives. Restent provisoires : les emblèmes des 20 Artefacts, les cinq Rituels et leurs cinq variantes (composés à partir des Primes), et tous les chiffres de récompense.

## Le lancer

Aucune installation, aucune dépendance : ce sont des fichiers statiques.

- **En ligne** : importer ce dépôt dans Vercel, sans rien régler. Chaque envoi sur `main` met le jeu à jour.
- **Sur un ordinateur** : `python3 -m http.server` dans le dossier, puis `http://localhost:8000`.
- **Sur l'iPhone** : ouvrir l'adresse dans Safari, puis Partager, « Sur l'écran d'accueil ». Le jeu s'ouvre alors en plein écran et marche hors ligne.

## Comment c'est rangé

| Fichier | Rôle |
| --- | --- |
| `js/moteur.js` | Les règles du combat et l'ordinateur, sans aucun affichage |
| `js/donnees.js` | Les 90 cartes, les cinq variantes What If, les Constellations et les rivalités, tirées du catalogue |
| `js/histoire.js`, `js/recit.js` | Les Cinq Nuits : les combats, les dialogues et les récompenses, puis leurs écrans |
| `js/trinite.js`, `js/trio.js` | La Trinité : les règles et l'adversaire, puis la composition du trio et le duel |
| `js/combat.js` | La table, les gestes et la mise en scène |
| `js/ecrans.js` | Tous les autres écrans |
| `js/sceau.js`, `js/ruban.js` | L'ouverture d'un ou de plusieurs sceaux, le ruban des cartes |
| `js/manier.js` | La carte en main : on l'incline du doigt, avec les reflets selon la rareté |
| `js/partie.js` | La progression, les récompenses, les adversaires, les chances des sceaux |
| `js/tutoriel.js`, `js/guide.js` | Les huit leçons, et Mercure qui montre le geste |
| `js/app.js` | Le démarrage et la mise à l'échelle |
| `js/fx.js`, `js/son.js` | Les effets et les sons, tous dessinés ou synthétisés par le code |
| `art/cartes`, `art/mini` | Les 260 versions des cartes, en grand et en petit |
| `art/ill` | Les illustrations seules, pour la table et les médaillons ; `REG`, dans `js/outils.js`, dit où regarder dans chacune |
| `art/table-*`, `art/fond-*` | La table de chaque royaume, le fond de révélation de chaque rareté |
| `art/temple`, `art/rang`, `art/guide` | Les dix états du Panthéon, les trente sous-rangs, Mercure le guide (d'après la peinture d'Andy Mercier) |

La progression reste dans le navigateur du téléphone. Les prix, durées, taux et récompenses sont des chiffres d'essai, réunis dans `js/partie.js`.

## Crédits

Un jeu imaginé par Andy Mercier. Illustrations des personnages et des Territoires : Andy Mercier.

Emblèmes provisoires et une partie des pictogrammes : [game-icons.net](https://game-icons.net) (Lorc, Delapouite et contributeurs), licence [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Polices Cinzel, Alegreya, Alegreya Sans et Caesar Dressing : licence SIL Open Font.
