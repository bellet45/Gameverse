import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import type { RawgGame } from '../../api/types';
import { GameCard } from '../game/GameCard';
import { GameCardSkeleton } from '../ui/Skeleton';

interface GameRowProps {
  title: string;
  subtitle?: string;
  games: RawgGame[];
  loading?: boolean;
  viewAllLink?: string;
  cardSize?: 'sm' | 'md' | 'lg';
}

export function GameRow({ title, subtitle, games, loading, viewAllLink, cardSize = 'md' }: GameRowProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const updateScrollState = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 10);
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 10);
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.addEventListener('scroll', updateScrollState, { passive: true });
    updateScrollState();
    return () => el.removeEventListener('scroll', updateScrollState);
  }, [games]);

  const scroll = (dir: 'left' | 'right') => {
    const el = scrollRef.current;
    if (!el) return;
    const amount = el.clientWidth * 0.75;
    el.scrollBy({ left: dir === 'right' ? amount : -amount, behavior: 'smooth' });
  };

  return (
    <section className="py-8">
      {/* Header */}
      <div className="flex items-end justify-between mb-6 px-4 md:px-0">
        <div>
          <h2 className="section-title">{title}</h2>
          {subtitle && <p className="section-subtitle">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-2">
          {/* Scroll buttons */}
          <button
            onClick={() => scroll('left')}
            disabled={!canScrollLeft}
            className={`p-2 rounded-xl transition-all duration-200 ${
              canScrollLeft
                ? 'text-white bg-white/10 hover:bg-white/20'
                : 'text-gray-700 bg-white/5 cursor-not-allowed'
            }`}
            aria-label="Desplazar izquierda"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => scroll('right')}
            disabled={!canScrollRight}
            className={`p-2 rounded-xl transition-all duration-200 ${
              canScrollRight
                ? 'text-white bg-white/10 hover:bg-white/20'
                : 'text-gray-700 bg-white/5 cursor-not-allowed'
            }`}
            aria-label="Desplazar derecha"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          {viewAllLink && (
            <Link
              to={viewAllLink}
              className="flex items-center gap-1 text-sm text-primary-400 hover:text-primary-300 transition-colors font-medium ml-2"
            >
              Ver todos <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      </div>

      {/* Scroll container */}
      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto pb-4 px-4 md:px-0 no-scrollbar"
        style={{ scrollSnapType: 'x mandatory' }}
      >
        {loading
          ? Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="flex-shrink-0" style={{ scrollSnapAlign: 'start' }}>
                <GameCardSkeleton />
              </div>
            ))
          : games.map((game, i) => (
              <div key={game.id} style={{ scrollSnapAlign: 'start' }}>
                <GameCard game={game} index={i} size={cardSize} />
              </div>
            ))
        }
      </div>
    </section>
  );
}
