import { NextRequest, NextResponse } from 'next/server';
import { searchMangaDex, getMangaDexManga, getMangaDexChapters } from '@/lib/api';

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
        result = await searchMangaDex(query, limit, offset);
        break;
        
      case 'details':
        if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });
        result = await getMangaDexManga(id);
        break;
        
      case 'chapters':
        if (!id) return NextResponse.json({ error: 'Manga ID required' }, { status: 400 });
        result = await getMangaDexChapters(id, limit, offset);
        break;
        
      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: result.status || 500 });
    }

    return NextResponse.json(result.data);
  } catch (error) {
    console.error('MangaDex API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}