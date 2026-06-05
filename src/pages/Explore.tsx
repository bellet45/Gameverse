import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { SlidersHorizontal, LayoutGrid, List, X, Loader2 } from 'lucide-react';

import { useGames } from '../hooks/useGames';
import { useInfiniteScroll } from '../hooks/useInfiniteScroll';
import { GameGridCard } from '../components/game/GameCard';
import { GameCardSkeleton } from '../components/ui/Skeleton';
import * as api from '../api/rawg';
import type { Genre, Platform } from '../api/types';

const ORDERINGS = [
  { value: '-added', label: 'Más populares' },
  { value: '-rating', label: 'Mejor valorados' },
  { value: '-released', label: 'Más recientes' },
  { value: 'name', label: 'Nombre A-Z' },
  { value: '-name', label: 'Nombre Z-A' },
  { value: '-metacritic', label: 'Metacritic' },
];

const YEARS = Array.from({ length: 35 }, (_, i) => (new Date().getFullYear() - i).toString());

export default function Explore() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [genres, setGenres] = useState<Genre[]>([]);
  const [platforms, setPlatforms] = useState<Platform[]>([]);

  const filters = {
    search: searchParams.get('search') || '',
    genres: searchParams.get('genres') || '',
    platforms: searchParams.get('platforms') || '',
    ordering: searchParams.get('ordering') || '-added',
    year: searchParams.get('year') || '',
    tags: searchParams.get('tags') || '',
  };

  const { games, loading, hasMore, totalCount, loadMore } = useGames({
    ...filters,
    pageSize: 24,
  });

  const observerTarget = useInfiniteScroll(
    useCallback(() => { if (hasMore && !loading) loadMore(); }, [hasMore, loading, loadMore])
  );

  useEffect(() => {
    document.title = filters.search
      ? `"${filters.search}" — GameVerse`
      : 'Explorar Juegos — GameVerse';
  }, [filters.search]);

  useEffect(() => {
    api.getGenres().then(setGenres).catch(() => {});
    api.getPlatforms().then(setPlatforms).catch(() => {});
  }, []);

  const setFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value);
    else params.delete(key);
    setSearchParams(params);
  };

  const clearFilters = () => setSearchParams(new URLSearchParams());

  const activeFiltersCount = [filters.genres, filters.platforms, filters.year, filters.tags]
    .filter(Boolean).length;

  return (
    <main className="min-h-screen pt-20">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-black text-white mb-2">
            {filters.search
              ? <>Resultados para <span className="gradient-text">"{filters.search}"</span></>
              : filters.genres
              ? <span className="gradient-text capitalize">{filters.genres.replace(/-/g, ' ')}</span>
              : 'Explorar Juegos'
            }
          </h1>
          <p className="text-gray-400">
            {totalCount > 0 ? `${totalCount.toLocaleString()} juegos encontrados` : 'Cargando...'}
          </p>
        </div>

        {/* Filter bar */}
        <div className="flex flex-wrap items-center gap-3 mb-6">
          {/* Filter toggle */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-all duration-200 text-sm font-medium ${
              showFilters || activeFiltersCount > 0
                ? 'border-primary-500/50 bg-primary-500/10 text-primary-400'
                : 'border-white/10 bg-white/5 text-gray-300 hover:border-white/20 hover:text-white'
            }`}
            id="filters-toggle"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filtros
            {activeFiltersCount > 0 && (
              <span className="bg-primary-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                {activeFiltersCount}
              </span>
            )}
          </button>

          {/* Ordering */}
          <select
            value={filters.ordering}
            onChange={(e) => setFilter('ordering', e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-white/10 bg-surface-100 text-gray-300 text-sm outline-none hover:border-white/20 cursor-pointer"
            id="ordering-select"
          >
            {ORDERINGS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>

          {/* Active filter pills */}
          {filters.genres && (
            <FilterPill label={filters.genres.replace(/-/g, ' ')} onRemove={() => setFilter('genres', '')} />
          )}
          {filters.platforms && (
            <FilterPill label={`Plataforma: ${filters.platforms}`} onRemove={() => setFilter('platforms', '')} />
          )}
          {filters.year && (
            <FilterPill label={`Año: ${filters.year}`} onRemove={() => setFilter('year', '')} />
          )}

          {activeFiltersCount > 0 && (
            <button
              onClick={clearFilters}
              className="text-xs text-gray-500 hover:text-red-400 transition-colors flex items-center gap-1"
            >
              <X className="w-3 h-3" /> Limpiar filtros
            </button>
          )}

          {/* View mode */}
          <div className="ml-auto flex items-center gap-1 bg-surface-100 rounded-xl p-1">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg transition-all duration-200 ${viewMode === 'grid' ? 'bg-primary-500 text-white' : 'text-gray-400 hover:text-white'}`}
              aria-label="Vista en cuadrícula"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg transition-all duration-200 ${viewMode === 'list' ? 'bg-primary-500 text-white' : 'text-gray-400 hover:text-white'}`}
              aria-label="Vista en lista"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Filters panel */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden mb-6"
            >
              <div className="glass-dark rounded-2xl p-6 border border-white/10">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                  {/* Genre */}
                  <div>
                    <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">
                      Género
                    </label>
                    <select
                      value={filters.genres}
                      onChange={(e) => setFilter('genres', e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-white/10 bg-surface-200 text-gray-300 text-sm outline-none"
                      id="genre-filter"
                    >
                      <option value="">Todos</option>
                      {genres.map((g) => (
                        <option key={g.id} value={g.slug}>{g.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Platform */}
                  <div>
                    <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">
                      Plataforma
                    </label>
                    <select
                      value={filters.platforms}
                      onChange={(e) => setFilter('platforms', e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-white/10 bg-surface-200 text-gray-300 text-sm outline-none"
                      id="platform-filter"
                    >
                      <option value="">Todas</option>
                      {platforms.map((p) => (
                        <option key={p.id} value={String(p.id)}>{p.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Year */}
                  <div>
                    <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">
                      Año
                    </label>
                    <select
                      value={filters.year}
                      onChange={(e) => setFilter('year', e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-white/10 bg-surface-200 text-gray-300 text-sm outline-none"
                      id="year-filter"
                    >
                      <option value="">Todos los años</option>
                      {YEARS.map((y) => (
                        <option key={y} value={y}>{y}</option>
                      ))}
                    </select>
                  </div>

                  {/* Metacritic */}
                  <div>
                    <label className="block text-xs font-medium text-gray-400 uppercase tracking-wider mb-2">
                      Rating mínimo
                    </label>
                    <select
                      value={filters.tags}
                      onChange={(e) => setFilter('tags', e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-white/10 bg-surface-200 text-gray-300 text-sm outline-none"
                      id="rating-filter"
                    >
                      <option value="">Cualquier rating</option>
                      <option value="singleplayer">Single-player</option>
                      <option value="multiplayer">Multiplayer</option>
                      <option value="open-world">Mundo Abierto</option>
                      <option value="horror">Terror</option>
                      <option value="souls-like">Soulslike</option>
                      <option value="co-op">Co-op</option>
                    </select>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Games grid */}
        <div className={`grid gap-4 ${
          viewMode === 'grid'
            ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4'
            : 'grid-cols-1 md:grid-cols-2'
        }`}>
          {games.map((game, i) => (
            <GameGridCard key={game.id} game={game} index={i} />
          ))}
          {loading && Array.from({ length: 8 }).map((_, i) => (
            <GameCardSkeleton key={`skel-${i}`} />
          ))}
        </div>

        {/* Infinite scroll trigger */}
        <div ref={observerTarget} className="h-20 flex items-center justify-center">
          {loading && games.length > 0 && (
            <Loader2 className="w-6 h-6 text-primary-500 animate-spin" />
          )}
          {!hasMore && games.length > 0 && (
            <p className="text-gray-600 text-sm">Has llegado al final 🎮</p>
          )}
        </div>
      </div>
    </main>
  );
}

function FilterPill({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary-500/15 border border-primary-500/30 text-primary-300 text-xs font-medium capitalize">
      {label}
      <button onClick={onRemove} className="hover:text-white transition-colors">
        <X className="w-3 h-3" />
      </button>
    </span>
  );
}
