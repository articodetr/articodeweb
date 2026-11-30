import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CubertoText, Reveal } from '@/components/motion';
import {
  CardContent,
  GlassFilter,
  LiquidCard,
} from '@/components/ui/liquid-glass-card';
import { useLang } from '@/i18n';

gsap.registerPlugin(ScrollTrigger);

interface ClientReviewItem {
  id: string;
  name: { en: string; ar: string };
  role: { en: string; ar: string };
  quote: { en: string; ar: string };
}

const ROW_ONE_REVIEWS: ClientReviewItem[] = [
  {
    id: 'alex-morgan',
    name: { en: 'Alex Morgan', ar: 'أليكس مورغان' },
    role: { en: 'Startup Founder', ar: 'مؤسس شركة ناشئة' },
    quote: {
      en: '“ArtiCode transformed our idea into a professional digital experience. The attention to detail, smooth communication, and overall quality were impressive.”',
      ar: '«حوّلت آرتي كود فكرتنا إلى تجربة رقمية احترافية. كان الاهتمام بالتفاصيل، وسلاسة التواصل، والجودة الشاملة أموراً لافتة حقاً.»',
    },
  },
  {
    id: 'daniel-carter',
    name: { en: 'Daniel Carter', ar: 'دانيال كارتر' },
    role: { en: 'Business Owner', ar: 'صاحب عمل' },
    quote: {
      en: '“We needed a modern website that truly represented our brand. ArtiCode delivered a clean, elegant, and high-performing solution that exceeded our expectations.”',
      ar: '«كنا بحاجة إلى موقع إلكتروني حديث يمثّل علامتنا التجارية بصدق، وقد قدّمت آرتي كود حلاً نظيفاً وأنيقاً وعالي الأداء فاق توقعاتنا.»',
    },
  },
  {
    id: 'sophia-bennett',
    name: { en: 'Sophia Bennett', ar: 'صوفيا بينيت' },
    role: { en: 'Product Manager', ar: 'مديرة منتج' },
    quote: {
      en: '“From the initial concept to the final product, the entire process was smooth. The team understood our vision and turned it into an intuitive digital experience.”',
      ar: '«من الفكرة الأولية وحتى المنتج النهائي، كانت العملية برمّتها سلسة. فهم الفريق رؤيتنا وحوّلها إلى تجربة رقمية بديهية.»',
    },
  },
  {
    id: 'james-wilson',
    name: { en: 'James Wilson', ar: 'جيمس ويلسون' },
    role: { en: 'Tech Entrepreneur', ar: 'رائد أعمال تقني' },
    quote: {
      en: '“The automation solutions made a real difference in our daily operations. Everything feels more organized, efficient, and easier to manage.”',
      ar: '«أحدثت حلول الأتمتة فرقاً حقيقياً في عملياتنا اليومية. أصبح كل شيء أكثر تنظيماً وكفاءة وسهولة في الإدارة.»',
    },
  },
];

const ROW_TWO_REVIEWS: ClientReviewItem[] = [
  {
    id: 'olivia-parker',
    name: { en: 'Olivia Parker', ar: 'أوليفيا باركر' },
    role: { en: 'Mobile App Founder', ar: 'مؤسِّسة تطبيق جوال' },
    quote: {
      en: '“Working with ArtiCode was a great experience. They helped us bring our mobile app idea to life with a modern interface and seamless functionality.”',
      ar: '«كان العمل مع آرتي كود تجربة رائعة. ساعدونا في إخراج فكرة تطبيق الجوال الخاص بنا إلى النور بواجهة حديثة ووظائف سلسة.»',
    },
  },
  {
    id: 'ethan-brooks',
    name: { en: 'Ethan Brooks', ar: 'إيثان بروكس' },
    role: { en: 'Company Director', ar: 'مدير شركة' },
    quote: {
      en: '“What stood out most was their technical approach and attention to security. They understood our requirements and delivered a solution with confidence.”',
      ar: '«أكثر ما ميّزهم هو نهجهم التقني واهتمامهم بالأمان. استوعبوا متطلباتنا وقدّموا الحل بثقة وإتقان.»',
    },
  },
  {
    id: 'emily-richardson',
    name: { en: 'Emily Richardson', ar: 'إيميلي ريتشاردسون' },
    role: { en: 'Marketing Director', ar: 'مديرة التسويق' },
    quote: {
      en: '“ArtiCode brought a fresh perspective to our digital presence. The design, performance, and user experience came together beautifully.”',
      ar: '«قدّمت آرتي كود منظوراً متجدداً لحضورنا الرقمي، حيث اجتمع التصميم والأداء وتجربة المستخدم بتناغم جميل.»',
    },
  },
  {
    id: 'ryan-mitchell',
    name: { en: 'Ryan Mitchell', ar: 'رايان ميتشل' },
    role: { en: 'Startup Co-Founder', ar: 'شريك مؤسس لشركة ناشئة' },
    quote: {
      en: '“A creative and technically skilled team. They made a complex project feel simple and delivered exactly the kind of digital solution we were looking for.”',
      ar: '«فريق مبدع ومتمكّن تقنياً. جعلوا مشروعاً معقداً يبدو بسيطاً، وقدّموا بالضبط نوع الحل الرقمي الذي كنا نبحث عنه.»',
    },
  },
];

