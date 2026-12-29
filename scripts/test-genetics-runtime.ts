import { calculateGenome, calculateLocus, resolveCombination, type GeneticsDatabase, type LocusDefinition, type ParentGenome } from "../src/genetics/geneticsModel.ts";
import { HOGNOSE_GENETICS_DATABASE } from "../src/genetics/hognoseGenetics.ts";
import { CORN_SNAKE_GENETICS_DATABASE } from "../src/genetics/cornSnakeGenetics.ts";
import { buildSnakeGenome } from "../src/genetics/geneticsSnakeAdapter.ts";
import { calculateSpeciesGeneticsForecast } from "../src/genetics/geneticsForecast.ts";
import { resolveHognoseMorphInput } from "../src/genetics/hognoseMorphResolver.ts";
import type { GeneticsCalculatorInput } from "../src/types/genetics.ts";

const assert = (condition: unknown, message: string): asserts condition => { if (!condition) throw new Error(`Genetics runtime test failed: ${message}`); };
const approx = (actual: number, expected: number, message: string) => assert(Math.abs(actual - expected) < 0.000001, `${message} (expected ${expected}, got ${actual})`);

const recessive: LocusDefinition = { id: "test-recessive", species: "Test species", name: "Test Recessive", inheritance: "recessive", alleles: [{ id: "wild", name: "Wild type", isWildType: true }, { id: "test", name: "Test" }], superStatus: "not_applicable", evidence: [] };
const dominant: LocusDefinition = { id: "test-dominant", species: "Test species", name: "Test Dominant", inheritance: "dominant", alleles: [{ id: "wild", name: "Wild type", isWildType: true }, { id: "test", name: "Test" }], superStatus: "not_applicable", evidence: [] };
const incomplete: LocusDefinition = { id: "test-incomplete", species: "Test species", name: "Test Incomplete", inheritance: "incomplete_dominant", alleles: [{ id: "wild", name: "Wild type", isWildType: true }, { id: "test", name: "Test" }], superStatus: "supported", superAlleleId: "test", evidence: [] };

const recessiveHetXHet = calculateLocus(recessive, { locusId: recessive.id, paternalAlleleId: "test", maternalAlleleId: "wild" }, { locusId: recessive.id, paternalAlleleId: "test", maternalAlleleId: "wild" }).outcomes;
approx(recessiveHetXHet.find((o) => o.phenotypeStatus === "visual")?.probability ?? 0, 0.25, "recessive het × het visual probability");
approx(recessiveHetXHet.find((o) => o.phenotypeStatus === "heterozygous")?.probability ?? 0, 0.5, "recessive het × het carrier probability");
approx(recessiveHetXHet.find((o) => o.phenotypeStatus === "wild_type")?.probability ?? 0, 0.25, "recessive het × het wild probability");

const dominantXWild = calculateLocus(dominant, { locusId: dominant.id, paternalAlleleId: "test", maternalAlleleId: "wild" }, { locusId: dominant.id, paternalAlleleId: "wild", maternalAlleleId: "wild" }).outcomes;
approx(dominantXWild.find((o) => o.phenotypeStatus === "visual")?.probability ?? 0, 0.5, "dominant × wild visual probability");
approx(dominantXWild.find((o) => o.phenotypeStatus === "wild_type")?.probability ?? 0, 0.5, "dominant × wild wild probability");

const incompleteXIncomplete = calculateLocus(incomplete, { locusId: incomplete.id, paternalAlleleId: "test", maternalAlleleId: "wild" }, { locusId: incomplete.id, paternalAlleleId: "test", maternalAlleleId: "wild" }).outcomes;
approx(incompleteXIncomplete.find((o) => o.superForm)?.probability ?? 0, 0.25, "incomplete dominant super probability");

const cornLocus = CORN_SNAKE_GENETICS_DATABASE.loci.find((locus) => locus.id === "pantherophis-guttatus-amel-locus");
assert(cornLocus, "Corn Snake Amel locus exists");
const allelicCross = calculateLocus(cornLocus, { locusId: cornLocus.id, paternalAlleleId: "amel", maternalAlleleId: "wild" }, { locusId: cornLocus.id, paternalAlleleId: "ultra", maternalAlleleId: "wild" }).outcomes;
assert(allelicCross.length === 4, "Amel × Ultra produces four allelic genotypes");
assert(allelicCross.some((o) => o.phenotypeStatus === "mixed_allelic"), "Amel/Ultra mixed genotype is explicitly marked mixed_allelic");
approx(allelicCross.reduce((sum, outcome) => sum + outcome.probability, 0), 1, "allelic probability total");

