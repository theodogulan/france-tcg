# Specs maquette « Panthéon » : jeu de cartes à collectionner

Dec 7, 2026 · @Guillaume Lanthier

## Contexte et objectif

La maquette doit faire ressentir, en moins de deux minutes de démo, le plaisir d'ouvrir un booster de titres d'identité imaginaires, établis au nom des personnalités du Panthéon dans le style de leur époque. Elle sert à tester l'idée auprès de France Titres (ex-ANTS), pour qui Theodo réalise l'application France Identité.

Principe directeur : **la rareté porte sur la version de la carte, jamais sur la personne.** Chaque personnalité existe en quatre versions (Commune, Illustrée, Holographique, Légendaire). Aucune personnalité ne vaut plus qu'une autre.

Garde-fous non négociables :

- Chaque carte est un pastiche d'époque, jamais un fac-similé : aucun format encore en circulation (CNIe 2021, carte plastifiée 1988-2021, passeport actuel), aucune bande MRZ, aucune reproduction des sécurités réelles, mention « Document fictif » visible sur chaque carte. La carte de 1940 n'est pas utilisée.
- Aucun argent réel : les enchères se font en tampons, une monnaie de jeu qui se gagne uniquement en jouant, sans achat ni revente possible.
- Le jeu vit hors de l'application France Identité : c'est un site autonome.
- Le corpus se limite aux personnes entrées au Panthéon, liste fixée par la République.
- Pas de photos réelles dans la V1 : des portraits stylisés générés en SVG, pour éviter toute question de droits.

## Périmètre

La V1 est un site statique, jouable sur mobile, sans compte ni serveur. La progression est stockée dans le navigateur.

| Dans la maquette | Hors périmètre V1 |
| --- | --- |
| Booster quotidien gratuit et boosters gagnés au quiz | Comptes utilisateurs, synchronisation entre appareils |
| Ouverture animée du pli scellé, révélation de 3 cartes | Échanges, enchères et duels entre vrais joueurs (serveur nécessaire) |
| Album par famille avec cartes manquantes en silhouette | Photos réelles des personnalités |
| Fiche carte avec recto et verso | Quiz « Vrai ou faux titre » sur la fraude documentaire |
| Fusion de doublons et hôtel des ventes simulé (enchérisseurs fictifs, paiement en tampons) | Intégration à France Identité ou à FranceConnect |
| Panneau démo (boosters illimités, forcer une Légendaire, remise à zéro) | Statistiques, analytics, cookies tiers |

Hypothèses : 27 personnalités, contenus rédigés à la main dans un fichier JSON, déploiement sur un hébergeur statique.

## Parcours et écrans

Le moment fort est l'ouverture du pli : le parcours principal y ramène, par le booster du jour ou par un booster gagné au quiz.

&#91;embedded content: parcours principal · 7 écrans, une boucle quiz\]

L'album et l'hôtel des ventes restent accessibles depuis l'accueil à tout moment.

| Écran | Contenu | Interactions clés |
| --- | --- | --- |
| Accueil | Boosters disponibles, solde de tampons, compte à rebours du prochain booster gratuit, progression (x/27 personnalités, x/108 versions) | Ouvrir un booster, lancer un quiz, aller à l'album ou à l'hôtel des ventes |
| Pli scellé | Pli officiel plein écran fermé par un sceau de cire | Appui long ou glisser sur le sceau pour le briser, le pli s'ouvre |
| Révélation | 3 titres face cachée, le plus rare en dernier | Toucher pour retourner chaque titre, badge « Nouveau » ou « Doublon », effet selon la version |
| Album | Grille par famille, silhouettes pour les titres manquants, pastilles des versions possédées | Filtrer par famille et par version, ouvrir une fiche |
| Fiche | Titre en grand format, reflet qui suit l'inclinaison du téléphone ou la souris | Retourner pour voir le verso (biographie, entrée au Panthéon, époque du document), fusionner, mettre en vente |
| Fusion | Récapitulatif des doublons et de la version visée | Confirmer, animation de montée de version |
| Quiz | 4 questions à choix multiple sur les personnalités du corpus | 3 bonnes réponses donnent 1 booster et des tampons, 3 quiz par jour au plus |
| Hôtel des ventes | 3 lots en cours, chacun avec son compte à rebours, la meilleure offre et l'historique des offres | Enchérir en tampons, voir les enchérisseurs fictifs surenchérir, adjudication au coup de marteau |
| Panneau démo | Accessible par `?demo=1` ou 5 appuis sur le logo | Boosters et tampons illimités, forcer une Légendaire au prochain pli, accélérer les enchères, remise à zéro |

