import { useState } from 'react';
import { toast } from 'sonner';
import { ArrowDown, ArrowUp, ChevronDown, Link2, Plus, Star, Trash2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { iconFor, linkIconOptions } from '../../info/linkIcons';
import { useLinksEditor } from '../shared/useLinksEditor';
import {
  IosActivityIndicator,
  IosButton,
  IosCard,
  IosEmpty,
  IosFormSection,
  IosPicker,
  IosNavbar,
  IosSelect,
  IosSheet,
  IosSkeleton,
} from './ios-ui';
import { iosFieldClass } from './ios-utils';

const kindOptions = linkIconOptions.map(([kind, label]) => [kind, label]);

const roundButton = 'ios-press flex h-9 w-9 items-center justify-center rounded-full bg-ios-label/[0.06] disabled:opacity-30';

/** The icon tile doubles as the icon picker (native sheet on iOS). */
function IconPicker({ value, onChange }) {
  const kind = iconFor[value] ? value : 'link';
  const Icon = iconFor[kind];
  return (
    <IosSelect value={kind} onChange={onChange} options={kindOptions} aria-label="أيقونة الرابط" className="shrink-0">
      <span className="lg flex h-11 w-11 items-center justify-center rounded-[13px] text-[17px]">
        <Icon />
      </span>
      <span className="pointer-events-none absolute -bottom-1 -end-1 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-ios-primary text-ios-on-primary ring-2 ring-[rgb(var(--ios-card))]">
        <ChevronDown className="h-3 w-3" strokeWidth={3} />
      </span>
    </IosSelect>
  );
}

export function LinksScreen({ data, avatar }) {
  const editor = useLinksEditor(data);
  const [addOpen, setAddOpen] = useState(false);

  const handleSave = async () => {
    const result = await editor.save();
    if (result.ok) toast.success('تم حفظ الروابط');
    else toast.error(result.error);
  };

  const saveButton = (
    <button
      type="button"
      onClick={handleSave}
      disabled={data.linksSaving}
      className="ios-press flex h-11 items-center gap-2 rounded-full bg-ios-primary px-5 text-[16px] font-semibold text-ios-on-primary shadow-[0_8px_20px_-10px_rgb(0_0_0/0.5)] disabled:opacity-60"
    >
      {data.linksSaving && <IosActivityIndicator spinning size={16} className="text-ios-on-primary" />}
      حفظ
    </button>
  );

  return (
    <>
      <IosNavbar
        title="روابط البطاقة"
        subtitle="تظهر في info.abouminyar.ly"
        trailing={<>{saveButton}{avatar}</>}
      />

      {!data.loaded ? (
        <div className="grid gap-3 px-4">
          {[0, 1, 2].map((i) => <IosSkeleton key={i} className="h-[132px] rounded-[22px]" />)}
        </div>
      ) : data.infoLinks.length ? (
        <div className="grid gap-3 px-4">
          {data.infoLinks.map((link, index) => (
            <IosCard key={index} className="p-4">
              <div className="flex min-w-0 items-center gap-3">
                <IconPicker value={link.kind} onChange={(kind) => editor.update(index, 'kind', kind)} />
                <div className="min-w-0 flex-1">
                  <input
                    value={link.label || ''}
                    onChange={(event) => editor.update(index, 'label', event.target.value)}
                    aria-label="اسم الرابط"
                    dir="auto"
                    className="block w-full truncate bg-transparent text-right text-[17px] font-semibold leading-6 outline-none"
                  />
                  <input
                    value={link.url || ''}
                    onChange={(event) => editor.update(index, 'url', event.target.value)}
                    aria-label="الرابط"
                    dir="ltr"
                    inputMode="url"
                    autoCapitalize="none"
                    spellCheck={false}
                    className="block w-full truncate bg-transparent text-right text-[14px] leading-5 text-ios-secondary outline-none focus:text-left focus:text-ios-label"
                  />
                </div>
              </div>
              <div className="mt-3.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => editor.update(index, 'featured', !link.featured)}
                  aria-pressed={Boolean(link.featured)}
                  className={cn(
                    'ios-press inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[14px] font-semibold',
                    link.featured ? 'bg-ios-primary text-ios-on-primary' : 'bg-ios-label/[0.06] text-ios-secondary'
                  )}
                >
                  <Star className={cn('h-4 w-4', link.featured && 'fill-current')} strokeWidth={2} /> مميز
                </button>
                <div className="ms-auto flex items-center gap-2">
                  <button type="button" className={roundButton} onClick={() => editor.move(index, -1)} disabled={index === 0} aria-label="نقل للأعلى"><ArrowUp className="h-4 w-4" strokeWidth={2.2} /></button>
                  <button type="button" className={roundButton} onClick={() => editor.move(index, 1)} disabled={index === data.infoLinks.length - 1} aria-label="نقل للأسفل"><ArrowDown className="h-4 w-4" strokeWidth={2.2} /></button>
                  <button type="button" className={cn(roundButton, 'bg-ios-red/10 text-ios-red')} onClick={() => editor.remove(index)} aria-label="حذف الرابط"><Trash2 className="h-4 w-4" strokeWidth={2} /></button>
                </div>
              </div>
            </IosCard>
          ))}
          <IosButton variant="glass" onClick={() => setAddOpen(true)} className="mt-1 text-ios-primary">
            <Plus className="h-5 w-5" strokeWidth={2.3} /> إضافة رابط
          </IosButton>
        </div>
      ) : (
        <IosEmpty icon={Link2} title="لا توجد روابط" action={<IosButton onClick={() => setAddOpen(true)}><Plus className="h-5 w-5" /> إضافة رابط</IosButton>} />
      )}

      <IosSheet
        open={addOpen}
        onClose={() => { setAddOpen(false); editor.setError(''); }}
        title="رابط جديد"
        doneLabel="إضافة"
        onDone={() => editor.add() && setAddOpen(false)}
      >
        <IosFormSection footer="بعد الإضافة اضغط «حفظ» لنشر التغييرات.">
          <input dir="auto" placeholder="اسم الرابط" value={editor.draft.label} onChange={(e) => editor.setDraft((d) => ({ ...d, label: e.target.value }))} className={iosFieldClass} />
          <div className="ms-4 h-px bg-[color:var(--ios-separator)]" />
          <input placeholder="https://…" dir="ltr" inputMode="url" autoCapitalize="none" spellCheck={false} value={editor.draft.url} onChange={(e) => editor.setDraft((d) => ({ ...d, url: e.target.value }))} className={`${iosFieldClass} text-left`} />
          <div className="ms-4 h-px bg-[color:var(--ios-separator)]" />
          <div className="flex items-center justify-between gap-3 px-4 py-2.5">
            <span className="text-[17px]">الأيقونة</span>
            <IosPicker value={editor.draft.kind} onChange={(kind) => editor.setDraft((d) => ({ ...d, kind }))} options={kindOptions} aria-label="أيقونة الرابط" className="max-w-[60%]" />
          </div>
        </IosFormSection>
        {editor.error && <p role="alert" className="mx-4 mt-5 rounded-[18px] bg-ios-red/10 px-4 py-3 text-[15px] text-ios-red">{editor.error}</p>}
      </IosSheet>
    </>
  );
}
