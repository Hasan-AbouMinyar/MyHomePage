import { toast } from 'sonner';
import { ArrowDown, ArrowUp, Loader2, Plus, Save, Star, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { iconFor, linkIconOptions } from '../../info/linkIcons';
import { useLinksEditor } from '../shared/useLinksEditor';

function KindSelect({ value, onChange, className }) {
  return (
    <Select value={iconFor[value] ? value : 'link'} onValueChange={onChange}>
      <SelectTrigger className={cn('w-full', className)} aria-label="أيقونة الرابط"><SelectValue /></SelectTrigger>
      <SelectContent>
        {linkIconOptions.map(([kind, label]) => {
          const Icon = iconFor[kind];
          return (
            <SelectItem key={kind} value={kind}>
              <span className="flex items-center gap-2"><Icon className="size-3.5" /> {label}</span>
            </SelectItem>
          );
        })}
      </SelectContent>
    </Select>
  );
}

export function LinksView({ data }) {
  const editor = useLinksEditor(data);

  const handleSave = async () => {
    const result = await editor.save();
    if (result.ok) toast.success('تم حفظ الروابط');
  };

  return (
    <div className="flex flex-col gap-4 px-4 py-4 md:gap-6 md:py-6 lg:px-6">
      <Card>
        <CardHeader className="flex-row flex-wrap items-center justify-between gap-3 space-y-0">
          <div className="space-y-1.5">
            <CardTitle>روابط البطاقة الرقمية</CardTitle>
            <CardDescription>تظهر في info.abouminyar.ly. رتّبها واختر أيقونة كل رابط ثم احفظ.</CardDescription>
          </div>
          <Button onClick={handleSave} disabled={data.linksSaving}>
            {data.linksSaving ? <Loader2 className="animate-spin" /> : <Save />}
            حفظ الروابط
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          {editor.error && <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{editor.error}</p>}

          <div className="grid gap-2 rounded-xl bg-muted/60 p-3 @3xl/main:grid-cols-[1fr_1.4fr_180px_auto]">
            <Input value={editor.draft.label} onChange={(e) => editor.setDraft((d) => ({ ...d, label: e.target.value }))} placeholder="اسم الرابط" className="bg-background" />
            <Input value={editor.draft.url} onChange={(e) => editor.setDraft((d) => ({ ...d, url: e.target.value }))} placeholder="https://…" dir="ltr" className="bg-background text-left" />
            <KindSelect value={editor.draft.kind} onChange={(kind) => editor.setDraft((d) => ({ ...d, kind }))} className="bg-background" />
            <Button variant="outline" onClick={editor.add}><Plus /> إضافة</Button>
          </div>

          <div className="divide-y rounded-xl border">
            {data.infoLinks.map((link, index) => {
              const Icon = iconFor[link.kind] || iconFor.link;
              return (
                <div key={`${index}-${link.url}`} className="grid items-center gap-2 p-3 @3xl/main:grid-cols-[36px_1fr_1.4fr_180px_auto]">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted"><Icon /></div>
                  <Input value={link.label || ''} onChange={(e) => editor.update(index, 'label', e.target.value)} aria-label="اسم الرابط" />
                  <Input value={link.url || ''} onChange={(e) => editor.update(index, 'url', e.target.value)} aria-label="الرابط" dir="ltr" className="text-left" />
                  <KindSelect value={link.kind} onChange={(kind) => editor.update(index, 'kind', kind)} />
                  <div className="flex items-center gap-1">
                    <Button variant={link.featured ? 'secondary' : 'ghost'} size="icon" onClick={() => editor.update(index, 'featured', !link.featured)} aria-pressed={Boolean(link.featured)} title="رابط مميز">
                      <Star className={cn(link.featured && 'fill-amber-400 text-amber-500')} />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => editor.move(index, -1)} disabled={index === 0} aria-label="نقل للأعلى"><ArrowUp /></Button>
                    <Button variant="ghost" size="icon" onClick={() => editor.move(index, 1)} disabled={index === data.infoLinks.length - 1} aria-label="نقل للأسفل"><ArrowDown /></Button>
                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => editor.remove(index)} aria-label="حذف الرابط"><Trash2 /></Button>
                  </div>
                </div>
              );
            })}
            {!data.infoLinks.length && <p className="p-8 text-center text-sm text-muted-foreground">لا توجد روابط بعد.</p>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
