import { useEffect, useState } from 'react';
import { motion, useScroll } from 'framer-motion';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Clients from './components/Clients';
import About from './components/About';
import Projects from './components/Projects';
import Stack from './components/Stack';
import Journey from './components/Journey';
import GuestbookNotesWall from './components/GuestbookNotesWall';
import Contact from './components/Contact';
import Preloader from './components/Preloader';

const INTRO_KEY = 'portfolio_intro_seen';

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX: scrollYProgress }}
      className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-signal rtl:origin-right"
    />
  );
}

function Page({ darkMode, toggleDarkMode, ready }) {
  return (
    <>
      <ScrollProgress />
      <Navbar toggleDarkMode={toggleDarkMode} darkMode={darkMode} />
      <main className="bg-page text-page-fg antialiased">
        <Hero ready={ready} />
        <Clients />
        <Projects />
        <About />
        <Stack />
        <Journey />
        <GuestbookNotesWall />
        <Contact />
      </main>
    </>
  );
}

function App() {
  const [darkMode, setDarkMode] = useState(false);
  // The greeting intro plays once per visit; later page loads go straight in.
  const [showIntro, setShowIntro] = useState(() => !sessionStorage.getItem(INTRO_KEY));
  const [ready, setReady] = useState(!showIntro);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode((value) => !value);

  return (
    <>
      {showIntro && (
        <Preloader
          onReveal={() => {
            sessionStorage.setItem(INTRO_KEY, '1');
            setReady(true);
          }}
          onComplete={() => setShowIntro(false)}
        />
      )}
      <Page darkMode={darkMode} toggleDarkMode={toggleDarkMode} ready={ready} />
    </>
  );
}

export default App;
