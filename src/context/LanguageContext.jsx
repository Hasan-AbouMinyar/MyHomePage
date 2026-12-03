import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { translations } from '../translations';

const LanguageContext = createContext();

// New key: every visitor (including earlier ones who had Arabic saved) starts
// in English; a language picked with the toggle is remembered from then on.
const STORAGE_KEY = 'portfolio_lang_v2';
const DEFAULT_LANG = 'en';

// Applied before React re-renders, so components that measure the page on a
// language change (the pinned projects track) already see the new direction.
const applyToDocument = (lang) => {
  document.documentElement.setAttribute('lang', lang);
  document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
};

const resolve = (tree, keys) => {
  let node = tree;
  for (const key of keys) {
    if (node == null || node[key] === undefined) return undefined;
    node = node[key];
  }
  return node;
};

export const LanguageProvider = ({ children }) => {
  const [lang, setLangState] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    const initial = saved === 'ar' || saved === 'en' ? saved : DEFAULT_LANG;
    applyToDocument(initial);
    return initial;
  });

  const setLang = useCallback((next) => {
    setLangState((prev) => {
      const value = typeof next === 'function' ? next(prev) : next;
      applyToDocument(value);
      localStorage.setItem(STORAGE_KEY, value);
      return value;
    });
  }, []);

  const toggleLanguage = useCallback(() => setLang((prev) => (prev === 'en' ? 'ar' : 'en')), [setLang]);

  // Dot paths ('nav.about'), falling back to English when a key is missing.
  const t = useCallback((path) => {
    const keys = path.split('.');
    const value = resolve(translations[lang], keys);
    if (value !== undefined) return value;
    const fallback = resolve(translations.en, keys);
    return fallback !== undefined ? fallback : path;
  }, [lang]);

  const value = useMemo(() => ({ lang, setLang, toggleLanguage, t }), [lang, setLang, toggleLanguage, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
