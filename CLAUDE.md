# Panthéon : maquette de jeu de titres d'identité imaginaires à collectionner

Maquette web jouable sur mobile, destinée à une démo devant France Titres (ex-ANTS). Chaque carte est le titre d'identité imaginaire d'une personnalité entrée au Panthéon, dans le style de son époque.

## Source de vérité

- Les specs complètes sont dans `docs/SPECS.md`. Les relire avant chaque étape. En cas de doute, elles font foi.
- Si les specs sont muettes ou contradictoires : poser la question à Guillaume, ne jamais deviner.
- Les arbitrages déjà rendus sont consignés dans la section « Décisions » ci-dessous, qui complète les specs.

## Règles non négociables

1. **Pastiche, jamais fac-similé.** Aucun format encore en circulation (CNIe 2021, carte plastifiée 1988-2021, passeport actuel), pas de carte de 1940. Sur un titre : pas de bande MRZ, pas de puce, pas de Marianne, pas de bloc-marque, pas de mention « République française », aucun guillochis, hologramme ou motif copié des titres réels. Format portrait 63 × 88, jamais paysage.
2. **Bandeau « Collection Panthéon »** (ou Héros de BD, France 98) visible et lisible sur chaque titre, dans chaque version. La mention « Document fictif » a été retirée des cartes à la demande de Guillaume (9 décembre 2026) ; le caractère fictif reste porté par « Adresse fictive », « Autorité fictive » et « Champs imaginés pour le jeu ».
3. **Portraits stylisés en SVG.** Aucune photo, aucune signature imitée.
4. **La rareté porte sur la version** (Commune, Illustrée, Holographique, Légendaire), jamais sur la personne. Personnalité tirée uniformément parmi 27.
5. **Aucun argent réel.** Les tampons se gagnent seulement en jouant (quiz, fonte), servent seulement à enchérir, ne s'achètent pas, ne se convertissent pas, ne sortent pas du jeu. Aucun pli ne s'achète.
6. **DSFR pour l'interface uniquement** (react-dsfr : en-tête, accueil, album, fiche, quiz, hôtel des ventes, panneau démo). La scène d'ouverture du pli et les titres sont plein écran, hors DSFR, avec leur propre CSS.
7. **Aucun backend, aucun appel réseau tiers, aucun tracker, aucun cookie tiers.** Polices servies localement (DSFR et `@fontsource`), aucun CDN.
8. **Contenus.** Chaque bio et chaque question de quiz porte `"aRelire": true`. Aucun trait de signalement inventé : écrire « non renseigné ».
9. **Interface en français.**
10. **Ne pas publier en ligne.** Le DSFR est réservé aux sites de l'État : démo en local ou sur une préproduction protégée par mot de passe.

## Conventions

- Rédaction : français, pas de demi-cadratin ni de tiret cadratin comme ponctuation (virgules, points ou phrases séparées), pas d'écriture inclusive.
- Vocabulaire du code aligné sur les specs : `pli`, `titre`, `version`, `tirage`, `fusion`, `fonte`, `tampons`, `enchere`, `lot`.
- Versions : identifiants `commune`, `illustree`, `holo`, `legendaire`.
- `src/game/` est de la logique pure : aucun import de React ni du DOM. Le hasard (générateur mulberry32) et l'horloge sont injectés en paramètre, pour des tests déterministes et une réutilisation côté serveur en V2.
- Animations : uniquement `transform` et `opacity` (le canvas est autorisé pour les éclats de cire et les particules). Viser 60 images par seconde sur un téléphone de milieu de gamme. Avec `prefers-reduced-motion` : fondus simples, sans tremblement ni particules.
- Aucun son dans l'ouverture du booster (ni bouton de son). Ailleurs, sons coupés par défaut et activables depuis la barre de partie, générés en Web Audio (aucun fichier son tiers). Vibration courte via `navigator.vibrate` quand le navigateur la propose (Android).
- Mobile d'abord : référence 375 px de large. Contrastes AA. Interface DSFR visant le RGAA.
- Mode démo : `?demo=1` (avant ou après le `#`) ou 5 appuis sur le logo ouvrent le panneau `/#/demo`. Activer le mode démo remet le hasard sur la graine fixe 1885. En mode démo, chaque rechargement de la page remet au moins un booster à ouvrir (`merge` du `persist` dans `store.ts`).

## Stack

