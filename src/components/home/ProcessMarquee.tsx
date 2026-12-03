import { useState } from 'react';
import { Compass, DraftingCompass, Code2, ShieldCheck, TrendingUp, Cpu } from 'lucide-react';
import { SectionHeading } from '@/components/SectionHeading';
import { Reveal } from '@/components/motion';
import { getProcessSteps } from '@/data/content';
import { useLang } from '@/i18n';

const STEP_ICONS = [Compass, DraftingCompass, Code2, ShieldCheck, TrendingUp];
const pad = (n: number) => String(n).padStart(2, '0');

export function ProcessMarquee() {
  const { lang, t } = useLang();
  const processSteps = getProcessSteps(lang);
  const cycleSteps = t.cycle.steps;
  const [activeStation, setActiveStation] = useState<number>(0);

  return (
    <section className="relative border-b border-[#000000]/15 bg-[#FFFFFF] py-20 dark:border-[#FFFFFF]/15 dark:bg-[#000000] lg:py-28">
      <div className="container-x">
        {/* Top Section Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-[#000000]/15 pb-10 dark:border-[#FFFFFF]/15 lg:flex-row lg:items-end">
          <SectionHeading
            indexCode="03"
            eyebrow={t.home.processEyebrow}
            title={t.home.processTitle}
            description={t.home.processDescription}
          />
          <div className="flex items-center gap-2 self-start lg:self-end">
            <span
              dir="ltr"
              className="rounded-md border border-[#000000]/20 bg-[#FFFFFF] px-3 py-1.5 font-mono text-xs font-semibold text-[#000000] dark:border-[#FFFFFF]/20 dark:bg-[#000000] dark:text-[#FFFFFF]"
            >
              01 → 0{processSteps.length} {t.home.processStation.toUpperCase()}S
            </span>
          </div>
        </div>

        {/* Part 1: 5-Station Engineering Pipeline */}
        <Reveal className="mt-12" y={18} amount={0.12}>
          <div className="grid grid-cols-1 overflow-hidden rounded-xl border border-[#000000]/15 bg-[#000000]/15 gap-px dark:border-[#FFFFFF]/15 dark:bg-[#FFFFFF]/15 md:grid-cols-5">
            {processSteps.map((step, index) => {
              const Icon = STEP_ICONS[index % STEP_ICONS.length];
              const isSelected = activeStation === index;

              return (
                <article
                  key={step.title}
                  onMouseEnter={() => setActiveStation(index)}
                  onClick={() => setActiveStation(index)}
                  className="group relative flex cursor-pointer flex-col justify-between bg-[#FFFFFF] p-6 text-start transition-colors duration-150 dark:bg-[#000000]"
                >
                  {/* Top Active Accent Bar */}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-x-0 top-0 h-[2px] transition-opacity duration-200 ${
                      isSelected
                        ? 'bg-[#000000] opacity-100 dark:bg-[#FFFFFF]'
                        : 'bg-transparent opacity-0 group-hover:bg-[#000000] group-hover:opacity-100 dark:group-hover:bg-[#FFFFFF]'
                    }`}
                  />

                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-[#000000] dark:text-[#FFFFFF]">
                        <span>{t.home.processStation}</span>
                        <span dir="ltr" className="tabular-nums">
                          {pad(index + 1)}
                        </span>
                      </span>
                      <span
                        className={`flex h-8 w-8 items-center justify-center rounded-md border transition-colors ${
                          isSelected
                            ? 'border-[#000000] bg-[#000000] text-[#FFFFFF] dark:border-[#FFFFFF] dark:bg-[#FFFFFF] dark:text-[#000000]'
                            : 'border-[#000000]/20 bg-[#FFFFFF] text-[#000000] dark:border-[#FFFFFF]/20 dark:bg-[#000000] dark:text-[#FFFFFF]'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                    </div>

                    <h3 className="mt-6 font-display text-[1.18rem] font-bold leading-[1.22] tracking-[-0.022em] text-[#000000] rtl:tracking-normal dark:text-[#FFFFFF]">
                      {step.title}
                    </h3>
                    <p className="mt-2.5 font-sans text-sm leading-[1.68] tracking-[-0.01em] text-[#000000] rtl:leading-[1.76] rtl:tracking-normal dark:text-[#FFFFFF]">
                      {step.description}
                    </p>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[#000000]/15 pt-3 dark:border-[#FFFFFF]/15">
                    <span
                      dir="ltr"
                      className="font-mono text-2xl font-bold tabular-nums text-[#000000] dark:text-[#FFFFFF]"
                    >
                      {pad(index + 1)}
                    </span>
                    <span
                      className={`h-1.5 w-6 rounded-full transition-colors ${
                        isSelected
                          ? 'bg-[#000000] dark:bg-[#FFFFFF]'
                          : 'bg-[#000000]/20 dark:bg-[#FFFFFF]/20'
                      }`}
                    />
                  </div>
                </article>
              );
            })}
          </div>
        </Reveal>

        {/* Part 2: Unified Production Engine Architecture (Preserving Original Cycle Content) */}
        <Reveal className="mt-14" y={20} amount={0.12}>
          <div className="overflow-hidden rounded-xl border border-[#000000]/15 bg-[#FFFFFF] dark:border-[#FFFFFF]/15 dark:bg-[#000000]">
            {/* Sub-header */}
            <div className="flex flex-col justify-between gap-4 border-b border-[#000000]/15 bg-[#FFFFFF] p-6 dark:border-[#FFFFFF]/15 dark:bg-[#000000] sm:px-8 lg:flex-row lg:items-center">
              <div className="text-start">
                <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.18em] text-[#000000] dark:text-[#FFFFFF]">
                  <Cpu className="h-3.5 w-3.5" />
                  <span>{t.cycle.eyebrow}</span>
                  <span>·</span>
                  <span>{t.cycle.centerBadge}</span>
                </div>
                <h3 className="mt-1.5 font-display text-xl font-bold leading-[1.18] tracking-[-0.025em] text-[#000000] rtl:tracking-normal dark:text-[#FFFFFF] sm:text-[1.6rem]">
                  {t.cycle.title}
                </h3>
              </div>
              <p className="max-w-xl text-start font-sans text-sm leading-[1.68] tracking-[-0.01em] text-[#000000] rtl:leading-[1.76] rtl:tracking-normal dark:text-[#FFFFFF] sm:text-[15px]">
                {t.cycle.description}
              </p>
            </div>

            {/* 4 Synchronized Production Pillars */}
            <div className="grid grid-cols-1 divide-y divide-[#000000]/15 dark:divide-[#FFFFFF]/15 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x lg:rtl:divide-x-reverse">
              {cycleSteps.map((pillar) => (
                <div
                  key={pillar.num}
                  className="flex flex-col justify-between p-6 text-start sm:p-7"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        dir="ltr"
                        className="font-mono text-xs font-bold tabular-nums text-[#000000] dark:text-[#FFFFFF]"
                      >
                        [{pillar.num}]
                      </span>
                      <span className="rounded border border-[#000000]/20 bg-[#FFFFFF] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#000000] dark:border-[#FFFFFF]/20 dark:bg-[#000000] dark:text-[#FFFFFF]">
                        {pillar.tag}
                      </span>
                    </div>

                    <h4 className="mt-4 font-display text-base font-bold leading-snug text-[#000000] dark:text-[#FFFFFF]">
                      {pillar.title}
                    </h4>
                    <p className="mt-2 text-xs leading-relaxed text-[#000000] dark:text-[#FFFFFF] sm:text-[13px]">
                      {pillar.desc}
                    </p>
                  </div>

                  <div className="mt-6 flex items-baseline justify-between border-t border-[#000000]/15 pt-4 dark:border-[#FFFFFF]/15">
                    <span
                      dir="ltr"
                      className="font-mono text-xl font-bold tabular-nums text-[#000000] dark:text-[#FFFFFF]"
                    >
                      {pillar.stat}
                    </span>
                    <span className="text-[11px] font-medium text-[#000000] dark:text-[#FFFFFF]">
                      {pillar.statLabel}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
