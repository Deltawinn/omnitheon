# Omnithéon

Le jeu de cartes des mythes. *Tous les dieux. Un seul Panthéon.*

Bêta 5, 26 décembre 2026 : le premier set, Éclipse Divine, jouable en entier contre l'ordinateur sur un iPhone.

## Ce qu'on peut y faire

- Combattre sur le nouveau plateau avec les 100 cartes, leurs effets, leurs éveils, les 60 Gardiens et les 44 Constellations.
- Commencer sans aucune carte : dix leçons avec le petit Mercure, une carte et un sceau à chaque leçon, puis son premier deck à composer.
- Jouer, en trois onglets : Aventure (Histoire et What If, verrouillés), Combats (Arène, Exécution, Entraînement) et Atelier.
- Monter dans l'Arène : six grades de cinq sous-rangs, de Bois I à Céleste V. Les points d'une victoire dépendent du Panthéon adverse, une défaite en retire toujours. 60 secondes par tour.
- S'entraîner contre les cinq mythologies, en cinq difficultés (Mortel, Roi, Héros, Divin, Céleste), avec un grade en solo à part.
- Jouer l'Exécution : 20 cartes, 1 000 points de vie, six tours chacun, 30 secondes par tour. Dix éclats forment un sceau.
- Faire grandir son Panthéon : dix états, du cercle de pierres à l'Omnithéon.
- Ouvrir les sceaux de Thor, Sekhmet et Pluton, avec la chance exacte de chaque carte. Communes, Rares et Super Rares sortent partout, Ultra Rares et Légendaires seulement dans le sceau de leur royaume.
- Ranger ses cartes dans le Codex, les éveiller, les enchanter, composer ses decks de 40 cartes et leur donner le nom qu'on veut.

Pas encore là : le mode Histoire et What If (donc les objets de Prime), la boutique, les vrais adversaires en ligne. Les emblèmes des cartes sont provisoires, sauf Pluton et Mercure.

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
| `js/partie.js` | La progression, les récompenses, les adversaires, les chances des sceaux |
| `js/tutoriel.js`, `js/guide.js` | Les dix leçons, et Mercure qui montre le geste |
| `js/app.js` | Le démarrage et la mise à l'échelle |
| `js/fx.js`, `js/son.js` | Les effets et les sons, tous dessinés ou synthétisés par le code |
| `art/cartes`, `art/mini` | Les 265 versions des cartes, en grand et en petit |
| `art/ill` | Les illustrations seules, pour la table |
| `art/temple`, `art/rang`, `art/guide` | Les dix états du Panthéon, les trente sous-rangs, les cinq poses de Mercure |

La progression reste dans le navigateur du téléphone. Les prix, durées, taux et récompenses sont des chiffres d'essai, réunis dans `js/partie.js`.

## Crédits

Un jeu imaginé par Andy Mercier. Illustrations de Pluton et de Mercure : Andy Mercier.

Emblèmes provisoires et une partie des pictogrammes : [game-icons.net](https://game-icons.net) (Lorc, Delapouite et contributeurs), licence [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Polices Cinzel, Alegreya, Alegreya Sans et Caesar Dressing : licence SIL Open Font.
