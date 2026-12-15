import { NextRequest, NextResponse } from 'next/server';
import { getReadOnlyClient } from '@/lib/supabase';
export const dynamic = 'force-dynamic';
export async function GET(request: NextRequest) {
  const document = request.nextUrl.searchParams.get('document') || '';
  const paragraphId = Number(request.nextUrl.searchParams.get('paragraphId'));
  if (!/^S\/PV\.\d{1,6}(?:\s*\(Resumption\s+\d+\))?$/i.test(document) || !Number.isInteger(paragraphId) || paragraphId < 1) {
    return NextResponse.json({ error: 'Invalid paragraph reference.' }, { status: 400 });
  }
  try {
    const { data, error } = await getReadOnlyClient().rpc('pv_context', {
      p_document: document, p_paragraph_id: paragraphId, p_radius: 2,
    });
    if (error) {
      console.error('pv_context failed:', error.code);
      return NextResponse.json({ error: 'Context is unavailable.' }, { status: 502 });
    }
    return NextResponse.json({ paragraphs: data || [] }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Database connection is not configured.' }, { status: 503 });
  }
}
