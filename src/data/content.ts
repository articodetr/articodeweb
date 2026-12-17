import type { LucideIcon } from 'lucide-react';
import type { Lang } from '@/i18n';
import { resolveMedia } from '@/lib/media';
import { serviceIcon } from '@/lib/serviceIcons';
import {
  pick,
  type ProjectRecord,
  type ServiceRecord,
  type TeamMemberRecord,
} from './siteContent';

type L = { en: string; ar: string };

/*
 * Services, projects and the team are editable from the admin dashboard: the
 * records live in Supabase (with a built-in copy in ./defaults.ts) and reach
 * components through `useServices`, `useProjects` and `useTeam` in
 * '@/content/siteContentContext'. The functions below turn those bilingual
 * records into what the components render, for one language.
 */

export type Service = {
  id: string;
  title: string;
  tagline: string;
  description: string;
  icon: LucideIcon;
  features: string[];
};

export function localizeServices(records: ServiceRecord[], lang: Lang): Service[] {
  return records.map((s) => ({
    id: s.id,
    title: pick(s.title, lang),
    tagline: pick(s.tagline, lang),
    description: pick(s.description, lang),
    icon: serviceIcon(s.icon),
    features: s.features.map((f) => pick(f, lang)).filter(Boolean),
  }));
}

export type Project = {
  id: string;
  name: string;
  category: string;
  blurb: string;
  tags: string[];
  image: string;
  /** Optional WebP rendition of `image`, served first where supported. */
  imageWebp?: string;
  /** Deep brand hue of the client, used to tint the project card. */
  tint: string;
  link: string;
  metric: { value: string; label: string };
  year: string;
  duration: string;
  stack: string[];
  results: { value: string; label: string }[];
};

export function localizeProjects(records: ProjectRecord[], lang: Lang): Project[] {
  return records.map((p) => ({
    id: p.id,
    name: pick(p.name, lang),
    category: pick(p.category, lang),
    blurb: pick(p.blurb, lang),
    tags: p.tags.map((tag) => pick(tag, lang)).filter(Boolean),
    image: resolveMedia(p.image),
    imageWebp: resolveMedia(p.image_webp) || undefined,
    tint: p.tint,
    link: p.link,
    metric: { value: pick(p.metric.value, lang), label: pick(p.metric.label, lang) },
    year: p.year,
    duration: pick(p.duration, lang),
    stack: p.stack,
    results: p.results
      .filter((r) => r.value)
      .map((r) => ({ value: r.value, label: pick(r.label, lang) })),
  }));
}

export type Strength = {
  title: string;
  description: string;
  stat: string;
  statLabel: string;
};

const strengthsData: { title: L; description: L; stat: string; statLabel: L }[] = [
  {
    title: { en: 'Senior-only teams', ar: 'فرق من الكبار فقط' },
    description: {
      en: 'Every engineer has shipped production systems for years. No hand-offs to juniors mid-project.',
      ar: 'كل مهندس لدينا أطلق أنظمة إنتاج لسنوات. لا تسليم للمبتدئين في منتصف المشروع.',
    },
    stat: '8+',
    statLabel: { en: 'Avg. years experience', ar: 'متوسط سنوات الخبرة' },
  },
  {
    title: { en: 'Design-engineering unity', ar: 'وحدة التصميم والهندسة' },
    description: {
      en: 'Designers and engineers share one Figma file and one codebase. Pixel-perfect is the default, not a phase.',
      ar: 'المصممون والمهندسون يتشاركون ملف Figma واحداً وقاعدة شيفرة واحدة. الإتقان حتى البكسل هو الأصل، لا مرحلة.',
    },
    stat: '100%',
    statLabel: { en: 'Design fidelity', ar: 'مطابقة التصميم' },
  },
  {
    title: { en: 'Production hardening', ar: 'تحصين بيئة الإنتاج' },
    description: {
      en: 'Observability, load testing, and incident runbooks are part of delivery — not an afterthought.',
      ar: 'المراقبة واختبارات الحمل وأدلة التعامل مع الحوادث جزء من التسليم — لا فكرة لاحقة.',
    },
    stat: '99.98%',
    statLabel: { en: 'Avg. uptime shipped', ar: 'متوسط زمن التشغيل' },
  },
  {
    title: { en: 'Security by default', ar: 'الأمان افتراضياً' },
    description: {
      en: 'Threat models and dependency scanning start in week one. We assume adversaries, not good intentions.',
      ar: 'نمذجة التهديدات وفحص الاعتماديات تبدأ من الأسبوع الأول. نفترض وجود خصوم، لا حسن النوايا.',
    },
    stat: 'SOC2',
    statLabel: { en: 'Aligned controls', ar: 'ضوابط متوافقة' },
  },
  {
    title: { en: 'Working software every fortnight', ar: 'برنامج يعمل كل أسبوعين' },
    description: {
      en: 'Every two weeks you get a running build on staging — not a slide deck. Scope changes are priced before they land.',
      ar: 'كل أسبوعين تحصل على نسخة تعمل على بيئة الاختبار — لا عرضاً تقديمياً. وأي تغيير في النطاق يُسعّر قبل تنفيذه.',
    },
    stat: '14d',
    statLabel: { en: 'Demo cadence', ar: 'وتيرة التسليم' },
  },
  {
    title: { en: 'The code stays yours', ar: 'الشيفرة تبقى ملكك' },
    description: {
      en: 'Repos, pipelines, infrastructure-as-code, and documentation are handed over from day one. No lock-in, no black boxes.',
      ar: 'المستودعات وخطوط النشر والبنية ككود والتوثيق تُسلّم لك من اليوم الأول. لا احتكار ولا صناديق مغلقة.',
    },
    stat: '100%',
    statLabel: { en: 'IP handover', ar: 'ملكية فكرية مُسلّمة' },
  },
];

