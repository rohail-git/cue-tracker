const TMDB_BASE = 'https://api.themoviedb.org/3';
const TMDB_IMAGE = 'https://image.tmdb.org/t/p';

const ANILIST_URL = 'https://graphql.anilist.co';
const MANGADEX_URL = 'https://api.mangadex.org';
const MANGAUPDATES_URL = 'https://api.mangaupdates.com';
const OPENLIBRARY_URL = 'https://openlibrary.org';
const GOOGLE_BOOKS_URL = 'https://www.googleapis.com/books/v1';
const IGDB_URL = 'https://api.igdb.com/v4';
const COMIC_VINE_URL = 'https://comicvine.gamespot.com/api';

interface SafeFetchOptions extends RequestInit {
  timeout?: number;
  retries?: number;
}

export async function safeFetch<T>(
  url: string,
  options: SafeFetchOptions = {}
): Promise<ApiResponse<T>> {
  const { timeout = 10000, retries = 2, ...fetchOptions } = options;
  
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);
  
  let lastError: Error | null = null;
  
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await fetch(url, {
        ...fetchOptions,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          ...fetchOptions.headers,
        },
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        if (response.status === 429) {
          const retryAfter = response.headers.get('Retry-After');
          const waitTime = retryAfter ? parseInt(retryAfter) * 1000 : 1000 * Math.pow(2, attempt);
          await new Promise(r => setTimeout(r, waitTime));
          continue;
        }
        return { error: `HTTP ${response.status}`, status: response.status };
      }
      
      const data = await response.json();
      return { data, status: response.status };
    } catch (error) {
      lastError = error as Error;
      if (attempt < retries) {
        await new Promise(r => setTimeout(r, 500 * Math.pow(2, attempt)));
      }
    }
  }
  
  clearTimeout(timeoutId);
  return { error: lastError?.message || 'Request failed', status: 0 };
}

export function getTmdbImageUrl(path: string | null, size: 'w92' | 'w154' | 'w185' | 'w342' | 'w500' | 'w780' | 'original' = 'w342'): string {
  return path ? `${TMDB_IMAGE}/${size}${path}` : '/placeholder.svg';
}

export async function searchTmdb(query: string, type: 'movie' | 'tv' | 'multi' = 'multi', page = 1) {
  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) return { error: 'TMDB API key not configured', status: 500 };
  
  const url = `${TMDB_BASE}/search/${type}?api_key=${apiKey}&query=${encodeURIComponent(query)}&page=${page}`;
  return safeFetch(url);
}

export async function getTmdbDetails(id: number, type: 'movie' | 'tv', appendToResponse = 'credits,external_ids,images') {
  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) return { error: 'TMDB API key not configured', status: 500 };
  
  const url = `${TMDB_BASE}/${type}/${id}?api_key=${apiKey}&append_to_response=${appendToResponse}`;
  return safeFetch(url);
}

export async function getTmdbSeasonDetails(tvId: number, seasonNumber: number) {
  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) return { error: 'TMDB API key not configured', status: 500 };
  
  const url = `${TMDB_BASE}/tv/${tvId}/season/${seasonNumber}?api_key=${apiKey}`;
  return safeFetch(url);
}

export async function getTmdbEpisodeDetails(tvId: number, seasonNumber: number, episodeNumber: number) {
  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) return { error: 'TMDB API key not configured', status: 500 };
  
  const url = `${TMDB_BASE}/tv/${tvId}/season/${seasonNumber}/episode/${episodeNumber}?api_key=${apiKey}`;
  return safeFetch(url);
}

export async function getTmdbWatchProviders(id: number, type: 'movie' | 'tv') {
  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) return { error: 'TMDB API key not configured', status: 500 };
  
  const url = `${TMDB_BASE}/${type}/${id}/watch/providers?api_key=${apiKey}`;
  return safeFetch(url);
}

