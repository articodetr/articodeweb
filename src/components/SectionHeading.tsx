import type { ReactNode } from 'react';
import { Sparkles } from 'lucide-react';
import { CubertoText, Reveal } from '@/components/motion';

function formatHeadlineWithBrandAccent(title: ReactNode): ReactNode {
  if (typeof title !== 'string') return title;

  // If the headline has a comma (English ',' or Arabic '،'), highlight the second clause
  const commaMatch = title.match(/^([^,،]+[,،]\s*)(.+)$/);
  if (commaMatch) {
    return (
      <>
        <span>{commaMatch[1]}</span>
        <span className="text-brand-gradient">{commaMatch[2]}</span>
      </>
    );
  }

  // Otherwise highlight the final two words for balanced typographic emphasis
  const words = title.trim().split(/\s+/);
  if (words.length >= 4) {
    const splitIndex = words.length - 2;
    const lead = words.slice(0, splitIndex).join(' ');
    const tail = words.slice(splitIndex).join(' ');
    return (
      <>
        <span>{lead} </span>
        <span className="text-brand-gradient">{tail}</span>
      </>
    );
  }

  return title;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  tone = 'auto',
  indexCode: _indexCode,
  invertCursor = false,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: string;
  align?: 'left' | 'center';
  tone?: 'auto' | 'light' | 'dark';
  indexCode?: string;
  invertCursor?: boolean;
}) {
  const alignment =
    align === 'center' ? 'items-center text-center mx-auto' : 'items-start text-start';
  const forceDark = tone === 'dark';

  return (
    <div className={`flex max-w-3xl flex-col gap-4 ${alignment}`}>
      <Reveal y={16}>
        <div
          className={`inline-flex items-center gap-2.5 rounded-full px-4 py-1.5 backdrop-blur-md ${
            forceDark
              ? 'border border-[#FFFFFF] bg-[#000000]'
              : 'border border-[#000000] bg-[#FFFFFF] dark:border-[#FFFFFF] dark:bg-[#000000]'
          }`}
        >
          <Sparkles
            className={`h-3.5 w-3.5 fill-current ${
              forceDark ? 'text-[#FFFFFF]' : 'text-[#000000] dark:text-[#FFFFFF]'
            }`}
          />
          <span
            className={`font-sans text-xs font-medium tracking-wide ${
              forceDark ? 'text-[#FFFFFF]' : 'text-[#000000] dark:text-[#FFFFFF]'
            }`}
          >
            {eyebrow}
          </span>
        </div>
      </Reveal>

      <CubertoText
        as="h2"
        duration={1.65}
        staggerAmount={0.55}
        dataCursorInvert={invertCursor}
        className={`heading-section text-balance font-display text-[2.25rem] font-extrabold leading-[1.05] tracking-[-0.04em] rtl:leading-[1.18] rtl:tracking-normal sm:text-[3rem] lg:text-[3.5rem] ${
          forceDark ? 'text-[#FFFFFF]' : 'text-[#000000] dark:text-[#FFFFFF]'
        }`}
      >
        {formatHeadlineWithBrandAccent(title)}
      </CubertoText>

      {description && (
        <CubertoText
          as="p"
          scrub={0.5}
          start="top 90%"
          end="top 62%"
          duration={1.45}
          staggerAmount={0.5}
          className={`max-w-2xl font-sans text-[17px] font-normal leading-[1.64] tracking-[-0.013em] rtl:leading-[1.78] rtl:tracking-normal sm:text-[18.5px] ${
            forceDark ? 'text-[#FFFFFF]' : 'text-[#000000] dark:text-[#FFFFFF]'
          }`}
        >
          {description}
        </CubertoText>
      )}
    </div>
  );
}