const snow = resolveCombination(HOGNOSE_GENETICS_DATABASE, "Heterodon nasicus", "Snow");
const snowConda = resolveCombination(HOGNOSE_GENETICS_DATABASE, "Heterodon nasicus", "Yeti");
const snowCondaAlias = resolveCombination(HOGNOSE_GENETICS_DATABASE, "Heterodon nasicus", "Snow Conda");
const snowArctic = resolveCombination(HOGNOSE_GENETICS_DATABASE, "Heterodon nasicus", "Yeti Arctic");
const superYeti = resolveCombination(HOGNOSE_GENETICS_DATABASE, "Heterodon nasicus", "Super Yeti");
const superYetiAlias = resolveCombination(HOGNOSE_GENETICS_DATABASE, "Heterodon nasicus", "Superconda Snow");
const snowResolution = resolveHognoseMorphInput("Snow");
assert(snowResolution.confidence === "high" && snowResolution.components.length === 2, "Snow resolves through the authoritative Hognose name resolver");
assert(snow?.components?.length === 2, "Snow is registered as a two-locus combination");
assert(snow.components?.some((component) => component.locusId === "heterodon-nasicus-albino" && component.alleleId === "albino" && component.copies === 2), "Snow includes two copies of Albino");
assert(snow.components?.some((component) => component.locusId === "heterodon-nasicus-axanthic" && component.alleleId === "axanthic" && component.copies === 2), "Snow includes two copies of Axanthic");
assert(snowConda?.id === snowCondaAlias?.id, "Snow Conda resolves as the Yeti alias");
assert(snowArctic?.components?.length === 4, "Yeti Arctic expands to Albino, Axanthic, Arctic and Conda loci");
assert(superYeti?.id === superYetiAlias?.id && superYeti.components?.some((component) => component.locusId === "heterodon-nasicus-conda" && component.copies === 2), "Super Yeti aliases resolve to Snow plus two Conda copies");

const snowPairing = calculateSpeciesGeneticsForecast("Heterodon nasicus", {
  female: { morphs: ["Snow"], hets: [] },
  male: { morphs: ["Snow"], hets: [] },
});
assert(snowPairing.offspring.length === 1 && snowPairing.offspring[0].name === "Snow", "Snow × Snow produces the recognised Snow phenotype");
assert(snowPairing.offspring[0].percentage === 100 && snowPairing.offspring[0].certainty === "exact", "Snow × Snow produces an exact 100% Snow prediction");

const pickerSnowArctic = calculateSpeciesGeneticsForecast("Heterodon nasicus", {
  female: { morphs: ["snow-arctic"], hets: [] },
  male: { morphs: ["snow-arctic"], hets: [] },
});
assert(!pickerSnowArctic.hasUnresolvedGenetics && pickerSnowArctic.offspring.some((entry) => entry.name === "Avalanche" && entry.percentage === 25), "Picker ID snow-arctic expands to the correct Arctic and Snow copy counts");

for (const [confidence, expected] of [["100%", 50], ["66%", 100 / 3], ["50%", 25]] as const) {
  const result = calculateSpeciesGeneticsForecast("Heterodon nasicus", {
    female: { morphs: [], hets: ["albino"], hetPercentages: { albino: confidence } },
    male: { morphs: [], hets: [], confirmedClearLoci: ["heterodon-nasicus-albino"] },
  });
  approx(result.offspring.filter((entry) => entry.hetComponents.some((part) => part.geneId === "albino")).reduce((sum, entry) => sum + (entry.percentage ?? 0), 0), expected, `Albino carrier probability with ${confidence} parent`);
}

const snowToClear = calculateSpeciesGeneticsForecast("Heterodon nasicus", {
  female: { morphs: ["Snow"], hets: [] },
  male: { morphs: [], hets: [], confirmedClearLoci: ["heterodon-nasicus-albino", "heterodon-nasicus-axanthic"] },
});
assert(snowToClear.offspring.length === 1 && snowToClear.offspring[0].percentage === 100, "Snow × documented-clear produces an exact 100% genotype outcome");
assert(snowToClear.offspring[0].hetComponents.some((component) => component.geneId === "albino") && snowToClear.offspring[0].hetComponents.some((component) => component.geneId === "axanthic"), "Snow × documented-clear exposes both 100% het offspring components");

const hogCombo = resolveCombination(HOGNOSE_GENETICS_DATABASE, "Heterodon nasicus", "Grey Fog");
const hogAlias = resolveCombination(HOGNOSE_GENETICS_DATABASE, "Heterodon nasicus", "Arctic Conda");
assert(hogCombo?.id === hogAlias?.id, "Grey Fog reverse alias resolves to the same combination");
assert(hogCombo?.componentLocusIds.length === 2, "Grey Fog contains Arctic + Conda component loci");

