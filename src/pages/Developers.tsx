import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { TrendingUp, ChevronRight, Gamepad2, Search } from 'lucide-react';

import { getDevelopers, getGames } from '../api/rawg';
import type { Developer, RawgGame } from '../api/types';
import { formatNumber } from '../utils/formatters';

const FEATURED_STUDIOS = [
  { slug: 'fromsoft', name: 'FromSoftware', emoji: '💀', genre: 'Soulslike / RPG', country: '🇯🇵 Japón' },
  { slug: 'nintendo', name: 'Nintendo', emoji: '🍄', genre: 'Plataformas / Aventura', country: '🇯🇵 Japón' },
  { slug: 'capcom', name: 'Capcom', emoji: '🎮', genre: 'Acción / Terror', country: '🇯🇵 Japón' },
  { slug: 'cd-projekt-red', name: 'CD Projekt Red', emoji: '🗡️', genre: 'RPG / Mundo Abierto', country: '🇵🇱 Polonia' },
  { slug: 'rockstar-games', name: 'Rockstar Games', emoji: '⭐', genre: 'Mundo Abierto', country: '🇺🇸 USA' },
  { slug: 'naughty-dog', name: 'Naughty Dog', emoji: '🐾', genre: 'Acción / Aventura', country: '🇺🇸 USA' },
];

export default function Developers() {
  const [developers, setDevelopers] = useState<Developer[]>([]);
  const [devGames, setDevGames] = useState<Record<string, RawgGame[]>>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    document.title = 'Estudios — GameVerse';
    getDevelopers({ page: 1 })
      .then((d) => setDevelopers(d.results.slice(0, 30)))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const loadDevGames = async (slug: string) => {
    if (devGames[slug]) return;
    try {
      const data = await getGames({ developers: slug, ordering: '-metacritic', page_size: 6 });
      setDevGames((prev) => ({ ...prev, [slug]: data.results }));
    } catch { }
  };

  const filtered = developers.filter((d) =>
    d.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main className="min-h-screen pt-24 pb-16">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-primary-500/10 border border-primary-500/20 rounded-full px-4 py-2 mb-4">
            <TrendingUp className="w-4 h-4 text-primary-400" />
            <span className="text-sm text-primary-400 font-medium">Estudios de Desarrollo</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-black text-white mb-3">
            Grandes <span className="gradient-text">Estudios</span>
          </h1>
          <p className="text-gray-400 text-lg">Las empresas que crean los mejores videojuegos del mundo</p>
        </motion.div>

        {/* Featured Studios */}
        <section className="mb-12">
          <h2 className="text-xl font-bold text-white mb-6">🌟 Estudios Destacados</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURED_STUDIOS.map((studio, i) => (
              <motion.div
                key={studio.slug}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
              >
                <Link to={`/explore?developers=${studio.slug}`}>
                  <motion.div
                    whileHover={{ scale: 1.02, y: -2 }}
                    className="glass-dark border border-white/10 hover:border-primary-500/30 rounded-2xl p-5 transition-all duration-300 group"
                  >
                    <div className="flex items-center gap-4 mb-3">
                      <span className="text-3xl">{studio.emoji}</span>
                      <div>
                        <h3 className="font-bold text-white group-hover:text-primary-400 transition-colors">{studio.name}</h3>
                        <p className="text-xs text-gray-500">{studio.country}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-600 ml-auto group-hover:text-primary-400 transition-colors" />
                    </div>
                    <p className="text-sm text-gray-400">{studio.genre}</p>
                  </motion.div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Search & all developers */}
        <section>
          <div className="flex items-center gap-4 mb-6">
            <h2 className="text-xl font-bold text-white">🏢 Todos los Estudios</h2>
            <div className="flex items-center gap-2 glass-dark border border-white/10 rounded-xl px-4 py-2 flex-1 max-w-xs">
              <Search className="w-4 h-4 text-gray-500" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar estudio..."
                className="bg-transparent text-sm text-white placeholder-gray-500 outline-none flex-1"
                id="dev-search-input"
              />
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="skeleton h-32 rounded-2xl" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {filtered.map((dev, i) => (
                <motion.div
                  key={dev.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: Math.min(i * 0.03, 0.4) }}
                >
                  <Link to={`/explore?developers=${dev.slug}`}>
                    <motion.div
                      whileHover={{ scale: 1.02 }}
                      onHoverStart={() => loadDevGames(dev.slug)}
                      className="glass-dark border border-white/10 hover:border-primary-500/30 rounded-2xl overflow-hidden transition-all duration-300 group"
                    >
                      {dev.image_background ? (
                        <div className="h-20 overflow-hidden">
                          <img
                            src={dev.image_background}
                            alt={dev.name}
                            className="w-full h-full object-cover opacity-50 group-hover:opacity-70 group-hover:scale-105 transition-all duration-300"
                          />
                        </div>
                      ) : (
                        <div className="h-20 bg-surface-200 flex items-center justify-center">
                          <Gamepad2 className="w-8 h-8 text-gray-600" />
                        </div>
                      )}
                      <div className="p-3">
                        <h3 className="font-bold text-white text-sm group-hover:text-primary-400 transition-colors truncate">
                          {dev.name}
                        </h3>
                        <div className="flex items-center gap-2 mt-1 text-xs text-gray-500">
                          <Gamepad2 className="w-3 h-3" />
                          {formatNumber(dev.games_count)} juegos
                        </div>
                      </div>
                    </motion.div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
