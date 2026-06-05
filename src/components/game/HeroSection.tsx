import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Star, Calendar, Play, Info } from 'lucide-react';
import type { RawgGame } from '../../api/types';
import { getHeroGames } from '../../api/rawg';
import { formatDate } from '../../utils/formatters';
import { HeroSkeleton } from '../ui/Skeleton';

export function HeroSection() {
  const navigate = useNavigate();
  const [games, setGames] = useState<RawgGame[]>([]);
  const [current, setCurrent] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    getHeroGames()
      .then((g) => { setGames(g.slice(0, 8)); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const goTo = useCallback((index: number) => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrent(index);
    setTimeout(() => setIsAnimating(false), 500);
  }, [isAnimating]);

  const prev = useCallback(() => goTo((current - 1 + games.length) % games.length), [current, games.length, goTo]);
  const next = useCallback(() => goTo((current + 1) % games.length), [current, games.length, goTo]);

  // Auto advance
  useEffect(() => {
    if (!games.length) return;
    const timer = setInterval(next, 6000);
    return () => clearInterval(timer);
  }, [next, games.length]);

  if (loading) return <HeroSkeleton />;
  if (!games.length) return null;

  const game = games[current];

  return (
    <div className="relative w-full h-[85vh] min-h-[500px] overflow-hidden">
      {/* Background images */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7 }}
          className="absolute inset-0"
        >
          <img
            src={game.background_image}
            alt={game.name}
            className="w-full h-full object-cover"
          />
          {/* Gradients */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-dark-500 via-transparent to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-transparent" />
        </motion.div>
      </AnimatePresence>

      {/* Content */}
      <div className="relative h-full flex items-end pb-24 md:pb-32">
        <div className="container mx-auto px-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 30 }}
              transition={{ duration: 0.5 }}
              className="max-w-2xl"
            >
              {/* Genres */}
              <div className="flex flex-wrap gap-2 mb-4">
                {game.genres?.slice(0, 3).map((g) => (
                  <span key={g.id} className="badge-primary text-xs">
                    {g.name}
                  </span>
                ))}
                {game.esrb_rating && (
                  <span className="badge-purple text-xs">{game.esrb_rating.name}</span>
                )}
              </div>

              {/* Title */}
              <h1 className="text-4xl md:text-6xl font-black text-white mb-4 text-shadow-lg leading-tight">
                {game.name}
              </h1>

              {/* Meta info */}
              <div className="flex flex-wrap items-center gap-4 mb-6 text-sm text-gray-300">
                <span className="flex items-center gap-1.5">
                  <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                  <span className="font-bold text-white">{game.rating.toFixed(1)}</span>
                  <span className="text-gray-500">/ 5</span>
                </span>
                {game.metacritic && (
                  <span className={`font-bold px-2 py-0.5 rounded border-2 text-sm ${
                    game.metacritic >= 75 ? 'border-green-500 text-green-400' :
                    game.metacritic >= 50 ? 'border-yellow-500 text-yellow-400' :
                    'border-red-500 text-red-400'
                  }`}>
                    MC {game.metacritic}
                  </span>
                )}
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4" />
                  {formatDate(game.released)}
                </span>
              </div>

              {/* Platforms */}
              {game.parent_platforms?.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-8">
                  {game.parent_platforms.map((p) => (
                    <span key={p.platform.id} className="text-xs text-gray-400 bg-white/10 px-3 py-1 rounded-full">
                      {p.platform.name}
                    </span>
                  ))}
                </div>
              )}

              {/* CTA Buttons */}
              <div className="flex flex-wrap gap-3">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate(`/game/${game.slug}`)}
                  className="btn-primary text-sm md:text-base"
                  id="hero-details-btn"
                >
                  <Info className="w-4 h-4" />
                  Ver Detalles
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => navigate(`/game/${game.slug}`)}
                  className="btn-secondary text-sm md:text-base"
                  id="hero-trailer-btn"
                >
                  <Play className="w-4 h-4" />
                  Ver Tráiler
                </motion.button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Controls */}
      <div className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 flex flex-col gap-3">
        <button
          onClick={prev}
          className="p-2 rounded-xl glass-dark border border-white/20 text-white hover:border-primary-500/50 transition-all duration-200"
          id="hero-prev-btn"
          aria-label="Anterior"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          onClick={next}
          className="p-2 rounded-xl glass-dark border border-white/20 text-white hover:border-primary-500/50 transition-all duration-200"
          id="hero-next-btn"
          aria-label="Siguiente"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Dots */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
        {games.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(i)}
            className={`transition-all duration-300 rounded-full ${
              i === current
                ? 'w-8 h-2 bg-primary-500'
                : 'w-2 h-2 bg-white/30 hover:bg-white/60'
            }`}
            id={`hero-dot-${i}`}
            aria-label={`Ir al juego ${i + 1}`}
          />
        ))}
      </div>

      {/* Game counter */}
      <div className="absolute top-24 right-8 text-sm text-gray-400 font-mono">
        {String(current + 1).padStart(2, '0')} / {String(games.length).padStart(2, '0')}
      </div>
    </div>
  );
}
