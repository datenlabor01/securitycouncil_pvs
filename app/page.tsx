'use client';

import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@supabase/supabase-js';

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
  total_count: number;
};

type Context = {
  paragraph_id: number;
  speaker: string | null;
  country: string | null;
  text: string;
  page: number | null;
};

const DEFAULT_PRESETS: Preset[] = [
  {
    name: 'Protection of civilians',
    terms: 'protection of civilians, civilian casualties, humanitarian access',
  },
  {
    name: 'Women, peace and security',
    terms: 'women peace and security, women and girls, gender-based violence',
  },
  {
    name: 'Children and armed conflict',
    terms: 'children and armed conflict, recruitment of children, schools',
  },
  {
    name: 'Peacekeeping',
    terms: 'peacekeeping, peace operation, mandate renewal',
  },
  {
    name: 'Sanctions',
    terms: 'sanctions, arms embargo, asset freeze',
  },
  {
    name: 'Counter-terrorism',
    terms: 'terrorism, terrorist attacks, counter-terrorism',
  },
  {
    name: 'Humanitarian affairs',
    terms: 'humanitarian assistance, humanitarian crisis, displacement',
  },
  {
    name: 'Conflict prevention',
    terms: 'conflict prevention, mediation, preventive diplomacy',
  },
  {
    name: 'Climate and security',
    terms: 'climate change, climate security, natural resources',
  },
  {
    name: 'Accountability and justice',
    terms: 'accountability, international humanitarian law, impunity',
  },
];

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

  const [presets, setPresets] =
    useState<Preset[]>(DEFAULT_PRESETS);

  const [presetsLoaded, setPresetsLoaded] =
    useState(false);

  const [selectedPreset, setSelectedPreset] =
    useState<number | null>(null);

  const [editingPresets, setEditingPresets] =
    useState(false);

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

  // Load editable keyword presets.

  useEffect(() => {
    try {
      const saved = localStorage.getItem(
        'sc-pv-keyword-presets-v1'
      );

      if (saved) {
        const parsed: unknown = JSON.parse(saved);

        if (
          Array.isArray(parsed) &&
          parsed.length === 10 &&
          parsed.every(
            x =>
              x &&
              typeof x.name === 'string' &&
              typeof x.terms === 'string'
          )
        ) {
          setPresets(parsed as Preset[]);
        }
      }
    } catch {
      // Use defaults when storage is unavailable.
    }

    setPresetsLoaded(true);
  }, []);

  // Save edits locally.

  useEffect(() => {
    if (presetsLoaded) {
      try {
        localStorage.setItem(
          'sc-pv-keyword-presets-v1',
          JSON.stringify(presets)
        );
      } catch {
        // Storage may be blocked.
      }
    }
  }, [presets, presetsLoaded]);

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

      const {
        data,
        error: requestError,
      } = await db.rpc(
        'pv_explorer_search_v1',
        {
          p_view: view,
          p_query: query,
          p_logic: logic,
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
    query,
    logic,
    filters,
    sort,
    page,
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
    setQuery('');
    setSelectedPreset(null);
    setLogic('any');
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

  const applyPreset = (index: number) => {
    if (selectedPreset === index) {
      setSelectedPreset(null);
      setQuery('');
    } else {
      setSelectedPreset(index);
      setQuery(presets[index].terms);
    }

    setPage(1);
  };

  const editPreset = (
    index: number,
    field: 'name' | 'terms',
    value: string
  ) => {
    setPresets(old =>
      old.map((p, i) =>
        i === index
          ? { ...p, [field]: value }
          : p
      )
    );

    if (
      index === selectedPreset &&
      field === 'terms'
    ) {
      setQuery(value);
      setPage(1);
    }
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

    const content = [
      cols.map(csvCell).join(','),
      ...rows.map(r =>
        cols.map(c => csvCell(r[c])).join(',')
      ),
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

      <header className="hero">

        <div className="kicker">
          <span className="dot" />
          SECURITY COUNCIL · DOCUMENT RESEARCH
        </div>

        <h1>
          PV Meetings <em>Explorer</em>
        </h1>

        <p>
          Search English Security Council meeting records,
          from meeting-level details to individual statements
          and paragraphs.
        </p>

        <div className="stats">

          <div>
            <strong>
              {loading
                ? '…'
                : total.toLocaleString()}
            </strong>

            <span>
              Matching {
                view === 'meetings'
                  ? 'meetings'
                  : 'paragraphs'
              }
            </span>
          </div>

          <div>
            <strong>{rows.length}</strong>
            <span>Results on this page</span>
          </div>

          <div>
            <strong>10</strong>
            <span>Editable topic presets</span>
          </div>

        </div>

      </header>

      {/* MAIN WORKSPACE */}

      <section className="workspace">

        {/* SEARCH TOOLBAR */}

        <div className="toolbar">

          <label className="search">
            Keywords (comma-separated)

            <input
              value={query}
              onChange={e => {
                setQuery(e.target.value);
                setSelectedPreset(null);
                setPage(1);
              }}
              placeholder="e.g. ceasefire, humanitarian access"
            />
          </label>

          <label>
            Match

            <select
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

        {/* KEYWORD PRESETS */}

        <div className="presetHeading">

          <div>
            <h2>Topic presets</h2>

            <p>
              Choose a section to apply its terms.
              Edit all ten; changes are saved
              in this browser.
            </p>
          </div>

          <div className="presetActions">

            <button
              className="secondary"
              onClick={() =>
                setEditingPresets(v => !v)
              }
            >
              {editingPresets
                ? 'Done editing'
                : 'Edit presets'}
            </button>

            {editingPresets && (
              <button
                className="textButton"
                onClick={() => {
                  setPresets(
                    DEFAULT_PRESETS
                  );

                  setSelectedPreset(null);
                  setQuery('');
                  setPage(1);
                }}
              >
                Restore defaults
              </button>
            )}

          </div>

        </div>

        <div className="presets">

          {presets.map(
            (preset, index) => (

              <div
                className={
                  `preset ${
                    selectedPreset === index
                      ? 'selected'
                      : ''
                  }`
                }
                key={index}
              >

                {editingPresets ? (
                  <>

                    <label>
                      Section {index + 1}

                      <input
                        aria-label={
                          `Name of section ${index + 1}`
                        }
                        value={preset.name}
                        onChange={e =>
                          editPreset(
                            index,
                            'name',
                            e.target.value
                          )
                        }
                      />
                    </label>

                    <label>
                      Comma-separated keywords

                      <textarea
                        aria-label={
                          `Keywords for section ${index + 1}`
                        }
                        value={preset.terms}
                        onChange={e =>
                          editPreset(
                            index,
                            'terms',
                            e.target.value
                          )
                        }
                        rows={3}
                      />
                    </label>

                    <button
                      className="selectPreset"
                      onClick={() =>
                        applyPreset(index)
                      }
                    >
                      Apply
                    </button>

                  </>
                ) : (

                  <button
                    className="presetButton"
                    aria-pressed={
                      selectedPreset === index
                    }
                    onClick={() =>
                      applyPreset(index)
                    }
                  >

                    <span className="presetNum">
                      {String(
                        index + 1
                      ).padStart(2, '0')}
                    </span>

                    <b>
                      {preset.name ||
                        `Section ${index + 1}`}
                    </b>

                    <small>
                      {preset.terms ||
                        'No keywords defined'}
                    </small>

                  </button>

                )}

              </div>

            )
          )}

        </div>

        <p className="tip">
          Multiple terms are literal, case-insensitive
          phrases separated by commas.
          OR matches any term; AND requires all terms
          in the searchable record.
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

            Check the Supabase URL,
            publishable/anon key,
            the pv_explorer_search_v1
            SQL function, and read permissions.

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
                            terms
                          )}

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

          {!loading &&
            !error &&
            rows.length === 0 && (

            <div className="empty">
              No matching records.
              Try clearing a filter
              or changing AND to OR.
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
                        terms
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
