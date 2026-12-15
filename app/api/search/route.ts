import { NextRequest, NextResponse } from 'next/server';
import { parseTerms } from '@/lib/keywords';
import { PAGE_SIZE } from '@/lib/models';
import { getReadOnlyClient } from '@/lib/supabase';
import { searchPayload } from '@/lib/validation';
export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const body = searchPayload.safeParse(await request.json());
    if (!body.success) return NextResponse.json({ error: 'Invalid search parameters.' }, { status: 400 });
    const { query, filters, mode, page } = body.data;
    const terms = parseTerms(query);
    if (!terms.length && !Object.values(filters).some(Boolean)) {
      return NextResponse.json({ error: 'Enter a keyword or set a filter to search.' }, { status: 400 });
    }
    if (filters.from && filters.to && filters.from > filters.to) {
      return NextResponse.json({ error: 'The end date must be on or after the start date.' }, { status: 400 });
    }
    const { data, error } = await getReadOnlyClient().rpc('pv_search', {
      p_terms: terms,
      p_mode: mode,
      p_start_date: filters.from || null,
      p_end_date: filters.to || null,
      p_country: filters.country || null,
      p_speaker: filters.speaker || null,
      p_agenda: filters.agenda || null,
      p_symbol: filters.symbol || null,
      p_limit: PAGE_SIZE,
      p_offset: (page - 1) * PAGE_SIZE,
    });
    if (error) {
      console.error('pv_search failed:', error.code, error.message);
      return NextResponse.json({ error: 'The database search failed. Check that the SQL setup is installed.' }, { status: 502 });
    }
    return NextResponse.json({ results: data || [], total: data?.[0]?.total_count ?? 0, page, pageSize: PAGE_SIZE }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    if (error instanceof SyntaxError) return NextResponse.json({ error: 'Invalid JSON request.' }, { status: 400 });
    if (error instanceof Error && !['CONFIG_MISSING','UNSAFE_CREDENTIAL'].includes(error.message)) {
      if (error.message.startsWith('Close the quotation') || error.message.startsWith('Use no more') || error.message.startsWith('Each term')) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
    }
    console.error('Search configuration or request failed', error instanceof Error ? error.message : 'unknown');
    return NextResponse.json({ error: 'Search is not configured. Set the Supabase URL and publishable key on Vercel.' }, { status: 503 });
  }
}
