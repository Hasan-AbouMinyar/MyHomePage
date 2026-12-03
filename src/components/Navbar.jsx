import { useState, useEffect } from 'react';
import { FaSun, FaMoon } from 'react-icons/fa';
import { ArrowDownToLine } from 'lucide-react';
import { CV_FILE, CV_PATH } from './cv';
import { useLanguage } from '../context/LanguageContext';
import { useScrollTo } from './motion/useScrollTo';

const Navbar = ({ toggleDarkMode, darkMode }) => {
  const { lang, toggleLanguage, t } = useLanguage();
  const scrollTo = useScrollTo();
  const navItems = [
    { id: "projects", key: "nav.work" },
    { id: "stack", key: "nav.stack" },
    { id: "journey", key: "nav.journey" },
    { id: "guestbook", key: "nav.guestbook" },
    { id: "contact", key: "nav.contact" }
  ];

  const [activeSection, setActiveSection] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  // Intersection Observer for scroll spy (Active section tracking)
  useEffect(() => {
    const sectionIds = ["projects", "stack", "journey", "guestbook", "contact"];
    const allIds = ["hero", ...sectionIds];
    
    const observerOptions = {
      rootMargin: "-45% 0px -45% 0px",
      threshold: 0,
    };

    const observerCallback = (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          if (entry.target.id === "hero") {
            setActiveSection("");
          } else {
            setActiveSection(entry.target.id);
          }
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);

    allIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        observer.observe(el);
      }
    });

    return () => {
      observer.disconnect();
    };
  }, []);

  const handleNavClick = (e, id) => {
    e.preventDefault();
    setIsOpen(false);
    scrollTo(id === "hero" ? "top" : id);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-16 w-full border-b border-page-rule/70 bg-page/80 backdrop-blur-md">
      <div className="container mx-auto flex h-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Name / Logo */}
        <a 
          href="#hero" 
          onClick={(e) => handleNavClick(e, "hero")}
          className="min-w-0 flex-1 truncate font-display text-[17px] font-extrabold tracking-[-0.02em] text-page-fg transition-opacity hover:opacity-75 rtl:tracking-normal md:flex-none"
        >
          {t('name')}
          <span className="text-signal">.</span>
        </a>

        {/* Desktop Nav Items */}
        <nav className="hidden md:flex items-center gap-6 lg:gap-8">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a 
                key={item.id} 
                href={`#${item.id}`} 
                onClick={(e) => handleNavClick(e, item.id)}
                className={`relative py-1 text-sm font-medium transition-colors duration-200 select-none ${
                  isActive 
                    ? 'text-page-fg'
                    : 'text-page-muted hover:text-page-fg'
                }`}
              >
                {t(item.key)}
                {/* Thin bottom line indicator for active section */}
                {isActive && (
                  <span className="absolute -bottom-0.5 left-0 right-0 h-[2px] rounded-full bg-signal" />
                )}
              </a>
            );
          })}
        </nav>

        {/* Right side controls */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3 md:gap-5">
          <a
            href={CV_PATH}
            download={CV_FILE}
            className="hidden min-h-10 items-center gap-1.5 rounded-full bg-page-fg px-3.5 text-[12px] font-semibold text-page transition-opacity hover:opacity-85 md:inline-flex"
          >
            <ArrowDownToLine className="h-3.5 w-3.5" aria-hidden="true" />
            {t('nav.cv')}
          </a>

          {/* Language Toggle (Minimal Text) */}
          <button 
            onClick={toggleLanguage} 
            className="min-h-10 rounded-full border border-page-rule px-3 text-[12px] font-semibold text-page-fg transition-colors hover:border-page-fg"
            title={lang === 'en' ? 'العربية' : 'English'}
          >
            {lang === 'en' ? 'العربية' : 'English'}
          </button>

          {/* Theme Toggle (Clean Icon) */}
          <button 
            onClick={toggleDarkMode} 
            className="flex h-10 w-10 items-center justify-center rounded-full text-page-muted transition-colors hover:bg-page-soft hover:text-page-fg"
            title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {darkMode ? <FaSun className="w-4 h-4" /> : <FaMoon className="w-4.5 h-4.5" />}
          </button>

          {/* Mobile Hamburger Menu button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="flex h-10 w-10 flex-col items-center justify-center text-page-fg md:hidden"
            aria-label="Toggle Menu"
          >
            <div className="flex flex-col gap-1 w-5 justify-center items-center">
              <span className={`w-full h-0.5 bg-current rounded-full transition-transform duration-300 ${isOpen ? 'rotate-45 translate-y-[6px]' : ''}`} />
              <span className={`w-full h-0.5 bg-current rounded-full transition-opacity duration-300 ${isOpen ? 'opacity-0' : ''}`} />
              <span className={`w-full h-0.5 bg-current rounded-full transition-transform duration-300 ${isOpen ? '-rotate-45 -translate-y-[6px]' : ''}`} />
            </div>
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isOpen && (
        <div className="absolute left-0 right-0 top-16 flex max-h-[calc(100dvh-4rem)] flex-col overflow-y-auto border-b border-page-rule bg-page px-4 py-3 shadow-lg md:hidden">
          {navItems.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => handleNavClick(e, item.id)}
                className={`min-h-11 border-b border-page-rule py-3 font-display text-lg font-bold transition-colors last:border-b-0 ${
                  isActive
                    ? 'text-signal'
                    : 'text-page-fg'
                }`}
              >
                {t(item.key)}
              </a>
            );
          })}
          <a
            href={CV_PATH}
            download={CV_FILE}
            onClick={() => setIsOpen(false)}
            className="mt-3 inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-page-fg px-5 text-[15px] font-semibold text-page"
          >
            <ArrowDownToLine className="h-4 w-4" aria-hidden="true" />
            {t('nav.cvLong')}
          </a>
        </div>
      )}
    </header>
  );
};

export default Navbar;
