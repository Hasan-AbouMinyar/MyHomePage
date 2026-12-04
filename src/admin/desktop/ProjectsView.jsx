import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Check, Code2, Copy, ExternalLink, FolderOpen, MoreHorizontal, Pencil, Plus, Search, Star, Trash2 } from 'lucide-react';
import { FaGithub as Github } from 'react-icons/fa6';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDate, formatNumber, formatRelative } from '../lib/format';
import { fetchRepoInfo, githubSlug, projectRepos } from '../lib/github';
import { ProjectLogo } from '../shared/ProjectLogo';
import { ReadmeView } from '../shared/ReadmeView';
import { useCopy, vscodeLink } from '../shared/useCopy';
import { ConfirmDialog } from './ConfirmDialog';

function LocalPath({ path }) {
  const { copied, copy } = useCopy();
  if (!path) return null;
  const vscode = vscodeLink(path);
  return (
    <div className="flex items-center gap-1 rounded-lg bg-muted px-2 py-1.5">
      <FolderOpen className="size-3.5 shrink-0 text-muted-foreground" />
      <code className="min-w-0 flex-1 truncate text-left font-mono text-xs" dir="ltr" title={path}>{path}</code>
      <Button
        variant="ghost"
        size="icon"
        className="h-6 w-6"
        aria-label="نسخ المسار"
        onClick={(event) => {
          event.stopPropagation();
          copy(path).then((ok) => ok || toast.error('تعذّر النسخ'));
        }}
      >
        {copied === path ? <Check className="text-emerald-600" /> : <Copy />}
      </Button>
      {vscode && (
        <Button variant="ghost" size="icon" className="h-6 w-6" asChild>
          <a href={vscode} aria-label="فتح في VS Code" onClick={(event) => event.stopPropagation()}><Code2 /></a>
        </Button>
      )}
    </div>
  );
}

function RepoStats({ githubUrl }) {
  const [info, setInfo] = useState(null);
  useEffect(() => {
    let cancelled = false;
    setInfo(null);
    if (githubUrl) fetchRepoInfo(githubUrl).then((value) => !cancelled && setInfo(value)).catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [githubUrl]);
  if (!info) return null;
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
      {info.language && <Badge variant="secondary">{info.language}</Badge>}
      <span className="flex items-center gap-1"><Star className="size-3.5" /> {formatNumber(info.stars)}</span>
      {info.pushedAt && <span>آخر تحديث {formatRelative(info.pushedAt)}</span>}
      {info.homepage && (
        <a href={info.homepage} target="_blank" rel="noreferrer" className="flex items-center gap-1 underline-offset-2 hover:underline">
          <ExternalLink className="size-3.5" /> الموقع
        </a>
      )}
    </div>
  );
}

function RepoSwitcher({ repos, active, onChange }) {
  if (repos.length < 2) return null;
  return (
    <div className="flex flex-wrap gap-1.5" dir="ltr">
      {repos.map((repo) => (
        <button
          key={repo}
          type="button"
          onClick={() => onChange(repo)}
          className={cn(
            'flex max-w-full items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition-colors',
            repo === active ? 'border-primary bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'
          )}
        >
          <Github className="size-3.5 shrink-0" />
          <span className="truncate">{githubSlug(repo)}</span>
        </button>
      ))}
    </div>
  );
}

