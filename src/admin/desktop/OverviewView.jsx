import { useMemo, useState } from 'react';
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { ArrowLeft, FolderGit2, Inbox, Link2, Mail, TrendingDown, TrendingUp } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Skeleton } from '@/components/ui/skeleton';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { formatNumber, formatRelative, formatShortDate, messagesPerDay } from '../lib/format';
import { githubSlug } from '../lib/github';
import { ProjectLogo } from '../shared/ProjectLogo';
import { StatusBadge } from './MessagesView';

const chartConfig = {
  total: { label: 'كل الرسائل', color: 'hsl(var(--chart-1))' },
  new: { label: 'غير مقروءة', color: 'hsl(var(--chart-2))' },
};

const ranges = [
  ['90', '3 أشهر'],
  ['30', '30 يومًا'],
  ['7', '7 أيام'],
];

const countBetween = (messages, fromDays, toDays) => {
  const now = Date.now();
  return messages.filter((message) => {
    const age = (now - new Date(message.created_at).getTime()) / 86400000;
    return age >= fromDays && age < toDays;
  }).length;
};

function Trend({ current, previous }) {
  if (!previous && !current) return null;
  const change = previous ? Math.round(((current - previous) / previous) * 100) : 100;
  const up = change >= 0;
  const Icon = up ? TrendingUp : TrendingDown;
  return (
    <Badge variant="outline" className="flex gap-1 rounded-lg border-ios-tint/25 bg-ios-tint/[0.06] text-xs text-ios-tint" dir="ltr">
      <Icon className="size-3" />
      {up ? '+' : ''}{change}%
    </Badge>
  );
}

