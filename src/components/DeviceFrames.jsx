import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Lock } from 'lucide-react';

const SLIDE_MS = 4500;

const isDark = (hex) => {
  const n = parseInt(hex.replace('#', ''), 16);
  const lin = (c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255) < 0.4;
};

/**
 * An iPhone, drawn in CSS: titanium rim, black bezel, Dynamic Island, the
 * status bar (painted in the colour of the page's top edge, as Safari does)
 * and the home indicator. Everything is sized in container units, so it
 * stays in proportion at any width.
 */
export function IPhone({ src, bar = '#ffffff', alt = '', eager = false, className = '', style }) {
  const light = isDark(bar);
  const ink = light ? '#ffffff' : '#0a0a0a';

  return (
    <div className={`${className.includes('absolute') ? '' : 'relative'} aspect-[9/19.5] [container-type:inline-size] ${className}`} style={style}>
      {/* side buttons */}
      <span aria-hidden="true" className="absolute -left-[1.4cqi] top-[17%] h-[6%] w-[1.6cqi] rounded-l-sm bg-[#3a3a3d]" />
      <span aria-hidden="true" className="absolute -left-[1.4cqi] top-[26%] h-[10%] w-[1.6cqi] rounded-l-sm bg-[#3a3a3d]" />
      <span aria-hidden="true" className="absolute -left-[1.4cqi] top-[38%] h-[10%] w-[1.6cqi] rounded-l-sm bg-[#3a3a3d]" />
      <span aria-hidden="true" className="absolute -right-[1.4cqi] top-[28%] h-[15%] w-[1.6cqi] rounded-r-sm bg-[#3a3a3d]" />

      <div className="absolute inset-0 rounded-[17cqi] bg-[linear-gradient(145deg,#4a4a4e,#1c1c1e_35%,#0e0e10_65%,#3a3a3d)] p-[1.3cqi] shadow-[0_40px_80px_-30px_rgba(0,0,0,0.55),0_18px_36px_-18px_rgba(0,0,0,0.45)]">
        <div className="h-full w-full rounded-[15.7cqi] bg-black p-[3.2cqi]">
          <div className="relative flex h-full w-full flex-col overflow-hidden rounded-[12.6cqi]" style={{ background: bar }}>
            <div className="relative z-10 flex h-[13cqi] shrink-0 items-center justify-between px-[8.5cqi] pt-[1cqi] font-semibold" style={{ color: ink }} dir="ltr" aria-hidden="true">
              <span className="text-[4.6cqi] tracking-tight">9:41</span>
              <span className="flex items-center gap-[1.4cqi]">
                <svg viewBox="0 0 18 12" className="h-[3.4cqi] w-auto" fill="currentColor">
                  <rect x="0" y="8" width="3" height="4" rx="1" />
                  <rect x="5" y="5.5" width="3" height="6.5" rx="1" />
                  <rect x="10" y="3" width="3" height="9" rx="1" />
                  <rect x="15" y="0" width="3" height="12" rx="1" />
                </svg>
                <svg viewBox="0 0 16 12" className="h-[3.4cqi] w-auto" fill="currentColor">
                  <path d="M8 2.4c2.3 0 4.4.9 6 2.4l1.2-1.3A10.4 10.4 0 0 0 8 .6 10.4 10.4 0 0 0 .8 3.5L2 4.8a8.6 8.6 0 0 1 6-2.4Zm0 3.6c1.3 0 2.5.5 3.4 1.3l1.2-1.3A6.8 6.8 0 0 0 8 4.2c-1.8 0-3.4.7-4.6 1.8l1.2 1.3C5.5 6.5 6.7 6 8 6Zm0 3.6c.4 0 .8.2 1.1.5L8 11.4 6.9 10.1c.3-.3.7-.5 1.1-.5Z" />
                </svg>
                <svg viewBox="0 0 27 13" className="h-[3.6cqi] w-auto" fill="none">
                  <rect x="0.5" y="0.5" width="23" height="12" rx="3.5" stroke="currentColor" opacity="0.4" />
                  <rect x="2" y="2" width="18" height="9" rx="2" fill="currentColor" />
                  <path d="M25 4.5v4c.8-.3 1.4-1.1 1.4-2s-.6-1.7-1.4-2Z" fill="currentColor" opacity="0.45" />
                </svg>
              </span>
            </div>
            <span aria-hidden="true" className="absolute left-1/2 top-[2.6cqi] z-20 h-[9.2cqi] w-[31cqi] -translate-x-1/2 rounded-full bg-black" />

            <img
              src={src}
              alt={alt}
              loading={eager ? 'eager' : 'lazy'}
              decoding="async"
              draggable="false"
              className="block min-h-0 w-full flex-1 select-none object-cover object-top"
            />
            <span aria-hidden="true" className="absolute bottom-[2.2cqi] left-1/2 z-20 h-[1.4cqi] w-[36cqi] -translate-x-1/2 rounded-full bg-black/70 mix-blend-multiply" />
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 bg-[linear-gradient(115deg,rgba(255,255,255,0.14),transparent_32%)]" />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Up to three phones fanned: the middle one raised and in front, the side ones
 * lower and turned outwards. With one phone it simply stands centred.
 */
export function PhoneFan({ screens, alt = '', className = '' }) {
  if (screens.length === 1) {
    return (
      <div className={`flex justify-center ${className}`}>
        <IPhone {...screens[0]} alt={alt} className="w-[34%]" />
      </div>
    );
  }
  const [left, main, right] = screens;
  return (
    <div className={`relative flex items-start justify-center ${className}`} dir="ltr">
      <IPhone {...left} alt="" className="z-0 mt-[9%] w-[29%] -rotate-[6deg] translate-x-[14%]" />
      <IPhone {...main} alt={alt} className="z-10 w-[33%]" />
      {right && <IPhone {...right} alt="" className="z-0 mt-[9%] w-[29%] rotate-[6deg] -translate-x-[14%]" />}
    </div>
  );
}

/**
 * A desktop browser window: title bar with the three window dots and the
 * site's address, then the page. With several screenshots it crossfades
 * between them (pausing on hover) and shows dots to switch.
 */
export function BrowserFrame({ images, address, alt = '', className = '', dots = true }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [ratio, setRatio] = useState(16 / 9);
  const reduce = useReducedMotion();
  const multiple = images.length > 1;

  useEffect(() => {
    if (!multiple || paused || reduce) return undefined;
    const timer = setTimeout(() => setActive((i) => (i + 1) % images.length), SLIDE_MS);
    return () => clearTimeout(timer);
  }, [active, paused, multiple, reduce, images.length]);

  return (
    <div className={className}>
      <div
        className="overflow-hidden rounded-[10px] bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.08),0_30px_60px_-28px_rgba(0,0,0,0.45)] [container-type:inline-size]"
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
      >
        {/* Sized against the window's own width (as a real Safari toolbar is
            against the screen), so the chrome never outweighs the page. */}
        <div className="flex h-[clamp(18px,3.9cqi,34px)] items-center border-b border-black/[0.06] bg-[#f5f5f4] px-[clamp(7px,1.6cqi,14px)]" dir="ltr">
          <div className="flex w-[16%] shrink-0 gap-[clamp(3px,0.75cqi,7px)]" aria-hidden="true">
            <span className="aspect-square w-[clamp(5px,1.15cqi,11px)] rounded-full bg-[#ff5f57]" />
            <span className="aspect-square w-[clamp(5px,1.15cqi,11px)] rounded-full bg-[#febc2e]" />
            <span className="aspect-square w-[clamp(5px,1.15cqi,11px)] rounded-full bg-[#28c840]" />
          </div>
          {address && (
            <div className="mx-auto flex h-[62%] min-w-0 max-w-[44%] items-center justify-center gap-[0.6cqi] rounded-[clamp(3px,0.7cqi,7px)] bg-black/[0.05] px-[1.6cqi] text-[clamp(7px,1.5cqi,12px)] font-medium leading-none text-zinc-500">
              <Lock className="h-[1em] w-[1em] shrink-0" aria-hidden="true" />
              <span className="truncate">{address}</span>
            </div>
          )}
          <div className="w-[16%] shrink-0" aria-hidden="true" />
        </div>

        {/* The screen takes the first screenshot's own proportions, so the
            page is never cropped at the sides; 16:9 holds the space until
            it loads. */}
        <div className="relative w-full overflow-hidden bg-white" style={{ aspectRatio: ratio }}>
          {images.map((src, i) => (
            <img
              key={src}
              src={src}
              alt={i === active ? alt : ''}
              loading="lazy"
              decoding="async"
              draggable="false"
              onLoad={i === 0 ? (e) => setRatio(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight) : undefined}
              className={`absolute inset-0 h-full w-full select-none object-cover object-top transition-opacity duration-500 ${i === active ? 'opacity-100' : 'opacity-0'}`}
            />
          ))}
        </div>
      </div>

      {multiple && dots && (
        <div className="mt-3 flex justify-center gap-1.5">
          {images.map((_, i) => (
            <button key={i} type="button" aria-label={`${alt} ${i + 1}`} aria-current={i === active} onClick={() => setActive(i)} className="flex h-5 items-center px-0.5">
              <span className={`block h-1.5 rounded-full transition-all duration-300 ${i === active ? 'w-5 bg-page-fg' : 'w-1.5 bg-page-rule hover:bg-page-muted'}`} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
