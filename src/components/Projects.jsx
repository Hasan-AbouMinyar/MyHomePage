import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import lpaImage from '../assets/lpa.jpeg';
import ufsImage from '../assets/UFS.png';
import sociallabImage from '../assets/sociallab.webp';
import sociallabPricingImage from '../assets/sociallab-pricing.jpg';
import ciselImage from '../assets/cisel.jpg';
import ciselAdminImage from '../assets/cisel-admin.jpg';
import nipaImage from '../assets/nipa.webp';
import { ArrowUpRight } from 'lucide-react';

// Images + category label per project, keyed by `key` in translations.js.
// Screenshots are ~16:9, matching the showcase frame, so they show uncropped;
// an image in another ratio can be { src, contain: true } to fit without cropping.
const projectMeta = {
  finance: { images: [lpaImage], label: 'ENTERPRISE SYSTEM' }, // lpa.jpeg = Passports Authority screen
  hrms: { images: [{ src: ufsImage, contain: true }], label: 'ON-PREMISE APPLICATION' }, // UFS.png = Judicial Police screen
  sociallab: { images: [sociallabImage, sociallabPricingImage], label: 'SAAS PLATFORM' },
  cisel: { images: [ciselImage, ciselAdminImage], label: 'E-COMMERCE' },
  nipa: { images: [nipaImage], label: 'GOVERNMENT PORTAL' },
};

const SLIDE_MS = 4500;

const ImageShowcase = ({ images = [], title }) => {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const multiple = images.length > 1;
  const current = typeof images[active] === 'string' ? { src: images[active] } : images[active] || {};

  useEffect(() => {
    if (!multiple || paused) return undefined;
    const timer = setTimeout(() => setActive((i) => (i + 1) % images.length), SLIDE_MS);
    return () => clearTimeout(timer);
  }, [active, paused, multiple, images.length]);

  return (
    <div className="w-full">
      <motion.div
        whileHover={{ y: -6 }}
        onHoverStart={() => setPaused(true)}
        onHoverEnd={() => setPaused(false)}
        onClick={() => multiple && setActive((i) => (i + 1) % images.length)}
        className={`group relative aspect-video w-full overflow-hidden rounded-xl border border-zinc-150 bg-zinc-50 shadow-[0_12px_40px_rgba(0,0,0,0.03)] dark:border-zinc-900 dark:bg-zinc-950 dark:shadow-[0_12px_40px_rgba(0,0,0,0.4)] ${multiple ? 'cursor-pointer' : ''}`}
      >
        <AnimatePresence initial={false}>
          <motion.img
            key={active}
            src={current.src}
            alt={`${title} — ${active + 1}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className={`pointer-events-none absolute inset-0 h-full w-full select-none ${current.contain ? 'object-contain' : 'object-cover object-top'} transition-transform duration-700 group-hover:scale-105`}
          />
        </AnimatePresence>
      </motion.div>

      {multiple && (
        <div className="mt-4 flex justify-center gap-2">
          {images.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`${title} — ${i + 1}`}
              aria-current={i === active}
              onClick={() => setActive(i)}
              className="flex h-4 items-center"
            >
              <span
                className={`block h-1.5 rounded-full transition-all duration-300 ${
                  i === active ? 'w-6 bg-zinc-900 dark:bg-white' : 'w-1.5 bg-zinc-300 hover:bg-zinc-400 dark:bg-zinc-700 dark:hover:bg-zinc-600'
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const Projects = () => {
  const { t, lang } = useLanguage();
  const projects = t('projects.items') || [];

  return (
    <div id="projects" className="w-full bg-white dark:bg-black transition-colors duration-300">
      {projects.map((project, index) => {
        const isEven = index % 2 === 0;
        const meta = projectMeta[project.key] || {};
        return (
          <section
            key={project.key || index}
            className="relative flex min-h-screen w-full items-center justify-center overflow-hidden border-b border-zinc-100 bg-white px-6 py-20 last:border-b-0 dark:border-zinc-900 dark:bg-black md:px-12 lg:h-screen lg:snap-start lg:px-24 lg:py-0"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, filter: 'blur(10px)' }}
              whileInView={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              viewport={{ once: false, amount: 0.2 }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              className={`container mx-auto flex h-full max-w-7xl flex-col items-center gap-10 lg:flex-row lg:gap-16 ${
                isEven ? '' : 'lg:flex-row-reverse'
              }`}
            >
              
              {/* Text Narrative Column */}
              <div className="flex w-full flex-col justify-center text-left rtl:text-right lg:w-[38%] xl:w-[35%]">
                <span className="text-[10px] md:text-xs font-semibold tracking-wider text-zinc-400 dark:text-zinc-500 uppercase mb-4 block">
                  {String(index + 1).padStart(2, '0')}{meta.label ? ` / ${meta.label}` : ''}
                </span>
                
                <h3 className="mb-4 text-2xl font-bold leading-tight tracking-tight text-zinc-900 dark:text-white md:text-3xl lg:text-4xl">
                  {project.title}
                </h3>
                
                <p className="mb-7 text-sm leading-relaxed text-zinc-500 dark:text-zinc-400 md:mb-8 md:text-base">
                  {project.description}
                </p>

                {/* Numbered Accomplishments Grid */}
                <div className="mb-7 space-y-4 md:mb-8 md:space-y-5">
                  {project.achievements.map((achievement, i) => (
                    <div key={i} className="group flex items-start gap-3 md:gap-4">
                      <span className="text-sm font-semibold font-mono text-zinc-300 dark:text-zinc-700 group-hover:text-zinc-900 dark:group-hover:text-white transition-colors duration-250 leading-none select-none">
                        {lang === 'ar' ? `٠${i + 1}` : `0${i + 1}`}
                      </span>
                      <p className="text-xs md:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                        {achievement}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Outlined Tech Tags (Classic separator style instead of capsules) */}
                <div className="flex flex-wrap gap-x-3 gap-y-1.5 text-xs font-mono text-zinc-400 dark:text-zinc-500 select-none">
                  {project.tags.map((tag, i) => (
                    <span key={i} className="flex items-center">
                      {tag}
                      {i < project.tags.length - 1 && <span className="mx-2 text-zinc-200 dark:text-zinc-800 font-sans">·</span>}
                    </span>
                  ))}
                </div>

                {project.url && (
                  <a
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group mt-6 inline-flex w-fit items-center gap-1.5 text-sm font-medium text-zinc-900 underline-offset-4 hover:underline dark:text-white"
                  >
                    <span dir="ltr">{project.url.replace(/^https?:\/\//, '')}</span>
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </a>
                )}
              </div>

              {/* Showcase Image Column */}
              <div className="flex w-full items-center justify-center lg:w-[62%] xl:w-[65%]">
                <ImageShowcase
                  images={meta.images}
                  title={project.title}
                />
              </div>

            </motion.div>
          </section>
        );
      })}
    </div>
  );
};

export default Projects;
