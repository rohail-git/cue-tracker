import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import type { GameChapterSet } from '@/types';

const GAME_CHAPTER_CACHE: Record<string, GameChapterSet> = {};

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get('action');
  const gameId = searchParams.get('gameId');
  const igdbId = searchParams.get('igdbId');

  try {
    switch (action) {
      case 'get':
        if (!gameId) return NextResponse.json({ error: 'Game ID required' }, { status: 400 });
        const cached = GAME_CHAPTER_CACHE[gameId] || db.gameChapterSets.getByGameId(gameId);
        return NextResponse.json(cached || null);
        
      case 'suggest':
        if (!igdbId) return NextResponse.json({ error: 'IGDB ID required' }, { status: 400 });
        
        const suggestion: GameChapterSet = {
          gameId: igdbId,
          label: 'chapter',
          count: 20,
          chapters: Array.from({ length: 20 }, (_, i) => ({
            number: i + 1,
            title: `Chapter ${i + 1}`,
            isMainStory: true,
          })),
          source: 'igdb',
          confidence: 0.7,
        };
        
        return NextResponse.json(suggestion);
        
      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }
  } catch (error) {
    console.error('Game Chapters API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get('action');
  
  try {
    const body = await request.json();
    
    switch (action) {
      case 'save':
        const chapterSet: GameChapterSet = body;
        GAME_CHAPTER_CACHE[chapterSet.gameId] = chapterSet;
        db.gameChapterSets.create(chapterSet);
        return NextResponse.json({ success: true });
        
      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }
  } catch (error) {
    console.error('Game Chapters API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}