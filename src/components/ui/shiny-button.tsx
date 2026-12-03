"use client"

import type React from "react"

export interface ShinyButtonProps {
  children: React.ReactNode
  onClick?: (event: React.MouseEvent<HTMLElement>) => void
  href?: string
  size?: "sm" | "md" | "lg"
  className?: string
  ariaLabel?: string
}

const SHINY_BUTTON_CSS = `
@property --gradient-angle {
  syntax: "<angle>";
  initial-value: 0deg;
  inherits: false;
}

@property --gradient-angle-offset {
  syntax: "<angle>";
  initial-value: 0deg;
  inherits: false;
}

@property --gradient-percent {
  syntax: "<percentage>";
  initial-value: 5%;
  inherits: false;
}

@property --gradient-shine {
  syntax: "<color>";
  initial-value: #ffffff;
  inherits: false;
}

.shiny-cta {
  --shiny-cta-bg: #000000;
  --shiny-cta-bg-subtle: rgba(255, 255, 255, 0.25);
  --shiny-cta-fg: #ffffff;
  --shiny-cta-highlight: #ffffff;
  --shiny-cta-highlight-cyan: #ffffff;
  --shiny-cta-highlight-subtle: #ffffff;
  --animation: shiny-gradient-angle linear infinite;
  --duration: 3.4s;
  --shadow-size: 2px;
  --transition: 650ms cubic-bezier(0.22, 1, 0.36, 1);

  isolation: isolate;
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  cursor: pointer;
  outline-offset: 4px;
  padding: 0.95rem 2.15rem;
  font-family: var(--font-sans, 'Manrope', 'IBM Plex Sans Arabic', sans-serif);
  font-size: 0.9375rem;
  line-height: 1.2;
  font-weight: 600;
  letter-spacing: -0.012em;
  border: 1px solid transparent;
  border-radius: 360px;
  color: var(--shiny-cta-fg);
  text-decoration: none;
  white-space: nowrap;
  flex-shrink: 0;
  background:
    linear-gradient(var(--shiny-cta-bg), var(--shiny-cta-bg)) padding-box,
    conic-gradient(
      from calc(var(--gradient-angle) - var(--gradient-angle-offset)),
      transparent,
      var(--shiny-cta-highlight) var(--gradient-percent),
      var(--gradient-shine) calc(var(--gradient-percent) * 2),
      var(--shiny-cta-highlight-cyan) calc(var(--gradient-percent) * 3),
      transparent calc(var(--gradient-percent) * 4)
    ) border-box;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.18),
    inset 0 0 0 1px var(--shiny-cta-bg-subtle),
    0 8px 22px -10px rgba(0, 0, 0, 0.32);
  transition: var(--transition);
  transition-property: --gradient-angle-offset, --gradient-percent, --gradient-shine, transform, box-shadow;
}

:is(html.dark, .dark, [data-section-theme="dark"]) .shiny-cta {
  --shiny-cta-bg: #000000;
  --shiny-cta-bg-subtle: rgba(255, 255, 255, 0.25);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.16),
    inset 0 0 0 1px var(--shiny-cta-bg-subtle),
    0 10px 24px -12px rgba(0, 0, 0, 0.78);
}

.shiny-cta--sm {
  height: 40px;
  padding: 0 1.25rem;
  font-size: 0.8125rem;
}

.shiny-cta--lg {
  height: 52px;
  padding: 0 2.15rem;
  font-size: 0.9375rem;
}

[dir="rtl"] .shiny-cta {
  letter-spacing: 0;
}

.shiny-cta::before,
.shiny-cta::after,
.shiny-cta > span::before {
  content: "";
  pointer-events: none;
  position: absolute;
  left: 50%;
  top: 50%;
  translate: -50% -50%;
  z-index: -1;
}

.shiny-cta:active {
  translate: 0 1px;
}

/* Dots pattern */
.shiny-cta::before {
  --size: calc(100% - var(--shadow-size) * 3);
  --position: 2px;
  --space: calc(var(--position) * 2);
  width: var(--size);
  height: var(--size);
  background: radial-gradient(
    circle at var(--position) var(--position),
    #ffffff calc(var(--position) / 4),
    transparent 0
  ) padding-box;
  background-size: var(--space) var(--space);
  background-repeat: space;
  mask-image: conic-gradient(
    from calc(var(--gradient-angle) + 45deg),
    black,
    transparent 10% 90%,
    black
  );
  -webkit-mask-image: conic-gradient(
    from calc(var(--gradient-angle) + 45deg),
    black,
    transparent 10% 90%,
    black
  );
  border-radius: inherit;
  opacity: 0.28;
  z-index: -1;
}

/* Inner shimmer */
.shiny-cta::after {
  --animation: shiny-cta-shimmer linear infinite;
  width: 100%;
  aspect-ratio: 1;
  border-radius: 50%;
  background: linear-gradient(
    -50deg,
    transparent,
    var(--shiny-cta-highlight),
    var(--shiny-cta-highlight-cyan),
    transparent
  );
  mask-image: radial-gradient(circle at bottom, transparent 42%, black);
  -webkit-mask-image: radial-gradient(circle at bottom, transparent 42%, black);
  opacity: 0.42;
}

.shiny-cta > span {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.shiny-cta > span::before {
  --size: calc(100% + 1.5rem);
  width: var(--size);
  height: calc(100% + 1.25rem);
  border-radius: 9999px;
  background: radial-gradient(
    closest-side,
    rgba(255, 255, 255, 0.28) 0%,
    rgba(255, 255, 255, 0.12) 55%,
    transparent 100%
  );
  filter: blur(8px);
  opacity: 0;
  transition: opacity var(--transition);
  animation: calc(var(--duration) * 1.5) shiny-cta-breathe linear infinite;
}

/* Animate */
.shiny-cta,
.shiny-cta::before,
.shiny-cta::after {
  animation: var(--animation) var(--duration),
    var(--animation) calc(var(--duration) / 0.4) reverse paused;
  animation-composition: add;
}

.shiny-cta:is(:hover, :focus-visible) {
  --gradient-percent: 16%;
  --gradient-angle-offset: 80deg;
  --gradient-shine: var(--shiny-cta-highlight-subtle);
  transform: translateY(-1px);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.28),
    inset 0 0 0 1px rgba(255, 255, 255, 0.32),
    0 12px 26px -10px rgba(0, 0, 0, 0.45);
}

.shiny-cta:is(:hover, :focus-visible),
.shiny-cta:is(:hover, :focus-visible)::before,
.shiny-cta:is(:hover, :focus-visible)::after {
  animation-play-state: running;
}

.shiny-cta:is(:hover, :focus-visible) > span::before {
  opacity: 0.65;
}

@keyframes shiny-gradient-angle {
  to {
    --gradient-angle: 360deg;
  }
}

@keyframes shiny-cta-shimmer {
  to {
    rotate: 360deg;
  }
}

@keyframes shiny-cta-breathe {
  from, to {
    scale: 1;
  }
  50% {
    scale: 1.2;
  }
}
`

export function ShinyButton({
  children,
  onClick,
  href,
  size = "lg",
  className = "",
  ariaLabel,
}: ShinyButtonProps) {
  const sizeClass =
    size === "sm" ? "shiny-cta--sm" : size === "lg" ? "shiny-cta--lg" : ""
  const combinedClassName = ["shiny-cta", sizeClass, className]
    .filter(Boolean)
    .join(" ")

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: SHINY_BUTTON_CSS }} />
      {href ? (
        <a
          href={href}
          onClick={onClick}
          className={combinedClassName}
          aria-label={ariaLabel}
        >
          <span>{children}</span>
        </a>
      ) : (
        <button
          type="button"
          onClick={onClick}
          className={combinedClassName}
          aria-label={ariaLabel}
        >
          <span>{children}</span>
        </button>
      )}
    </>
  )
}

export default ShinyButton