function ProjectSheet({ project, logoUrl, open, onOpenChange, onEdit, onDelete }) {
  const repos = projectRepos(project);
  const [picked, setPicked] = useState(null);
  const activeRepo = repos.includes(picked) ? picked : repos[0] || null;
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="flex w-full flex-col gap-0 p-0 sm:max-w-2xl">
        {project && (
          <>
            <SheetHeader className="space-y-3 border-b p-6">
              <div className="flex items-center gap-4">
                <ProjectLogo project={project} logoUrl={logoUrl} className="h-14 w-14 rounded-2xl" fallbackClassName="border bg-muted text-muted-foreground" />
                <div className="min-w-0">
                  <SheetTitle className="truncate text-xl">{project.name}</SheetTitle>
                  <SheetDescription dir="ltr" className="truncate text-end">
                    {repos.length > 1 ? `${repos.length} مستودعات` : githubSlug(project.github_url) || 'بدون مستودع'}
                  </SheetDescription>
                </div>
              </div>
              {project.description && <p dir="auto" className="whitespace-pre-wrap text-start text-sm leading-7">{project.description}</p>}
              <RepoSwitcher repos={repos} active={activeRepo} onChange={setPicked} />
              <RepoStats githubUrl={activeRepo} />
              <LocalPath path={project.local_path} />
              <div className="flex flex-wrap gap-2">
                {activeRepo && (
                  <Button asChild size="sm">
                    <a href={activeRepo} target="_blank" rel="noreferrer"><Github /> فتح على GitHub</a>
                  </Button>
                )}
                <Button size="sm" variant="outline" onClick={onEdit}><Pencil /> تعديل</Button>
                <Button size="sm" variant="ghost" className="ms-auto text-destructive hover:text-destructive" onClick={onDelete}>
                  <Trash2 /> حذف
                </Button>
              </div>
            </SheetHeader>
            <div className="flex-1 overflow-y-auto p-6">
              <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground" dir="ltr">
                README.md{repos.length > 1 && ` · ${githubSlug(activeRepo)}`}
              </p>
              <ReadmeView
                githubUrl={activeRepo}
                renderLoading={() => (
                  <div className="space-y-3">
                    <Skeleton className="h-8 w-1/2" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                    <Skeleton className="h-40 w-full" />
                  </div>
                )}
                renderEmpty={(text) => (
                  <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">{text}</div>
                )}
              />
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

function ProjectCard({ project, logoUrl, onOpen, onEdit, onDelete }) {
  return (
    <Card
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(event) => (event.key === 'Enter' || event.key === ' ') && (event.preventDefault(), onOpen())}
      className="group flex cursor-pointer flex-col shadow-sm transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <CardHeader className="flex-row items-start gap-3 space-y-0">
        <ProjectLogo project={project} logoUrl={logoUrl} className="h-11 w-11 rounded-xl" fallbackClassName="border bg-muted text-sm text-muted-foreground" />
        <div className="min-w-0 flex-1 space-y-1">
          <CardTitle className="truncate text-base">{project.name}</CardTitle>
          <CardDescription className="flex items-center justify-end gap-1 truncate" dir="ltr">
            {project.github_url ? (
              <>
                <Github className="size-3.5 shrink-0" />
                <span className="truncate">{githubSlug(project.github_url)}</span>
                {project.extra_repos?.length > 0 && (
                  <Badge variant="secondary" className="shrink-0 px-1.5 py-0 text-[11px]">+{project.extra_repos.length}</Badge>
                )}
              </>
            ) : 'بدون مستودع'}
          </CardDescription>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="-me-2 -mt-1 h-8 w-8 shrink-0" onClick={(event) => event.stopPropagation()} aria-label="إجراءات">
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" onClick={(event) => event.stopPropagation()}>
            {project.github_url && (
              <DropdownMenuItem asChild>
                <a href={project.github_url} target="_blank" rel="noreferrer"><Github /> فتح على GitHub</a>
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onSelect={onEdit}><Pencil /> تعديل</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive focus:text-destructive" onSelect={onDelete}><Trash2 /> حذف</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent className="flex-1">
        <p dir="auto" className="line-clamp-3 text-start text-sm leading-6 text-muted-foreground">
          {project.description || 'لا يوجد وصف.'}
        </p>
      </CardContent>
      <CardFooter className="flex-col items-stretch gap-3">
        <LocalPath path={project.local_path} />
        <p className="text-xs text-muted-foreground">أُضيف {formatDate(project.created_at)}</p>
      </CardFooter>
    </Card>
  );
}

export function ProjectsView({ data, openId, onOpen, onClose, onNew, onEdit }) {
  const [query, setQuery] = useState('');
  const [pendingDelete, setPendingDelete] = useState(null);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return data.projects;
    return data.projects.filter((project) =>
      [project.name, project.description, project.local_path, ...projectRepos(project)]
        .some((field) => String(field || '').toLowerCase().includes(needle))
    );
  }, [data.projects, query]);

  const openProject = data.projects.find((project) => project.id === openId) || null;

  const confirmDelete = async () => {
    const project = pendingDelete;
    const result = await data.deleteProject(project);
    setPendingDelete(null);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success('تم حذف المشروع');
    if (project.id === openId) onClose();
  };

  return (
    <div className="flex flex-col gap-4 px-4 py-4 md:py-6 lg:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ابحث في المشاريع…" className="ps-9" />
        </div>
        <Button onClick={onNew}><Plus /> مشروع جديد</Button>
      </div>

      {data.projectsError && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">{data.projectsError}</p>
      )}

      {!data.loaded ? (
        <div className="grid gap-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-3">
          {[0, 1, 2].map((i) => <Skeleton key={i} className="h-56 rounded-xl" />)}
        </div>
      ) : filtered.length ? (
        <div className="grid gap-6 @xl/main:grid-cols-2 @5xl/main:grid-cols-3">
          {filtered.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              logoUrl={data.logoUrls[project.logo_path]}
              onOpen={() => onOpen(project.id)}
              onEdit={() => onEdit(project)}
              onDelete={() => setPendingDelete(project)}
            />
          ))}
        </div>
      ) : !data.projectsError && (
        <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed px-6 py-16 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-muted"><Github className="size-6" /></div>
          <div>
            <p className="font-semibold">{query ? 'لا توجد نتائج' : 'سجّل مشروعك الأول'}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {query ? 'جرّب كلمة بحث أخرى.' : 'أضف رابط GitHub لترى الشعار وملف README مباشرة من لوحتك.'}
            </p>
          </div>
          {!query && <Button onClick={onNew}><Plus /> مشروع جديد</Button>}
        </div>
      )}

      <ProjectSheet
        project={openProject}
        logoUrl={openProject ? data.logoUrls[openProject.logo_path] : null}
        open={Boolean(openProject)}
        onOpenChange={(open) => !open && onClose()}
        onEdit={() => onEdit(openProject)}
        onDelete={() => setPendingDelete(openProject)}
      />
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => !open && setPendingDelete(null)}
        title={`حذف «${pendingDelete?.name || ''}»؟`}
        description="سيُحذف المشروع وشعاره من لوحتك. المستودع على GitHub لن يتأثر."
        busy={Boolean(data.busyId)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
