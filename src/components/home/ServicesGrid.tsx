import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { createPortal } from 'react-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  BarChart3,
  Bot,
  Code2,
  Cloud,
  Cpu,
  Database,
  FileCheck2,
  Globe,
  Layers,
  Lock,
  Smartphone,
  BrainCircuit,
  Settings,
  ShieldCheck,
  Sparkles,
  Workflow,
  Zap,
  X,
} from 'lucide-react';
import { CubertoText, Reveal } from '@/components/motion';
import {
  BrainIcon,
  type BrainIconHandle,
} from '@/components/ui/brain-icon';
import { CellphoneIcon } from '@/components/ui/cellphone-icon';
import {
  CodeXmlIcon,
  type CodeXmlIconHandle,
} from '@/components/ui/code-xml-icon';
import {
  GlobeIcon,
  type GlobeIconHandle,
} from '@/components/ui/globe-icon';
import {
  ShieldCheckIcon,
  type ShieldCheckIconHandle,
} from '@/components/ui/shield-check-icon';
import {
  SettingsIcon,
  type SettingsIconHandle,
} from '@/components/ui/settings-icon';
import { EvervaultBackground } from '@/components/ui/evervault-background';
import { GlassFilter, LiquidCard } from '@/components/ui/liquid-glass-card';
import { useLang } from '@/i18n';
import { EASE, EASE_OUT } from '@/lib/motionTokens';
import { SERVICE_ARTWORK_SPECS } from '@/lib/imagePreload';
import { useSectionTheme } from '@/theme';

gsap.registerPlugin(ScrollTrigger);

const MAX_TILT_DEG = 6.5;
const HOVER_TILT_SCALE = 1.015;
const MAX_PARALLAX_PX = 10;

