import { NextRequest, NextResponse } from 'next/server';
import { searchOpenLibrary, getOpenLibraryWork, getOpenLibraryEdition } from '@/lib/api';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get('action');
  const query = searchParams.get('query');
  const id = searchParams.get('id');
  const limit = parseInt(searchParams.get('limit') || '20');
  const page = parseInt(searchParams.get('page') || '1');

  try {
    let result;
    
    switch (action) {
      case 'search':
        if (!query) return NextResponse.json({ error: 'Query required' }, { status: 400 });
        result = await searchOpenLibrary(query, limit, page);
        break;
        
      case 'work':
        if (!id) return NextResponse.json({ error: 'Work ID required' }, { status: 400 });
        result = await getOpenLibraryWork(id);
        break;
        
      case 'edition':
        if (!id) return NextResponse.json({ error: 'Edition ID required' }, { status: 400 });
        result = await getOpenLibraryEdition(id);
        break;
        
      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: result.status || 500 });
    }

    return NextResponse.json(result.data);
  } catch (error) {
    console.error('OpenLibrary API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}