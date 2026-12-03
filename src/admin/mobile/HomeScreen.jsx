import { useMemo } from 'react';
import { Area, AreaChart, ResponsiveContainer } from 'recharts';
import { FolderGit2, Inbox, Link2, Mail } from 'lucide-react';
import { formatNumber, formatRelative, messagesPerDay } from '../lib/format';
import { githubSlug } from '../lib/github';
import { ProjectLogo } from '../shared/ProjectLogo';
import {
  IosCard,
  IosList,
  IosListItem,
  IosMonogram,
  IosNavButton,
  IosNavbar,
  IosSectionHeader,
  IosSkeleton,
  IosSkeletonList,
} from './ios-ui';

const tiles = [
  { key: 'new', label: 'غير مقروءة', icon: Mail, view: 'messages' },
  { key: 'total', label: 'كل الرسائل', icon: Inbox, view: 'messages' },
  { key: 'projects', label: 'المشاريع', icon: FolderGit2, view: 'projects' },
  { key: 'links', label: 'روابط البطاقة', icon: Link2, view: 'links' },
];

const greeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return 'صباح الخير';
  if (hour < 18) return 'مساء الخير';
  return 'مساء النور';
};

// 3-day moving average so a sparse inbox reads as a trend, not spikes.
const smooth = (days) =>
  days.map((day, i) => {
    const window = days.slice(Math.max(0, i - 2), i + 1);
    return { ...day, avg: window.reduce((sum, d) => sum + d.total, 0) / window.length };
  });

export function HomeScreen({ data, avatar, navigate, user }) {
  const chart = useMemo(() => smooth(messagesPerDay(data.messages, 30)), [data.messages]);
  const monthTotal = chart.reduce((sum, day) => sum + day.total, 0);
  const values = { ...data.stats, projects: data.projects.length, links: data.infoLinks.length };
  const firstName = (user.display_name || '').split(' ')[0];
  const subtitle = `${greeting()}${firstName && !firstName.includes('@') ? ` يا ${firstName}` : ''}`;

  return (
    <>
      <IosNavbar title="الرئيسية" subtitle={subtitle} trailing={avatar} />

      <div className="grid grid-cols-2 gap-3 px-4 pt-2">
        {tiles.map((tile) => (
          <IosCard
            as="button"
            type="button"
            key={tile.key}
            onClick={() => navigate(tile.view)}
            className="ios-press flex min-w-0 flex-col items-start p-4 text-start"
          >
            <span className={"flex h-9 w-9 items-center justify-center rounded-[11px] bg-ios-label/[0.06] text-ios-label"}>
              <tile.icon className="h-[19px] w-[19px]" strokeWidth={2.1} />
            </span>
            {data.loaded ? (
              <p className="mt-3 text-[30px] font-semibold leading-9 tracking-tight tabular-nums">{formatNumber(values[tile.key])}</p>
            ) : (
              <IosSkeleton className="mt-4 h-7 w-12" />
            )}
            <p className="w-full truncate text-[14px] font-medium text-ios-secondary">{tile.label}</p>
          </IosCard>
        ))}
      </div>

      <div className="px-4 pt-3">
        <IosCard className="overflow-hidden">
          <div className="flex items-start justify-between gap-3 px-4 pt-4">
            <div className="min-w-0">
              <p className="text-[15px] font-semibold">نشاط الرسائل</p>
              <p className="text-[13px] text-ios-secondary">آخر 30 يومًا</p>
            </div>
            <p className="text-[28px] font-bold leading-8 tabular-nums text-ios-primary">{formatNumber(monthTotal)}</p>
          </div>
          <div className="mt-1 h-24" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chart} margin={{ top: 10, bottom: 6, left: 0, right: 0 }}>
                <defs>
                  <linearGradient id="iosFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgb(var(--ios-primary))" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="rgb(var(--ios-primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area dataKey="avg" type="monotone" stroke="rgb(var(--ios-primary))" strokeWidth={2.5} fill="url(#iosFill)" isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </IosCard>
      </div>

      <IosSectionHeader action={<IosNavButton onClick={() => navigate('messages')} className="h-8 text-[15px]">عرض الكل</IosNavButton>}>
        أحدث الرسائل
      </IosSectionHeader>
      {!data.loaded ? <IosSkeletonList rows={3} /> : data.messages.length ? (
        <IosList>
          {data.messages.slice(0, 4).map((message) => (
            <IosListItem
              key={message.id}
              onClick={() => navigate('messages', message.id)}
              media={(
                <span className="relative">
                  <IosMonogram name={message.name} />
                  {message.status === 'new' && <span className="absolute -end-0.5 -top-0.5 h-3 w-3 rounded-full bg-ios-primary ring-2 ring-[rgb(var(--ios-card))]" />}
                </span>
              )}
              title={<span dir="auto" className={message.status === 'new' ? 'font-semibold' : ''}>{message.name}</span>}
              after={formatRelative(message.created_at)}
              subtitle={<span dir="auto">{message.subject}</span>}
            />
          ))}
        </IosList>
      ) : (
        <p className="px-5 text-[15px] text-ios-secondary">لا توجد رسائل بعد.</p>
      )}

      <IosSectionHeader action={<IosNavButton onClick={() => navigate('projects')} className="h-8 text-[15px]">عرض الكل</IosNavButton>}>
        المشاريع
      </IosSectionHeader>
      {!data.loaded ? (
        <div className="flex gap-3 px-4">
          {[0, 1].map((i) => <IosSkeleton key={i} className="h-36 w-40 rounded-[22px]" />)}
        </div>
      ) : data.projects.length ? (
        <div className="-my-3 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 py-3 scrollbar-none">
          {data.projects.slice(0, 10).map((project) => (
            <IosCard
              as="button"
              type="button"
              key={project.id}
              onClick={() => navigate('projects', project.id)}
              className="ios-press flex w-[9.5rem] shrink-0 snap-start flex-col items-start p-3.5 text-start"
            >
              <ProjectLogo project={project} logoUrl={data.logoUrls[project.logo_path]} className="h-12 w-12 rounded-[14px] shadow-sm" fallbackClassName="bg-ios-fill text-ios-secondary" />
              <p className="mt-3 w-full truncate text-[15px] font-semibold" dir="auto">{project.name}</p>
              <p className="w-full truncate text-right text-[12px] text-ios-secondary" dir="ltr">{githubSlug(project.github_url) || '—'}</p>
            </IosCard>
          ))}
        </div>
      ) : (
        <p className="px-5 text-[15px] text-ios-secondary">{data.projectsError || 'لم تسجّل أي مشروع بعد.'}</p>
      )}
    </>
  );
}
