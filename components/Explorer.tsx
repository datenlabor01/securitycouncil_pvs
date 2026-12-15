'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Archive, ArrowLeft, ArrowRight, BookOpenText, CalendarRange, Check,
  ChevronDown, ChevronUp, CircleHelp, Database, ExternalLink, FileText,
  FilterX, Globe2, Layers3, Menu, Pencil, RotateCcw, Search, SlidersHorizontal,
  Sparkles, X
} from 'lucide-react';
import { DEFAULT_PRESETS, parseTerms, pdfLink } from '@/lib/keywords';
import { EMPTY_FILTERS, PAGE_SIZE, type ContextParagraph, type Filters, type Mode, type Preset, type Result } from '@/lib/models';

const LABELS = [
  'Section 01', 'Section 02', 'Section 03', 'Section 04', 'Section 05',
  'Section 06', 'Section 07', 'Section 08', 'Section 09', 'Section 10'
];

type SearchState = { query: string; mode: Mode; filters: Filters; page: number };

function formatDate(date: string) {
  if (!date) return 'Date unavailable';
  const parsed = new Date(`${date}T12:00:00Z`);
  return Number.isNaN(parsed.getTime()) ? date : parsed.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}
function highlightText(text: string, terms: string[]) {
  const sorted = [...terms].filter(Boolean).sort((a,b) => b.length - a.length);
  if (!sorted.length) return text;
  const regex = new RegExp(sorted.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'gi');
  // Use a non-regex alternative when the regex contains edge-case symbols.
  const nodes: React.ReactNode[] = [];
  let start = 0;
  for (const match of text.matchAll(regex)) {
    if (match.index > start) nodes.push(text.slice(start, match.index));
    nodes.push(<mark key={`${match.index}-${nodes.length}`}>{match[0]}</mark>);
    start = match.index + match[0].length;
  }
  if (start < text.length) nodes.push(text.slice(start));
  return nodes;
}

