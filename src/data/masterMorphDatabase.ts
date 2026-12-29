import { HOGNOSE_HET_GENES } from "../genetics/hognoseHetCatalogue";
import { morphs as canonicalMorphs, type MorphDefinition } from "./morphs";
import { hognoseMorphCatalog, type MorphReferenceEntry } from "./hognoseMorphCatalog";
import { morphReferenceAdditions } from "./morphReferenceAdditions";
import { fullHognoseMorphTaxonomy, type FullMorphTaxonomyEntry } from "./hognoseMorphFullTaxonomy";
import { resolveRegionalMorphName } from "./morphRegionalTerminology";
import { morphSourceAuditByName } from "./morphSourceAudit";
import { resolveMorphEvidenceSources, type MorphEvidenceSourceDefinition } from "./morphEvidenceSources";
import { enrichMorphDatabase, type MorphIntelligenceMetadata, type MorphEvidenceLevel } from "./morphIntelligence";
import { resolveHognoseMorphInput } from "../genetics/hognoseMorphResolver.ts";
import { getHognosePhenotypeGuide } from "./hognosePhenotypeGuide.ts";
import { hognosePhenotypeExtensionsById } from "./hognosePhenotypeExtensions.ts";

export type MasterMorphDefinition = MorphDefinition & MorphIntelligenceMetadata & {
  sourceUrl?: string;
  sourceLabel?: string;
  sourceLinks?: MorphEvidenceSourceDefinition[];
  evidenceStatus?: string;
  evidenceNote?: string;
  contains?: string[];
  taxonomyStatus?: FullMorphTaxonomyEntry["taxonomyStatus"];
  phenotypeGuide?: ReturnType<typeof getHognosePhenotypeGuide>;
};

