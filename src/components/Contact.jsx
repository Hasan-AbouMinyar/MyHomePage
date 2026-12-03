import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownToLine, ArrowUp, MessageSquareText, X } from 'lucide-react';
import { CV_FILE, CV_PATH } from './cv';
import {
  FaEnvelope,
  FaFacebook,
  FaGithub,
  FaInstagram,
  FaLinkedin,
  FaTiktok,
  FaWhatsapp,
  FaYoutube,
} from 'react-icons/fa';
import { useLanguage } from '../context/LanguageContext';
import ContactForm from './ContactForm';
import { EASE_OUT } from './motion/hooks';
import { Reveal } from './motion/primitives';
import { useScrollTo } from './motion/useScrollTo';

gsap.registerPlugin(ScrollTrigger);

const PRIMARY = [
  { name: 'WhatsApp', value: '+218 92 421 4929', icon: FaWhatsapp, href: 'https://wa.me/218924214929' },
  { name: 'Email', value: 'h.abouminyar@gmail.com', icon: FaEnvelope, href: 'mailto:h.abouminyar@gmail.com' },
];

const ELSEWHERE = [
  { name: 'LinkedIn', icon: FaLinkedin, href: 'https://www.linkedin.com/in/hasan-abouminyar-8b552b248/' },
  { name: 'GitHub', icon: FaGithub, href: 'https://github.com/Hasan-AbouMinyar' },
  { name: 'Facebook', icon: FaFacebook, href: 'https://www.facebook.com/abouminyar/' },
  { name: 'Instagram', icon: FaInstagram, href: 'https://www.instagram.com/_.abouminyar._/' },
  { name: 'TikTok', icon: FaTiktok, href: 'https://www.tiktok.com/@abouminyar' },
  { name: 'YouTube', icon: FaYoutube, href: 'https://www.youtube.com/@abouminyar' },
];

/** The form, on demand: a dialog over the page, closed with Esc, the button or a click outside. */
const MessageDialog = ({ onClose }) => {
  const { t } = useLanguage();
  const panelRef = useRef(null);

  useEffect(() => {
    const opener = document.activeElement;
    document.documentElement.style.overflow = 'hidden';
    panelRef.current?.querySelector('input')?.focus();
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
      if (event.key !== 'Tab' || !panelRef.current) return;
      const focusable = panelRef.current.querySelectorAll('button, input, textarea, [href]');
      const visible = [...focusable].filter((el) => el.offsetParent !== null);
      const first = visible[0];
      const last = visible[visible.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      opener?.focus?.();
    };
  }, [onClose]);

  return createPortal(
    <motion.div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-black/65 sm:items-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClose}
    >
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="message-dialog-title"
        onClick={(event) => event.stopPropagation()}
        initial={{ y: 40, opacity: 0, scale: 0.98 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 40, opacity: 0, scale: 0.98 }}
        transition={{ duration: 0.4, ease: EASE_OUT }}
        className="max-h-[94svh] w-full max-w-2xl overflow-y-auto overscroll-contain rounded-t-[28px] border border-ink-rule bg-ink p-6 text-ink-fg shadow-[0_40px_120px_-30px_rgba(0,0,0,0.7)] sm:rounded-[28px] sm:p-9"
      >
        <div className="flex items-start justify-between gap-6">
          <div>
            <h2 id="message-dialog-title" className="font-display text-[clamp(1.7rem,3.4vw,2.4rem)] font-extrabold leading-tight tracking-[-0.03em] rtl:tracking-normal">
              {t('home.contact.formTitle')}
            </h2>
            <p className="mt-2 text-[15px] leading-7 text-ink-muted">{t('home.contact.formLead')}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('home.work.close')}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ink-rule text-ink-muted transition-colors hover:border-ink-fg hover:text-ink-fg"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="mt-8">
          <ContactForm />
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
};

/**
 * The ending (peak-end rule). The page does not stop and switch to a dark
 * block: a stage opens out of it as you scroll (its sides and corners grow
 * to the edges), with one big ask, the message dialog, the direct lines, and
 * the name set large where the page ends.
 */
