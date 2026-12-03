import { useEffect, useRef, useState } from 'react';
import { IosActivityIndicator } from './ios-ui';

const THRESHOLD = 72;
const MAX_PULL = 130;
const HOLD = 58;

// Rubber-band easing: follows the finger at first, then resists.
const rubberBand = (distance) => MAX_PULL * (1 - Math.exp(-distance / (MAX_PULL * 1.4)));

/**
 * iOS-style pull to refresh for window-scrolled pages. The page content is
 * pulled down, the activity indicator reveals spoke by spoke, and releasing
 * past the threshold keeps it spinning until `onRefresh` resolves.
 */
export function PullToRefresh({ onRefresh, disabled, children }) {
  const [pull, setPull] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const state = useRef({ startY: null, startX: 0, active: false, pull: 0, refreshing: false, armed: false });
  const onRefreshRef = useRef(onRefresh);
  onRefreshRef.current = onRefresh;

  useEffect(() => {
    if (disabled) return undefined;
    const s = state.current;

    const setPullValue = (value) => {
      s.pull = value;
      setPull(value);
    };

    const onStart = (event) => {
      if (s.refreshing || event.touches.length !== 1 || window.scrollY > 0) {
        s.startY = null;
        return;
      }
      // Ignore gestures that begin inside modals, inputs or horizontal scrollers.
      if (event.target.closest?.('[role="dialog"], input, textarea, select, [data-no-ptr]')) {
        s.startY = null;
        return;
      }
      s.startY = event.touches[0].clientY;
      s.startX = event.touches[0].clientX;
      s.active = false;
      s.armed = false;
    };

    const onMove = (event) => {
      if (s.startY == null) return;
      const dy = event.touches[0].clientY - s.startY;
      const dx = Math.abs(event.touches[0].clientX - s.startX);

      if (!s.active) {
        if (dy < 6 || dx > dy || window.scrollY > 0) {
          if (dy < 0 || dx > dy) s.startY = null;
          return;
        }
        s.active = true;
        setDragging(true);
      }

      event.preventDefault();
      const next = rubberBand(Math.max(0, dy));
      setPullValue(next);

      const armed = next >= THRESHOLD;
      if (armed !== s.armed) {
        s.armed = armed;
        if (armed) navigator.vibrate?.(8);
      }
    };

    const onEnd = async () => {
      if (!s.active) {
        s.startY = null;
        return;
      }
      s.active = false;
      s.startY = null;
      setDragging(false);

      if (s.pull < THRESHOLD) {
        setPullValue(0);
        return;
      }

      s.refreshing = true;
      setRefreshing(true);
      setPullValue(HOLD);
      try {
        await onRefreshRef.current?.();
      } finally {
        s.refreshing = false;
        setRefreshing(false);
        setPullValue(0);
      }
    };

    window.addEventListener('touchstart', onStart, { passive: true });
    window.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onEnd);
    window.addEventListener('touchcancel', onEnd);
    return () => {
      window.removeEventListener('touchstart', onStart);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onEnd);
      window.removeEventListener('touchcancel', onEnd);
    };
  }, [disabled]);

  const progress = Math.min(1, pull / THRESHOLD);
  const transition = dragging ? 'none' : 'transform 420ms cubic-bezier(0.25, 1, 0.4, 1)';

  return (
    <>
      <div
        aria-hidden={!refreshing}
        role={refreshing ? 'status' : undefined}
        aria-label={refreshing ? 'جارٍ التحديث' : undefined}
        className="pointer-events-none fixed inset-x-0 z-20 flex justify-center"
        style={{
          // Centred in the gap that opens above the pulled page.
          top: 'env(safe-area-inset-top)',
          opacity: pull > 4 ? 1 : 0,
          transform: `translateY(${Math.max(0, (pull - 28) / 2)}px) scale(${0.6 + progress * 0.4})`,
          transition: dragging ? 'opacity 120ms' : `${transition}, opacity 200ms`,
        }}
      >
        <IosActivityIndicator progress={progress} spinning={refreshing} size={28} />
      </div>
      <div
        style={{
          transform: pull ? `translate3d(0, ${pull}px, 0)` : 'none',
          transition,
        }}
      >
        {children}
      </div>
    </>
  );
}
