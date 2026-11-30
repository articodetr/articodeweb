"use client"

// Weight Sweep Preloader — a type-specimen loading gate adapted for ArtiCode.
// The page is one giant counter set in a variable grotesk on a pure black
// screen, and as the load climbs from 000 to 100 the numerals thicken from
// hairline to black: the weight axis is the progress bar. A specimen HUD reads
// out the live weight alongside the official ArtiCode logo mark, a tick rail
// fills along the foot, and at 100 — after a brief hold — the entire black
// gate lifts vertically upward off the viewport to reveal the website beneath.
//
// One file, React only. Every rule in the scoped <style> is .wsp- prefixed.

import * as React from "react"
import { LOGO_ASSETS } from "@/lib/imagePreload"

export interface SweepPalette {
  /** The specimen sheet background. */
  paper: string
  /** The numerals, HUD type, and tick rail. */
  ink: string
}

export type SweepPreset = "paper" | "ink" | "vermilion" | "bone"

export interface WeightSweepPreloaderProps {
  /** Content revealed once the gate lifts. Ignored while `loop` is set. */
  children?: React.ReactNode
  /** Run forever as a showcase: children are never revealed, onComplete never fires. */
  loop?: boolean
  /**
   * Real loading progress, 0–100. Leave undefined to run the built-in
   * simulated load over `durationMs`. The count holds until this hits 100.
   */
  progress?: number
  /** Length of the simulated load. Defaults to 3600ms. */
  durationMs?: number
  /** Starting colours. Defaults to "ink" (pure black background, pure white ink). */
  preset?: SweepPreset
  /** Colour overrides, merged over the preset. */
  palette?: { paper?: string; ink?: string }
  /** Top-left line of the HUD. */
  label?: string
  /** Bottom-left caption beside the rail. */
  caption?: string
  /** Lightest and heaviest weight of the sweep. Defaults to [100, 900]. */
  weights?: [number, number]
  /** Corner type, the rail and the live weight readout. Defaults to true. */
  hud?: boolean
  /** Show the official ArtiCode logo mark in the HUD. Defaults to true. */
  showLogo?: boolean
  /** Face for the numerals. Variable fonts sweep smoothly; static ones step. */
  fontFamily?: string
  /** Face for the HUD. */
  monoFamily?: string
  /** Root height. A definite length, never a percentage. */
  height?: string
  /** Hold completion at 98% until true. Defaults to true. */
  ready?: boolean
  /** Fired once, after the gate has lifted completely off the viewport. */
  onComplete?: () => void
  /** Extra root class names. */
  className?: string
}

// Strict ArtiCode monochrome pure Black (#000000) and pure White (#FFFFFF) presets
const PRESETS: { [K in SweepPreset]: SweepPalette } = {
  ink: { paper: "#000000", ink: "#FFFFFF" },
  paper: { paper: "#FFFFFF", ink: "#000000" },
  vermilion: { paper: "#000000", ink: "#FFFFFF" },
  bone: { paper: "#000000", ink: "#FFFFFF" },
}

const SANS_STACK =
  '"Inter Tight", "Inter Variable", "Inter", "Manrope", "Segoe UI Variable Display", "SF Pro Display", "Helvetica Neue", system-ui, sans-serif'
const MONO_STACK = '"JetBrains Mono", "Manrope", "SF Mono", ui-monospace, Menlo, Consolas, monospace'

const TICKS = 40
const HOLD_MS = 260
const LIFT_MS = 900

// #region timeline
// Pure helpers, lifted out and executed by tests/weight-sweep-preloader.test.mjs.

/** Clamp to [0, 1]. */
export function wspClamp01(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v
}

/**
 * The simulated load at time fraction t ∈ [0, 1], as a percentage. Eased in and
 * out, with two short stalls so it reads like real assets arriving, and never
 * runs backwards. Exactly 0 at t = 0 and exactly 100 at t = 1.
 */
export function wspSimulated(t: number) {
  const k = wspClamp01(t)
  const ease = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2
  const stall = 0.035 * Math.sin(k * Math.PI * 3) * Math.sin(k * Math.PI)
  return Math.max(0, Math.min(100, (ease - stall) * 100))
}

/** The weight drawn at a given percentage, between the lightest and heaviest. */
export function wspWeight(pct: number, lo: number, hi: number) {
  const a = Math.max(1, Math.min(1000, lo))
  const b = Math.max(1, Math.min(1000, hi))
  return Math.round(a + (b - a) * wspClamp01(pct / 100))
}

/** Tracking in em for a weight: hairlines sit open, black sits tight. */
export function wspTracking(weight: number) {
  return -0.02 - 0.06 * wspClamp01((weight - 100) / 800)
}

