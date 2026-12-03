"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

function cn(...inputs: (string | undefined | null | false)[]): string {
  return inputs.filter(Boolean).join(" ");
}

const glassButtonVariants = cva(
  "relative isolate cursor-pointer rounded-full transition-all",
  {
    variants: {
      size: {
        default: "text-base font-semibold",
        sm: "text-sm font-semibold",
        lg: "text-lg font-semibold",
        icon: "h-10 w-10 font-semibold",
      },
    },
    defaultVariants: {
      size: "default",
    },
  },
);

const glassButtonTextVariants = cva(
  "glass-button-text pointer-events-none relative select-none",
  {
    variants: {
      size: {
        default: "block px-6 py-3.5 tracking-tighter",
        sm: "block px-4 py-2 tracking-tighter",
        lg: "block px-8 py-4 tracking-tighter",
        icon: "flex h-10 w-10 items-center justify-center leading-none",
      },
    },
    defaultVariants: {
      size: "default",
    },
  },
);

export interface GlassButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof glassButtonVariants> {
  contentClassName?: string;
}

const GlassButton = React.forwardRef<HTMLButtonElement, GlassButtonProps>(
  ({ className, children, size, contentClassName, type = "button", ...props }, ref) => {
    return (
      <div
        className={cn(
          "glass-button-wrap rounded-full",
          className,
        )}
      >
        <button
          type={type}
          className={cn("glass-button", glassButtonVariants({ size }))}
          ref={ref}
          {...props}
        >
          <span
            className={cn(
              glassButtonTextVariants({ size }),
              contentClassName,
            )}
          >
            {children}
          </span>
        </button>
        <div className="glass-button-shadow rounded-full" aria-hidden="true"></div>
      </div>
    );
  },
);
GlassButton.displayName = "GlassButton";

export { GlassButton, glassButtonVariants };

export default GlassButton;
