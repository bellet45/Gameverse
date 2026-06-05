import { useState, useEffect, useCallback, useRef } from 'react';
import type { RawgGame } from '../api/types';
import { searchGames } from '../api/rawg';

const HISTORY_KEY = 'gameverse_search_history';
const MAX_HISTORY = 8;

export function useSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<RawgGame[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
    } catch {
      return [];
    }
  });

  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const search = useCallback(async (q: string) => {
    if (!q.trim() || q.length < 2) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await searchGames(q);
      setResults(data.results.slice(0, 8));
    } catch {
      setError('Error en la búsqueda');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    if (!query.trim()) {
      setResults([]);
      return;
    }
    debounceTimer.current = setTimeout(() => search(query), 400);
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [query, search]);

  const addToHistory = (term: string) => {
    if (!term.trim()) return;
    setHistory((prev) => {
      const updated = [term, ...prev.filter((h) => h !== term)].slice(0, MAX_HISTORY);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
      return updated;
    });
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem(HISTORY_KEY);
  };

  return { query, setQuery, results, loading, error, history, addToHistory, clearHistory };
}