const hogDatabase: GeneticsDatabase = HOGNOSE_GENETICS_DATABASE;
const arctic = hogDatabase.loci.find((locus) => locus.id === "heterodon-nasicus-arctic-antarctic");
const conda = hogDatabase.loci.find((locus) => locus.id === "heterodon-nasicus-conda");
assert(arctic && arctic.alleles.some((allele) => allele.id === "arctic") && conda, "Hognose Arctic allele and Conda locus exist");
const greyFogSnake = { id: "test-grey-fog", name: "Grey Fog", species: "Western Hognose", morphs: ["Grey Fog"], hets: [] } as never;
const greyFogGenome = buildSnakeGenome(greyFogSnake, hogDatabase);
assert(greyFogGenome.supported, "Grey Fog snake record remains canonical and supported");
assert(greyFogGenome.genome.states.some((state) => state.locusId === arctic.id) && greyFogGenome.genome.states.some((state) => state.locusId === conda.id), "Grey Fog expands into Arctic/Antarctic and Conda loci");

const wildGenome = (): ParentGenome => ({ species: "Heterodon nasicus", states: hogDatabase.loci.map((locus) => ({
  locusId: locus.id,
  paternalAlleleId: locus.alleles.find((allele) => allele.isWildType)!.id,
  maternalAlleleId: locus.alleles.find((allele) => allele.isWildType)!.id,
})) });
const parentA: ParentGenome = wildGenome();
parentA.states = parentA.states.map((state) => state.locusId === arctic.id ? { ...state, paternalAlleleId: "arctic" } : state.locusId === conda.id ? { ...state, paternalAlleleId: "conda" } : state);
const parentB: ParentGenome = wildGenome();
const completed = calculateGenome(hogDatabase, parentA, parentB);
assert(completed.length === hogDatabase.loci.length, "Explicit parental genotypes cover all registered Hognose loci");
let missingRejected = false;
try { calculateGenome(hogDatabase, { ...parentA, states: parentA.states.filter((state) => state.locusId === arctic.id) }, parentB); }
catch (error) { missingRejected = error instanceof Error && error.message.includes("both parental genotypes must be explicitly documented"); }
assert(missingRejected, "Incomplete parental genotypes fail closed rather than becoming wild type");

const hognoseInput = (female: GeneticsCalculatorInput["female"], male: GeneticsCalculatorInput["male"]): GeneticsCalculatorInput => ({ female, male });
const knownHetero = hognoseInput({ morphs: ["arctic"], hets: [], knownGeneCopies: { arctic: 1 } }, { morphs: [], hets: [] });
const knownForecast = calculateSpeciesGeneticsForecast("Heterodon nasicus", knownHetero);
assert(knownForecast.offspring.length > 0 && knownForecast.hasUnresolvedGenetics && knownForecast.offspring.every((entry) => entry.certainty === "bounded" && entry.percentage === undefined), "Undocumented Arctic genotype produces conditional outcomes, never an invented exact percentage");

const documentedClear = calculateSpeciesGeneticsForecast("Heterodon nasicus", {
  female: { morphs: ["arctic"], hets: [], knownGeneCopies: { arctic: 1 } },
  male: { morphs: [], hets: [], confirmedClearLoci: [arctic.id] },
});
assert(documentedClear.offspring.some((outcome) => outcome.certainty === "exact" && outcome.percentage === 50 && outcome.visualComponents.some((part) => part.geneId === "arctic")), "explicitly documented clear Arctic locus restores a valid 50% offspring forecast");
assert(!documentedClear.hasUnresolvedGenetics, "documented clear state does not silently introduce uncertainty");

const unknownDominant = calculateSpeciesGeneticsForecast("Heterodon nasicus", { female: { morphs: ["arctic"], hets: [] }, male: { morphs: [], hets: [] } });
assert(unknownDominant.offspring.length > 0 && unknownDominant.hasUnresolvedGenetics && unknownDominant.offspring.every((entry) => entry.certainty === "bounded"), "Undocumented Arctic copy states and an untested partner must remain conditional");

