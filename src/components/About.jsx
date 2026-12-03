import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { EASE_OUT } from './motion/hooks';
import { CountUp, Reveal } from './motion/primitives';
import { useScrollTo } from './motion/useScrollTo';

/**
 * What a client gets, on the page itself (no dark block, no boxes): the
 * promise wiped in, the numbers as one ruled row, then three commitments.
 */
const About = () => {
  const { t } = useLanguage();
  const reduce = useReducedMotion();
  const scrollTo = useScrollTo();
  const stats = t('home.stats') || [];
  const promises = t('home.about.promises') || [];

  return (
    <section id="about" className="bg-page py-24 md:py-32">
      <div className="container mx-auto max-w-6xl px-5 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <motion.h2
            className="font-display text-[clamp(2.1rem,4.6vw,3.9rem)] font-extrabold leading-[1.05] tracking-[-0.035em] text-page-fg rtl:leading-[1.4] rtl:tracking-normal lg:col-span-9"
            initial={reduce ? false : { clipPath: 'inset(0 0 100% 0)', y: 28 }}
            whileInView={{ clipPath: 'inset(0 0 0% 0)', y: 0 }}
            viewport={{ once: true, margin: '-15% 0px' }}
            transition={{ duration: 1, ease: EASE_OUT }}
          >
            {t('home.about.title')}
          </motion.h2>
          <Reveal delay={0.2} className="lg:col-span-3 lg:justify-self-end">
            <button
              type="button"
              onClick={() => scrollTo('contact')}
              className="group inline-flex h-12 items-center gap-2 rounded-full bg-page-fg px-6 text-[15px] font-semibold text-page transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal"
            >
              {t('home.about.cta')}
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 rtl:-scale-x-100" />
            </button>
          </Reveal>
        </div>

        <dl className="mt-16 grid grid-cols-2 gap-x-6 gap-y-10 md:mt-20 md:grid-cols-4 md:gap-x-10">
          {stats.map((stat, i) => (
            <Reveal key={stat.label} delay={i * 0.07} className="flex flex-col-reverse gap-2 border-t border-page-rule pt-6">
              <dt className="text-[14px] leading-6 text-page-muted">{stat.label}</dt>
              <dd className="font-display text-[clamp(2.6rem,5vw,4.2rem)] font-extrabold leading-none tracking-[-0.035em] text-page-fg">
                <CountUp value={stat.value} />
                <span className="text-signal">{stat.suffix}</span>
              </dd>
            </Reveal>
          ))}
        </dl>

        <ul className="mt-16 grid gap-10 md:mt-20 md:grid-cols-3 md:gap-10">
          {promises.map((item, i) => (
            <Reveal as="li" key={item.title} delay={i * 0.08} className="min-w-0">
              <span aria-hidden="true" className="block h-1.5 w-1.5 rotate-45 bg-signal" />
              <h3 className="mt-5 font-display text-xl font-bold text-page-fg md:text-[22px]">{item.title}</h3>
              <p className="mt-3 max-w-sm text-[15px] leading-7 text-page-muted">{item.text}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default About;
