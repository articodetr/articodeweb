import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2',
  {
    variants: {
      variant: {
        default:
          'border-transparent bg-[#000000] text-[#FFFFFF] hover:bg-[#000000]/80 dark:bg-[#FFFFFF] dark:text-[#000000] dark:hover:bg-[#FFFFFF]/80',
        secondary:
          'border-transparent bg-[#FFFFFF] text-[#000000] hover:bg-[#FFFFFF]/80 dark:bg-[#000000] dark:text-[#FFFFFF] dark:hover:bg-[#000000]/80',
        destructive:
          'border-transparent bg-[#000000] text-[#FFFFFF] hover:bg-[#000000]/80 dark:bg-[#FFFFFF] dark:text-[#000000]',
        outline:
          'border-[#000000]/20 text-[#000000] dark:border-[#FFFFFF]/20 dark:text-[#FFFFFF]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {
  className?: string;
  children?: React.ReactNode;
}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
