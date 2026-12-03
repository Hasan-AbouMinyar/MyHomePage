import { useLayoutEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLanguage } from '../context/LanguageContext';

gsap.registerPlugin(ScrollTrigger);

const REPEAT = 3;

/**
 * The tools, set as type: two rows of names, solid and outlined in turn,
 * sliding against each other as the page scrolls. Under them, one sentence
 * about what the tools are for, lighting up word by word.
 */
const Stack = () => {
  const { t, lang } = useLanguage();
  const reduce = useReducedMotion();
  const rootRef = useRef(null);
  const rows = t('home.stack.rows') || [];
  const statement = t('home.stack.statement') || '';

  // "*word*" in the copy marks the words set in the accent colour.
  // Punctuation that follows a marked phrase stays on its word, unaccented.
  const words = [];
  statement.split('*').forEach((part, i) => {
    part
      .split(' ')
      .filter(Boolean)
      .forEach((word) => {
        const lead = word.match(/^[،,.;:!?]+/)?.[0];
        if (lead && words.length) {
          words[words.length - 1].tail = lead;
          word = word.slice(lead.length);
        }
        if (word) words.push({ word, accent: i % 2 === 1, tail: '' });
      });
  });

  useLayoutEffect(() => {
    if (reduce) return undefined;
    const ctx = gsap.context(() => {
      gsap.utils.toArray('[data-row]').forEach((row, i) => {
        const [from, to] = i % 2 ? [-28, -4] : [-4, -28];
        gsap.fromTo(
          row,
          { xPercent: from },
          {
            xPercent: to,
            ease: 'none',
            scrollTrigger: { trigger: rootRef.current, start: 'top bottom', end: 'bottom top', scrub: 0.6 },
          },
        );
      });
      gsap.fromTo(
        '[data-word]',
        { opacity: 0.14 },
        {
          opacity: 1,
          stagger: 0.1,
          ease: 'none',
          scrollTrigger: { trigger: '[data-statement]', start: 'top 82%', end: 'bottom 55%', scrub: true },
        },
      );
    }, rootRef);
    return () => ctx.revert();
  }, [reduce, lang]);

  return (
    <section id="stack" ref={rootRef} className="overflow-hidden bg-page py-20 md:py-28">
      <h2 className="sr-only">{t('home.stack.title')}</h2>

      <div className="flex flex-col gap-1 md:gap-2" dir="ltr" aria-hidden="true">
        {rows.map((row, r) => (
          <ul
            key={r}
            data-row
            className={`flex w-max items-center whitespace-nowrap font-display font-extrabold uppercase leading-[1.05] tracking-[-0.035em] ${
              r === 0 ? 'text-[clamp(3rem,9.5vw,8.5rem)]' : 'text-[clamp(2.4rem,7.2vw,6.5rem)]'
            }`}
            style={reduce ? { transform: `translateX(${r % 2 ? -14 : -4}%)` } : undefined}
          >
            {Array.from({ length: REPEAT }, () => row)
              .flat()
              .map((name, i) => {
                const outline = (i + r) % 2 === 1;
                return (
                  <li key={i} className="flex items-center">
                    <span
                      className={
                        outline
                          ? 'text-transparent transition-colors duration-300 [-webkit-text-stroke:1.5px_rgb(var(--page-fg))] hover:text-page-fg'
                          : 'text-page-fg transition-colors duration-300 hover:text-signal'
                      }
                    >
                      {name}
                    </span>
                    <span className="mx-[0.36em] inline-block h-[0.12em] w-[0.12em] rotate-45 bg-signal" />
                  </li>
                );
              })}
          </ul>
        ))}
      </div>

      <div className="container mx-auto mt-16 max-w-6xl px-5 sm:px-6 md:mt-24">
        <p
          data-statement
          className="max-w-5xl font-display text-[clamp(1.9rem,4.6vw,4rem)] font-extrabold uppercase leading-[1.04] tracking-[-0.035em] text-page-fg rtl:normal-case rtl:leading-[1.45] rtl:tracking-normal"
        >
          {words.map(({ word, accent, tail }, i) => (
            <span key={`${lang}-${i}`} data-word>
              <span className={accent ? 'text-signal' : undefined}>{word}</span>
              {tail}{' '}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
};

export default Stack;
