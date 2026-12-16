'use client';

import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { OFFICE_SECTION_LABELS } from './keyword-rules';
import { highlightsForParagraph, officeRules, qualifiedRules } from './keyword-search';

type View = 'meetings' | 'paragraphs';
type Sort = 'newest' | 'oldest' | 'symbol';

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
 total_count: number;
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

 const [officeSection, setOfficeSection] = useState('all');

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

 // Static Office Script rules; all rules within the selected section(s) are ORed.
 // Secondary terms (when specified) are ORed within each individual rule.
 const conditionalRules = useMemo(() => officeRules(officeSection), [officeSection]);

 // Search Supabase.

 useEffect(() => {
 let active = true;

 if (!db) {
 setError(
 'Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in Vercel.'
 );
 return;
 }

 const timer = setTimeout(async () => {
 setLoading(true);
 setError('');

 const { data, error: requestError } = await db.rpc(
 'pv_explorer_search_conditional_v1',
 {
 p_rules: conditionalRules,
 p_logic: 'any',
 p_view: view,
 p_from: filters.from || null,
 p_to: filters.to || null,
 p_document: filters.document,
 p_agenda: filters.agenda,
 p_speaker: filters.speaker,
 p_country: filters.country,
 p_sort: sort,
 p_page: page,
 p_page_size: PAGE_SIZE,
 }
 );

 if (!active) return;

 if (requestError) {
 setRows([]);
 setTotal(0);

 setError(
 `${requestError.message}${
 requestError.hint
 ? ` — ${requestError.hint}`
 : ''
 }`
 );
 } else {
 const found = (data || []) as Result[];

 setRows(found);

 setTotal(
 Number(found[0]?.total_count || 0)
 );
 }

 setLoading(false);
 }, 250);

 return () => {
 active = false;
 clearTimeout(timer);
 };
 }, [
 view,
 filters,
 sort,
 page,
 conditionalRules,
 ]);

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

 const paragraphHighlights = (text: string) =>
 highlightsForParagraph(text, conditionalRules);
 const matchedRulesFor = (text: string) =>
 qualifiedRules(text, conditionalRules);
 const matchedKeywordNames = (text: string) =>
 matchedRulesFor(text).map(r => r.term).join(', ');
 const matchedSectionNames = (text: string) =>
 [...new Set(matchedRulesFor(text).filter(r => r.section).map(r => `${r.part} · ${r.section}`))].join(', ');

 const pageCount =
 Math.ceil(total / PAGE_SIZE);

 const updateFilter = (
 key: keyof typeof filters,
 value: string
 ) => {
 setPage(1);

 setFilters(old => ({
 ...old,
 [key]: value,
 }));
 };

 const clear = () => {
 setOfficeSection('all');
 setPage(1);
 setFilters({
 from: '',
 to: '',
 document: '',
 agenda: '',
 speaker: '',
 country: '',
 });
 setSort('newest');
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
 'page',
 ];

 const addKeywords = view === 'paragraphs';
 const content = [
 [...cols, ...(addKeywords ? ['matched_keywords', 'matched_sections'] : [])].map(csvCell).join(','),
 ...rows.map(r => [
 ...cols.map(c => csvCell(r[c])),
 ...(addKeywords ? [csvCell(matchedKeywordNames(r.paragraph_text || '')), csvCell(matchedSectionNames(r.paragraph_text || ''))] : []),
 ].join(',')),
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
 `pv_${view}_page_${page}_${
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
 <label>
 Repertoire section
 <select value={officeSection} onChange={e => {
 setOfficeSection(e.target.value);
 setPage(1);
 }}>
 <option value="all">All four Part III sections</option>
 {OFFICE_SECTION_LABELS.map(s => (
 <option key={s.id} value={s.id}>{s.label}</option>
 ))}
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
 loading || !rows.length
 }
 onClick={exportCsv}
 >
 ↓ Export page CSV
 </button>

 </div>

 <p className="hint">
 Fixed Office Script rules · {conditionalRules.length} primary keyword rules in this selection.
 Each rule matches its primary term and, where defined, at least one secondary
 term in the same paragraph. Matches across rules use OR. This version has no
 editable presets or custom keyword entries.
 </p>

  {/* VIEW TABS */}

 <div className="tabs">

 <button
 className={
 view === 'paragraphs'
 ? 'active'
 : ''
 }
 onClick={() => {
 setView('paragraphs');
 setPage(1);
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
 setView('meetings');
 setPage(1);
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

 Check the Supabase URL, publishable/anon key,
 pv_explorer_search_conditional_v1 SQL function, and read permissions.

 </div>

 )}

 {/* RESULT COUNT */}

 <p className="count">

 {loading
 ? 'Searching…'
 : `${total.toLocaleString()} matching ${view} · Page ${page} of ${Math.max(1, pageCount)}`}

 {' '}· Select a row to read the full meeting

 </p>

 {/* RESULTS TABLE */}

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

 {rows.map(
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

 {highlight(
 r.paragraph_text || '',
 paragraphHighlights(r.paragraph_text || '')
 )}

 </td>

 {view === 'paragraphs' && (
 <td>
 {show(matchedKeywordNames(r.paragraph_text || ''))}
 {matchedSectionNames(r.paragraph_text || '') && (
 <small> · {matchedSectionNames(r.paragraph_text || '')}</small>
 )}
 </td>
 )}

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

 {!loading &&
 !error &&
 rows.length === 0 && (

 <div className="empty">
 No matching records.
 Try clearing a filter or changing the Repertoire section.
 </div>

 )}

 </div>

 {/* PAGINATION */}

 <div className="pagination">

 <button
 className="secondary"
 disabled={
 page <= 1 || loading
 }
 onClick={() =>
 setPage(p => p - 1)
 }
 >
 ← Previous
 </button>

 <span>
 Page {page} / {
 Math.max(1, pageCount)
 }
 </span>

 <button
 className="secondary"
 disabled={
 loading ||
 page >= pageCount
 }
 onClick={() =>
 setPage(p => p + 1)
 }
 >
 Next →
 </button>

 </div>

 <p className="tip">
 CSV exports the current page
 (up to {PAGE_SIZE} rows),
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
 {highlight(
 p.text,
 paragraphHighlights(p.text)
 )}
 </p>

 </div>

 </div>

 )
 )}

 </aside>

 </div>

 )}

 </main>
 );
}