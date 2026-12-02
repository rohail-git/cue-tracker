import { NextResponse } from 'next/server';

export async function GET() {
  const checks = {
    timestamp: new Date().toISOString(),
    status: 'healthy',
    services: {
      tmdb: { configured: !!process.env.TMDB_API_KEY, status: 'unknown' },
      igdb: { configured: !!process.env.IGDB_CLIENT_ID && !!process.env.IGDB_ACCESS_TOKEN, status: 'unknown' },
      anilist: { configured: true, status: 'unknown' },
      mangadex: { configured: true, status: 'unknown' },
      openlibrary: { configured: true, status: 'unknown' },
      comicvine: { configured: !!process.env.COMICVINE_API_KEY, status: 'unknown' },
      googlebooks: { configured: !!process.env.GOOGLE_BOOKS_API_KEY, status: 'unknown' },
    },
  };

  return NextResponse.json(checks);
}