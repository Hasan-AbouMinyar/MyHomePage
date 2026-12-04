import { useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import { NAV_ITEMS, useHashRoute } from '../lib/nav';
import { AppSidebar } from './AppSidebar';
import { LinksView } from './LinksView';
import { MessagesView } from './MessagesView';
import { OverviewView } from './OverviewView';
import { ProjectDialog } from './ProjectDialog';
import { ProjectsView } from './ProjectsView';
import { SiteHeader } from './SiteHeader';

export function DesktopDashboard({ data, user, onLogout, onAddPasskey, theme, toggleTheme }) {
  const [route, navigate] = useHashRoute();
  const [dialog, setDialog] = useState({ open: false, project: null });
  const title = NAV_ITEMS.find((item) => item.key === route.view)?.title;

  const openNewProject = () => setDialog({ open: true, project: null });
  const openEditProject = (project) => setDialog({ open: true, project });

  return (
    <SidebarProvider>
      <AppSidebar
        variant="inset"
        view={route.view}
        onNavigate={(view) => navigate(view)}
        counts={{ messages: data.stats.new, projects: data.projects.length }}
        user={user}
        theme={theme}
        toggleTheme={toggleTheme}
        onLogout={onLogout}
        onAddPasskey={onAddPasskey}
        onNewProject={openNewProject}
      />
      <SidebarInset className="dark:md:border dark:md:border-white/10">
        <SiteHeader title={title} loading={data.loading} onRefresh={data.refresh}>
          <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label="تبديل الوضع">
            {theme === 'dark' ? <Sun /> : <Moon />}
          </Button>
        </SiteHeader>
        <div className="flex flex-1 flex-col">
          <div className="@container/main mx-auto flex w-full max-w-[1400px] flex-1 flex-col gap-2">
            {route.view === 'overview' && (
              <OverviewView
                data={data}
                onNavigate={navigate}
                onOpenMessage={(id) => navigate('messages', id)}
                onOpenProject={(id) => navigate('projects', id)}
              />
            )}
            {route.view === 'messages' && (
              <MessagesView data={data} openId={route.id} onOpen={(id) => navigate('messages', id)} onClose={() => navigate('messages')} />
            )}
            {route.view === 'projects' && (
              <ProjectsView
                data={data}
                openId={route.id}
                onOpen={(id) => navigate('projects', id)}
                onClose={() => navigate('projects')}
                onNew={openNewProject}
                onEdit={openEditProject}
              />
            )}
            {route.view === 'links' && <LinksView data={data} />}
          </div>
        </div>
      </SidebarInset>

      <ProjectDialog
        open={dialog.open}
        onOpenChange={(open) => setDialog((current) => ({ ...current, open }))}
        project={dialog.project}
        logoUrl={dialog.project ? data.logoUrls[dialog.project.logo_path] : null}
        onSave={data.saveProject}
        onSaved={(project) => navigate('projects', project.id)}
      />
    </SidebarProvider>
  );
}
