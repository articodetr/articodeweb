import type { PointerEvent as ReactPointerEvent } from 'react';
import { MessageCircle } from 'lucide-react';
import { Reveal } from '@/components/motion';
import type { TeamMember } from '@/data/content';
import { getWhatsAppUrl } from '@/data/contact';
import { useLang } from '@/i18n';

type TeamShowcaseProps = {
  members: TeamMember[];
};

function moveSpotlight(event: ReactPointerEvent<HTMLElement>) {
  const card = event.currentTarget;
  const bounds = card.getBoundingClientRect();

  card.style.setProperty('--spotlight-x', `${event.clientX - bounds.left}px`);
  card.style.setProperty('--spotlight-y', `${event.clientY - bounds.top}px`);
}

function resetSpotlight(event: ReactPointerEvent<HTMLElement>) {
  event.currentTarget.style.setProperty('--spotlight-x', '50%');
  event.currentTarget.style.setProperty('--spotlight-y', '50%');
}

export function TeamShowcase({ members }: TeamShowcaseProps) {
  const { lang } = useLang();

  return (
    <div className="team-grid mt-14 flex flex-wrap justify-center gap-5" role="list">
      {members.map((member, index) => (
        <Reveal
          key={member.initials}
          role="listitem"
          className="w-full min-w-0 sm:w-[calc((100%_-_1.25rem)/2)] lg:w-[calc((100%_-_3.75rem)/4)]"
          delay={(index % 4) * 0.09}
          y={44}
          scale={0.96}
          amount={0.2}
        >
          <a
            href={getWhatsAppUrl(
              lang === 'ar'
                ? `مرحباً، أود التواصل مع ${member.name}.`
                : `Hello, I'd like to contact ${member.name}.`,
            )}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={lang === 'ar' ? `تواصل مع ${member.name} عبر واتساب` : `Contact ${member.name} on WhatsApp`}
            className="team-card card-surface group relative isolate block aspect-[4/5] h-full cursor-pointer overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-4"
            onPointerMove={moveSpotlight}
            onPointerLeave={resetSpotlight}
          >
            <div className="team-card-visual absolute inset-0 overflow-hidden bg-gradient-to-br from-accent-100 via-accent-50 to-cyan-100">
              {member.image ? (
                <img
                  src={member.image}
                  alt={member.name}
                  width={1000}
                  height={1000}
                  loading="lazy"
                  decoding="async"
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                  className="team-card-image h-full w-full object-cover object-center"
                />
              ) : (
                <div className="team-card-image relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-ink-900 via-accent-950 to-ink-950">
                  <div className="pointer-events-none absolute -end-16 -top-16 h-56 w-56 rounded-full bg-accent-500/20 blur-2xl" />
                  <div className="pointer-events-none absolute -bottom-20 -start-12 h-64 w-64 rounded-full bg-cyan-500/20 blur-2xl" />
                  <div className="relative flex h-24 w-24 items-center justify-center rounded-3xl border border-white/20 bg-white/10 shadow-2xl backdrop-blur-xl">
                    <span className="font-display text-4xl font-bold tracking-tight text-white/95">
                      {member.initials}
                    </span>
                  </div>
                </div>
              )}

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/20 to-transparent" />
              <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/10" />
            </div>

            <div className="team-card-spotlight pointer-events-none absolute inset-0 z-10" aria-hidden="true" />

            <div className="relative z-20 flex h-full items-end p-4 sm:p-5">
              <div className="team-card-caption w-full rounded-2xl border border-white/15 bg-ink-950/70 p-4 text-white shadow-2xl backdrop-blur-xl transition-colors duration-300 group-hover:border-accent-400/40 group-hover:bg-ink-950/85">
                <div className="team-card-accent mb-3 h-px w-9 bg-gradient-to-r from-accent-400 to-cyan-400 rtl:bg-gradient-to-l" />
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-semibold text-white">{member.name}</h3>
                    <p className="mt-0.5 text-xs text-white/70">{member.role}</p>
                  </div>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-white/80 transition-all duration-300 group-hover:bg-emerald-500 group-hover:text-white group-hover:scale-110">
                    <MessageCircle className="h-4 w-4" />
                  </span>
                </div>
              </div>
            </div>
          </a>
        </Reveal>
      ))}
    </div>
  );
}