## Règles de jeu

Un pli contient 3 titres. La personnalité est tirée au hasard parmi les 27, puis la version selon les probabilités ci-dessous : toutes les personnalités ont donc les mêmes chances.

### Versions et probabilités

| Version | Probabilité par titre | Valeur si fondu (tampons) | Mise à prix aux enchères (tampons) |
| --- | --- | --- | --- |
| Commune | 70 % | 5 | Non vendable |
| Illustrée | 22 % | 15 | Non vendable |
| Holographique | 7 % | 50 | 100 |
| Légendaire | 1 % | Non fondable | 400 |

Deux garanties : le 3e titre de chaque pli est au moins Illustré, et une Légendaire tombe au plus tard au 40e pli.

### Boosters

- 1 pli gratuit par jour (toutes les 2 minutes en mode démo).
- 1 pli gagné par quiz réussi (3 bonnes réponses sur 4), 3 quiz par jour au plus.
- Aucun pli ne s'achète, ni en argent ni en tampons.

### Doublons

- Fusion : 3 doublons d'une même personnalité dans une même version donnent 1 titre de la version supérieure.
- Fonte : un doublon peut être fondu contre des tampons (barème ci-dessus).

### Tampons

Les tampons sont la monnaie de jeu. On en gagne au quiz (20 pour 3 bonnes réponses, 40 pour 4) et en fondant des doublons. Ils servent uniquement à enchérir. Ils ne s'achètent pas, ne se convertissent pas et ne sortent pas du jeu.

### Hôtel des ventes (simulé)

- 3 lots en permanence : des titres Holographiques ou Légendaires proposés par la maison. Le joueur peut aussi mettre en vente ses propres doublons Holographiques ou Légendaires.
- Chaque vente dure 90 secondes (30 en mode démo). Chaque offre doit dépasser la précédente d'au moins 10 %.
- Une offre dans les 10 dernières secondes relance le compte à rebours de 10 secondes, pour faire monter la tension.
- 4 enchérisseurs fictifs animent la salle, avec des pseudos d'époque inventés (par exemple « Le Notaire de Ferney », « Une archiviste du Marais »). Chacun a un plafond tiré entre 0,8 et 1,6 fois la mise à prix et surenchérit à intervalle aléatoire de 3 à 12 secondes tant qu'il n'a pas atteint son plafond.
- À la fin, coup de marteau, « Adjugé ! » et transfert du titre dans l'album du gagnant. Si le joueur vend et qu'un enchérisseur fictif gagne, le joueur reçoit les tampons.
- Le hasard est initialisé avec une graine fixe en mode démo, pour rejouer une vente identique devant le client.

## Design des titres et de l'ouverture

Chaque carte est le titre d'identité imaginaire d'une personnalité, dans le style de son époque. Quatre gabarits couvrent les 27 personnalités ; les quatre versions s'appliquent ensuite par-dessus chaque gabarit.

### Gabarits d'époque

| Gabarit | Période évoquée | Éléments visuels |
| --- | --- | --- |
| Passeport d'Ancien Régime | Avant 1789 | Feuille de papier vergé, texte calligraphié de type « laissez passer », cachet de cire |
| Passeport à signalement | XIXe siècle | Formulaire imprimé avec rubriques de signalement (âge, taille, cheveux, yeux, nez, visage), tampons à l'encre |
| Carte d'avant-guerre | Années 1920 et 1930 | Carte cartonnée pliée, inspirée des cartes préfectorales, photo collée et tampon d'angle. Pour Missak et Mélinée Manouchian, apatrides, une carte d'étranger |
| Carte cartonnée | 1955 à 1988 | Carte nationale cartonnée, champs dactylographiés, timbre fiscal stylisé |

Les choix de gabarit sont à valider avec France Titres, qui connaît l'histoire de ses titres mieux que personne.

### Éléments communs à tous les titres

