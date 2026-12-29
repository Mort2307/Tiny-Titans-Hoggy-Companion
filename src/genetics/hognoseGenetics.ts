import type { CombinationDefinition, GeneticsDatabase, LocusDefinition } from "./geneticsModel.ts";

const species = "Heterodon nasicus";
const evidence = (claim: string, confidence: "high" | "moderate" | "limited" | "unresolved" = "moderate") => [{
  sourceType: "specialist_database" as const,
  claim,
  confidence,
  source: "https://www.hognose-morphs.com/morphs/all",
  note: "Named combinations remain phenotype labels; the underlying loci are modelled separately. Hognose Hub is used as a secondary cross-check for component genetics.",
}, {
  sourceType: "specialist_database" as const,
  claim: "Western Hognose component genetics cross-check.",
  confidence,
  source: "https://hognosehub.com/genetics-lab/guide",
}];

const recessive = (id: string, name: string, aliases: string[] = []): LocusDefinition => ({
  id: `heterodon-nasicus-${id}`,
  species,
  name,
  inheritance: "recessive",
  alleles: [{ id: "wild", name: "Wild type", isWildType: true }, { id, name, aliases, phenotype: name }],
  superStatus: "not_applicable",
  evidence: evidence(`${name} is modelled as a recessive Western Hognose trait.`),
});

const dominant = (id: string, name: string, aliases: string[] = []): LocusDefinition => ({
  id: `heterodon-nasicus-${id}`,
  species,
  name,
  inheritance: "dominant",
  alleles: [{ id: "wild", name: "Wild type", isWildType: true }, { id, name, aliases, phenotype: name }],
  superStatus: "not_applicable",
  evidence: evidence(`${name} is listed as a dominant Western Hognose trait.`),
});

const arcticAntarctic: LocusDefinition = {
  id: "heterodon-nasicus-arctic-antarctic",
  species,
  name: "Arctic / Antarctic",
  inheritance: "allelic",
  alleles: [
    { id: "wild", name: "Wild type", isWildType: true },
    { id: "arctic", name: "Arctic", phenotype: "Arctic" },
    { id: "antarctic", name: "Antarctic", phenotype: "Antarctic" },
  ],
  superStatus: "supported",
  superAlleleId: "arctic",
  evidence: evidence("Arctic and Antarctic are represented as alleles of the same locus; Arctic/Antarctic is a compound heterozygous expression rather than two independent loci.", "high"),
  notes: "Arctic x2 is Superarctic. Antarctic x2 is Superantarctic. Arctic/Antarctic is compound heterozygous.",
};

const conda: LocusDefinition = {
  id: "heterodon-nasicus-conda",
  species,
  name: "Conda / Anaconda",
  inheritance: "incomplete_dominant",
  alleles: [
    { id: "wild", name: "Wild type", isWildType: true },
    { id: "conda", name: "Conda", aliases: ["Anaconda"], phenotype: "Conda" },
  ],
  superStatus: "supported",
  superAlleleId: "conda",
  evidence: evidence("Conda/Anaconda is an incomplete-dominant Western Hognose pattern-reduction mutation. One copy is Conda/Anaconda; two copies are Superconda.", "high"),
  notes: "Conda and Anaconda are lookup aliases for the same locus. Superconda is the two-copy state.",
};