/** How many of the rail's ticks are lit at a percentage. */
export function wspTicks(pct: number, total: number) {
  return Math.round(wspClamp01(pct / 100) * total)
}

/** Zero-padded three-digit count. */
export function wspPad(pct: number) {
  const n = Math.max(0, Math.min(100, Math.floor(pct)))
  return (n < 10 ? "00" : n < 100 ? "0" : "") + n
}
// #endregion

const WSP_CSS = `
.wsp-root {
  position: relative;
  width: 100%;
  overflow: hidden;
  isolation: isolate;
  direction: ltr;
  text-align: left;
  background: transparent;
}
.wsp-root:has(.wsp-gate[data-phase="lift"]) {
  pointer-events: none;
}
.wsp-gate {
  position: absolute;
  inset: 0;
  z-index: 2;
  overflow: hidden;
  container-type: size;
  background: var(--wsp-paper);
  color: var(--wsp-ink);
  border-bottom: 1px solid rgba(255, 255, 255, 0.16);
  transform: translate3d(0, 0%, 0);
  will-change: transform;
  transition: transform 900ms cubic-bezier(0.76, 0, 0.24, 1) !important;
  -webkit-font-smoothing: antialiased;
  cursor: default;
  user-select: none;
}
.wsp-gate[data-phase="lift"] {
  transform: translate3d(0, -100%, 0);
  pointer-events: none;
}
.wsp-gate[data-loop="true"] {
  cursor: pointer;
}
.wsp-hud {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: clamp(18px, 3.2cqw, 34px) clamp(18px, 3.2cqw, 40px) 0;
  font-family: var(--wsp-mono);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: .2em;
  text-transform: uppercase;
}
.wsp-brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.wsp-brand-logo {
  height: 16px;
  width: auto;
  object-fit: contain;
  display: block;
  flex-shrink: 0;
}
.wsp-hud > span:last-child {
  opacity: .55;
  font-variant-numeric: tabular-nums;
  text-align: right;
}
.wsp-rule {
  position: absolute;
  left: clamp(18px, 3.2cqw, 40px);
  right: clamp(18px, 3.2cqw, 40px);
  top: calc(clamp(18px, 3.2cqw, 34px) + 22px);
  height: 0;
  border-top: 0.5px solid currentColor;
  opacity: .18;
}
.wsp-count {
  position: absolute;
  left: clamp(6px, 1.4cqw, 22px);
  bottom: 0;
  margin: 0;
  font-family: var(--wsp-sans);
  line-height: .74;
  white-space: nowrap;
  font-size: min(70cqh, 43cqw);
  font-variant-numeric: tabular-nums;
  font-feature-settings: "tnum" 1, "ss01" 1;
  transform: translateY(6%);
  will-change: font-weight;
}
.wsp-foot {
  position: absolute;
  left: clamp(18px, 3.2cqw, 40px);
  right: clamp(18px, 3.2cqw, 40px);
  top: calc(clamp(18px, 3.2cqw, 34px) + 38px);
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  font-family: var(--wsp-mono);
  font-size: 10px;
  letter-spacing: .2em;
  text-transform: uppercase;
}
.wsp-foot > span {
  opacity: .55;
  white-space: nowrap;
}
.wsp-rail {
  display: flex;
  align-items: flex-end;
  gap: 0;
  flex: 0 1 min(46cqw, 520px);
  justify-content: space-between;
  height: 11px;
}
.wsp-tick {
  width: 1px;
  height: 5px;
  background: currentColor;
  opacity: .2;
  transition: opacity 180ms linear;
}
.wsp-tick[data-major="true"] {
  height: 11px;
}
.wsp-tick[data-on="true"] {
  opacity: 1;
}
.wsp-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
@media (prefers-reduced-motion: reduce) {
  .wsp-tick {
    transition: none;
  }
}
`

