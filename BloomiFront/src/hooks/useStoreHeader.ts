import { useLayoutEffect, useRef, useState } from 'react';

/** The marker exists only while the home carousel has renderable slides. */
export function useStoreHeader() {
  const storeRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const [heroMarker, setHeroMarker] = useState<HTMLSpanElement | null>(null);
  const [transparent, setTransparent] = useState(false);

  useLayoutEffect(() => {
    const header = headerRef.current, store = storeRef.current;
    if (!header || !store) return;
    const measure = () => store.style.setProperty('--store-header-height', `${header.getBoundingClientRect().height}px`);
    measure();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }
    const observer = new ResizeObserver(measure);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    setTransparent(false);
    if (!heroMarker || typeof IntersectionObserver === 'undefined') return;
    const sync = () => {
      const rect = heroMarker.getBoundingClientRect();
      setTransparent(rect.top >= 0 && rect.top <= 1 && rect.bottom > 0);
    };
    // Synchronize restored scroll/anchors before paint, then observe crossings only.
    sync();
    const observer = new IntersectionObserver(entries => {
      const entry = entries[entries.length - 1];
      if (entry) setTransparent(entry.isIntersecting && entry.intersectionRatio >= 1 && entry.boundingClientRect.top >= 0);
    }, { threshold: 1 });
    observer.observe(heroMarker);
    window.addEventListener('pageshow', sync);
    return () => {
      observer.disconnect();
      window.removeEventListener('pageshow', sync);
    };
  }, [heroMarker]);

  return { storeRef, headerRef, heroMarkerRef: setHeroMarker, hasHero: !!heroMarker, transparent: !!heroMarker && transparent };
}
