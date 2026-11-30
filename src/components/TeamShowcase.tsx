import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { LinkedinIcon, WhatsAppIcon } from '@/components/ui/team-01';
import type { TeamMember } from '@/data/content';
import { getWhatsAppUrl } from '@/data/contact';
import { useLang } from '@/i18n';
import { TEAM_IMAGE_SPECS } from '@/lib/imagePreload';

gsap.registerPlugin(ScrollTrigger);

type TeamShowcaseProps = {
  members: TeamMember[];
};

/**
 * Calibrated focal positioning for each real leadership photograph so faces
 * and shoulders sit in balanced editorial alignment without altering the people.
 */
function getPortraitObjectPosition(initials: string): string {
  switch (initials) {
    case 'JA':
      return 'object-[50%_22%]';
    case 'MA':
      return 'object-[50%_18%]';
    case 'EA':
      return 'object-[50%_20%]';
    default:
      return 'object-center';
  }
}

function TeamMemberCard({
  member,
  lang,
}: {
  member: TeamMember;
  lang: 'en' | 'ar';
}) {
  const contactHref = getWhatsAppUrl(
    lang === 'ar'
      ? `مرحباً، أود التواصل مع ${member.name}.`
      : `Hello, I'd like to contact ${member.name}.`,
  );

  return (
    <div
      role="listitem"
      className="team-card-reveal group flex flex-col items-center justify-start gap-3 sm:justify-center sm:gap-6"
    >
      {/* Team Member Photograph / Monochrome Portrait Frame */}
      <a
        href={contactHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={
          lang === 'ar'
            ? `تواصل مع ${member.name} عبر واتساب`
            : `Contact ${member.name} on WhatsApp`
        }
        className="relative block aspect-[4/5] w-full overflow-hidden border border-black/15 bg-[#FFFFFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#000000] dark:border-white/15 dark:bg-[#000000] dark:focus-visible:ring-white"
      >
        {member.image ? (
          <picture className="block h-full w-full">
            {(member.imageWebpSrcSet || TEAM_IMAGE_SPECS[member.initials]?.webpSrcSet) && (
              <source
                type="image/webp"
                srcSet={member.imageWebpSrcSet ?? TEAM_IMAGE_SPECS[member.initials].webpSrcSet}
                sizes={member.imageSizes ?? TEAM_IMAGE_SPECS[member.initials].sizes}
              />
            )}
            <img
              src={member.image}
              alt={member.name}
              width={720}
              height={720}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              className={`h-full w-full object-cover transition-all duration-300 group-hover:grayscale ${getPortraitObjectPosition(
                member.initials,
              )}`}
            />
          </picture>
        ) : (
          /* Monochrome Architectural Portrait Frame for Laila Qasim (LQ) */
          <div className="flex h-full w-full flex-col items-center justify-between border border-black/15 bg-[#FFFFFF] p-3.5 text-[#000000] transition-all duration-300 group-hover:border-[#000000] dark:border-white/15 dark:bg-[#000000] dark:text-[#FFFFFF] dark:group-hover:border-[#FFFFFF] sm:p-7">
            <div className="flex w-full items-center justify-between gap-1 font-mono text-[8.5px] tracking-[0.12em] text-[#000000] dark:text-[#FFFFFF] sm:text-[10px] sm:tracking-[0.18em]">
              <span dir="ltr">ARTICODE</span>
              <span dir="ltr">DIRECTOR</span>
            </div>

            <div className="flex h-16 w-16 items-center justify-center border border-black/20 transition-transform duration-300 group-hover:scale-105 dark:border-white/20 sm:h-28 sm:w-28">
              <span
                dir="ltr"
                className="font-display text-2xl font-bold tracking-[-0.04em] text-[#000000] dark:text-[#FFFFFF] sm:text-4xl"
              >
                {member.initials}
              </span>
            </div>

            <span
              dir="ltr"
              className="text-center font-mono text-[8px] leading-tight tracking-[0.12em] text-[#000000] dark:text-[#FFFFFF] sm:text-[10px] sm:tracking-[0.2em]"
            >
              PRODUCTION DELIVERY
            </span>
          </div>
        )}
      </a>

      {/* Centered Name, Role & Social Links */}
      <div className="flex w-full min-w-0 flex-col items-center justify-center gap-2 text-center sm:gap-4">
        <div className="flex w-full min-w-0 flex-col items-center justify-center gap-1 sm:gap-2">
          <h3 className="w-full text-balance font-display text-[14.5px] font-bold leading-[1.24] tracking-[-0.02em] text-[#000000] dark:text-[#FFFFFF] sm:text-2xl sm:font-bold sm:leading-normal sm:tracking-[-0.036em]">
            {member.name}
          </h3>
          <p className="w-full text-[11.5px] font-normal leading-[1.35] text-[#000000] dark:text-[#FFFFFF] sm:text-sm sm:leading-normal">
            {member.role}
          </p>
        </div>

        <div className="flex gap-1.5 sm:gap-2">
          <a
            href={contactHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={
              lang === 'ar'
                ? `تواصل مع ${member.name} عبر واتساب`
                : `${member.name} WhatsApp`
            }
            className="rounded-full p-2 text-[#000000] transition-colors hover:bg-black/10 dark:text-[#FFFFFF] dark:hover:bg-white/10"
          >
            <WhatsAppIcon size={16} />
          </a>
          <a
            href={contactHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={
              lang === 'ar'
                ? `لينكدإن / تواصل مع ${member.name}`
                : `${member.name} LinkedIn / contact`
            }
            className="rounded-full p-2 text-[#000000] transition-colors hover:bg-black/10 dark:text-[#FFFFFF] dark:hover:bg-white/10"
          >
            <LinkedinIcon size={16} />
          </a>
        </div>
      </div>
    </div>
  );
}

export function TeamShowcase({ members }: TeamShowcaseProps) {
  const { lang } = useLang();
  const gridRef = useRef<HTMLDivElement>(null);
  const hasRevealedCardsRef = useRef<boolean>(false);

  useEffect(() => {
    const gridEl = gridRef.current;
    if (!gridEl) return;

    const cards = Array.from(
      gridEl.querySelectorAll<HTMLElement>('.team-card-reveal'),
    );
    if (cards.length === 0) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || hasRevealedCardsRef.current) {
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

    const playEntrance = () => {
      if (hasRevealedCardsRef.current) return;
      hasRevealedCardsRef.current = true;
      gsap.to(cards, {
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
        },
      });
    };

    const st = ScrollTrigger.create({
      trigger: gridEl,
      start: 'top 86%',
      once: true,
      onEnter: playEntrance,
    });

    const rect = gridEl.getBoundingClientRect();
    if (rect.top <= (window.innerHeight || 900) * 0.88) {
      playEntrance();
      st.kill();
    }

    return () => {
      st.kill();
    };
  }, []);

  return (
    <div className="mt-8 sm:mt-10 lg:mt-14">
      <div
        ref={gridRef}
        role="list"
        className="grid grid-cols-2 gap-x-3.5 gap-y-6 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4"
      >
        {members.map((member) => (
          <TeamMemberCard
            key={member.initials}
            member={member}
            lang={lang}
          />
        ))}
      </div>
    </div>
  );
}
