'use client';

import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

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

const OFFICE_SECTION_LABELS = [
 { id: 'Section I', label: 'Part III · Section I — Self-determination and equal rights' },
 { id: 'Section II', label: 'Part III · Section II — Use of force and territorial integrity' },
 { id: 'Section III', label: 'Part III · Section III — Article 2(5) and assistance' },
 { id: 'Section IV', label: 'Part III · Section IV — Non-intervention in domestic jurisdiction' },
] as const;
const OFFICE_KEYWORD_RULES: OfficeKeywordRule[] = getSearchConfig();

// Structured searches use pre-defined rules. The standard keyword bar is independent.
type SectionId = (typeof OFFICE_SECTION_LABELS)[number]['id'];
type SearchMode = 'free' | 'structured';
type SectionData = { rows: Result[]; total: number; error: string };
const SECTION_IDS = OFFICE_SECTION_LABELS.map(s => s.id);
const EMPTY_SECTION_DATA: SectionData = { rows: [], total: 0, error: '' };

function phraseMatches(text: string, phrase: string): boolean {
  const clean = phrase.trim().toLowerCase();
  if (!clean) return false;
  const norm = (value: string) => value.toLowerCase().replace(/\s+/g, ' ');
  const source = norm(text);
  return source.includes(norm(clean)) ||
    (clean.startsWith('the ') && source.includes(norm(clean.slice(4))));
}
function highlightsForSection(text: string, section: SectionId): string[] {
  const rules = OFFICE_KEYWORD_RULES.filter(r => r.section === section);
  const found = rules.filter(r =>
    phraseMatches(text, r.term) &&
    (!r.secondaryKeywords.length || r.secondaryKeywords.some(k => phraseMatches(text, k.keyword)))
  );
  return [...new Set(found.flatMap(r => [
    r.term, ...r.secondaryKeywords.filter(k => phraseMatches(text, k.keyword)).map(k => k.keyword)
  ]))];
}


type View = 'meetings' | 'paragraphs';
type Logic = 'any' | 'all';
type Sort = 'newest' | 'oldest' | 'symbol';

type Preset = {
  name: string;
  terms: string;
};

type Result = {
  document: string;
  meeting_date: string | null;
  agenda_item: string | null;
  president: string | null;
  president_country: string | null;
  paragraph_id: number | null;
  speaker: string | null;
  country: string | null;
  paragraph_text: string | null;
  page: number | null;
  matched_paragraphs: number | null;
  matched_keywords: string | null;
  total_count: number;
 section?: SectionId;
};

type Context = {
  paragraph_id: number;
  speaker: string | null;
  country: string | null;
  text: string;
  page: number | null;
};

const PAGE_SIZE = 50;

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const db = URL && KEY ? createClient(URL, KEY) : null;

const show = (
  value: string | number | null | undefined
) =>
  value === null || value === undefined || value === ''
  ? '—'
  : String(value);

const pdfLink = (document: string) =>
  `https://docs.un.org/en/${encodeURIComponent(
  document.toLowerCase()
  ).replace('%2F', '/')}`;

const csvCell = (value: unknown) => {
  const raw =
  value === null || value === undefined
  ? ''
  : String(value);

  const safe = /^[\s]*[=+@\-\t\r]/.test(raw)
  ? `'${raw}`
  : raw;

  return `"${safe.replace(/"/g, '""')}"`;
};

function highlight(text: string, terms: string[]) {
  if (!terms.length) return text;

  const parts: React.ReactNode[] = [];
  const lower = text.toLowerCase();

  let start = 0;

  while (start < text.length) {
  let index = -1;
  let word = '';

  for (const term of terms) {
  const at = lower.indexOf(
  term.toLowerCase(),
  start
  );

  if (
  at >= 0 &&
  (
  index < 0 ||
  at < index ||
  (
  at === index &&
  term.length > word.length
  )
  )
  ) {
  index = at;
  word = term;
  }
  }

  if (index < 0) {
  parts.push(text.slice(start));
  break;
  }

  if (index > start) {
  parts.push(text.slice(start, index));
  }

  parts.push(
  <mark key={`${index}-${parts.length}`}>
  {text.slice(index, index + word.length)}
  </mark>
  );

  start = index + word.length;
  }

  return parts;
}

