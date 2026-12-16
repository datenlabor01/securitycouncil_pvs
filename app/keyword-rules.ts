// Extracted verbatim from the supplied Office Script (Part III, Sections I-IV).
// All configured secondary keywords use paragraph scope.
export type OfficeKeywordRule = {
 term: string;
 part: string;
 section: string;
 secondaryKeywords: { keyword: string; scope: 'sentence' | 'paragraph' }[];
};

type SecondaryKeywordRule = OfficeKeywordRule['secondaryKeywords'][number];
type SearchConfigItem = OfficeKeywordRule;

function getSearchConfig(): SearchConfigItem[] {


 const secondaryKeywordsForIndependence: SecondaryKeywordRule[] = [
 { keyword: "people", scope: "paragraph" },
 { keyword: "occupation", scope: "paragraph" },
 { keyword: "occupied", scope: "paragraph" },
 { keyword: "statehood", scope: "paragraph" },
 { keyword: "independent State", scope: "paragraph" },
 { keyword: "decolonization", scope: "paragraph" },
 { keyword: "sovereign", scope: "paragraph" },
 ];


 const secondaryKeywordsForEqualRights: SecondaryKeywordRule[] = [
 { keyword: "self-determination", scope: "paragraph" },
 { keyword: "statehood", scope: "paragraph" },
 { keyword: "sovereign", scope: "paragraph" },
 { keyword: "people", scope: "paragraph" }
 ];


 const secondaryKeywordsForAggression: SecondaryKeywordRule[] = [
 { keyword: "war", scope: "paragraph" },
 { keyword: "act", scope: "paragraph" },
 { keyword: "military", scope: "paragraph" },
 { keyword: "external", scope: "paragraph" },
 { keyword: "foreign", scope: "paragraph" },
 { keyword: "armed", scope: "paragraph" },
 { keyword: "illegitimate", scope: "paragraph" },
 { keyword: "illicit", scope: "paragraph" },
 ];
 // , , , , , , , , , , 
 const secondaryKeywordsForInterfer: SecondaryKeywordRule[] = [
 { keyword: "foreign", scope: "paragraph" },
 { keyword: "external", scope: "paragraph" },
 { keyword: "outside", scope: "paragraph" },
 { keyword: "internal affairs", scope: "paragraph" },
 { keyword: "domestic affairs", scope: "paragraph" },
 { keyword: "sovereign", scope: "paragraph" },
 { keyword: "another State", scope: "paragraph" },
 { keyword: "other States", scope: "paragraph" },
 { keyword: "neighbour", scope: "paragraph" },
 { keyword: "military", scope: "paragraph" },
 { keyword: "armed", scope: "paragraph" },
 ];


 const secondaryKeywordsForElectionPoll: SecondaryKeywordRule[] = [
 { keyword: "independence", scope: "paragraph" },
 { keyword: "autonomy", scope: "paragraph" },
 { keyword: "referendum", scope: "paragraph" },
 { keyword: "statehood", scope: "paragraph" },
 { keyword: "decolonization", scope: "paragraph" },
 { keyword: "future status", scope: "paragraph" },
 ];


 const secondaryKeywordsForPrimaryResponsibility: SecondaryKeywordRule[] = [
 { keyword: "to protect", scope: "paragraph" },
 { keyword: "of preventing", scope: "paragraph" },
 { keyword: "government", scope: "paragraph" },
 { keyword: "state", scope: "paragraph" },
 { keyword: "nation", scope: "paragraph" },
 { keyword: "domestic", scope: "paragraph" },
 { keyword: "host", scope: "paragraph" },
 { keyword: "country", scope: "paragraph" },
 ];


 const secondaryKeywordsForForce: SecondaryKeywordRule[] = [
 { keyword: "use of force", scope: "paragraph" },
 { keyword: "threat of force", scope: "paragraph" },
 { keyword: "resort to force", scope: "paragraph" },
 { keyword: "resorting to force", scope: "paragraph" },
 { keyword: "recourse to force", scope: "paragraph" },
 { keyword: "use of armed force", scope: "paragraph" },
 { keyword: "use of military force", scope: "paragraph" },
 { keyword: "by force", scope: "paragraph" },
 { keyword: "use force", scope: "paragraph" },
 { keyword: "uses force", scope: "paragraph" },
 { keyword: "using force", scope: "paragraph" },
 { keyword: "used force", scope: "paragraph" },
 { keyword: "threaten force", scope: "paragraph" },
 { keyword: "threatening force", scope: "paragraph" }
 ];


 const secondaryKeywordsForWithdraw: SecondaryKeywordRule[] = [
 { keyword: "forces", scope: "paragraph" },
 { keyword: "troops", scope: "paragraph" },
 { keyword: "military", scope: "paragraph" },
 { keyword: "occupation", scope: "paragraph" },
 { keyword: "occupied", scope: "paragraph" },
 { keyword: "occupy", scope: "paragraph" },
 { keyword: "territory", scope: "paragraph" },
 { keyword: "territories", scope: "paragraph" },
 { keyword: "territorial", scope: "paragraph" },
 { keyword: "border", scope: "paragraph" },
 { keyword: "foreign", scope: "paragraph" },
 { keyword: "soldiers", scope: "paragraph" },
 { keyword: "army", scope: "paragraph" },
 { keyword: "RDF", scope: "paragraph" },
 { keyword: "defence force", scope: "paragraph" },
 { keyword: "area", scope: "paragraph" },
 { keyword: "southern", scope: "paragraph" },
 { keyword: "northern", scope: "paragraph" },
 { keyword: "eastern", scope: "paragraph" },
 { keyword: "western", scope: "paragraph" },
 ];


 const secondaryKeywordsForSectionII: SecondaryKeywordRule[] = [
 { keyword: "foreign", scope: "paragraph" },
 { keyword: "external", scope: "paragraph" },
 { keyword: "outside", scope: "paragraph" },
 { keyword: "internal affairs", scope: "paragraph" },
 { keyword: "domestic affairs", scope: "paragraph" },
 { keyword: "sovereign", scope: "paragraph" },
 { keyword: "another State", scope: "paragraph" },
 { keyword: "other States", scope: "paragraph" },
 { keyword: "neighbour", scope: "paragraph" },
 { keyword: "military", scope: "paragraph" },
 { keyword: "armed", scope: "paragraph" },
 ];


 const secondaryKeywordsForSectionIII: SecondaryKeywordRule[] = [
 { keyword: "arms", scope: "paragraph" },
 { keyword: "weapon", scope: "paragraph" },
 { keyword: "ammunition", scope: "paragraph" },
 { keyword: "materiel", scope: "paragraph" },
 { keyword: "embargo", scope: "paragraph" },
 { keyword: "sanction", scope: "paragraph" },
 { keyword: "military", scope: "paragraph" },
 { keyword: "armed group", scope: "paragraph" },
 { keyword: "militia", scope: "paragraph" },
 { keyword: "support to", scope: "paragraph" },
 { keyword: "support for", scope: "paragraph" },
 { keyword: "assistance to", scope: "paragraph" },
 { keyword: "assistance for", scope: "paragraph" },
 { keyword: "supporting", scope: "paragraph" },
 { keyword: "assisting", scope: "paragraph" }
 ];


 const secondaryKeywordsForRefrain: SecondaryKeywordRule[] = [
 { keyword: "arms", scope: "paragraph" },
 { keyword: "weapon", scope: "paragraph" },
 { keyword: "ammunition", scope: "paragraph" },
 { keyword: "materiel", scope: "paragraph" },
 { keyword: "embargo", scope: "paragraph" },
 { keyword: "sanction", scope: "paragraph" },
 { keyword: "military", scope: "paragraph" },
 { keyword: "armed group", scope: "paragraph" },
 { keyword: "militia", scope: "paragraph" },
 { keyword: "support", scope: "paragraph" },
 { keyword: "assist", scope: "paragraph" }
 ];


 const secondaryKeywordsForSectionIV: SecondaryKeywordRule[] = [
 { keyword: "Council", scope: "paragraph" },
 { keyword: "this body", scope: "paragraph" },
 { keyword: "this organ", scope: "paragraph" },
 { keyword: "this Chamber", scope: "paragraph" },
 { keyword: "permanent members", scope: "paragraph" },
 { keyword: "elected members", scope: "paragraph" },
 { keyword: "United Nations", scope: "paragraph" },
 { keyword: "Organization", scope: "paragraph" },
 { keyword: "mission", scope: "paragraph" },
 { keyword: "peacekeeping", scope: "paragraph" },
 { keyword: "peace operation", scope: "paragraph" },
 { keyword: "mandate", scope: "paragraph" },
 { keyword: "sanction", scope: "paragraph" },
 { keyword: "Panel of Experts", scope: "paragraph" },
 { keyword: "resolution", scope: "paragraph" }
 ];


 return [


 // --- PART III / SECTION I ---
 { term: "Article 1 (2)", part: "Part III", section: "Section I", secondaryKeywords: [] },
 { term: "Articles 1 (2)", part: "Part III", section: "Section I", secondaryKeywords: [] },
 { term: "Art. 1 (2)", part: "Part III", section: "Section I", secondaryKeywords: [] },
 { term: "Article I (2)", part: "Part III", section: "Section I", secondaryKeywords: [] },
 { term: "Articles I (2)", part: "Part III", section: "Section I", secondaryKeywords: [] },
 { term: "Article 1, paragraph 2", part: "Part III", section: "Section I", secondaryKeywords: [] },
 { term: "paragraph 2 of Article 1", part: "Part III", section: "Section I", secondaryKeywords: [] },
 { term: "self-determination", part: "Part III", section: "Section I", secondaryKeywords: [] },
 { term: "equal rights", part: "Part III", section: "Section I", secondaryKeywords: [...secondaryKeywordsForEqualRights] },
 { term: "independence", part: "Part III", section: "Section I", secondaryKeywords: [...secondaryKeywordsForIndependence] },
 { term: "autonomy", part: "Part III", section: "Section I", secondaryKeywords: [] },
 { term: "referendum", part: "Part III", section: "Section I", secondaryKeywords: [] },
 { term: "referenda", part: "Part III", section: "Section I", secondaryKeywords: [] },
 { term: "election", part: "Part III", section: "Section I", secondaryKeywords: [...secondaryKeywordsForElectionPoll] },
 { term: "poll", part: "Part III", section: "Section I", secondaryKeywords: [...secondaryKeywordsForElectionPoll] },


 // --- PART III / SECTION II ---
 { term: "Article 2 (4)", part: "Part III", section: "Section II", secondaryKeywords: [] },
 { term: "Articles 2 (4)", part: "Part III", section: "Section II", secondaryKeywords: [] },
 { term: "Art. 2 (4)", part: "Part III", section: "Section II", secondaryKeywords: [] },
 { term: "Article II (4)", part: "Part III", section: "Section II", secondaryKeywords: [] },
 { term: "Articles II (4)", part: "Part III", section: "Section II", secondaryKeywords: [] },
 { term: "Article 2, paragraph 4", part: "Part III", section: "Section II", secondaryKeywords: [] },
 { term: "paragraph 4 of Article 2", part: "Part III", section: "Section II", secondaryKeywords: [] },
 { term: "force", part: "Part III", section: "Section II", secondaryKeywords: [...secondaryKeywordsForForce] },
 { term: "threat to the peace", part: "Part III", section: "Section II", secondaryKeywords: [] },
 { term: "breach of the peace", part: "Part III", section: "Section II", secondaryKeywords: [] },
 { term: "aggression", part: "Part III", section: "Section II", secondaryKeywords: [...secondaryKeywordsForAggression] },
 { term: "aggressive", part: "Part III", section: "Section II", secondaryKeywords: [...secondaryKeywordsForAggression] },
 { term: "armed attack", part: "Part III", section: "Section II", secondaryKeywords: [] },
 { term: "territorial integrity", part: "Part III", section: "Section II", secondaryKeywords: [] },
 { term: "withdraw", part: "Part III", section: "Section II", secondaryKeywords: [...secondaryKeywordsForWithdraw] },
 { term: "interfer", part: "Part III", section: "Section II", secondaryKeywords: [...secondaryKeywordsForInterfer] },
 { term: "interven", part: "Part III", section: "Section II", secondaryKeywords: [...secondaryKeywordsForInterfer] },
 { term: "internationally recognized boundaries", part: "Part III", section: "Section II", secondaryKeywords: [] },
 { term: "internationally recognized borders", part: "Part III", section: "Section II", secondaryKeywords: [] },
 { term: "internationally recognized frontiers", part: "Part III", section: "Section II", secondaryKeywords: [] },
 { term: "foreign troops", part: "Part III", section: "Section II", secondaryKeywords: [] },
 { term: "consent", part: "Part III", section: "Section II", secondaryKeywords: [...secondaryKeywordsForSectionII] },


 // --- PART III / SECTION III ---
 { term: "Article 2", part: "Part III", section: "Section III", secondaryKeywords: [] },
 { term: "Articles 2", part: "Part III", section: "Section III", secondaryKeywords: [] },
 { term: "Article 2, paragraph 5", part: "Part III", section: "Section III", secondaryKeywords: [] },
 { term: "Article 2 (5)", part: "Part III", section: "Section III", secondaryKeywords: [] },
 { term: "paragraph 5 of Article 2", part: "Part III", section: "Section III", secondaryKeywords: [] },
 { term: "preventive action", part: "Part III", section: "Section III", secondaryKeywords: [...secondaryKeywordsForSectionIII] },
 { term: "cease support", part: "Part III", section: "Section III", secondaryKeywords: [] },
 { term: "cessation of support", part: "Part III", section: "Section III", secondaryKeywords: [] },
 { term: "cease provi", part: "Part III", section: "Section III", secondaryKeywords: [] },
 { term: "refraining from", part: "Part III", section: "Section III", secondaryKeywords: [...secondaryKeywordsForRefrain] },
 { term: "target state", part: "Part III", section: "Section III", secondaryKeywords: [...secondaryKeywordsForSectionIII] },
 { term: "refrain from", part: "Part III", section: "Section III", secondaryKeywords: [...secondaryKeywordsForRefrain] },
 { term: "flow", part: "Part III", section: "Section III", secondaryKeywords: [...secondaryKeywordsForSectionIII, {keyword:"illegal", scope:"paragraph"}] },
 { term: "supply", part: "Part III", section: "Section III", secondaryKeywords: [...secondaryKeywordsForSectionIII] },
 { term: "transfer", part: "Part III", section: "Section III", secondaryKeywords: [...secondaryKeywordsForSectionIII, { keyword: "illicit", scope: "paragraph" }] },


 // --- PART III / SECTION IV ---
 { term: "Article 2, paragraph 7", part: "Part III", section: "Section IV", secondaryKeywords: [] },
 { term: "Article 2 paragraph 7", part: "Part III", section: "Section IV", secondaryKeywords: [] },
 { term: "Article 2 (7)", part: "Part III", section: "Section IV", secondaryKeywords: [] },
 { term: "Article 2(7)", part: "Part III", section: "Section IV", secondaryKeywords: [] },
 { term: "Articles 2 (7)", part: "Part III", section: "Section IV", secondaryKeywords: [] },
 { term: "Articles 2(7)", part: "Part III", section: "Section IV", secondaryKeywords: [] },
 { term: "Art. 2 (7)", part: "Part III", section: "Section IV", secondaryKeywords: [] },
 { term: "Art. 2(7)", part: "Part III", section: "Section IV", secondaryKeywords: [] },
 { term: "Art 2 (7)", part: "Part III", section: "Section IV", secondaryKeywords: [] },
 { term: "Art 2(7)", part: "Part III", section: "Section IV", secondaryKeywords: [] },
 { term: "and 2 (7)", part: "Part III", section: "Section IV", secondaryKeywords: [] },
 { term: "and 2(7)", part: "Part III", section: "Section IV", secondaryKeywords: [] },
 { term: "paragraph 7 of Article 2", part: "Part III", section: "Section IV", secondaryKeywords: [] },
 { term: "domestic affairs", part: "Part III", section: "Section IV", secondaryKeywords: [] },
 { term: "domestic jurisdiction", part: "Part III", section: "Section IV", secondaryKeywords: [] },
 { term: "internal affairs", part: "Part III", section: "Section IV", secondaryKeywords: [] },
 { term: "internal matters", part: "Part III", section: "Section IV", secondaryKeywords: [] },
 { term: "sovereign", part: "Part III", section: "Section IV", secondaryKeywords: [...secondaryKeywordsForSectionIV] },
 { term: "interven", part: "Part III", section: "Section IV", secondaryKeywords: [...secondaryKeywordsForSectionIV] },
 { term: "interfer", part: "Part III", section: "Section IV", secondaryKeywords: [...secondaryKeywordsForSectionIV] },
 { term: "responsibility to protect", part: "Part III", section: "Section IV", secondaryKeywords: [] },
 { term: "primary responsibility", part: "Part III", section: "Section IV", secondaryKeywords: [...secondaryKeywordsForPrimaryResponsibility] },
 { term: "unwilling or unable", part: "Part III", section: "Section IV", secondaryKeywords: [] },
 { term: "national ownership", part: "Part III", section: "Section IV", secondaryKeywords: [] }
 ];
}



export const OFFICE_SECTION_LABELS = [
 { id: 'Section I', label: 'Part III · Section I — Self-determination and equal rights' },
 { id: 'Section II', label: 'Part III · Section II — Use of force and territorial integrity' },
 { id: 'Section III', label: 'Part III · Section III — Article 2(5) and assistance' },
 { id: 'Section IV', label: 'Part III · Section IV — Non-intervention in domestic jurisdiction' },
] as const;

export const OFFICE_KEYWORD_RULES: OfficeKeywordRule[] = getSearchConfig();
