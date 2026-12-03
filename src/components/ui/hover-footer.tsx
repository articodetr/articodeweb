"use client";
import React, { useEffect, useRef, useState, useId } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

const VIEWBOX_WIDTH = 480;
const VIEWBOX_HEIGHT = 110;
const STROKE_DASH_LENGTH = 1200;

const TEXT_STYLE: React.CSSProperties = {
  fontFamily: "var(--font-display)",
  fontSize: "72px",
  fontWeight: 800,
  letterSpacing: "0.02em",
  fontVariantLigatures: "none",
};

export const TextHoverEffect = ({
  text,
  duration,
  className,
}: {
  text: string;
  duration?: number;
  automatic?: boolean;
  className?: string;
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const uniqueId = useId().replace(/:/g, "");
  const baseOutlineMaskId = `baseOutlineMask-${uniqueId}`;
  const drawOutlineMaskId = `drawOutlineMask-${uniqueId}`;
  const hoverOutlineMaskId = `hoverOutlineMask-${uniqueId}`;
  const maskGradientId = `revealMask-${uniqueId}`;
  const spotlightMaskId = `spotlightMask-${uniqueId}`;

  const [hovered, setHovered] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [maskPosition, setMaskPosition] = useState({
    cx: VIEWBOX_WIDTH / 2,
    cy: VIEWBOX_HEIGHT / 2,
  });

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) {
      setReducedMotion(true);
      setRevealed(true);
      return;
    }

    let triggered = false;
    const triggerReveal = () => {
      if (triggered) return;
      triggered = true;
      setRevealed(true);
    };

    const checkVisibility = () => {
      if (triggered) return;
      const svgRect = svg.getBoundingClientRect();
      const vh = window.innerHeight || 0;
      if (svgRect.height <= 0 || vh <= 0) return;

      const visibleTop = Math.max(0, svgRect.top);
      const visibleBottom = Math.min(vh, svgRect.bottom);
      const visibleRatio = (visibleBottom - visibleTop) / svgRect.height;
      if (visibleRatio < 0.2) return;

      // On the Home page, CurtainFooter sits fixed behind section#contact (z-20).
      // Wait until the Contact curtain actually lifts into the ARTICODE band so
      // the full stroke draw-in plays live while the user is looking at it.
      const contactCurtain = document.getElementById("contact");
      if (contactCurtain) {
        const contactRect = contactCurtain.getBoundingClientRect();
        if (contactRect.bottom > svgRect.top + svgRect.height * 0.72) {
          return;
        }
      }

      triggerReveal();
    };

    checkVisibility();

    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              if (entries.some((entry) => entry.isIntersecting)) {
                checkVisibility();
              }
            },
            { threshold: [0.1, 0.2, 0.5] },
          )
        : null;

    observer?.observe(svg);
    window.addEventListener("scroll", checkVisibility, { passive: true });
    window.addEventListener("resize", checkVisibility, { passive: true });

    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", checkVisibility);
      window.removeEventListener("resize", checkVisibility);
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;

    const ctm = svg.getScreenCTM();
    if (ctm) {
      const pt = svg.createSVGPoint();
      pt.x = e.clientX;
      pt.y = e.clientY;
      const local = pt.matrixTransform(ctm.inverse());
      setMaskPosition({
        cx: Math.max(0, Math.min(VIEWBOX_WIDTH, local.x)),
        cy: Math.max(0, Math.min(VIEWBOX_HEIGHT, local.y)),
      });
      return;
    }

    const rect = svg.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      setMaskPosition({
        cx: ((e.clientX - rect.left) / rect.width) * VIEWBOX_WIDTH,
        cy: ((e.clientY - rect.top) / rect.height) * VIEWBOX_HEIGHT,
      });
    }
  };

  return (
    <svg
      ref={svgRef}
      direction="ltr"
      role="img"
      aria-label={text}
      width="100%"
      height="100%"
      viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
      preserveAspectRatio="xMidYMid meet"
      xmlns="http://www.w3.org/2000/svg"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onMouseMove={handleMouseMove}
      className={cn(
        "select-none uppercase cursor-pointer text-[#000000] dark:text-[#FFFFFF]",
        className,
      )}
    >
      <defs>
        {/* Outer-only knockout outline mask: solid white fill+stroke minus solid black fill
            merges variable-font overlapping contours cleanly with zero internal line artifacts */}
        <mask
          id={baseOutlineMaskId}
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width={VIEWBOX_WIDTH}
          height={VIEWBOX_HEIGHT}
        >
          <rect
            x="0"
            y="0"
            width={VIEWBOX_WIDTH}
            height={VIEWBOX_HEIGHT}
            fill="black"
          />
          <text
            x={VIEWBOX_WIDTH / 2}
            y="57"
            textAnchor="middle"
            dominantBaseline="central"
            direction="ltr"
            fill="white"
            stroke="white"
            strokeWidth="1.4"
            strokeLinejoin="round"
            strokeLinecap="round"
            style={TEXT_STYLE}
          >
            {text}
          </text>
          <text
            x={VIEWBOX_WIDTH / 2}
            y="57"
            textAnchor="middle"
            dominantBaseline="central"
            direction="ltr"
            fill="black"
            stroke="none"
            style={TEXT_STYLE}
          >
            {text}
          </text>
        </mask>

        {/* Scroll-triggered stroke draw-in knockout mask: animates strokeDashoffset cleanly
            while punching out the glyph interior so internal variable-font overlaps stay hidden */}
        <mask
          id={drawOutlineMaskId}
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width={VIEWBOX_WIDTH}
          height={VIEWBOX_HEIGHT}
        >
          <rect
            x="0"
            y="0"
            width={VIEWBOX_WIDTH}
            height={VIEWBOX_HEIGHT}
            fill="black"
          />
          <motion.text
            x={VIEWBOX_WIDTH / 2}
            y="57"
            textAnchor="middle"
            dominantBaseline="central"
            direction="ltr"
            fill="none"
            stroke="white"
            strokeWidth="1.65"
            strokeLinejoin="round"
            strokeLinecap="round"
            style={TEXT_STYLE}
            initial={{
              strokeDashoffset: STROKE_DASH_LENGTH,
              strokeDasharray: STROKE_DASH_LENGTH,
            }}
            animate={
              revealed
                ? {
                    strokeDashoffset: 0,
                    strokeDasharray: STROKE_DASH_LENGTH,
                  }
                : {
                    strokeDashoffset: STROKE_DASH_LENGTH,
                    strokeDasharray: STROKE_DASH_LENGTH,
                  }
            }
            transition={{
              duration: reducedMotion ? 0 : 3.6,
              ease: "easeInOut",
            }}
          >
            {text}
          </motion.text>
          <text
            x={VIEWBOX_WIDTH / 2}
            y="57"
            textAnchor="middle"
            dominantBaseline="central"
            direction="ltr"
            fill="black"
            stroke="none"
            style={TEXT_STYLE}
          >
            {text}
          </text>
        </mask>

        <mask
          id={hoverOutlineMaskId}
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width={VIEWBOX_WIDTH}
          height={VIEWBOX_HEIGHT}
        >
          <rect
            x="0"
            y="0"
            width={VIEWBOX_WIDTH}
            height={VIEWBOX_HEIGHT}
            fill="black"
          />
          <text
            x={VIEWBOX_WIDTH / 2}
            y="57"
            textAnchor="middle"
            dominantBaseline="central"
            direction="ltr"
            fill="white"
            stroke="white"
            strokeWidth="2.1"
            strokeLinejoin="round"
            strokeLinecap="round"
            style={TEXT_STYLE}
          >
            {text}
          </text>
          <text
            x={VIEWBOX_WIDTH / 2}
            y="57"
            textAnchor="middle"
            dominantBaseline="central"
            direction="ltr"
            fill="black"
            stroke="none"
            style={TEXT_STYLE}
          >
            {text}
          </text>
        </mask>

        <motion.radialGradient
          id={maskGradientId}
          gradientUnits="userSpaceOnUse"
          r={115}
          initial={{ cx: VIEWBOX_WIDTH / 2, cy: VIEWBOX_HEIGHT / 2 }}
          animate={maskPosition}
          transition={{ duration: duration ?? 0.15, ease: "easeOut" }}
        >
          <stop offset="0%" stopColor="white" stopOpacity="1" />
          <stop offset="55%" stopColor="white" stopOpacity="0.65" />
          <stop offset="100%" stopColor="black" stopOpacity="0" />
        </motion.radialGradient>

        <mask
          id={spotlightMaskId}
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width={VIEWBOX_WIDTH}
          height={VIEWBOX_HEIGHT}
        >
          <rect
            x="0"
            y="0"
            width={VIEWBOX_WIDTH}
            height={VIEWBOX_HEIGHT}
            fill={`url(#${maskGradientId})`}
          />
        </mask>
      </defs>

      {/* Subtle ambient background outline */}
      <rect
        x="0"
        y="0"
        width={VIEWBOX_WIDTH}
        height={VIEWBOX_HEIGHT}
        fill="currentColor"
        mask={`url(#${baseOutlineMaskId})`}
        className="transition-opacity duration-300"
        style={{ opacity: hovered ? 0.35 : 0.12 }}
      />

      {/* Animated scroll-triggered stroke draw-in outline */}
      <rect
        x="0"
        y="0"
        width={VIEWBOX_WIDTH}
        height={VIEWBOX_HEIGHT}
        fill="currentColor"
        mask={`url(#${drawOutlineMaskId})`}
        style={{ opacity: 0.45 }}
      />

      {/* Interactive cursor-tracked pure monochrome highlight on hover */}
      <g
        mask={`url(#${hoverOutlineMaskId})`}
        className="transition-opacity duration-300"
        style={{ opacity: hovered ? 1 : 0 }}
      >
        <rect
          x="0"
          y="0"
          width={VIEWBOX_WIDTH}
          height={VIEWBOX_HEIGHT}
          fill="currentColor"
          mask={`url(#${spotlightMaskId})`}
        />
      </g>
    </svg>
  );
};

export const FooterBackgroundGradient = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(125%_125%_at_50%_10%,rgba(255,255,255,0.4)_45%,rgba(0,0,0,0.06)_100%)] dark:bg-[radial-gradient(125%_125%_at_50%_10%,rgba(0,0,0,0.65)_48%,rgba(255,255,255,0.07)_100%)]"
    />
  );
};