| Besoin | Choix |
| --- | --- |
| Base | Vite, React, TypeScript |
| Interface | `@codegouvfr/react-dsfr` |
| Scène de jeu | CSS dédié, Framer Motion, petit canvas pour les particules |
| État et sauvegarde | Zustand avec `persist` dans le `localStorage` |
| Navigation | React Router en mode hash |
| Polices | Marianne et Spectral fournies par le DSFR, Courier Prime via `@fontsource/courier-prime` |
| Hasard | mulberry32 à graine, graine fixe en mode démo |
| Tests | Vitest (logique), Playwright (captures à 375 px avec le Chrome système `/usr/bin/google-chrome`) |

## Structure

```text
docs/SPECS.md                 specs de référence
src/data/personnalites.json   les 27 personnalités
src/game/                     rng.ts, tirage.ts, fusion.ts, encheres.ts, quiz.ts, store.ts (+ *.test.ts)
src/gabarits/                 AncienRegime.tsx, PasseportSignalement.tsx, AvantGuerre.tsx, Cartonnee.tsx
src/components/               Titre.tsx, Pli.tsx, Revelation.tsx, Lot.tsx, Portrait.tsx
src/pages/                    Accueil, Ouverture, Album, Fiche, Fusion, Quiz, HotelDesVentes, Demo, Planche
scripts/captures.mjs          captures Playwright à 375 px dans captures/
```

## Commandes

Disponibles à partir de l'étape 1.

| Commande | Rôle |
| --- | --- |
| `npm install` | Installe les dépendances et copie les ressources statiques du DSFR |
| `npm run dev` | Serveur de développement sur `http://localhost:5173` (régénère d'abord la feuille des icônes DSFR utilisées : après l'ajout d'une icône, relancer `npm run dev` ou `npx react-dsfr update-icons`) |
| `npm run dev:https` | Serveur de dev en HTTPS auto-signé, ouvert au réseau local (démo sur téléphone, inclinaison sur iPhone) |
| `npm run build` | Vérification TypeScript puis build de production dans `dist/` |
| `npm test` | Tests Vitest, une passe |
| `npm run test:watch` | Tests Vitest en continu |
| `npm run captures` | Captures Playwright à 375 px des pages clés dans `captures/`, avec contrôle des débordements, erreurs de console et requêtes tierces (serveur de dev lancé) |
| `npm run captures:planche` | Planche des gabarits section par section, titres en grand, détection des débordements |
| `npm run captures:album` | Album, fiche recto et verso, fonte et fusion sur une collection préparée ; vérifie la persistance après rechargement |
| `npm run captures:quiz` | Trois quiz joués (3/4, 4/4, 0/4) avec les bonnes réponses lues dans le JSON, puis contrôle du quota de 3 par jour |
| `npm run captures:ventes` | Hôtel des ventes en mode démo (ventes de 30 s) : offre du joueur, dernières secondes, marteau, vente d'un doublon |
| `npm run recette` | Recette de bout en bout : panneau démo, gestes du sceau, Légendaire forcée, salle rejouée, remise à zéro, axe-core, fluidité processeur bridé (résultats dans `captures/recette/`, bilan dans `docs/RECETTE.md`) |
| `npm run captures:ouverture` | Déroule la scène d'ouverture et capture les 8 temps ; `-- --reduit` pour le mouvement réduit, `-- --graine=1` pour un pli Holographique sans Légendaire forcée |

## Méthode de travail

- Une étape = un commit. S'arrêter à la fin de chaque étape pour montrer le résultat et attendre le feu vert.
- À chaque étape : `npm run build` et `npm test` passent.
- À partir de l'étape 4 : lancer le serveur de dev, prendre les captures à 375 px, les regarder soi-même et signaler tout ce qui déborde, se chevauche ou contredit les règles non négociables.
- À la fin : reprendre les critères d'acceptation des specs un par un, avec la preuve pour chacun.
- Messages de commit en français : `Étape N : résumé`.

## Décisions

Arbitrages rendus par Guillaume en complément des specs. À compléter au fil des réponses.

Défauts proposés à l'étape 0 et acceptés par Guillaume le 7 décembre 2026 :

- **Probabilités et garanties.** Les taux 70 / 22 / 7 / 1 % s'appliquent aux emplacements 1 et 2 du pli. L'emplacement 3 est tiré parmi Illustrée, Holographique et Légendaire avec les mêmes poids renormalisés (22/30, 7/30, 1/30). La garantie « Légendaire au plus tard au 40e pli » force une Légendaire sur l'emplacement 3 quand `plisDepuisLegendaire` atteint 39. Le test des 1 000 plis mesure les taux sur les emplacements 1 et 2, et vérifie les garanties à part. L'appli affiche les chances réelles par pli.
- **Archive des Légendaires.** Extrait de texte du domaine public avec sa source, aucune image.
- **Hôtel des ventes.** Lots de la maison : 2 Holographiques et 1 Légendaire, renouvelés à l'adjudication. Les lots du joueur s'ajoutent aux 3 lots de la maison. Un lot sans offre retourne dans l'album du vendeur. La première offre vaut au moins la mise à prix, chaque offre suivante au moins 110 % de la précédente (arrondi à l'entier supérieur).
- **Fusion.** Un doublon est un exemplaire au-delà du premier : il faut 4 exemplaires d'une même version pour en fusionner 3 et garder le titre. La fusion Holographique vers Légendaire est autorisée. La fonte ne touche jamais le dernier exemplaire.
- **Pli gratuit.** Non cumulable (un seul pli gratuit en attente au maximum), disponible 24 heures après l'ouverture du précédent (2 minutes en mode démo). Le mode démo lève la limite de 3 quiz par jour.
- **Livraison.** Le code vit dans l'espace de travail cloud, une archive est envoyée à Guillaume à chaque étape.
- **Démo sur téléphone.** Serveur de dev en HTTPS auto-signé sur le réseau local (`npm run dev:https`). Si l'inclinaison n'est pas disponible ou refusée, le reflet suit le doigt ou la souris.

