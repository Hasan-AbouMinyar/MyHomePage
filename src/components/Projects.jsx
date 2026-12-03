import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Lock, Plus, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { EASE_OUT, useMediaQuery } from './motion/hooks';
import { Reveal } from './motion/primitives';
import { BrowserFrame, IPhone, PhoneFan } from './DeviceFrames';
import { PROJECT_MEDIA, PROJECT_ORDER } from './projects-data';

gsap.registerPlugin(ScrollTrigger);

const pad = (n) => String(n).padStart(2, '0');
const tagline = (title) => title.split('|').slice(1).join('|').trim();

/** The project as it is used: phones fanned, a browser with a phone over it, or its own window. */
const PanelMedia = ({ media, name }) => {
  if (media.desktop && !media.phones) {
    // Internal systems: the real screen in the same browser window as the others, centred.
    return (
      <div className="flex h-full items-center justify-center px-[6%] py-[8%]">
        <BrowserFrame images={[].concat(media.desktop)} address={media.address} alt={name} className="w-full max-w-[560px]" dots={false} />
      </div>
    );
  }
  if (media.desktop) {
    return (
      <div className="relative flex h-full justify-end pe-[6%] pt-[9%]" dir="ltr">
        <BrowserFrame images={[].concat(media.desktop)} address={media.address} alt={name} className="w-[80%]" dots={false} />
        <IPhone {...media.phones[0]} alt="" className="absolute left-[5%] top-[22%] w-[25%]" />
      </div>
    );
  }
  return <PhoneFan screens={media.phones} alt={name} className="h-full pt-[8%]" />;
};

const Panel = ({ project, media, index, total, horizontal, onOpen }) => {
  const { t } = useLanguage();
  const name = project.short || project.title.split('|')[0].trim();
  const long = name.length > 10;
  const ink = media.dark
    ? { fg: 'text-white', soft: 'text-white/75', rule: 'border-white/25', chip: 'border-white/20 text-white/80', solid: 'bg-white text-zinc-950 hover:bg-white/85', ghost: 'border-white/35 text-white hover:border-white' }
    : { fg: 'text-zinc-950', soft: 'text-zinc-950/70', rule: 'border-zinc-950/20', chip: 'border-zinc-950/15 text-zinc-950/75', solid: 'bg-zinc-950 text-white hover:bg-zinc-800', ghost: 'border-zinc-950/30 text-zinc-950 hover:border-zinc-950' };

  return (
    <li
      className={`relative grid shrink-0 grid-cols-1 overflow-hidden rounded-[24px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] md:rounded-[32px] ${
        horizontal ? 'h-[min(68vh,640px)] w-[min(84vw,1160px)]' : 'w-full'
      }`}
      style={{ backgroundColor: media.color }}
    >
      <div className={`flex min-w-0 flex-col gap-4 p-7 sm:p-10 lg:p-12 ${ink.fg}`}>
        <p className={`font-display text-[15px] font-semibold tabular-nums ${ink.soft}`} dir="ltr" style={{ textAlign: 'start' }}>
          {pad(index + 1)} / {pad(total)}
          <span className="mx-3 opacity-50">—</span>
          <span className="uppercase tracking-[0.12em] rtl:tracking-normal">{project.category}</span>
        </p>

        <h3
          className={`font-display font-extrabold uppercase leading-[0.92] tracking-[-0.04em] rtl:normal-case rtl:leading-[1.25] rtl:tracking-normal lg:mt-auto ${
            long ? 'text-[clamp(2.1rem,1rem+2.6vw,3.9rem)]' : 'text-[clamp(2.6rem,1.4rem+3.8vw,5.5rem)]'
          }`}
        >
          {name}
        </h3>
        <p className={`text-[15px] font-medium ${ink.soft}`}>{tagline(project.title)}</p>
        <p className={`max-w-[44ch] text-[15px] leading-7 ${ink.soft}`}>{project.summary}</p>

        <ul className="flex flex-wrap gap-1.5" dir="ltr">
          {project.tags.map((tag) => (
            <li key={tag} className={`rounded-full border px-2.5 py-0.5 text-[12px] font-medium ${ink.chip}`}>
              {tag}
            </li>
          ))}
        </ul>

        <div className="mt-2 flex flex-wrap items-center gap-2.5">
          <button type="button" onClick={onOpen} className={`group inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold transition-colors ${ink.solid}`}>
            {t('home.work.details')}
            <Plus className="h-4 w-4 transition-transform group-hover:rotate-90" />
          </button>
          {project.url ? (
            <a href={project.url} target="_blank" rel="noopener noreferrer" className={`group inline-flex h-11 items-center gap-2 rounded-full border px-5 text-sm font-semibold transition-colors ${ink.ghost}`}>
              <span dir="ltr">{media.address && media.address.length < 20 ? media.address : t('home.work.visit')}</span>
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100" />
            </a>
          ) : (
            <span className={`inline-flex h-11 items-center gap-2 px-1 text-sm font-medium ${ink.soft}`}>
              <Lock className="h-3.5 w-3.5" />
              {project.access || t('home.work.private')}
            </span>
          )}
        </div>
      </div>

      <div
        onClick={onOpen}
        aria-hidden="true"
        className={`relative order-first min-w-0 cursor-pointer overflow-hidden lg:order-none ${horizontal ? '' : 'aspect-[4/3] sm:aspect-[16/11] lg:aspect-auto lg:min-h-[560px]'}`}
      >
        <PanelMedia media={media} name={name} />
      </div>
    </li>
  );
};