const loci: LocusDefinition[] = [
  recessive("albino", "Albino", ["Amelanistic", "Amel"]),
  recessive("axanthic", "Axanthic", ["Anery", "Anerythristic"]),
  { ...recessive("caramel", "Caramel"), notes: "Traditional Caramel locus label; competing Frost/Hypo nomenclature and reported linkage mean joint Caramel–Hypo odds are withheld.", evidence: [...evidence("Traditional recessive Caramel classification."), { sourceType: "documented_breeder", confidence: "limited", source: "https://graymatterreptile.com/en/blogs/journal/%E5%9F%BA%E5%9B%A0%E9%80%A3%E9%8E%96-%E9%97%9C%E6%96%BC%E7%B3%96%E9%9C%9C-%E6%B5%B7%E6%B3%A2-%E7%84%A6%E7%B3%96%E5%BD%BC%E4%B9%8B%E9%96%93%E7%9A%84%E9%97%9C%E4%BF%82", claim: "Reports linkage and competing Caramel/Frost naming." }] },
  { ...recessive("desert", "Desert"), evidence: [{ sourceType: "documented_breeder", confidence: "high", source: "https://geckosetc.com/desert-western-hognose/", claim: "Originator reports 2025 recessive breeding results and Desert combinations." }] },
  recessive("evans-hypo", "Evan's Hypo", ["Evans Hypo", "Evan’s Hypo", "evan-s-hypo", "Dutch Hypo", "dutch-hypo", "True Hypo", "true-hypo", "Hypo"]),
  recessive("lavender", "Lavender", ["Lav"]),
  recessive("leucistic", "Leucistic", ["Lucy"]),
  { ...recessive("pink-pastel-albino", "Pink Pastel Albino", ["PPA"]), evidence: [...evidence("Pink Pastel Albino is distinct from the selectively bred Pink Pastel label."), { sourceType: "documented_breeder", confidence: "moderate", source: "https://www.reptifit.nl/en/available/western-hognose-snake-pink-pastel-albino/", claim: "Breeder describes Pink Pastel Albino as a distinct recessive albino form." }] },
  recessive("pistachio", "Pistachio"),
  recessive("sable", "Sable"),
  recessive("swiss-chocolate", "Swiss Chocolate", ["Swiss Choc", "Chocolate"]),
  recessive("toffeebelly", "Toffeebelly", ["Toffee Belly", "Toffee"]),
  dominant("cinnamon", "Cinnamon"),
  dominant("skullface", "Skullface"),
  arcticAntarctic,
  conda,
];

const namedCombination = (
  id: string,
  name: string,
  components: NonNullable<CombinationDefinition["components"]>,
  aliases: string[] = [],
): CombinationDefinition => ({
  id: `heterodon-nasicus-${id}`,
  species,
  name,
  ...(aliases.length ? { aliases } : {}),
  componentLocusIds: [...new Set(components.map((component) => component.locusId))],
  components,
  status: "recognised",
  evidence: evidence(
    `${name} is recorded as a Western Hognose combination built from its listed component alleles: ${components.map((component) => `${component.alleleId} x${component.copies ?? 1}`).join(" + ")}.`,
    "moderate",
  ),
});

const snowBase: NonNullable<CombinationDefinition["components"]> = [
  { locusId: "heterodon-nasicus-albino", alleleId: "albino", copies: 2 },
  { locusId: "heterodon-nasicus-axanthic", alleleId: "axanthic", copies: 2 },
];
const arcticOne = { locusId: arcticAntarctic.id, alleleId: "arctic", copies: 1 as const };
const arcticTwo = { locusId: arcticAntarctic.id, alleleId: "arctic", copies: 2 as const };
const antarcticOne = { locusId: arcticAntarctic.id, alleleId: "antarctic", copies: 1 as const };
const condaOne = { locusId: conda.id, alleleId: "conda", copies: 1 as const };
const condaTwo = { locusId: conda.id, alleleId: "conda", copies: 2 as const };

