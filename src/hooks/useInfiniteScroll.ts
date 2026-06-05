import { useEffect, useRef, useCallback } from 'react';

export function useInfiniteScroll(
  callback: () => void,
  options: { threshold?: number; rootMargin?: string } = {}
) {
  const { threshold = 0.1, rootMargin = '200px' } = options;
  const observerTarget = useRef<HTMLDivElement | null>(null);

  const observe = useCallback(() => {
    const target = observerTarget.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          callback();
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [callback, threshold, rootMargin]);

  useEffect(() => {
    return observe();
  }, [observe]);

  return observerTarget;
}
