import { ArrowUpRight, Check, Minus, Award, Shield, Zap, Code2, Clock, Lock } from 'lucide-react';
import { SectionHeading } from '@/components/SectionHeading';
import { CountUp, Reveal } from '@/components/motion';
import { getComparisons, getStrengths } from '@/data/content';
import { useLang } from '@/i18n';

const ICONS = [Award, Shield, Zap, Code2, Clock, Lock];
const pad = (n: number) => String(n).padStart(2, '0');

export function Strengths() {
  const { lang, t } = useLang();
  const strengths = getStrengths(lang);
  const comparisons = getComparisons(lang);

  return (
    <section className="relative border-b border-[#000000]/15 bg-[#FFFFFF] py-20 dark:border-[#FFFFFF]/15 dark:bg-[#000000] lg:py-28">
      <div className="container-x">
        {/* Section Heading */}
        <div className="border-b border-[#000000]/15 pb-10 dark:border-[#FFFFFF]/15">
          <SectionHeading
            indexCode="04"
            eyebrow={t.home.strengthsEyebrow}
            title={t.home.strengthsTitle}
            description={t.home.strengthsDescription}
          />
        </div>

        {/* 6 Engineering Advantages — Architectural Hairline Matrix */}
        <Reveal className="mt-12" y={18} amount={0.1}>
          <div className="grid grid-cols-1 overflow-hidden rounded-xl border border-[#000000]/15 bg-[#000000]/15 gap-px dark:border-[#FFFFFF]/15 dark:bg-[#FFFFFF]/15 md:grid-cols-2 lg:grid-cols-3">
            {strengths.map((s, i) => {
              const Icon = ICONS[i % ICONS.length];
              return (
                <article
                  key={s.title}
                  className="group flex flex-col justify-between bg-[#FFFFFF] p-6 text-start transition-colors duration-150 dark:bg-[#000000] sm:p-7"
                >
                  <div>
                    {/* Card Top Metadata Row */}
                    <div className="flex items-center justify-between gap-3">
                      <span
                        dir="ltr"
                        className="font-mono text-xs font-bold tabular-nums text-[#000000] dark:text-[#FFFFFF]"
                      >
                        ADV // {pad(i + 1)}
                      </span>
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#000000]/20 bg-[#FFFFFF] text-[#000000] transition-colors group-hover:border-[#000000] dark:border-[#FFFFFF]/20 dark:bg-[#000000] dark:text-[#FFFFFF] dark:group-hover:border-[#FFFFFF]">
                        <Icon className="h-4.5 w-4.5" strokeWidth={1.85} />
                      </span>
                    </div>

                    {/* Title & Verbatim Description */}
                    <h3 className="mt-5 font-display text-xl font-bold leading-[1.2] tracking-[-0.024em] text-[#000000] rtl:tracking-normal dark:text-[#FFFFFF] sm:text-[1.35rem]">
                      {s.title}
                    </h3>
                    <p className="mt-2.5 font-sans text-[15px] leading-[1.68] tracking-[-0.01em] text-[#000000] rtl:leading-[1.76] rtl:tracking-normal dark:text-[#FFFFFF]">
                      {s.description}
                    </p>
                  </div>

                  {/* Verified Stat Row */}
                  <div className="mt-8 flex items-end justify-between gap-4 border-t border-[#000000]/15 pt-5 dark:border-[#FFFFFF]/15">
                    <div>
                      <span className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#000000] dark:text-[#FFFFFF]">
                        {s.statLabel}
                      </span>
                    </div>
                    <CountUp
                      value={s.stat}
                      className="font-mono text-2xl font-bold leading-none tabular-nums text-[#000000] dark:text-[#FFFFFF] sm:text-3xl"
                    />
                  </div>
                </article>
              );
            })}
          </div>
        </Reveal>

        {/* Vendor vs. ArtiCode Architectural Comparison Ledger */}
        <div className="mt-20">
          <SectionHeading
            eyebrow={t.home.strengthsCompareEyebrow}
            title={t.home.strengthsCompareTitle}
          />

          <Reveal className="mt-10" y={20} amount={0.12}>
            <div className="overflow-hidden rounded-xl border border-[#000000]/15 bg-[#FFFFFF] shadow-[0_16px_40px_-20px_rgba(0,0,0,0.06)] dark:border-[#FFFFFF]/15 dark:bg-[#000000] dark:shadow-[0_24px_56px_-24px_rgba(0,0,0,0.75)]">
              <div className="grid grid-cols-1 divide-y divide-[#000000]/15 dark:divide-[#FFFFFF]/15 md:grid-cols-2 md:divide-x md:divide-y-0 md:rtl:divide-x-reverse">
                {/* Column 1: Typical Vendor */}
                <div className="bg-[#FFFFFF] p-6 text-start dark:bg-[#000000] sm:p-8">
                  <div className="inline-flex items-center gap-2 rounded-md border border-[#000000]/20 bg-[#FFFFFF] px-3 py-1 font-mono text-xs font-semibold text-[#000000] dark:border-[#FFFFFF]/20 dark:bg-[#000000] dark:text-[#FFFFFF]">
                    <Minus className="h-3.5 w-3.5 text-[#000000] dark:text-[#FFFFFF]" />
                    <span>{t.home.strengthsTypical}</span>
                  </div>

                  <ul className="mt-6 divide-y divide-[#000000]/15 dark:divide-[#FFFFFF]/15">
                    {comparisons.map((c, idx) => (
                      <li key={c.typical} className="flex items-start gap-3.5 py-4 first:pt-0 last:pb-0">
                        <span
                          dir="ltr"
                          className="mt-0.5 font-mono text-xs font-semibold tabular-nums text-[#000000] dark:text-[#FFFFFF]"
                        >
                          0{idx + 1}
                        </span>
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border border-[#000000]/20 bg-[#FFFFFF] text-[#000000] dark:border-[#FFFFFF]/20 dark:bg-[#000000] dark:text-[#FFFFFF]">
                          <Minus className="h-3 w-3" />
                        </span>
                        <span className="text-sm leading-relaxed text-[#000000] dark:text-[#FFFFFF]">
                          {c.typical}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Column 2: With ArtiCode */}
                <div className="relative p-6 text-start sm:p-8">
                  <div className="inline-flex items-center gap-2 rounded-md border border-[#000000]/25 bg-[#FFFFFF] px-3 py-1 font-mono text-xs font-bold text-[#000000] dark:border-[#FFFFFF]/25 dark:bg-[#FFFFFF]/10 dark:text-[#FFFFFF]">
                    <Check className="h-3.5 w-3.5 text-[#000000] dark:text-[#FFFFFF]" />
                    <span>{t.home.strengthsUs}</span>
                  </div>

                  <ul className="mt-6 divide-y divide-[#000000]/15 dark:divide-[#FFFFFF]/15">
                    {comparisons.map((c, idx) => (
                      <li key={c.ours} className="flex items-start gap-3.5 py-4 first:pt-0 last:pb-0">
                        <span
                          dir="ltr"
                          className="mt-0.5 font-mono text-xs font-bold tabular-nums text-[#000000] dark:text-[#FFFFFF]"
                        >
                          0{idx + 1}
                        </span>
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded bg-[#000000] text-[#FFFFFF] dark:bg-[#FFFFFF] dark:text-[#000000]">
                          <Check className="h-3 w-3" strokeWidth={2.4} />
                        </span>
                        <span className="text-sm font-semibold leading-relaxed text-[#000000] dark:text-[#FFFFFF]">
                          {c.ours}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Bottom Engineering Consultation Bar */}
              <div className="flex flex-col items-start justify-between gap-6 border-t border-[#000000]/15 bg-[#FFFFFF] p-6 text-start dark:border-[#FFFFFF]/15 dark:bg-[#000000] sm:px-8 md:flex-row md:items-center">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#000000] dark:text-[#FFFFFF] sm:text-xl">
                    {t.home.strengthsCtaTitle}
                  </h3>
                  <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[#000000] dark:text-[#FFFFFF]">
                    {t.home.strengthsCtaDescription}
                  </p>
                </div>
                <a href="#contact" className="btn-primary group shrink-0">
                  <span>{t.home.strengthsCtaAction}</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" />
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
