import { Star, StarHalf } from 'lucide-react';
import { formatRating, getRatingColor } from '../../utils/formatters';

interface RatingStarsProps {
  rating: number;
  ratingTop?: number;
  showNumber?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function RatingStars({ rating, ratingTop = 5, showNumber = true, size = 'md' }: RatingStarsProps) {
  const normalized = (rating / ratingTop) * 5;
  const fullStars = Math.floor(normalized);
  const hasHalf = normalized - fullStars >= 0.5;

  const sizeClass = {
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  }[size];

  const textClass = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base',
  }[size];

  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center">
        {Array.from({ length: 5 }).map((_, i) => {
          if (i < fullStars) {
            return <Star key={i} className={`${sizeClass} text-yellow-400 fill-yellow-400`} />;
          }
          if (i === fullStars && hasHalf) {
            return <StarHalf key={i} className={`${sizeClass} text-yellow-400 fill-yellow-400`} />;
          }
          return <Star key={i} className={`${sizeClass} text-gray-600`} />;
        })}
      </div>
      {showNumber && (
        <span className={`${textClass} font-semibold ${getRatingColor(rating)}`}>
          {formatRating(rating)}
        </span>
      )}
    </div>
  );
}

interface MetascoreProps {
  score: number | null;
  size?: 'sm' | 'md' | 'lg';
}

export function Metascore({ score, size = 'md' }: MetascoreProps) {
  if (!score) return null;

  const color = score >= 75 ? 'border-green-500 text-green-400' :
                score >= 50 ? 'border-yellow-500 text-yellow-400' :
                'border-red-500 text-red-400';

  const sizeClass = {
    sm: 'text-xs px-1.5 py-0.5',
    md: 'text-sm px-2 py-1',
    lg: 'text-base px-3 py-1.5',
  }[size];

  return (
    <div className={`inline-flex items-center border-2 rounded font-bold ${color} ${sizeClass}`}>
      {score}
    </div>
  );
}