- Format portrait de carte à collectionner (ratio 63 × 88 mm), jamais le format paysage d'une carte bancaire ou d'identité actuelle.
- Bandeau « Document fictif · Collection Panthéon » toujours lisible.
- Numéro fictif lisible par un humain, par exemple `PAN-1885-HUGO` (année d'entrée au Panthéon + nom).
- Clin d'œil : « Délivré par le Panthéon », avec la date d'entrée au Panthéon comme date de délivrance.
- Portrait stylisé en SVG (médaillon gravé, silhouette et initiales), pas de photo.
- Pas d'imitation de signature manuscrite. Signalement rempli uniquement avec des traits documentés, sinon « non renseigné ».
- Interdits : bande MRZ, puce, Marianne, guillochis ou hologramme copiés des titres réels, mention « République française ».

### Les quatre versions

| Version | Rendu |
| --- | --- |
| Commune | Gabarit en monochrome sépia, papier usé |
| Illustrée | Gabarit en couleur, portrait illustré, fond aux couleurs de la famille |
| Holographique | Reflet irisé de fantaisie (laurier, lettre P) qui suit l'inclinaison du téléphone ou la souris |
| Légendaire | Dorure simulée, bordure animée, verso enrichi d'une archive libre de droits et d'une anecdote |

### Ouverture du pli et animations

L'ouverture est le cœur de la démo : une scène plein écran, hors DSFR, d'environ 4 secondes jusqu'au premier titre, puis la révélation au rythme du joueur. Le pli est une enveloppe crème barrée de la mention « Pli confidentiel · À n'ouvrir que par le destinataire », fermée par un sceau de cire rouge orné d'un P dans une couronne de laurier.

1. **Entrée (0,6 s)** : l'interface s'efface vers un fond sombre, le pli tombe du haut avec un léger rebond et une ombre portée.
2. **Attente** : le pli respire doucement, le sceau scintille, consigne « Maintenez pour briser le sceau ».
3. **Tension (1 s d'appui)** : une jauge circulaire se remplit autour du sceau et le pli tremble de plus en plus fort. Relâcher trop tôt fait retomber la jauge.
4. **Rupture (0,4 s)** : le sceau éclate en 6 à 8 éclats de cire projetés, petit flash blanc, vibration du téléphone.
5. **Ouverture (0,8 s)** : le rabat pivote en 3D et une lumière s'échappe du pli. Sa couleur annonce le meilleur titre du pli : blanche par défaut, irisée s'il contient une Holographique, dorée s'il contient une Légendaire.
6. **Éventail (0,6 s)** : les 3 titres glissent hors du pli et s'étalent en éventail, face cachée, verso commun au motif de laurier.
7. **Révélation** : chaque toucher retourne un titre en 3D (0,5 s), avec un effet propre à sa version.
8. **Bilan** : les 3 titres alignés avec leurs badges « Nouveau » ou « Doublon ». « Ranger dans l'album » les fait voler vers l'icône de l'album, « Ouvrir un autre pli » relance la scène.

| Version | Effet de révélation |
| --- | --- |
| Commune | Retournement simple, bruit de papier |
| Illustrée | Halo bleu et quelques étincelles |
| Holographique | Le titre se soulève, un reflet irisé le balaie puis suit l'inclinaison du téléphone |
| Légendaire | Le titre tremble avant de se retourner, l'écran s'assombrit, rayons dorés, léger ralenti, pluie de paillettes d'or, puis un tampon « Légendaire » s'imprime sur le titre |

Autres animations :

- **Fusion** : les 3 doublons tourbillonnent, se superposent, et un tampon frappe le titre de version supérieure.
- **Hôtel des ventes** : le prix pulse à chaque offre, le compte à rebours passe au rouge dans les 10 dernières secondes, un marteau frappe et « Adjugé ! » s'imprime comme un tampon.
- **Tampons gagnés** : les tampons volent jusqu'au compteur de l'en-tête.

Règles d'animation :

- Bouton « Passer » discret dès la deuxième ouverture.
- Uniquement des transformations et des opacités animées, pour tenir 60 images par seconde sur un téléphone de milieu de gamme.
- Sons désactivés par défaut avec un bouton dans l'en-tête, vibration courte sur Android.
- Avec `prefers-reduced-motion` : fondus simples, sans tremblement ni particules.

### Charte

Deux univers cohabitent. L'interface (en-tête avec bloc-marque, accueil, album, quiz, hôtel des ventes) suit le DSFR. La scène de jeu (pli, révélation, titres) garde son propre univers plein écran : papier, cire, pastiches d'époque, jamais de Marianne ni de bloc-marque sur les titres.

| Élément | Choix |
| --- | --- |
| Fond papier | `#F6F1E7` |
| Encre | `#1E1E2F` |
| Bleu d'accent | `#000091` |
| Rouge cire | `#B3122E` |
| Or | `#C9A227` |
| Titres | Spectral, police éditoriale du DSFR |
| Texte courant | Marianne, fournie par le DSFR (interface) |
| Champs des titres | Machine à écrire (Courier Prime) |

Maquette conçue d'abord pour mobile (375 px de large), contrastes au niveau AA. Le DSFR étant réservé aux sites de l'État, la maquette n'est pas publiée en ligne : démo en local ou sur une préproduction protégée par mot de passe. Une version publique serait portée par France Titres sur son domaine.

## Données et corpus

Tout le contenu tient dans un fichier `src/data/personnalites.json`. La progression du joueur tient dans un objet unique sauvegardé dans le `localStorage`.

### Fiche personnalité

```json
{
  "id": "victor-hugo",
  "nom": "Victor Hugo",
  "vie": "1802-1885",
  "entreePantheon": 1885,
  "famille": "lettres",
  "gabarit": "passeport-signalement",
  "numero": "PAN-1885-HUGO",
  "accroche": "Une phrase qui donne envie de retourner le titre.",
  "bio": "Trois phrases maximum, relues par un humain.",
  "signalement": { "cheveux": "non renseigné", "yeux": "non renseigné" },
  "quiz": [
    { "question": "…", "choix": ["…", "…", "…", "…"], "reponse": 0 }
  ],
  "archive": { "titre": "…", "source": "…", "licence": "domaine public" }
}
```

### État du joueur

```json
{
  "collection": { "victor-hugo": { "commune": 2, "illustree": 1, "holo": 0, "legendaire": 0 } },
  "plisDisponibles": 1,
  "prochainPliGratuit": "2026-12-08T09:00:00Z",
  "tampons": 60,
  "plisDepuisLegendaire": 12,
  "quizDuJour": { "date": "2026-12-07", "joues": 1 },
  "ventes": []
}
```

### Corpus de départ : 27 personnalités

| Personnalité | Vie | Entrée au Panthéon | Famille | Gabarit |
| --- | --- | --- | --- | --- |
| Voltaire | 1694-1778 | 1791 | Lumières | Ancien Régime |
| Jean-Jacques Rousseau | 1712-1778 | 1794 | Lumières | Ancien Régime |
| Victor Hugo | 1802-1885 | 1885 | Lettres | Passeport à signalement |
| Émile Zola | 1840-1902 | 1908 | Lettres | Passeport à signalement |
| André Malraux | 1901-1976 | 1996 | Lettres | Carte cartonnée |
| Alexandre Dumas | 1802-1870 | 2002 | Lettres | Passeport à signalement |
| Maurice Genevoix | 1890-1980 | 2020 | Lettres | Carte cartonnée |
| Louis Braille | 1809-1852 | 1952 | Sciences et savoirs | Passeport à signalement |
| Marie Curie | 1867-1934 | 1995 | Sciences et savoirs | Carte d'avant-guerre |
| Pierre Curie | 1859-1906 | 1995 | Sciences et savoirs | Passeport à signalement |
| Marc Bloch | 1886-1944 | 2026 | Sciences et savoirs | Carte d'avant-guerre |
| Jean Jaurès | 1859-1914 | 1924 | République et droits | Passeport à signalement |
| Victor Schœlcher | 1804-1893 | 1949 | République et droits | Passeport à signalement |
| Félix Éboué | 1884-1944 | 1949 | République et droits | Carte d'avant-guerre |
| René Cassin | 1887-1976 | 1987 | République et droits | Carte cartonnée |
| Jean Monnet | 1888-1979 | 1988 | République et droits | Carte cartonnée |
| Simone Veil | 1927-2017 | 2018 | République et droits | Carte cartonnée |
| Robert Badinter | 1928-2024 | 2025 | République et droits | Carte cartonnée |
| Jean Moulin | 1899-1943 | 1964 | Résistance | Carte d'avant-guerre |
| Pierre Brossolette | 1903-1944 | 2015 | Résistance | Carte d'avant-guerre |
| Jean Zay | 1904-1944 | 2015 | Résistance | Carte d'avant-guerre |
| Germaine Tillion | 1907-2008 | 2015 | Résistance | Carte cartonnée |
| Geneviève de Gaulle-Anthonioz | 1920-2002 | 2015 | Résistance | Carte cartonnée |
| Joséphine Baker | 1906-1975 | 2021 | Résistance | Carte cartonnée |
| Missak Manouchian | 1906-1944 | 2024 | Résistance | Carte d'avant-guerre (étranger) |
| Mélinée Manouchian | 1913-1989 | 2024 | Résistance | Carte d'avant-guerre (étranger) |
| Simonne Bloch | 1894-1944 | 2026 | Résistance | Carte d'avant-guerre |

Dates établies de mémoire, sauf l'entrée de Marc et Simonne Bloch au Panthéon le 23 juin 2026 ([paris.fr](https://www.paris.fr/evenements/assistez-a-la-pantheonisation-de-marc-bloch-113841)). À vérifier avant toute démo client, comme les biographies et les questions de quiz.

## Stack, structure et critères d'acceptation

### Stack

| Besoin | Choix |
| --- | --- |
| Base | Vite, React, TypeScript |
| Style | react-dsfr (@codegouvfr/react-dsfr) pour l'interface, CSS dédié pour la scène de jeu |
| Animations | Framer Motion, plus un petit canvas pour les éclats de cire et les particules |
| État et sauvegarde | Zustand avec persistance dans le `localStorage` |
| Navigation | React Router en mode hash, pour un hébergement statique |
| Polices | Paquets `@fontsource` pour Courier Prime, Marianne et Spectral fournies par le DSFR, aucun appel à un CDN tiers |
| Hasard | Générateur à graine (mulberry32), graine fixe en mode démo |
| Déploiement | Hébergeur statique (Netlify, Vercel ou équivalent) |

### Structure du projet

```text
src/
  data/personnalites.json
  game/        rng.ts, tirage.ts, fusion.ts, encheres.ts, store.ts
  gabarits/    AncienRegime.tsx, PasseportSignalement.tsx, AvantGuerre.tsx, Cartonnee.tsx
  components/  Titre.tsx, Pli.tsx, Revelation.tsx, Lot.tsx, Portrait.tsx
  pages/       Accueil, Ouverture, Album, Fiche, Quiz, HotelDesVentes, Demo
```

La logique de jeu (`game/`) reste indépendante de l'affichage, pour pouvoir la tester et la réutiliser avec un serveur en V2.

### Critères d'acceptation

- [ ] Sur un téléphone, on ouvre un pli en moins de 3 gestes depuis l'accueil.
- [ ] Le sceau se brise avec un appui long ou un glisser, puis les 3 titres se retournent un par un.
- [ ] Sur 1 000 plis simulés, les versions tombent à 70 / 22 / 7 / 1 % à 2 points près, et les deux garanties sont respectées.
- [ ] Les 27 personnalités apparaissent dans l'album, rangées par famille, les manquantes en silhouette.
- [ ] Chaque titre affiche « Document fictif · Collection Panthéon » et aucun élément interdit (MRZ, puce, Marianne, format paysage).
- [ ] La fusion de 3 doublons donne la version supérieure ; la fonte crédite les tampons du barème.
- [ ] Une vente simulée se joue de bout en bout : offres des enchérisseurs fictifs, prolongation dans les 10 dernières secondes, adjudication.
- [ ] Avec la graine de démo, la même vente se rejoue à l'identique.
- [ ] Le panneau démo force une Légendaire au prochain pli et remet tout à zéro.
- [ ] La progression survit à un rechargement de la page.
- [ ] Avec `prefers-reduced-motion`, les animations sont remplacées par des fondus ; sinon elles tiennent 60 images par seconde sur un téléphone de milieu de gamme. L'interface DSFR vise la conformité RGAA.

## Prompt de vibe coding

Coller le prompt ci-dessous dans l'outil, avec ce doc exporté en Markdown en pièce jointe. Construire par étapes : d'abord la logique de jeu et l'ouverture du pli, puis l'album, puis l'hôtel des ventes.

```text
Tu construis une maquette web jouable, mobile d'abord, en français : « Panthéon », un jeu de titres d'identité imaginaires à collectionner. Les specs complètes sont jointes ; en cas de doute, elles font foi.

Concept
- Chaque carte est le titre d'identité imaginaire d'une personnalité entrée au Panthéon, dans le style de son époque (4 gabarits : Ancien Régime, passeport à signalement du XIXe, carte d'avant-guerre, carte cartonnée 1955).
- La rareté porte sur la version du titre (Commune 70 %, Illustrée 22 %, Holographique 7 %, Légendaire 1 %), jamais sur la personne. Personnalité tirée uniformément parmi 27.
- Un pli scellé contient 3 titres. Le 3e est au moins Illustré. Une Légendaire au plus tard au 40e pli.

Écrans : Accueil, Pli scellé (briser le sceau par appui long ou glisser), Révélation (retourner les 3 titres un par un, le plus rare en dernier), Album par famille avec silhouettes, Fiche avec recto et verso, Fusion, Quiz, Hôtel des ventes, Panneau démo (?demo=1).

Économie
- 1 pli gratuit par jour (toutes les 2 minutes en démo), 1 pli par quiz réussi (3/4), 3 quiz par jour.
- 3 doublons identiques donnent la version supérieure. Fonte des doublons en tampons : 5, 15, 50.
- Les tampons se gagnent seulement en jouant et servent seulement à enchérir. Aucun achat, aucune conversion.

Hôtel des ventes simulé
- 3 lots Holographiques ou Légendaires, mises à prix 100 et 400 tampons, durée 90 s (30 s en démo), surenchère minimale 10 %.
- Une offre dans les 10 dernières secondes rajoute 10 secondes.
- 4 enchérisseurs fictifs aux pseudos d'époque inventés, plafond entre 0,8 et 1,6 fois la mise à prix, offre toutes les 3 à 12 secondes.
- Le joueur peut aussi vendre ses doublons Holographiques ou Légendaires.

Règles imposées sur chaque titre
- Format portrait de carte à collectionner (63 x 88), bandeau « Document fictif · Collection Panthéon », numéro fictif du type PAN-1885-HUGO, « Délivré par le Panthéon ».
- Portrait stylisé en SVG, aucune photo, aucune signature imitée.
- Interdits : bande MRZ, puce, Marianne, mention République française, motifs copiés des titres réels, tout format encore en circulation.

Technique : Vite, React, TypeScript, react-dsfr (@codegouvfr/react-dsfr) pour toute l'interface, CSS dédié et Framer Motion pour la scène de jeu, Zustand persist (localStorage), React Router en mode hash, Courier Prime via @fontsource (Marianne et Spectral viennent du DSFR), générateur aléatoire à graine. Aucun backend, aucun appel réseau tiers. Logique de jeu dans src/game, testée avec Vitest (dont une simulation de 1 000 plis).

Deux univers : l'interface suit le DSFR (en-tête avec bloc-marque, accueil, album, quiz, hôtel des ventes). La scène de jeu est plein écran, hors DSFR, dans son propre univers : papier #F6F1E7, encre #1E1E2F, rouge cire #B3122E, or #C9A227. Jamais de Marianne ni de bloc-marque sur les titres.

Ouverture du pli, à soigner en priorité : le pli tombe avec un rebond, on maintient le doigt 1 s sur le sceau (jauge circulaire, pli qui tremble), le sceau éclate en éclats de cire avec un flash et une vibration, le rabat pivote en 3D et laisse échapper une lumière blanche, irisée ou dorée selon le meilleur titre, les 3 titres s'étalent en éventail face cachée, chaque toucher les retourne en 3D. Effets par version : Commune simple, Illustrée halo bleu, Holographique reflet irisé qui suit l'inclinaison, Légendaire écran assombri, rayons dorés, paillettes et tampon « Légendaire ». Animer seulement transform et opacity, viser 60 images par seconde, bouton Passer dès la 2e ouverture, sons coupés par défaut, respecter prefers-reduced-motion.

Contenus : crée src/data/personnalites.json avec les 27 personnalités de la liste jointe. Pour chaque bio et chaque question de quiz, ajoute "aRelire": true. N'invente aucun trait de signalement : écris "non renseigné".

Commence par : 1) la logique de jeu et ses tests, 2) le pli scellé et la révélation, 3) l'album et la fiche, 4) le quiz, 5) l'hôtel des ventes, 6) le panneau démo. Montre-moi le résultat après chaque étape.
```