function handleCardTiltMove(e: MouseEvent<HTMLElement>) {
  if (
    window.innerWidth < 768 ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    !window.matchMedia('(hover: hover) and (pointer: fine)').matches
  ) {
    return;
  }

  const card = e.currentTarget;
  const rect = card.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  const centerX = rect.width / 2;
  const centerY = rect.height / 2;

  const normX = (x - centerX) / Math.max(1, centerX);
  const normY = (y - centerY) / Math.max(1, centerY);

  const rotateY = normX * MAX_TILT_DEG;
  const rotateX = -normY * MAX_TILT_DEG;
  const parallaxX = normX * MAX_PARALLAX_PX;
  const parallaxY = normY * MAX_PARALLAX_PX;

  card.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px) scale(${HOVER_TILT_SCALE})`;
  card.style.setProperty('--mouse-x', `${x.toFixed(1)}px`);
  card.style.setProperty('--mouse-y', `${y.toFixed(1)}px`);
  card.style.setProperty('--parallax-x', `${parallaxX.toFixed(1)}px`);
  card.style.setProperty('--parallax-y', `${parallaxY.toFixed(1)}px`);
}

function resetCardTilt(card: HTMLElement) {
  if (window.innerWidth < 768) {
    card.style.transform = '';
    return;
  }
  card.style.transform = 'rotateX(0deg) rotateY(0deg) translateY(0px) scale(1)';
  card.style.setProperty('--parallax-x', '0px');
  card.style.setProperty('--parallax-y', '0px');
}

type BentoVariant = 'tall' | 'wide' | 'compact';

interface MonochromeServiceItem {
  id: string;
  icon: typeof Code2;
  title: string;
  description: string;
  fullDescription: string;
  deliverables: string[];
  artwork: string;
  videoWebm?: string;
  videoMp4?: string;
  bentoVariant: BentoVariant;
  gridSpanClass: string;
}

const SERVICE_CAPABILITY_ICONS: Record<string, (typeof Code2)[]> = {
  software: [Cloud, Layers, Cpu, BarChart3],
  web: [Globe, Layers, Zap, BarChart3],
  mobile: [Smartphone, Cloud, Lock, Workflow],
  ai: [Bot, Database, BarChart3, Cpu],
  iot: [Bot, Cpu, BarChart3, Cloud],
  cybersecurity: [ShieldCheck, Lock, Cpu, FileCheck2],
};

const SERVICES_CONTENT: Record<
  'en' | 'ar',
  {
    eyebrow: string;
    headingMain: string;
    headingAccent: string;
    subtitle: string;
    learnMore: string;
    startWithService: string;
    deliverablesTitle: string;
    closeLabel: string;
    items: MonochromeServiceItem[];
  }
> = {
  en: {
    eyebrow: 'Our Services',
    headingMain: 'What We Do',
    headingAccent: 'Best',
    subtitle:
      'Designing solutions that support business goals, improve customer experiences, and create measurable impact.',
    learnMore: 'Explore service details',
    startWithService: 'Start a project in this discipline',
    deliverablesTitle: 'Core Capabilities & Deliverables',
    closeLabel: 'Close details',
    items: [
      {
        id: 'software',
        icon: Code2,
        title: 'Software Engineering',
        description:
          'Custom software solutions, scalable systems and enterprise applications.',
        fullDescription:
          'We architect and ship custom platforms, distributed backends, and mission-critical enterprise software engineered for long-term maintainability and high availability.',
        deliverables: [
          'Distributed Cloud & Microservices Architecture',
          'Enterprise Platforms & Internal Tools',
          'High-Throughput APIs & System Integration',
          'Legacy Modernization & Performance Engineering',
        ],
        artwork: SERVICE_ARTWORK_SPECS.software.fallbackSrc,
        bentoVariant: 'tall',
        gridSpanClass: 'md:col-span-1 lg:col-span-4 lg:row-span-2',
      },
      {
        id: 'web',
        icon: Globe,
        title: 'Web Development',
        description:
          'Modern websites and web applications with exceptional performance.',
        fullDescription:
          'Sub-second web applications, SaaS products, and conversion-focused digital flagship experiences built with modern frameworks, strict accessibility, and precision design systems.',
        deliverables: [
          'Next-Gen Web Applications & SaaS Portals',
          'Design Systems & Interactive Interfaces',
          'Core Web Vitals & Sub-Second Optimization',
          'Technical SEO & Scalable Content Architecture',
        ],
        artwork: SERVICE_ARTWORK_SPECS.web.fallbackSrc,
        bentoVariant: 'wide',
        gridSpanClass: 'md:col-span-1 lg:col-span-8 lg:row-span-1',
      },
      {
        id: 'mobile',
        icon: Smartphone,
        title: 'Mobile App Development',
        description: 'Native and cross-platform mobile applications.',
        fullDescription:
          'Polished iOS and Android products crafted with native feel, offline-first resilience, real-time synchronization, and end-to-end App Store and Google Play lifecycle ownership.',
        deliverables: [
          'iOS, Android & Cross-Platform Engineering',
          'Offline-First Sync & Real-Time Telemetry',
          'Biometric Auth & Secure Enclave Integration',
          'App Store & Play Store Release Pipelines',
        ],
        artwork: SERVICE_ARTWORK_SPECS.mobile.fallbackSrc,
        bentoVariant: 'compact',
        gridSpanClass: 'md:col-span-1 lg:col-span-4 lg:row-span-1',
      },
      {
        id: 'ai',
        icon: BrainCircuit,
        title: 'Artificial Intelligence',
        description:
          'Smart AI solutions, machine learning, and intelligent systems.',
        fullDescription:
          'Production-grade AI systems, retrieval-augmented generation (RAG), autonomous agent workflows, and custom machine learning models grounded in your proprietary data.',
        deliverables: [
          'Custom LLM Agents & Multi-Step Workflows',
          'Enterprise RAG & Private Knowledge Engines',
          'Predictive Analytics & Computer Vision',
          'Model Evaluation, Guardrails & Cost Control',
        ],
        artwork: SERVICE_ARTWORK_SPECS.ai.fallbackSrc,
        bentoVariant: 'compact',
        gridSpanClass: 'md:col-span-1 lg:col-span-4 lg:row-span-1',
      },
      {
        id: 'iot',
        icon: Settings,
        title: 'Automation & IoT',
        description:
          'Automating processes, connecting systems, and smart IoT solutions.',
        fullDescription:
          'End-to-end process automation and connected hardware ecosystems—bridging embedded firmware, edge telemetry, industrial protocols, and real-time cloud command centers.',
        deliverables: [
          'Workflow & Business Process Automation',
          'Embedded Firmware & Edge Device Telemetry',
          'MQTT / WebSocket Real-Time Fleet Dashboards',
          'OTA Firmware Updates & Hardware-Cloud Sync',
        ],
        artwork: SERVICE_ARTWORK_SPECS.iot.fallbackSrc,
        bentoVariant: 'wide',
        gridSpanClass: 'md:col-span-1 lg:col-span-8 lg:row-span-1',
      },
      {
        id: 'cybersecurity',
        icon: ShieldCheck,
        title: 'Cybersecurity',
        description:
          'Advanced security solutions to protect your systems and data.',
        fullDescription:
          'Security engineered into every layer of your stack—covering threat modeling, penetration testing, zero-trust access control, and continuous compliance readiness.',
        deliverables: [
          'Application & Infrastructure Penetration Testing',
          'Zero-Trust IAM & End-to-End Encryption',
          'Automated DevSecOps & Vulnerability Scanning',
          'Compliance Readiness (SOC 2, ISO 27001, GDPR)',
        ],
        artwork: SERVICE_ARTWORK_SPECS.cybersecurity.fallbackSrc,
        bentoVariant: 'compact',
        gridSpanClass: 'md:col-span-1 lg:col-span-4 lg:row-span-1',
      },
    ],
  },
  ar: {
    eyebrow: 'خدماتنا',
    headingMain: 'ما نتقنه',
    headingAccent: 'بأعلى معايير التميز',
    subtitle:
      'نصمّم حلولاً تقنية تدعم أهداف الأعمال، وترتقي بتجربة العملاء، وتصنع أثراً ملموساً قابلاً للقياس.',
    learnMore: 'استكشف تفاصيل الخدمة',
    startWithService: 'ابدأ مشروعك في هذا التخصص',
    deliverablesTitle: 'القدرات الأساسية والمخرجات الهندسية',
    closeLabel: 'إغلاق التفاصيل',
    items: [
      {
        id: 'software',
        icon: Code2,
        title: 'هندسة البرمجيات',
        description:
          'حلول برمجية مخصصة، وأنظمة قابلة للتوسع، وتطبيقات مؤسسية متكاملة.',
        fullDescription:
          'نُهندس ونبني الأنظمة البرمجية المخصصة والمنصات السحابية الموزعة والتطبيقات المؤسسية المصممة للاستدامة والأداء العالي دون توقف.',
        deliverables: [
          'المعمارية السحابية الموزعة والخدمات المصغرة',
          'المنصات المؤسسية وأنظمة إدارة العمليات',
          'واجهات برمجة التطبيقات فائقة السرعة وتكامل الأنظمة',
          'تحديث الأنظمة القائمة وهندسة الأداء',
        ],
        artwork: SERVICE_ARTWORK_SPECS.software.fallbackSrc,
        bentoVariant: 'tall',
        gridSpanClass: 'md:col-span-1 lg:col-span-4 lg:row-span-2',
      },
      {
        id: 'web',
        icon: Globe,
        title: 'تطوير الويب',
        description:
          'مواقع وتطبيقات ويب حديثة بأداء استثنائي وتجربة مستخدم فائقة.',
        fullDescription:
          'تطبيقات ويب ومنصات رقمية سريعة الاستجابة تُبنى بأحدث التقنيات وأنظمة التصميم الدقيقة مع التزام كامل بمعايير الأداء والوصول.',
        deliverables: [
          'تطبيقات الويب الحديثة ومنصات SaaS المتكاملة',
          'أنظمة التصميم والواجهات التفاعلية المتقدمة',
          'تحسين سرعة التحميل ومؤشرات الأداء القياسية',
          'التهيئة التقنية لمحركات البحث وبنية المحتوى',
        ],
        artwork: SERVICE_ARTWORK_SPECS.web.fallbackSrc,
        bentoVariant: 'wide',
        gridSpanClass: 'md:col-span-1 lg:col-span-8 lg:row-span-1',
      },
      {
        id: 'mobile',
        icon: Smartphone,
        title: 'تطوير تطبيقات الجوال',
        description: 'تطبيقات جوال أصلية ومتعددة المنصات بأداء سلس وتصميم متقن.',
        fullDescription:
          'تطبيقات iOS وAndroid مصممة لتعمل بسلاسة فائقة مع دعم العمل دون اتصال، والمزامنة اللحظية، وإدارة كاملة لعمليات النشر والتحديث.',
        deliverables: [
          'تطوير تطبيقات iOS وAndroid والتطبيقات الهجينة',
          'مزامنة البيانات اللحظية ودعم العمل دون اتصال',
          'المصادقة البيومترية وحماية بيانات المستخدمين',
          'إدارة الإطلاق والتحديث عبر متاجر التطبيقات',
        ],
        artwork: SERVICE_ARTWORK_SPECS.mobile.fallbackSrc,
        bentoVariant: 'compact',
        gridSpanClass: 'md:col-span-1 lg:col-span-4 lg:row-span-1',
      },
      {
        id: 'ai',
        icon: BrainCircuit,
        title: 'الذكاء الاصطناعي',
        description:
          'حلول ذكاء اصطناعي متقدمة، وتعلّم آلي، وأنظمة ذكية مؤتمتة.',
        fullDescription:
          'أنظمة ذكاء اصطناعي جاهزة لبيئة الإنتاج، ووكلاء أذكياء، ونماذج تعلّم آلي مخصصة ترتبط ببيانات مؤسستك بأمان وموثوقية عالية.',
        deliverables: [
          'وكلاء الذكاء الاصطناعي ومسارات العمل الذكية',
          'محركات المعرفة المؤسسية والبحث الدلالي (RAG)',
          'التحليلات التنبؤية وأنظمة الرؤية الحاسوبية',
          'حوكمة النماذج وضبط الدقة وتكاليف التشغيل',
        ],
        artwork: SERVICE_ARTWORK_SPECS.ai.fallbackSrc,
        bentoVariant: 'compact',
        gridSpanClass: 'md:col-span-1 lg:col-span-4 lg:row-span-1',
      },
      {
        id: 'iot',
        icon: Settings,
        title: 'الأتمتة وإنترنت الأشياء',
        description:
          'أتمتة العمليات، وربط الأنظمة، وحلول إنترنت الأشياء الذكية.',
        fullDescription:
          'أتمتة شاملة للعمليات التشغيلية ومنظومات الأجهزة المتصلة، من البرمجيات المدمجة والحساسات الطرفية إلى لوحات التحكم السحابية اللحظية.',
        deliverables: [
          'أتمتة العمليات التشغيلية وربط الأنظمة الرقمية',
          'البرمجيات المدمجة وجمع البيانات من الأجهزة الطرفية',
          'لوحات المراقبة والتحكم اللحظي عبر السحابة',
          'التحديثات الهوائية الآمنة (OTA) ومزامنة العتاد',
        ],
        artwork: SERVICE_ARTWORK_SPECS.iot.fallbackSrc,
        bentoVariant: 'wide',
        gridSpanClass: 'md:col-span-1 lg:col-span-8 lg:row-span-1',
      },
      {
        id: 'cybersecurity',
        icon: ShieldCheck,
        title: 'الأمن السيبراني',
        description:
          'حلول أمنية متقدمة لحماية أنظمتك وبياناتك وبنيتك الرقمية.',
        fullDescription:
          'حماية هندسية متكاملة في كل طبقة من طبقات النظام، تشمل نمذجة التهديدات، واختبارات الاختراق، وبنية انعدام الثقة، والامتثال الأمني.',
        deliverables: [
          'اختبارات الاختراق للتطبيقات والبنية التحتية',
          'معمارية انعدام الثقة (Zero-Trust) والتشفير الشامل',
          'الفحص الأمني المستمر وتأمين خطوط النشر',
          'الجاهزية لمعايير الامتثال والأمن العالمية',
        ],
        artwork: SERVICE_ARTWORK_SPECS.cybersecurity.fallbackSrc,
        bentoVariant: 'compact',
        gridSpanClass: 'md:col-span-1 lg:col-span-4 lg:row-span-1',
      },
    ],
  },
};

export function ServicesGrid() {
  const { lang } = useLang();
  const sectionTheme = useSectionTheme('expertise');
  const prefersReducedMotion = !!useReducedMotion();
  const content = SERVICES_CONTENT[lang];
  const [activeService, setActiveService] = useState<MonochromeServiceItem | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [cellphoneAnimKey, setCellphoneAnimKey] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const cardsGridRef = useRef<HTMLDivElement>(null);
  const hasRevealedCardsRef = useRef<boolean>(false);
  const codeXmlIconRef = useRef<CodeXmlIconHandle>(null);
  const globeIconRef = useRef<GlobeIconHandle>(null);
  const brainIconRef = useRef<BrainIconHandle>(null);
  const shieldCheckIconRef = useRef<ShieldCheckIconHandle>(null);
  const settingsIconRef = useRef<SettingsIconHandle>(null);

  // Scroll-triggered staggered card entrance animation (plays once per page visit)
  useEffect(() => {
    const gridEl = cardsGridRef.current;
    if (!gridEl) return;

    const cards = Array.from(
      gridEl.querySelectorAll<HTMLElement>('.service-card-reveal'),
    );
    if (cards.length === 0) return;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    if (reducedMotion || hasRevealedCardsRef.current) {
      hasRevealedCardsRef.current = true;
      gsap.set(cards, { clearProps: 'transform,opacity,willChange' });
      return;
    }

    gsap.set(cards, {
      opacity: 0,
      y: 40,
      scale: 0.97,
      force3D: true,
      willChange: 'transform, opacity',
    });

    let tween: gsap.core.Tween | null = null;
    const playEntrance = () => {
      if (hasRevealedCardsRef.current) return;
      hasRevealedCardsRef.current = true;
      tween = gsap.to(cards, {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.85,
        ease: 'power3.out',
        stagger: 0.14,
        force3D: true,
        overwrite: 'auto',
        onComplete: () => {
          gsap.set(cards, { clearProps: 'transform,opacity,willChange' });
          tween = null;
        },
      });
    };

    const trigger = ScrollTrigger.create({
      trigger: gridEl,
      start: 'top 86%',
      once: true,
      onEnter: playEntrance,
    });

    return () => {
      trigger.kill();
      if (tween) {
        tween.kill();
        tween = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!activeService) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveService(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeService]);

  // On desktop (>= 768px), lock Expertise at its bottom edge once the user finishes scrolling
  // through the bento cards so it stays stationary while FeaturedProjects wipes over it.
  // On mobile (< 768px), Expertise scrolls naturally over sticky Hero (#home) without negative sticky offsets.
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    let lastWidth = window.innerWidth;
    let lastSectionHeight = 0;

    const updateStickyTop = () => {
      if (
        window.innerWidth < 768 ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        sectionEl.style.top = '';
        return;
      }
      const vh = window.innerHeight || 1;
      const sectionHeight = sectionEl.offsetHeight || vh;
      lastSectionHeight = sectionHeight;
      const stickyTop = Math.min(0, vh - sectionHeight);
      sectionEl.style.top = `${stickyTop}px`;
    };

    const onWindowResize = () => {
      const nextWidth = window.innerWidth;
      if (nextWidth < 768 && Math.abs(nextWidth - lastWidth) < 2) return;
      lastWidth = nextWidth;
      updateStickyTop();
    };

    updateStickyTop();
    window.addEventListener('resize', onWindowResize, { passive: true });

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        if (window.innerWidth < 768) return;
        const nextHeight = sectionEl.offsetHeight;
        if (Math.abs(nextHeight - lastSectionHeight) >= 2) {
          updateStickyTop();
        }
      });
      resizeObserver.observe(sectionEl);
    }

    return () => {
      window.removeEventListener('resize', onWindowResize);
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
    };
  }, [lang]);

  return (
    <>
      <section
        ref={sectionRef}
        id="expertise"
        data-section-theme={sectionTheme}
        className={`${
          sectionTheme === 'dark' ? 'dark' : ''
        } relative z-10 md:sticky md:top-0 grid min-h-[100svh] md:min-h-screen w-full grid-cols-1 place-content-center overflow-clip rounded-tl-2xl rounded-tr-2xl border-t border-b border-[#000000] bg-[#FFFFFF] pt-20 pb-16 text-[#000000] shadow-[0_-14px_36px_rgba(0,0,0,0.16)] transition-colors duration-300 dark:border-[#FFFFFF] dark:bg-[#000000] dark:text-[#FFFFFF] dark:shadow-[0_-18px_44px_rgba(0,0,0,0.85)] md:pb-12 md:shadow-[0_-24px_64px_rgba(0,0,0,0.22)] md:dark:shadow-[0_-28px_72px_rgba(0,0,0,0.95)] lg:pt-24 lg:pb-14`}
      >
      <GlassFilter id="services-container-glass" />
      {sectionTheme === 'dark' && (
        <EvervaultBackground
          tone="dark"
          spotRadius={170}
          anchor="section"
        />
      )}
      <div className="container-x relative z-10">
        <div className="mx-auto max-w-[1200px]">
          {/* Centered Section Header */}
          <Reveal y={16} amount={0.05}>
            <div className="mx-auto flex max-w-[700px] flex-col items-center text-center">
              {/* Eyebrow Pill */}
              <div className="inline-flex items-center gap-2.5 rounded-full border border-[#000000] bg-[#FFFFFF] px-4 py-1.5 dark:border-[#FFFFFF] dark:bg-[#000000]">
                <Sparkles className="h-3.5 w-3.5 fill-current text-[#000000] dark:text-[#FFFFFF]" />
                <span className="font-sans text-xs font-semibold tracking-[0.06em] uppercase text-[#000000] dark:text-[#FFFFFF]">
                  {content.eyebrow}
                </span>
              </div>

              {/* Main Section Heading: "What We Do Best" */}
              <CubertoText
                as="h2"
                duration={1.65}
                staggerAmount={0.5}
                dataCursorInvert
                className="heading-section mt-5 font-display text-[2.25rem] font-extrabold leading-[1.05] tracking-[-0.04em] text-[#000000] rtl:leading-[1.18] rtl:tracking-normal dark:text-[#FFFFFF] sm:text-[3rem] lg:text-[3.5rem]"
              >
                <span className="text-[#000000] dark:text-[#FFFFFF]">
                  {content.headingMain}{' '}
                </span>
                <span className="text-[#000000] dark:text-[#FFFFFF]">
                  {content.headingAccent}
                </span>
              </CubertoText>

              {/* Supporting Description */}
              <CubertoText
                as="p"
                scrub={0.5}
                start="top 90%"
                end="top 62%"
                duration={1.45}
                staggerAmount={0.5}
                className="mt-4 max-w-[590px] font-sans text-[15.5px] leading-[1.68] text-[#000000] dark:text-[#FFFFFF] sm:text-[17px]"
              >
                {content.subtitle}
              </CubertoText>
            </div>
          </Reveal>

          {/* 6-Card Responsive Grid: 2 Columns on Mobile/Tablet -> Asymmetric Bento on Desktop */}
          <div
            ref={cardsGridRef}
            className="mt-10 grid grid-cols-2 gap-3 sm:mt-12 sm:gap-4 md:grid-cols-2 md:gap-5 lg:mt-14 lg:grid-cols-12 lg:auto-rows-[minmax(254px,auto)] lg:gap-6"
          >
            {content.items.map((service) => {
              const Icon = service.icon;
              const isHovered = hoveredId === service.id;
              const isTall = service.bentoVariant === 'tall';
              const isWide = service.bentoVariant === 'wide';
              const artworkSpec = SERVICE_ARTWORK_SPECS[service.id];

              return (
                <div
                  key={service.id}
                  className={`service-card-reveal h-full md:[perspective:1300px] ${service.gridSpanClass}`}
                >
                  <article
                    onMouseEnter={() => {
                      setHoveredId(service.id);
                      if (service.id === 'software') {
                        codeXmlIconRef.current?.startAnimation();
                      } else if (service.id === 'web') {
                        globeIconRef.current?.startAnimation();
                      } else if (service.id === 'mobile') {
                        setCellphoneAnimKey((prev) => prev + 1);
                      } else if (service.id === 'ai') {
                        brainIconRef.current?.startAnimation();
                      } else if (service.id === 'iot') {
                        settingsIconRef.current?.startAnimation();
                      } else if (service.id === 'cybersecurity') {
                        shieldCheckIconRef.current?.startAnimation();
                      }
                    }}
                    onMouseMove={handleCardTiltMove}
                    onMouseLeave={(e) => {
                      setHoveredId(null);
                      if (service.id === 'software') {
                        codeXmlIconRef.current?.stopAnimation();
                      } else if (service.id === 'web') {
                        globeIconRef.current?.stopAnimation();
                      } else if (service.id === 'ai') {
                        brainIconRef.current?.stopAnimation();
                      } else if (service.id === 'iot') {
                        settingsIconRef.current?.stopAnimation();
                      } else if (service.id === 'cybersecurity') {
                        shieldCheckIconRef.current?.stopAnimation();
                      }
                      resetCardTilt(e.currentTarget);
                    }}
                    onTouchEnd={(e) => {
                      if (window.innerWidth >= 768) {
                        resetCardTilt(e.currentTarget);
                      }
                    }}
                    onClick={() => setActiveService(service)}
                    role="button"
                    tabIndex={0}
                    aria-label={`${service.title} — ${content.learnMore}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveService(service);
                      }
                    }}
                    className={`group relative flex h-full cursor-pointer rounded-[20px] bg-transparent md:will-change-transform md:[transform-style:preserve-3d] [transition:transform_0.22s_cubic-bezier(0.22,1,0.36,1),box-shadow_0.35s_ease] hover:shadow-[0_28px_64px_-20px_rgba(0,0,0,0.16)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000] dark:hover:shadow-[0_36px_84px_-18px_rgba(0,0,0,0.96)] dark:focus-visible:outline-[#FFFFFF] md:rounded-[26px] ${
                      isTall
                        ? 'min-h-[246px] flex-col justify-between p-3.5 sm:min-h-[272px] sm:p-5 md:min-h-[256px] md:flex-row md:items-stretch md:p-7 lg:min-h-[532px] lg:flex-col lg:p-8'
                        : isWide
                          ? 'min-h-[246px] flex-col justify-between p-3.5 sm:min-h-[272px] sm:p-5 md:min-h-[256px] md:flex-row md:items-stretch md:p-7 lg:p-8'
                          : 'min-h-[246px] flex-col justify-between p-3.5 sm:min-h-[272px] sm:p-5 md:min-h-[256px] md:flex-row md:items-stretch md:p-7'
                    }`}
                  >
                    {/* Liquid Glass Card Surface Layer (Z=0 inside preserve-3d so 3D child depth remains intact) */}
                    <LiquidCard
                      includeFilter={false}
                      filterId="services-container-glass"
                      aria-hidden="true"
                      wrapperClassName="pointer-events-none absolute inset-0 z-0 h-full w-full rounded-[inherit]"
                      style={{ borderRadius: 'inherit' }}
                      className="h-full w-full border-black/[0.08] dark:border-white/[0.14]"
                    />

                    {/* Clipped Surface Overlays: Studio Specular Rim, Ambient Backlight Halo, and Cursor-Tracking Shine */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-[1] overflow-hidden rounded-[inherit]"
                    >
                      {/* Top Specular Glass Rim Highlight */}
                      <div className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-black/15 to-transparent opacity-70 transition-opacity duration-300 group-hover:opacity-100 dark:via-white/30" />

                      {/* Dedicated Studio Radial Illumination Behind the 3D Object */}
                      <div
                        className={`absolute rounded-full bg-[radial-gradient(circle,rgba(0,0,0,0.06)_0%,rgba(0,0,0,0.02)_46%,transparent_72%)] transition-all duration-500 group-hover:scale-110 group-hover:opacity-100 dark:bg-[radial-gradient(circle,rgba(255,255,255,0.16)_0%,rgba(255,255,255,0.04)_46%,transparent_72%)] ${
                          isTall
                            ? '-right-6 top-1/2 h-52 w-52 -translate-y-1/2 lg:top-[22%] lg:right-auto lg:left-1/2 lg:h-72 lg:w-72 lg:-translate-x-1/2 lg:translate-y-0'
                            : isWide
                              ? 'right-2 top-1/2 h-64 w-64 -translate-y-1/2 rtl:left-2 rtl:right-auto'
                              : '-right-4 top-1/2 h-52 w-52 -translate-y-1/2 rtl:-left-4 rtl:right-auto'
                        }`}
                      />

                      {/* Interactive Cursor-Tracking Specular Spotlight */}
                      <div className="absolute inset-0 rounded-[inherit] bg-[radial-gradient(520px_circle_at_var(--mouse-x,50%)_var(--mouse-y,50%),rgba(0,0,0,0.04),transparent_45%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100 dark:bg-[radial-gradient(520px_circle_at_var(--mouse-x,50%)_var(--mouse-y,50%),rgba(255,255,255,0.12),transparent_45%)]" />
                    </div>

                    {isTall ? (
                      /* TALL BENTO CARD LAYOUT (Col 1, Rows 1-2 on lg; vertical 2-col tile on <md; horizontal on md) */
                      <>
                        {/* Top Bar on Desktop / Info Block on Mobile & Tablet */}
                        <div className="relative z-10 order-2 flex w-full flex-1 flex-col justify-between md:[transform:translateZ(30px)] md:order-none md:w-[54%] md:pe-3 lg:w-full lg:flex-none lg:pe-0">
                          <div className="flex items-center justify-between md:justify-between">
                            <span className="inline-flex items-center justify-center text-[#000000] transition-transform duration-300 group-hover:scale-105 dark:text-[#FFFFFF]">
                              <CodeXmlIcon
                                ref={codeXmlIconRef}
                                size={22}
                                className="h-4.5 w-4.5 sm:h-5 sm:w-5 md:h-5.5 md:w-5.5"
                              />
                            </span>
                          </div>

                          {/* Mobile/Tablet Title & Description */}
                          <div className="lg:hidden">
                            <CubertoText
                              as="h3"
                              duration={1.45}
                              staggerAmount={0.35}
                              className="mt-2 font-display text-[13.5px] font-bold leading-[1.26] tracking-[-0.02em] text-[#000000] dark:text-[#FFFFFF] sm:text-[16px] md:mt-4 md:text-[21px]"
                            >
                              {service.title}
                            </CubertoText>
                            <CubertoText
                              as="p"
                              duration={1.4}
                              staggerAmount={0.45}
                              delay={0.06}
                              className="mt-1.5 line-clamp-2 font-sans text-[11.5px] leading-[1.48] text-[#000000] dark:text-[#FFFFFF] sm:text-[12.5px] md:mt-2 md:line-clamp-none md:text-[13.5px] md:leading-[1.58]"
                            >
                              {service.description}
                            </CubertoText>
                          </div>

                          {/* Mobile/Tablet Bottom Arrow */}
                          <div className="mt-2.5 flex items-center justify-end pt-0.5 md:justify-start md:mt-4 md:pt-1 lg:hidden">
                            <span
                              aria-hidden="true"
                              className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#000000] bg-[#FFFFFF] text-[#000000] transition-all duration-300 group-hover:border-[#000000] group-hover:bg-[#000000] group-hover:text-[#FFFFFF] dark:border-[#FFFFFF] dark:bg-[#000000] dark:text-[#FFFFFF] dark:group-hover:border-[#FFFFFF] dark:group-hover:bg-[#FFFFFF] dark:group-hover:text-[#000000] sm:h-8 sm:w-8 md:h-9 md:w-9"
                            >
                              <ArrowUpRight
                                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5 md:h-4 md:w-4"
                                strokeWidth={2}
                              />
                            </span>
                          </div>
                        </div>

                        {/* Center Prominent Unboxed 3D Studio Stage (elevated in Z-space + Parallax on desktop) */}
                        <div
                          className="relative z-10 order-1 mb-2.5 flex w-full items-center justify-center md:order-none md:mb-0 md:w-[46%] md:justify-end md:[transform:translate3d(var(--parallax-x,0px),var(--parallax-y,0px),55px)] md:[transition:transform_180ms_ease-out] lg:my-2 lg:w-full lg:flex-1 lg:justify-center"
                        >
                          <motion.div
                            animate={{
                              y: isHovered ? -8 : 0,
                              scale: isHovered ? 1.07 : 1,
                            }}
                            transition={{ type: 'spring', stiffness: 240, damping: 20 }}
                            className="relative flex h-[92px] w-full items-center justify-center sm:h-[116px] md:h-[196px] lg:h-[224px] lg:max-w-[316px]"
                          >
                            {/* Soft Elliptical Floor Contact Shadow */}
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute bottom-1 left-1/2 h-5 w-3/4 -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.22)_0%,transparent_72%)] blur-md transition-all duration-500 group-hover:w-4/5 group-hover:opacity-90 dark:bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.9)_0%,transparent_75%)]"
                            />
                            <picture className="contents">
                              {artworkSpec && (
                                <source
                                  type="image/webp"
                                  srcSet={artworkSpec.webpSrcSet}
                                  sizes={artworkSpec.sizes}
                                />
                              )}
                              <img
                                src={artworkSpec?.fallbackSrc ?? service.artwork}
                                alt={service.title}
                                width={800}
                                height={534}
                                loading="lazy"
                                decoding="async"
                                className="relative z-10 h-full w-full select-none object-contain object-center drop-shadow-[0_18px_28px_rgba(0,0,0,0.20)] transition-transform duration-500 dark:drop-shadow-[0_24px_38px_rgba(0,0,0,0.88)]"
                              />
                            </picture>
                          </motion.div>
                        </div>

                        {/* Desktop Bottom Typography + Action Button Block */}
                        <div className="relative z-10 hidden [transform:translateZ(35px)] lg:mt-auto lg:block lg:pt-2">
                          <CubertoText
                            as="h3"
                            duration={1.45}
                            staggerAmount={0.35}
                            className="font-display text-[23px] font-bold leading-[1.16] tracking-[-0.025em] text-[#000000] dark:text-[#FFFFFF]"
                          >
                            {service.title}
                          </CubertoText>
                          <CubertoText
                            as="p"
                            duration={1.4}
                            staggerAmount={0.45}
                            delay={0.06}
                            className="mt-2.5 max-w-[320px] font-sans text-[14px] leading-[1.6] text-[#000000] dark:text-[#FFFFFF]"
                          >
                            {service.description}
                          </CubertoText>
                          <div className="mt-5 flex items-center justify-between border-t border-[#000000] pt-4 dark:border-[#FFFFFF]">
                            <span className="font-sans text-xs font-semibold tracking-wide text-[#000000] transition-colors duration-300 dark:text-[#FFFFFF]">
                              {content.learnMore}
                            </span>
                            <span
                              aria-hidden="true"
                              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#000000] bg-[#FFFFFF] text-[#000000] transition-all duration-300 group-hover:border-[#000000] group-hover:bg-[#000000] group-hover:text-[#FFFFFF] dark:border-[#FFFFFF] dark:bg-[#000000] dark:text-[#FFFFFF] dark:group-hover:border-[#FFFFFF] dark:group-hover:bg-[#FFFFFF] dark:group-hover:text-[#000000]"
                            >
                              <ArrowUpRight
                                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5"
                                strokeWidth={2}
                              />
                            </span>
                          </div>
                        </div>
                      </>
                    ) : (
                      /* WIDE (2-Col) & COMPACT (1-Col) HORIZONTAL BENTO CARD LAYOUT */
                      <>
                        {/* Left Column: Icon Badge, Title, Description, Circular Arrow Action */}
                        <div
                          className={`relative z-10 order-2 flex w-full flex-1 flex-col justify-between md:[transform:translateZ(35px)] md:order-none md:pe-2 ${
                            isWide
                              ? 'md:w-[54%]'
                              : 'md:w-[52%]'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between md:justify-start md:gap-3">
                              <span className="inline-flex items-center justify-center text-[#000000] transition-transform duration-300 group-hover:scale-105 dark:text-[#FFFFFF]">
                                {service.id === 'web' ? (
                                  <GlobeIcon
                                    ref={globeIconRef}
                                    size={22}
                                    className="h-4.5 w-4.5 sm:h-5 sm:w-5 md:h-5.5 md:w-5.5"
                                  />
                                ) : service.id === 'mobile' ? (
                                  <CellphoneIcon
                                    key={cellphoneAnimKey}
                                    size={22}
                                    className="h-4.5 w-4.5 sm:h-5 sm:w-5 md:h-5.5 md:w-5.5"
                                  />
                                ) : service.id === 'ai' ? (
                                  <BrainIcon
                                    ref={brainIconRef}
                                    size={22}
                                    className="h-4.5 w-4.5 sm:h-5 sm:w-5 md:h-5.5 md:w-5.5"
                                  />
                                ) : service.id === 'iot' ? (
                                  <SettingsIcon
                                    ref={settingsIconRef}
                                    size={22}
                                    className="h-4.5 w-4.5 sm:h-5 sm:w-5 md:h-5.5 md:w-5.5"
                                  />
                                ) : service.id === 'cybersecurity' ? (
                                  <ShieldCheckIcon
                                    ref={shieldCheckIconRef}
                                    size={22}
                                    className="inline-flex items-center justify-center h-4.5 w-4.5 sm:h-5 sm:w-5 md:h-5.5 md:w-5.5"
                                  />
                                ) : (
                                  <Icon className="h-4.5 w-4.5 sm:h-5 sm:w-5 md:h-5.5 md:w-5.5" strokeWidth={1.75} />
                                )}
                              </span>
                            </div>

                            <CubertoText
                              as="h3"
                              duration={1.45}
                              staggerAmount={0.35}
                              className={`mt-2 font-display font-bold leading-[1.26] tracking-[-0.02em] text-[#000000] dark:text-[#FFFFFF] md:mt-4 md:leading-[1.18] md:tracking-[-0.025em] ${
                                isWide
                                  ? 'text-[13.5px] sm:text-[16px] md:text-[25px]'
                                  : 'text-[13.5px] sm:text-[16px] md:text-[21px]'
                              }`}
                            >
                              {service.title}
                            </CubertoText>

                            <CubertoText
                              as="p"
                              duration={1.4}
                              staggerAmount={0.45}
                              delay={0.06}
                              className={`mt-1.5 line-clamp-2 font-sans leading-[1.48] text-[#000000] dark:text-[#FFFFFF] md:mt-2.5 md:line-clamp-none md:leading-[1.58] ${
                                isWide
                                  ? 'text-[11.5px] sm:text-[12.5px] md:max-w-[370px] md:text-[14.5px]'
                                  : 'text-[11.5px] sm:text-[12.5px] md:text-[13.5px]'
                              }`}
                            >
                              {service.description}
                            </CubertoText>
                          </div>

                          <div className="mt-2.5 flex items-center justify-end gap-3 pt-0.5 md:mt-5 md:justify-start md:pt-1">
                            <span
                              aria-hidden="true"
                              className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-[#000000] bg-[#FFFFFF] text-[#000000] transition-all duration-300 group-hover:border-[#000000] group-hover:bg-[#000000] group-hover:text-[#FFFFFF] dark:border-[#FFFFFF] dark:bg-[#000000] dark:text-[#FFFFFF] dark:group-hover:border-[#FFFFFF] dark:group-hover:bg-[#FFFFFF] dark:group-hover:text-[#000000] sm:h-8 sm:w-8 md:h-9 md:w-9"
                            >
                              <ArrowUpRight
                                className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5 md:h-4 md:w-4"
                                strokeWidth={2}
                              />
                            </span>
                            {isWide && (
                              <span className="hidden font-sans text-xs font-semibold tracking-wide text-[#000000] transition-colors duration-300 dark:text-[#FFFFFF] md:inline-block">
                                {content.learnMore}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Right Column: Unboxed 3D Studio Visual Stage (elevated in Z-space + Parallax on desktop) */}
                        <div
                          className={`relative z-10 order-1 mb-2.5 flex w-full items-center justify-center md:order-none md:mb-0 md:[transform:translate3d(var(--parallax-x,0px),var(--parallax-y,0px),55px)] md:[transition:transform_180ms_ease-out] ${
                            service.id === 'iot'
                              ? 'md:w-[46%] md:justify-center lg:pe-2'
                              : isWide
                                ? 'md:w-[46%] md:justify-end'
                                : 'md:w-[48%] md:justify-end'
                          }`}
                        >
                          <motion.div
                            animate={{
                              y: isHovered ? -7 : 0,
                              scale: isHovered ? 1.08 : 1,
                            }}
                            transition={{ type: 'spring', stiffness: 240, damping: 20 }}
                            className={`relative flex w-full items-center justify-center ${
                              service.id === 'web'
                                ? 'h-[92px] sm:h-[116px] md:h-[224px] md:max-w-[336px]'
                                : isWide
                                  ? 'h-[92px] sm:h-[116px] md:h-[224px] md:max-w-[320px] md:p-2.5'
                                  : 'h-[92px] sm:h-[116px] md:h-[196px]'
                            }`}
                          >
                            {/* Soft Elliptical Floor Contact Shadow */}
                            <div
                              aria-hidden="true"
                              className={`pointer-events-none absolute left-1/2 h-4 w-3/4 -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.22)_0%,transparent_72%)] blur-md transition-all duration-500 group-hover:w-4/5 group-hover:opacity-90 dark:bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.9)_0%,transparent_75%)] ${
                                isWide ? 'bottom-2' : 'bottom-0.5'
                              }`}
                            />
                            <picture className="contents">
                              {artworkSpec && (
                                <source
                                  type="image/webp"
                                  srcSet={artworkSpec.webpSrcSet}
                                  sizes={artworkSpec.sizes}
                                />
                              )}
                              <img
                                src={artworkSpec?.fallbackSrc ?? service.artwork}
                                alt={service.title}
                                width={
                                  service.id === 'web'
                                    ? 800
                                    : service.id === 'mobile'
                                      ? 781
                                      : service.id === 'ai'
                                        ? 779
                                        : service.id === 'iot'
                                          ? 782
                                          : 777
                                }
                                height={service.id === 'web' ? 533 : 800}
                                loading="lazy"
                                decoding="async"
                                className="relative z-10 h-full w-full select-none object-contain object-center drop-shadow-[0_18px_28px_rgba(0,0,0,0.22)] transition-transform duration-500 dark:drop-shadow-[0_24px_38px_rgba(0,0,0,0.88)]"
                              />
                            </picture>
                          </motion.div>
                        </div>
                      </>
                    )}
                  </article>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Clients Marquee — Placed at the very bottom of the Experts section */}
      <div className="relative z-10 mt-7 w-full -translate-y-1 lg:mt-8 lg:-translate-y-1.5">
        <div
          dir="ltr"
          aria-label="ArtiCode Clients"
          className="relative w-full overflow-hidden py-1.5 [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)] [-webkit-mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]"
        >
          <div className="flex w-max animate-[marquee_68s_linear_infinite] items-center will-change-transform motion-reduce:animate-none">
            {[0, 1].map((halfIndex) => (
              <div
                key={halfIndex}
                aria-hidden={halfIndex === 1 ? 'true' : undefined}
                className="flex shrink-0 items-center"
              >
                {[0, 1].map((repeatIndex) =>
                  (
                    [
                      'LQMAH',
                      'Beckah Exchange',
                      'YCA Birmingham',
                      'Owis Al-Qarni Waqf',
                      'Niola Lounge',
                    ] as const
                  ).map((clientName) => (
                    <div
                      key={`${halfIndex}-${repeatIndex}-${clientName}`}
                      className="flex shrink-0 items-center gap-10 pe-10 sm:gap-12 sm:pe-12 lg:gap-14 lg:pe-14"
                    >
                      <span
                        data-cursor-invert="true"
                        className="inline-block select-none whitespace-nowrap py-1.5 font-display text-[1.15rem] font-semibold leading-none tracking-[-0.025em] text-[#000000] transition-colors duration-300 dark:text-[#FFFFFF] sm:text-[1.35rem] lg:text-[1.55rem]"
                      >
                        {clientName}
                      </span>
                      <span
                        aria-hidden="true"
                        className="h-1 w-1 shrink-0 rounded-full bg-[#000000] dark:bg-[#FFFFFF]"
                      />
                    </div>
                  )),
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Service Detail Modal / Popup when a Service Card is clicked */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {activeService && (
              <motion.div
                dir={lang === 'ar' ? 'rtl' : 'ltr'}
                data-section-theme={sectionTheme}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{
                  duration: prefersReducedMotion ? 0 : 0.24,
                  ease: EASE_OUT,
                }}
                onClick={() => setActiveService(null)}
                className={`${
                  sectionTheme === 'dark' ? 'dark' : ''
                } fixed inset-0 z-[120] flex items-center justify-center overscroll-contain bg-black/75 px-3.5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md sm:p-6 lg:p-8`}
              >
                <motion.div
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="service-modal-title"
                  initial={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.975, y: 14 }
                  }
                  animate={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: 1, scale: 1, y: 0 }
                  }
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 0.985, y: 10 }
                  }
                  transition={{
                    duration: prefersReducedMotion ? 0 : 0.32,
                    ease: EASE,
                  }}
                  onClick={(e) => e.stopPropagation()}
                  className="relative flex max-h-[min(89dvh,680px)] w-full max-w-[396px] flex-col overflow-hidden rounded-[22px] border border-[#000000] bg-[#FFFFFF] p-0 text-[#000000] shadow-[0_32px_80px_-20px_rgba(0,0,0,0.35)] dark:border-[#FFFFFF] dark:bg-[#000000] dark:text-[#FFFFFF] dark:shadow-[0_36px_96px_-18px_rgba(0,0,0,0.92)] sm:block sm:max-h-[92vh] sm:max-w-[1000px] sm:overflow-x-hidden sm:overflow-y-auto sm:rounded-[32px] sm:p-9 lg:px-12 lg:py-11"
                >
                  {/* Subtle Geometric & Technical Decorative Background Layer */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
                  >
                    {/* Top-Right Concentric Architectural Contour Arcs (Mirrored in RTL) */}
                    <svg
                      viewBox="0 0 240 200"
                      fill="none"
                      className="absolute -top-2 -right-2 h-28 w-36 text-black/15 rtl:right-auto rtl:-left-2 rtl:-scale-x-100 dark:text-white/15 sm:h-48 sm:w-56"
                    >
                      <path
                        d="M48 0 C48 78, 112 136, 196 136 L240 136"
                        stroke="currentColor"
                        strokeWidth="1.25"
                      />
                      <path
                        d="M24 0 C24 92, 98 160, 196 160 L240 160"
                        stroke="currentColor"
                        strokeWidth="1.25"
                      />
                      <path
                        d="M0 0 C0 106, 84 184, 196 184 L240 184"
                        stroke="currentColor"
                        strokeWidth="1.25"
                      />
                    </svg>

                    {/* Bottom-Left Subtle Geometric Architectural Ribbons (Mirrored in RTL) */}
                    <svg
                      viewBox="0 0 220 140"
                      fill="none"
                      className="absolute bottom-0 left-0 h-20 w-32 text-black/10 rtl:left-auto rtl:right-0 rtl:-scale-x-100 dark:text-white/10 sm:h-32 sm:w-52"
                    >
                      <path
                        d="M-16 44 H42 C52 44 60 50 65 59 L106 140 H12 L-16 84 Z"
                        fill="currentColor"
                      />
                      <path
                        d="M78 86 H128 C137 86 145 92 149 100 L170 140 H102 L75 86 Z"
                        fill="currentColor"
                        opacity="0.72"
                      />
                    </svg>
                  </div>

                  {/* Mobile Pinned Header Bar (< 640px): Keeps Eyebrow & Close Button Accessible at All Times */}
                  <div className="relative z-20 flex shrink-0 items-center justify-between gap-2 border-b border-[#000000] bg-[#FFFFFF] px-4 py-2 backdrop-blur-md dark:border-[#FFFFFF] dark:bg-[#000000] sm:hidden">
                    <div className="group/pill inline-flex items-center gap-2 rounded-full border border-[#000000] bg-[#FFFFFF] px-3 py-1 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] dark:border-[#FFFFFF] dark:bg-[#000000]">
                      <activeService.icon
                        className="h-3.5 w-3.5 text-[#000000] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/pill:scale-110 dark:text-[#FFFFFF]"
                        strokeWidth={2}
                      />
                      <span className="font-sans text-[11px] font-semibold tracking-tight text-[#000000] dark:text-[#FFFFFF]">
                        {content.eyebrow}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveService(null)}
                      aria-label={content.closeLabel}
                      className="group/close inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#000000] bg-[#FFFFFF] text-[#000000] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000] motion-reduce:transition-none dark:border-[#FFFFFF] dark:bg-[#000000] dark:text-[#FFFFFF] dark:hover:border-[#FFFFFF] dark:hover:bg-[#FFFFFF] dark:hover:text-[#000000]"
                    >
                      <X
                        className="h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/close:rotate-90 motion-reduce:transition-none"
                        strokeWidth={2}
                      />
                    </button>
                  </div>

                  {/* Desktop Top Close Button (>= 640px) */}
                  <button
                    type="button"
                    onClick={() => setActiveService(null)}
                    aria-label={content.closeLabel}
                    className="group/close absolute top-5 right-5 z-20 hidden h-10 w-10 items-center justify-center rounded-full border border-[#000000] bg-[#FFFFFF] text-[#000000] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[#000000] hover:bg-[#000000] hover:text-[#FFFFFF] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000] motion-reduce:transition-none rtl:right-auto rtl:left-5 dark:border-[#FFFFFF] dark:bg-[#000000] dark:text-[#FFFFFF] dark:hover:border-[#FFFFFF] dark:hover:bg-[#FFFFFF] dark:hover:text-[#000000] sm:inline-flex"
                  >
                    <X
                      className="h-4.5 w-4.5 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/close:rotate-90 motion-reduce:transition-none"
                      strokeWidth={2}
                    />
                  </button>

                  {/* Scrollable Content Area on Mobile / Standard Layout Container on Desktop */}
                  <div className="relative z-10 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-4 pt-2 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:overflow-visible sm:p-0">
                    {/* Main Two-Column Reference Split Layout */}
                    <div className="grid grid-cols-1 items-center gap-2 sm:gap-8 lg:grid-cols-12 lg:gap-11">
                      {/* Left Column: 3D Visual Stage */}
                      <div className="group/stage relative flex items-center justify-center pt-0 sm:pt-2 lg:col-span-5 lg:pt-0">
                        {/* 3D Service Artwork + Grounded Studio Reflection Shadow */}
                        <div className="relative flex h-[102px] w-full max-w-[184px] items-center justify-center sm:h-[268px] sm:max-w-[360px] lg:h-[346px] lg:max-w-[390px]">
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute bottom-1 left-1/2 h-3.5 w-2/3 -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.22)_0%,rgba(0,0,0,0.07)_48%,transparent_75%)] blur-md transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/stage:w-4/5 group-hover/stage:opacity-85 motion-reduce:transition-none dark:bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.88)_0%,transparent_76%)] sm:bottom-1.5 sm:h-6 sm:w-3/4"
                          />
                          <picture className="contents">
                            {SERVICE_ARTWORK_SPECS[activeService.id] && (
                              <source
                                type="image/webp"
                                srcSet={SERVICE_ARTWORK_SPECS[activeService.id].webpSrcSet}
                                sizes={SERVICE_ARTWORK_SPECS[activeService.id].sizes}
                              />
                            )}
                            <img
                              src={
                                SERVICE_ARTWORK_SPECS[activeService.id]?.fallbackSrc ??
                                activeService.artwork
                              }
                              alt={activeService.title}
                              width={
                                activeService.id === 'software' || activeService.id === 'web'
                                  ? 800
                                  : 780
                              }
                              height={
                                activeService.id === 'software' || activeService.id === 'web'
                                  ? 534
                                  : 800
                              }
                              loading="eager"
                              decoding="async"
                              referrerPolicy="no-referrer"
                              className="relative z-10 h-full w-full select-none object-contain object-center drop-shadow-[0_14px_24px_rgba(0,0,0,0.18)] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/stage:-translate-y-1.5 group-hover/stage:scale-[1.025] motion-reduce:transition-none motion-reduce:group-hover/stage:translate-y-0 motion-reduce:group-hover/stage:scale-100 dark:drop-shadow-[0_20px_32px_rgba(0,0,0,0.88)] sm:drop-shadow-[0_20px_32px_rgba(0,0,0,0.18)] sm:dark:drop-shadow-[0_26px_42px_rgba(0,0,0,0.88)]"
                            />
                          </picture>
                        </div>
                      </div>

                      {/* Right Column: Eyebrow Pill, Display Title, Accent Bar, Description, Capabilities & CTA */}
                      <div className="flex min-w-0 flex-col items-start text-start lg:col-span-7">
                        {/* Desktop Eyebrow Pill with Service Icon (>= 640px) */}
                        <div className="group/pill hidden items-center gap-2.5 rounded-full border border-[#000000] bg-[#FFFFFF] px-4 py-1.5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none dark:border-[#FFFFFF] dark:bg-[#000000] sm:inline-flex">
                          <activeService.icon
                            className="h-4 w-4 text-[#000000] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/pill:scale-110 motion-reduce:transition-none dark:text-[#FFFFFF]"
                            strokeWidth={2}
                          />
                          <span className="font-sans text-xs font-semibold tracking-tight text-[#000000] dark:text-[#FFFFFF]">
                            {content.eyebrow}
                          </span>
                        </div>

                        {/* Large Service Title */}
                        <h3
                          id="service-modal-title"
                          data-cursor-invert="true"
                          className="mt-0 text-balance font-display text-[1.28rem] font-extrabold leading-[1.15] tracking-[-0.028em] text-[#000000] rtl:leading-[1.2] rtl:tracking-normal dark:text-[#FFFFFF] sm:mt-4 sm:text-4xl sm:leading-[1.06] sm:tracking-[-0.032em] lg:text-[2.75rem]"
                        >
                          {activeService.title}
                        </h3>

                        {/* Strict Black & White Accent Bar */}
                        <div
                          aria-hidden="true"
                          className="mt-1.5 h-[3.5px] w-11 rounded-full bg-[#000000] dark:bg-[#FFFFFF] sm:mt-3.5 sm:h-[4.5px] sm:w-14"
                        />

                        {/* Full Service Description */}
                        <p className="mt-2 max-w-[58ch] font-sans text-[12.75px] font-normal leading-[1.52] text-[#000000] dark:text-[#FFFFFF] sm:mt-5 sm:text-[16px] sm:leading-[1.68]">
                          {activeService.fullDescription}
                        </p>

                        {/* Core Capabilities Section Header + Extending Hairline Rule */}
                        <div className="mt-3 flex w-full items-center gap-2.5 sm:mt-7 sm:gap-4">
                          <h4 className="shrink-0 font-sans text-[10px] font-bold uppercase tracking-[0.14em] text-[#000000] rtl:tracking-normal dark:text-[#FFFFFF] sm:text-xs sm:tracking-[0.2em]">
                            {content.deliverablesTitle}
                          </h4>
                          <div
                            aria-hidden="true"
                            className="h-px flex-1 bg-[#000000] dark:bg-[#FFFFFF]"
                          />
                        </div>

                        {/* Organized Capability Cards (Compact 1-Col on Mobile, 2x2 on Tablet/Desktop) */}
                        <div className="mt-2 grid w-full grid-cols-1 gap-1.5 sm:mt-4 sm:grid-cols-2 sm:gap-3.5">
                          {activeService.deliverables.map((item, idx) => {
                            const capIcons =
                              SERVICE_CAPABILITY_ICONS[activeService.id] || [
                                Layers,
                                Cpu,
                                BarChart3,
                                Cloud,
                              ];
                            const CapIcon = capIcons[idx % capIcons.length];
                            return (
                              <div
                                key={item}
                                className="group/cap flex min-w-0 items-center gap-2.5 rounded-xl border border-[#000000] bg-[#FFFFFF] px-3 py-2 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:bg-[#000000] hover:text-[#FFFFFF] motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:border-[#FFFFFF] dark:bg-[#000000] dark:hover:bg-[#FFFFFF] dark:hover:text-[#000000] sm:gap-3.5 sm:rounded-2xl sm:px-4 sm:py-3.5"
                              >
                                <span className="flex h-6 w-6 shrink-0 items-center justify-center text-[#000000] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/cap:scale-110 group-hover/cap:text-[#FFFFFF] motion-reduce:transition-none motion-reduce:group-hover/cap:scale-100 dark:text-[#FFFFFF] dark:group-hover/cap:text-[#000000] sm:h-8 sm:w-8">
                                  <CapIcon
                                    className="h-4 w-4 sm:h-5 sm:w-5"
                                    strokeWidth={1.85}
                                  />
                                </span>
                                <span className="min-w-0 break-words font-sans text-[12px] font-medium leading-[1.3] text-[#000000] transition-colors duration-300 group-hover/cap:text-[#FFFFFF] dark:text-[#FFFFFF] dark:group-hover/cap:text-[#000000] sm:text-[13.5px] sm:leading-[1.35]">
                                  {item}
                                </span>
                              </div>
                            );
                          })}
                        </div>

                        {/* Prominent Rounded CTA Button */}
                        <div className="mt-3 flex w-full items-center justify-stretch sm:mt-7 sm:justify-end sm:pt-1">
                          <a
                            href="#contact"
                            onClick={() => setActiveService(null)}
                            className="group/cta inline-flex w-full items-center justify-center gap-2.5 rounded-full border border-[#000000] bg-[#000000] px-5 py-2.5 font-sans text-[13px] font-semibold text-[#FFFFFF] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:bg-[#FFFFFF] hover:text-[#000000] active:translate-y-0 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#000000] motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:border-[#FFFFFF] dark:bg-[#FFFFFF] dark:text-[#000000] dark:hover:bg-[#000000] dark:hover:text-[#FFFFFF] sm:w-auto sm:gap-3 sm:px-7 sm:py-3.5 sm:text-[14px]"
                          >
                            <span className="truncate sm:whitespace-nowrap">
                              {content.startWithService}
                            </span>
                            <ArrowUpRight
                              className="h-4 w-4 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/cta:translate-x-0.5 group-hover/cta:-translate-y-0.5 motion-reduce:transition-none rtl:-scale-x-100 rtl:group-hover/cta:-translate-x-0.5"
                              strokeWidth={2}
                            />
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
      </section>
      {/* Hold runway so Expertise stays pinned at its bottom while the Our Projects diagonal wipe sweeps across the viewport on desktop */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden h-[145vh] w-full md:block motion-reduce:hidden"
      />
    </>
  );
}

