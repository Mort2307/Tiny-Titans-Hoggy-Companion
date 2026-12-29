import { HOGNOSE_GENETICS_DATABASE } from "./hognoseGenetics.ts";
import type { MorphDefinition } from "../data/morphs.ts";

const normalise = (value: string) => value.trim().toLowerCase().replace(/[’‘]/g, "'").replace(/[^a-z0-9]/g, "");
export const HOGNOSE_HET_GENES = HOGNOSE_GENETICS_DATABASE.loci
  .filter((locus) => locus.inheritance === "recessive")
  .flatMap((locus) => locus.alleles.filter((allele) => !allele.isWildType).map((allele) => ({
    geneId: allele.id, name: allele.name, aliases: allele.aliases ?? [],
    kind: "Gene", isGene: true, inheritance: "Recessive", hetPossible: true,
    verification: "Recognised", category: "Reviewed recessive locus",
    description: locus.notes ?? locus.evidence[0]?.claim,
    educationalNotes: "Carrier confidence belongs to the individual animal, not the morph name.",
  } satisfies MorphDefinition)))
  .sort((a, b) => a.name.localeCompare(b.name));

export const HOGNOSE_HET_BUNDLES = [
  { geneId: "snow", name: "Snow", aliases: ["Albino Axanthic", "albino-axanthic"], genes: ["albino", "axanthic"] },
  { geneId: "coral", name: "Coral", aliases: ["Albino Lavender", "albino-lavender"], genes: ["albino", "lavender"] },
  { geneId: "sunburst", name: "Sunburst", aliases: [], genes: ["albino", "sable"] },
  { geneId: "toxic", name: "Toxic", aliases: [], genes: ["axanthic", "toffeebelly"] },
  { geneId: "mai-tai", name: "Mai Tai", aliases: ["Maitai"], genes: ["sable", "toffeebelly"] },
  { geneId: "toffee-glow", name: "Toffee Glow", aliases: ["Toffeeglow"], genes: ["albino", "toffeebelly"] },
] as const;

export const HOGNOSE_RECORDED_HETS = [
  { geneId: "frosted", name: "Frost / Frosted", aliases: ["Frost", "Frosted"], note: "Conflicting breeder definitions and reported linkage with Hypo; retain the original claim, not independent odds." },
  { geneId: "savannah", name: "Savannah", aliases: [], note: "Reported recessive; lineage and independent inheritance not sufficiently established." },
  { geneId: "smoke-hypo", name: "Smoke Hypo", aliases: [], note: "Reported recessive; distinct locus and inheritance require breeding evidence." },
] as const;

export const HOGNOSE_HET_REFERENCE_OPTIONS: MorphDefinition[] = [
  ...HOGNOSE_HET_BUNDLES.map((bundle): MorphDefinition => ({
    geneId: bundle.geneId, name: bundle.name, aliases: [...bundle.aliases],
    kind: "Combination", isGene: false, inheritance: "Recessive", verification: "Recognised",
    description: bundle.genes.map((gene) => HOGNOSE_HET_GENES.find((entry) => entry.geneId === gene)?.name ?? gene).join(" + "),
  })),
  ...HOGNOSE_RECORDED_HETS.map((entry): MorphDefinition => ({
    geneId: entry.geneId, name: entry.name, aliases: [...entry.aliases], kind: "Project",
    isGene: false, inheritance: "Unknown", verification: "Unverified", description: entry.note,
  })),
];

export function resolveHognoseHet(value: string): MorphDefinition | undefined {
  const key = normalise(value.replace(/^(?:possible\s+)?(?:double\s+)?het\s+/i, ""));
  return [...HOGNOSE_HET_GENES, ...HOGNOSE_HET_REFERENCE_OPTIONS].find((entry) =>
    [entry.geneId, entry.name, ...(entry.aliases ?? [])].some((candidate) => normalise(candidate) === key));
}
export function hognoseHetComponents(value: string): readonly string[] {
  const resolved = resolveHognoseHet(value);
  if (!resolved) return [];
  if (resolved.isGene) return [resolved.geneId];
  return HOGNOSE_HET_BUNDLES.find((bundle) => bundle.geneId === resolved.geneId)?.genes ?? [];
}
