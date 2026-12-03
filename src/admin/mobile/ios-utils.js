import { useEffect, useState } from 'react';

export const iosIcon = (active) => ({ strokeWidth: active ? 2.3 : 1.8 });

export function useScrolled(threshold = 36) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [threshold]);
  return scrolled;
}

export const iosFieldClass =
  'block w-full bg-transparent px-4 py-3 text-[17px] text-ios-label outline-none placeholder:text-ios-secondary/70';
