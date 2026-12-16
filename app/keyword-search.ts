import { OFFICE_KEYWORD_RULES } from './keyword-rules';

export type ConditionalRule = {
  term: string;
  secondaryKeywords: { keyword: string; scope: 'paragraph' }[];
  part: string;
  section: string;
};

// Case-insensitive substring matching with flexible whitespace, matching the
// supplied Office Script's keyword behavior. Intentional stems like interven
// and withdraw can match inside longer words. All supplied conditions are
// paragraph-scoped (not sentence-scoped).
export function phraseMatches(text: string, phrase: string): boolean {
  const clean = phrase.trim().toLowerCase();
  if (!clean) return false;
  const norm = (s: string) => s.toLowerCase().replace(/\s+/g, ' ');
  const source = norm(text);
  return source.includes(norm(clean)) ||
    (clean.startsWith('the ') && source.includes(norm(clean.slice(4))));
}

export function qualifiedRules(text: string, rules: ConditionalRule[]) {
  return rules.filter(r =>
    phraseMatches(text, r.term) &&
    (r.secondaryKeywords.length === 0 ||
      r.secondaryKeywords.some(s => phraseMatches(text, s.keyword)))
  );
}

export function officeRules(section: string): ConditionalRule[] {
  return OFFICE_KEYWORD_RULES
    .filter(r => section === 'all' || r.section === section)
    .map(r => ({
      term: r.term,
      part: r.part,
      section: r.section,
      secondaryKeywords: r.secondaryKeywords.map(s => ({
        keyword: s.keyword,
        scope: 'paragraph' as const,
      })),
    }));
}

export function highlightsForParagraph(text: string, rules: ConditionalRule[]): string[] {
  const matches = qualifiedRules(text, rules);
  return [...new Set(matches.flatMap(r => [r.term,
    ...r.secondaryKeywords.filter(s => phraseMatches(text, s.keyword)).map(s => s.keyword)
  ]))];
}