export async function getTrendingTmdb(mediaType: 'all' | 'movie' | 'tv' = 'all', timeWindow: 'day' | 'week' = 'week') {
  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) return { error: 'TMDB API key not configured', status: 500 };
  
  const url = `${TMDB_BASE}/trending/${mediaType}/${timeWindow}?api_key=${apiKey}`;
  return safeFetch(url);
}

export async function searchAniList(query: string, type: 'ANIME' | 'MANGA', page = 1, perPage = 20) {
  const graphqlQuery = `
    query ($search: String, $type: MediaType, $page: Int, $perPage: Int) {
      Page(page: $page, perPage: $perPage) {
        pageInfo { total hasNextPage }
        media(search: $search, type: $type) {
          id
          idMal
          title { romaji english native userPreferred }
          type
          format
          status
          description
          startDate { year month day }
          endDate { year month day }
          season
          seasonYear
          episodes
          chapters
          volumes
          duration
          genres
          averageScore
          popularity
          coverImage { extraLarge large medium color }
          bannerImage
          studios { nodes { id name } }
          staff { nodes { id name language: languageV2 primaryOccupations } }
          characters { nodes { id name { full native } image { large } } }
          relations { edges { relationType node { id title { romaji english } type format } } }
          externalLinks { site url }
        }
      }
    }
  `;
  
  return safeFetch(ANILIST_URL, {
    method: 'POST',
    body: JSON.stringify({
      query: graphqlQuery,
      variables: { search: query, type, page, perPage },
    }),
  });
}

export async function getAniListMedia(id: number, type: 'ANIME' | 'MANGA') {
  const graphqlQuery = `
    query ($id: Int, $type: MediaType) {
      Media(id: $id, type: $type) {
        id
        idMal
        title { romaji english native userPreferred }
        type
        format
        status
        description
        startDate { year month day }
        endDate { year month day }
        season
        seasonYear
        episodes
        chapters
        volumes
        duration
        genres
        averageScore
        popularity
        coverImage { extraLarge large medium color }
        bannerImage
        studios { nodes { id name } }
        staff { nodes { id name language: languageV2 primaryOccupations } }
        characters { nodes { id name { full native } image { large } } }
        relations { edges { relationType node { id title { romaji english } type format } } }
        externalLinks { site url }
        nextAiringEpisode { episode airingAt timeUntilAiring }
        streamingEpisodes { title thumbnail url site }
      }
    }
  `;
  
  return safeFetch(ANILIST_URL, {
    method: 'POST',
    body: JSON.stringify({
      query: graphqlQuery,
      variables: { id, type },
    }),
  });
}

export async function searchMangaDex(query: string, limit = 20, offset = 0) {
  const url = `${MANGADEX_URL}/manga?title=${encodeURIComponent(query)}&limit=${limit}&offset=${offset}&includes[]=cover_art&includes[]=author&includes[]=artist`;
  return safeFetch(url);
}

export async function getMangaDexManga(id: string) {
  const url = `${MANGADEX_URL}/manga/${id}?includes[]=cover_art&includes[]=author&includes[]=artist&includes[]=scanlation_group`;
  return safeFetch(url);
}

export async function getMangaDexChapters(mangaId: string, limit = 500, offset = 0, translatedLanguage = ['en']) {
  const langParams = translatedLanguage.map(l => `translatedLanguage[]=${l}`).join('&');
  const url = `${MANGADEX_URL}/chapter?manga=${mangaId}&${langParams}&limit=${limit}&offset=${offset}&order[chapter]=asc&includes[]=scanlation_group`;
  return safeFetch(url);
}

export async function searchOpenLibrary(query: string, limit = 20, page = 1) {
  const url = `${OPENLIBRARY_URL}/search.json?q=${encodeURIComponent(query)}&limit=${limit}&page=${page}`;
  return safeFetch(url);
}

export async function getOpenLibraryWork(workId: string) {
  const url = `${OPENLIBRARY_URL}/works/${workId}.json`;
  return safeFetch(url);
}

export async function getOpenLibraryEdition(editionId: string) {
  const url = `${OPENLIBRARY_URL}/books/${editionId}.json`;
  return safeFetch(url);
}

