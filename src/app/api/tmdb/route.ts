import { NextRequest, NextResponse } from 'next/server';
import { 
  searchTmdb, 
  getTmdbDetails, 
  getTmdbSeasonDetails, 
  getTmdbEpisodeDetails,
  getTmdbWatchProviders,
  getTrendingTmdb,
  getTmdbImageUrl 
} from '@/lib/api';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get('action');
  const query = searchParams.get('query');
  const id = searchParams.get('id');
  const type = searchParams.get('type') as 'movie' | 'tv' | 'multi' | undefined;
  const page = parseInt(searchParams.get('page') || '1');

  try {
    let result;
    
    switch (action) {
      case 'search':
        if (!query) return NextResponse.json({ error: 'Query required' }, { status: 400 });
        result = await searchTmdb(query, type || 'multi', page);
        break;
        
      case 'details':
        if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });
        const detailType = type === 'multi' ? 'movie' : (type || 'movie');
        result = await getTmdbDetails(parseInt(id), detailType);
        break;
        
      case 'season':
        if (!id) return NextResponse.json({ error: 'TV ID required' }, { status: 400 });
        const seasonNumber = parseInt(searchParams.get('season') || '1');
        result = await getTmdbSeasonDetails(parseInt(id), seasonNumber);
        break;
        
      case 'episode':
        if (!id) return NextResponse.json({ error: 'TV ID required' }, { status: 400 });
        const seasonNum = parseInt(searchParams.get('season') || '1');
        const episodeNum = parseInt(searchParams.get('episode') || '1');
        result = await getTmdbEpisodeDetails(parseInt(id), seasonNum, episodeNum);
        break;
        
      case 'providers':
        if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });
        const providerType = type === 'multi' ? 'movie' : (type || 'movie');
        result = await getTmdbWatchProviders(parseInt(id), providerType);
        break;
        
      case 'trending':
        result = await getTrendingTmdb(type as 'all' | 'movie' | 'tv' || 'all', 'week');
        break;
        
      case 'image':
        const path = searchParams.get('path');
        const size = searchParams.get('size') as 'w92' | 'w154' | 'w185' | 'w342' | 'w500' | 'w780' | 'original' || 'w342';
        if (!path) return NextResponse.json({ error: 'Path required' }, { status: 400 });
        return NextResponse.json({ url: getTmdbImageUrl(path, size) });
        
      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    if (result.error) {
      return NextResponse.json({ error: result.error }, { status: result.status || 500 });
    }

    return NextResponse.json(result.data);
  } catch (error) {
    console.error('TMDB API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}