Réglages par défaut appliqués à l'étape 8, faute de réponse (à confirmer par Guillaume) :

- **Prolongation.** Les specs disent « relance le compte à rebours de 10 secondes » (règles) et « rajoute 10 secondes » (prompt). Retenu : une offre dans les 10 dernières secondes ramène le compte à rebours à 10 secondes (lecture de la section des règles, qui fait foi).
- **Salle trop tôt silencieuse.** À la lettre, les enchérisseurs fictifs épuisent leurs plafonds en 11 s en médiane sur une vente de 90 s. Retenu : un enchérisseur tiré au sort ouvre la vente, les trois autres n'entrent en jeu que dans les 15 dernières secondes (`ENCHERES.reveilMs`). La fenêtre de 30 s proposée d'abord ne donnait une offre de dernière minute que dans 2 % des ventes ; 15 s en donne 91 %.

Collection « Héros de BD » (branche `collection-bd`, prototype du 7 décembre 2026) :

- 15 héros : 9 personnages du domaine public dans leur version d'origine (Bécassine, Croquignol, Filochard, Ribouldingue, Bibi Fricotin, Agénor Fenouillard, le sapeur Camember, le savant Cosinus, Gédéon), auteurs crédités et statut justifié dans `heros.json`, et 6 héros inventés. Aucun personnage sous droits, aucune reprise récente, aucun dessin d'origine reproduit (portraits génériques).
- Carte qui s'inspire de l'allure d'un titre moderne sans en reprendre aucun élément (portrait, pas de bandes tricolores, de Marianne, de « République française », de puce, de portrait fantôme ni de libellés bilingues).
- La bande pseudo-MRZ humoristique a été retirée (réorientation « documents fictifs plus crédibles ») : plus aucune bande MRZ, y compris pour les Héros de BD. La devise du héros figure au verso.

Autres faits établis :

- Corpus : l'entrée de Marc et Simonne Bloch (née Vidal, 1894-1944) au Panthéon le 23 juin 2026 est confirmée par des sources officielles (elysee.fr, culture.gouv.fr, paris.fr).

## Version hébergée
- `npm run build:heberge` produit `dist-heberge/` (chemins relatifs). Sans bloc-marque « République Française » ni Marianne ni favicon de l'État (retirée de `index.html` au build), pour qu'une page en ligne ne passe pas pour un site officiel.
- GitHub Pages : `.github/workflows/pages.yml` teste, construit la version hébergée et la publie à chaque push sur `main`.
- Publiée en page privée sur claude.ai (artefact), partage à la main par Guillaume.

