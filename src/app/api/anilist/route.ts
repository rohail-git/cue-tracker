import { NextRequest, NextResponse } from 'next/server';
import { searchAniList, getAniListMedia } from '@/lib/api';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get('action');
  const query = searchParams.get('query');
  const id = searchParams.get('id');
  const type = searchParams.get('type') as 'ANIME' | 'MANGA' | undefined;
  const page = parseInt(searchParams.get('page') || '1');
  const perPage = parseInt(searchParams.get('perPage') || '20');

  try {
    let result;
    
    switch (action) {
      case 'search':
        if (!query) return NextResponse.json({ error: 'Query required' }, { status: 400 });
        result = await searchAniList(query, type || 'ANIME', page, perPage);
        break;
        
      case 'details':
        if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });
        result = await getAniListMedia(parseInt(id), type || 'ANIME');
        break;
        
      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: result.status || 500 });
    }

    return NextResponse.json(result.data);
  } catch (error) {
    console.error('AniList API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}