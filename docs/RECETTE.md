# Recette de la maquette « Panthéon »

Bilan du 7 décembre 2026, après l'étape 9. Les critères sont ceux de `docs/SPECS.md`, repris un par un avec leur preuve.

Commandes de vérification : `npm test` (349 tests Vitest), `npm run build`, puis, serveur de dev lancé, `npm run recette` et les scripts `npm run captures:*` (voir CLAUDE.md). Les captures et les résultats bruts sont dans `captures/`.

## Synthèse

| # | Critère | Statut |
| --- | --- | --- |
| 1 | Pli ouvert en moins de 3 gestes depuis l'accueil | Rempli |
| 2 | Sceau brisé par appui long ou glisser, puis 3 titres retournés un par un | Rempli |
| 3 | 1 000 plis à 70 / 22 / 7 / 1 % à 2 points près, garanties respectées | Rempli, selon l'arbitrage de l'étape 0 |
| 4 | Les 27 personnalités dans l'album, par famille, manquantes en silhouette | Rempli |
| 5 | Bandeau sur chaque titre, aucun élément interdit | Rempli |
| 6 | Fusion vers la version supérieure ; fonte au barème | Rempli |
| 7 | Vente simulée de bout en bout | Rempli |
| 8 | Même vente rejouée à l'identique avec la graine de démo | Rempli |
| 9 | Panneau démo : Légendaire forcée, remise à zéro | Rempli |
| 10 | Progression conservée au rechargement | Rempli |
| 11 | Mouvement réduit, 60 images par seconde, RGAA | Partiellement : à confirmer sur téléphone et par un audit RGAA |

## Preuves

**1. Moins de 3 gestes.** `npm run recette` : 2 gestes, un toucher sur « Ouvrir un pli » depuis l'accueil puis l'appui long sur le sceau. Les touchers suivants servent à révéler les titres un par un, comme le veut la chorégraphie.

**2. Sceau et révélation.** `npm run recette` : rupture après l'appui long d'une seconde, après un glisser (rupture 186 ms après le début du geste), et à la touche Entrée. Puis 3 touchers successifs, chacun suivi d'une étiquette « Nouveau » ou « Doublon », et le bilan. Captures de chaque temps : `captures/ouverture/`.

**3. Probabilités et garanties.** `src/game/tirage.test.ts`, simulation de 1 000 plis avec la graine de démo. Emplacements 1 et 2 : Commune 70,50 %, Illustrée 22,20 %, Holographique 6,15 %, Légendaire 1,15 %. Le 3e titre est toujours au moins Illustré, et jamais plus de 39 plis ne passent sans Légendaire, sur cette graine et sur 20 autres. Un générateur « malchanceux » reçoit sa Légendaire exactement au 40e pli. Les taux sont mesurés sur les emplacements 1 et 2, car la garantie du 3e titre rend 70 / 22 / 7 / 1 impossible sur l'ensemble des titres (arbitrage de l'étape 0, consigné dans CLAUDE.md).

**4. Album.** `src/lib/album.test.ts` : 27 entrées dans 5 familles, silhouettes pour les titres manquants, filtre par version. Captures : `captures/album/1b-album-complet.png`.

**5. Titres conformes.** `src/components/Titre.test.tsx` : les 216 titres (27 personnalités, 4 versions, recto et verso) et les 108 miniatures portent le bandeau « Document fictif · Collection Panthéon », le numéro et « Délivré par le Panthéon ». Aucun ne contient la mention « République française », Marianne, le sigle RF, de bande MRZ, de puce, de photo ou de signature. Le format portrait 63 × 88 est vérifié dans la feuille de style. Le dos commun porte aussi le bandeau. Contrôle visuel : `/#/planche` et `captures/planche/`.

**6. Fusion et fonte.** `src/game/fusion.test.ts` et `src/game/store.test.ts`. Dans le navigateur (`npm run captures:album`) : 3 doublons Commune de Marie Curie donnent une Illustrée (Commune 4 → 1, Illustrée 2 → 3). Une fonte de Commune fait passer le solde de 20 à 25 tampons.

**7. Vente simulée.** `src/game/encheres.test.ts` : offres croissantes d'au moins 10 %, plafonds respectés, prolongation par le joueur et par les enchérisseurs fictifs, adjudication et règlement. Dans le navigateur (`npm run captures:ventes`) : 6 ventes sur 6 prolongées, une vente du joueur adjugée 155 tampons après 5 offres (solde 500 → 655).

**8. Graine de démo.** Tests unitaires (vente seule, salle complète, offres du joueur comprises) et `npm run recette` : deux relances de la salle depuis le panneau, à quelques secondes d'intervalle, donnent les mêmes lots et les mêmes offres, aux mêmes instants relatifs.

**9. Panneau démo.** `npm run recette` : `?demo=1` et 5 appuis sur le logo ouvrent le panneau. « Forcer une Légendaire » donne un pli Commune, Illustrée, Légendaire. La remise à zéro vide la collection (8 → 0 personnalités) et le compteur d'ouvertures (3 → 0), et conserve le mode démo.

**10. Persistance.** `npm run captures:album` : l'état sauvegardé est identique avant et après un rechargement, et l'album affiche toujours 7/27 personnalités et 11/108 versions. Le générateur reprend aussi sa suite exacte (test « reprend la suite des tirages après un rechargement »).

**11. Mouvement réduit, fluidité, accessibilité.**
- Mouvement réduit : rempli. `npm run captures:ouverture -- --reduit` montre des fondus simples, sans retournement 3D, sans tremblement, particules ni rayons.
- Transform et opacity seulement : rempli. Les animations CSS de la page sont lues par script, et toutes n'animent que transform ou opacity. Les mouvements des titres passent par Framer Motion avec les mêmes propriétés. Les particules sont dessinées sur canvas, comme le prévoient les specs.
- 60 images par seconde : à confirmer sur un vrai téléphone. Mesure avec un processeur bridé 4 fois, dans un Chrome sans carte graphique (donc pessimiste) : médiane de 16,7 ms (60 images par seconde), 95e centile de 50 ms, 15 % d'images au-delà de 20 ms. Les images lentes se concentrent au moment de la rupture, masqué par le flash blanc, et pendant les effets Holographique et Légendaire (masques et modes de fusion, coûteux sans carte graphique).
- RGAA : aucune violation automatique (axe-core, WCAG 2.1 A et AA) sur l'accueil, l'album, la fiche, la fusion, le quiz, l'hôtel des ventes, le panneau démo et la scène. Un audit RGAA complet reste à mener : les contrôles automatiques ne couvrent qu'une partie des critères. Le pied de page affiche « Accessibilité : non conforme » tant que cet audit n'est pas fait.

## Restes à faire avant une démo client

- Tester sur téléphone (`npm run dev:https`) : fluidité, vibration sur Android, sons, inclinaison sur iPhone.
- Faire relire tous les contenus marqués `aRelire`, et vérifier les dates notées « de mémoire » dans `docs/VERIFICATIONS.md`.
- Faire valider les gabarits d'époque par France Titres.
- Confirmer les deux réglages par défaut de l'hôtel des ventes (fenêtre de réveil de 15 s, prolongation à 10 s).
- Choisir l'hébergement : la maquette n'est pas publiée, puisque le DSFR est réservé aux sites de l'État (démo en local ou préproduction protégée).
- Optionnel : découper le code par page (le paquet principal pèse 650 Ko, 190 Ko compressés).
