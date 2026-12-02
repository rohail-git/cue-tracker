import { NextRequest, NextResponse } from 'next/server';
import { searchComicVine, getComicVineVolume, getComicVineIssues } from '@/lib/api';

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
        result = await searchComicVine(query, 'issue,volume', limit, offset);
        break;
        
      case 'volume':
        if (!id) return NextResponse.json({ error: 'Volume ID required' }, { status: 400 });
        result = await getComicVineVolume(parseInt(id));
        break;
        
      case 'issues':
        if (!id) return NextResponse.json({ error: 'Volume ID required' }, { status: 400 });
        result = await getComicVineIssues(parseInt(id), limit, offset);
        break;
        
      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: result.status || 500 });
    }

    return NextResponse.json(result.data);
  } catch (error) {
    console.error('Comic Vine API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}