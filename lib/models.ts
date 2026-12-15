export type Mode = 'AND' | 'OR';
export type Filters = {
  from: string;
  to: string;
  country: string;
  speaker: string;
  agenda: string;
  symbol: string;
};
export type Result = {
  document: string;
  paragraph_id: number;
  speaker: string | null;
  country: string | null;
  text: string;
  page: number | null;
  meeting_date: string;
  agenda_item: string | null;
  total_count: number;
};
export type ContextParagraph = {
  document: string;
  paragraph_id: number;
  speaker: string | null;
  country: string | null;
  text: string;
  page: number | null;
  is_match: boolean;
};
export type Preset = { id: string; label: string; terms: string };
export const PAGE_SIZE = 12;
export const EMPTY_FILTERS: Filters = { from: '', to: '', country: '', speaker: '', agenda: '', symbol: '' };
