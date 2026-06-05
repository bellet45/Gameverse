import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import type { FavoriteGame, FavoritesContextType, FavoriteList, RawgGame } from '../api/types';

const FavoritesContext = createContext<FavoritesContextType | null>(null);

const STORAGE_KEY = 'gameverse_favorites';

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<FavoriteGame[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
    } catch { /* ignore */ }
  }, [favorites]);

  const addToList = (game: RawgGame, list: FavoriteList) => {
    setFavorites((prev) => {
      const existing = prev.find((f) => f.id === game.id);
      if (existing) {
        if (existing.lists.includes(list)) return prev;
        return prev.map((f) =>
          f.id === game.id ? { ...f, lists: [...f.lists, list] } : f
        );
      }
      const newFav: FavoriteGame = {
        id: game.id,
        slug: game.slug,
        name: game.name,
        background_image: game.background_image,
        rating: game.rating,
        released: game.released,
        genres: game.genres,
        platforms: game.platforms,
        lists: [list],
        addedAt: new Date().toISOString(),
      };
      return [...prev, newFav];
    });
  };

  const removeFromList = (gameId: number, list: FavoriteList) => {
    setFavorites((prev) =>
      prev
        .map((f) =>
          f.id === gameId ? { ...f, lists: f.lists.filter((l) => l !== list) } : f
        )
        .filter((f) => f.lists.length > 0)
    );
  };

  const isInList = (gameId: number, list: FavoriteList) =>
    favorites.some((f) => f.id === gameId && f.lists.includes(list));

  const getGameLists = (gameId: number): FavoriteList[] =>
    favorites.find((f) => f.id === gameId)?.lists ?? [];

  const clearAll = () => setFavorites([]);

  return (
    <FavoritesContext.Provider value={{ favorites, addToList, removeFromList, isInList, getGameLists, clearAll }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error('useFavorites must be used within FavoritesProvider');
  return ctx;
}