export async function searchGoogleBooks(query: string, maxResults = 20, startIndex = 0) {
  const apiKey = process.env.GOOGLE_BOOKS_API_KEY;
  const url = `${GOOGLE_BOOKS_URL}/volumes?q=${encodeURIComponent(query)}&maxResults=${maxResults}&startIndex=${startIndex}${apiKey ? `&key=${apiKey}` : ''}`;
  return safeFetch(url);
}

export async function getGoogleBooksVolume(volumeId: string) {
  const apiKey = process.env.GOOGLE_BOOKS_API_KEY;
  const url = `${GOOGLE_BOOKS_URL}/volumes/${volumeId}${apiKey ? `?key=${apiKey}` : ''}`;
  return safeFetch(url);
}

export async function searchIgdb(query: string, fields = '*', limit = 20, offset = 0) {
  const clientId = process.env.IGDB_CLIENT_ID;
  const accessToken = process.env.IGDB_ACCESS_TOKEN;
  if (!clientId || !accessToken) return { error: 'IGDB credentials not configured', status: 500 };
  
  const body = `search "${query}"; fields ${fields}; limit ${limit}; offset ${offset};`;
  
  return safeFetch(`${IGDB_URL}/games`, {
    method: 'POST',
    headers: {
      'Client-ID': clientId,
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'text/plain',
    },
    body,
  });
}

export async function getIgdbGame(id: number, fields = '*') {
  const clientId = process.env.IGDB_CLIENT_ID;
  const accessToken = process.env.IGDB_ACCESS_TOKEN;
  if (!clientId || !accessToken) return { error: 'IGDB credentials not configured', status: 500 };
  
  const body = `fields ${fields}; where id = ${id};`;
  
  return safeFetch(`${IGDB_URL}/games`, {
    method: 'POST',
    headers: {
      'Client-ID': clientId,
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'text/plain',
    },
    body,
  });
}

export async function enrichIgdbGame(id: number) {
  const fields = 'name,summary,storyline,genres,themes,game_modes,player_perspectives,platforms,cover,artworks,screenshots,videos,websites,release_dates,involved_companies,franchise,game_engines,similar_games,dlcs,expansions,standalone_expansions,remakes,remasters,ports,forks,version_parent,category,status,rating,total_rating,total_rating_count,first_release_date,updated_at,checksum';
  return getIgdbGame(id, fields);
}

export async function searchComicVine(query: string, resources = 'issue,volume', limit = 20, offset = 0) {
  const apiKey = process.env.COMICVINE_API_KEY;
  if (!apiKey) return { error: 'Comic Vine API key not configured', status: 500 };
  
  const url = `${COMIC_VINE_URL}/search/?api_key=${apiKey}&format=json&query=${encodeURIComponent(query)}&resources=${resources}&limit=${limit}&offset=${offset}&field_list=id,name,deck,description,image,start_year,publisher,count_of_issues,volumes,issues`;
  return safeFetch(url);
}

export async function getComicVineVolume(id: number) {
  const apiKey = process.env.COMICVINE_API_KEY;
  if (!apiKey) return { error: 'Comic Vine API key not configured', status: 500 };
  
  const url = `${COMIC_VINE_URL}/volume/4050-${id}/?api_key=${apiKey}&format=json&field_list=id,name,deck,description,image,start_year,publisher,count_of_issues,issues`;
  return safeFetch(url);
}

export async function getComicVineIssues(volumeId: number, limit = 100, offset = 0) {
  const apiKey = process.env.COMICVINE_API_KEY;
  if (!apiKey) return { error: 'Comic Vine API key not configured', status: 500 };
  
  const url = `${COMIC_VINE_URL}/issues/?api_key=${apiKey}&format=json&filter=volume:${volumeId}&limit=${limit}&offset=${offset}&field_list=id,name,issue_number,cover_date,description,image,volume`;
  return safeFetch(url);
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  status: number;
}