const Contact = () => {
  const { t, lang } = useLanguage();
  const reduce = useReducedMotion();
  const scrollTo = useScrollTo();
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const stageRef = useRef(null);
  const lastName = t('name').split(' ').slice(-1)[0];

  useLayoutEffect(() => {
    if (reduce || !stageRef.current) return undefined;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        stageRef.current,
        { clipPath: 'inset(0% 4% 0% 4% round 56px 56px 0px 0px)' },
        {
          clipPath: 'inset(0% 0% 0% 0% round 0px 0px 0px 0px)',
          ease: 'none',
          scrollTrigger: { trigger: stageRef.current, start: 'top bottom', end: 'top 15%', scrub: 0.5 },
        },
      );
    });
    return () => ctx.revert();
  }, [reduce, lang]);

  // The heading watches the viewport; its lines (clipped, so they cannot be
  // observed themselves) rise from under their masks in turn.
  const heading = { hidden: {}, show: { transition: { staggerChildren: 0.1 } } };
  const line = { hidden: { y: '110%' }, show: { y: '0%', transition: { duration: 0.9, ease: EASE_OUT } } };

  return (
    <section id="contact" className="bg-page pt-6 md:pt-10">
      <div ref={stageRef} className="relative overflow-hidden bg-ink text-ink-fg">
        <div className="container mx-auto max-w-6xl px-5 pt-24 text-center sm:px-6 md:pt-36">
          <motion.h2
            variants={heading}
            initial={reduce ? false : 'hidden'}
            whileInView="show"
            viewport={{ once: true, margin: '-10% 0px' }}
            className="font-display text-[clamp(2.7rem,8.4vw,7.5rem)] font-extrabold leading-[0.98] tracking-[-0.04em] rtl:leading-[1.3] rtl:tracking-normal"
          >
            <span className="block overflow-hidden pb-[0.06em]">
              <motion.span className="block" variants={line}>{t('home.contact.title')}</motion.span>
            </span>
            <span className="block overflow-hidden pb-[0.08em]">
              <motion.span className="block text-signal-ink" variants={line}>{t('home.contact.accent')}</motion.span>
            </span>
          </motion.h2>

          <Reveal delay={0.2}>
            <p className="mx-auto mt-7 max-w-xl text-[16px] leading-8 text-ink-muted">{t('home.contact.formLead')}</p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setOpen(true)}
                aria-haspopup="dialog"
                className="group inline-flex h-14 items-center gap-2.5 rounded-full bg-ink-fg px-8 text-[15px] font-semibold text-ink transition-transform hover:-translate-y-0.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal-ink"
              >
                <MessageSquareText className="h-[18px] w-[18px]" />
                {t('home.contact.formTitle')}
              </button>
              <a
                href={PRIMARY[0].href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-14 items-center gap-2.5 rounded-full border border-ink-rule px-7 text-[15px] font-semibold text-ink-fg transition-colors hover:border-ink-fg"
              >
                <FaWhatsapp className="h-[18px] w-[18px]" />
                {t('contact.labels.WhatsApp')}
              </a>
              <a
                href={CV_PATH}
                download={CV_FILE}
                className="inline-flex h-14 items-center gap-2.5 rounded-full border border-ink-rule px-7 text-[15px] font-semibold text-ink-fg transition-colors hover:border-ink-fg"
              >
                <ArrowDownToLine className="h-[18px] w-[18px]" />
                {t('nav.cvLong')}
              </a>
            </div>
          </Reveal>

          <Reveal delay={0.3} className="mt-14 flex flex-col items-center justify-center gap-3 text-[15px] sm:flex-row sm:gap-6">
            {PRIMARY.map((item, i) => (
              <span key={item.name} className="flex items-center gap-6">
                {i > 0 && <span aria-hidden="true" className="hidden h-1.5 w-1.5 rotate-45 bg-signal-ink sm:block" />}
                <a href={item.href} target="_blank" rel="noopener noreferrer" dir="ltr" className="font-medium text-ink-fg/85 underline-offset-[6px] transition-colors hover:text-ink-fg hover:underline">
                  {item.value}
                </a>
              </span>
            ))}
          </Reveal>

          <Reveal delay={0.35}>
            <ul className="mt-10 flex flex-wrap justify-center gap-3" aria-label={t('home.contact.elsewhere')}>
              {ELSEWHERE.map((item) => (
                <li key={item.name}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.name}
                    title={item.name}
                    className="flex h-12 w-12 items-center justify-center rounded-full border border-ink-rule text-ink-muted transition-colors hover:border-ink-fg hover:text-ink-fg"
                  >
                    <item.icon className="h-[18px] w-[18px]" />
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>

          <AnimatePresence>{open && <MessageDialog onClose={close} />}</AnimatePresence>

          <footer className="mt-24 flex flex-col items-center justify-between gap-4 border-t border-ink-rule py-7 text-xs font-medium text-ink-muted sm:flex-row">
            <p>
              &copy; {new Date().getFullYear()} <span className="font-display font-bold text-ink-fg">{t('name')}<span className="text-signal-ink">.</span></span> {t('home.contact.rights')}
            </p>
            <button type="button" onClick={() => scrollTo('top')} className="inline-flex items-center gap-1 transition-colors hover:text-ink-fg">
              {t('home.contact.backTop')}
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </footer>
        </div>

        <p
          aria-hidden="true"
          className="pointer-events-none -mb-[0.22em] select-none whitespace-nowrap text-center font-display text-[clamp(4.5rem,19vw,17rem)] font-extrabold uppercase leading-[0.8] tracking-[-0.05em] text-transparent [-webkit-text-stroke:1px_rgb(var(--ink-fg)/0.16)] rtl:tracking-normal"
        >
          {lastName}
        </p>
      </div>
    </section>
  );
};

export default Contact;