function MonochromeAvatar({ name }: { name: string }) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  return (
    <div
      aria-hidden="true"
      className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-black/[0.09] bg-[linear-gradient(180deg,#FFFFFF_0%,#F4F4F6_100%)] text-[#111111] shadow-[0_2px_6px_rgba(0,0,0,0.05),inset_0_1px_0_rgba(255,255,255,1)] sm:h-11 sm:w-11"
    >
      {/* Subtle architectural portrait silhouette SVG */}
      <svg
        viewBox="0 0 44 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute inset-0 h-full w-full"
      >
        <circle cx="22" cy="22" r="21" stroke="#111111" strokeOpacity="0.08" strokeWidth="1" />
        <circle cx="22" cy="15.5" r="5.5" stroke="#111111" strokeOpacity="0.18" strokeWidth="1.2" />
        <path
          d="M10.5 36.5C12.3 30.8 16.6 27.5 22 27.5C27.4 27.5 31.7 30.8 33.5 36.5"
          stroke="#111111"
          strokeOpacity="0.18"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>
      <span className="relative z-10 font-mono text-[10px] font-bold tracking-wider text-[#111111] sm:text-[11px]">
        {initials}
      </span>
    </div>
  );
}

function ReviewStars() {
  return (
    <div
      aria-label="5 out of 5 stars"
      className="inline-flex shrink-0 items-center gap-0.5 text-[#111111]"
    >
      {[0, 1, 2, 3, 4].map(( idx ) => (
        <svg
          key={idx}
          viewBox="0 0 16 16"
          fill="currentColor"
          aria-hidden="true"
          className="h-3 w-3 sm:h-3.5 sm:w-3.5"
        >
          <path d="M8 1.35l1.92 3.89 4.29.62-3.1 3.03.73 4.27L8 11.14l-3.84 2.02.73-4.27-3.1-3.03 4.29-.62L8 1.35z" />
        </svg>
      ))}
    </div>
  );
}

function ReviewCard({
  item,
  lang,
}: {
  item: ClientReviewItem;
  lang: 'en' | 'ar';
}) {
  const displayName = item.name[lang];
  const displayRole = item.role[lang];
  const displayQuote = item.quote[lang];

  return (
    <article
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      className="group relative flex w-[min(calc(100vw-32px),276px)] shrink-0 text-start text-[#111111] transition-transform duration-300 ease-out hover:-translate-y-0.5 sm:w-[370px] lg:w-[410px]"
    >
      <LiquidCard
        includeFilter={false}
        wrapperClassName="h-full w-full"
        className="h-full w-full justify-between rounded-3xl border-black/[0.08] max-sm:gap-3 max-sm:rounded-[20px] max-sm:py-4 sm:py-7"
      >
        <CardContent className="flex h-full flex-col justify-between max-sm:px-4 sm:px-7">
          {/* Top Row: Circular Client Profile Avatar + Name + Role + Star Rating */}
          <div className="relative z-10 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
            <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3.5">
              <MonochromeAvatar name={displayName} />
              <div className="min-w-0 flex-1">
                <h3 className="font-display text-[14px] font-bold leading-snug tracking-[-0.015em] text-[#0A0A0A] max-sm:whitespace-normal max-sm:break-words sm:truncate sm:text-[16.5px]">
                  {displayName}
                </h3>
                <p className="mt-0.5 font-sans text-[11.5px] font-medium text-[#52525B] max-sm:whitespace-normal max-sm:break-words sm:truncate sm:text-[12.5px]">
                  {displayRole}
                </p>
              </div>
            </div>
            <div className="pt-0 sm:pt-1">
              <ReviewStars />
            </div>
          </div>

          {/* Review Body Copy */}
          <p className="relative z-10 mt-3 font-sans text-[12.5px] font-normal leading-[1.55] tracking-[-0.01em] text-[#1C1C1E] rtl:leading-[1.68] rtl:tracking-normal sm:mt-5 sm:text-[15.25px] sm:leading-[1.66] sm:rtl:leading-[1.78]">
            {displayQuote}
          </p>
        </CardContent>
      </LiquidCard>
    </article>
  );
}

export function ReviewsSection() {
  const { lang } = useLang();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const rowOneTrackRef = useRef<HTMLDivElement>(null);
  const rowTwoTrackRef = useRef<HTMLDivElement>(null);
  const rowOneTweenRef = useRef<gsap.core.Tween | null>(null);
  const rowTwoTweenRef = useRef<gsap.core.Tween | null>(null);

  const eyebrowText =
    lang === 'ar' ? 'آراء العملاء' : 'CLIENT TESTIMONIALS';
  const headingText =
    lang === 'ar' ? 'ماذا يقول عملاؤنا' : 'WHAT OUR CLIENTS SAY';

  useEffect(() => {
    const sectionEl = sectionRef.current;
    const stageEl = stageRef.current;
    const track1 = rowOneTrackRef.current;
    const track2 = rowTwoTrackRef.current;
    if (!sectionEl || !track1 || !track2) return;

    const reducedMotionQuery = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    );

    if (reducedMotionQuery.matches) {
      gsap.set([track1, track2], { clearProps: 'transform' });
      if (stageEl) {
        gsap.set(stageEl, { clearProps: 'transform,opacity' });
      }
      return;
    }

    const ctx = gsap.context(() => {
      // Subtle entrance animation when ReviewsSection enters the viewport
      if (stageEl) {
        gsap.fromTo(
          stageEl,
          {
            y: 28,
            opacity: 0,
            force3D: true,
          },
          {
            y: 0,
            opacity: 1,
            duration: 0.9,
            ease: 'power3.out',
            onComplete: () => {
              gsap.set(stageEl, { clearProps: 'transform,opacity,willChange' });
            },
            scrollTrigger: {
              trigger: sectionEl,
              start: 'top 86%',
              toggleActions: 'play none none none',
            },
          },
        );
      }

      const syncStickyTop = () => {
        const vh = window.innerHeight || 0;
        const stickyTop = Math.min(0, vh - sectionEl.offsetHeight);
        sectionEl.style.top = `${stickyTop}px`;
      };
      syncStickyTop();

      // Keep ReviewsSection pinned via native CSS sticky (avoiding GSAP pin-spacer DOM reparenting
      // that causes React removeChild NotFoundError on route unmount) while Contact slides upward over it.
      ScrollTrigger.create({
        trigger: sectionEl,
        start: () =>
          sectionEl.offsetHeight > window.innerHeight
            ? 'bottom bottom'
            : 'top top',
        end: () => `+=${window.innerHeight}`,
        invalidateOnRefresh: true,
        onLeave: () => {
          sectionEl.style.visibility = 'hidden';
        },
        onEnterBack: () => {
          sectionEl.style.visibility = 'visible';
        },
        onRefresh: (self) => {
          syncStickyTop();
          sectionEl.style.visibility = self.progress >= 1 ? 'hidden' : 'visible';
        },
      });

      // Row 1: Continuous smooth infinite marquee moving Left (-50% -> 0% or 0% -> -50%)
      // Since each track renders 2 identical sets of cards back-to-back, translating xPercent by -50
      // loops seamlessly with zero jump or gap.
      gsap.set(track1, { xPercent: 0, force3D: true });
      rowOneTweenRef.current = gsap.to(track1, {
        xPercent: -50,
        duration: 46,
        ease: 'none',
        repeat: -1,
        force3D: true,
      });

      // Row 2: Independent continuous smooth infinite marquee moving in the opposite direction (Right: -50% -> 0%)
      gsap.set(track2, { xPercent: -50, force3D: true });
      rowTwoTweenRef.current = gsap.to(track2, {
        xPercent: 0,
        duration: 50,
        ease: 'none',
        repeat: -1,
        force3D: true,
      });
    }, sectionEl);

    return () => {
      sectionEl.style.visibility = '';
      sectionEl.style.top = '';
      rowOneTweenRef.current?.kill();
      rowTwoTweenRef.current?.kill();
      rowOneTweenRef.current = null;
      rowTwoTweenRef.current = null;
      ctx.revert();
    };
  }, []);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => window.cancelAnimationFrame(id);
  }, [lang]);

  const handleRowOnePause = () => {
    if (rowOneTweenRef.current) {
      gsap.to(rowOneTweenRef.current, {
        timeScale: 0,
        duration: 0.45,
        ease: 'power2.out',
        overwrite: true,
      });
    }
  };

  const handleRowOneResume = () => {
    if (rowOneTweenRef.current) {
      gsap.to(rowOneTweenRef.current, {
        timeScale: 1,
        duration: 0.6,
        ease: 'power2.inOut',
        overwrite: true,
      });
    }
  };

  const handleRowTwoPause = () => {
    if (rowTwoTweenRef.current) {
      gsap.to(rowTwoTweenRef.current, {
        timeScale: 0,
        duration: 0.45,
        ease: 'power2.out',
        overwrite: true,
      });
    }
  };

  const handleRowTwoResume = () => {
    if (rowTwoTweenRef.current) {
      gsap.to(rowTwoTweenRef.current, {
        timeScale: 1,
        duration: 0.6,
        ease: 'power2.inOut',
        overwrite: true,
      });
    }
  };

  return (
    <section
      ref={sectionRef}
      id="reviews"
      aria-labelledby="reviews-heading"
      data-section-theme="light"
      className="sticky top-0 z-20 flex min-h-[100svh] w-full flex-col justify-center overflow-hidden border-t border-b border-black/[0.08] bg-[#FFFFFF] pt-20 pb-14 text-[#000000] sm:py-24 md:min-h-[100dvh] lg:py-28 motion-reduce:static motion-reduce:min-h-0"
    >
      <GlassFilter />
      <div ref={stageRef} className="w-full will-change-transform">
        {/* Section Heading */}
        <div className="container-x mb-7 flex flex-col items-center text-center sm:mb-14 lg:mb-16">
          <Reveal y={12}>
            <span className="inline-block font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-[#000000] rtl:font-sans rtl:text-xs rtl:font-semibold rtl:tracking-normal sm:text-xs">
              {eyebrowText}
            </span>
          </Reveal>

          <CubertoText
            as="h2"
            duration={1.45}
            staggerAmount={0.45}
            dataCursorInvert
            className="heading-section mt-2.5 max-w-2xl text-balance font-display text-[1.85rem] font-extrabold leading-[1.05] tracking-[-0.04em] text-[#000000] rtl:leading-[1.18] rtl:tracking-normal sm:mt-4 sm:text-[3rem] lg:text-[3.5rem]"
          >
            <span id="reviews-heading">{headingText}</span>
          </CubertoText>
        </div>

        {/* Two-Row Opposite-Direction Infinite Marquee Stage with Pure White Edge Masks */}
        <div
          dir="ltr"
          className="relative mx-auto w-full max-w-[1680px] overflow-hidden"
        >
          {/* Left Edge Pure White (#FFFFFF) Fade Mask */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-20 w-5 bg-gradient-to-r from-[#FFFFFF] via-[#FFFFFF]/70 to-transparent sm:w-28 sm:via-[#FFFFFF]/90 md:w-40 lg:w-56"
          />

          {/* Right Edge Pure White (#FFFFFF) Fade Mask */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-20 w-5 bg-gradient-to-l from-[#FFFFFF] via-[#FFFFFF]/70 to-transparent sm:w-28 sm:via-[#FFFFFF]/90 md:w-40 lg:w-56"
          />

          <div className="flex flex-col gap-2 sm:gap-4">
            {/* ROW 1 — Continuous Horizontal Movement (Leftward) */}
            <div
              onMouseEnter={handleRowOnePause}
              onMouseLeave={handleRowOneResume}
              className="flex w-full overflow-hidden py-2 sm:py-3"
            >
              <div
                ref={rowOneTrackRef}
                className="flex w-max shrink-0 items-stretch will-change-transform"
              >
                {[0, 1].map((copyIdx) => (
                  <div
                    key={`row1-copy-${copyIdx}`}
                    aria-hidden={copyIdx === 1 ? 'true' : undefined}
                    className="flex shrink-0 items-stretch gap-3.5 pr-3.5 sm:gap-6 sm:pr-6"
                  >
                    {ROW_ONE_REVIEWS.map((item) => (
                      <ReviewCard
                        key={`r1-${copyIdx}-${item.id}`}
                        item={item}
                        lang={lang}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {/* ROW 2 — Continuous Horizontal Movement (Rightward / Opposite Direction) */}
            <div
              onMouseEnter={handleRowTwoPause}
              onMouseLeave={handleRowTwoResume}
              className="flex w-full overflow-hidden py-2 sm:py-3"
            >
              <div
                ref={rowTwoTrackRef}
                className="flex w-max shrink-0 items-stretch will-change-transform"
              >
                {[0, 1].map((copyIdx) => (
                  <div
                    key={`row2-copy-${copyIdx}`}
                    aria-hidden={copyIdx === 1 ? 'true' : undefined}
                    className="flex shrink-0 items-stretch gap-3.5 pr-3.5 sm:gap-6 sm:pr-6"
                  >
                    {ROW_TWO_REVIEWS.map((item) => (
                      <ReviewCard
                        key={`r2-${copyIdx}-${item.id}`}
                        item={item}
                        lang={lang}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