// Owner-reported saved-animal regression: Lilith (Super Arctic, 100% het
// Albino, 66% possible het Lavender) x Mort (Arctic, Super Conda, Platinum,
// 100% het Lavender). Platinum is the same Arctic x1 + Conda x2 composition,
// so redundant selected names must not add an impossible third gene copy.
const savedLilithMort = calculateSpeciesGeneticsForecast("Heterodon nasicus", {
  female: { morphs: ["super-arctic"], hets: ["albino", "lavender"], hetPercentages: { albino: "100%", lavender: "66%" } },
  male: { morphs: ["arctic", "super-conda", "platinum"], hets: ["lavender"], hetPercentages: { lavender: "100%" } },
});
assert(savedLilithMort.offspring.length > 0, "Super Arctic x Arctic/Platinum saved pairing must never collapse to zero outcomes");
assert(savedLilithMort.hasUnresolvedGenetics && savedLilithMort.offspring.every((entry) => entry.certainty === "bounded" && entry.percentage === undefined), "Unknown unrecorded loci must mark full Lilith/Mort forecasts conditional, not exact");
assert(savedLilithMort.offspring.some((entry) => entry.visualComponents.some((part) => part.geneId === "arctic" && part.copies === 2)), "Pairing must include Super Arctic offspring");
assert(savedLilithMort.offspring.some((entry) => entry.visualComponents.some((part) => part.geneId === "arctic" && part.copies === 1)), "Pairing must include single-copy Arctic offspring");
assert(savedLilithMort.offspring.some((entry) => entry.visualComponents.some((part) => part.geneId === "conda" && part.copies === 1)), "Super Conda male must pass one Conda allele under the conditional clear-mother baseline");
assert(savedLilithMort.offspring.every((entry) => !entry.visualComponents.some((part) => ["platinum", "super-arctic", "super-conda"].includes(part.geneId))), "Super and Platinum labels must resolve to underlying loci rather than independent genes");
assert(savedLilithMort.offspring.every((entry) => entry.probabilityRange && entry.probabilityRange.min >= 0 && entry.probabilityRange.max <= 100 && entry.probabilityRange.min <= entry.probabilityRange.max), "Conditional probabilities must be genuine 0–100 bounds, not summed mutually exclusive parental scenarios");
const completeSuperCross = calculateSpeciesGeneticsForecast("Heterodon nasicus", {
  female: { morphs: ["super-arctic"], hets: [], confirmedClearLoci: [conda!.id] },
  male: { morphs: ["platinum"], hets: [] },
});
assert(completeSuperCross.offspring.some((entry) => entry.certainty === "exact" && entry.visualComponents.some((part) => part.geneId === "arctic" && part.copies === 2) && entry.visualComponents.some((part) => part.geneId === "conda" && part.copies === 1)), "Documented Super Arctic x Platinum yields exact Super Arctic Conda genotype");
assert(completeSuperCross.offspring.some((entry) => entry.certainty === "exact" && entry.visualComponents.some((part) => part.geneId === "arctic" && part.copies === 1)), "Documented super cross preserves Arctic heterozygous offspring");

const inventedMorph = calculateSpeciesGeneticsForecast("Heterodon nasicus", {
  female: { morphs: ["not-a-documented-inheritance-variant"], hets: [] },
  male: { morphs: [], hets: [] },
});
assert(inventedMorph.offspring.length === 0 && inventedMorph.hasUnresolvedGenetics, "unmapped variation cannot become an invented 100% normal prediction");

const conflictingClear = calculateSpeciesGeneticsForecast("Heterodon nasicus", {
  female: { morphs: ["arctic"], hets: [], knownGeneCopies: { arctic: 1 }, confirmedClearLoci: [arctic.id] },
  male: { morphs: [], hets: [], confirmedClearLoci: [arctic.id] },
});
assert(conflictingClear.offspring.length === 0 && conflictingClear.hasUnresolvedGenetics, "conflicting genetic evidence is withheld instead of silently selecting an interpretation");

const crossSpeciesInput: ParentGenome = { species: "Pantherophis guttatus", states: [] };
let crossSpeciesRejected = false;
try { calculateGenome(hogDatabase, parentA, crossSpeciesInput); } catch (error) { crossSpeciesRejected = error instanceof Error && error.message.includes("Cross-species genetics are not supported"); }
assert(crossSpeciesRejected, "cross-species breeding is rejected");