const normalise = (value: string) => value.trim().toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, " ");
const identityKey = (value: string) => normalise(value).replace(/[^a-z0-9']/g, "");

const referenceTrait = (
  name: string,
  inheritance: MorphDefinition["inheritance"] = "Unknown",
  hetPossible = false,
  aliases: string[] = [],
): MorphReferenceEntry => ({
  geneId: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name, aliases, kind: "Gene", isGene: true,
  category: "MorphMarket Trait", inheritance, hetPossible, verification: "Recognised",
  description: `Reference trait listed in the Western Hognose MorphMarket catalogue: ${name}.`,
  educationalNotes: "Reference entry. Confirm lineage/genetic status before treating it as a confirmed breeding locus.",
  sourceUrl: "https://www.morphmarket.com/all/c/reptiles/colubrids/hognose-snakes/traits", sourceLabel: "MorphMarket trait index"
});

const morphMarketTraits: MorphReferenceEntry[] = [
  referenceTrait("Albino", "Recessive", true), referenceTrait("Arctic", "Incomplete Dominant"), referenceTrait("Axanthic", "Recessive", true),
  referenceTrait("Banded"), referenceTrait("Blond"), referenceTrait("Caramel", "Recessive", true), referenceTrait("Chocolate"),
  referenceTrait("Cinnamon", "Dominant"), referenceTrait("Citrus", "Polygenic"), referenceTrait("Conda", "Incomplete Dominant"),
  referenceTrait("Diablo", "Polygenic"), referenceTrait("Dinker"), referenceTrait("Dutch Hypo", "Recessive", true), referenceTrait("Evans Hypo", "Recessive", true),
  referenceTrait("Extreme Red", "Polygenic"), referenceTrait("Green Hypo"), referenceTrait("Green Phase", "Polygenic"), referenceTrait("Import"),
  referenceTrait("Jaguar"), referenceTrait("Jungle"), referenceTrait("Lavender", "Recessive", true), referenceTrait("Lemon Ghost", "Polygenic"),
  referenceTrait("Lemon Hypo"), referenceTrait("Leucistic", "Recessive", true), referenceTrait("Mocha", "Polygenic"), referenceTrait("Motley"),
  referenceTrait("Wild Type", "Unknown", false, ["Normal", "Wildtype", "Wild"]), referenceTrait("Orange Albino", "Polygenic"), referenceTrait("Other Trait"),
  referenceTrait("Paradox"), referenceTrait("Pink Pastel Albino", "Recessive", true), referenceTrait("Pistachio", "Recessive", true),
  referenceTrait("Purple Line", "Line-bred"), referenceTrait("RBE Pastel", "Polygenic"), referenceTrait("Reverse Stripe"), referenceTrait("Sable", "Recessive", true),
  referenceTrait("Shadow", "Polygenic"), referenceTrait("Skullface"), referenceTrait("Smoke Hypo"), referenceTrait("Spider", "Polygenic"),
  referenceTrait("Swiss Chocolate", "Recessive", true), referenceTrait("Tiger", "Polygenic"), referenceTrait("Toffee Belly", "Recessive", true),
  referenceTrait("True Hypo", "Recessive", true), referenceTrait("Yellow Glow")
];

function phenotypeGuideForMorph(morph: MasterMorphDefinition) {
  const extensionId = ({
    anaconda: "conda",
    superarctic: "super-arctic",
    superconda: "super-conda",
    superantarctic: "super-antarctic",
    "dutch-hypo": "dutch-hypo",
  } as Record<string, string>)[morph.geneId] ?? morph.geneId;
  return hognosePhenotypeExtensionsById[extensionId] ?? getHognosePhenotypeGuide(extensionId, morph.components);
}

function applyPhenotypeGuide(morph: MasterMorphDefinition): MasterMorphDefinition {
  const guide = phenotypeGuideForMorph(morph);
  const isKnownGuide = !guide.visualDescription.startsWith("No verified");
  if (!isKnownGuide) return morph;
  const visualSummary = `Visual identification: ${guide.visualDescription}`;
  const identificationSummary = guide.identificationMarkers.length
    ? `What to look for: ${guide.identificationMarkers.join("; ")}`
    : "What to look for: no verified marker set is currently published for this entry.";
  const distinctionSummary = guide.differentiators.length
    ? `How to distinguish it: ${guide.differentiators.join("; ")}`
    : "How to distinguish it: use the documented genotype and source provenance.";
  const variabilitySummary = guide.variabilityNotes.length
    ? `Expression variability: ${guide.variabilityNotes.join("; ")}`
    : "Expression variability: limited published visual guidance.";

  return {
    ...morph,
    phenotypeGuide: guide,
    description: morph.description ? `${morph.description}\n\n${visualSummary}` : visualSummary,
    educationalNotes: [morph.educationalNotes, identificationSummary, distinctionSummary, variabilitySummary, `Genetic proof: ${guide.identificationCaveat}`]
      .filter(Boolean)
      .join("\n\n"),
  };
}

function applyEvidenceMetadata(morph: MasterMorphDefinition): MasterMorphDefinition {
  const evidence = morphSourceAuditByName.get(normalise(morph.name));
  const sourceLinks = evidence ? resolveMorphEvidenceSources(evidence.sources) : [];
  const canonicalEvidenceForCinnamon = normalise(morph.name) === "cinnamon";
  const enriched: MasterMorphDefinition = (!evidence && !morph.sourceUrl && sourceLinks.length === 0)
    ? morph
    : {
        ...morph,
        ...(canonicalEvidenceForCinnamon ? { inheritance: "Dominant" as const } : {}),
        ...(evidence ? {
          evidenceStatus: evidence.status,
          evidenceNote: evidence.note,
          sourceLinks,
          sourceUrl: sourceLinks[0]?.url ?? morph.sourceUrl,
          sourceLabel: sourceLinks[0]?.label ?? morph.sourceLabel,
        } : {}),
      };
  return applyPhenotypeGuide(enriched);
}

function mergeMorphs(canonical: MorphDefinition[], reference: Array<MorphReferenceEntry | FullMorphTaxonomyEntry>): MasterMorphDefinition[] {
  const result: MasterMorphDefinition[] = canonical.map((morph) => applyEvidenceMetadata(morph as MasterMorphDefinition));
  const identities = new Set<string>();
  for (const morph of result) [morph.geneId, morph.name, ...(morph.aliases ?? [])].forEach((value) => identities.add(identityKey(value)));
  for (const rawEntry of reference) {
    const entry = applyEvidenceMetadata(rawEntry as MasterMorphDefinition);
    const entryIdentities = [entry.geneId, entry.name, ...(entry.aliases ?? [])].map(identityKey).filter(Boolean);
    if (entryIdentities.some((key) => identities.has(key))) continue;
    result.push(entry);
    entryIdentities.forEach((key) => identities.add(key));
  }
  return result;
}

const reviewedRecessives = HOGNOSE_HET_GENES.map((gene) => ({
  ...gene,
  ...canonicalMorphs.find((existing) => existing.geneId === gene.geneId),
  geneId: gene.geneId,
  name: gene.name,
  aliases: [...new Set([...gene.aliases, ...(canonicalMorphs.find((existing) => existing.geneId === gene.geneId)?.aliases ?? [])])],
  inheritance: gene.inheritance,
  hetPossible: true,
}));
const mergedMorphs = mergeMorphs([...canonicalMorphs.filter((morph) => !reviewedRecessives.some((gene) => gene.geneId === morph.geneId)), ...reviewedRecessives], [...hognoseMorphCatalog, ...morphReferenceAdditions, ...fullHognoseMorphTaxonomy, ...morphMarketTraits]);
export const masterMorphs: MasterMorphDefinition[] = enrichMorphDatabase(mergedMorphs) as MasterMorphDefinition[];

function resolverSourceLinks(urls: string[]): MorphEvidenceSourceDefinition[] {
  return urls.map((url) => ({
    id: `hognose-resolver-${identityKey(url)}`,
    label: url.includes("hognosehub.com") ? "Hognose Hub" : "Hognose Morphs",
    url,
    type: url.includes("hognosehub.com") ? "community-reference" : "breeder-reference",
    authority: "secondary",
    notes: "Resolver source used for Western Hognose terminology and component-genetics cross-checking.",
  }));
}

function parsedHognoseMorph(value: string): MasterMorphDefinition | undefined {
  if (!value.trim()) return undefined;
  const parsed = resolveHognoseMorphInput(value);
  if (!parsed.components.length || parsed.confidence === "unresolved" || parsed.confidence === "limited") return undefined;
  const name = parsed.matchedName ?? value.trim();
  return applyPhenotypeGuide({
    geneId: `heterodon-nasicus-${identityKey(name) || parsed.signature}`,
    name,
    aliases: parsed.aliases,
    kind: "Combination",
    isGene: false,
    isCombination: true,
    category: "Resolved Genetics",
    inheritance: "Unknown",
    hetPossible: false,
    verification: parsed.confidence === "high" ? "Confirmed" : "Recognised",
    components: parsed.morphComponents,
    description: parsed.matchedName ? `${parsed.matchedName} — genetics resolved from the canonical Western Hognose combination registry.` : `Genetic combination parsed from user-entered Western Hognose terminology: ${value.trim()}.`,
    educationalNotes: ["Resolver-generated record; this does not create a new genetic locus.", ...parsed.notes].join(" "),
    sourceUrl: parsed.sourceUrls[0],
    sourceLabel: "Tiny Titans Western Hognose genetics resolver",
    sourceLinks: resolverSourceLinks(parsed.sourceUrls),
  });
}

export function resolveMasterMorph(value: string): MasterMorphDefinition | undefined {
  const query = identityKey(value);
  const regionalId = resolveRegionalMorphName(value);
  if (regionalId) {
    const regional = masterMorphs.find((morph) => identityKey(morph.geneId) === identityKey(regionalId));
    if (regional) return regional;
  }
  const exact = masterMorphs.find((morph) =>
    identityKey(morph.geneId) === query || identityKey(morph.name) === query ||
    (morph.aliases ?? []).some((alias) => identityKey(alias) === query) ||
    (morph.searchTerms ?? []).some((term) => identityKey(term) === query),
  );
  return exact ?? parsedHognoseMorph(value);
}

export function getMasterMorphByGeneId(geneId: string): MasterMorphDefinition | undefined {
  return masterMorphs.find((morph) => identityKey(morph.geneId) === identityKey(geneId) || (morph.aliases ?? []).some((alias) => identityKey(alias) === identityKey(geneId)));
}

export function getMasterMorphByName(name: string): MasterMorphDefinition | undefined { return resolveMasterMorph(name); }

function hasConfirmedEvidence(morph: MasterMorphDefinition): boolean {
  return morph.evidenceStatus === "confirmed" || morph.verification === "Confirmed" || morph.sourceLabel === "Tiny Titans Western Hognose genetics resolver";
}

function isCalculatorEligible(morph: MasterMorphDefinition): boolean {
  if (morph.isProject || morph.kind === "Line-bred" || morph.kind === "Polygenic") return false;
  if (morph.verification === "Disputed" || morph.verification === "Unverified") return false;
  if (morph.kind === "Gene") return morph.isGene && hasConfirmedEvidence(morph);
  if (morph.kind === "Super" || morph.kind === "Combination") {
    const components = morph.components;
    if (!components?.length) return false;
    return components.every((component) => {
      const base = resolveMasterMorph(component.morphId);
      return Boolean(base && isCalculatorEligible(base));
    }) && (morph.kind === "Super" ? true : morph.evidenceStatus === "confirmed" || morph.sourceLabel === "Tiny Titans Western Hognose genetics resolver");
  }
  return false;
}

export function getMasterHetGenes(): MasterMorphDefinition[] {
  return masterMorphs.filter((morph) => HOGNOSE_HET_GENES.some((gene) => gene.geneId === morph.geneId));
}

export function getMasterVisualMorphs(): MasterMorphDefinition[] {
  return masterMorphs.filter((morph) =>
    (morph.kind === "Gene" || morph.kind === "Super" || morph.kind === "Combination" || morph.kind === "Line-bred" || morph.kind === "Polygenic") &&
    !morph.isProject && morph.verification !== "Disputed" && morph.verification !== "Unverified"
  );
}

export function getMasterCalculatorMorphs(): MasterMorphDefinition[] { return masterMorphs.filter(isCalculatorEligible); }

export function getMorphEvidence(morph: MasterMorphDefinition): { status: string; note?: string; sources: MorphEvidenceSourceDefinition[] } {
  const evidence = morphSourceAuditByName.get(normalise(morph.name));
  return {
    status: evidence?.status ?? morph.evidenceStatus ?? "unknown",
    note: evidence?.note ?? morph.evidenceNote,
    sources: evidence ? resolveMorphEvidenceSources(evidence.sources) : (morph.sourceLinks ?? []),
  };
}

export type { MorphEvidenceLevel };