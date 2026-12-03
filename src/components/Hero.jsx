import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowUpRight, MapPin } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { EASE_OUT } from './motion/hooks';
import { useScrollTo } from './motion/useScrollTo';
import { IPhone } from './DeviceFrames';
import { HERO_PHONES } from './projects-data';

// Where each phone lands once the fan opens: outer ones lower and turned out.
const FAN = [
  { x: '-112%', y: '9%', rotate: -9, z: 0 },
  { x: '-50%', y: '0%', rotate: 0, z: 2 },
  { x: '12%', y: '9%', rotate: 9, z: 1 },
];

/**
 * First screen. The name, set big; what he does in one line; two ways
 * forward. Beside it, three live products in their phones, fanning open.
 */
const Hero = ({ ready = true }) => {
  const { t, lang } = useLanguage();
  const reduce = useReducedMotion();
  const scrollTo = useScrollTo();
  const [first, ...rest] = t('name').split(' ');
  const lines = [first, rest.join(' ')];

  const fade = (delay) => ({
    initial: reduce ? false : { opacity: 0, y: 14 },
    animate: ready ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: 0.6, ease: EASE_OUT, delay },
  });

  return (
    <section id="hero" className="relative overflow-hidden bg-page pt-24 md:pt-28">
      <div className="container relative mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 px-5 pb-16 sm:px-6 lg:min-h-[calc(100svh-7rem)] lg:grid-cols-12 lg:gap-6 lg:pb-20">
        <div className="min-w-0 lg:col-span-7">
          <motion.p {...fade(0)} className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] text-page-muted">
            <span className="font-medium text-page-fg">{t('home.status')}</span>
            <span aria-hidden="true" className="text-page-rule">/</span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {t('home.location')}
            </span>
          </motion.p>

          <h1 className="mt-7 font-display font-extrabold uppercase leading-[0.86] tracking-[-0.055em] text-page-fg rtl:normal-case rtl:leading-[1.15] rtl:tracking-normal">
            {lines.map((line, i) => (
              <span key={`${lang}-${i}`} className="block overflow-hidden pb-[0.04em]">
                <motion.span
                  className={`block ${i === 1 ? 'text-[12.4vw] lg:text-[min(6.2vw,6rem)]' : 'text-[15vw] lg:text-[min(8.6vw,8.4rem)]'}`}
                  initial={reduce ? false : { y: '105%' }}
                  animate={ready ? { y: '0%' } : undefined}
                  transition={{ duration: 0.9, ease: EASE_OUT, delay: 0.08 + i * 0.1 }}
                >
                  {line}
                  {i === 1 && <span className="text-signal">.</span>}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p {...fade(0.3)} className="mt-6 flex items-center gap-3 font-display text-lg font-bold text-page-fg md:text-xl">
            <span className="h-[2px] w-8 bg-signal" />
            {t('home.role')}
          </motion.p>

          <motion.p {...fade(0.38)} className="mt-4 max-w-xl text-[16px] leading-8 text-page-muted md:text-[17px]">
            {t('home.lead')}
          </motion.p>

          <motion.div {...fade(0.46)} className="mt-9 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => scrollTo('contact')}
              className="group inline-flex h-12 items-center gap-2 rounded-full bg-page-fg px-6 text-[15px] font-semibold text-page transition-transform hover:-translate-y-0.5"
            >
              {t('home.ctaPrimary')}
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100" />
            </button>
            <button
              type="button"
              onClick={() => scrollTo('projects')}
              className="group inline-flex h-12 items-center gap-2 rounded-full border border-page-fg/25 px-6 text-[15px] font-semibold text-page-fg transition-colors hover:border-page-fg"
            >
              {t('home.ctaSecondary')}
              <ArrowDown className="h-4 w-4 transition-transform group-hover:translate-y-0.5" />
            </button>
          </motion.div>
        </div>

        <div className="relative mx-auto w-full max-w-[460px] lg:col-span-5 lg:max-w-none" dir="ltr" aria-hidden="true">
          <div className="relative mx-auto aspect-[1/1.12] w-[92%]">
            {HERO_PHONES.map((phone, i) => (
              <motion.div
                key={phone.src}
                className="absolute left-1/2 top-0 w-[44%]"
                style={{ zIndex: FAN[i].z }}
                initial={reduce ? false : { x: '-50%', y: '14%', rotate: 0, opacity: 0 }}
                animate={ready ? { x: FAN[i].x, y: FAN[i].y, rotate: FAN[i].rotate, opacity: 1 } : undefined}
                transition={{ duration: 1, ease: EASE_OUT, delay: 0.25 + Math.abs(i - 1) * 0.12 }}
              >
                <IPhone src={phone.src} bar={phone.bar} eager />
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