console.log("Genetics runtime tests passed: inheritance, super states, alleles, aliases, combination expansion, bounded zygosity, explicit genotype requirements and species safety.");
// Audited Western Hognose carrier catalogue and scalable joint/marginal forecast.
const { HOGNOSE_HET_GENES, HOGNOSE_HET_REFERENCE_OPTIONS, resolveHognoseHet } = await import("../src/genetics/hognoseHetCatalogue.ts");
const reviewed = HOGNOSE_HET_GENES.map((entry) => entry.geneId);
assert(reviewed.length === 12 && new Set(reviewed).size === reviewed.length, "Each reviewed recessive locus is listed exactly once");
for (const id of ["desert", "evans-hypo", "pink-pastel-albino", "pistachio", "swiss-chocolate"]) assert(reviewed.includes(id), `Missing or hidden recessive ${id} is accessible`);
assert(!reviewed.includes("cinnamon") && !reviewed.includes("toffee-glow"), "Dominant and named combination entries are not single-locus carrier options");
for (const alias of ["Evan's Hypo", "Dutch Hypo", "true-hypo", "evan-s-hypo"]) assert(resolveHognoseHet(alias)?.geneId === "evans-hypo", `Alias ${alias} resolves to one locus`);
assert(HOGNOSE_HET_REFERENCE_OPTIONS.some((entry) => entry.geneId === "frosted" && entry.verification === "Unverified"), "Frosted claim is recordable but not modelled as a proven independent locus");
const desertCross = calculateSpeciesGeneticsForecast("Heterodon nasicus", { female: { morphs: ["desert"], hets: [] }, male: { morphs: [], hets: [], confirmedClearLoci: ["heterodon-nasicus-desert"] } });
assert(desertCross.offspring.length === 1 && desertCross.offspring[0].hetComponents[0]?.geneId === "desert" && desertCross.offspring[0].percentage === 100, "Desert visual × documented clear yields confirmed hets");
const hetCross = calculateSpeciesGeneticsForecast("Heterodon nasicus", { female: { morphs: [], hets: ["albino"] }, male: { morphs: [], hets: ["albino"] } });
approx(hetCross.locusForecasts?.[0].nonvisualCarrierChance ?? 0, 200 / 3, "Nonvisual siblings of confirmed het × het have two-thirds carrier chance");
assert(hetCross.offspring.length === 3, "Equivalent maternal/paternal order does not duplicate genotype rows");
const snowBundle = calculateSpeciesGeneticsForecast("Heterodon nasicus", { female: { morphs: [], hets: ["Snow"] }, male: { morphs: ["Snow"], hets: [] } });
approx(snowBundle.offspring.find((entry) => entry.name === "Snow")?.percentage ?? 0, 25, "Confirmed double het Snow expands to two supported recessive genes");
const coralClaim = calculateSpeciesGeneticsForecast("Heterodon nasicus", { female: { morphs: [], hets: ["Coral"], hetPercentages: { Coral: "25%" } }, male: { morphs: [], hets: [], confirmedClearLoci: ["heterodon-nasicus-albino", "heterodon-nasicus-lavender"] } });
assert(coralClaim.marginalOnly && coralClaim.offspring.length === 0 && coralClaim.locusForecasts?.length === 2, "Possible combined claim has marginal forecasts, never invented joint odds");
for (const locus of coralClaim.locusForecasts ?? []) approx(locus.outcomes.find((entry) => entry.label.startsWith("Het "))?.max ?? 0, 12.5, "25% possible carrier × known clear");
const frostClaim = calculateSpeciesGeneticsForecast("Heterodon nasicus", { female: { morphs: [], hets: ["Frosted", "lavender"], hetPercentages: { Frosted: "50%", lavender: "100%" } }, male: { morphs: [], hets: [], confirmedClearLoci: ["heterodon-nasicus-lavender"] } });
assert(frostClaim.marginalOnly && frostClaim.forecastNotes?.some((note) => note.includes("Frost")), "Unresolved claim remains visible");
approx(frostClaim.locusForecasts?.find((locus) => locus.name === "Lavender")?.outcomes.find((entry) => entry.label.startsWith("Het "))?.max ?? 0, 50, "Unresolved Frosted does not erase supported Lavender calculation");
const large = calculateSpeciesGeneticsForecast("Heterodon nasicus", { female: { morphs: [], hets: reviewed, hetPercentages: Object.fromEntries(reviewed.map((gene) => [gene, "66%" as const])) }, male: { morphs: [], hets: reviewed, hetPercentages: Object.fromEntries(reviewed.map((gene) => [gene, "50%" as const])) } });
assert(large.marginalOnly && large.offspring.length === 0 && large.locusForecasts?.length === reviewed.length, "Large all-locus selection keeps all genes without exponential enumeration");
for (const locus of large.locusForecasts ?? []) approx(locus.outcomes.reduce((sum, outcome) => sum + outcome.max, 0), 100, "Each marginal distribution conserves probability");
console.log("Audited carrier catalogue, named-het confidence, Desert and large pairing tests passed.");