/** Everything that didn't fit on the panel, on demand (progressive disclosure). */
const Details = ({ project, media, onClose }) => {
  const { t, lang } = useLanguage();
  const closeRef = useRef(null);
  const name = project.title.split('|')[0].trim();
  const phones = [...(media.phones || []), ...(media.morePhones || [])];

  useEffect(() => {
    document.documentElement.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (event) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return (
    <motion.div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/60 sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onClick={onClose}>
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={name}
        onClick={(event) => event.stopPropagation()}
        initial={{ y: 24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 24, opacity: 0 }}
        transition={{ duration: 0.25, ease: EASE_OUT }}
        className="max-h-[92svh] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-t-3xl bg-page text-page-fg shadow-2xl sm:rounded-3xl"
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-page-rule bg-page px-6 py-4 sm:px-8">
          <span className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-page-muted rtl:text-[13px] rtl:tracking-normal">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: media.color }} />
            {project.category}
          </span>
          <button ref={closeRef} type="button" onClick={onClose} aria-label={t('home.work.close')} className="flex h-9 w-9 items-center justify-center rounded-full bg-page-soft text-page-muted transition-colors hover:text-page-fg">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-6 pb-8 pt-6 sm:px-8">
          <h3 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl rtl:tracking-normal">{name}</h3>
          <p className="mt-2 text-[15px] text-page-muted">{tagline(project.title)}</p>
          <p className="mt-5 text-base leading-8 text-page-fg/85">{project.description}</p>

          <p className="mt-8 text-xs font-semibold uppercase tracking-[0.14em] text-page-muted rtl:text-[13px] rtl:tracking-normal">{t('home.work.built')}</p>
          <ol className="mt-4 divide-y divide-page-rule border-y border-page-rule">
            {project.achievements.map((item, i) => (
              <li key={i} className="flex gap-4 py-4">
                <span className="mt-0.5 font-display text-sm font-bold text-signal">{lang === 'ar' ? `٠${i + 1}` : `0${i + 1}`}</span>
                <p className="text-[15px] leading-7 text-page-fg/80">{item}</p>
              </li>
            ))}
          </ol>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs font-medium text-page-muted" dir="ltr">{project.tags.join('  ·  ')}</p>
            {project.url && (
              <a href={project.url} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-2 rounded-full bg-page-fg px-4 text-sm font-semibold text-page">
                {t('home.work.visit')}
                <ArrowUpRight className="h-4 w-4 rtl:-scale-x-100" />
              </a>
            )}
          </div>

          <div className="mt-8 space-y-6">
            {media.gallery?.map((src, i) => (
              <BrowserFrame key={src} images={[src]} address={media.address} alt={`${name} — ${i + 1}`} />
            ))}
            {phones.length > 0 && (
              <div className="grid grid-cols-3 gap-4 rounded-2xl p-6 sm:gap-6 sm:p-8" style={{ backgroundColor: media.color }} dir="ltr">
                {phones.slice(0, 3).map((screen) => (
                  <IPhone key={screen.src} {...screen} alt={`${name} — mobile`} />
                ))}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

const Projects = () => {
  const { t, lang } = useLanguage();
  const items = t('projects.items') || [];
  const byKey = Object.fromEntries(items.map((item) => [item.key, item]));
  const projects = PROJECT_ORDER.map((key) => byKey[key]).filter(Boolean);
  const more = t('home.work.more') || [];
  const [openKey, setOpenKey] = useState(null);
  const open = openKey ? byKey[openKey] : null;
  const close = useCallback(() => setOpenKey(null), []);

  // Wide screens scroll the panels sideways while the section is pinned;
  // phones, tablets and reduced motion get a plain vertical stack.
  const horizontal = useMediaQuery('(min-width: 1024px) and (prefers-reduced-motion: no-preference)');
  const pinRef = useRef(null);
  const trackRef = useRef(null);
  const currentRef = useRef(null);
  const barRef = useRef(null);

  useLayoutEffect(() => {
    if (!horizontal) return undefined;
    const track = trackRef.current;
    // From the language itself: <html dir> is only updated after this effect runs.
    const rtl = lang === 'ar';
    const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
    const ctx = gsap.context(() => {
      gsap.to(track, {
        x: () => (rtl ? 1 : -1) * distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: pinRef.current,
          start: 'top top',
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.5,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const n = Math.min(projects.length, Math.floor(self.progress * projects.length) + 1);
            if (currentRef.current) currentRef.current.textContent = pad(n);
            if (barRef.current) barRef.current.style.transform = `scaleX(${Math.max(0.04, self.progress)})`;
          },
        },
      });
    }, pinRef);
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    document.fonts?.ready.then(refresh);
    return () => {
      window.removeEventListener('load', refresh);
      ctx.revert();
    };
  }, [horizontal, lang, projects.length]);

  return (
    <section id="projects" className="bg-page">
      <div ref={pinRef} className={horizontal ? 'flex h-screen flex-col justify-center gap-10 overflow-hidden pt-16' : 'pb-6 pt-20 md:pt-28'}>
        <div className="container mx-auto flex max-w-6xl items-end justify-between gap-6 px-5 sm:px-6">
          <div>
            <h2 className="font-display text-[clamp(2.4rem,6vw,4.8rem)] font-extrabold uppercase leading-[0.95] tracking-[-0.04em] text-page-fg rtl:normal-case rtl:leading-[1.25] rtl:tracking-normal">
              {t('home.work.title')}
            </h2>
          </div>
          <div className="hidden items-center gap-3 font-display text-sm font-semibold tabular-nums text-page-muted lg:flex" dir="ltr">
            <span ref={currentRef} className="text-page-fg">01</span>
            <span className="relative h-[2px] w-28 overflow-hidden bg-page-rule">
              <span ref={barRef} className="absolute inset-0 origin-left bg-signal" style={{ transform: 'scaleX(0.04)' }} />
            </span>
            <span>{pad(projects.length)}</span>
          </div>
        </div>

        <ul
          ref={trackRef}
          className={
            horizontal
              ? 'flex w-max gap-7 px-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))] will-change-transform'
              : 'container mx-auto mt-10 grid max-w-6xl gap-5 px-5 sm:px-6'
          }
        >
          {projects.map((project, index) => (
            <Panel key={project.key} project={project} media={PROJECT_MEDIA[project.key]} index={index} total={projects.length} horizontal={horizontal} onOpen={() => setOpenKey(project.key)} />
          ))}
        </ul>
      </div>

      {more.length > 0 && (
        <div className="container mx-auto max-w-6xl px-5 pb-20 pt-10 sm:px-6 md:pb-28">
          <Reveal className="border-t border-page-rule pt-10">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-page-muted rtl:text-[13px] rtl:tracking-normal">{t('home.work.moreTitle')}</p>
            <ul className="mt-5 grid gap-4 md:grid-cols-2">
              {more.map((item) => {
                const body = (
                  <>
                    <span className="font-display text-lg font-bold text-page-fg">{item.name}</span>
                    <span className="mt-1 block text-sm leading-6 text-page-muted">{item.desc}</span>
                  </>
                );
                return (
                  <li key={item.name}>
                    {item.url ? (
                      <a href={item.url} target="_blank" rel="noopener noreferrer" className="group block h-full rounded-2xl border border-page-rule p-5 transition-colors hover:border-page-fg/40">
                        <span className="flex items-start justify-between gap-3">
                          <span>{body}</span>
                          <ArrowUpRight className="h-4 w-4 shrink-0 text-page-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100" />
                        </span>
                      </a>
                    ) : (
                      <div className="h-full rounded-2xl border border-page-rule p-5">{body}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </Reveal>
        </div>
      )}

      <AnimatePresence>{open && <Details key={open.key} project={open} media={PROJECT_MEDIA[open.key]} onClose={close} />}</AnimatePresence>
    </section>
  );
};

export default Projects;
