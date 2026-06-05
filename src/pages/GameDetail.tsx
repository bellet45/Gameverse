import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Star, Calendar, Clock, Globe, Monitor, Trophy, Heart, Bookmark,
  Play, Check, ExternalLink, X, Gamepad2, Users, ArrowLeft
} from 'lucide-react';

import { useGameDetail } from '../hooks/useGameDetail';
import { useFavorites } from '../store/favoritesStore';
import { GameRow } from '../components/game/GameRow';
import { Metascore } from '../components/ui/RatingStars';
import { DetailSkeleton } from '../components/ui/Skeleton';
import { formatDate, getEsrbColor, stripHtml, formatNumber } from '../utils/formatters';

import { BarChart, Bar, XAxis, YAxis, Tooltip, Cell, ResponsiveContainer } from 'recharts';

import type { FavoriteList } from '../api/types';

export default function GameDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { game, screenshots, trailers, similar, series, loading, error } = useGameDetail(slug!);
  const { addToList, removeFromList, isInList } = useFavorites();

  const [lightboxImg, setLightboxImg] = useState<string | null>(null);
  const [showFullDesc, setShowFullDesc] = useState(false);


  if (loading) return <DetailSkeleton />;
  if (error || !game) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <Gamepad2 className="w-16 h-16 text-gray-600 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-white mb-2">Juego no encontrado</h2>
        <Link to="/explore" className="text-primary-400 hover:underline">← Volver al explorador</Link>
      </div>
    </div>
  );

  const description = stripHtml(game.description_raw || game.description || '');

  const handleList = (list: FavoriteList) => {
    if (isInList(game.id, list)) removeFromList(game.id, list);
    else addToList(game as any, list);
  };


  // Rating distribution data
  const ratingData = game.ratings?.map((r) => ({
    name: r.title,
    value: r.percent,
    count: r.count,
  })) || [];

  const ratingColors: Record<string, string> = {
    exceptional: '#22c55e',
    recommended: '#4F8EF7',
    meh: '#f97316',
    skip: '#ef4444',
  };

  return (
    <main className="min-h-screen">
      {/* Lightbox */}
      <AnimatePresence>
        {lightboxImg && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4"
            onClick={() => setLightboxImg(null)}
          >
            <button className="absolute top-4 right-4 text-white/60 hover:text-white">
              <X className="w-8 h-8" />
            </button>
            <img
              src={lightboxImg}
              alt="Screenshot"
              className="max-w-full max-h-full rounded-xl object-contain"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Banner */}
      <div className="relative w-full h-[60vh] min-h-[400px] overflow-hidden">
        <img
          src={game.background_image_additional || game.background_image}
          alt={game.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-dark-500 via-dark-500/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-dark-500/80 to-transparent" />

        {/* Back button */}
        <Link
          to="/explore"
          className="absolute top-24 left-4 md:left-8 flex items-center gap-2 text-gray-300 hover:text-white transition-colors bg-black/40 backdrop-blur-sm px-4 py-2 rounded-xl"
        >
          <ArrowLeft className="w-4 h-4" /> Volver
        </Link>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 md:px-8 -mt-32 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Cover + Actions */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              {/* Cover */}
              <div className="aspect-[3/4] rounded-2xl overflow-hidden shadow-2xl mb-6 max-w-xs mx-auto lg:mx-0">
                {game.background_image ? (
                  <img
                    src={game.background_image}
                    alt={game.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-surface-200 flex items-center justify-center">
                    <Gamepad2 className="w-16 h-16 text-gray-600" />
                  </div>
                )}
              </div>

              {/* Action buttons */}
              <div className="space-y-3">
                <ListButton
                  icon={<Heart className="w-4 h-4" />}
                  label="Favorito"
                  active={isInList(game.id, 'favorites')}
                  activeLabel="En Favoritos"
                  onClick={() => handleList('favorites')}
                  activeClass="bg-red-500/20 border-red-500/40 text-red-400"
                  id="btn-favorites"
                />
                <ListButton
                  icon={<Bookmark className="w-4 h-4" />}
                  label="Wishlist"
                  active={isInList(game.id, 'wishlist')}
                  activeLabel="En Wishlist"
                  onClick={() => handleList('wishlist')}
                  activeClass="bg-primary-500/20 border-primary-500/40 text-primary-400"
                  id="btn-wishlist"
                />
                <ListButton
                  icon={<Play className="w-4 h-4" />}
                  label="Jugando"
                  active={isInList(game.id, 'playing')}
                  activeLabel="Jugando Ahora"
                  onClick={() => handleList('playing')}
                  activeClass="bg-green-500/20 border-green-500/40 text-green-400"
                  id="btn-playing"
                />
                <ListButton
                  icon={<Check className="w-4 h-4" />}
                  label="Completado"
                  active={isInList(game.id, 'completed')}
                  activeLabel="Completado ✓"
                  onClick={() => handleList('completed')}
                  activeClass="bg-purple-500/20 border-purple-500/40 text-purple-400"
                  id="btn-completed"
                />
              </div>

              {/* Website */}
              {game.website && (
                <a
                  href={game.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 mt-4 text-sm text-gray-400 hover:text-primary-400 transition-colors"
                >
                  <Globe className="w-4 h-4" /> Sitio oficial
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </motion.div>
          </div>

          {/* Right: Details */}
          <div className="lg:col-span-2 pt-8 md:pt-0">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              {/* Genres */}
              <div className="flex flex-wrap gap-2 mb-3">
                {game.genres?.map((g) => (
                  <Link key={g.id} to={`/explore?genres=${g.slug}`} className="badge-primary text-xs hover:bg-primary-500/30 transition-colors">
                    {g.name}
                  </Link>
                ))}
              </div>

              {/* Title */}
              <h1 className="text-3xl md:text-5xl font-black text-white mb-4 leading-tight">
                {game.name}
              </h1>

              {/* Ratings row */}
              <div className="flex flex-wrap items-center gap-4 mb-6">
                {game.rating > 0 && (
                  <div className="flex items-center gap-2 bg-surface-200 rounded-xl px-4 py-2">
                    <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                    <span className="text-xl font-black text-white">{game.rating.toFixed(1)}</span>
                    <span className="text-gray-500 text-sm">/ 5</span>
                  </div>
                )}
                <Metascore score={game.metacritic} size="lg" />
                {game.esrb_rating && (
                  <span className={`px-3 py-1 rounded-lg text-sm font-bold text-white ${getEsrbColor(game.esrb_rating.name)}`}>
                    {game.esrb_rating.name}
                  </span>
                )}
                {game.ratings_count > 0 && (
                  <span className="text-sm text-gray-500">
                    <Users className="w-4 h-4 inline mr-1" />
                    {formatNumber(game.ratings_count)} votos
                  </span>
                )}
              </div>

              {/* Info grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                <InfoItem icon={<Calendar className="w-4 h-4" />} label="Lanzamiento" value={formatDate(game.released)} />
                {game.playtime > 0 && (
                  <InfoItem icon={<Clock className="w-4 h-4" />} label="Tiempo promedio" value={`~${game.playtime} horas`} />
                )}
                {game.developers?.length > 0 && (
                  <InfoItem icon={<Monitor className="w-4 h-4" />} label="Desarrollador" value={game.developers[0].name} />
                )}
                {game.publishers?.length > 0 && (
                  <InfoItem icon={<Trophy className="w-4 h-4" />} label="Publisher" value={game.publishers[0].name} />
                )}
                {game.added > 0 && (
                  <InfoItem icon={<Users className="w-4 h-4" />} label="Jugadores" value={formatNumber(game.added)} />
                )}
              </div>

              {/* Platforms */}
              {game.parent_platforms?.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-3">Plataformas</h3>
                  <div className="flex flex-wrap gap-2">
                    {game.parent_platforms.map((p) => (
                      <span key={p.platform.id} className="badge-purple">{p.platform.name}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Description */}
              {description && (
                <div className="mb-6">
                  <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-3">Descripción</h3>
                  <div className={`text-gray-300 leading-relaxed text-sm ${!showFullDesc && 'line-clamp-4'}`}>
                    {description}
                  </div>
                  {description.length > 300 && (
                    <button
                      onClick={() => setShowFullDesc(!showFullDesc)}
                      className="text-primary-400 hover:text-primary-300 text-sm mt-2 transition-colors"
                    >
                      {showFullDesc ? 'Mostrar menos' : 'Leer más'}
                    </button>
                  )}
                </div>
              )}

              {/* Tags */}
              {game.tags?.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-3">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {game.tags.slice(0, 12).map((tag) => (
                      <Link
                        key={tag.id}
                        to={`/explore?tags=${tag.slug}`}
                        className="text-xs text-gray-500 bg-surface-200 hover:bg-surface-300 hover:text-gray-300 px-3 py-1 rounded-full transition-all duration-200 capitalize"
                      >
                        {tag.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </div>

        {/* Rating distribution */}
        {ratingData.length > 0 && (
          <section className="mt-12">
            <h2 className="text-xl font-bold text-white mb-6">📊 Distribución de Valoraciones</h2>
            <div className="glass-dark rounded-2xl p-6 border border-white/10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                <div className="h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={ratingData} layout="vertical">
                      <XAxis type="number" hide />
                      <YAxis dataKey="name" type="category" tick={{ fill: '#9ca3af', fontSize: 12 }} width={80} />
                      <Tooltip
                        contentStyle={{ background: '#1e1e2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                        labelStyle={{ color: '#fff' }}
                        itemStyle={{ color: '#9ca3af' }}
                      />
                      <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                        {ratingData.map((entry, i) => (
                          <Cell key={i} fill={ratingColors[entry.name.toLowerCase()] || '#4F8EF7'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {ratingData.map((r) => (
                    <div key={r.name} className="text-center p-3 rounded-xl bg-surface-200">
                      <div className="text-2xl font-black text-white">{r.value.toFixed(0)}%</div>
                      <div className="text-xs text-gray-400 capitalize">{r.name}</div>
                      <div className="text-xs text-gray-600">{formatNumber(r.count)} votos</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Screenshots */}
        {screenshots.length > 0 && (
          <section className="mt-12">
            <h2 className="text-xl font-bold text-white mb-6">🖼️ Capturas de Pantalla</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {screenshots.map((shot) => (
                <motion.div
                  key={shot.id}
                  whileHover={{ scale: 1.03 }}
                  className="aspect-video rounded-xl overflow-hidden cursor-pointer"
                  onClick={() => setLightboxImg(shot.image)}
                >
                  <img
                    src={shot.image}
                    alt="Screenshot"
                    loading="lazy"
                    className="w-full h-full object-cover hover:brightness-110 transition-all duration-300"
                  />
                </motion.div>
              ))}
            </div>
          </section>
        )}

        {/* Trailers */}
        {trailers.length > 0 && (
          <section className="mt-12">
            <h2 className="text-xl font-bold text-white mb-6">🎬 Tráilers</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {trailers.map((trailer) => (
                <div key={trailer.id} className="relative aspect-video rounded-xl overflow-hidden cursor-pointer group">

                  <img src={trailer.preview} alt={trailer.name} className="w-full h-full object-cover group-hover:brightness-75 transition-all" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="bg-white/20 backdrop-blur-sm rounded-full p-4 group-hover:bg-primary-500/80 transition-all">
                      <Play className="w-8 h-8 text-white fill-white" />
                    </div>
                  </div>
                  <div className="absolute bottom-3 left-3 text-sm font-medium text-white text-shadow">{trailer.name}</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Game Series */}
        {series.length > 0 && (
          <div className="mt-8">
            <GameRow
              title="🎮 Misma Saga"
              subtitle="Juegos de la misma franquicia"
              games={series}
            />
          </div>
        )}

        {/* Similar Games */}
        {similar.length > 0 && (
          <div className="mt-4 mb-16">
            <GameRow
              title="🔮 Juegos Similares"
              subtitle="Te puede interesar"
              games={similar}
            />
          </div>
        )}
      </div>
    </main>
  );
}

function InfoItem({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="glass-dark rounded-xl p-3 border border-white/5">
      <div className="flex items-center gap-1.5 text-gray-500 text-xs mb-1">
        {icon} {label}
      </div>
      <div className="text-white text-sm font-medium">{value}</div>
    </div>
  );
}

function ListButton({ icon, label, active, activeLabel, onClick, activeClass, id }: {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  activeLabel: string;
  onClick: () => void;
  activeClass: string;
  id: string;
}) {
  return (
    <button
      id={id}
      onClick={onClick}
      className={`w-full flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-all duration-200 ${
        active
          ? activeClass
          : 'border-white/10 bg-white/5 text-gray-300 hover:border-white/20 hover:text-white'
      }`}
    >
      {icon}
      {active ? activeLabel : label}
      {active && <Check className="w-3.5 h-3.5 ml-auto" />}
    </button>
  );
}
