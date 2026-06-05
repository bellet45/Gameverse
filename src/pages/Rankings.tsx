import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Trophy, Crown, Medal, Star, Flame } from 'lucide-react';

import { getTop100Games, getGamesByGenre } from '../api/rawg';
import type { RawgGame } from '../api/types';
import { formatYear } from '../utils/formatters';
import { Metascore } from '../components/ui/RatingStars';

const RANKING_TABS = [
  { id: 'top100', label: 'Top 100 Historia', icon: '🏆', description: 'Los 100 mejores juegos de todos los tiempos' },
  { id: 'rpg', label: 'Mejores RPG', icon: '🧙', genre: 'role-playing-games-rpg' },
  { id: 'action', label: 'Mejor Acción', icon: '⚔️', genre: 'action' },
  { id: 'adventure', label: 'Mejor Aventura', icon: '🗺️', genre: 'adventure' },
  { id: 'shooter', label: 'Mejor Shooter', icon: '🔫', genre: 'shooter' },
  { id: 'indie', label: 'Mejor Indie', icon: '🎨', genre: 'indie' },
];

export default function Rankings() {
  const [activeTab, setActiveTab] = useState('top100');
  const [games, setGames] = useState<Record<string, RawgGame[]>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.title = 'Rankings — GameVerse';
  }, []);

  useEffect(() => {
    if (games[activeTab]) return;
    setLoading(true);
    const tab = RANKING_TABS.find((t) => t.id === activeTab);
    const promise = tab?.genre
      ? getGamesByGenre(tab.genre).then((d) => d.results)
      : getTop100Games();

    promise
      .then((data) => setGames((prev) => ({ ...prev, [activeTab]: data })))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [activeTab]);

  const activeGames = games[activeTab] || [];

  const getRankIcon = (index: number) => {
    if (index === 0) return <Crown className="w-5 h-5 text-yellow-400" />;
    if (index === 1) return <Medal className="w-5 h-5 text-gray-300" />;
    if (index === 2) return <Medal className="w-5 h-5 text-amber-600" />;
    return <span className="text-gray-500 font-mono text-sm w-5 text-center">{index + 1}</span>;
  };

  return (
    <main className="min-h-screen pt-24 pb-16">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
          <div className="inline-flex items-center gap-2 bg-yellow-500/10 border border-yellow-500/20 rounded-full px-4 py-2 mb-4">
            <Trophy className="w-4 h-4 text-yellow-400" />
            <span className="text-sm text-yellow-400 font-medium">Rankings Oficiales</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-black text-white mb-3">
            Los Mejores <span className="gradient-text-gold">Videojuegos</span>
          </h1>
          <p className="text-gray-400 text-lg">Los títulos más aclamados de la historia del gaming</p>
        </motion.div>

        {/* Tabs */}
        <div className="flex flex-wrap justify-center gap-3 mb-10">
          {RANKING_TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl border text-sm font-medium transition-all duration-200 ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-primary-500 to-purple-600 border-transparent text-white shadow-glow-blue'
                  : 'border-white/10 bg-white/5 text-gray-300 hover:border-white/20 hover:text-white'
              }`}
              id={`tab-${tab.id}`}
            >
              <span>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Top 3 Podium */}
        {!loading && activeGames.length >= 3 && (
          <div className="grid grid-cols-3 gap-4 max-w-2xl mx-auto mb-12">
            {/* 2nd */}
            <PodiumCard game={activeGames[1]} rank={2} height="h-48" color="from-gray-600/20 to-gray-600/5" borderColor="border-gray-500/30" />
            {/* 1st */}
            <PodiumCard game={activeGames[0]} rank={1} height="h-64" color="from-yellow-600/20 to-yellow-600/5" borderColor="border-yellow-500/40" glow />
            {/* 3rd */}
            <PodiumCard game={activeGames[2]} rank={3} height="h-40" color="from-amber-700/20 to-amber-700/5" borderColor="border-amber-600/30" />
          </div>
        )}

        {/* Full List */}
        <div className="max-w-4xl mx-auto">
          <div className="glass-dark rounded-2xl border border-white/10 overflow-hidden">
            <div className="p-5 border-b border-white/10 flex items-center gap-3">
              <Flame className="w-5 h-5 text-orange-400" />
              <h2 className="font-bold text-white text-lg">
                {RANKING_TABS.find((t) => t.id === activeTab)?.label}
              </h2>
              <span className="ml-auto text-xs text-gray-500">
                {activeGames.length} juegos
              </span>
            </div>

            {loading ? (
              <div className="space-y-1 p-4">
                {Array.from({ length: 10 }).map((_, i) => (
                  <div key={i} className="h-16 rounded-xl skeleton" />
                ))}
              </div>
            ) : (
              <div className="divide-y divide-white/5">
                {activeGames.map((game, index) => (
                  <motion.div
                    key={game.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: Math.min(index * 0.02, 0.5) }}
                  >
                    <Link
                      to={`/game/${game.slug}`}
                      className="flex items-center gap-4 px-5 py-3.5 hover:bg-white/5 transition-colors group"
                    >
                      {/* Rank */}
                      <div className="w-8 flex justify-center flex-shrink-0">
                        {getRankIcon(index)}
                      </div>

                      {/* Cover */}
                      <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                        {game.background_image ? (
                          <img src={game.background_image} alt={game.name} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full bg-surface-200" />
                        )}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-white text-sm group-hover:text-primary-400 transition-colors truncate">
                          {game.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {formatYear(game.released)}
                          {game.genres?.[0] && ` · ${game.genres[0].name}`}
                        </p>
                      </div>

                      {/* Scores */}
                      <div className="flex items-center gap-3 flex-shrink-0">
                        <Metascore score={game.metacritic} size="sm" />
                        <div className="flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                          <span className="text-sm font-bold text-white">{game.rating.toFixed(1)}</span>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

function PodiumCard({ game, rank, height, color, borderColor, glow }: {
  game: RawgGame;
  rank: number;
  height: string;
  color: string;
  borderColor: string;
  glow?: boolean;
}) {
  const medals = ['🥇', '🥈', '🥉'];
  return (
    <Link to={`/game/${game.slug}`}>
      <motion.div
        whileHover={{ scale: 1.05, y: -4 }}
        className={`relative rounded-2xl border bg-gradient-to-b ${color} ${borderColor} overflow-hidden ${height} flex flex-col justify-end ${glow ? 'shadow-glow-gold' : ''}`}
      >
        {game.background_image && (
          <img src={game.background_image} alt={game.name} className="absolute inset-0 w-full h-full object-cover opacity-40" />
        )}
        <div className="relative p-3 text-center">
          <div className="text-2xl mb-1">{medals[rank - 1]}</div>
          <p className="text-xs font-bold text-white line-clamp-2 leading-tight">{game.name}</p>
          <div className="flex items-center justify-center gap-1 mt-1">
            <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
            <span className="text-xs font-bold text-white">{game.rating.toFixed(1)}</span>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