export default function WeightSweepPreloader({
  children,
  loop = false,
  progress,
  durationMs = 3600,
  preset = "ink",
  palette,
  label = "ARTICODE — SYSTEMS & AI",
  caption = "Initializing architecture",
  weights = [100, 900],
  hud = true,
  showLogo = true,
  fontFamily = SANS_STACK,
  monoFamily = MONO_STACK,
  height = "100svh",
  ready = true,
  onComplete,
  className = "",
}: WeightSweepPreloaderProps) {
  const colors = { ...(PRESETS[preset] || PRESETS.ink), ...(palette || {}) }
  const isDarkPaper =
    colors.paper.trim().toLowerCase() === "#000000" ||
    colors.paper.trim().toLowerCase() === "#000"
  const sheetLogo = isDarkPaper ? LOGO_ASSETS.white : LOGO_ASSETS.black

  const [pct, setPct] = React.useState(0)
  const [phase, setPhase] = React.useState(
    "load" as "load" | "hold" | "lift" | "done"
  )
  const [run, setRun] = React.useState(0)
  const [reduced, setReduced] = React.useState(false)
  const onCompleteRef = React.useRef(onComplete)
  onCompleteRef.current = onComplete
  const progressRef = React.useRef(progress)
  progressRef.current = progress
  const readyRef = React.useRef(ready)
  readyRef.current = ready

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => setReduced(mq.matches)
    sync()
    mq.addEventListener("change", sync)
    return () => mq.removeEventListener("change", sync)
  }, [])

  // The count: simulated, or eased toward the real progress, never backwards.
  React.useEffect(() => {
    if (phase !== "load") return
    let raf = 0
    let shown = 0
    const t0 = performance.now()
    const dur = Math.max(400, durationMs)
    const tick = (now: number) => {
      const real = progressRef.current
      const rawTarget =
        real === undefined
          ? wspSimulated((now - t0) / dur)
          : Math.max(0, Math.min(100, Number(real) || 0))
      const target = readyRef.current ? rawTarget : Math.min(rawTarget, 98)
      shown = reduced
        ? Math.max(shown, target)
        : Math.max(shown, shown + (target - shown) * 0.18)
      if (target >= 100 && shown > 99.6) shown = 100
      setPct(shown)
      if (shown >= 100) {
        setPhase("hold")
        return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [phase, run, durationMs, reduced])

  // Brief hold at 100% → upward curtain lift → done (or loop back to start).
  React.useEffect(() => {
    if (phase === "hold") {
      const t = setTimeout(() => {
        if (loop) {
          replay()
          return
        }
        setPhase("lift")
      }, HOLD_MS)
      return () => clearTimeout(t)
    }
    if (phase === "lift") {
      const t = setTimeout(() => {
        setPhase("done")
        if (!loop) onCompleteRef.current?.()
      }, LIFT_MS)
      return () => clearTimeout(t)
    }
    return undefined
  }, [phase, loop])

  const replay = () => {
    setPct(0)
    setPhase("load")
    setRun((r) => r + 1)
  }

  const [lo, hi] = weights
  const weight = wspWeight(pct, lo, hi)
  const lit = wspTicks(pct, TICKS)
  const count = wspPad(pct)
  const done = phase === "done"

  return (
    <div
      dir="ltr"
      lang="en"
      className={"wsp-root " + className}
      style={
        {
          height,
          "--wsp-paper": colors.paper,
          "--wsp-ink": colors.ink,
          "--wsp-sans": fontFamily,
          "--wsp-mono": monoFamily,
        } as React.CSSProperties
      }
    >
      <style>{WSP_CSS}</style>
      {loop ? null : children}
      {done && !loop ? null : (
        <div
          className="wsp-gate"
          data-phase={phase}
          data-loop={loop}
          role="progressbar"
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.floor(pct)}
          onClick={loop && phase === "hold" ? replay : undefined}
        >
          {hud ? (
            <>
              <div className="wsp-hud" aria-hidden="true">
                <span className="wsp-brand">
                  {showLogo ? (
                    <picture className="contents">
                      <source type="image/webp" srcSet={sheetLogo.webp} />
                      <img
                        src={sheetLogo.png}
                        alt="ArtiCode"
                        width={20}
                        height={18}
                        loading="eager"
                        fetchPriority="high"
                        decoding="async"
                        draggable={false}
                        className="wsp-brand-logo"
                      />
                    </picture>
                  ) : null}
                  <span>{label}</span>
                </span>
                <span>wght {weight}</span>
              </div>
              <div className="wsp-rule" aria-hidden="true" />
            </>
          ) : null}
          <p
            className="wsp-count"
            aria-hidden="true"
            style={{
              fontWeight: weight,
              fontVariationSettings: "'wght' " + weight,
              letterSpacing: wspTracking(weight) + "em",
            }}
          >
            {count}
          </p>
          {hud ? (
            <div className="wsp-foot" aria-hidden="true">
              <span>{caption}</span>
              <div className="wsp-rail">
                {Array.from({ length: TICKS + 1 }, (_, i) => (
                  <i
                    key={i}
                    className="wsp-tick"
                    data-major={i % 10 === 0}
                    data-on={i <= lit}
                  />
                ))}
              </div>
            </div>
          ) : null}
          <span className="wsp-sr" aria-live="polite">
            {phase === "load" ? "" : "Loaded"}
          </span>
        </div>
      )}
    </div>
  )
}
