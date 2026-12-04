// Development-only fake backend used by `/admin?demo` so the dashboard can be
// previewed and screenshotted without signing in. It is loaded with a dynamic
// import behind `import.meta.env.DEV`, so it never ships in the production build.
const daysAgo = (days, hours = 10) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hours, 15, 0, 0);
  return date.toISOString();
};

const senders = [
  ['أحمد سالم', 'ahmed@example.com', 'طلب تطوير نظام ERP لشركة توزيع'],
  ['Sara Ben Ali', 'sara@example.com', 'Freelance backend role'],
  ['محمد الفيتوري', 'mohamed@example.com', 'استفسار عن ربط API الدفع'],
  ['Laila Omar', 'laila@example.com', 'Collaboration on a SaaS MVP'],
  ['خالد التاجوري', 'khaled@example.com', 'صيانة مشروع Laravel قائم'],
  ['Noor Hassan', 'noor@example.com', 'Speaking invitation'],
  ['يوسف المصراتي', 'yousef@example.com', 'عرض سعر لموقع شركة'],
];

let messages = Array.from({ length: 34 }, (_, index) => {
  const [name, email, subject] = senders[index % senders.length];
  const status = index < 5 ? 'new' : index % 4 === 0 ? 'archived' : 'read';
  return {
    id: `demo-msg-${index}`,
    name,
    email,
    subject,
    message: 'السلام عليكم، اطلعت على أعمالك وأرغب في مناقشة مشروع جديد. هل يمكننا ترتيب مكالمة قصيرة هذا الأسبوع لمناقشة التفاصيل والجدول الزمني؟',
    status,
    source: 'portfolio',
    created_at: daysAgo(Math.floor(index * 2.4) + (index % 3), 9 + (index % 8)),
  };
});

let links = [
  { label: 'الموقع الرسمي', url: 'https://abouminyar.ly', kind: 'website', featured: true },
  { label: 'GitHub', url: 'https://github.com/Hasan-AbouMinyar', kind: 'github', featured: true },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/', kind: 'linkedin', featured: true },
  { label: 'Instagram', url: 'https://www.instagram.com/', kind: 'instagram', featured: false },
];

let projects = [
  {
    id: 'demo-p1',
    name: 'Vite',
    github_url: 'https://github.com/vitejs/vite',
    description: 'أداة البناء التي يعتمد عليها موقعي الشخصي. أراجعها لمتابعة التحديثات.',
    local_path: '~/Developer/oss/vite',
    logo_path: null,
    created_at: daysAgo(3),
  },
  {
    id: 'demo-p2',
    name: 'Supabase',
    github_url: 'https://github.com/supabase/supabase',
    description: 'قاعدة البيانات والتخزين لنموذج التواصل ولوحة التحكم.',
    local_path: null,
    logo_path: null,
    created_at: daysAgo(12),
  },
  {
    id: 'demo-p3',
    name: 'نظام الموارد البشرية',
    github_url: 'https://github.com/Hasan-AbouMinyar/private-hr-system',
    extra_repos: ['https://github.com/Hasan-AbouMinyar/private-hr-system-frontend'],
    description: 'نظام ERP داخلي (مستودع خاص) مع صلاحيات RBAC وسجل تدقيق.',
    local_path: '/Users/me/Projects/hr-system',
    logo_path: null,
    created_at: daysAgo(30),
  },
  {
    id: 'demo-p4',
    name: 'shadcn/ui',
    github_url: 'https://github.com/shadcn-ui/ui',
    description: 'مكتبة المكونات المستخدمة في لوحة التحكم الجديدة.',
    local_path: null,
    logo_path: null,
    created_at: daysAgo(45),
  },
];

const wait = (value) => new Promise((resolve) => setTimeout(() => resolve(value), 250));

export const demoSession = {
  access_token: 'demo',
  user: { id: 'demo-user', email: 'demo@abouminyar.ly' },
  admin_profile: { id: 'demo-user', email: 'demo@abouminyar.ly', display_name: 'حسن أبو منيار' },
};

export const demoApi = {
  warmPasskeys: () => Promise.resolve(),
  registerPasskey: () => wait({ id: 'demo-passkey' }),
  fetchMessages: () => wait(messages),
  updateMessageStatus: (id, status) => {
    messages = messages.map((m) => (m.id === id ? { ...m, status } : m));
    return wait(messages.filter((m) => m.id === id));
  },
  deleteMessage: (id) => {
    messages = messages.filter((m) => m.id !== id);
    return wait(null);
  },
  fetchProfile: () => wait({ id: 'primary', links }),
  updateLinks: (next) => {
    links = next;
    return wait([{ links }]);
  },
  fetchProjects: () => wait(projects),
  createProject: (project) => {
    const row = { ...project, created_at: new Date().toISOString() };
    projects = [row, ...projects];
    return wait(row);
  },
  updateProject: (id, changes) => {
    projects = projects.map((p) => (p.id === id ? { ...p, ...changes } : p));
    return wait(projects.find((p) => p.id === id));
  },
  deleteProject: (id) => {
    projects = projects.filter((p) => p.id !== id);
    return wait(null);
  },
  uploadLogo: ({ file }) => wait(`demo/${URL.createObjectURL(file)}`),
  signLogos: (paths) =>
    wait(Object.fromEntries(paths.filter(Boolean).map((path) => [path, path.replace(/^demo\//, '')]))),
  removeLogos: () => wait(null),
};
