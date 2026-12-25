# Omnithéon

Le jeu de cartes des mythes. *Tous les dieux. Un seul Panthéon.*

Bêta 4, 25 décembre 2026 : le premier set, Éclipse Divine, jouable en entier contre l'ordinateur sur un iPhone.

## Ce qu'on peut y faire

- Combattre sur le nouveau plateau avec les 100 cartes, leurs effets, leurs éveils, les 60 Gardiens et les 44 Constellations.
- Apprendre avec Mercure à la première ouverture : un combat guidé, la visite du temple, puis des leçons à revoir dans Réglages, Tutoriel.
- Monter dans l'Arène : six grades (Bois, Bronze, Argent, Or, Marbre, Céleste), cinq sous-rangs chacun, une récompense à chaque pas, 60 secondes par tour.
- Jouer un Duel : 20 cartes, 1 000 points de vie, six tours chacun, 30 secondes par tour. Dix éclats forment un sceau.
- Faire grandir son temple sur quinze niveaux.
- S'entraîner contre cinq adversaires, en trois difficultés, jouer les cinq Ateliers et l'Arène avec ses six rangs.
- Ouvrir les sceaux de Thor, Sekhmet et Pluton, ranger ses cartes dans le Codex, les éveiller, les enchanter.
- Composer ses decks de 40 cartes et leur donner le nom qu'on veut.
- Faire grandir son temple, du bois à l'anneau.

Pas encore là : le mode Histoire et ses missions « Et si… » (donc les objets de Prime), la boutique, les vrais adversaires en ligne. Les emblèmes des cartes sont provisoires, sauf Pluton et Mercure.

## Le lancer

Aucune installation, aucune dépendance : ce sont des fichiers statiques.

- **En ligne** : importer ce dépôt dans Vercel, sans rien régler. Chaque envoi sur `main` met le jeu à jour.
- **Sur un ordinateur** : `python3 -m http.server` dans le dossier, puis `http://localhost:8000`.
- **Sur l'iPhone** : ouvrir l'adresse dans Safari, puis Partager, « Sur l'écran d'accueil ». Le jeu s'ouvre alors en plein écran et marche hors ligne.

## Comment c'est rangé

| Fichier | Rôle |
| --- | --- |
| `js/moteur.js` | Les règles du combat et l'ordinateur, sans aucun affichage |
| `js/donnees.js` | Les 100 cartes et les 44 Constellations, tirées du catalogue |
| `js/combat.js` | La table, les gestes et la mise en scène |
| `js/ecrans.js` | Tous les autres écrans |
| `js/sceau.js` | L'ouverture d'un sceau |
| `js/partie.js` | La progression, les récompenses, les adversaires, les taux des sceaux |
| `js/app.js` | Le démarrage et la mise à l'échelle |
| `js/fx.js`, `js/son.js` | Les effets et les sons, tous dessinés ou synthétisés par le code |
| `art/cartes`, `art/mini` | Les 265 versions des cartes, en grand et en petit |
| `art/ill` | Les illustrations seules, pour la table |

La progression reste dans le navigateur du téléphone. Les prix, durées, taux et récompenses sont des chiffres d'essai, réunis dans `js/partie.js`.

## Crédits

Un jeu imaginé par Andy Mercier. Illustrations de Pluton et de Mercure : Andy Mercier.

Emblèmes provisoires et une partie des pictogrammes : [game-icons.net](https://game-icons.net) (Lorc, Delapouite et contributeurs), licence [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Polices Cinzel, Alegreya, Alegreya Sans et Caesar Dressing : licence SIL Open Font.
