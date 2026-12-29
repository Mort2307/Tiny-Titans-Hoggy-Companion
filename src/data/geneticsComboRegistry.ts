import type { MorphComponent, MorphDefinition } from "./morphs";

/**
 * Recognised combination names used by the genetics calculator and presentation
 * layer. These names are phenotypic/compositional labels, never new loci.
 */
const hognoseNamedCombination = (
  geneId: string,
  name: string,
  components: MorphComponent[],
  aliases: string[] = [],
): MorphDefinition => ({
  geneId,
  name,
  aliases,
  kind: "Combination",
  isGene: false,
  isCombination: true,
  category: "Combination",
  inheritance: "Unknown",
  hetPossible: false,
  verification: "Recognised",
  components,
  description: `Recognised Western Hognose combination: ${name}.`,
  educationalNotes: "This is a phenotype label built from the component loci below, not an independent gene. Recessive components require two copies; Arctic and Conda copy counts describe their one-copy or super forms.",
});

export const calculatorNamedCombinations: MorphDefinition[] = [
  hognoseNamedCombination("snow", "Snow", [
    { morphId: "albino", type: "Gene", copies: 2 },
    { morphId: "axanthic", type: "Gene", copies: 2 },
  ]),
  hognoseNamedCombination("snow-arctic", "Snow Arctic", [
    { morphId: "albino", type: "Gene", copies: 2 },
    { morphId: "axanthic", type: "Gene", copies: 2 },
    { morphId: "arctic", type: "Gene", copies: 1 },
  ]),
  hognoseNamedCombination("snow-antarctic", "Snow Antarctic", [
    { morphId: "albino", type: "Gene", copies: 2 },
    { morphId: "axanthic", type: "Gene", copies: 2 },
    { morphId: "antarctic", type: "Gene", copies: 1 },
  ]),
  hognoseNamedCombination("yeti", "Yeti", [
    { morphId: "albino", type: "Gene", copies: 2 },
    { morphId: "axanthic", type: "Gene", copies: 2 },
    { morphId: "conda", type: "Gene", copies: 1 },
  ], ["Snow Conda"]),
  hognoseNamedCombination("yeti-arctic", "Yeti Arctic", [
    { morphId: "albino", type: "Gene", copies: 2 },
    { morphId: "axanthic", type: "Gene", copies: 2 },
    { morphId: "arctic", type: "Gene", copies: 1 },
    { morphId: "conda", type: "Gene", copies: 1 },
  ], ["Arctic Snow Conda"]),
  hognoseNamedCombination("super-yeti", "Super Yeti", [
    { morphId: "albino", type: "Gene", copies: 2 },
    { morphId: "axanthic", type: "Gene", copies: 2 },
    { morphId: "conda", type: "Gene", copies: 2 },
  ], ["Snow Superconda", "Superconda Snow"]),
  hognoseNamedCombination("super-yeti-arctic", "Super Yeti Arctic", [
    { morphId: "albino", type: "Gene", copies: 2 },
    { morphId: "axanthic", type: "Gene", copies: 2 },
    { morphId: "arctic", type: "Gene", copies: 1 },
    { morphId: "conda", type: "Gene", copies: 2 },
  ], ["Arctic Snow Superconda"]),
  hognoseNamedCombination("avalanche", "Avalanche", [
    { morphId: "albino", type: "Gene", copies: 2 },
    { morphId: "axanthic", type: "Gene", copies: 2 },
    { morphId: "arctic", type: "Gene", copies: 2 },
  ]),
  hognoseNamedCombination("summit", "Summit", [
    { morphId: "albino", type: "Gene", copies: 2 },
    { morphId: "axanthic", type: "Gene", copies: 2 },
    { morphId: "arctic", type: "Gene", copies: 2 },
    { morphId: "conda", type: "Gene", copies: 1 },
  ], ["Superarctic Snow Conda"]),
  hognoseNamedCombination("super-avalanche", "Super Avalanche", [
    { morphId: "albino", type: "Gene", copies: 2 },
    { morphId: "axanthic", type: "Gene", copies: 2 },
    { morphId: "arctic", type: "Gene", copies: 2 },
    { morphId: "conda", type: "Gene", copies: 2 },
  ]),
  hognoseNamedCombination("snow-chocolate", "Snow Chocolate", [
    { morphId: "swiss-chocolate", type: "Gene", copies: 2 },
    { morphId: "albino", type: "Gene", copies: 2 },
    { morphId: "axanthic", type: "Gene", copies: 2 },
  ]),
  hognoseNamedCombination("snow-chocolate-superconda", "Snow Chocolate Superconda", [
    { morphId: "swiss-chocolate", type: "Gene", copies: 2 },
    { morphId: "albino", type: "Gene", copies: 2 },
    { morphId: "axanthic", type: "Gene", copies: 2 },
    { morphId: "conda", type: "Gene", copies: 2 },
  ]),
  {
    geneId: "grey-fog",
    name: "Grey Fog",
    aliases: ["Arctic Conda", "Arctic Anaconda", "Arctic + Conda", "Arctic x Conda"],
    kind: "Combination",
    isGene: false,
    isCombination: true,
    category: "Combination",
    inheritance: "Unknown",
    hetPossible: false,
    verification: "Recognised",
    components: [
      { morphId: "arctic", type: "Gene", copies: 1 },
      { morphId: "conda", type: "Gene", copies: 1 },
    ],
    description: "A recognised combination of Arctic and Anaconda (Conda), commonly known as Grey Fog.",
    educationalNotes: "Grey Fog is not a separate locus: Arctic ×1 + Conda ×1.",
  },
  {
    geneId: "bubs-daddy",
    name: "Bub's Daddy",
    aliases: ["Bubs Daddy", "Bub’s Daddy"],
    kind: "Combination",
    isGene: false,
    isCombination: true,
    category: "Combination",
    inheritance: "Unknown",
    hetPossible: false,
    verification: "Recognised",
    components: [
      { morphId: "albino", type: "Gene", copies: 2 },
      { morphId: "arctic", type: "Gene", copies: 2 },
      { morphId: "conda", type: "Gene", copies: 1 },
    ],
    description: "Albino combined with Super Arctic and Conda.",
    educationalNotes: "Bub's Daddy is not a separate gene: Albino ×2 + Arctic ×2 + Conda ×1.",
  },
  {
    geneId: "super-daddy",
    name: "Super Daddy",
    aliases: ["Super AAA"],
    kind: "Combination",
    isGene: false,
    isCombination: true,
    category: "Combination",
    inheritance: "Unknown",
    hetPossible: false,
    verification: "Recognised",
    components: [
      { morphId: "albino", type: "Gene", copies: 2 },
      { morphId: "arctic", type: "Gene", copies: 2 },
      { morphId: "conda", type: "Gene", copies: 2 },
    ],
    description: "Albino combined with Super Arctic and Super Conda.",
    educationalNotes: "Super Daddy is not a separate gene: Albino ×2 + Arctic ×2 + Conda ×2.",
  },
  {
    geneId: "super-arctic-super-conda",
    name: "Super Arctic Super Conda",
    aliases: ["Superarctic Superconda"],
    kind: "Combination",
    isGene: false,
    isCombination: true,
    category: "Combination",
    inheritance: "Unknown",
    hetPossible: false,
    verification: "Recognised",
    components: [
      { morphId: "arctic", type: "Gene", copies: 2 },
      { morphId: "conda", type: "Gene", copies: 2 },
    ],
    description: "Super Arctic combined with Super Conda.",
    educationalNotes: "This is the direct two-copy/two-copy combination; it is not Super Daddy without Albino.",
  },
  {
    geneId: "moonstone-conda",
    name: "Moonstone Conda",
    aliases: ["Moonbeam", "Superarctic Lavender Conda", "Super Arctic Lavender Conda"],
    kind: "Combination",
    isGene: false,
    isCombination: true,
    category: "Combination",
    inheritance: "Unknown",
    hetPossible: false,
    verification: "Recognised",
    components: [
      { morphId: "arctic", type: "Gene", copies: 2 },
      { morphId: "conda", type: "Gene", copies: 1 },
      { morphId: "lavender", type: "Gene", copies: 2 },
    ],
    description: "Super Arctic combined with Conda and Lavender.",
    educationalNotes: "Moonstone Conda is not a separate locus: Arctic ×2 + Conda ×1 + Lavender ×2.",
  },
  {
    geneId: "grey-fog-lavender",
    name: "Grey Fog Lavender",
    aliases: ["Lavender Grey Fog", "Arctic Conda Lavender"],
    kind: "Combination",
    isGene: false,
    isCombination: true,
    category: "Combination",
    inheritance: "Unknown",
    hetPossible: false,
    verification: "Recognised",
    components: [
      { morphId: "arctic", type: "Gene", copies: 1 },
      { morphId: "conda", type: "Gene", copies: 1 },
      { morphId: "lavender", type: "Gene", copies: 2 },
    ],
    description: "Grey Fog (Arctic and Conda) combined with Lavender.",
    educationalNotes: "Grey Fog Lavender is not a separate locus: Arctic ×1 + Conda ×1 + Lavender ×2.",
  },
  {
    geneId: "aaa",
    name: "AAA",
    aliases: ["Albino Arctic Anaconda", "Albino Arctic Conda"],
    kind: "Combination",
    isGene: false,
    isCombination: true,
    category: "Combination",
    inheritance: "Unknown",
    hetPossible: false,
    verification: "Recognised",
    components: [
      { morphId: "albino", type: "Gene", copies: 2 },
      { morphId: "arctic", type: "Gene", copies: 1 },
      { morphId: "conda", type: "Gene", copies: 1 },
    ],
    description: "Albino combined with Arctic and Conda.",
    educationalNotes: "AAA is a combination name, not an independent locus.",
  },
];

export function normaliseComboName(value: string): string {
  return value.trim().toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, " ");
}

export function findCalculatorNamedCombination(value: string): MorphDefinition | undefined {
  const query = normaliseComboName(value);
  return calculatorNamedCombinations.find((morph) =>
    normaliseComboName(morph.name) === query ||
    morph.aliases?.some((alias) => normaliseComboName(alias) === query),
  );
}

export function componentSignature(components: MorphComponent[]): string {
  const totals = new Map<string, number>();
  for (const component of components) {
    totals.set(component.morphId, (totals.get(component.morphId) ?? 0) + (component.copies ?? 1));
  }
  return [...totals.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([geneId, copies]) => `${geneId}:${copies}`)
    .join("|");
}
