import { memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Star, Monitor, Heart, Bookmark, Gamepad2 } from 'lucide-react';
import type { RawgGame } from '../../api/types';
import { formatYear, getPlatformShortName } from '../../utils/formatters';
import { useFavorites } from '../../store/favoritesStore';
import { cn } from '../ui/cn';

interface GameCardProps {
  game: RawgGame;
  index?: number;
  size?: 'sm' | 'md' | 'lg';
  showActions?: boolean;
}

export const GameCard = memo(({ game, index = 0, size = 'md', showActions = true }: GameCardProps) => {
  const navigate = useNavigate();
  const { isInList, addToList, removeFromList } = useFavorites();
  const isFav = isInList(game.id, 'favorites');
  const isWishlist = isInList(game.id, 'wishlist');

  const platforms = game.parent_platforms?.slice(0, 3) || [];

  const handleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isFav) removeFromList(game.id, 'favorites');
    else addToList(game, 'favorites');
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isWishlist) removeFromList(game.id, 'wishlist');
    else addToList(game, 'wishlist');
  };

  const cardSizes = {
    sm: 'w-40 xs:w-44',
    md: 'w-52 xs:w-56',
    lg: 'w-64 xs:w-72',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.05, 0.5) }}
      className={cn('game-card group flex-shrink-0 cursor-pointer', cardSizes[size])}
      onClick={() => navigate(`/game/${game.slug}`)}
    >
      <div className="block">
        {/* Cover Image */}
        <div className="relative overflow-hidden aspect-[3/4]">
          {game.background_image ? (
            <img
              src={game.background_image}
              alt={game.name}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            />
          ) : (
            <div className="w-full h-full bg-surface-200 flex items-center justify-center">
              <Gamepad2 className="w-12 h-12 text-gray-600" />
            </div>
          )}

          {/* Gradient overlay */}
          <div className="absolute inset-0 bg-gradient-card opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          {/* Rating badge */}
          {game.rating > 0 && (
            <div className="absolute top-2 left-2 flex items-center gap-1 bg-black/70 backdrop-blur-sm rounded-lg px-2 py-1">
              <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
              <span className="text-xs font-bold text-white">{game.rating.toFixed(1)}</span>
            </div>
          )}

          {/* Metacritic */}
          {game.metacritic && (
            <div className={cn(
              'absolute top-2 right-2 text-xs font-bold px-2 py-1 rounded border-2',
              game.metacritic >= 75 ? 'border-green-500 text-green-400 bg-black/70' :
              game.metacritic >= 50 ? 'border-yellow-500 text-yellow-400 bg-black/70' :
              'border-red-500 text-red-400 bg-black/70'
            )}>
              {game.metacritic}
            </div>
          )}

          {/* Action buttons - shown on hover */}
          {showActions && (
            <div className="absolute bottom-2 right-2 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <button
                onClick={handleFavorite}
                className={cn(
                  'p-1.5 rounded-lg backdrop-blur-sm transition-all duration-200',
                  isFav ? 'bg-red-500/90 text-white' : 'bg-black/70 text-gray-300 hover:text-red-400'
                )}
                title={isFav ? 'Quitar de favoritos' : 'Agregar a favoritos'}
              >
                <Heart className={cn('w-3.5 h-3.5', isFav && 'fill-white')} />
              </button>
              <button
                onClick={handleWishlist}
                className={cn(
                  'p-1.5 rounded-lg backdrop-blur-sm transition-all duration-200',
                  isWishlist ? 'bg-primary-500/90 text-white' : 'bg-black/70 text-gray-300 hover:text-primary-400'
                )}
                title={isWishlist ? 'Quitar de wishlist' : 'Agregar a wishlist'}
              >
                <Bookmark className={cn('w-3.5 h-3.5', isWishlist && 'fill-white')} />
              </button>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="p-3 space-y-1.5">
          <h3 className="font-semibold text-white text-sm leading-tight line-clamp-2 group-hover:text-primary-400 transition-colors">
            {game.name}
          </h3>

          <div className="flex items-center justify-between text-xs text-gray-400">
            <div className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              <span>{formatYear(game.released)}</span>
            </div>
            {platforms.length > 0 && (
              <div className="flex gap-1">
                {platforms.map((p) => (
                  <span key={p.platform.id} className="text-xs text-gray-500">
                    {getPlatformShortName(p.platform.name)}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Genres */}
          {game.genres?.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {game.genres.slice(0, 2).map((g) => (
                <span key={g.id} className="badge-primary text-xs px-1.5 py-0.5">
                  {g.name}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
});

GameCard.displayName = 'GameCard';

// Bigger card variant for grids
export const GameGridCard = memo(({ game, index = 0 }: { game: RawgGame; index?: number }) => {
  const navigate = useNavigate();
  const { isInList, addToList, removeFromList } = useFavorites();
  const isFav = isInList(game.id, 'favorites');

  const handleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isFav) removeFromList(game.id, 'favorites');
    else addToList(game, 'favorites');
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.4) }}
      className="game-card group cursor-pointer"
      onClick={() => navigate(`/game/${game.slug}`)}
    >
      <div className="block">
        {/* Image */}
        <div className="relative overflow-hidden aspect-video">
          {game.background_image ? (
            <img
              src={game.background_image}
              alt={game.name}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full bg-surface-200 flex items-center justify-center">
              <Gamepad2 className="w-16 h-16 text-gray-600" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-card opacity-60" />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex items-center gap-2">
            {game.rating > 0 && (
              <div className="flex items-center gap-1 bg-black/70 backdrop-blur-sm rounded-lg px-2.5 py-1.5">
                <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                <span className="text-sm font-bold text-white">{game.rating.toFixed(1)}</span>
              </div>
            )}
            {game.metacritic && (
              <div className={cn(
                'text-xs font-bold px-2 py-1 rounded border-2',
                game.metacritic >= 75 ? 'border-green-500 text-green-400 bg-black/70' :
                game.metacritic >= 50 ? 'border-yellow-500 text-yellow-400 bg-black/70' :
                'border-red-500 text-red-400 bg-black/70'
              )}>
                MC {game.metacritic}
              </div>
            )}
          </div>

          <button
            onClick={handleFavorite}
            className={cn(
              'absolute top-3 right-3 p-2 rounded-xl backdrop-blur-sm transition-all duration-200',
              isFav ? 'bg-red-500/90 text-white' : 'bg-black/60 text-gray-400 hover:text-red-400 opacity-0 group-hover:opacity-100'
            )}
          >
            <Heart className={cn('w-4 h-4', isFav && 'fill-white')} />
          </button>
        </div>

        {/* Info */}
        <div className="p-4">
          <h3 className="font-bold text-white text-base leading-tight mb-2 group-hover:text-primary-400 transition-colors line-clamp-1">
            {game.name}
          </h3>

          <div className="flex items-center gap-3 text-sm text-gray-400 mb-3">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {formatYear(game.released)}
            </span>
            {game.playtime > 0 && (
              <span className="flex items-center gap-1">
                <Monitor className="w-3.5 h-3.5" />
                ~{game.playtime}h
              </span>
            )}
          </div>

          {/* Platforms */}
          {game.parent_platforms?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-2">
              {game.parent_platforms.slice(0, 4).map((p) => (
                <span key={p.platform.id} className="badge-primary">
                  {p.platform.name}
                </span>
              ))}
            </div>
          )}

          {/* Genres */}
          {game.genres?.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {game.genres.slice(0, 3).map((g) => (
                <span key={g.id} className="text-xs text-gray-500">
                  {g.name}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
});

GameGridCard.displayName = 'GameGridCard';
