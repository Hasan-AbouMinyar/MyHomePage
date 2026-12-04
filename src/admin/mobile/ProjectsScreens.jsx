import { useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Check, ChevronLeft, Code2, Copy, FolderGit2, FolderOpen, Pencil, Plus, Star, Trash2, Wand2 } from 'lucide-react';
import { FaGithub as Github } from 'react-icons/fa6';
import { formatDate, formatNumber, formatRelative } from '../lib/format';
import { fetchRepoInfo, githubSlug, projectRepos } from '../lib/github';
import { ProjectLogo } from '../shared/ProjectLogo';
import { ReadmeView } from '../shared/ReadmeView';
import { useCopy, vscodeLink } from '../shared/useCopy';
import { useProjectForm } from '../shared/useProjectForm';
import {
  IosActionSheet,
  IosActivityIndicator,
  IosButton,
  IosCard,
  IosEmpty,
  IosFormSection,
  IosGlassButton,
  IosNavButton,
  IosNavbar,
  IosSearch,
  IosSheet,
  IosSkeleton,
} from './ios-ui';
import { iosFieldClass } from './ios-utils';

export function ProjectsScreen({ data, avatar, navigate, onNew }) {
  const [query, setQuery] = useState('');
  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return data.projects;
    return data.projects.filter((project) =>
      [project.name, project.description, project.local_path, ...projectRepos(project)]
        .some((field) => String(field || '').toLowerCase().includes(needle))
    );
  }, [data.projects, query]);

  return (
    <>
      <IosNavbar title="مشاريعي" trailing={avatar}>
        <IosSearch value={query} onChange={setQuery} placeholder="بحث في المشاريع" className="mt-3" />
      </IosNavbar>

      {data.projectsError && <p className="mx-4 mb-3 rounded-[18px] bg-ios-red/10 px-4 py-3 text-[15px] leading-6 text-ios-red">{data.projectsError}</p>}

      {!data.loaded ? (
        <div className="grid gap-3 px-4">
          {[0, 1, 2].map((i) => <IosSkeleton key={i} className="h-[116px] rounded-[22px]" />)}
        </div>
      ) : visible.length ? (
        <div className="grid gap-3 px-4">
          {visible.map((project) => (
            <IosCard
              as="button"
              type="button"
              key={project.id}
              onClick={() => navigate('projects', project.id)}
              className="ios-press flex w-full min-w-0 items-start gap-3.5 p-4 text-start"
            >
              <ProjectLogo
                project={project}
                logoUrl={data.logoUrls[project.logo_path]}
                className="h-[60px] w-[60px] rounded-[16px]"
                fallbackClassName="bg-ios-fill text-lg text-ios-secondary shadow-[0_4px_12px_-4px_rgb(0_0_0/0.25)]"
              />
              <div className="min-w-0 flex-1">
                <div className="flex min-w-0 items-center gap-2">
                  <p className="min-w-0 flex-1 truncate text-[17px] font-semibold leading-6" dir="auto">{project.name}</p>
                  <ChevronLeft className="h-[18px] w-[18px] shrink-0 text-ios-secondary/70" strokeWidth={2.5} />
                </div>
                <p className="truncate text-right text-[13px] leading-5 text-ios-secondary" dir="ltr">
                  {project.github_url ? (
                    <>
                      <Github className="me-1 inline h-3.5 w-3.5 -translate-y-px align-middle" />
                      {githubSlug(project.github_url)}
                      {project.extra_repos?.length > 0 && ` +${project.extra_repos.length}`}
                    </>
                  ) : 'بدون مستودع'}
                </p>
                {project.description && (
                  <p dir="auto" className="mt-1.5 line-clamp-2 text-start text-[15px] leading-[21px] text-ios-label/80">{project.description}</p>
                )}
                {(project.local_path || project.created_at) && (
                  <div className="mt-2.5 flex min-w-0 flex-wrap items-center gap-1.5">
                    {project.local_path && (
                      <span className="inline-flex max-w-full items-center gap-1 rounded-full bg-ios-label/[0.06] px-2.5 py-1 text-[12px] font-medium text-ios-secondary">
                        <FolderOpen className="h-3.5 w-3.5 shrink-0" strokeWidth={2} /> على جهازي
                      </span>
                    )}
                    <span className="text-[12px] text-ios-secondary">أُضيف {formatRelative(project.created_at)}</span>
                  </div>
                )}
              </div>
            </IosCard>
          ))}
        </div>
      ) : !data.projectsError && (
        <IosEmpty
          icon={FolderGit2}
          title={query ? 'لا توجد نتائج' : 'لا توجد مشاريع'}
          text={query ? 'جرّب كلمة بحث أخرى.' : 'سجّل مشاريعك مع روابط GitHub لترى README والشعار من هنا.'}
          action={!query && <IosButton onClick={onNew}><Plus className="h-5 w-5" strokeWidth={2.3} /> مشروع جديد</IosButton>}
        />
      )}
    </>
  );
}

