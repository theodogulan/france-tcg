# Vérification du corpus

Point d'étape du 7 décembre 2026 sur `src/data/personnalites.json`. Tous les textes portent `"aRelire": true` : ce document ne remplace pas la relecture humaine demandée par les specs, il dit ce qui a déjà été confronté à une source.

## Ce que les tests garantissent

`src/data/personnalites.test.ts` vérifie à chaque `npm test` :

- les 27 personnalités, dans l'ordre et avec les noms, dates de vie, années d'entrée, familles et gabarits du tableau de `docs/SPECS.md` (le test lit directement le tableau des specs) ;
- la cohérence entre l'année d'entrée, la date de la cérémonie, la date de naissance et la date de décès ;
- des numéros `PAN-année-NOM` uniques, avec l'année d'entrée au Panthéon ;
- `"aRelire": true` sur chaque bio et chaque question, et aussi sur l'état civil, l'accroche, l'anecdote et l'archive ;
- un signalement entièrement « non renseigné » ;
- des bios de trois phrases au plus, 2 questions par personnalité avec 4 choix distincts, bonnes réponses réparties sur les 4 positions ;
- aucun tiret long, aucune mention « République française ».

## Dates d'entrée au Panthéon

Date de la cérémonie, utilisée comme date de délivrance du titre.

| Personnalité | Date retenue | Statut |
| --- | --- | --- |
| Voltaire | 11 juillet 1791 | Vérifiée (chronologie du Panthéon, ac-versailles) |
| Jean-Jacques Rousseau | 11 octobre 1794 (20 vendémiaire an III) | Vérifiée (Archives parlementaires, Persée ; HAL) |
| Victor Hugo | 1er juin 1885 | De mémoire, à vérifier |
| Émile Zola | 4 juin 1908 | De mémoire, à vérifier |
| André Malraux | 23 novembre 1996 | Vérifiée (vie-publique.fr) |
| Alexandre Dumas | 30 novembre 2002 | Vérifiée (vie-publique.fr) |
| Maurice Genevoix | 11 novembre 2020 | De mémoire, à vérifier |
| Louis Braille | 22 juin 1952 | Vérifiée (plaque de l'État citée par le musée Louis Braille). Une page du même musée indique le 21 juin |
| Marie et Pierre Curie | 20 avril 1995 | De mémoire, à vérifier |
| Marc et Simonne Bloch | 23 juin 2026 | Vérifiée (elysee.fr, paris.fr, culture.gouv.fr) |
| Jean Jaurès | 23 novembre 1924 | De mémoire, à vérifier |
| Victor Schœlcher et Félix Éboué | 20 mai 1949 | Vérifiée (ministère des Armées, Mémoire des hommes ; Fondation pour la mémoire de l'esclavage). Chemins de mémoire indique le 19 mai |
| René Cassin | 5 octobre 1987 | De mémoire, à vérifier |
| Jean Monnet | 9 novembre 1988 | De mémoire, à vérifier |
| Simone Veil | 1er juillet 2018 | De mémoire, à vérifier |
| Robert Badinter | 9 octobre 2025 | Vérifiée (paris.fr, info.gouv.fr, elysee.fr) |
| Jean Moulin | 19 décembre 1964 | De mémoire, à vérifier |
| Brossolette, Zay, Tillion, de Gaulle-Anthonioz | 27 mai 2015 | De mémoire, à vérifier |
| Joséphine Baker | 30 novembre 2021 | De mémoire, à vérifier |
| Missak et Mélinée Manouchian | 21 février 2024 | Vérifiée (elysee.fr, culture.gouv.fr) |

## Points à faire trancher par France Titres ou par la relecture

- **Mélinée Manouchian et Simonne Bloch.** Toutes deux entrent au Panthéon aux côtés de leur mari, sans décret de panthéonisation propre (culture.gouv.fr pour Mélinée Manouchian). Elles restent dans le corpus, conformément aux specs.
- **Famille de Simonne Bloch.** Les specs la classent en « Résistance ». Les sources consultées la décrivent surtout comme collaboratrice de recherche de Marc Bloch et bénévole hospitalière. La bio ne lui prête aucun acte de résistance.
- **Entrées sans transfert du corps.** Marc et Simonne Bloch restent inhumés au Bourg-d'Hem (paris.fr), Joséphine Baker à Monaco. Les textes disent « entre au Panthéon », sans préciser.
- **Archives des Légendaires.** 14 personnalités ont un court extrait d'un texte du domaine public ou d'un texte officiel. Les 13 autres (Malraux, Genevoix, Marc Bloch, Éboué, Moulin, Brossolette, Zay, Tillion, de Gaulle-Anthonioz, Baker, Missak et Mélinée Manouchian, Simonne Bloch) n'en ont pas : leurs écrits sont encore protégés (la prolongation de 30 ans pour les auteurs « morts pour la France » couvre plusieurs résistants) ou il n'existe pas de texte officiel évident. Leur verso Légendaire affichera l'anecdote seule.
- **Numéros fictifs.** Quand deux personnalités partagent l'année et le nom, une initiale les distingue : `PAN-1995-CURIE-M` et `PAN-1995-CURIE-P`, `PAN-2026-BLOCH-M` et `PAN-2026-BLOCH-S`, `PAN-2024-MANOUCHIAN-MI` et `PAN-2024-MANOUCHIAN-ME`. Geneviève de Gaulle-Anthonioz porte `PAN-2015-ANTHONIOZ`.
- **État civil.** Les dates et lieux de naissance ont été écrits de mémoire, sauf ceux de Simonne Bloch (14 février 1894, Dieppe), Mélinée Manouchian (13 novembre 1913, Constantinople), Robert Badinter (30 mars 1928, Paris), Marc Bloch (6 juillet 1886, Lyon) et Félix Éboué (26 décembre 1884, Cayenne), confrontés à une source. La qualité de Mélinée Manouchian et de Simonne Bloch est « non renseigné ».
