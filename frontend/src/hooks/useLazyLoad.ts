import { useState, useEffect, useRef } from 'react';

export function useLazyLoad(callback: () => void, options?: IntersectionObserverInit) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
        callback();
        observer.disconnect();
      }
    }, { threshold: 0.1, ...options });

    observer.observe(element);
    return () => observer.disconnect();
  }, [callback, options]);

  return { ref, isVisible };
}

export function useRouteLazyLoad(routes: string[]) {
  const [loadedRoutes, setLoadedRoutes] = useState<Set<string>>(new Set());

  const preloadRoute = (routePath: string) => {
    if (loadedRoutes.has(routePath)) return;
    setLoadedRoutes(prev => new Set([...prev, routePath]));
  };

  return { loadedRoutes, preloadRoute };
}