function InfoRow({ label, children }) {
  return (
    <div className="relative flex min-h-[48px] items-center gap-3 px-4 py-2.5 after:absolute after:bottom-0 after:end-0 after:start-4 after:h-px after:bg-[color:var(--ios-separator)] last:after:hidden">
      <span className="shrink-0 text-[15px] text-ios-secondary">{label}</span>
      <div className="min-w-0 flex-1 truncate text-end text-[15px] font-medium">{children}</div>
    </div>
  );
}

function QuickAction({ icon: Icon, label, onClick, href, active }) {
  const className = 'lg ios-press flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-[18px] py-3 text-[12px] font-semibold text-ios-primary';
  const content = (
    <>
      {active ? <Check className="h-[22px] w-[22px]" strokeWidth={2.2} /> : <Icon className="h-[22px] w-[22px]" strokeWidth={1.9} />}
      <span className="max-w-full truncate px-1">{label}</span>
    </>
  );
  return href
    ? <a href={href} className={className} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">{content}</a>
    : <button type="button" onClick={onClick} className={className}>{content}</button>;
}

export function ProjectDetail({ project, data, onBack, onEdit }) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [repo, setRepo] = useState(null);
  const { copied, copy } = useCopy();
  const vscode = vscodeLink(project.local_path);
  const repos = projectRepos(project);
  const [picked, setPicked] = useState(null);
  const activeRepo = repos.includes(picked) ? picked : repos[0] || null;

  useEffect(() => {
    let cancelled = false;
    setRepo(null);
    if (activeRepo) fetchRepoInfo(activeRepo).then((info) => !cancelled && setRepo(info)).catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [activeRepo]);

  const remove = async () => {
    const result = await data.deleteProject(project);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success('تم حذف المشروع');
    onBack();
  };

  return (
    <div className="duration-300 animate-in fade-in slide-in-from-left-6">
      <IosNavbar
        title={project.name}
        large={false}
        onBack={onBack}
        trailing={(
          <IosGlassButton onClick={onEdit} aria-label="تعديل" tint>
            <Pencil className="h-5 w-5" strokeWidth={1.9} />
          </IosGlassButton>
        )}
      />

      <div className="flex flex-col items-center px-6 pt-2 text-center">
        <ProjectLogo
          project={project}
          logoUrl={data.logoUrls[project.logo_path]}
          className="h-[104px] w-[104px] rounded-[26px]"
          fallbackClassName="bg-ios-fill text-3xl text-ios-secondary shadow-[0_16px_32px_-12px_rgb(0_0_0/0.35)]"
        />
        <h1 className="mt-5 max-w-full break-words text-[28px] font-bold leading-9" dir="auto">{project.name}</h1>
        {project.github_url && (
          <p className="mt-0.5 max-w-full truncate text-[15px] text-ios-secondary" dir="ltr">
            {repos.length > 1 ? `${repos.length} مستودعات` : githubSlug(project.github_url)}
          </p>
        )}
        {project.description && <p dir="auto" className="mt-3 max-w-full whitespace-pre-wrap break-words text-[16px] leading-7 text-ios-label/85">{project.description}</p>}
      </div>

      <div className="mt-6 flex gap-2.5 px-4">
        {activeRepo && <QuickAction icon={Github} label="GitHub" href={activeRepo} />}
        {project.local_path && <QuickAction icon={Copy} label={copied ? 'تم النسخ' : 'نسخ المسار'} active={Boolean(copied)} onClick={() => copy(project.local_path)} />}
        {vscode && <QuickAction icon={Code2} label="VS Code" href={vscode} />}
        <QuickAction icon={Pencil} label="تعديل" onClick={onEdit} />
      </div>

      <IosCard className="mx-4 mt-4 overflow-hidden">
        {repo?.language && <InfoRow label="اللغة">{repo.language}</InfoRow>}
        {repo && (
          <InfoRow label="النجوم">
            <span className="inline-flex items-center gap-1"><Star className="h-4 w-4 text-ios-secondary" /> {formatNumber(repo.stars)}</span>
          </InfoRow>
        )}
        {repo?.pushedAt && <InfoRow label="آخر تحديث">{formatRelative(repo.pushedAt)}</InfoRow>}
        <InfoRow label="أُضيف">{formatDate(project.created_at)}</InfoRow>
        {project.local_path && (
          <div className="px-4 py-3">
            <p className="flex items-center gap-1.5 text-[15px] text-ios-secondary"><FolderOpen className="h-4 w-4" strokeWidth={1.9} /> المسار على جهازي</p>
            <code className="mt-1.5 block break-all rounded-[12px] bg-ios-label/[0.05] px-3 py-2 text-left font-mono text-[13px] leading-5" dir="ltr">{project.local_path}</code>
          </div>
        )}
      </IosCard>

      {repos.length > 1 && (
        <div className="mt-4 flex gap-2 overflow-x-auto px-4 scrollbar-none" dir="ltr">
          {repos.map((url) => (
            <button
              key={url}
              type="button"
              onClick={() => setPicked(url)}
              className={`ios-press inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-semibold ${url === activeRepo ? 'bg-ios-primary text-white' : 'bg-ios-label/[0.06] text-ios-secondary'}`}
            >
              <Github className="h-3.5 w-3.5" /> {githubSlug(url)}
            </button>
          ))}
        </div>
      )}

      <p className="px-8 pb-2 pt-7 text-[13px] font-medium text-ios-secondary" dir="ltr">README.md{repos.length > 1 && ` · ${githubSlug(activeRepo)}`}</p>
      <IosCard className="mx-4 overflow-hidden p-5 [--readme-border:var(--ios-separator)] [--readme-code-bg:rgb(120_120_128/0.12)] [--readme-link:rgb(var(--ios-primary))]">
        <ReadmeView
          githubUrl={activeRepo}
          className="text-[15px]"
          renderLoading={() => (
            <div className="space-y-3">
              <IosSkeleton className="h-6 w-1/2" />
              <IosSkeleton className="h-3.5 w-full" />
              <IosSkeleton className="h-3.5 w-5/6" />
              <IosSkeleton className="h-28 w-full rounded-[14px]" />
            </div>
          )}
          renderEmpty={(text) => <p className="py-6 text-center text-[15px] leading-6 text-ios-secondary">{text}</p>}
        />
      </IosCard>

      <div className="px-4 pt-7">
        <IosButton variant="destructive" className="w-full" onClick={() => setConfirmOpen(true)}>
          <Trash2 className="h-5 w-5" strokeWidth={1.9} /> حذف المشروع
        </IosButton>
      </div>

      <IosActionSheet
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title={`حذف «${project.name}»؟`}
        message="المستودع على GitHub لن يتأثر."
        actions={[{ label: 'حذف المشروع', icon: Trash2, destructive: true, onClick: remove }]}
      />
    </div>
  );
}