function SectionCards({ data }) {
  const { stats, messages, projects, infoLinks } = data;
  const thisWeek = countBetween(messages, 0, 7);
  const lastWeek = countBetween(messages, 7, 14);
  const featured = infoLinks.filter((link) => link.featured).length;

  const cards = [
    {
      label: 'رسائل غير مقروءة',
      value: stats.new,
      icon: Mail,
      footer: stats.new ? 'بانتظار ردّك' : 'لا شيء ينتظرك',
      attention: stats.new > 0,
      hint: `${formatNumber(stats.archived)} مؤرشفة`,
    },
    {
      label: 'إجمالي الرسائل',
      value: stats.total,
      icon: Inbox,
      trend: <Trend current={thisWeek} previous={lastWeek} />,
      footer: `${formatNumber(thisWeek)} هذا الأسبوع`,
      hint: 'مقارنة بالأسبوع الماضي',
    },
    {
      label: 'المشاريع',
      value: projects.length,
      icon: FolderGit2,
      footer: `${formatNumber(projects.filter((p) => p.github_url).length)} مربوطة بـ GitHub`,
      hint: `${formatNumber(projects.filter((p) => p.local_path).length)} لها مسار محلي`,
    },
    {
      label: 'روابط البطاقة',
      value: infoLinks.length,
      icon: Link2,
      footer: `${formatNumber(featured)} مميزة`,
      hint: 'تظهر في info.abouminyar.ly',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 px-4 *:shadow-sm @xl/main:grid-cols-2 @5xl/main:grid-cols-4 lg:px-6">
      {cards.map((card) => (
        <Card key={card.label} className="@container/card flex flex-col">
          <CardHeader className="relative">
            <CardDescription className="flex items-center gap-2">
              <card.icon className="size-4 text-ios-tint" strokeWidth={1.8} />
              {card.label}
            </CardDescription>
            <CardTitle className={`text-2xl font-semibold tabular-nums @[250px]/card:text-3xl ${card.attention ? 'text-ios-tint' : ''}`}>
              {data.loaded ? formatNumber(card.value) : <Skeleton className="h-8 w-16" />}
            </CardTitle>
            {card.trend && <div className="absolute end-4 top-4">{card.trend}</div>}
          </CardHeader>
          <CardFooter className="mt-auto flex-col items-start gap-1 border-t pt-4 text-sm">
            <div className={`line-clamp-1 font-medium ${card.attention ? 'text-ios-tint' : ''}`}>{card.footer}</div>
            <div className="text-muted-foreground">{card.hint}</div>
          </CardFooter>
        </Card>
      ))}
    </div>
  );
}

function MessagesChart({ messages }) {
  const [range, setRange] = useState('30');
  const chartData = useMemo(() => messagesPerDay(messages, Number(range)), [messages, range]);
  const total = chartData.reduce((sum, day) => sum + day.total, 0);

  return (
    <Card className="@container/card">
      <CardHeader className="relative">
        <CardTitle>الرسائل الواردة</CardTitle>
        <CardDescription>
          {formatNumber(total)} رسالة خلال آخر {ranges.find(([value]) => value === range)?.[1]}
        </CardDescription>
        <div className="absolute end-4 top-4">
          <ToggleGroup type="single" value={range} onValueChange={(value) => value && setRange(value)} variant="outline">
            {ranges.map(([value, label]) => (
              <ToggleGroupItem key={value} value={value} className="h-8 px-2.5 data-[state=on]:bg-ios-tint/10 data-[state=on]:text-ios-tint">
                {label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      </CardHeader>
      <CardContent className="px-2 pt-4 sm:px-6 sm:pt-6">
        <ChartContainer config={chartConfig} className="aspect-auto h-[250px] w-full" dir="ltr">
          <AreaChart data={chartData} margin={{ left: 0, right: 8 }}>
            <defs>
              <linearGradient id="fillTotal" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-total)" stopOpacity={0.6} />
                <stop offset="95%" stopColor="var(--color-total)" stopOpacity={0.05} />
              </linearGradient>
              <linearGradient id="fillNew" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-new)" stopOpacity={0.5} />
                <stop offset="95%" stopColor="var(--color-new)" stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} />
            <YAxis orientation="right" allowDecimals={false} width={28} tickLine={false} axisLine={false} tickMargin={4} />
            <XAxis
              dataKey="date"
              reversed
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              tickFormatter={formatShortDate}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent labelFormatter={formatShortDate} indicator="dot" />}
            />
            <Area dataKey="total" type="monotone" fill="url(#fillTotal)" stroke="var(--color-total)" strokeWidth={2} />
            <Area dataKey="new" type="monotone" fill="url(#fillNew)" stroke="var(--color-new)" strokeWidth={2} />
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

export function OverviewView({ data, onNavigate, onOpenMessage, onOpenProject }) {
  const recentMessages = data.messages.slice(0, 5);
  const recentProjects = data.projects.slice(0, 5);

  return (
    <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
      <SectionCards data={data} />
      <div className="px-4 lg:px-6">
        <MessagesChart messages={data.messages} />
      </div>
      <div className="grid gap-4 px-4 lg:grid-cols-2 lg:gap-6 lg:px-6">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div className="space-y-1.5">
              <CardTitle>أحدث الرسائل</CardTitle>
              <CardDescription>آخر ما وصل من نموذج التواصل</CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={() => onNavigate('messages')}>
              عرض الكل <ArrowLeft />
            </Button>
          </CardHeader>
          <CardContent className="space-y-1">
            {!data.loaded && [0, 1, 2].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
            {data.loaded && !recentMessages.length && (
              <p className="py-6 text-center text-sm text-muted-foreground">لا توجد رسائل بعد.</p>
            )}
            {recentMessages.map((message) => (
              <button
                key={message.id}
                type="button"
                onClick={() => onOpenMessage(message.id)}
                className="flex w-full items-center gap-3 rounded-lg p-2 text-start transition-colors hover:bg-muted"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{message.subject}</p>
                  <p className="truncate text-xs text-muted-foreground">{message.name} · {formatRelative(message.created_at)}</p>
                </div>
                <StatusBadge status={message.status} />
              </button>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div className="space-y-1.5">
              <CardTitle>المشاريع</CardTitle>
              <CardDescription>آخر ما سجّلته من مشاريع</CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={() => onNavigate('projects')}>
              عرض الكل <ArrowLeft />
            </Button>
          </CardHeader>
          <CardContent className="space-y-1">
            {!data.loaded && [0, 1, 2].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
            {data.loaded && data.projectsError && (
              <p className="py-6 text-center text-sm text-destructive">{data.projectsError}</p>
            )}
            {data.loaded && !data.projectsError && !recentProjects.length && (
              <p className="py-6 text-center text-sm text-muted-foreground">لم تسجّل أي مشروع بعد.</p>
            )}
            {recentProjects.map((project) => (
              <button
                key={project.id}
                type="button"
                onClick={() => onOpenProject(project.id)}
                className="flex w-full items-center gap-3 rounded-lg p-2 text-start transition-colors hover:bg-muted"
              >
                <ProjectLogo
                  project={project}
                  logoUrl={data.logoUrls[project.logo_path]}
                  className="h-9 w-9 rounded-lg"
                  fallbackClassName="border bg-muted text-xs text-muted-foreground"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{project.name}</p>
                  <p className="truncate text-xs text-muted-foreground" dir="ltr">{githubSlug(project.github_url) || project.local_path || '—'}</p>
                </div>
              </button>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
