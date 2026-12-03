import { useLayoutEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Briefcase, GraduationCap } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { EASE_OUT } from './motion/hooks';
import { Reveal } from './motion/primitives';
import SectionHeading from './SectionHeading';

gsap.registerPlugin(ScrollTrigger);

const isCurrent = (period) => /present|الآن/i.test(period);

const entry = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE_OUT } },
};
const marker = {
  hidden: { scale: 0, rotate: 0 },
  show: { scale: 1, rotate: 45, transition: { duration: 0.5, ease: EASE_OUT, delay: 0.1 } },
};

/**
 * Read the way a recruiter reads it: work on a timeline that fills as you
 * scroll (current role marked), education kept apart in its own column.
 */
const Journey = () => {
  const { t, lang } = useLanguage();
  const reduce = useReducedMotion();
  const trackRef = useRef(null);
  const items = t('home.journey.items') || [];
  const work = items.filter((item) => item.type !== 'study');
  const study = items.filter((item) => item.type === 'study');

  useLayoutEffect(() => {
    if (reduce || !trackRef.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-progress]',
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: { trigger: trackRef.current, start: 'top 70%', end: 'bottom 60%', scrub: 0.4 },
        },
      );
    }, trackRef);
    return () => ctx.revert();
  }, [reduce, lang]);

  return (
    <section id="journey" className="bg-page py-24 md:py-32">
      <div className="container mx-auto max-w-6xl px-5 sm:px-6">
        <SectionHeading title={t('home.journey.title')} />

        <div className="mt-14 grid gap-14 md:mt-20 lg:grid-cols-12 lg:gap-12">
          <div className="min-w-0 lg:col-span-8">
            <h3 className="flex items-center gap-2 text-[15px] font-semibold text-page-fg">
              <Briefcase className="h-4 w-4 text-signal" aria-hidden="true" />
              {t('home.journey.work')}
            </h3>

            <ol ref={trackRef} className="relative mt-8 space-y-12 ps-9">
              <span aria-hidden="true" className="absolute bottom-3 start-[5px] top-3 w-px bg-page-rule" />
              <span aria-hidden="true" data-progress className="absolute bottom-3 start-[5px] top-3 w-px origin-top bg-signal" style={reduce ? undefined : { transform: 'scaleY(0)' }} />
              {work.map((item) => {
                const current = isCurrent(item.period);
                return (
                  <motion.li
                    key={item.role}
                    variants={entry}
                    initial={reduce ? false : 'hidden'}
                    whileInView="show"
                    viewport={{ once: true, margin: '-12% 0px' }}
                    className="relative"
                  >
                    <motion.span
                      aria-hidden="true"
                      variants={marker}
                      className={`absolute -start-9 top-[7px] block h-[11px] w-[11px] ${current ? 'bg-signal' : 'border border-page-fg/40 bg-page'}`}
                      style={reduce ? { transform: 'rotate(45deg)' } : undefined}
                    />
                    <p className="flex flex-wrap items-center gap-2 text-[13px] font-semibold tabular-nums text-page-muted">
                      <span dir="ltr">{item.period}</span>
                      {current && <span className="rounded-full bg-signal/10 px-2.5 py-0.5 text-[12px] text-signal">{t('home.journey.now')}</span>}
                    </p>
                    <h4 className="mt-3 font-display text-[clamp(1.35rem,2.2vw,1.75rem)] font-bold leading-snug text-page-fg">{item.role}</h4>
                    <p className="mt-1 text-[15px] font-medium text-page-fg/70">{item.org}</p>
                    {item.note && <p className="mt-4 max-w-2xl text-[15px] leading-7 text-page-muted">{item.note}</p>}
                  </motion.li>
                );
              })}
            </ol>
          </div>

          <Reveal className="min-w-0 lg:col-span-4">
            <div className="rounded-3xl bg-page-soft p-7 lg:sticky lg:top-28 md:p-8">
              <h3 className="flex items-center gap-2 text-[15px] font-semibold text-page-fg">
                <GraduationCap className="h-4 w-4 text-signal" aria-hidden="true" />
                {t('home.journey.study')}
              </h3>
              <ul className="mt-6 divide-y divide-page-rule">
                {study.map((item) => (
                  <li key={item.role} className="py-5 first:pt-0 last:pb-0">
                    <p dir="ltr" className="text-[13px] font-semibold tabular-nums text-page-muted rtl:text-right">{item.period}</p>
                    <h4 className="mt-2 font-display text-lg font-bold leading-snug text-page-fg">{item.role}</h4>
                    <p className="mt-1 text-[14px] leading-6 text-page-muted">{item.org}</p>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
};

export default Journey;
