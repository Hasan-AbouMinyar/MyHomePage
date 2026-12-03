const dateTime = new Intl.DateTimeFormat('ar-LY', { dateStyle: 'medium', timeStyle: 'short' });
const dateOnly = new Intl.DateTimeFormat('ar-LY', { dateStyle: 'medium' });
const shortDate = new Intl.DateTimeFormat('ar-LY', { month: 'short', day: 'numeric' });
const relative = new Intl.RelativeTimeFormat('ar', { numeric: 'auto' });
const number = new Intl.NumberFormat('ar-LY');

export const formatDateTime = (value) => (value ? dateTime.format(new Date(value)) : '');
export const formatDate = (value) => (value ? dateOnly.format(new Date(value)) : '');
export const formatShortDate = (value) => (value ? shortDate.format(new Date(value)) : '');
export const formatNumber = (value) => number.format(value || 0);

export const formatRelative = (value) => {
  if (!value) return '';
  const seconds = Math.round((new Date(value).getTime() - Date.now()) / 1000);
  const steps = [
    ['year', 31536000],
    ['month', 2592000],
    ['week', 604800],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ];
  for (const [unit, size] of steps) {
    if (Math.abs(seconds) >= size) return relative.format(Math.round(seconds / size), unit);
  }
  return 'الآن';
};

export const initials = (value) => {
  const text = String(value || '').trim();
  if (!text) return '؟';
  const parts = text.split(/[\s@._-]+/).filter(Boolean);
  return (parts[0]?.[0] || '') + (parts[1]?.[0] || '');
};

export const STATUS_LABELS = {
  all: 'الكل',
  new: 'جديدة',
  read: 'مقروءة',
  archived: 'مؤرشفة',
};

/** Buckets message counts per day for the last `days` days (oldest first). */
export const messagesPerDay = (messages, days) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const buckets = new Map();
  for (let i = days - 1; i >= 0; i -= 1) {
    const day = new Date(today);
    day.setDate(today.getDate() - i);
    buckets.set(day.toDateString(), { date: day.toISOString(), total: 0, new: 0 });
  }
  messages.forEach((message) => {
    const day = new Date(message.created_at);
    day.setHours(0, 0, 0, 0);
    const bucket = buckets.get(day.toDateString());
    if (bucket) {
      bucket.total += 1;
      if (message.status === 'new') bucket.new += 1;
    }
  });
  return [...buckets.values()];
};
