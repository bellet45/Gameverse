import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, ChevronRight, Star } from 'lucide-react';

import { getGames } from '../api/rawg';
import type { RawgGame } from '../api/types';
import { formatYear } from '../utils/formatters';

const FRANCHISES = [
  {
    id: 'zelda',
    name: 'The Legend of Zelda',
    emoji: '🗡️',
    developer: 'Nintendo',
    tag: 'The Legend of Zelda',
    color: 'from-green-600/20 to-teal-600/20',
    border: 'border-green-500/30',
    description: 'La legendaria saga de aventuras de Nintendo que inició en 1986.',
  },
  {
    id: 'final-fantasy',
    name: 'Final Fantasy',
    emoji: '🔮',
    developer: 'Square Enix',
    tag: 'Final Fantasy',
    color: 'from-blue-600/20 to-indigo-600/20',
    border: 'border-blue-500/30',
    description: 'La épica serie de JRPG de Square Enix con más de 35 años de historia.',
  },
  {
    id: 'resident-evil',
    name: 'Resident Evil',
    emoji: '🧟',
    developer: 'Capcom',
    tag: 'Resident Evil',
    color: 'from-red-600/20 to-rose-600/20',
    border: 'border-red-500/30',
    description: 'La franquicia de terror y supervivencia más icónica del gaming.',
  },
  {
    id: 'dark-souls',
    name: 'Soulsborne',
    emoji: '💀',
    developer: 'FromSoftware',
    tag: 'Dark Souls',
    color: 'from-gray-600/20 to-zinc-600/20',
    border: 'border-gray-500/30',
    description: 'El universo de FromSoftware que definió el género Soulslike.',
  },
  {
    id: 'grand-theft-auto',
    name: 'Grand Theft Auto',
    emoji: '🏎️',
    developer: 'Rockstar Games',
    tag: 'Grand Theft Auto',
    color: 'from-yellow-600/20 to-orange-600/20',
    border: 'border-yellow-500/30',
    description: 'La saga de mundo abierto más exitosa de la historia del videojuego.',
  },
  {
    id: 'god-of-war',
    name: 'God of War',
    emoji: '⚡',
    developer: 'Santa Monica Studio',
    tag: 'God of War',
    color: 'from-red-700/20 to-gray-700/20',
    border: 'border-red-600/30',
    description: "La saga épica de Kratos, dios de la guerra de Sony Santa Monica.",
  },
];

export default function Franchises() {
  const [franchiseGames, setFranchiseGames] = useState<Record<string, RawgGame[]>>({});
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Franquicias — GameVerse';
  }, []);

  const loadFranchise = async (franchise: typeof FRANCHISES[0]) => {
    if (franchiseGames[franchise.id]) {
      setActive(active === franchise.id ? null : franchise.id);
      return;
    }
    try {
      const data = await getGames({ search: franchise.tag, page_size: 10, ordering: '-metacritic' });

      setFranchiseGames((prev) => ({ ...prev, [franchise.id]: data.results }));
    } catch { }
    setActive(active === franchise.id ? null : franchise.id);
  };

  return (
    <main className="min-h-screen pt-24 pb-16">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-purple-500/10 border border-purple-500/20 rounded-full px-4 py-2 mb-4">
            <Zap className="w-4 h-4 text-purple-400" />
            <span className="text-sm text-purple-400 font-medium">Franquicias y Sagas</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-black text-white mb-3">
            Grandes <span className="gradient-text">Franquicias</span>
          </h1>
          <p className="text-gray-400 text-lg">Las sagas más icónicas del mundo del videojuego</p>
        </motion.div>

        {/* Franchise cards */}
        <div className="space-y-4">
          {FRANCHISES.map((franchise, i) => (
            <motion.div
              key={franchise.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
            >
              {/* Header */}
              <button
                onClick={() => loadFranchise(franchise)}
                className={`w-full text-left glass-dark border rounded-2xl p-6 transition-all duration-300 hover:border-white/20 ${franchise.border} bg-gradient-to-r ${franchise.color}`}
                id={`franchise-${franchise.id}`}
              >
                <div className="flex items-center gap-4">
                  <span className="text-4xl">{franchise.emoji}</span>
                  <div className="flex-1">
                    <h2 className="text-xl font-black text-white mb-1">{franchise.name}</h2>
                    <p className="text-sm text-gray-400">{franchise.developer} · {franchise.description}</p>
                  </div>
                  <ChevronRight
                    className={`w-5 h-5 text-gray-400 transition-transform duration-300 ${active === franchise.id ? 'rotate-90' : ''}`}
                  />
                </div>
              </button>

              {/* Games grid */}
              {active === franchise.id && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden mt-2"
                >
                  <div className="glass-dark border border-white/5 rounded-2xl p-6">
                    {franchiseGames[franchise.id]?.length > 0 ? (
                      <>
                        <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-4">
                          Juegos de la saga
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                          {franchiseGames[franchise.id].map((game, gi) => (
                            <Link key={game.id} to={`/game/${game.slug}`}>
                              <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: gi * 0.05 }}
                                className="group"
                              >
                                <div className="aspect-video rounded-xl overflow-hidden mb-2">
                                  <img
                                    src={game.background_image}
                                    alt={game.name}
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                                  />
                                </div>
                                <p className="text-xs font-semibold text-white group-hover:text-primary-400 transition-colors line-clamp-2">
                                  {game.name}
                                </p>
                                <div className="flex items-center gap-1 mt-1">
                                  <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                                  <span className="text-xs text-gray-400">{game.rating.toFixed(1)}</span>
                                  <span className="text-xs text-gray-600">· {formatYear(game.released)}</span>
                                </div>
                              </motion.div>
                            </Link>
                          ))}
                        </div>
                      </>
                    ) : (
                      <div className="text-center py-8 text-gray-500">Cargando juegos de la saga...</div>
                    )}
                  </div>
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </main>
  );
}