export default function Home() {
  const [view, setView] =
  useState<View>('paragraphs');

  const [query, setQuery] = useState('');

  const [logic, setLogic] =
  useState<Logic>('any');

  const [topicsOpen, setTopicsOpen] = useState(false);
  const [mode, setMode] = useState<SearchMode>('free');
  const [checkedSections, setCheckedSections] = useState<SectionId[]>([...SECTION_IDS]);
  const [activeSections, setActiveSections] = useState<SectionId[]>([]);
  const [sectionPages, setSectionPages] = useState<Partial<Record<SectionId, number>>>({});
  const [sectionData, setSectionData] = useState<Partial<Record<SectionId, SectionData>>>({});
  const [latestYear, setLatestYear] = useState<number | null>(null);

  const [filters, setFilters] = useState({
  from: '',
  to: '',
  document: '',
  agenda: '',
  speaker: '',
  country: '',
  });

  const [sort, setSort] =
  useState<Sort>('newest');

  const [page, setPage] = useState(1);

  const [rows, setRows] =
  useState<Result[]>([]);

  const [total, setTotal] = useState(0);

  const [loading, setLoading] =
  useState(false);

  const [error, setError] = useState('');

  const [selected, setSelected] =
  useState<Result | null>(null);

  const [context, setContext] =
  useState<Context[]>([]);

  const [contextLoading, setContextLoading] =
  useState(false);

  const [contextError, setContextError] =
  useState('');

  // Keep the original free-text RPC unchanged. Structured searches evaluate
  // each selected section sequentially to keep database requests manageable.
  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      if (!db) {
        setError('Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in Vercel.');
        setLoading(false);
        return;
      }
      if (filters.from && filters.to && filters.from > filters.to) {
        setError('The start date is after the end date.');
        setRows([]);
        setSectionData({});
        setTotal(0);
        setLoading(false);
        return;
      }
      setLoading(true);
      setError('');

      if (mode === 'free') {
        const { data, error: requestError } = await db.rpc('pv_explorer_search_v1', {
          p_view: view, p_query: query, p_logic: logic,
          p_from: filters.from || null, p_to: filters.to || null,
          p_document: filters.document, p_agenda: filters.agenda,
          p_speaker: filters.speaker, p_country: filters.country,
          p_sort: sort, p_page: page, p_page_size: PAGE_SIZE,
        });
        if (!active) return;
        if (requestError) {
          setRows([]);
          setTotal(0);
          setError(`${requestError.message}${requestError.hint ? ` — ${requestError.hint}` : ''}`);
        } else {
          const found = (data || []) as Result[];
          setRows(found);
          setTotal(Number(found[0]?.total_count || 0));
        }
      } else {
        setSectionData({});
        if (!activeSections.length) {
          setLatestYear(null);
          setLoading(false);
          return;
        }

        // Determine the latest year ACTUALLY represented in Supabase (not the current year).
        const { data: lastMeeting, error: dateError } = await db
          .from('meetings').select('date').not('date', 'is', null)
          .order('date', { ascending: false }).limit(1).maybeSingle();
        if (!active) return;
        const year = lastMeeting?.date ? Number(String(lastMeeting.date).slice(0, 4)) : NaN;
        if (dateError || !Number.isInteger(year) || year < 1900) {
          setLatestYear(null);
          setError(dateError?.message || 'Could not determine the latest meeting year in the database.');
          setLoading(false);
          return;
        }
        setLatestYear(year);
        const first = `${year}-01-01`;
        const last = `${year}-12-31`;
        const from = filters.from && filters.from > first ? filters.from : first;
        const to = filters.to && filters.to < last ? filters.to : last;
        if (from > to) {
          setSectionData(Object.fromEntries(activeSections.map(section =>
            [section, EMPTY_SECTION_DATA])) as Partial<Record<SectionId, SectionData>>);
          setLoading(false);
          return;
        }

        for (const section of activeSections) {
          if (!active) return;
          const p_rules = OFFICE_KEYWORD_RULES
            .filter(rule => rule.part === 'Part III' && rule.section === section)
            .map(rule => ({part: rule.part, section: rule.section, term: rule.term,
                           secondaryKeywords: rule.secondaryKeywords
                          }));
          const { data, error: requestError } = await db.rpc('pv_explorer_search_conditional_v1', {
            p_view: view, p_rules, p_logic: 'any', p_from: from, p_to: to,
            p_document: filters.document, p_agenda: filters.agenda,
            p_speaker: filters.speaker, p_country: filters.country,
            p_sort: sort, p_page: sectionPages[section] || 1, p_page_size: PAGE_SIZE,
          });
          if (!active) return;
          const found = ((data || []) as Result[]).map(row => ({ ...row, section }));
          setSectionData(prev => ({ ...prev, [section]: requestError
            ? { rows: [], total: 0, error: requestError.message }
            : { rows: found, total: Number(found[0]?.total_count || 0), error: '' },
          }));
        }
      }
      if (active) setLoading(false);
    }, 250);
    return () => { active = false; clearTimeout(timer); };
  }, [mode, activeSections, sectionPages, view, query, logic, filters, sort, page]);

  // Load all paragraphs for a selected meeting.

  useEffect(() => {
  if (!selected || !db) {
  setContext([]);
  return;
  }

  let alive = true;

  setContext([]);
  setContextError('');
  setContextLoading(true);

  async function loadContext() {
  if (!db || !selected) return;

  const all: Context[] = [];
  let start = 0;

  for (;;) {
  const {
  data,
  error: e,
  } = await db
  .from('paragraphs')
  .select(
  'paragraph_id,speaker,country,text,page'
  )
  .eq('document', selected.document)
  .order('paragraph_id')
  .range(start, start + 999);

  if (!alive) return;

  if (e) {
  setContextError(e.message);
  break;
  }

  const batch = (data || []) as Context[];

  all.push(...batch);

  if (batch.length < 1000) {
  break;
  }

  start += 1000;
  }

  if (alive) {
  setContext(all);
  setContextLoading(false);
  }
  }

  void loadContext();

  return () => {
  alive = false;
  };
  }, [selected]);

  // Close document viewer with Escape.

  useEffect(() => {
  if (!selected) return;

  const onKey = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
  setSelected(null);
  }
  };

  window.addEventListener('keydown', onKey);

  return () => {
  window.removeEventListener('keydown', onKey);
  };
  }, [selected]);

  const terms = useMemo(
  () => [
  ...new Set(
  query
  .split(',')
  .map(s => s.trim())
  .filter(Boolean)
  ),
  ],
  [query]
  );

  const pageCount = Math.ceil(total / PAGE_SIZE);
  const visibleRows = mode === 'free' ? rows : activeSections.flatMap(s => sectionData[s]?.rows || []);

  const toggleSection = (section: SectionId) => {
    setCheckedSections(old => old.includes(section)
      ? old.filter(s => s !== section)
      : SECTION_IDS.filter(s => s === section || old.includes(s)));
  };

  const startSectionSearch = () => {
    setActiveSections(SECTION_IDS.filter(s => checkedSections.includes(s)));
    setSectionPages({});
    setMode('structured');
    setSelected(null);
    setTopicsOpen(false);
  };

  const startFreeSearch = () => {
    setMode('free');
    setPage(1);
    setTopicsOpen(false);
  };

  const changeView = (next: View) => {
    setView(next);
    setPage(1);
    setSectionPages({});
  };

  const updateFilter = (
  key: keyof typeof filters,
  value: string
  ) => {
  setPage(1);
  setSectionPages({});

  setFilters(old => ({
  ...old,
  [key]: value,
  }));
  };

  const clear = () => {
    setQuery('');
    setLogic('any');
    setPage(1);
    setSectionPages({});
    setFilters({ from: '', to: '', document: '', agenda: '', speaker: '', country: '' });
    setSort('newest');
    setMode('free');
  };

  // Export the currently displayed results.

  const exportCsv = () => {
  const cols: (keyof Result)[] =
  view === 'meetings'
  ? [
  'document',
  'meeting_date',
  'agenda_item',
  'president',
  'president_country',
  'matched_paragraphs',
  ]
  : [
  'document',
  'meeting_date',
  'agenda_item',
  'paragraph_id',
  'speaker',
  'country',
  'paragraph_text',
  'matched_keywords',
  'page',
  ];

  const content = [
    [...(mode === 'structured' ? ['Section'] : []), ...cols].map(csvCell).join(','),
    ...visibleRows.map(r => [
      ...(mode === 'structured' ? [r.section] : []),
      ...cols.map(c => r[c]),
    ].map(csvCell).join(',')),
  ].join('\r\n');

  const url = window.URL.createObjectURL(
  new Blob(
  ['\uFEFF' + content],
  {
  type: 'text/csv;charset=utf-8',
  }
  )
  );

  const anchor =
  document.createElement('a');

  anchor.href = url;

  anchor.download =
  `pv_${mode}_${view}_page_${page}_${
  new Date().toISOString().slice(0, 10)
  }.csv`;

  document.body.appendChild(anchor);

  anchor.click();
  anchor.remove();

  setTimeout(
  () => window.URL.revokeObjectURL(url),
  1000
  );
  };

  const renderTable = (displayRows: Result[], isLoading: boolean) => (
  <div className="tableWrap">

  <table>

  <thead>

  <tr>

  {(
  view === 'meetings'
  ? [
  'PV symbol',
  'Date',
  'Agenda item',
  'President',
  'President country',
  'Matching paragraphs',
  'Document',
  ]
  : [
  'PV symbol',
  'Date',
  'Paragraph',
  'Speaker',
  'Country',
  'Text',
  'Matched keywords',
  'Page',
  'Document',
  ]
  ).map(
  header => (
  <th key={header}>
  {header}
  </th>
  )
  )}

  </tr>

  </thead>

  <tbody>

  {displayRows.map(
  (r, index) => (

  <tr
  key={
  `${r.document}-${r.paragraph_id ?? 'meeting'}-${index}`
  }
  tabIndex={0}
  onClick={() =>
  setSelected(r)
  }
  onKeyDown={e => {
  if (
  e.key === 'Enter' ||
  e.key === ' '
  ) {
  e.preventDefault();
  setSelected(r);
  }
  }}
  >

  <td className="symbol">
  {r.document}
  </td>

  <td>
  {show(r.meeting_date)}
  </td>

  {view === 'meetings' ? (
  <>

  <td className="title">
  {show(r.agenda_item)}
  </td>

  <td>
  {show(r.president)}
  </td>

  <td>
  {show(
  r.president_country
  )}
  </td>

  <td>
  {show(
  r.matched_paragraphs
  )}
  </td>

  </>
  ) : (
  <>

  <td>
  {show(r.paragraph_id)}
  </td>

  <td>
  {show(r.speaker)}
  </td>

  <td>
  {show(r.country)}
  </td>

  <td className="paragraphCell">

  {highlight(r.paragraph_text || '', r.section ? highlightsForSection(r.paragraph_text || '', r.section) : terms)}

  </td>
  <td>
  {show(r.matched_keywords)}
  </td>

  <td>
  {show(r.page)}
  </td>

  </>
  )}

  <td>

  <a
  href={
  pdfLink(r.document)
  }
  target="_blank"
  rel="noopener noreferrer"
  onClick={e =>
  e.stopPropagation()
  }
  >
  UN document ↗
  </a>

  </td>

  </tr>

  )
  )}

  </tbody>

  </table>

  {!isLoading &&
  !error &&
  displayRows.length === 0 && (

  <div className="empty">
  No matching records.
  Try changing the search or filters.
  </div>

  )}

  </div>

  );

  return (
  <main className="shell">

  {/* HEADER */}

  <header className="hero compactHero">
  <div className="kicker">
  <span className="dot" />
  SECURITY COUNCIL · DOCUMENT RESEARCH
  </div>
  
  <h1>PV Meetings <em>Explorer</em></h1>
  </header>

  {/* MAIN WORKSPACE */}

  <section className="workspace">

  {/* SEARCH TOOLBAR */}

  <div className="toolbar">
  <button
  className="secondary topicsToggle"
  onClick={() => setTopicsOpen(true)}
  >
  ☰ Part III sections
  </button>

  <label className="search">
  Free-text keywords (comma-separated)

  <input
  value={query}
  onChange={e => {
  setQuery(e.target.value);
  setMode('free');
  setPage(1);
  }}
  placeholder="e.g. ceasefire, humanitarian access"
  />
  </label>
  {mode === 'structured' && <button className="secondary" onClick={startFreeSearch}>Use free-text search</button>}

  <label>
  Match

  <select
  disabled={mode === 'structured'}
  value={logic}
  onChange={e => {
  setLogic(
  e.target.value as Logic
  );
  setPage(1);
  }}
  >
  <option value="any">
  Any keyword (OR)
  </option>

  <option value="all">
  All keywords (AND)
  </option>
  </select>
  </label>

  <label>
  Sort

  <select
  value={sort}
  onChange={e => {
  setSort(
  e.target.value as Sort
  );
  setPage(1);
  setSectionPages({});
  }}
  >
  <option value="newest">
  Newest first
  </option>

  <option value="oldest">
  Oldest first
  </option>

  <option value="symbol">
  Symbol A–Z
  </option>
  </select>
  </label>

  <button
  className="secondary"
  onClick={clear}
  >
  Clear filters
  </button>

  <button
  className="export"
  disabled={
  loading || !visibleRows.length
  }
  onClick={exportCsv}
  >
  ↓ Export page CSV
  </button>

  </div>

  {topicsOpen && (
  <div className="topicsOverlay"
  onMouseDown={e => {
  if (e.target === e.currentTarget) {
  setTopicsOpen(false);
  }
  }}
  >
  <aside className="topicsSidebar">
  <button 
  className="close"
  onClick={() => setTopicsOpen(false)}
  >
  Close ×
  </button>

  <div className="presetHeading">
    <div>
      <h2>Part III</h2>
      <p>Choose which sections to include in a structured search.</p>
      <p>The predefined primary and secondary keyword rules apply to the latest year available in the database. Each selected section is searched separately.</p>
    </div>
  </div>
  <fieldset className="sectionChoices">
    <legend>Sections to search</legend>
    {OFFICE_SECTION_LABELS.map(({id, label}) => (
      <label key={id} className="sectionChoice">
        <input type="checkbox" checked={checkedSections.includes(id)} onChange={() => toggleSection(id)} />
        <span>{label.replace('Part III · ', '')}</span>
      </label>
    ))}
  </fieldset>
  <div className="sidebarButtons">
    <button className="secondary" type="button" onClick={() => setCheckedSections([...SECTION_IDS])}>Select all</button>
    <button className="secondary" type="button" onClick={() => setCheckedSections([])}>Clear selection</button>
  </div>
  <button className="sectionSearch" type="button" disabled={checkedSections.length === 0} onClick={startSectionSearch}>
    Search {checkedSections.length} selected section{checkedSections.length === 1 ? '' : 's'}
  </button>
  <p className="tip">Free-text search remains available in the main search bar. It uses the original search function and does not use these section rules.</p>
  </aside>
  </div>
  )}

  {/* VIEW TABS */}

  <div className="tabs">

  <button
  className={
  view === 'paragraphs'
  ? 'active'
  : ''
  }
  onClick={() => {
  changeView('paragraphs');
  }}
  >
  Paragraphs
  </button>

  <button
  className={
  view === 'meetings'
  ? 'active'
  : ''
  }
  onClick={() => {
  changeView('meetings');
  }}
  >
  PV meetings
  </button>

  </div>

  {/* ADVANCED FILTERS */}

  <div className="filterGrid">

  <label>
  From date

  <input
  type="date"
  value={filters.from}
  onChange={e =>
  updateFilter(
  'from',
  e.target.value
  )
  }
  />
  </label>

  <label>
  To date

  <input
  type="date"
  min={
  filters.from || undefined
  }
  value={filters.to}
  onChange={e =>
  updateFilter(
  'to',
  e.target.value
  )
  }
  />
  </label>

  <label>
  PV symbol

  <input
  placeholder="S/PV.9841"
  value={filters.document}
  onChange={e =>
  updateFilter(
  'document',
  e.target.value
  )
  }
  />
  </label>

  <label>
  Agenda

  <input
  placeholder="Agenda contains…"
  value={filters.agenda}
  onChange={e =>
  updateFilter(
  'agenda',
  e.target.value
  )
  }
  />
  </label>

  <label>
  Speaker

  <input
  placeholder="Speaker contains…"
  value={filters.speaker}
  onChange={e =>
  updateFilter(
  'speaker',
  e.target.value
  )
  }
  />
  </label>

  <label>
  Country

  <input
  placeholder="Country contains…"
  value={filters.country}
  onChange={e =>
  updateFilter(
  'country',
  e.target.value
  )
  }
  />
  </label>

  </div>

  {filters.from &&
  filters.to &&
  filters.from > filters.to && (

  <p className="hint">
  The start date is after the end date.
  </p>

  )}

  {/* ERROR DISPLAY */}

  {error && (

  <div
  role="alert"
  className="error"
  >

  <b>
  Database query failed:
  </b>

  {' '}{error}

  <br />

  Check the Supabase URL,
  publishable/anon key,
  the search RPC functions, and read permissions.

  </div>

  )}

  {/* SEARCH RESULTS */}
  {mode === 'free' ? (
    <>
      <p className="count">
        {loading ? 'Searching…' : `${total.toLocaleString()} matching ${view} · Page ${page} of ${Math.max(1, pageCount)}`}
        {' '}· Select a row to read the full meeting
      </p>
      {renderTable(rows, loading)}
      <div className="pagination">
        <button className="secondary" disabled={page <= 1 || loading} onClick={() => setPage(p => p - 1)}>← Previous</button>
        <span>Page {page} / {Math.max(1, pageCount)}</span>
        <button className="secondary" disabled={loading || page >= pageCount} onClick={() => setPage(p => p + 1)}>Next →</button>
      </div>
    </>
  ) : (
    <div className="sectionResults">
      <p className="count">
        Part III · {activeSections.length} active section{activeSections.length === 1 ? '' : 's'}
        {latestYear ? ` · Latest database year: ${latestYear}` : ''}
        {loading ? ' · Searching section by section…' : ''}
      </p>
      {activeSections.length === 0 && <p className="empty">No sections selected. Open the sidebar to enable sections.</p>}
      {activeSections.map(section => {
        const current = sectionData[section];
        const currentPage = sectionPages[section] || 1;
        const pages = Math.ceil((current?.total || 0) / PAGE_SIZE);
        const label = OFFICE_SECTION_LABELS.find(s => s.id === section)?.label || section;
        return (
          <section className="sectionGroup" key={section} aria-label={label}>
            <h2>{label}</h2>
            {current?.error && <p className="error" role="alert">{current.error}</p>}
            <p className="count">{current ? `${current.total.toLocaleString()} matching ${view}` : 'Waiting for section results…'}</p>
            {current && !current.error && renderTable(current.rows, loading)}
            {current && pages > 1 && (
              <div className="pagination">
                <button className="secondary" disabled={loading || currentPage <= 1} onClick={() => setSectionPages(prev => ({...prev, [section]: currentPage - 1}))}>← Previous</button>
                <span>Page {currentPage} / {pages}</span>
                <button className="secondary" disabled={loading || currentPage >= pages} onClick={() => setSectionPages(prev => ({...prev, [section]: currentPage + 1}))}>Next →</button>
              </div>
            )}
          </section>
        );
      })}
    </div>
  )}

  <p className="tip">
  CSV exports only currently displayed rows
  (up to {PAGE_SIZE} per selected section),
  not all matches.
  New PVs added to Supabase become
  searchable without redeploying.
  </p>

  </section>

  {/* MEETING VIEWER */}

  {selected && (

  <div
  className="scrim"
  onMouseDown={e => {
  if (
  e.target ===
  e.currentTarget
  ) {
  setSelected(null);
  }
  }}
  >

  <aside
  className="drawer"
  role="dialog"
  aria-modal="true"
  aria-label={
  `Meeting ${selected.document}`
  }
  >

  <button
  className="close"
  onClick={() =>
  setSelected(null)
  }
  >
  Close ×
  </button>

  <div className="kicker">
  SECURITY COUNCIL · PV MEETING
  </div>

  <h2>
  {selected.document}
  </h2>

  <div className="detail">

  <span>
  {show(
  selected.meeting_date
  )}
  </span>

  <span>
  {context.length} paragraphs loaded
  </span>

  </div>

  <p>
  <b>Agenda:</b>{' '}
  {show(
  selected.agenda_item
  )}
  </p>

  <p>
  <b>President:</b>{' '}
  {show(selected.president)}
  {' '}(
  {show(
  selected.president_country
  )}
  )
  </p>

  <p className="links">

  <a
  href={
  pdfLink(
  selected.document
  )
  }
  target="_blank"
  rel="noopener noreferrer"
  >
  Open original UN document ↗
  </a>

  </p>

  <div className="intro">
  Paragraphs are shown in database order.
  The highlighted paragraph (if any)
  is your search result;
  other paragraphs provide context.
  </div>

  {contextLoading && (

  <p className="count">
  Loading meeting paragraphs…
  </p>

  )}

  {contextError && (

  <p className="error">
  Could not load paragraph context:
  {' '}{contextError}
  </p>

  )}

  {!contextLoading &&
  !contextError &&
  context.length === 0 && (

  <p>
  No paragraphs available
  for this meeting.
  </p>

  )}

  {context.map(
  p => (

  <div
  className={
  `para ${
  p.paragraph_id ===
  selected.paragraph_id
  ? 'focusedPara'
  : ''
  }`
  }
  key={p.paragraph_id}
  >

  <span>
  {p.paragraph_id}
  </span>

  <div>

  <div className="paraMeta">

  {show(p.speaker)}
  {' '}·{' '}
  {show(p.country)}
  {' '}· PDF page{' '}
  {show(p.page)}

  </div>

  <p>
  {highlight(p.text, selected.section ? highlightsForSection(p.text, selected.section) : terms)}
  </p>

  </div>

  </div>

  )
  )}

  </aside>

  </div>

  )}

  <style jsx>{`
    .sectionChoices { border: 0; padding: 0; margin: 1rem 0; min-width: 0; }
    .sectionChoices legend { font-weight: 700; margin-bottom: .7rem; }
    .sectionChoice { display: flex; flex-direction: row; align-items: flex-start; gap: .7rem; padding: .8rem .4rem; cursor: pointer; border-bottom: 1px solid #e5e7eb; line-height: 1.4; }
    .sectionChoice input { width: 1.15rem; height: 1.15rem; flex: 0 0 auto; margin: .15rem 0 0; accent-color: #145b77; }
    .sidebarButtons { display: flex; flex-wrap: wrap; gap: .6rem; margin: .7rem 0 1rem; }
    .sectionSearch { border: 0; border-radius: .6rem; background: #145b77; color: white; padding: .85rem 1rem; width: 100%; cursor: pointer; font-weight: 700; }
    .sectionSearch:disabled { opacity: .5; cursor: not-allowed; }
    .sectionResults { display: grid; gap: 1.8rem; }
    .sectionGroup { min-width: 0; }
    .sectionGroup h2 { font-size: 1.15rem; margin: .6rem 0; }
  `}</style>
  </main>
  );
}
