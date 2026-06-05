import { useState, useEffect, useCallback } from 'react';
import type { RawgGame } from '../api/types';
import * as api from '../api/rawg';

interface UseGamesOptions {
  ordering?: string;
  genres?: string;
  platforms?: string;
  year?: string;
  metacritic?: string;
  search?: string;
  tags?: string;
  publishers?: string;
  developers?: string;
  pageSize?: number;
}

interface UseGamesReturn {
  games: RawgGame[];
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  totalCount: number;
  loadMore: () => void;
  reset: () => void;
}

export function useGames(options: UseGamesOptions = {}): UseGamesReturn {
  const [games, setGames] = useState<RawgGame[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [totalCount, setTotalCount] = useState(0);

  const optionsKey = JSON.stringify(options);

  const fetchGames = useCallback(async (pageNum: number, reset = false) => {
    setLoading(true);
    setError(null);
    try {
      const params: Record<string, string | number> = {
        page: pageNum,
        page_size: options.pageSize || 20,
      };
      if (options.ordering) params.ordering = options.ordering;
      if (options.genres) params.genres = options.genres;
      if (options.platforms) params.platforms = options.platforms;
      if (options.metacritic) params.metacritic = options.metacritic;
      if (options.tags) params.tags = options.tags;
      if (options.publishers) params.publishers = options.publishers;
      if (options.developers) params.developers = options.developers;
      if (options.search) params.search = options.search;
      if (options.year) {
        params.dates = `${options.year}-01-01,${options.year}-12-31`;
      }

      const data = await api.getGames(params as Parameters<typeof api.getGames>[0]);
      setTotalCount(data.count);
      setHasMore(data.next !== null);
      setGames((prev) => (reset ? data.results : [...prev, ...data.results]));
    } catch (e) {
      setError('Error al cargar juegos. Intenta de nuevo.');
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [optionsKey]); // eslint-disable-line

  useEffect(() => {
    setGames([]);
    setPage(1);
    setHasMore(true);
    fetchGames(1, true);
  }, [optionsKey]); // eslint-disable-line

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchGames(nextPage);
    }
  }, [loading, hasMore, page, fetchGames]);

  const reset = useCallback(() => {
    setGames([]);
    setPage(1);
    setHasMore(true);
    fetchGames(1, true);
  }, [fetchGames]);

  return { games, loading, error, hasMore, totalCount, loadMore, reset };
}