const snowFamilyCombinations: CombinationDefinition[] = [
  namedCombination("snow", "Snow", [...snowBase]),
  namedCombination("snow-arctic", "Snow Arctic", [...snowBase, arcticOne]),
  namedCombination("snow-antarctic", "Snow Antarctic", [...snowBase, antarcticOne]),
  namedCombination("yeti", "Yeti", [...snowBase, condaOne], ["Snow Conda"]),
  namedCombination("yeti-arctic", "Yeti Arctic", [...snowBase, arcticOne, condaOne], ["Arctic Snow Conda"]),
  namedCombination("super-yeti", "Super Yeti", [...snowBase, condaTwo], ["Snow Superconda", "Superconda Snow"]),
  namedCombination("super-yeti-arctic", "Super Yeti Arctic", [...snowBase, arcticOne, condaTwo], ["Arctic Snow Superconda"]),
  namedCombination("avalanche", "Avalanche", [...snowBase, arcticTwo]),
  namedCombination("summit", "Summit", [...snowBase, arcticTwo, condaOne], ["Superarctic Snow Conda"]),
  namedCombination("super-avalanche", "Super Avalanche", [...snowBase, arcticTwo, condaTwo]),
  namedCombination("snow-chocolate", "Snow Chocolate", [
    { locusId: "heterodon-nasicus-swiss-chocolate", alleleId: "swiss-chocolate", copies: 2 },
    ...snowBase,
  ]),
  namedCombination("snow-chocolate-superconda", "Snow Chocolate Superconda", [
    { locusId: "heterodon-nasicus-swiss-chocolate", alleleId: "swiss-chocolate", copies: 2 },
    ...snowBase,
    condaTwo,
  ]),
];

export const HOGNOSE_GENETICS_DATABASE: GeneticsDatabase = {
  loci,
  combinations: [
    ...snowFamilyCombinations,
    {
      id: "heterodon-nasicus-grey-fog",
      species,
      name: "Grey Fog",
      aliases: ["Arctic Conda", "Arctic Anaconda"],
      componentLocusIds: [arcticAntarctic.id, conda.id],
      components: [{ locusId: arcticAntarctic.id, alleleId: "arctic" }, { locusId: conda.id, alleleId: "conda" }],
      status: "recognised",
      evidence: evidence("Grey Fog is Arctic x1 + Conda/Anaconda x1.", "high"),
    },
    {
      id: "heterodon-nasicus-moonstruck",
      species,
      name: "Moonstruck",
      aliases: ["Arctic Conda Lavender", "Lavender Arctic Conda"],
      componentLocusIds: [arcticAntarctic.id, conda.id, "heterodon-nasicus-lavender"],
      components: [{ locusId: arcticAntarctic.id, alleleId: "arctic" }, { locusId: conda.id, alleleId: "conda" }, { locusId: "heterodon-nasicus-lavender", alleleId: "lavender" }],
      status: "recognised",
      evidence: evidence("Moonstruck is Lavender x2 + Arctic x1 + Conda/Anaconda x1.", "high"),
    },
    {
      id: "heterodon-nasicus-platinum",
      species,
      name: "Platinum",
      aliases: ["Arctic Superconda", "Arctic Super Conda"],
      componentLocusIds: [arcticAntarctic.id, conda.id],
      components: [{ locusId: arcticAntarctic.id, alleleId: "arctic" }, { locusId: conda.id, alleleId: "conda", copies: 2 }],
      status: "recognised",
      evidence: evidence("Platinum is Arctic x1 + Superconda (Conda x2).", "high"),
    },
    {
      id: "heterodon-nasicus-crystal-diamond-superconda",
      species,
      name: "Crystal Diamond Superconda",
      aliases: ["Superarctic Coral Superconda"],
      componentLocusIds: ["heterodon-nasicus-albino", "heterodon-nasicus-lavender", arcticAntarctic.id, conda.id],
      components: [
        { locusId: "heterodon-nasicus-albino", alleleId: "albino", copies: 2 },
        { locusId: "heterodon-nasicus-lavender", alleleId: "lavender", copies: 2 },
        { locusId: arcticAntarctic.id, alleleId: "arctic", copies: 2 },
        { locusId: conda.id, alleleId: "conda", copies: 2 },
      ],
      status: "recognised",
      evidence: evidence("Crystal Diamond Superconda is Albino x2 + Lavender x2 + Superarctic (Arctic x2) + Superconda (Conda x2).", "high"),
    },
  ],
};
