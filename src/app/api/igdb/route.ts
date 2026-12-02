import { NextRequest, NextResponse } from 'next/server';
import { searchIgdb, getIgdbGame, enrichIgdbGame } from '@/lib/api';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get('action');
  const query = searchParams.get('query');
  const id = searchParams.get('id');
  const limit = parseInt(searchParams.get('limit') || '20');
  const offset = parseInt(searchParams.get('offset') || '0');

  try {
    let result;
    
    switch (action) {
      case 'search':
        if (!query) return NextResponse.json({ error: 'Query required' }, { status: 400 });
        result = await searchIgdb(query, '*', limit, offset);
        break;
        
      case 'details':
        if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });
        result = await getIgdbGame(parseInt(id));
        break;
        
      case 'enrich':
        if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });
        result = await enrichIgdbGame(parseInt(id));
        break;
        
      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: result.status || 500 });
    }

    return NextResponse.json(result.data);
  } catch (error) {
    console.error('IGDB API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}