import { cn } from '@/lib/utils';

/**
 * Admin account avatar in the style of DiceBear “Thumbs”
 * (https://www.dicebear.com/styles/thumbs, CC0 1.0), drawn inline from the
 * style's shapes so no library or network request is needed. The body sways,
 * the head glances and the eyes blink (see .thumb-* in index.css).
 */
const COLORS = {
  background: '#69d2e7',
  shape: '#1c799f',
  face: '#ffffff',
};

// "variant02" eyes (happy arcs) and "variant02" mouth (big smile).
const EYE = 'M9.5 10c-3.88 0-7.11-4.23-6.4-4.85s2.63 1.3 6.4 1.3 5.69-2 6.4-1.3S13.38 10 9.5 10';
const MOUTH = 'M15 14C1.9 14-.72 1.29.15.23S6.27 2.11 15 2.11 28.97-.83 29.85.23 28.1 14 15 14';

export function AdminAvatar({ className }) {
  return (
    <span className={cn('block shrink-0 overflow-hidden rounded-full', className)}>
      <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true">
        <rect width="100" height="100" fill={COLORS.background} />

        {/* body: thumb shape, tilted a little like the DiceBear hero */}
        <g transform="translate(9 14) rotate(-7 45 65)">
          <g className="thumb-sway">
            <path d="M45 0c24.85 0 45 19.4 45 43.33V130H0V43.33C0 19.4 20.15 0 45 0" fill={COLORS.shape} />

            {/* head */}
            <g transform="translate(25 22)">
              <g className="thumb-glance">
                <g className="thumb-blink">
                  <path d={EYE} fill={COLORS.face} />
                </g>
                <g transform="matrix(-1 0 0 1 44 0)">
                  <g className="thumb-blink">
                    <path d={EYE} fill={COLORS.face} />
                  </g>
                </g>
                <g transform="translate(7 22)">
                  <path d={MOUTH} fill={COLORS.face} />
                </g>
              </g>
            </g>
          </g>
        </g>
      </svg>
    </span>
  );
}
