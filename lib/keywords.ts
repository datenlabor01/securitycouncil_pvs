import type { Preset } from './models';

export const DEFAULT_PRESETS: Preset[] = [
  { id: 'civilian', label: 'Protection of civilians', terms: '"protection of civilians", civilian casualties, "international humanitarian law", "indiscriminate attacks"' },
  { id: 'humanitarian', label: 'Humanitarian access', terms: '"humanitarian access", "humanitarian assistance", "aid delivery", "humanitarian corridors"' },
  { id: 'women', label: 'Women, peace & security', terms: '"women, peace and security", "sexual violence", "women’s participation", "gender equality"' },
  { id: 'children', label: 'Children & armed conflict', terms: '"children and armed conflict", "child recruitment", "schools and hospitals", "grave violations"' },
  { id: 'ceasefire', label: 'Ceasefires & mediation', terms: 'ceasefire, "cessation of hostilities", mediation, "peace negotiations"' },
  { id: 'sanctions', label: 'Sanctions & embargoes', terms: 'sanctions, "arms embargo", "asset freeze", "sanctions committee"' },
  { id: 'peacekeeping', label: 'Peacekeeping operations', terms: 'peacekeeping, "peacekeeping operations", "protection mandate", "troop-contributing countries"' },
  { id: 'terrorism', label: 'Counter-terrorism', terms: 'terrorism, "violent extremism", "counter-terrorism", "terrorist groups"' },
  { id: 'climate', label: 'Climate & security', terms: '"climate change", "climate-related security", "environmental degradation", "resource scarcity"' },
  { id: 'prevention', label: 'Conflict prevention', terms: '"conflict prevention", "early warning", "preventive diplomacy", "peacebuilding"' },
];

// Commas delimit search terms; each comma-delimited term can contain spaces.
// Quoted phrases also work without commas: peace "international humanitarian law".
export function parseTerms(input: string): string[] {
  const segments: string[] = [];
  let current = '';
  let quoted = false;
  for (const char of input) {
    if (char === '"') quoted = !quoted;
    if (char === ',' && !quoted) {
      segments.push(current.trim());
      current = '';
    } else current += char;
  }
  if (quoted) throw new Error('Close the quotation mark to complete the exact phrase.');
  segments.push(current.trim());
  const terms = segments.flatMap(segment => {
    if (!segment) return [];
    if (!segment.includes('"')) return [segment];
    const matches = segment.match(/"[^"]+"|[^"\s]+/g) || [];
    if (matches.join(' ').replace(/\s+/g, ' ').replace(/"/g, '') !== segment.replace(/"/g, '').replace(/\s+/g, ' ').trim()) {
      throw new Error('Use commas between terms or quote each exact phrase.');
    }
    return matches.map(term => term.replace(/^"|"$/g, '').trim()).filter(Boolean);
  });
  const seen = new Set<string>();
  const unique = terms.filter(term => {
    const key = term.toLocaleLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  if (unique.length > 12) throw new Error('Use no more than 12 search terms per search.');
  if (unique.some(term => term.length > 100)) throw new Error('Each term must be 100 characters or shorter.');
  return unique;
}

export function pdfLink(document: string, page: number | null) {
  const base = document.match(/^S\/PV\.(\d+)/i);
  // Non-standard resumptions need an exact PDF URL; use Digital Library symbol search to avoid linking the wrong file.
  if (!base || document.trim().toUpperCase() !== base[0].toUpperCase()) {
    return `https://digitallibrary.un.org/search?ln=en&p=${encodeURIComponent(document)}`;
  }
  return `https://docs.un.org/en/${base[0]}?direct=true${page ? `#page=${page}` : ''}`;
}
