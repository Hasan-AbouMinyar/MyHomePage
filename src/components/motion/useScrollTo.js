import { useCallback } from 'react';

const NAV_OFFSET = 64;

/** Scroll to a section by id (or 'top'), leaving room for the fixed navbar. */
export function useScrollTo() {
  return useCallback((id) => {
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior = smooth ? 'smooth' : 'auto';
    if (id === 'top') {
      window.scrollTo({ top: 0, behavior });
      return;
    }
    const el = document.getElementById(id);
    if (!el) return;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - NAV_OFFSET, behavior });
  }, []);
}
