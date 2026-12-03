import { useCallback, useEffect, useState } from 'react';
import { FolderGit2, Inbox, LayoutDashboard, Link2 } from 'lucide-react';

export const NAV_ITEMS = [
  { key: 'overview', label: 'الرئيسية', title: 'نظرة عامة', icon: LayoutDashboard },
  { key: 'messages', label: 'الرسائل', title: 'الرسائل', icon: Inbox },
  { key: 'projects', label: 'المشاريع', title: 'مشاريعي', icon: FolderGit2 },
  { key: 'links', label: 'الروابط', title: 'روابط البطاقة', icon: Link2 },
];

const VIEW_KEYS = NAV_ITEMS.map((item) => item.key);

const readHash = () => {
  const [view, id] = window.location.hash.replace(/^#\/?/, '').split('/');
  return { view: VIEW_KEYS.includes(view) ? view : 'overview', id: id ? decodeURIComponent(id) : null };
};

/**
 * Tiny hash router: `#projects/<id>` keeps the open screen across reloads and
 * lets the browser/phone back button close detail screens.
 */
export function useHashRoute() {
  const [route, setRoute] = useState(readHash);

  useEffect(() => {
    const onChange = () => setRoute(readHash());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  const navigate = useCallback((view, id = null) => {
    const hash = id ? `#${view}/${encodeURIComponent(id)}` : `#${view}`;
    if (window.location.hash !== hash) window.location.hash = hash;
  }, []);

  return [route, navigate];
}
