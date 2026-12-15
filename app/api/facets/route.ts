import { NextRequest, NextResponse } from 'next/server';
import { getReadOnlyClient } from '@/lib/supabase';
export const dynamic = 'force-dynamic';
export async function GET(request: NextRequest) {
  const field = request.nextUrl.searchParams.get('field');
  const query = (request.nextUrl.searchParams.get('q') || '').trim().slice(0, 100);
  if (!['country', 'speaker', 'agenda'].includes(field || '')) {
    return NextResponse.json({ error: 'Invalid filter field.' }, { status: 400 });
  }
  try {
    const { data, error } = await getReadOnlyClient().rpc('pv_facets', {
      p_field: field, p_query: query, p_limit: 60,
    });
    if (error) {
      console.error('pv_facets failed:', error.code);
      return NextResponse.json({ options: [] }, { status: 502 });
    }
    return NextResponse.json({ options: (data || []).map((item: { value: string }) => item.value) }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ options: [] }, { status: 503 });
  }
}
