"use client";

import { useEffect, useRef } from "react";

export interface ParticlesWavesProps {
  /** number of particles per row / column */
  density?: number;
  /** animation speed */
  speed?: number;
  /** vertical wave amplitude */
  amplitude?: number;
  /** distance between particles */
  separation?: number;
  /** color of the particles */
  particleColor?: string;
  /** background color of the scene */
  bgColor?: string;
  /** optional canvas className */
  className?: string;
}

/**
 * A canvas port of the classic three.js "particles waves" demo.
 * A grid of dots rides two overlapping sine waves; dot size and
 * brightness follow the wave height so the field looks like a
 * breathing sheet of light.
 */
export const ParticlesWaves = ({
  density = 50,
  speed = 1,
  amplitude = 50,
  separation = 100,
  particleColor = "#ffffff",
  bgColor = "#000000",
  className = "",
}: ParticlesWavesProps) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );
    let prefersReducedMotion = reducedMotionQuery.matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let isVisible = true;
    let count = 0;
    let raf = 0;

    const desktopAmountX = Math.max(4, Math.round(density));
    const desktopAmountY = Math.max(4, Math.round(density));

    const drawFrame = () => {
      if (width <= 0 || height <= 0) return;

      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, width, height);

      const isMobile = width < 768;
      const amountX = isMobile ? Math.min(28, desktopAmountX) : desktopAmountX;
      const amountY = isMobile ? Math.min(28, desktopAmountY) : desktopAmountY;
      const densityScale = desktopAmountX / Math.max(1, amountX);

      const viewportScale = width < 640 ? Math.max(0.72, width / 520) : 1;
      const spread = separation * 0.7 * viewportScale * densityScale;
      const effectiveAmplitude = amplitude * viewportScale;
      const gridW = (amountX - 1) * spread;
      const gridH = (amountY - 1) * spread * 0.6;
      const startX = width / 2 - gridW / 2;
      const startY = height / 2 - gridH / 2;

      ctx.fillStyle = particleColor;

      for (let ix = 0; ix < amountX; ix++) {
        const px = startX + ix * spread;
        if (px < -10 || px > width + 10) continue;

        const sinX = Math.sin((ix * densityScale + count) * 0.3);
        const scale = (sinX + 1) * 0.5;
        const size = (1 + scale * 4) * viewportScale;
        const alpha = 0.3 + scale * 0.7;

        ctx.globalAlpha = alpha;

        for (let iy = 0; iy < amountY; iy++) {
          const wave = sinX + Math.sin((iy * densityScale + count) * 0.5);
          const py =
            startY + iy * spread * 0.6 + wave * effectiveAmplitude * 0.5;

          if (py < -size - 2 || py > height + size + 2) continue;

          ctx.beginPath();
          ctx.arc(px, py, size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
    };

    const resize = () => {
      const parent = canvas.parentElement;
      const nextWidth = parent ? parent.clientWidth : window.innerWidth;
      const nextHeight = parent ? parent.clientHeight : window.innerHeight;
      if (nextWidth <= 0 || nextHeight <= 0) return;

      // Ignore minor vertical-only mobile URL bar shifts
      if (
        width > 0 &&
        nextWidth < 768 &&
        Math.abs(nextWidth - width) < 2 &&
        Math.abs(nextHeight - height) < 120
      ) {
        return;
      }

      const nextDpr = Math.min(
        window.devicePixelRatio || 1,
        nextWidth < 768 ? 1.25 : 2
      );
      if (
        nextWidth === width &&
        nextHeight === height &&
        nextDpr === dpr
      ) {
        return;
      }

      width = nextWidth;
      height = nextHeight;
      dpr = nextDpr;

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      drawFrame();
    };

    const render = () => {
      raf = 0;
      if (!isVisible || prefersReducedMotion) return;

      drawFrame();
      count += 0.05 * speed;
      raf = requestAnimationFrame(render);
    };

    const startLoop = () => {
      if (raf === 0 && isVisible && !prefersReducedMotion) {
        raf = requestAnimationFrame(render);
      }
    };

    const stopLoop = () => {
      if (raf !== 0) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    resize();

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined" && canvas.parentElement) {
      resizeObserver = new ResizeObserver(() => resize());
      resizeObserver.observe(canvas.parentElement);
    } else {
      window.addEventListener("resize", resize);
    }

    let intersectionObserver: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isVisible = entry.isIntersecting;
          if (isVisible) {
            startLoop();
          } else {
            stopLoop();
          }
        },
        { rootMargin: "200px 0px" }
      );
      intersectionObserver.observe(canvas);
    }

    const onReducedMotionChange = (event: MediaQueryListEvent) => {
      prefersReducedMotion = event.matches;
      if (prefersReducedMotion) {
        stopLoop();
        drawFrame();
      } else {
        startLoop();
      }
    };

    reducedMotionQuery.addEventListener("change", onReducedMotionChange);

    if (prefersReducedMotion) {
      drawFrame();
    } else {
      startLoop();
    }

    return () => {
      stopLoop();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      window.removeEventListener("resize", resize);
      reducedMotionQuery.removeEventListener("change", onReducedMotionChange);
    };
  }, [density, speed, amplitude, separation, particleColor, bgColor]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={className}
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        pointerEvents: "none",
      }}
    />
  );
};

export default ParticlesWaves;
