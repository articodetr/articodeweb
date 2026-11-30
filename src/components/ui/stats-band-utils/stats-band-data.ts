import type { Route } from "@/hooks/useRouter";

export type StatVisual =
  | { kind: "trend"; values: number[] }
  | { kind: "uptime"; days: number[] }
  | { kind: "distribution"; bins: number[]; max: number; marker: number }
  | { kind: "map"; points: [number, number][] };

export interface Stat {
  label: string;
  value: number;
  /** Optional non-numerical headline text (e.g. a verified company strength) displayed instead of a number. */
  displayValue?: string;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  notation?: "standard" | "compact";
  detail?: string;
  context?: string;
  visual?: StatVisual;
  routeId?: Route;
}

const HANDOVER_MODULES = Array.from({ length: 24 }, (_, idx) =>
  idx % 5 === 2 ? 99.6 : 100,
);

const REGIONAL_ENGINEERING_HUBS: [number, number][] = [
  [-1.89, 52.48], // Birmingham, UK
  [-83.18, 42.28], // Michigan, USA
  [31.22, 30.06], // Cairo, Egypt
  [28.97, 41.01], // Istanbul, Turkey
  [46.67, 24.71], // Riyadh, KSA
];

export const stats: Stat[] = [
  {
    label: "Systems shipped",
    value: 83,
    suffix: "+",
    detail: "AI, Software, Cloud, Mobile & Security",
    context: "Explore all engineering disciplines →",
    routeId: "expertise",
    visual: {
      kind: "trend",
      values: [12, 24, 35, 48, 56, 64, 72, 78, 83],
    },
  },
  {
    label: "Active clients",
    value: 2,
    suffix: "K",
    detail: "Live Production Client Platforms",
    context: "Explore shipped client systems →",
    routeId: "projects",
    visual: {
      kind: "distribution",
      bins: [4, 6, 5, 8, 7, 9, 8, 10, 9, 11],
      max: 10,
      marker: 5,
    },
  },
  {
    label: "Active users",
    value: 49,
    suffix: "K",
    detail: "Across Shipped Client Platforms",
    context: "Meet the core studio team →",
    routeId: "about",
    visual: {
      kind: "map",
      points: REGIONAL_ENGINEERING_HUBS,
    },
  },
  {
    label: "Countries served",
    value: 19,
    detail: "Global Production Delivery",
    context: "Handed over from day one · No lock-in →",
    routeId: "contact",
    visual: {
      kind: "uptime",
      days: HANDOVER_MODULES,
    },
  },
];

export function getArtiCodeStats(lang: "en" | "ar"): Stat[] {
  if (lang === "ar") {
    return [
      {
        label: "نظام تم إطلاقه",
        value: 83,
        suffix: "+",
        detail: "البرمجيات، الذكاء الاصطناعي، الجوال والأمن",
        context: "استكشف التخصصات الهندسية ←",
        routeId: "expertise",
        visual: {
          kind: "trend",
          values: [12, 24, 35, 48, 56, 64, 72, 78, 83],
        },
      },
      {
        label: "عميلاً نشطاً",
        value: 2,
        suffix: "K",
        detail: "منصات رقمية حية في بيئة الإنتاج",
        context: "استكشف المنصات والأنظمة المنفذة ←",
        routeId: "projects",
        visual: {
          kind: "distribution",
          bins: [4, 6, 5, 8, 7, 9, 8, 10, 9, 11],
          max: 10,
          marker: 5,
        },
      },
      {
        label: "مستخدم نشط",
        value: 49,
        suffix: "K",
        detail: "عبر المنصات والأنظمة المشغلة",
        context: "تعرّف على أعضاء فريق الاستوديو ←",
        routeId: "about",
        visual: {
          kind: "map",
          points: REGIONAL_ENGINEERING_HUBS,
        },
      },
      {
        label: "دولة نخدمها",
        value: 19,
        detail: "تسليم وتشغيل عالمي في بيئة الإنتاج",
        context: "من اليوم الأول دون احتكار تقني ←",
        routeId: "contact",
        visual: {
          kind: "uptime",
          days: HANDOVER_MODULES,
        },
      },
    ];
  }

  return stats;
}

