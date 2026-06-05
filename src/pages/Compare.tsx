import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Plus, GitCompare, Star } from 'lucide-react';
import { Link } from 'react-router-dom';

import { searchGames } from '../api/rawg';
import type { RawgGame } from '../api/types';
import { formatYear } from '../utils/formatters';
import { Metascore } from '../components/ui/RatingStars';

const MAX_COMPARE = 3;

export default function Compare() {
  const [selected, setSelected] = useState<RawgGame[]>([]);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<RawgGame[]>([]);

  useEffect(() => {
    document.title = 'Comparar Juegos — GameVerse';
  }, []);

  useEffect(() => {
    if (!query.trim() || query.length < 2) { setResults([]); return; }
    const t = setTimeout(async () => {
      try {
        const data = await searchGames(query);
        setResults(data.results.filter((g) => !selected.find((s) => s.id === g.id)).slice(0, 6));
      } catch { }
    }, 400);
    return () => clearTimeout(t);
  }, [query, selected]);

  const addGame = (game: RawgGame) => {
    if (selected.length >= MAX_COMPARE) return;
    setSelected((prev) => [...prev, game]);
    setQuery('');
    setResults([]);
  };

  const removeGame = (id: number) => setSelected((prev) => prev.filter((g) => g.id !== id));

  const compareFields = [
    { label: 'Rating', getValue: (g: RawgGame) => g.rating.toFixed(2), getBar: (g: RawgGame) => g.rating / 5 },
    { label: 'Metacritic', getValue: (g: RawgGame) => g.metacritic?.toString() || '—', getBar: (g: RawgGame) => (g.metacritic || 0) / 100 },
    { label: 'Año', getValue: (g: RawgGame) => formatYear(g.released), getBar: undefined },
    { label: 'Tiempo (h)', getValue: (g: RawgGame) => g.playtime > 0 ? `~${g.playtime}h` : '—', getBar: (g: RawgGame) => Math.min(g.playtime / 200, 1) },
    { label: 'Jugadores', getValue: (g: RawgGame) => g.added.toLocaleString(), getBar: (g: RawgGame) => Math.min(g.added / 2000000, 1) },
    { label: 'Géneros', getValue: (g: RawgGame) => g.genres?.slice(0, 2).map((x) => x.name).join(', ') || '—', getBar: undefined },
    { label: 'Plataformas', getValue: (g: RawgGame) => g.parent_platforms?.map((p) => p.platform.name).join(', ') || '—', getBar: undefined },
  ];

  const colors = ['from-primary-500 to-primary-600', 'from-purple-500 to-purple-600', 'from-pink-500 to-pink-600'];

  return (
    <main className="min-h-screen pt-24 pb-16">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <div className="inline-flex items-center gap-2 bg-primary-500/10 border border-primary-500/20 rounded-full px-4 py-2 mb-4">
            <GitCompare className="w-4 h-4 text-primary-400" />
            <span className="text-sm text-primary-400 font-medium">Comparador de Juegos</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-black text-white mb-3">
            Compara hasta <span className="gradient-text">{MAX_COMPARE} juegos</span>
          </h1>
          <p className="text-gray-400 text-lg">
            Analiza rating, plataformas, géneros y más lado a lado
          </p>
        </motion.div>

        {/* Search to add games */}
        {selected.length < MAX_COMPARE && (
          <div className="max-w-lg mx-auto mb-10 relative">
            <div className="flex items-center gap-3 glass-dark border border-white/10 rounded-2xl px-5 py-4">
              <Search className="w-5 h-5 text-gray-400 flex-shrink-0" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={`Buscar juego para comparar... (${selected.length}/${MAX_COMPARE})`}
                className="flex-1 bg-transparent text-white placeholder-gray-500 outline-none"
                id="compare-search-input"
              />
              {query && <button onClick={() => { setQuery(''); setResults([]); }} className="text-gray-600 hover:text-white"><X className="w-4 h-4" /></button>}
            </div>

            <AnimatePresence>
              {results.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="absolute top-full mt-2 left-0 right-0 glass-dark border border-white/10 rounded-2xl overflow-hidden z-20 shadow-xl"
                >
                  {results.map((game) => (
                    <button
                      key={game.id}
                      onClick={() => addGame(game)}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors text-left"
                    >
                      {game.background_image && (
                        <img src={game.background_image} alt={game.name} className="w-12 h-12 rounded-lg object-cover" />
                      )}
                      <div>
                        <p className="text-sm font-medium text-white">{game.name}</p>
                        <p className="text-xs text-gray-500">{formatYear(game.released)} · ⭐ {game.rating.toFixed(1)}</p>
                      </div>
                      <Plus className="w-4 h-4 text-primary-400 ml-auto" />
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Selected games cards */}
        {selected.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
              {selected.map((game, i) => (
                <motion.div
                  key={game.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="glass-dark border border-white/10 rounded-2xl overflow-hidden"
                >
                  {/* Cover */}
                  <div className="relative aspect-video">
                    <img src={game.background_image} alt={game.name} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-dark-500/80 to-transparent" />
                    <button
                      onClick={() => removeGame(game.id)}
                      className="absolute top-3 right-3 bg-red-500/80 hover:bg-red-500 text-white rounded-full p-1.5 transition-all"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <div className={`absolute top-3 left-3 bg-gradient-to-r ${colors[i]} text-white text-xs font-bold px-3 py-1 rounded-full`}>
                      #{i + 1}
                    </div>
                  </div>
                  <div className="p-4">
                    <Link to={`/game/${game.slug}`} className="text-lg font-bold text-white hover:text-primary-400 transition-colors line-clamp-1">
                      {game.name}
                    </Link>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="flex items-center gap-1 text-sm">
                        <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                        <span className="text-white font-semibold">{game.rating.toFixed(1)}</span>
                      </span>
                      <Metascore score={game.metacritic} size="sm" />
                      <span className="text-xs text-gray-500">{formatYear(game.released)}</span>
                    </div>
                  </div>
                </motion.div>
              ))}

              {/* Add slot */}
              {selected.length < MAX_COMPARE && (
                <div className="glass-dark border border-dashed border-white/20 rounded-2xl flex flex-col items-center justify-center p-8 text-gray-600 min-h-[200px]">
                  <Plus className="w-10 h-10 mb-3" />
                  <p className="text-sm">Busca un juego para agregar</p>
                </div>
              )}
            </div>

            {/* Comparison table */}
            {selected.length >= 2 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-dark border border-white/10 rounded-2xl overflow-hidden"
              >
                <div className="p-6 border-b border-white/10">
                  <h2 className="text-xl font-bold text-white">Tabla Comparativa</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-white/10">
                        <th className="text-left p-4 text-gray-500 text-sm font-medium w-32">Criterio</th>
                        {selected.map((g, i) => (
                          <th key={g.id} className="text-center p-4 text-sm font-bold text-white">
                            <span className={`inline-block bg-gradient-to-r ${colors[i]} text-white text-xs px-2 py-0.5 rounded-full mr-1`}>#{i + 1}</span>
                            {g.name}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {compareFields.map((field) => {
                        const bars = field.getBar ? selected.map((g) => field.getBar!(g)) : null;
                        const maxBar = bars ? Math.max(...bars) : 0;

                        return (
                          <tr key={field.label} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors">
                            <td className="p-4 text-gray-400 text-sm font-medium">{field.label}</td>
                            {selected.map((g, i) => {
                              const val = field.getValue(g);
                              const bar = field.getBar ? field.getBar(g) : null;
                              const isWinner = bars && bar === maxBar && selected.length > 1 && maxBar > 0;

                              return (
                                <td key={g.id} className="p-4 text-center">
                                  <span className={`text-sm font-semibold ${isWinner ? 'text-green-400' : 'text-white'}`}>
                                    {val}
                                    {isWinner && <span className="ml-1 text-xs">👑</span>}
                                  </span>
                                  {bar !== null && (
                                    <div className="mt-1.5 bg-surface-200 rounded-full h-1.5 mx-auto max-w-24">
                                      <div
                                        className={`h-full rounded-full bg-gradient-to-r ${colors[i]}`}
                                        style={{ width: `${bar * 100}%` }}
                                      />
                                    </div>
                                  )}
                                </td>
                              );
                            })}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}
          </>
        ) : (
          <div className="text-center py-20">
            <GitCompare className="w-20 h-20 text-gray-700 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-white mb-2">Empieza a comparar</h2>
            <p className="text-gray-500">Busca y agrega hasta 3 juegos para comparar sus características</p>
          </div>
        )}
      </div>
    </main>
  );
}
