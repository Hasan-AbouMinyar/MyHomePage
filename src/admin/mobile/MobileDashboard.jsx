import { useCallback, useEffect, useState } from 'react';
import { ExternalLink, Fingerprint, LogOut, Moon, Plus, Sun } from 'lucide-react';
import { AdminAvatar } from '../shared/AdminAvatar';
import { NAV_ITEMS, useHashRoute } from '../lib/nav';
import { IosActionSheet, IosTabbar } from './ios-ui';
import { PullToRefresh } from './PullToRefresh';
import { HomeScreen } from './HomeScreen';
import { MessageDetail, MessagesScreen } from './MessagesScreens';
import { ProjectDetail, ProjectFormSheet, ProjectsScreen } from './ProjectsScreens';
import { LinksScreen } from './LinksScreen';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function Avatar({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="الحساب"
      className="ios-press flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
    >
      <AdminAvatar className="h-full w-full" />
    </button>
  );
}

/** Adds html classes for the phone shell (body colour, no native overscroll). */
function useMobileDocument() {
  useEffect(() => {
    const html = document.documentElement;
    html.classList.add('admin-mobile');
    return () => html.classList.remove('admin-mobile');
  }, []);
}

export function MobileDashboard({ data, user, onLogout, onAddPasskey, theme, toggleTheme }) {
  useMobileDocument();
  const [route, navigate] = useHashRoute();
  const [accountOpen, setAccountOpen] = useState(false);
  const [form, setForm] = useState({ open: false, project: null });

  // Every screen change starts at the top, like pushing a new iOS view.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [route.view, route.id]);

  // Keep the spinner visible long enough to read as a deliberate refresh.
  const refresh = useCallback(() => Promise.all([data.refresh(), wait(650)]), [data]);

  const avatar = <Avatar onClick={() => setAccountOpen(true)} />;
  const goBack = () => (window.history.length > 1 ? window.history.back() : navigate(route.view));
  const openNewProject = () => setForm({ open: true, project: null });
  const screenProps = { data, avatar, navigate };

  let screen;
  let isDetail = false;
  if (route.view === 'messages') {
    const message = route.id && data.messages.find((item) => item.id === route.id);
    isDetail = Boolean(message);
    screen = message
      ? <MessageDetail key={message.id} message={message} data={data} onBack={goBack} />
      : <MessagesScreen {...screenProps} />;
  } else if (route.view === 'projects') {
    const project = route.id && data.projects.find((item) => item.id === route.id);
    isDetail = Boolean(project);
    screen = project
      ? <ProjectDetail key={project.id} project={project} data={data} onBack={goBack} onEdit={() => setForm({ open: true, project })} />
      : <ProjectsScreen {...screenProps} onNew={openNewProject} />;
  } else if (route.view === 'links') {
    screen = <LinksScreen {...screenProps} />;
  } else {
    screen = <HomeScreen {...screenProps} user={user} />;
  }

  const tabs = NAV_ITEMS.map((item) => ({
    ...item,
    badge: item.key === 'messages' ? data.stats.new : 0,
  }));

  const accessory = route.view === 'projects' && !isDetail
    ? { icon: Plus, label: 'مشروع جديد', onClick: openNewProject }
    : null;

  return (
    <div className="relative min-h-[100dvh] font-arabic text-ios-label antialiased">
      <div className="ios-ambient" aria-hidden="true" />

      <PullToRefresh onRefresh={refresh} disabled={accountOpen || form.open}>
        <main className="relative z-10 min-h-[100dvh] pb-[calc(7rem+env(safe-area-inset-bottom))]">
          {screen}
        </main>
      </PullToRefresh>

      <IosTabbar items={tabs} value={route.view} onChange={(view) => navigate(view)} accessory={accessory} />

      <IosActionSheet
        open={accountOpen}
        onClose={() => setAccountOpen(false)}
        header={(
          <div className="flex flex-col items-center pb-1">
            <AdminAvatar className="mb-2 h-14 w-14" />
            <p className="text-[17px] font-semibold text-ios-label">{user.display_name || 'المدير'}</p>
            <p className="text-[13px] text-ios-secondary" dir="ltr">{user.email}</p>
          </div>
        )}
        actions={[
          { label: theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن', icon: theme === 'dark' ? Sun : Moon, onClick: toggleTheme },
          ...(onAddPasskey ? [{ label: 'إضافة مفتاح مرور (Passkey)', icon: Fingerprint, onClick: onAddPasskey }] : []),
          { label: 'فتح الموقع', icon: ExternalLink, onClick: () => window.open('/', '_blank', 'noopener') },
          { label: 'تسجيل الخروج', icon: LogOut, destructive: true, onClick: onLogout },
        ]}
      />

      <ProjectFormSheet
        open={form.open}
        project={form.project}
        logoUrl={form.project ? data.logoUrls[form.project.logo_path] : null}
        onClose={() => setForm((current) => ({ ...current, open: false }))}
        onSave={data.saveProject}
        onSaved={(project) => {
          setForm({ open: false, project: null });
          navigate('projects', project.id);
        }}
      />
    </div>
  );
}
