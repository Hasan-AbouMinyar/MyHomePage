export const translations = {
  en: {
    name: "Hasan Abouminyar",
    nav: {
      work: "Work",
      stack: "Stack",
      journey: "Journey",
      guestbook: "Notes",
      contact: "Contact",
      cv: "CV",
      cvLong: "Download CV"
    },
    projects: {
      items: [
        {
          key: "finance",
          short: "Finance Follow‑up",
          category: "ENTERPRISE SYSTEM",
          summary: "Tracks receipt books, money and materials from the central warehouse to every branch.",
          title: "Financial Follow-up System | Passport, Nationality & Foreigners Affairs Department",
          description: "An enterprise web system designed to track financial receipts and manage the lifecycle of material disbursements.",
          achievements: [
            "High-precision automation of receipt book tracking and recording citizens' financial transactions.",
            "Management and control of material disbursement requests and logistical delivery movements between central warehouses and branches.",
            "Engineering and implementing a flexible Role-Based Access Control (RBAC) system, enabling advanced permission management customized to the administrative structure of the department."
          ],
          tags: ["Laravel", "Next.js"]
        },
        {
          key: "hrms",
          short: "HRMS",
          category: "ON-PREMISE APPLICATION",
          summary: "On-premise HR system that calculates promotions automatically and issues official documents.",
          title: "Human Resource Management System (HRMS) | Judicial Police Force",
          description: "A highly secure local (On-Premise) management system to organize public forces and track the movement of officers and employees.",
          achievements: [
            "Engineering an advanced automation engine to calculate automatic promotions based on precise seniority algorithms (day/month/year).",
            "Developing an interactive module for generating official documents, integrated with a comprehensive audit logs system to ensure administrative and security accountability.",
            "Designing a database architecture based on database transactions to ensure the integrity of sensitive personally identifiable information (PII) and prevent any data conflict or loss."
          ],
          tags: ["Electron.js", "Node.js", "Next.js", "Laravel", "MySQL"]
        },
        {
          key: "sociallab",
          short: "SocialLab",
          category: "SAAS PLATFORM",
          summary: "One Arabic dashboard to manage every social account: post scheduling, a unified inbox and automated replies.",
          title: "SocialLab | Arabic Social Media Management SaaS",
          description: "A multi-tenant SaaS that lets businesses run all their social accounts from one Arabic-first dashboard.",
          achievements: [
            "Post scheduling and one-click publishing to Facebook and Instagram together, with a unified content calendar.",
            "A unified inbox plus an auto-reply bot that answers Messenger messages and comments around the clock.",
            "AI-driven analytics that turn page and post performance into clear, actionable insights."
          ],
          tags: ["Next.js", "PostgreSQL", "Redis"],
          url: "https://sociallab.ly"
        },
        {
          key: "cisel",
          short: "CISEL",
          category: "E-COMMERCE",
          summary: "An online store and the management system behind it: orders, inventory, treasury and month-end closing.",
          title: "CISEL Fashion House | E-commerce Store & Admin",
          description: "A complete online store for a Libyan fashion brand, from the storefront to the back-office that runs the business.",
          achievements: [
            "Storefront with cart, order tracking and cash-on-delivery checkout, with delivery coverage for every Libyan city.",
            "Admin dashboard for orders, customers, products, inventory and purchases, with sales and profit at a glance.",
            "Built-in finance: treasury, expenses, reports and month-end closing, plus WhatsApp notifications to customers."
          ],
          tags: ["Laravel", "Next.js", "PostgreSQL"],
          url: "https://cisel.ly"
        },
        {
          key: "nipa",
          short: "Investment Portal",
          category: "GOVERNMENT PORTAL",
          summary: "Trilingual investment portal for southern Libya, where investors register their projects.",
          title: "Investment Portal | National Industry Promotion Authority – Fezzan",
          description: "The official trilingual portal of the government body that promotes industrial investment in southern Libya.",
          achievements: [
            "Full Arabic, English and French content, with right-to-left and left-to-right layouts from the same codebase.",
            "An investment gateway where investors register their projects and explore sectors and opportunities.",
            "Pages for the authority, the legal framework and the case for investing in the south, built for fast loading."
          ],
          tags: ["Next.js"],
          url: "https://nipa-system-national-industry-promo.vercel.app"
        },
        {
          key: "ilmam",
          short: "Ilmam",
          category: "EDTECH PLATFORM",
          summary: "Past university exam questions turned into interactive practice, with progress tracking and study communities.",
          title: "Ilmam | University Exam Practice Platform",
          description: "An educational platform that archives university exam questions and turns them into interactive practice for students.",
          achievements: [
            "Interactive lessons built from past exam questions, organised by university, faculty, department and course.",
            "Progress tracking with levels and streaks, plus study communities, follows and saved lessons.",
            "An admin system for universities, courses, data import/export and student notifications, plus a Telegram bot."
          ],
          tags: ["Laravel", "Next.js", "PostgreSQL"],
          url: "https://ilmam.ly"
        },
        {
          key: "addad",
          short: "Addad",
          category: "FIELD APP · OCR",
          summary: "Pump attendants photograph the plate and the meter; the system reads both and logs the fill-up with the photos as evidence.",
          title: "Addad | Fuel Logging with Plate & Meter Recognition",
          description: "A fuel-logging system for stations: an app installed on the iPhone for pump attendants, and a full dashboard on the laptop for the administration. A recognition engine running on the server itself reads vehicle plates and pump meters — no external AI, and no image leaves the server.",
          achievements: [
            "A local OCR engine (ONNX, OpenCV, PaddleOCR) that reads Libyan plates of every type and pump meters, and improves from attendants’ corrections.",
            "A native-feeling iOS PWA: username and 6-digit PIN sign-in, a live scanner camera, and full Arabic and English.",
            "An admin dashboard with daily analytics, a searchable fill-up log, vehicles grouped by plate type, and Excel and PDF export."
          ],
          access: "Internal system",
          tags: ["Next.js",  "Laravel",  "Python",  "OCR"]
        },
        {
          key: "anchorshift",
          short: "AnchorShift",
          category: "CORPORATE WEBSITE",
          summary: "A bilingual corporate website presenting the company’s services, technologies and work.",
          title: "AnchorShift | Software Company Website",
          description: "The corporate website of AnchorShift (مرساة التحول), a software company building systems for the public and private sectors. Arabic-first with a full English version, it presents the services, the technology stack and the products on device mock-ups.",
          achievements: [
            "Arabic-first design with a complete English version and full RTL/LTR switching.",
            "Sections that present the company’s products on laptop and phone mock-ups.",
            "A responsive layout from phone to desktop, with a direct WhatsApp contact."
          ],
          tags: ["Next.js"],
          url: "https://anchorshift.ly"
        }
      ]
    },
    home: {
      role: "Full-Stack Software Engineer",
      location: "Tripoli, Libya",
      status: "Available for new projects",
      lead: "I design and build web platforms, mobile apps and ERP systems for government institutions and private companies — from the first sketch to a live product people use every day.",
      ctaPrimary: "Start a project",
      ctaSecondary: "View projects",
      stats: [
        {
          value: 3,
          suffix: "+",
          label: "Years of professional experience"
        },
        {
          value: 8,
          suffix: "",
          label: "Systems delivered"
        },
        {
          value: 3,
          suffix: "",
          label: "Government institutions"
        },
        {
          value: 5,
          suffix: "",
          label: "Platforms in production"
        }
      ],
      clientsLabel: "Selected clients",
      clients: [
        "Passports & Nationality Authority",
        "Judicial Police Authority",
        "National Industry Promotion Authority",
        "CISEL Fashion House",
        "SocialLab",
        "Ilmam"
      ],
      about: {
        title: "Software your team relies on — delivered on time, and still running years later.",
        cta: "Start a project",
        promises: [
          {
            title: "One engineer, end to end",
            text: "Design, web, mobile and backend in one pair of hands — nothing gets lost between teams."
          },
          {
            title: "Shaped around your work",
            text: "Every system follows how your organisation really operates, not the other way around."
          },
          {
            title: "With you after launch",
            text: "Updates, improvements and quick fixes once the product is live and in daily use."
          }
        ]
      },
      work: {
        eyebrow: "Portfolio",
        title: "Selected projects",
        details: "Project details",
        close: "Close",
        visit: "Visit website",
        private: "Internal system · on-premise",
        built: "Key deliverables",
        stack: "Technologies",
        moreTitle: "Additional work",
        more: []
      },
      stack: {
        title: "Technical expertise",
        rows: [
          ["Laravel", "React", "Next.js", "TypeScript", "Node.js", "PHP", "Tailwind"],
          ["PostgreSQL", "Docker", "Redis", "Electron", "MySQL", "Python", "Linux"]
        ],
        statement: "From the *database* to the *screen in your hand*, I build the *whole product* — fast, secure and ready for real users."
      },
      journey: {
        eyebrow: "Career",
        title: "Experience & education",
        work: "Experience",
        study: "Education",
        now: "Current",
        items: [
          {
            type: "work",
            period: "2025 — Present",
            role: "Freelance Software Engineer",
            org: "Self-employed · Remote",
            note: "Delivered SocialLab, Ilmam, CISEL and the NIPA investment portal; deployed and maintained on Linux servers with Docker."
          },
          {
            type: "work",
            period: "2023 — 2026",
            role: "Software Engineer",
            org: "Judicial Police Authority · Tripoli",
            note: "Built an on-premise HRMS with automated seniority-based promotions, official document generation and full audit logs, and Addad, an OCR-based fuel documentation system."
          },
          {
            type: "study",
            period: "2022 — 2026",
            role: "B.Sc. in Software Engineering",
            org: "University of Tripoli · Faculty of Information Technology"
          },
          {
            type: "work",
            period: "2022 — 2024",
            role: "Field Engineer — Networks & Systems",
            org: "Asr Al-Technologia · Tripoli",
            note: "Set up an on-premise server and local network for Al-Jumhouria Bank (Al-Furnaj branch), and installed and integrated CCTV systems."
          },
          {
            type: "study",
            period: "2020 — 2022",
            role: "Higher Diploma in English Language",
            org: "International College of Languages · Zanata"
          }
        ]
      },
      contact: {
        eyebrow: "Contact",
        title: "Have a project in mind?",
        accent: "Let's discuss it.",
        formTitle: "Send a message",
        formLead: "Tell me about your project and I'll get back to you by email.",
        elsewhere: "Also on",
        backTop: "Back to top",
        rights: "All rights reserved."
      }
    },
    guestbook: {
      eyebrow: "Guestbook Wall",
      title: "Leave a note",
      subtitle: "A short message, a recommendation or a hello — it appears for everyone instantly.",
      addNote: "Add note",
      hint: "Double-click anywhere on the wall to leave a note.",
      live: "Live sync on",
      connecting: "Connecting live sync",
      canvasLabel: "Interactive sticky notes wall. Double-click empty space to write a note.",
      loading: "Loading notes...",
      empty: "Leave the first note, recommendation, or clear message here.",
      configError: "Supabase is not configured yet.",
      loadError: "Notes could not be loaded. Run supabase/schema.sql in Supabase first.",
      postError: "Note could not be posted. Please try again.",
      updateError: "Note position could not be saved.",
      validation: {
        required: "Write a short message first.",
      },
      form: {
        message: "Message",
        placeholder: "Advice, recommendation, or hello...",
        color: "Note color",
        post: "Post",
        posting: "Posting...",
        cancel: "Close",
      },
      colors: {
        yellow: "Yellow",
        pink: "Pink",
        blue: "Blue",
        green: "Green",
      },
    },
    contact: {
      title: "Get In Touch",
      subtitle: "Open to new opportunities and collaborations—feel free to connect or reach out with any questions!",
      connect: "Connect >",
      channelsTitle: "Direct Channels",
      channelsSubtitle: "Choose the channel that fits best. The message form is available in the footer.",
      form: {
        name: "Name",
        namePlaceholder: "Your name",
        email: "Email",
        emailPlaceholder: "you@example.com",
        subject: "Subject",
        subjectPlaceholder: "Project, opportunity, or question",
        message: "Message",
        messagePlaceholder: "Write your message here",
        send: "Send Message",
        sending: "Sending...",
        success: "Your message has been sent successfully.",
        error: "Message could not be sent right now. Please try again.",
        configError: "Supabase is not configured yet.",
        validation: {
          name: "Please enter a valid name.",
          email: "Please enter a valid email address.",
          subject: "Please enter a subject.",
          message: "Please write a message with at least 10 characters.",
          links: "Links are not allowed in this form.",
          unsafe: "The message contains unsafe characters or code-like content.",
          repeated: "The message contains too many repeated characters.",
          rateLimit: "Too many messages. Try again after",
          duplicate: "This message was already submitted recently.",
        },
      },
      labels: {
        WhatsApp: "WhatsApp",
        Email: "Email",
        Facebook: "Facebook",
        Instagram: "Instagram",
        TikTok: "TikTok",
        YouTube: "YouTube",
        LinkedIn: "LinkedIn",
        GitHub: "GitHub"
      }
    },
    admin: {
      dashboard: "Admin",
      title: "Admin Dashboard",
      loginTitle: "Admin Login",
      loginSubtitle: "Welcome Hasan",
      loginImageAlt: "Admin login illustration",
      email: "Email",
      password: "Password",
      signIn: "Sign In",
      signingIn: "Signing in...",
      showPassword: "Show password",
      hidePassword: "Hide password",
      logout: "Logout",
      inbox: "Incoming Messages",
      refresh: "Refresh",
      loading: "Loading messages...",
      noMessages: "No messages found.",
      reply: "Reply",
      markRead: "Mark Read",
      archive: "Archive",
      delete: "Delete",
      confirmDelete: "Delete this message permanently?",
      configError: "Missing Supabase variables:",
      configMissing: "Supabase is not configured yet. Check the .env values and restart the dev server.",
      projectUrlError: "The Supabase Project URL is incorrect. Use the base URL only, without /rest/v1.",
      loginError: "Invalid email or password.",
      invalidCredentials: "The email or password is incorrect.",
      tooManyAttempts: "Too many login attempts. Try again after",
      setupMissing: "The contact_messages table does not exist yet. Run supabase/schema.sql in the Supabase SQL Editor first.",
      setupPermission: "Supabase rejected the request because the database schema permissions are not ready.",
      networkError: "Could not reach the Supabase project URL. Check the Project URL in .env.",
      loadError: "Messages could not be loaded.",
      actionError: "Action could not be completed.",
      filters: {
        all: "All",
        new: "New",
        read: "Read",
        archived: "Archived",
      },
      stats: {
        total: "Total",
        new: "New",
        read: "Read",
        archived: "Archived",
      },
      status: {
        new: "New",
        read: "Read",
        archived: "Archived",
      },
    },
  },
  ar: {
    name: "حـسـن ابومنيار",
    nav: {
      work: "الأعمال",
      stack: "التقنيات",
      journey: "المسيرة",
      guestbook: "الملاحظات",
      contact: "تواصل",
      cv: "السيرة الذاتية",
      cvLong: "حمّل السيرة الذاتية"
    },
    projects: {
      items: [
        {
          key: "finance",
          short: "المتابعة المالية",
          category: "نظام مؤسسي",
          summary: "يتتبّع دفاتر الإيصالات والأموال والمواد من المخزن الرئيسي حتى كل فرع.",
          title: "نظام المتابعة المالية | مصلحة الجوازات والجنسية وشؤون الأجانب",
          description: "نظام ويب مؤسسي مصمم لتتبع الإيصالات المالية وإدارة دورة حياة صرف المواد.",
          achievements: [
            "أتمتة عمليات تتبع دفاتر الإيصالات وتسجيل المعاملات المالية للمواطنين بدقة عالية.",
            "إدارة ورقابة طلبات صرف المواد وحركة التسليمات اللوجستية بين المخازن المركزية والفروع.",
            "هندسة وتطبيق نظام تحكم في الوصول مبني على الأدوار (Role-Based Access Control - RBAC) يتسم بالمرونة، مما يتيح إدارة الصلاحيات المتقدمة وتخصيصها وفقاً للهيكل الإداري للمصلحة."
          ],
          tags: ["Laravel", "Next.js"]
        },
        {
          key: "hrms",
          short: "الموارد البشرية",
          category: "تطبيق داخلي",
          summary: "منظومة موارد بشرية داخلية تحسب الترقيات آليًا وتُصدر الوثائق الرسمية.",
          title: "نظام إدارة الموارد البشرية (HRMS) | جهاز الشرطة القضائية",
          description: "نظام إدارة محلي (On-Premise) عالي الأمان لتنظيم القوة العمومية وتتبع حركة الضباط والموظفين.",
          achievements: [
            "هندسة محرك أتمتة متقدم لاحتساب الترقيات التلقائية استناداً إلى خوارزميات أقدمية دقيقة (يوم/شهر/سنة).",
            "تطوير وحدة تفاعلية لتوليد الوثائق الرسمية، مدمجة مع سجل تدقيق شامل (Audit Logs) لضمان المساءلة الإدارية والأمنية.",
            "تصميم معمارية قواعد بيانات تعتمد على إدارة المعاملات (Database Transactions) لضمان سلامة بيانات التعريف الشخصية (PII) الحساسة ومنع أي تضارب أو فقدان للبيانات."
          ],
          tags: ["Electron.js", "Node.js", "Next.js", "Laravel", "MySQL"]
        },
        {
          key: "sociallab",
          short: "سوشيال لاب",
          category: "منصة SaaS",
          summary: "لوحة تحكم عربية موحّدة لإدارة جميع حسابات التواصل الاجتماعي: جدولة النشر، وصندوق رسائل موحّد، وردود آلية.",
          title: "سوشيال لاب | منصة عربية لإدارة السوشيال ميديا",
          description: "منصة SaaS تتيح للشركات إدارة كل حساباتها على السوشيال ميديا من لوحة تحكم واحدة عربية بالكامل.",
          achievements: [
            "جدولة المنشورات ونشرها على فيسبوك وإنستغرام دفعةً واحدة، مع تقويم محتوى موحّد.",
            "صندوق رسائل موحّد وبوت ردّ تلقائي يجيب على رسائل ماسنجر والتعليقات على مدار الساعة.",
            "تحليلات مدعومة بالذكاء الاصطناعي تحوّل أداء الصفحات والمنشورات إلى مؤشرات واضحة قابلة للتنفيذ."
          ],
          tags: ["Next.js", "PostgreSQL", "Redis"],
          url: "https://sociallab.ly"
        },
        {
          key: "cisel",
          short: "سيزل",
          category: "تجارة إلكترونية",
          summary: "متجر إلكتروني ونظام الإدارة الذي يشغّله: الطلبات والمخزون والخزينة والإقفال الشهري.",
          title: "دار أزياء سيزل CISEL | متجر إلكتروني ولوحة إدارة",
          description: "متجر إلكتروني متكامل لعلامة أزياء ليبية، من واجهة المتجر إلى النظام الذي يدير العمل من الخلف.",
          achievements: [
            "واجهة متجر بسلة مشتريات وتتبع للطلبات والدفع عند الاستلام، مع التوصيل لكل المدن الليبية.",
            "لوحة إدارة للطلبات والزبائن والمنتجات والمخزون والمشتريات، مع ملخص المبيعات والأرباح في لمحة.",
            "إدارة مالية مدمجة: الخزينة والمصروفات والتقارير وإقفال الشهر، مع إشعارات واتساب للزبائن."
          ],
          tags: ["Laravel", "Next.js", "PostgreSQL"],
          url: "https://cisel.ly"
        },
        {
          key: "nipa",
          short: "بوابة الاستثمار",
          category: "بوابة حكومية",
          summary: "بوابة استثمار ثلاثية اللغة لجنوب ليبيا، يسجّل فيها المستثمرون مشاريعهم.",
          title: "بوابة الاستثمار | هيئة النهوض بالصناعة الوطنية – فزان",
          description: "البوابة الرسمية ثلاثية اللغة للجهة الحكومية المعنية بتنمية الاستثمار الصناعي في جنوب ليبيا.",
          achievements: [
            "محتوى كامل بالعربية والإنجليزية والفرنسية، بتخطيط من اليمين لليسار ومن اليسار لليمين من نفس الكود.",
            "بوابة استثمار يسجّل فيها المستثمرون مشاريعهم ويستكشفون القطاعات والفرص.",
            "صفحات عن الهيئة والإطار القانوني ولماذا الجنوب، مبنية لتحميل سريع."
          ],
          tags: ["Next.js"],
          url: "https://nipa-system-national-industry-promo.vercel.app"
        },
        {
          key: "ilmam",
          short: "إلمام",
          category: "منصة تعليمية",
          summary: "أسئلة الامتحانات الجامعية السابقة في صورة تدريب تفاعلي، مع تتبّع للتقدّم ومجتمعات دراسية.",
          title: "إلمام | منصة التدرّب على أسئلة الامتحانات الجامعية",
          description: "منصة تعليمية تؤرشف أسئلة الامتحانات الجامعية وتحوّلها إلى تدريب تفاعلي للطلبة.",
          achievements: [
            "دروس تفاعلية مبنية من أسئلة السنوات، مرتّبة حسب الجامعة والكلية والقسم والمادة.",
            "تتبّع التقدّم بالمستويات وأيام الالتزام، مع مجتمعات دراسية ومتابعة وحفظ للدروس.",
            "نظام إدارة للجامعات والمواد واستيراد البيانات وتصديرها وإشعارات الطلبة، وبوت على تيليغرام."
          ],
          tags: ["Laravel", "Next.js", "PostgreSQL"],
          url: "https://ilmam.ly"
        },
        {
          key: "addad",
          short: "عدّاد",
          category: "تطبيق ميداني · OCR",
          summary: "يصوّر عامل المضخة لوحة المركبة وعدّاد المضخة، فيقرأ النظام الاثنين ويسجّل التعبئة مع الصور كدليل.",
          title: "عدّاد | توثيق التزوّد بالوقود بقراءة اللوحات والعدّادات",
          description: "منظومة لتوثيق تعبئة الوقود في المحطات: تطبيق يُثبَّت على الآيفون لعمّال المضخات، ولوحة تحكم كاملة على الحاسوب للإدارة. محرّك قراءة يعمل على الخادم نفسه يقرأ لوحات المركبات وعدّادات المضخات، دون أي ذكاء اصطناعي خارجي، ولا تغادر أي صورة الخادم.",
          achievements: [
            "محرّك OCR محلي (ONNX وOpenCV وPaddleOCR) يقرأ اللوحات الليبية بجميع أنواعها وعدّادات المضخات، ويتحسّن من تصحيحات العمّال.",
            "تطبيق PWA بإحساس iOS أصلي: دخول باسم المستخدم ورمز من 6 أرقام، وكاميرا مسح مباشر، وعربي وإنجليزي بالكامل.",
            "لوحة إدارة بتحليلات يومية، وسجل تعبئات قابل للبحث، ومركبات مصنّفة حسب نوع اللوحة، وتصدير Excel وPDF."
          ],
          access: "نظام داخلي",
          tags: ["Next.js",  "Laravel",  "Python",  "OCR"]
        },
        {
          key: "anchorshift",
          short: "مرساة التحول",
          category: "موقع مؤسسي",
          summary: "موقع مؤسسي ثنائي اللغة يعرض خدمات الشركة وتقنياتها وأعمالها.",
          title: "مرساة التحول | موقع شركة برمجيات",
          description: "الموقع المؤسسي لشركة مرساة التحول (AnchorShift)، شركة برمجيات تبني الأنظمة للقطاعين الحكومي والخاص. عربي أولًا مع نسخة إنجليزية كاملة، ويعرض الخدمات والتقنيات المستخدمة والمنتجات على مجسّمات للأجهزة.",
          achievements: [
            "تصميم عربي أولًا مع نسخة إنجليزية كاملة وتبديل كامل بين الاتجاهين RTL وLTR.",
            "أقسام تعرض منتجات الشركة على مجسّمات للحاسوب والهاتف.",
            "تصميم متجاوب من الهاتف إلى الحاسوب، مع تواصل مباشر عبر واتساب."
          ],
          tags: ["Next.js"],
          url: "https://anchorshift.ly"
        }
      ]
    },
    home: {
      role: "مهندس برمجيات Full Stack",
      location: "طرابلس، ليبيا",
      status: "متاح لمشاريع جديدة",
      lead: "أصمّم وأطوّر منصات الويب وتطبيقات الموبايل ومنظومات ERP للمؤسسات الحكومية والشركات الخاصة — من الفكرة الأولى حتى منتج يعمل ويستخدمه الناس كل يوم.",
      ctaPrimary: "ابدأ مشروعك",
      ctaSecondary: "استعرض المشاريع",
      stats: [
        {
          value: 3,
          suffix: "+",
          label: "سنوات من الخبرة المهنية"
        },
        {
          value: 8,
          suffix: "",
          label: "أنظمة مُنجزة"
        },
        {
          value: 3,
          suffix: "",
          label: "مؤسسات حكومية"
        },
        {
          value: 5,
          suffix: "",
          label: "منصات قيد التشغيل"
        }
      ],
      clientsLabel: "من الجهات التي عملت معها",
      clients: [
        "مصلحة الجوازات والجنسية",
        "جهاز الشرطة القضائية",
        "هيئة النهوض بالصناعة الوطنية",
        "دار أزياء سيزل",
        "سوشيال لاب",
        "منصة إلمام"
      ],
      about: {
        title: "برمجيات يعتمد عليها فريقك — تُسلَّم في موعدها، وتبقى تعمل لسنوات.",
        cta: "ابدأ مشروعك",
        promises: [
          {
            title: "مهندس واحد من البداية للنهاية",
            text: "التصميم والويب والموبايل والأنظمة الخلفية بيد واحدة — لا شيء يضيع بين الفرق."
          },
          {
            title: "مبني على طريقة عملك",
            text: "كل نظام يتبع آلية عمل مؤسستك الفعلية، لا العكس."
          },
          {
            title: "معك بعد الإطلاق",
            text: "تحديثات وتحسينات وإصلاحات سريعة بعد أن يصبح المنتج في الاستخدام اليومي."
          }
        ]
      },
      work: {
        eyebrow: "الأعمال",
        title: "مشاريع مختارة",
        details: "تفاصيل المشروع",
        close: "إغلاق",
        visit: "زيارة الموقع",
        private: "نظام داخلي · On-Premise",
        built: "أبرز ما تم إنجازه",
        stack: "التقنيات",
        moreTitle: "أعمال إضافية",
        more: []
      },
      stack: {
        title: "الخبرات التقنية",
        rows: [
          ["Laravel", "React", "Next.js", "TypeScript", "Node.js", "PHP", "Tailwind"],
          ["PostgreSQL", "Docker", "Redis", "Electron", "MySQL", "Python", "Linux"]
        ],
        statement: "من *قاعدة البيانات* حتى *الشاشة في يدك*، أبني *المنتج كاملًا* — سريعًا وآمنًا وجاهزًا لمستخدمين حقيقيين."
      },
      journey: {
        eyebrow: "المسيرة",
        title: "الخبرة والتعليم",
        work: "الخبرة العملية",
        study: "التعليم",
        now: "حاليًا",
        items: [
          {
            type: "work",
            period: "2025 — حتى الآن",
            role: "مهندس برمجيات مستقل",
            org: "عمل حر · عن بُعد",
            note: "تطوير منصات سوشيال لاب وإلمام وسيزل وبوابة الاستثمار لهيئة النهوض بالصناعة، ونشرها وصيانتها على خوادم Linux باستخدام Docker."
          },
          {
            type: "work",
            period: "2023 — 2026",
            role: "مهندس برمجيات",
            org: "جهاز الشرطة القضائية · طرابلس",
            note: "تطوير منظومة موارد بشرية داخلية بترقيات آلية حسب الأقدمية، وإصدار للوثائق الرسمية، وسجل تدقيق كامل، إضافة إلى نظام «عدّاد» لتوثيق التزوّد بالوقود عبر تقنية OCR."
          },
          {
            type: "study",
            period: "2022 — 2026",
            role: "بكالوريوس هندسة البرمجيات",
            org: "جامعة طرابلس · كلية تقنية المعلومات"
          },
          {
            type: "work",
            period: "2022 — 2024",
            role: "مهندس ميداني — شبكات وأنظمة",
            org: "شركة عصر التكنولوجيا · طرابلس",
            note: "تجهيز خادم داخلي وشبكة محلية لمصرف الجمهورية (فرع الفرناج)، وتركيب أنظمة المراقبة وربطها بالشبكة الداخلية."
          },
          {
            type: "study",
            period: "2020 — 2022",
            role: "دبلوم عالٍ في اللغة الإنجليزية",
            org: "الكلية الدولية للغات · فرع زناتة"
          }
        ]
      },
      contact: {
        eyebrow: "تواصل",
        title: "لديك مشروع؟",
        accent: "لنناقشه معًا.",
        formTitle: "أرسل رسالة",
        formLead: "احكِ لي عن مشروعك، وسأعود إليك عبر البريد الإلكتروني.",
        elsewhere: "تجدني أيضًا على",
        backTop: "الرجوع للأعلى",
        rights: "جميع الحقوق محفوظة."
      }
    },
    guestbook: {
      eyebrow: "جدار الزوار",
      title: "اترك ملاحظة",
      subtitle: "رسالة قصيرة أو توصية أو تحية — تظهر للجميع مباشرة.",
      addNote: "أضف ملاحظة",
      hint: "انقر مرتين في أي مكان على اللوحة لترك ملاحظة.",
      live: "المزامنة المباشرة تعمل",
      connecting: "جاري ربط المزامنة",
      canvasLabel: "جدار ملاحظات تفاعلي. انقر نقراً مزدوجاً على مساحة فارغة لكتابة ملاحظة.",
      loading: "جاري تحميل الملاحظات...",
      empty: "اترك أول ملاحظة أو نصيحة أو توصية واضحة هنا.",
      configError: "لم يتم إعداد Supabase بعد.",
      loadError: "تعذر تحميل الملاحظات. شغّل ملف supabase/schema.sql في Supabase أولاً.",
      postError: "تعذر نشر الملاحظة. حاول مرة أخرى.",
      updateError: "تعذر حفظ موقع الملاحظة.",
      validation: {
        required: "اكتب رسالة قصيرة أولاً.",
      },
      form: {
        message: "الرسالة",
        placeholder: "نصيحة، توصية، أو تحية قصيرة...",
        color: "لون الملاحظة",
        post: "نشر",
        posting: "جاري النشر...",
        cancel: "إغلاق",
      },
      colors: {
        yellow: "أصفر",
        pink: "وردي",
        blue: "أزرق",
        green: "أخضر",
      },
    },
    contact: {
      title: "تواصل معي",
      subtitle: "مستعد دائماً لمناقشة فرص التعاون والمشاريع الجديدة—لا تتردد في التواصل معي أو طرح أي استفسار!",
      connect: "تواصل معي >",
      channelsTitle: "قنوات التواصل المباشر",
      channelsSubtitle: "اختر القناة الأنسب. نموذج الرسائل موجود في التذييل.",
      form: {
        name: "الاسم",
        namePlaceholder: "اكتب اسمك",
        email: "البريد الإلكتروني",
        emailPlaceholder: "you@example.com",
        subject: "الموضوع",
        subjectPlaceholder: "مشروع، فرصة، أو استفسار",
        message: "نص الرسالة",
        messagePlaceholder: "اكتب رسالتك هنا",
        send: "إرسال الرسالة",
        sending: "جاري الإرسال...",
        success: "تم إرسال رسالتك بنجاح.",
        error: "تعذر إرسال الرسالة حالياً. حاول مرة أخرى.",
        configError: "لم يتم إعداد Supabase بعد.",
        validation: {
          name: "يرجى إدخال اسم صحيح.",
          email: "يرجى إدخال بريد إلكتروني صحيح.",
          subject: "يرجى إدخال موضوع الرسالة.",
          message: "يرجى كتابة رسالة لا تقل عن 10 أحرف.",
          links: "الروابط غير مسموحة في نموذج التواصل.",
          unsafe: "الرسالة تحتوي على رموز أو محتوى غير آمن.",
          repeated: "الرسالة تحتوي على تكرار مزعج للحروف.",
          rateLimit: "عدد الرسائل كبير. حاول مرة أخرى بعد",
          duplicate: "تم إرسال هذه الرسالة مؤخراً.",
        },
      },
      labels: {
        WhatsApp: "واتساب",
        Email: "البريد الإلكتروني",
        Facebook: "فيسبوك",
        Instagram: "إنستغرام",
        TikTok: "تيك توك",
        YouTube: "يوتيوب",
        LinkedIn: "لينكد إن",
        GitHub: "جيت هاب"
      }
    },
    admin: {
      dashboard: "الإدارة",
      title: "لوحة التحكم",
      loginTitle: "تسجيل دخول الإدارة",
      loginSubtitle: "مرحبا حسن",
      loginImageAlt: "صورة صفحة تسجيل دخول الإدارة",
      email: "البريد الإلكتروني",
      password: "كلمة المرور",
      signIn: "تسجيل الدخول",
      signingIn: "جاري الدخول...",
      showPassword: "إظهار كلمة المرور",
      hidePassword: "إخفاء كلمة المرور",
      logout: "خروج",
      inbox: "الرسائل الواردة",
      refresh: "تحديث",
      loading: "جاري تحميل الرسائل...",
      noMessages: "لا توجد رسائل.",
      reply: "رد",
      markRead: "تعيين كمقروءة",
      archive: "أرشفة",
      delete: "حذف",
      confirmDelete: "هل تريد حذف هذه الرسالة نهائياً؟",
      configError: "متغيرات Supabase الناقصة:",
      configMissing: "لم يتم إعداد Supabase بعد. تأكد من قيم .env وأعد تشغيل الخادم.",
      projectUrlError: "رابط مشروع Supabase غير صحيح. استخدم الرابط الأساسي فقط بدون /rest/v1.",
      loginError: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
      invalidCredentials: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
      tooManyAttempts: "محاولات تسجيل الدخول كثيرة. حاول مرة أخرى بعد",
      setupMissing: "جدول contact_messages غير موجود بعد. شغّل ملف supabase/schema.sql من SQL Editor أولاً.",
      setupPermission: "Supabase رفض العملية بسبب صلاحيات قاعدة البيانات على schema public.",
      networkError: "تعذر الوصول إلى رابط مشروع Supabase. تحقق من Project URL في ملف .env.",
      loadError: "تعذر تحميل الرسائل.",
      actionError: "تعذر تنفيذ العملية.",
      filters: {
        all: "الكل",
        new: "جديدة",
        read: "مقروءة",
        archived: "مؤرشفة",
      },
      stats: {
        total: "الإجمالي",
        new: "جديدة",
        read: "مقروءة",
        archived: "مؤرشفة",
      },
      status: {
        new: "جديدة",
        read: "مقروءة",
        archived: "مؤرشفة",
      },
    },
  }
};