function ResultCard({ result, terms }: { result: Result; terms: string[] }) {
  const [open, setOpen] = useState(false);
  const [context, setContext] = useState<ContextParagraph[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function toggleContext() {
    if (open) { setOpen(false); return; }
    setOpen(true);
    if (context) return;
    setBusy(true); setError('');
    try {
      const url = `/api/context?document=${encodeURIComponent(result.document)}&paragraphId=${result.paragraph_id}`;
      const response = await fetch(url);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Context unavailable');
      setContext(data.paragraphs);
    } catch (e) { setError(e instanceof Error ? e.message : 'Context unavailable'); }
    finally { setBusy(false); }
  }
  return <article className="result-card">
    <div className="result-meta">
      <span className="symbol-pill"><FileText size={13}/>{result.document}</span>
      <span className="result-meta-text"><CalendarRange size={13}/>{formatDate(result.meeting_date)}</span>
      {result.page != null && <span className="result-meta-text">Page {result.page}</span>}
      <span className="paragraph-count">¶ {result.paragraph_id}</span>
    </div>
    <div className="result-person"><span className="avatar">{(result.speaker || '?').replace(/^(Mr\.|Ms\.|Mrs\.|Dr\.)\s*/, '').slice(0,1).toUpperCase()}</span><div><strong>{result.speaker || 'Speaker not identified'}</strong><span>{result.country || 'Country not identified'}</span></div></div>
    <p className="result-text">{highlightText(result.text, terms)}</p>
    {result.agenda_item && <div className="agenda-line"><BookOpenText size={14}/><span title={result.agenda_item}>{result.agenda_item}</span></div>}
    <div className="result-actions">
      <button className="quiet-button" onClick={toggleContext} aria-expanded={open} aria-label={`Show surrounding paragraphs for ${result.document} paragraph ${result.paragraph_id}`}>
        <Layers3 size={15}/> {open ? 'Hide context' : 'View context'} {open ? <ChevronUp size={14}/> : <ChevronDown size={14}/>}
      </button>
      <a className="quiet-button pdf-link" href={pdfLink(result.document, result.page)} target="_blank" rel="noopener noreferrer" aria-label={`Open UN original for ${result.document}`}>
        <ExternalLink size={15}/> Original UN document
      </a>
    </div>
    {open && <div className="context-panel">
      <div className="context-heading">SURROUNDING PARAGRAPHS <span>Same meeting · ±2 paragraphs</span></div>
      {busy && <p className="muted">Loading context…</p>}
      {error && <p className="error-copy">{error}</p>}
      {context?.map(item => <div key={`${item.document}-${item.paragraph_id}`} className={`context-item${item.is_match ? ' context-selected' : ''}`}>
        <div className="context-label">¶ {item.paragraph_id} · {item.speaker || 'Unidentified speaker'}{item.country ? ` · ${item.country}` : ''}</div>
        <p>{highlightText(item.text, terms)}</p>
      </div>)}
    </div>}
  </article>;
}

export default function Explorer() {
  const [presets, setPresets] = useState<Preset[]>(DEFAULT_PRESETS);
  const [presetId, setPresetId] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState('');
  const [editTerms, setEditTerms] = useState('');
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<Mode>('OR');
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [draft, setDraft] = useState<SearchState | null>(null);
  const [results, setResults] = useState<Result[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [options, setOptions] = useState<Record<string,string[]>>({});
  const [focusedFacet, setFocusedFacet] = useState<keyof Filters | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const requestNumber = useRef(0);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('pv-explorer-presets-v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length === 10 && parsed.every(x => typeof x.label === 'string' && typeof x.terms === 'string' && typeof x.id === 'string')) setPresets(parsed);
      }
    } catch { /* private mode or malformed storage: use defaults */ }
  }, []);

  useEffect(() => {
    if (!focusedFacet || !['country','speaker','agenda'].includes(focusedFacet)) return;
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/facets?field=${focusedFacet}&q=${encodeURIComponent(filters[focusedFacet])}`);
        if (!res.ok) return;
        const data = await res.json();
        setOptions(o => ({ ...o, [focusedFacet]: data.options || [] }));
      } catch { /* free-form text still works */ }
    }, 280);
    return () => clearTimeout(timer);
  }, [focusedFacet, filters]);

  function updateFilter(key: keyof Filters, value: string) { setFilters(f => ({ ...f, [key]: value })); }
  function selectPreset(preset: Preset) {
    if (presetId === preset.id) { setPresetId(null); setQuery(''); }
    else { setPresetId(preset.id); setQuery(preset.terms); }
    setSidebarOpen(false);
  }
  function beginEdit(preset: Preset) { setEditId(preset.id); setEditLabel(preset.label); setEditTerms(preset.terms); }
  function saveEdit() {
    if (!editId || !editLabel.trim() || !editTerms.trim()) return;
    try { parseTerms(editTerms); } catch(e) { setError(e instanceof Error ? e.message : 'Invalid terms'); return; }
    const updated = presets.map(p => p.id === editId ? { ...p, label: editLabel.trim().slice(0,80), terms: editTerms.trim() } : p);
    setPresets(updated);
    if (presetId === editId) setQuery(editTerms.trim());
    try { localStorage.setItem('pv-explorer-presets-v1', JSON.stringify(updated)); } catch { /* browser storage blocked */ }
    setEditId(null); setError('');
  }
  function restorePresets() {
    setPresets(DEFAULT_PRESETS);
    if (presetId) setQuery(DEFAULT_PRESETS.find(p => p.id === presetId)?.terms || '');
    try { localStorage.removeItem('pv-explorer-presets-v1'); } catch { /* ignore */ }
  }
  async function executeSearch(state: SearchState) {
    try { parseTerms(state.query); } catch(e) { setError(e instanceof Error ? e.message : 'Invalid keywords'); return; }
    const id = ++requestNumber.current;
    setDraft(state); setLoading(true); setError('');
    try {
      const res = await fetch('/api/search', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(state), cache: 'no-store' });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || 'Search unavailable');
      if (id !== requestNumber.current) return;
      setResults(body.results || []); setTotal(body.total || 0);
    } catch(e) {
      if (id !== requestNumber.current) return;
      setError(e instanceof Error ? e.message : 'Search unavailable'); setResults([]); setTotal(0);
    } finally { if (id === requestNumber.current) setLoading(false); }
  }
  function submit(event: React.FormEvent) { event.preventDefault(); void executeSearch({ query, mode, filters, page: 1 }); }
  function goToPage(page: number) {
    if (!draft || page < 1 || page > Math.ceil(total / PAGE_SIZE)) return;
    void executeSearch({ ...draft, page });
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  const activeTerms = (() => { try { return draft ? parseTerms(draft.query) : []; } catch { return []; } })();
  const hasSearch = !!draft;
  const currentPage = draft?.page || 1;
  const lastPage = Math.ceil(total / PAGE_SIZE);
  return <div className="app-shell">
    <aside className={`sidebar${sidebarOpen ? ' sidebar-visible' : ''}`}>
      <div className="brand"><div className="brand-icon"><Globe2 size={25} strokeWidth={1.6}/></div><div><strong>COUNCIL<span>RECORD</span></strong><small>THE PV EXPLORER</small></div><button className="side-close" onClick={() => setSidebarOpen(false)} aria-label="Close sidebar"><X size={18}/></button></div>
      <div className="side-overline">RESEARCH WORKSPACE</div>
      <div className="sidebar-nav-active"><Search size={17}/> Paragraph search <span className="sidebar-nav-dot"/></div>
      <div className="section-title-row"><div className="side-overline">KEYWORD SECTIONS <span>10 PRESETS</span></div></div>
      <p className="sidebar-description">Choose a topic to populate your search. Every section is editable.</p>
      <div className="preset-list">{presets.map((preset, idx) => <div key={preset.id} className={`preset-row${presetId === preset.id ? ' active' : ''}`}>
        <button className="preset-select" onClick={() => selectPreset(preset)} title={preset.terms} aria-pressed={presetId === preset.id}>
          <span className="preset-number">{String(idx + 1).padStart(2,'0')}</span><span>{preset.label}</span>
        </button><button className="preset-edit" title={`Edit ${preset.label}`} aria-label={`Edit ${preset.label}`} onClick={() => beginEdit(preset)}><Pencil size={14}/></button>
      </div>)}</div>
      <button className="restore-button" onClick={restorePresets}><RotateCcw size={14}/> Restore default keywords</button>
      <div className="sidebar-bottom"><div className="sidebar-bottom-icon"><Database size={17}/></div><div><strong>CONNECTED DATA</strong><p>English Security Council PV records<br/>Powered by Supabase</p></div></div>
    </aside>
    {sidebarOpen && <button className="scrim" onClick={() => setSidebarOpen(false)} aria-label="Close navigation"/>}
    <main className="main-area">
      <div className="topbar"><button className="mobile-menu" onClick={() => setSidebarOpen(true)} aria-label="Open sections"><Menu size={21}/></button><span className="breadcrumb">RESEARCH TOOLS <span>/</span> PARAGRAPH EXPLORER</span><span className="topbar-label"><span className="live-dot"/> ENGLISH RECORDS</span></div>
      <div className="content-wrap">
        <div className="hero">
          <div className="hero-dots" aria-hidden="true"/>
          <div className="eyebrow"><span className="eyebrow-mark"/> SECURITY COUNCIL · VERBATIM RECORDS</div>
          <h1>Find the words.<br/><em>Follow the record.</em></h1>
          <p>Search what was said in the Security Council — across meetings, speakers, countries and agenda items, down to the paragraph.</p>
          <div className="hero-caption"><span><BookOpenText size={15}/> Primary-source paragraphs</span><span><Layers3 size={15}/> Original context</span><span><ExternalLink size={15}/> UN document links</span></div>
        </div>
        <form className="search-surface" onSubmit={submit}>
          <div className="form-heading"><div className="heading-icon"><Search size={20}/></div><div><h2>Search the records</h2><p>Precise language. Relevant evidence.</p></div><div className="form-identifier">01 / SEARCH</div></div>
          <div className="field-caption"><label htmlFor="keyword-search">KEYWORDS & PHRASES</label><span className="field-help"><CircleHelp size={13}/> Separate with commas; use quotes for exact phrases</span></div>
          <div className="search-input-wrap"><Search size={21}/><input id="keyword-search" type="text" value={query} onChange={e => { setQuery(e.target.value); setPresetId(null); }} placeholder={'e.g. "protection of civilians", ceasefire, humanitarian access'} aria-label="Keyword search"/><span className="shortcut">↵</span></div>
          <div className="operator-row"><span className="operator-label">MATCH TERMS USING</span><div className="segmented" role="group" aria-label="Term matching logic"><button type="button" className={mode==='OR'?'selected':''} aria-pressed={mode==='OR'} onClick={() => setMode('OR')}>OR <span>Any term</span></button><button type="button" className={mode==='AND'?'selected':''} aria-pressed={mode==='AND'} onClick={() => setMode('AND')}>AND <span>All terms</span></button></div><div className="operator-explain"><Sparkles size={15}/> Exact phrases are matched literally, ignoring case.</div></div>
          <div className="filter-heading"><div><SlidersHorizontal size={16}/> Refine your search</div><button type="button" onClick={() => setFilters(EMPTY_FILTERS)}><FilterX size={14}/> Clear filters</button></div>
          <div className="filters-grid">
            <div className="filter-field"><label htmlFor="date-from">DATE FROM</label><input id="date-from" type="date" value={filters.from} onChange={e=>updateFilter('from',e.target.value)}/></div>
            <div className="filter-field"><label htmlFor="date-to">DATE TO</label><input id="date-to" type="date" value={filters.to} onChange={e=>updateFilter('to',e.target.value)}/></div>
            {(['country','speaker','agenda'] as const).map(field=><div className={`filter-field ${field==='agenda'?'filter-wide':''}`} key={field}><label htmlFor={`f-${field}`}>{field === 'agenda' ? 'AGENDA ITEM' : field.toUpperCase()}</label><input id={`f-${field}`} list={`options-${field}`} autoComplete="off" placeholder={field==='country'?'All countries / delegations':field==='speaker'?'Any speaker':'Any agenda item'} value={filters[field]} onFocus={()=>setFocusedFacet(field)} onChange={e=>updateFilter(field,e.target.value)}/><datalist id={`options-${field}`}>{(options[field]||[]).map(option=><option value={option} key={option}/>)}</datalist></div>)}
            <div className="filter-field"><label htmlFor="f-symbol">PV DOCUMENT</label><input id="f-symbol" placeholder="e.g. S/PV.9842" value={filters.symbol} onChange={e=>updateFilter('symbol',e.target.value)}/></div>
          </div>
          {error && <div className="form-error" role="alert">{error}</div>}
          <div className="submit-row"><div className="search-disclaimer"><Check size={14}/> Read-only searches. Original records stay unchanged.</div><button className="primary-button" type="submit" disabled={loading}><Search size={18}/>{loading?'Searching…':'Search paragraphs'}<ArrowRight size={18}/></button></div>
        </form>
        <section ref={resultsRef} className="results-section" aria-live="polite">
          <div className="results-title-row"><div><span className="section-overline">02 / RESULTS</span><h2>Matching paragraphs</h2><p>{hasSearch ? loading ? 'Finding relevant passages…' : error ? 'Unable to display matches' : `${total.toLocaleString('en-US')} ${total===1?'paragraph':'paragraphs'} found` : 'Your evidence, in its original context.'}</p></div>{hasSearch && !loading && !error && <span className="count-chip">{total.toLocaleString('en-US')} MATCHES</span>}</div>
          {!hasSearch && <div className="empty-state"><div className="empty-art"><Archive size={32} strokeWidth={1.4}/></div><h3>The record is ready to explore.</h3><p>Enter keywords, select one of the 10 research sections, or use a date, speaker, country or agenda filter to start.</p></div>}
          {hasSearch && loading && <div className="result-skeletons"><div/><div/><div/></div>}
          {hasSearch && !loading && !error && total===0 && <div className="empty-state"><div className="empty-art"><Search size={32}/></div><h3>No matching paragraphs</h3><p>Try fewer keywords, switch from AND to OR, or broaden the filters.</p></div>}
          {hasSearch && !loading && !error && results.length>0 && <><div className="results-list">{results.map(result => <ResultCard result={result} terms={activeTerms} key={`${result.document}-${result.paragraph_id}`}/>)}</div><div className="pagination"><span>Showing {((currentPage-1)*PAGE_SIZE+1).toLocaleString('en-US')}–{Math.min(currentPage*PAGE_SIZE,total).toLocaleString('en-US')} of {total.toLocaleString('en-US')}</span><div><button disabled={currentPage<=1} onClick={()=>goToPage(currentPage-1)}><ArrowLeft size={16}/> Previous</button><span>Page {currentPage} of {lastPage}</span><button disabled={currentPage>=lastPage} onClick={()=>goToPage(currentPage+1)}>Next <ArrowRight size={16}/></button></div></div></>}
        </section>
        <footer className="footer"><span>COUNCIL<span>RECORD</span></span><p>An independent research interface for UN Security Council public documents. Not an official United Nations product.</p></footer>
      </div>
    </main>
    {editId && <div className="dialog-backdrop" onMouseDown={e => { if(e.target===e.currentTarget)setEditId(null); }}><div className="edit-dialog" role="dialog" aria-modal="true" aria-labelledby="edit-title"><div className="dialog-head"><div><span className="section-overline">CUSTOMIZE YOUR WORKSPACE</span><h2 id="edit-title">Edit keyword section</h2></div><button onClick={()=>setEditId(null)} aria-label="Close editor"><X size={20}/></button></div><label htmlFor="edit-label">SECTION NAME</label><input id="edit-label" value={editLabel} onChange={e=>setEditLabel(e.target.value)} maxLength={80}/><label htmlFor="edit-terms">KEYWORDS & EXACT PHRASES</label><textarea id="edit-terms" value={editTerms} onChange={e=>setEditTerms(e.target.value)} rows={4}/><p>Separate keywords with commas. Wrap multi-word phrases in double quotes. The preset is saved in this browser only.</p><div className="dialog-actions"><button onClick={()=>setEditId(null)} className="cancel-button">Cancel</button><button onClick={saveEdit} disabled={!editLabel.trim()||!editTerms.trim()} className="primary-button"><Check size={16}/> Save section</button></div></div></div>}
  </div>;
}
