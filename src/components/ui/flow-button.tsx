'use client';

import React from 'react';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface FlowButtonProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  text?: string;
  children?: React.ReactNode;
  href?: string;
  onClick?: (event: React.MouseEvent<HTMLAnchorElement>) => void;
  className?: string;
}

export function FlowButton({
  text = 'Flow Button',
  children,
  href = '#',
  onClick,
  className,
  ...props
}: FlowButtonProps) {
  const content = children ?? text;

  return (
    <a
      href={href}
      onClick={onClick}
      className={cn(
        'group relative inline-flex h-[52px] items-center justify-center gap-1 overflow-hidden rounded-[100px] border border-black/25 bg-[#FFFFFF] px-9 py-3 text-[15px] font-semibold tracking-[-0.012em] text-[#000000] whitespace-nowrap shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_6px_18px_-8px_rgba(0,0,0,0.08)] backdrop-blur-md cursor-pointer select-none transition-all duration-[550ms] ease-[cubic-bezier(0.22,1,0.36,1)] hover:rounded-[12px] hover:border-[#000000] hover:text-[#FFFFFF] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_10px_24px_-8px_rgba(0,0,0,0.32)] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#000000] dark:border-white/25 dark:bg-[#000000] dark:text-[#FFFFFF] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.10),0_10px_24px_-12px_rgba(0,0,0,0.75)] dark:hover:border-white dark:hover:text-[#000000] dark:hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_12px_26px_-10px_rgba(255,255,255,0.22)] dark:focus-visible:outline-white rtl:tracking-normal',
        className
      )}
      style={{
        fontFamily: 'var(--font-sans)',
      }}
      {...props}
    >
      {/* Left arrow (slides in on hover) */}
      <ArrowRight
        aria-hidden="true"
        className="pointer-events-none absolute left-[-25%] z-[9] h-4 w-4 fill-none stroke-[#000000] stroke-[1.85] transition-all duration-[700ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:left-4 group-hover:stroke-[#FFFFFF] dark:stroke-[#FFFFFF] dark:group-hover:stroke-[#000000]"
      />

      {/* Button label */}
      <span className="relative z-[1] -translate-x-3 transition-all duration-[700ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-3">
        {content}
      </span>

      {/* Monochrome expanding fill circle */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-[50%] bg-[#000000] opacity-0 transition-all duration-[720ms] ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:h-[280px] group-hover:w-[280px] group-hover:opacity-100 dark:bg-[#FFFFFF]"
      />

      {/* Right arrow (slides out on hover) */}
      <ArrowRight
        aria-hidden="true"
        className="pointer-events-none absolute right-4 z-[9] h-4 w-4 fill-none stroke-[#000000] stroke-[1.85] transition-all duration-[700ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:right-[-25%] group-hover:stroke-[#FFFFFF] dark:stroke-[#FFFFFF] dark:group-hover:stroke-[#000000]"
      />
    </a>
  );
}

export default FlowButton;
