import { useEffect, useMemo, useState } from 'react';
import {
  FaArrowUpRightFromSquare,
  FaEnvelope,
  FaGlobe,
  FaMoon,
  FaSun,
  FaWhatsapp,
} from 'react-icons/fa6';
import { fetchPublicProfile, fallbackProfile } from './profileApi';
import { iconFor } from './linkIcons';
import GravityTrail from './GravityTrail';

function InfoApp() {
  const [profile, setProfile] = useState(fallbackProfile);
  const [dark, setDark] = useState(() => window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? true);

  useEffect(() => {
    document.documentElement.classList.toggle('info-dark', dark);
  }, [dark]);

  useEffect(() => {
    fetchPublicProfile().then(setProfile).catch(() => setProfile(fallbackProfile));
  }, []);

  const socialLinks = useMemo(() => profile.links.filter((link) => link.kind !== 'website'), [profile.links]);

  return (
    <main className="info-page" dir="rtl">
      <GravityTrail />
      <section className="info-shell">
        <header className="info-header">
          <a className="info-mark" href={profile.website_url} aria-label="الموقع الرسمي">
            HA<span>.</span>
          </a>
          <button className="theme-button" type="button" onClick={() => setDark((current) => !current)} aria-label={dark ? 'المظهر الفاتح' : 'المظهر الداكن'}>
            {dark ? <FaSun /> : <FaMoon />}
          </button>
        </header>

        <div className="info-layout">
          <div className="info-primary">
            <div className="identity-card bento-card reveal-up">
              <p className="status-line">متاح للتعاون والمشاريع</p>
              <h1 dir="ltr">{profile.full_name}<span className="name-dot">.</span></h1>
              <p className="headline"><bdi>{profile.headline}</bdi></p>
              <p className="bio">{profile.bio}</p>
              <p className="identity-meta">
                <span>{profile.location}</span>
                <span aria-hidden="true" className="meta-diamond" />
                <span>Digital Card</span>
              </p>
            </div>

            <div className="action-grid reveal-up delay-one">
              <a className="action-card primary" href={profile.website_url} target="_blank" rel="noreferrer">
                <FaGlobe />
                <span><small>الأعمال ودراسات الحالة</small>اكتشف موقعي الرسمي</span>
                <FaArrowUpRightFromSquare className="arrow" />
              </a>
              <a className="action-card" href={`mailto:${profile.email}`}>
                <FaEnvelope />
                <span><small>راسلني مباشرة</small><bdi dir="ltr">{profile.email}</bdi></span>
                <FaArrowUpRightFromSquare className="mini-arrow" />
              </a>
              <a className="action-card whatsapp" href={profile.whatsapp_url} target="_blank" rel="noreferrer">
                <FaWhatsapp />
                <span><small>متواجد للرد</small>WhatsApp</span>
                <FaArrowUpRightFromSquare className="mini-arrow" />
              </a>
            </div>
          </div>

          <section className="social-card bento-card reveal-up delay-two" aria-labelledby="social-title">
            <div className="section-title">
              <h2 id="social-title">روابط ومنصات التواصل</h2>
              <span className="platform-count">{socialLinks.length} منصات</span>
            </div>
            <div className="social-grid">
              {socialLinks.map((link) => {
                const Icon = iconFor[link.kind] || FaGlobe;
                return (
                  <a key={link.url} className="social-link" href={link.url} target="_blank" rel="noreferrer">
                    <span className="social-icon"><Icon /></span>
                    <span className="social-label">{link.label}</span>
                    <FaArrowUpRightFromSquare className="social-arrow" aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </section>
        </div>
        <footer><span>© {new Date().getFullYear()} {profile.full_name}</span><span>صُممت بعناية في ليبيا</span></footer>
      </section>
    </main>
  );
}

export default InfoApp;
