import { useRef } from 'react';
import { toast } from 'sonner';
import { ImagePlus, Loader2, Wand2, X } from 'lucide-react';
import { FaGithub as Github } from 'react-icons/fa6';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ProjectLogo } from '../shared/ProjectLogo';
import { useProjectForm } from '../shared/useProjectForm';

export function ProjectDialog({ open, onOpenChange, project, logoUrl, onSave, onSaved }) {
  const fileRef = useRef(null);
  const form = useProjectForm({ project, open, onSave });

  const handleSubmit = async (event) => {
    const result = await form.submit(event);
    if (!result.ok) return;
    if (result.warning) toast.warning(result.warning);
    else toast.success(project ? 'تم حفظ التعديلات' : 'تمت إضافة المشروع');
    onOpenChange(false);
    onSaved?.(result.project);
  };

  const previewUrl = form.logoPreview || (form.hasLogo ? logoUrl : null);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-xl">
        <form onSubmit={handleSubmit} className="grid gap-5">
          <DialogHeader>
            <DialogTitle>{project ? 'تعديل المشروع' : 'مشروع جديد'}</DialogTitle>
            <DialogDescription>المشاريع خاصة بك ولا تظهر لأي زائر.</DialogDescription>
          </DialogHeader>

          <div className="grid gap-2">
            <Label htmlFor="project-github">رابط GitHub</Label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Github className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="project-github"
                  dir="ltr"
                  inputMode="url"
                  placeholder="https://github.com/user/repo"
                  value={form.values.github_url}
                  onChange={form.setField('github_url')}
                  onBlur={form.onGithubBlur}
                  className="ps-9 text-left"
                />
              </div>
              <Button type="button" variant="outline" onClick={form.importFromGithub} disabled={form.importing} title="جلب الاسم والوصف من GitHub">
                {form.importing ? <Loader2 className="animate-spin" /> : <Wand2 />}
                جلب
              </Button>
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="project-extra-repos">
              مستودعات إضافية <span className="font-normal text-muted-foreground">(اختياري، رابط في كل سطر)</span>
            </Label>
            <Textarea
              id="project-extra-repos"
              dir="ltr"
              rows={2}
              placeholder={'https://github.com/org/backend\nhttps://github.com/org/frontend'}
              value={form.values.extra_repos}
              onChange={form.setField('extra_repos')}
              className="text-left font-mono text-[13px]"
            />
            <p className="text-xs text-muted-foreground">لما يكون المشروع مقسوم على أكثر من مستودع (Backend وFrontend مثلًا).</p>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="project-name">اسم المشروع</Label>
            <Input id="project-name" dir="auto" required maxLength={120} value={form.values.name} onChange={form.setField('name')} />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="project-description">الوصف</Label>
            <Textarea
              id="project-description"
              dir="auto"
              rows={4}
              maxLength={2000}
              placeholder="ماذا يفعل المشروع؟ ما التقنيات المستخدمة؟"
              value={form.values.description}
              onChange={form.setField('description')}
            />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="project-path">
              مسار المشروع على جهازي <span className="font-normal text-muted-foreground">(اختياري)</span>
            </Label>
            <Input
              id="project-path"
              dir="ltr"
              maxLength={500}
              placeholder="/Users/me/Projects/my-app"
              value={form.values.local_path}
              onChange={form.setField('local_path')}
              className="text-left font-mono text-[13px]"
            />
          </div>

          <div className="grid gap-2">
            <Label>
              الشعار <span className="font-normal text-muted-foreground">(اختياري، حتى 1MB)</span>
            </Label>
            <div className="flex items-center gap-3 rounded-xl border border-dashed p-3">
              <ProjectLogo
                project={{ name: form.values.name, github_url: form.values.github_url }}
                logoUrl={previewUrl}
                className="h-14 w-14 rounded-xl"
                fallbackClassName="border bg-muted text-muted-foreground"
              />
              <div className="flex-1 text-xs leading-5 text-muted-foreground">
                بدون شعار تُستخدم صورة صاحب المستودع من GitHub تلقائيًا.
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
              {form.hasLogo && (
                <Button type="button" variant="ghost" size="icon" onClick={form.clearLogo} aria-label="إزالة الشعار">
                  <X />
                </Button>
              )}
              <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
                <ImagePlus /> {form.hasLogo ? 'تغيير' : 'رفع'}
              </Button>
            </div>
          </div>

          {form.error && <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{form.error}</p>}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>إلغاء</Button>
            <Button type="submit" disabled={form.saving}>
              {form.saving && <Loader2 className="animate-spin" />}
              {project ? 'حفظ' : 'إضافة المشروع'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
