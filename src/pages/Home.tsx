import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { TrendingUp, Star, Clock, Zap, ChevronRight } from 'lucide-react';
import { HeroSection } from '../components/game/HeroSection';
import { GameRow } from '../components/game/GameRow';
import type { RawgGame } from '../api/types';

import * as api from '../api/rawg';
import { getGenreGradient } from '../utils/formatters';

const FEATURED_GENRES = [
  { slug: 'action', name: 'Acción', emoji: '⚔️' },
  { slug: 'role-playing-games-rpg', name: 'RPG', emoji: '🧙' },
  { slug: 'adventure', name: 'Aventura', emoji: '🗺️' },
  { slug: 'shooter', name: 'Shooter', emoji: '🔫' },
  { slug: 'strategy', name: 'Estrategia', emoji: '♟️' },
  { slug: 'indie', name: 'Indie', emoji: '🎨' },
  { slug: 'simulation', name: 'Simulación', emoji: '🏙️' },
  { slug: 'sports', name: 'Deportes', emoji: '⚽' },
  { slug: 'racing', name: 'Carreras', emoji: '🏎️' },
  { slug: 'puzzle', name: 'Puzzle', emoji: '🧩' },
  { slug: 'fighting', name: 'Lucha', emoji: '🥊' },
];

export default function Home() {
  const [popular, setPopular] = useState<RawgGame[]>([]);
  const [topRated, setTopRated] = useState<RawgGame[]>([]);
  const [upcoming, setUpcoming] = useState<RawgGame[]>([]);
  const [genreGames, setGenreGames] = useState<Record<string, RawgGame[]>>({});
  const [loadingPopular, setLoadingPopular] = useState(true);
  const [loadingRated, setLoadingRated] = useState(true);
  const [loadingUpcoming, setLoadingUpcoming] = useState(true);

  useEffect(() => {
    document.title = 'GameVerse — Enciclopedia de Videojuegos';

    // Popular
    api.getPopularGames().then((d) => {
      setPopular(d.results);
      setLoadingPopular(false);
    }).catch(() => setLoadingPopular(false));

    // Top Rated
    api.getTopRatedGames().then((d) => {
      setTopRated(d.results);
      setLoadingRated(false);
    }).catch(() => setLoadingRated(false));

    // Upcoming
    api.getUpcomingGames().then((d) => {
      setUpcoming(d.results);
      setLoadingUpcoming(false);
    }).catch(() => setLoadingUpcoming(false));

    // Load first 4 genre sections
    const priorityGenres = FEATURED_GENRES.slice(0, 4);
    priorityGenres.forEach((genre) => {
      api.getGamesByGenre(genre.slug).then((d) => {
        setGenreGames((prev) => ({ ...prev, [genre.slug]: d.results }));
      }).catch(() => {});
    });
  }, []);

  // Load remaining genres progressively
  useEffect(() => {
    const timer = setTimeout(() => {
      FEATURED_GENRES.slice(4).forEach((genre) => {
        api.getGamesByGenre(genre.slug).then((d) => {
          setGenreGames((prev) => ({ ...prev, [genre.slug]: d.results }));
        }).catch(() => {});
      });
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <main>
      {/* Hero */}
      <HeroSection />

      <div className="container mx-auto px-4 md:px-8">
        {/* Trending tabs section */}
        <section className="py-12">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2 rounded-xl bg-gradient-to-br from-primary-500 to-purple-600">
              <TrendingUp className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-white">Tendencias</h2>
              <p className="text-gray-400 text-sm">Los juegos del momento</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <TrendCard
              icon={<TrendingUp className="w-5 h-5" />}
              label="Más Populares"
              color="from-primary-600/20 to-primary-600/5"
              borderColor="border-primary-500/30"
              iconColor="text-primary-400"
              link="/explore?ordering=-added"
            />
            <TrendCard
              icon={<Star className="w-5 h-5" />}
              label="Mejor Valorados"
              color="from-yellow-600/20 to-yellow-600/5"
              borderColor="border-yellow-500/30"
              iconColor="text-yellow-400"
              link="/explore?ordering=-metacritic"
            />
            <TrendCard
              icon={<Clock className="w-5 h-5" />}
              label="Próximos Lanzamientos"
              color="from-purple-600/20 to-purple-600/5"
              borderColor="border-purple-500/30"
              iconColor="text-purple-400"
              link="/explore?ordering=-released&upcoming=true"
            />
          </div>
        </section>

        {/* Popular games row */}
        <GameRow
          title="🔥 Más Populares"
          subtitle="Los juegos más jugados de todos los tiempos"
          games={popular}
          loading={loadingPopular}
          viewAllLink="/explore?ordering=-added"
        />

        {/* Top Rated */}
        <GameRow
          title="⭐ Mejor Valorados"
          subtitle="Los juegos con mayor puntuación en Metacritic"
          games={topRated}
          loading={loadingRated}
          viewAllLink="/rankings"
          cardSize="lg"
        />

        {/* Upcoming */}
        <GameRow
          title="🚀 Próximos Lanzamientos"
          subtitle="Los estrenos más esperados"
          games={upcoming}
          loading={loadingUpcoming}
          viewAllLink="/explore?upcoming=true"
        />

        {/* Genre sections */}
        <section className="py-8">
          <div className="flex items-center gap-3 mb-8">
            <div className="p-2 rounded-xl bg-gradient-to-br from-purple-600 to-pink-600">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-white">Por Género</h2>
              <p className="text-gray-400 text-sm">Explora por categoría</p>
            </div>
          </div>

          {/* Genre pills grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 mb-10">
            {FEATURED_GENRES.map((genre, i) => (
              <motion.div
                key={genre.slug}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link
                  to={`/explore?genres=${genre.slug}`}
                  className={`block relative overflow-hidden rounded-2xl p-4 border border-white/10 bg-gradient-to-br ${getGenreGradient(genre.slug)} hover:border-primary-500/40 transition-all duration-300 group text-center`}
                >
                  <span className="text-3xl block mb-2">{genre.emoji}</span>
                  <span className="text-sm font-semibold text-white group-hover:text-primary-300 transition-colors">
                    {genre.name}
                  </span>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Genre game rows */}
        {FEATURED_GENRES.map((genre) => (
          genreGames[genre.slug]?.length > 0 && (
            <GameRow
              key={genre.slug}
              title={`${genre.emoji} ${genre.name}`}
              subtitle={`Los mejores juegos de ${genre.name}`}
              games={genreGames[genre.slug]}
              loading={!genreGames[genre.slug]}
              viewAllLink={`/explore?genres=${genre.slug}`}
            />
          )
        ))}
      </div>
    </main>
  );
}

function TrendCard({ icon, label, color, borderColor, iconColor, link }: {
  icon: React.ReactNode;
  label: string;
  color: string;
  borderColor: string;
  iconColor: string;
  link: string;
}) {
  return (
    <Link to={link}>
      <motion.div
        whileHover={{ scale: 1.02, y: -2 }}
        className={`flex items-center gap-3 p-4 rounded-2xl bg-gradient-to-r ${color} border ${borderColor} cursor-pointer transition-all duration-300 group`}
      >
        <div className={`p-2 rounded-xl bg-black/30 ${iconColor}`}>
          {icon}
        </div>
        <span className="font-semibold text-white text-sm">{label}</span>
        <ChevronRight className="w-4 h-4 text-gray-500 ml-auto group-hover:text-white transition-colors" />
      </motion.div>
    </Link>
  );
}
