import { Reveal } from './motion/primitives';

/** The one heading style every light section uses: a big display title, with an optional aside. */
const SectionHeading = ({ title, aside, className = '' }) => (
  <Reveal className={`flex items-end justify-between gap-6 ${className}`}>
    <h2 className="font-display text-[clamp(2.2rem,5vw,4rem)] font-extrabold uppercase leading-[0.95] tracking-[-0.04em] text-page-fg rtl:normal-case rtl:leading-[1.3] rtl:tracking-normal">
      {title}
    </h2>
    {aside}
  </Reveal>
);

export default SectionHeading;