## Collections jouables
- Deux collections : Panthéon et Héros de BD, choisies sur l'accueil (SegmentedControl). Le choix est gardé sous `pantheon-collection`.
- `src/collections/registre.tsx` décrit chaque collection (identifiants, noms, familles d'album, carte, questions, textes). Les pages passent par `Carte`, `useCollection`, `collectionActive` et ne lisent plus le corpus Panthéon en direct.
- Un magasin par collection (`pantheon-jeu`, `pantheon-jeu-bd`) : les parties ne se mélangent pas. Le mode démo et le son suivent d'une collection à l'autre. Changer de collection remonte l'application (`key`).
- Enchères mêlées : les lots de la maison viennent des trois collections (chacune a la même chance), et les doublons Holographiques et Légendaires de toutes les collections sont vendables. Chaque carte gagnée, rendue (invendu) ou mise en vente passe par l'album de sa propre collection (`ailleurs` / `AutresCollectionsVentes` dans `store.ts`, `ventesMelees` dans `src/state/jeu.ts`). Filtre par collection sur `/ventes`. La fiche d'un lot ne s'ouvre que pour une carte de la collection affichée.
- Quiz mêlé, quelle que soit la collection affichée : les 4 questions portent sur les trois collections (Panthéon, Héros de BD, France 98), chacune ayant la même chance d'être interrogée, sur 4 personnages différents (un joueur de France 98 compte une fois malgré ses deux documents). `commencerQuiz` dans `src/state/jeu.ts`, `tirerQuestions(..., groupes)` dans `src/game/quiz.ts`. Récompenses, quota et mémoire des questions vues restent ceux de la partie active.
- Quiz BD généré à partir des champs des cartes (créateur et année pour les pionniers, signe distinctif et atout pour les héros inventés), `aRelire: true`.

## France TCG (nom du service)
- Booster mêlé, quelle que soit la collection affichée : au moins une des 3 cartes vient d'une autre collection (Panthéon, Héros de BD ou France 98, la collection active exclue ; chaque autre collection a la même chance d'être tirée, quelle que soit sa taille ; une carte tirée au hasard est remplacée, même version), rangée dans l'album de sa collection (`ouvrirBooster` dans `src/state/jeu.ts`, `MelangeBooster` dans `store.ts`). `Carte` et `nomDe` du registre retrouvent la collection par l'identifiant de la carte.
- Le service s'appelle « France TCG » (en-tête, titre de page, pied). Les collections gardent leur nom : Panthéon, Héros de BD.
- Vocabulaire de l'interface : « booster » (et plus « pli »), « carte » (et plus « titre ») dans les textes génériques. Les identifiants de code (`plisDisponibles`, `ouvrirPli`…) ne changent pas, pour ne pas casser les sauvegardes.
- Accueil : titre « Jouez. Ouvrez. Collectionnez. », une seule action principale selon l'état (premier booster, booster ouvrable, quiz jouable, sinon « Voir ma collection » avec le prochain booster offert), quotas du quiz en texte hors des boutons, puis « Mes collections » (progression principale en personnages, version en secondaire, un seul bouton « Voir ma collection » par collection, qui ouvre l'album sur celle-ci). Navigation : Accueil, Ma collection (`/album`), Quiz, Enchères (`/ventes`). Les compteurs de la barre sous l'en-tête sont masqués sur l'accueil.
- Ouverture : booster scellé aux couleurs de France TCG, le même pour toutes les collections (`src/components/Booster.tsx`) : bandes obliques bleu, blanc, rouge, logo sobre France TCG (`LogoFranceTCG.tsx` : une carte bleu nuit à filet doré et trait rouge, nom sur une ligne). Aucune mention de la collection sur le sachet. Ni drapeau, ni Marianne, ni élément de l'identité de l'État. On glisse le doigt le long des pointillés sur 70 % de la largeur ; lâché avant, la bande se recolle. Entrée ou Espace au clavier. La bande s'arrache, la lumière sort par le haut, les cartes sortent du sachet puis passent en éventail. Dos des cartes générique France TCG, le même pour les deux collections (`Dos` dans `Titre.tsx`, bandeau « Document fictif · France TCG »), donc toute la séquence d'ouverture est sans marque de collection jusqu'au retournement. Mouvement réduit : fondus, flèche d'indice fixe.

## Cartes : hiérarchie et états

- Direction « documents fictifs crédibles » : le recto est un document administratif sobre (composition de `src/gabarits/communs.tsx` : en-tête « DOCUMENT FICTIF · COLLECTION … » lisible, photo d'identité, rubriques via `Rubrique` qui masque toute information absente, sceau, numéro). Pas de bulles, pas de grands titres expressifs, ni dates, signatures ou biographies inventées. La rareté et les états (« Nouvelle carte », « Déjà obtenue ») sont hors du document (étiquettes sous la carte, légende d'album), la rareté ne se lisant sur la carte que par une finition de cadre discrète. Texte sélectionnable.
- Sans portrait fourni, la carte montre un emplacement provisoire (« Effigie à graver » pour le Panthéon, « Portrait à dessiner » pour les héros de BD). Pour intégrer un vrai portrait : renseigner `portrait` (fichier local, SVG ou image) sur la personnalité ou le héros. Aucune image externe.
- Textes des héros de BD : « Créateur », genre et « 1re apparition » séparés, devise jamais présentée comme citation authentique, aucune biographie inventée.
- L'état de collection n'est jamais sur la carte : étiquette sous la carte, « Nouvelle carte », « Déjà obtenue » ou « Déjà obtenue · ×N » (`libelleEtat` dans `Revelation.tsx`, quantités calculées dans `Ouverture.tsx`).


