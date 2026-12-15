-- Run ONCE in Supabase > SQL Editor as the database owner.
-- Expected existing tables:
--   public.meetings(document text, date date, agenda_item text, president text, president_country text)
--   public.paragraphs(document text, paragraph_id integer, speaker text, country text, text text, page integer)
-- No service-role or secret key is needed by the Vercel app.

-- Prevent direct browsing of database tables with the public key.
ALTER TABLE public.meetings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.paragraphs ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.meetings, public.paragraphs FROM anon, authenticated;
-- This SQL does not create table SELECT policies; the narrowly-scoped read-only RPCs
-- below are the only public data access path. Do not grant INSERT/UPDATE/DELETE.

CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX IF NOT EXISTS pv_paragraph_text_trgm_idx
  ON public.paragraphs USING gin (text gin_trgm_ops);
CREATE INDEX IF NOT EXISTS pv_paragraph_country_idx ON public.paragraphs (country);
CREATE INDEX IF NOT EXISTS pv_paragraph_speaker_idx ON public.paragraphs (speaker);
CREATE INDEX IF NOT EXISTS pv_meetings_date_idx ON public.meetings (date);
CREATE INDEX IF NOT EXISTS pv_meetings_agenda_trgm_idx
  ON public.meetings USING gin (agenda_item gin_trgm_ops);

-- Commas/quotes are parsed by the web API, so each term here is a plain literal.
-- ILIKE gives case-insensitive substring/exact-phrase matching, with SQL wildcard
-- characters escaped to be treated as literal text.
CREATE OR REPLACE FUNCTION public.pv_search(
  p_terms text[],
  p_mode text DEFAULT 'OR',
  p_start_date date DEFAULT NULL,
  p_end_date date DEFAULT NULL,
  p_country text DEFAULT NULL,
  p_speaker text DEFAULT NULL,
  p_agenda text DEFAULT NULL,
  p_symbol text DEFAULT NULL,
  p_limit integer DEFAULT 12,
  p_offset integer DEFAULT 0
)
RETURNS TABLE (
  document text,
  paragraph_id integer,
  speaker text,
  country text,
  text text,
  page integer,
  meeting_date date,
  agenda_item text,
  total_count bigint
)
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = ''
AS $$
 SELECT p.document::text, p.paragraph_id::integer, p.speaker::text,
        p.country::text, p.text::text, p.page::integer,
        m.date::date, m.agenda_item::text, count(*) over () AS total_count
 FROM public.paragraphs AS p
 JOIN public.meetings AS m ON m.document = p.document
 WHERE cardinality(coalesce(p_terms, ARRAY[]::text[])) <= 12
   AND NOT EXISTS (SELECT 1 FROM unnest(p_terms) AS term WHERE length(term) > 100)
   AND (cardinality(coalesce(p_terms, ARRAY[]::text[])) = 0
        OR (p_mode = 'AND' AND NOT EXISTS (
          SELECT 1 FROM unnest(p_terms) AS term
          WHERE NOT (p.text ILIKE '%' ||
            replace(replace(replace(term, E'\\', E'\\\\'), '%', E'\\%'), '_', E'\\_') || '%' ESCAPE E'\\')
        ))
        OR (p_mode = 'OR' AND EXISTS (
          SELECT 1 FROM unnest(p_terms) AS term
          WHERE p.text ILIKE '%' ||
            replace(replace(replace(term, E'\\', E'\\\\'), '%', E'\\%'), '_', E'\\_') || '%' ESCAPE E'\\'
        )))
   AND (p_start_date IS NULL OR m.date >= p_start_date)
   AND (p_end_date IS NULL OR m.date <= p_end_date)
   AND (nullif(trim(p_country), '') IS NULL OR
     strpos(lower(coalesce(p.country, '')), lower(trim(p_country))) > 0)
   AND (nullif(trim(p_speaker), '') IS NULL OR
     strpos(lower(coalesce(p.speaker, '')), lower(trim(p_speaker))) > 0)
   AND (nullif(trim(p_agenda), '') IS NULL OR
     strpos(lower(coalesce(m.agenda_item, '')), lower(trim(p_agenda))) > 0)
   AND (nullif(trim(p_symbol), '') IS NULL OR
     strpos(lower(p.document), lower(trim(p_symbol))) > 0)
 ORDER BY m.date DESC NULLS LAST, p.document DESC, p.paragraph_id ASC
 LIMIT least(greatest(coalesce(p_limit, 12), 1), 30)
 OFFSET least(greatest(coalesce(p_offset, 0), 0), 200000);
$$;

-- Adjacent paragraph IDs, not adjacent row positions across documents.
CREATE OR REPLACE FUNCTION public.pv_context(
  p_document text,
  p_paragraph_id integer,
  p_radius integer DEFAULT 2
)
RETURNS TABLE (
  document text,
  paragraph_id integer,
  speaker text,
  country text,
  text text,
  page integer,
  is_match boolean
)
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT p.document::text, p.paragraph_id::integer, p.speaker::text,
         p.country::text, p.text::text, p.page::integer,
         (p.paragraph_id = p_paragraph_id) AS is_match
  FROM public.paragraphs AS p
  WHERE p.document = p_document
    AND p.paragraph_id BETWEEN p_paragraph_id - least(greatest(p_radius, 0), 3)
                           AND p_paragraph_id + least(greatest(p_radius, 0), 3)
  ORDER BY p.paragraph_id;
$$;

CREATE OR REPLACE FUNCTION public.pv_facets(
  p_field text,
  p_query text DEFAULT '',
  p_limit integer DEFAULT 60
)
RETURNS TABLE(value text)
LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF p_field = 'country' THEN
    RETURN QUERY SELECT DISTINCT p.country::text
      FROM public.paragraphs AS p
      WHERE p.country IS NOT NULL AND p.country <> ''
        AND strpos(lower(p.country), lower(coalesce(p_query, ''))) > 0
      ORDER BY 1 LIMIT least(greatest(p_limit, 1), 60);
  ELSIF p_field = 'speaker' THEN
    RETURN QUERY SELECT DISTINCT p.speaker::text
      FROM public.paragraphs AS p
      WHERE p.speaker IS NOT NULL AND p.speaker <> ''
        AND strpos(lower(p.speaker), lower(coalesce(p_query, ''))) > 0
      ORDER BY 1 LIMIT least(greatest(p_limit, 1), 60);
  ELSIF p_field = 'agenda' THEN
    RETURN QUERY SELECT DISTINCT m.agenda_item::text
      FROM public.meetings AS m
      WHERE m.agenda_item IS NOT NULL AND m.agenda_item <> ''
        AND strpos(lower(m.agenda_item), lower(coalesce(p_query, ''))) > 0
      ORDER BY 1 LIMIT least(greatest(p_limit, 1), 60);
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.pv_search(text[], text, date, date, text, text, text, text, integer, integer) FROM PUBLIC, authenticated;
REVOKE ALL ON FUNCTION public.pv_context(text, integer, integer) FROM PUBLIC, authenticated;
REVOKE ALL ON FUNCTION public.pv_facets(text, text, integer) FROM PUBLIC, authenticated;
GRANT USAGE ON SCHEMA public TO anon;
GRANT EXECUTE ON FUNCTION public.pv_search(text[], text, date, date, text, text, text, text, integer, integer) TO anon;
GRANT EXECUTE ON FUNCTION public.pv_context(text, integer, integer) TO anon;
GRANT EXECUTE ON FUNCTION public.pv_facets(text, text, integer) TO anon;

-- Smoke test: SELECT * FROM public.pv_search(ARRAY['peace'], 'OR') LIMIT 2;
