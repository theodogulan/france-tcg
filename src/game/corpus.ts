/**
 * Identifiants des 27 personnalités du corpus, dans l'ordre du tableau des specs.
 * La logique de jeu ne dépend que de ces identifiants ; les contenus vivent dans src/data/personnalites.json,
 * dont un test vérifie qu'il reprend exactement cette liste.
 */
export const IDS_PERSONNALITES = [
  "voltaire",
  "jean-jacques-rousseau",
  "victor-hugo",
  "emile-zola",
  "andre-malraux",
  "alexandre-dumas",
  "maurice-genevoix",
  "louis-braille",
  "marie-curie",
  "pierre-curie",
  "marc-bloch",
  "jean-jaures",
  "victor-schoelcher",
  "felix-eboue",
  "rene-cassin",
  "jean-monnet",
  "simone-veil",
  "robert-badinter",
  "jean-moulin",
  "pierre-brossolette",
  "jean-zay",
  "germaine-tillion",
  "genevieve-de-gaulle-anthonioz",
  "josephine-baker",
  "missak-manouchian",
  "melinee-manouchian",
  "simonne-bloch",
] as const;
