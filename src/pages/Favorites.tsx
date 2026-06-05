import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Bookmark, Play, Check, Trash2, Star, Calendar } from 'lucide-react';

import { useFavorites } from '../store/favoritesStore';
import type { FavoriteGame, FavoriteList } from '../api/types';
import { formatYear } from '../utils/formatters';

const LISTS = [
  { id: 'favorites' as FavoriteList, label: 'Favoritos', icon: <Heart className="w-4 h-4" />, color: 'text-red-400', activeColor: 'bg-red-500/10 border-red-500/30' },
  { id: 'wishlist' as FavoriteList, label: 'Wishlist', icon: <Bookmark className="w-4 h-4" />, color: 'text-primary-400', activeColor: 'bg-primary-500/10 border-primary-500/30' },
  { id: 'playing' as FavoriteList, label: 'Jugando', icon: <Play className="w-4 h-4" />, color: 'text-green-400', activeColor: 'bg-green-500/10 border-green-500/30' },
  { id: 'completed' as FavoriteList, label: 'Completados', icon: <Check className="w-4 h-4" />, color: 'text-purple-400', activeColor: 'bg-purple-500/10 border-purple-500/30' },
];

export default function Favorites() {
  const { favorites, removeFromList, clearAll } = useFavorites();
  const [activeList, setActiveList] = useState<FavoriteList>('favorites');

  const listGames = favorites.filter((f) => f.lists.includes(activeList));
  const counts = LISTS.map((l) => ({
    ...l,
    count: favorites.filter((f) => f.lists.includes(l.id)).length,
  }));

  return (
    <main className="min-h-screen pt-24 pb-16">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <h1 className="text-3xl md:text-4xl font-black text-white mb-2">Mi Colección</h1>
          <p className="text-gray-400">
            {favorites.length} juego{favorites.length !== 1 ? 's' : ''} guardado{favorites.length !== 1 ? 's' : ''}
          </p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {counts.map((list) => (
            <button
              key={list.id}
              onClick={() => setActiveList(list.id)}
              className={`flex items-center gap-3 p-4 rounded-2xl border transition-all duration-200 text-left ${
                activeList === list.id
                  ? list.activeColor
                  : 'border-white/10 bg-surface-100 hover:border-white/20'
              }`}
              id={`list-tab-${list.id}`}
            >
              <span className={list.color}>{list.icon}</span>
              <div>
                <div className="text-xl font-black text-white">{list.count}</div>
                <div className="text-xs text-gray-400">{list.label}</div>
              </div>
            </button>
          ))}
        </div>

        {/* Actions */}
        {favorites.length > 0 && (
          <div className="flex justify-end mb-6">
            <button
              onClick={() => { if (confirm('¿Eliminar todos los juegos guardados?')) clearAll(); }}
              className="flex items-center gap-2 text-sm text-gray-500 hover:text-red-400 transition-colors"
              id="clear-all-btn"
            >
              <Trash2 className="w-4 h-4" /> Limpiar todo
            </button>
          </div>
        )}

        {/* Games grid */}
        {listGames.length > 0 ? (
          <AnimatePresence mode="popLayout">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {listGames.map((game, i) => (
                <FavoriteCard
                  key={game.id}
                  game={game}
                  onRemove={() => removeFromList(game.id, activeList)}
                  index={i}
                />
              ))}
            </div>
          </AnimatePresence>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-24"
          >
            <div className="text-6xl mb-4">
              {LISTS.find((l) => l.id === activeList)?.icon}
            </div>
            <h2 className="text-xl font-bold text-white mb-2">
              Tu lista de {LISTS.find((l) => l.id === activeList)?.label} está vacía
            </h2>
            <p className="text-gray-500 mb-6">
              Explora juegos y agrégalos a tu lista
            </p>
            <Link to="/explore" className="btn-primary">
              Explorar Juegos
            </Link>
          </motion.div>
        )}
      </div>
    </main>
  );
}

function FavoriteCard({ game, onRemove, index }: {
  game: FavoriteGame;
  onRemove: () => void;
  index: number;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ delay: index * 0.04 }}
      className="game-card group relative"
    >
      <Link to={`/game/${game.slug}`}>
        <div className="relative aspect-video overflow-hidden">
          {game.background_image ? (
            <img src={game.background_image} alt={game.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          ) : (
            <div className="w-full h-full bg-surface-200" />
          )}
          <div className="absolute inset-0 bg-gradient-card opacity-60" />
        </div>
        <div className="p-4">
          <h3 className="font-bold text-white mb-2 line-clamp-1 group-hover:text-primary-400 transition-colors">{game.name}</h3>
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
            <span>{game.rating.toFixed(1)}</span>
            <Calendar className="w-3 h-3" />
            <span>{formatYear(game.released)}</span>
          </div>
          {game.genres?.length > 0 && (
            <div className="flex gap-1 mt-2 flex-wrap">
              {game.genres.slice(0, 2).map((g) => (
                <span key={g.id} className="badge-primary text-xs">{g.name}</span>
              ))}
            </div>
          )}
        </div>
      </Link>

      {/* Remove button */}
      <button
        onClick={(e) => { e.preventDefault(); onRemove(); }}
        className="absolute top-3 right-3 bg-red-500/80 hover:bg-red-500 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-all duration-200"
        aria-label="Eliminar de la lista"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </motion.div>
  );
}
