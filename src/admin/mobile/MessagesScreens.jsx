import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Archive, Inbox, MailOpen, Reply, Trash2 } from 'lucide-react';
import { STATUS_LABELS, formatDateTime, formatNumber, formatRelative } from '../lib/format';
import {
  IosActionSheet,
  IosButton,
  IosCard,
  IosEmpty,
  IosGlassButton,
  IosList,
  IosListItem,
  IosMonogram,
  IosNavbar,
  IosSearch,
  IosSegmented,
  IosSkeletonList,
} from './ios-ui';

const statusTint = {
  new: 'bg-ios-primary/[0.14] text-ios-primary',
  read: 'bg-ios-label/[0.07] text-ios-secondary',
  archived: 'bg-ios-label/[0.07] text-ios-secondary',
};

export function MessagesScreen({ data, avatar, navigate }) {
  const [status, setStatus] = useState('all');
  const [query, setQuery] = useState('');

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return data.messages.filter((message) =>
      (status === 'all' || message.status === status)
      && (!needle || [message.name, message.email, message.subject, message.message]
        .some((field) => String(field || '').toLowerCase().includes(needle)))
    );
  }, [data.messages, status, query]);

  return (
    <>
      <IosNavbar title="الرسائل" trailing={avatar}>
        <IosSearch value={query} onChange={setQuery} placeholder="بحث في الرسائل" className="mt-3" />
        <IosSegmented
          className="mt-3"
          value={status}
          onChange={setStatus}
          options={['all', 'new', 'read', 'archived'].map((key) => ({
            value: key,
            label: STATUS_LABELS[key],
            badge: key === 'new' && data.stats.new ? formatNumber(data.stats.new) : null,
          }))}
        />
      </IosNavbar>

      {data.error && <p className="mx-4 mb-3 rounded-[18px] bg-ios-red/10 px-4 py-3 text-[15px] text-ios-red">{data.error}</p>}

      {!data.loaded ? <IosSkeletonList rows={6} /> : visible.length ? (
        <>
          <p className="px-5 pb-2 text-[13px] font-medium text-ios-secondary">{formatNumber(visible.length)} رسالة</p>
          <IosList>
            {visible.map((message) => (
              <IosListItem
                key={message.id}
                onClick={() => navigate('messages', message.id)}
                className="items-start"
                media={(
                  <span className="relative mt-0.5">
                    <IosMonogram name={message.name} />
                    {message.status === 'new' && <span className="absolute -end-0.5 -top-0.5 h-3 w-3 rounded-full bg-ios-primary ring-2 ring-[rgb(var(--ios-card))]" />}
                  </span>
                )}
                title={<span dir="auto" className={message.status === 'new' ? 'font-semibold' : 'font-medium'}>{message.name}</span>}
                after={formatRelative(message.created_at)}
                subtitle={<span dir="auto" className="text-ios-label">{message.subject}</span>}
                footer={<p dir="auto" className="mt-0.5 line-clamp-2 text-start text-[14px] leading-5 text-ios-secondary">{message.message}</p>}
              />
            ))}
          </IosList>
        </>
      ) : (
        <IosEmpty icon={Inbox} title={query ? 'لا توجد نتائج' : 'لا توجد رسائل'} text={query ? 'جرّب كلمة بحث أخرى.' : 'ستظهر هنا رسائل نموذج التواصل.'} />
      )}
    </>
  );
}

export function MessageDetail({ message, data, onBack }) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const busy = Boolean(data.busyId);

  const setStatus = async (status) => {
    const result = await data.setMessageStatus(message.id, status);
    if (!result.ok) toast.error(result.error);
    else toast.success(status === 'archived' ? 'تمت الأرشفة' : 'تم التعيين كمقروءة');
  };

  const remove = async () => {
    const result = await data.deleteMessage(message.id);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success('تم حذف الرسالة');
    onBack();
  };

  const reply = () => window.location.assign(`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`);

  return (
    <div className="duration-300 animate-in fade-in slide-in-from-left-6">
      <IosNavbar
        title={message.name}
        large={false}
        onBack={onBack}
        trailing={(
          <>
            {message.status !== 'archived' && (
              <IosGlassButton onClick={() => setStatus('archived')} disabled={busy} aria-label="أرشفة">
                <Archive className="h-5 w-5" strokeWidth={1.9} />
              </IosGlassButton>
            )}
            <IosGlassButton onClick={() => setConfirmOpen(true)} aria-label="حذف" className="text-ios-red">
              <Trash2 className="h-5 w-5" strokeWidth={1.9} />
            </IosGlassButton>
          </>
        )}
      />

      <div className="px-4 pt-2">
        <div className="flex items-center gap-3 px-1">
          <IosMonogram name={message.name} className="h-14 w-14 text-[19px]" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[19px] font-semibold" dir="auto">{message.name}</p>
            <p className="truncate text-right text-[14px] text-ios-secondary" dir="ltr">{message.email}</p>
          </div>
        </div>

        <h1 className="mt-5 break-words px-1 text-[26px] font-bold leading-9" dir="auto">{message.subject}</h1>
        <div className="mt-2 flex flex-wrap items-center gap-2 px-1">
          <span className={`rounded-full px-2.5 py-0.5 text-[13px] font-semibold ${statusTint[message.status]}`}>
            {STATUS_LABELS[message.status]}
          </span>
          <span className="text-[13px] text-ios-secondary">{formatDateTime(message.created_at)}</span>
        </div>

        <IosCard className="mt-5 p-5">
          <p className="whitespace-pre-wrap break-words text-start text-[17px] leading-8" dir="auto">{message.message}</p>
        </IosCard>

        <div className="mt-5 flex gap-3">
          <IosButton className="flex-1" onClick={reply}>
            <Reply className="h-5 w-5" strokeWidth={2} /> رد بالبريد
          </IosButton>
          {message.status !== 'read' && (
            <IosButton variant="glass" className="flex-1 text-ios-primary" disabled={busy} onClick={() => setStatus('read')}>
              <MailOpen className="h-5 w-5" strokeWidth={2} /> مقروءة
            </IosButton>
          )}
        </div>
      </div>

      <IosActionSheet
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="حذف الرسالة نهائيًا؟"
        message="لا يمكن التراجع عن هذا الإجراء."
        actions={[{ label: 'حذف الرسالة', icon: Trash2, destructive: true, onClick: remove }]}
      />
    </div>
  );
}
