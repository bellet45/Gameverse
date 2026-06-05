import { useState, useEffect } from 'react';
import type { RawgGameDetail, Screenshot, Trailer, RawgGame } from '../api/types';
import * as api from '../api/rawg';

interface UseGameDetailReturn {
  game: RawgGameDetail | null;
  screenshots: Screenshot[];
  trailers: Trailer[];
  similar: RawgGame[];
  series: RawgGame[];
  loading: boolean;
  error: string | null;
}

export function useGameDetail(slugOrId: string | number): UseGameDetailReturn {
  const [game, setGame] = useState<RawgGameDetail | null>(null);
  const [screenshots, setScreenshots] = useState<Screenshot[]>([]);
  const [trailers, setTrailers] = useState<Trailer[]>([]);
  const [similar, setSimilar] = useState<RawgGame[]>([]);
  const [series, setSeries] = useState<RawgGame[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const [gameData, screensData, trailersData, similarData, seriesData] = await Promise.allSettled([
          api.getGameDetail(slugOrId),
          api.getGameScreenshots(slugOrId),
          api.getGameTrailers(slugOrId),
          api.getSimilarGames(slugOrId),
          api.getGameSeries(slugOrId),
        ]);

        if (cancelled) return;

        if (gameData.status === 'fulfilled') setGame(gameData.value);
        else setError('No se pudo cargar el juego.');
        if (screensData.status === 'fulfilled') setScreenshots(screensData.value);
        if (trailersData.status === 'fulfilled') setTrailers(trailersData.value);
        if (similarData.status === 'fulfilled') setSimilar(similarData.value.slice(0, 8));
        if (seriesData.status === 'fulfilled') setSeries(seriesData.value.slice(0, 6));
      } catch {
        if (!cancelled) setError('Error al cargar el juego.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [slugOrId]);

  return { game, screenshots, trailers, similar, series, loading, error };
}