export function getStrengths(lang: Lang): Strength[] {
  return strengthsData.map((s) => ({
    title: s.title[lang],
    description: s.description[lang],
    stat: s.stat,
    statLabel: s.statLabel[lang],
  }));
}

export type Comparison = { typical: string; ours: string };

const comparisonData: { typical: L; ours: L }[] = [
  {
    typical: { en: 'Sold by a senior, built by a junior', ar: 'يبيعه خبير، وينفّذه مبتدئ' },
    ours: { en: 'The engineers who scoped it are the ones who write it', ar: 'المهندسون الذين حدّدوا النطاق هم من يكتبون الشيفرة' },
  },
  {
    typical: { en: 'Four vendors for mobile, web, cloud, and security', ar: 'أربعة موردين للجوال والويب والسحابة والأمن' },
    ours: { en: 'Nine disciplines under one contract and one roadmap', ar: 'تسعة تخصصات بعقد واحد وخارطة طريق واحدة' },
  },
  {
    typical: { en: 'Handover is a zip file and a phone number', ar: 'التسليم ملف مضغوط ورقم هاتف' },
    ours: { en: 'Runbooks, dashboards, and a monitored launch window', ar: 'أدلة تشغيل ولوحات مراقبة ونافذة إطلاق تحت المتابعة' },
  },
  {
    typical: { en: 'Security reviewed after the launch date is set', ar: 'مراجعة الأمن بعد تحديد موعد الإطلاق' },
    ours: { en: 'Threat modelling and dependency scanning from week one', ar: 'نمذجة التهديدات وفحص الاعتماديات من الأسبوع الأول' },
  },
];

export function getComparisons(lang: Lang): Comparison[] {
  return comparisonData.map((c) => ({ typical: c.typical[lang], ours: c.ours[lang] }));
}

const statsData: { value: string; label: L }[] = [
  { value: '120+', label: { en: 'Systems shipped', ar: 'نظام تم إطلاقه' } },
  { value: '9', label: { en: 'Disciplines', ar: 'تخصصات' } },
  { value: '14', label: { en: 'Countries served', ar: 'دولة نخدمها' } },
  { value: '99.98%', label: { en: 'Avg. uptime', ar: 'متوسط زمن التشغيل' } },
  { value: '7', label: { en: 'Years in business', ar: 'سنوات من العمل' } },
  { value: '38', label: { en: 'Active clients', ar: 'عميلاً نشطاً' } },
  { value: '<24h', label: { en: 'First response time', ar: 'زمن أول استجابة' } },
  { value: '92%', label: { en: 'Clients who return', ar: 'عملاء يعودون مجدداً' } },
];

export function getStats(lang: Lang): { value: string; label: string }[] {
  return statsData.map((s) => ({ value: s.value, label: s.label[lang] }));
}

const processStepsData: { title: L; description: L }[] = [
  {
    title: { en: 'Discover', ar: 'الاستكشاف' },
    description: {
      en: 'We map your constraints, users, and success metrics before a single line of code is written.',
      ar: 'نرسم خريطة قيودك ومستخدميك ومقاييس نجاحك قبل كتابة سطر شيفرة واحد.',
    },
  },
  {
    title: { en: 'Architect', ar: 'التصميم المعماري' },
    description: {
      en: 'We design the system — data models, services, and boundaries — and pressure-test it against scale.',
      ar: 'نصمم النظام — نماذج البيانات والخدمات والحدود — ونختبره تحت ضغط التوسع.',
    },
  },
  {
    title: { en: 'Build', ar: 'البناء' },
    description: {
      en: 'Weekly demos, trunk-based development, and continuous deployment keep you in control throughout.',
      ar: 'عروض أسبوعية وتطوير على الفرع الرئيسي ونشر مستمر تُبقيك متحكماً طوال الوقت.',
    },
  },
  {
    title: { en: 'Harden', ar: 'التحصين' },
    description: {
      en: 'Load tests, security reviews, and observability dashboards make production a destination, not a gamble.',
      ar: 'اختبارات الحمل والمراجعات الأمنية ولوحات المراقبة تجعل الإنتاج وجهة، لا مقامرة.',
    },
  },
  {
    title: { en: 'Scale', ar: 'التوسع' },
    description: {
      en: 'We instrument, tune, and extend the system as your traffic and ambitions grow beyond launch.',
      ar: 'نقيس ونضبط ونوسّع النظام مع نمو حركتك وطموحاتك بعد الإطلاق.',
    },
  },
];

export function getProcessSteps(lang: Lang): { title: string; description: string }[] {
  return processStepsData.map((s) => ({ title: s.title[lang], description: s.description[lang] }));
}

export type TeamMember = {
  id: string;
  name: string;
  role: string;
  initials: string;
  image?: string;
};

export function localizeTeam(records: TeamMemberRecord[], lang: Lang): TeamMember[] {
  return records.map((m) => ({
    id: m.id,
    name: pick(m.name, lang),
    role: pick(m.role, lang),
    initials: m.initials,
    image: resolveMedia(m.image) || undefined,
  }));
}

export const clientLogos = [
  'YCA Birmingham',
  'Owis Al-Qarni Waqf',
  'Niola Lounge',
  'LQMAH',
  'Beckah Exchange',
];
