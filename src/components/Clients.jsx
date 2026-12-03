import { useLanguage } from '../context/LanguageContext';

/**
 * The organisations the work was built for, drifting sideways between two
 * hairlines on the page itself (one CSS transform, paused on hover and for
 * reduced motion). The edges fade, so the names arrive rather than cut in.
 */
const Clients = () => {
  const { t } = useLanguage();
  const clients = t('home.clients') || [];
  const row = (copy) => (
    <ul aria-hidden={copy > 0} className="flex shrink-0 items-center">
      {clients.map((client) => (
        <li key={`${copy}-${client}`} className="flex items-center whitespace-nowrap">
          <span className="px-7 font-display text-[clamp(1.05rem,1.8vw,1.4rem)] font-bold text-page-fg/70 md:px-10">{client}</span>
          <span aria-hidden="true" className="h-1.5 w-1.5 rotate-45 bg-signal" />
        </li>
      ))}
    </ul>
  );

  return (
    <section aria-label={t('home.clientsLabel')} className="bg-page">
      <div className="container mx-auto max-w-6xl px-5 sm:px-6">
        <div className="flex flex-col gap-4 border-y border-page-rule py-7 md:flex-row md:items-center md:gap-8">
          <p className="shrink-0 text-[14px] text-page-muted">{t('home.clientsLabel')}</p>
          <div className="group relative min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]">
            <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused] motion-reduce:animate-none" dir="ltr">
              {row(0)}
              {row(1)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Clients;