export function ProjectFormSheet({ open, project, logoUrl, onClose, onSave, onSaved }) {
  const fileRef = useRef(null);
  const form = useProjectForm({ project, open, onSave });
  const previewUrl = form.logoPreview || (form.hasLogo ? logoUrl : null);

  const handleDone = async () => {
    const result = await form.submit();
    if (!result.ok) return;
    if (result.warning) toast.warning(result.warning);
    else toast.success(project ? 'تم حفظ التعديلات' : 'تمت إضافة المشروع');
    onSaved(result.project);
  };

  return (
    <IosSheet
      open={open}
      onClose={onClose}
      title={project ? 'تعديل المشروع' : 'مشروع جديد'}
      doneLabel={project ? 'حفظ' : 'إضافة'}
      doneBusy={form.saving}
      doneDisabled={form.saving || !form.values.name.trim()}
      onDone={handleDone}
    >
      <div className="flex flex-col items-center pt-2">
        <button type="button" onClick={() => fileRef.current?.click()} className="ios-press relative" aria-label="اختيار شعار">
          <ProjectLogo
            project={{ name: form.values.name, github_url: form.values.github_url }}
            logoUrl={previewUrl}
            className="h-[88px] w-[88px] rounded-[22px]"
            fallbackClassName="lg-card text-2xl text-ios-secondary shadow-[0_12px_28px_-12px_rgb(0_0_0/0.35)]"
          />
          <span className="lg absolute -bottom-1.5 -end-1.5 flex h-8 w-8 items-center justify-center rounded-full text-ios-primary">
            <Pencil className="h-4 w-4" strokeWidth={2.2} />
          </span>
        </button>
        <div className="mt-3 flex gap-2">
          <IosNavButton className="h-8 text-[15px]" onClick={() => fileRef.current?.click()}>
            {form.hasLogo ? 'تغيير الشعار' : 'إضافة شعار'}
          </IosNavButton>
          {form.hasLogo && <IosNavButton className="h-8 text-[15px] text-ios-red" onClick={form.clearLogo}>إزالة</IosNavButton>}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
          className="hidden"
          onChange={(event) => {
            form.pickLogo(event.target.files?.[0]);
            event.target.value = '';
          }}
        />
      </div>

      <IosFormSection header="GitHub" footer="بدون شعار تُستخدم صورة صاحب المستودع تلقائيًا. «جلب» يملأ الاسم والوصف من GitHub.">
        <div className="flex items-center gap-1 pe-2">
          <input
            dir="ltr"
            inputMode="url"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            placeholder="https://github.com/user/repo"
            value={form.values.github_url}
            onChange={form.setField('github_url')}
            onBlur={form.onGithubBlur}
            className={`${iosFieldClass} min-w-0 flex-1 text-left`}
          />
          <button
            type="button"
            onClick={form.importFromGithub}
            disabled={form.importing}
            className="ios-press inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-ios-primary/[0.12] px-3.5 text-[15px] font-semibold text-ios-primary disabled:opacity-50"
          >
            {form.importing ? <IosActivityIndicator spinning size={16} className="text-ios-primary" /> : <Wand2 className="h-4 w-4" strokeWidth={2} />}
            جلب
          </button>
        </div>
      </IosFormSection>

      <IosFormSection header="مستودعات إضافية" footer="اختياري. رابط في كل سطر، لما يكون المشروع مقسوم على أكثر من مستودع.">
        <textarea
          dir="ltr"
          rows={2}
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          placeholder="https://github.com/org/backend"
          value={form.values.extra_repos}
          onChange={form.setField('extra_repos')}
          className={`${iosFieldClass} resize-none text-left font-mono text-[15px] leading-6`}
        />
      </IosFormSection>

      <IosFormSection header="المشروع">
        <input dir="auto" placeholder="اسم المشروع" maxLength={120} value={form.values.name} onChange={form.setField('name')} className={iosFieldClass} />
        <div className="ms-4 h-px bg-[color:var(--ios-separator)]" />
        <textarea
          dir="auto"
          rows={4}
          maxLength={2000}
          placeholder="الوصف"
          value={form.values.description}
          onChange={form.setField('description')}
          className={`${iosFieldClass} resize-none leading-6`}
        />
      </IosFormSection>

      <IosFormSection header="على جهازي" footer="اختياري. من صفحة المشروع تقدر تنسخه أو تفتحه في VS Code.">
        <input
          dir="ltr"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          placeholder="/Users/me/Projects/my-app"
          maxLength={500}
          value={form.values.local_path}
          onChange={form.setField('local_path')}
          className={`${iosFieldClass} text-left font-mono text-[15px]`}
        />
      </IosFormSection>

      {form.error && <p role="alert" className="mx-4 mt-5 rounded-[18px] bg-ios-red/10 px-4 py-3 text-[15px] leading-6 text-ios-red">{form.error}</p>}
    </IosSheet>
  );
}
