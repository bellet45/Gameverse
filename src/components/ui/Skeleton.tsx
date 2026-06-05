import { cn } from './cn';

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn(
        'skeleton bg-white/5',
        className
      )}
    />
  );
}

export function GameCardSkeleton() {
  return (
    <div className="game-card w-full">
      <Skeleton className="w-full aspect-[3/4] rounded-2xl" />
      <div className="p-3 space-y-2">
        <Skeleton className="h-4 w-3/4 rounded" />
        <Skeleton className="h-3 w-1/2 rounded" />
      </div>
    </div>
  );
}

export function HeroSkeleton() {
  return (
    <div className="relative w-full h-[85vh] bg-dark-400 overflow-hidden">
      <Skeleton className="absolute inset-0 rounded-none" />
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="space-y-8">
      <Skeleton className="w-full h-[50vh] rounded-none" />
      <div className="container mx-auto px-4 space-y-4">
        <Skeleton className="h-10 w-2/3 rounded-xl" />
        <Skeleton className="h-4 w-full rounded" />
        <Skeleton className="h-4 w-5/6 rounded" />
        <Skeleton className="h-4 w-4/6 rounded" />
      </div>
    </div>
  );
}