## Permis de conduire (type de document)

- Trois axes distincts : la collection (Panthéon, Héros de BD), le type de document (`TYPES_DOCUMENT` dans `src/data/documents.ts` : carte d'identité, permis de conduire) et la rareté (les 4 versions). Un permis n'est pas une rareté.
- Composant réutilisable `src/collections/permis/Permis.tsx` (props `collection`, `ref_`, `version`, `miniature`, champs). Même format 63 × 88, finition de rareté discrète, numéro (`…/P`) et portrait que les cartes du personnage ; la rareté n'est pas écrite sur le document. Panthéon en rose poudré, BD en à-plats et contours épais.
- Trois champs fictifs courts (« Véhicule favori », « Destination », « Spécialité au volant »), toujours renseignés, avec la mention « Champs imaginés pour le jeu ». Jamais de permis ni d'habitude de conduite attribués à une personnalité sur la foi d'une source.
- Aucune règle d'obtention : les permis ne sortent pas des boosters, n'entrent ni dans les totaux ni dans la progression, et les sauvegardes sont inchangées. Seuls des exemples isolés (`PERMIS_DEMO`) sont montrés sur `/#/planche`.
- Ma collection : sélecteur Panthéon / Héros de BD avec la progression de chacune (les boosters mêlent les deux collections), filtre « Origine » pour la BD.
- Logo France TCG fourni par le client : `src/assets/logo-france-tcg.png` (fond détouré), affiché sur la face du booster. L'emblème SVG (`LogoFranceTCG.tsx`) reste dans l'en-tête ; le dos des cartes affiche le logo sur une plaque claire.

## Collection France 98 (22 joueurs, deux documents chacun)

- Exception demandée par Guillaume aux règles 1 (format portrait, pas de bandes tricolores) pour cette collection seulement : carte d'identité de collection horizontale (rapport 856/540) et page d'identité de passeport (125/88), avec un filet tricolore mesuré. Restent interdits : MRZ, puce, Marianne, « République française », guillochis, code-barres, signature, numéro de titre officiel, date de délivrance. Mention « DOCUMENT FICTIF · COLLECTION FRANCE 98 » lisible sur chaque document.
- Données dans `src/collections/france98/joueurs.json` (sources listées dans le fichier et sur la vue détaillée). Numéros confirmés par les feuilles de match FIFA ; dates, postes et clubs recoupés entre Wikipédia et thesoccerworldcups.com. Club de Bernard Lama à confirmer (champ `aVerifier`). Ne jamais inventer une donnée non vérifiée.
- Un identifiant du jeu = un document de base : `f98-<joueur>-cni` ou `f98-<joueur>-passeport` (44). Les variantes sont les 4 raretés existantes. Progression : `progressionF98` (joueurs découverts X/22, documents obtenus Y/44, variantes Z/176 à part). Sauvegarde sous la clé `pantheon-jeu-f98` ; les clés existantes ne changent pas.
- Composants : `Documents98.tsx` (documents, couverture, pochette portrait pour les emplacements verticaux), `PageFrance98.tsx` (vue `/france-98`, consultation sans changer la collection de jeu, bouton « Choisir cette collection »), `PlancheF98.tsx` (`/planche-f98`, contrôle visuel).
- Portraits : sans `portrait` (fichier local), emplacement provisoire (silhouette, « photo à venir »). Aucun portrait réel n'est fourni.
- Obtention : France 98 suit les règles existantes quand elle est la collection choisie (booster = 2 documents de France 98 au moins, plus au moins une carte du Panthéon). Elle est aussi mêlée aux boosters du Panthéon et des Héros de BD (une carte France 98 peut sortir, rangée dans son album).

## Adresses fictives

Chaque personnage (Panthéon, Héros de BD, France 98) porte une `adresse: { voie, commune }` dans ses données (`personnalites.json`, `heros.json`, `joueurs.json`), jamais générée au rendu. Elle est affichée sous le libellé « Adresse fictive », sur deux lignes, sur tous ses documents et variantes (cartes, passeports, permis ; la miniature d'album ne l'affiche pas). Voies et communes sont inventées, sans code postal ni adresse réelle. Ne pas ajouter d'autre donnée personnelle fictive. Les sauvegardes ne contiennent que des identifiants et des versions : aucune migration n'est nécessaire. Type et libellé : `src/data/adresse.ts`.
