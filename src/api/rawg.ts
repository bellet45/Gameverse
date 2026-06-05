import axios from 'axios';
import type {
  RawgGame,
  RawgGameDetail,
  PaginatedResponse,
  Screenshot,
  Trailer,
  Genre,
  Platform,
  Developer,
  SearchFilters,
} from './types';

const API_KEY = '573a4f00cbed4a7497825059f6d880d7';
const BASE_URL = 'https://api.rawg.io/api';

// ===== Cache System =====
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

function getCached<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(`gv_cache_${key}`);
    if (!raw) return null;
    const entry: CacheEntry<T> = JSON.parse(raw);
    if (Date.now() - entry.timestamp > CACHE_TTL) {
      localStorage.removeItem(`gv_cache_${key}`);
      return null;
    }
    return entry.data;
  } catch {
    return null;
  }
}

function setCache<T>(key: string, data: T): void {
  try {
    const entry: CacheEntry<T> = { data, timestamp: Date.now() };
    localStorage.setItem(`gv_cache_${key}`, JSON.stringify(entry));
  } catch {
    // Ignore storage errors
  }
}

// ===== Axios Instance =====
const rawgClient = axios.create({
  baseURL: BASE_URL,
  params: { key: API_KEY },
  timeout: 15000,
});

rawgClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('[RAWG API Error]', error.response?.status, error.message);
    return Promise.reject(error);
  }
);

// ===== API Functions =====

export async function getGames(params: Partial<SearchFilters & {
  page: number;
  page_size: number;
  ordering: string;
  metacritic: string;
  dates: string;
  platforms: string;
  genres: string;
  search: string;
  search_precise: boolean;
  tags: string;
  publishers: string;
  developers: string;
}> = {}): Promise<PaginatedResponse<RawgGame>> {
  const cacheKey = `games_${JSON.stringify(params)}`;
  const cached = getCached<PaginatedResponse<RawgGame>>(cacheKey);
  if (cached) return cached;

  const { data } = await rawgClient.get<PaginatedResponse<RawgGame>>('/games', { params });
  setCache(cacheKey, data);
  return data;
}

export async function getGameDetail(slugOrId: string | number): Promise<RawgGameDetail> {
  const cacheKey = `game_${slugOrId}`;
  const cached = getCached<RawgGameDetail>(cacheKey);
  if (cached) return cached;

  const { data } = await rawgClient.get<RawgGameDetail>(`/games/${slugOrId}`);
  setCache(cacheKey, data);
  return data;
}

export async function getGameScreenshots(slugOrId: string | number): Promise<Screenshot[]> {
  const cacheKey = `screenshots_${slugOrId}`;
  const cached = getCached<Screenshot[]>(cacheKey);
  if (cached) return cached;

  const { data } = await rawgClient.get<PaginatedResponse<Screenshot>>(`/games/${slugOrId}/screenshots`);
  setCache(cacheKey, data.results);
  return data.results;
}

export async function getGameTrailers(slugOrId: string | number): Promise<Trailer[]> {
  const cacheKey = `trailers_${slugOrId}`;
  const cached = getCached<Trailer[]>(cacheKey);
  if (cached) return cached;

  const { data } = await rawgClient.get<PaginatedResponse<Trailer>>(`/games/${slugOrId}/movies`);
  setCache(cacheKey, data.results);
  return data.results;
}

export async function getGameSeries(slugOrId: string | number): Promise<RawgGame[]> {
  const cacheKey = `series_${slugOrId}`;
  const cached = getCached<RawgGame[]>(cacheKey);
  if (cached) return cached;

  const { data } = await rawgClient.get<PaginatedResponse<RawgGame>>(`/games/${slugOrId}/game-series`);
  setCache(cacheKey, data.results);
  return data.results;
}

export async function getSimilarGames(slugOrId: string | number): Promise<RawgGame[]> {
  const cacheKey = `similar_${slugOrId}`;
  const cached = getCached<RawgGame[]>(cacheKey);
  if (cached) return cached;

  const { data } = await rawgClient.get<PaginatedResponse<RawgGame>>(`/games/${slugOrId}/suggested`);
  setCache(cacheKey, data.results);
  return data.results;
}

export async function getGenres(): Promise<Genre[]> {
  const cacheKey = 'genres';
  const cached = getCached<Genre[]>(cacheKey);
  if (cached) return cached;

  const { data } = await rawgClient.get<PaginatedResponse<Genre>>('/genres');
  setCache(cacheKey, data.results);
  return data.results;
}

export async function getPlatforms(): Promise<Platform[]> {
  const cacheKey = 'platforms';
  const cached = getCached<Platform[]>(cacheKey);
  if (cached) return cached;

  const { data } = await rawgClient.get<PaginatedResponse<Platform>>('/platforms', {
    params: { ordering: '-games_count', page_size: 20 }
  });
  setCache(cacheKey, data.results);
  return data.results;
}

export async function getDevelopers(params: { page?: number; search?: string } = {}): Promise<PaginatedResponse<Developer>> {
  const cacheKey = `devs_${JSON.stringify(params)}`;
  const cached = getCached<PaginatedResponse<Developer>>(cacheKey);
  if (cached) return cached;

  const { data } = await rawgClient.get<PaginatedResponse<Developer>>('/developers', { params });
  setCache(cacheKey, data);
  return data;
}

export async function getDeveloperDetail(slugOrId: string | number): Promise<Developer> {
  const cacheKey = `dev_${slugOrId}`;
  const cached = getCached<Developer>(cacheKey);
  if (cached) return cached;

  const { data } = await rawgClient.get<Developer>(`/developers/${slugOrId}`);
  setCache(cacheKey, data);
  return data;
}

export async function searchGames(query: string, page = 1): Promise<PaginatedResponse<RawgGame>> {
  const cacheKey = `search_${query}_${page}`;
  const cached = getCached<PaginatedResponse<RawgGame>>(cacheKey);
  if (cached) return cached;

  const { data } = await rawgClient.get<PaginatedResponse<RawgGame>>('/games', {
    params: { search: query, page, page_size: 20, search_precise: true }
  });
  setCache(cacheKey, data);
  return data;
}

export async function getPopularGames(page = 1): Promise<PaginatedResponse<RawgGame>> {
  return getGames({ ordering: '-added', page, page_size: 20 });
}

export async function getTopRatedGames(page = 1): Promise<PaginatedResponse<RawgGame>> {
  return getGames({ ordering: '-metacritic', page, page_size: 20, metacritic: '80,100' });
}

export async function getUpcomingGames(): Promise<PaginatedResponse<RawgGame>> {
  const today = new Date().toISOString().split('T')[0];
  const nextYear = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  return getGames({ dates: `${today},${nextYear}`, ordering: '-added', page_size: 20 });
}

export async function getGamesByGenre(genreSlug: string, page = 1): Promise<PaginatedResponse<RawgGame>> {
  return getGames({ genres: genreSlug, ordering: '-rating', page, page_size: 20 });
}

export async function getTop100Games(): Promise<RawgGame[]> {
  const cacheKey = 'top100';
  const cached = getCached<RawgGame[]>(cacheKey);
  if (cached) return cached;

  const [page1, page2, page3, page4, page5] = await Promise.all([
    getGames({ ordering: '-metacritic', page: 1, page_size: 20, metacritic: '80,100' }),
    getGames({ ordering: '-metacritic', page: 2, page_size: 20, metacritic: '80,100' }),
    getGames({ ordering: '-metacritic', page: 3, page_size: 20, metacritic: '80,100' }),
    getGames({ ordering: '-metacritic', page: 4, page_size: 20, metacritic: '80,100' }),
    getGames({ ordering: '-metacritic', page: 5, page_size: 20, metacritic: '80,100' }),
  ]);

  const results = [
    ...page1.results,
    ...page2.results,
    ...page3.results,
    ...page4.results,
    ...page5.results,
  ].slice(0, 100);

  setCache(cacheKey, results);
  return results;
}

export async function getHeroGames(): Promise<RawgGame[]> {
  const cacheKey = 'hero_games';
  const cached = getCached<RawgGame[]>(cacheKey);
  if (cached) return cached;

  const { results } = await getGames({
    ordering: '-added',
    page_size: 10,
    metacritic: '85,100',
  });

  const withImages = results.filter((g) => g.background_image);
  setCache(cacheKey, withImages);
  return withImages;
}
