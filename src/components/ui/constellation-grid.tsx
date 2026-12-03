'use client';

import React, { useEffect, useRef, useState } from 'react';

interface Node {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseX: number;
  baseY: number;
  radius: number;
  label: string;
  pulse: number;
  nearFactor: number;
}

export interface ConstellationGridProps {
  className?: string;
  showOverlay?: boolean;
  forceDark?: boolean;
}

const ALPHA_BUCKETS = 24;

export default function ConstellationGrid({
  className,
  showOverlay = false,
  forceDark = false,
}: ConstellationGridProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (forceDark) return true;
    if (typeof document !== 'undefined') {
      return document.documentElement.classList.contains('dark');
    }
    return false;
  });

  // Sync theme preference with closest section [data-section-theme] or html.dark class
  useEffect(() => {
    if (forceDark) {
      setIsDarkMode(true);
      return;
    }

    const resolveDark = () => {
      const el = containerRef.current;
      const themedAncestor = el?.closest('[data-section-theme]');
      if (themedAncestor) {
        return themedAncestor.getAttribute('data-section-theme') === 'dark';
      }
      if (el?.closest('.dark')) {
        return true;
      }
      return document.documentElement.classList.contains('dark');
    };

    const syncTheme = () => {
      setIsDarkMode(resolveDark());
    };

    syncTheme();

    const observer = new MutationObserver(syncTheme);
    const themedAncestor = containerRef.current?.closest('[data-section-theme]');
    if (themedAncestor) {
      observer.observe(themedAncestor, {
        attributes: true,
        attributeFilter: ['data-section-theme', 'class'],
      });
    }
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-hero-theme'],
    });

    return () => {
      observer.disconnect();
    };
  }, [forceDark]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId = 0;
    let isRunning = false;
    let isIntersecting = true;
    let isCoveredByNextSection = false;
    let width = 0;
    let height = 0;
    let cachedRectLeft = 0;
    let cachedRectTop = 0;
    let cachedGlow: CanvasGradient | null = null;

    // Mouse velocity & inertial tracking (preserving original radius = 85 and 3D impulse scale)
    const mouse = {
      targetX: -1000,
      targetY: -1000,
      x: -1000,
      y: -1000,
      prevX: -1000,
      prevY: -1000,
      vx: 0,
      vy: 0,
      speed: 0,
      active: false,
      influence: 0,
      radius: 85,
    };

    let nodes: Node[] = [];

    // High-resolution alpha buckets for batching dynamic 3D mesh connections without visual change
    const bucketX1: number[][] = Array.from({ length: ALPHA_BUCKETS }, () => []);
    const bucketY1: number[][] = Array.from({ length: ALPHA_BUCKETS }, () => []);
    const bucketX2: number[][] = Array.from({ length: ALPHA_BUCKETS }, () => []);
    const bucketY2: number[][] = Array.from({ length: ALPHA_BUCKETS }, () => []);

    const buildGlowGradient = () => {
      if (width <= 0 || height <= 0) return;
      const glow = ctx.createRadialGradient(
        width * 0.5,
        height * 0.42,
        10,
        width * 0.5,
        height * 0.42,
        Math.max(width, height) * 0.58
      );
      if (isDarkMode) {
        glow.addColorStop(0, 'rgba(255, 255, 255, 0.075)');
        glow.addColorStop(0.5, 'rgba(255, 255, 255, 0.03)');
        glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      } else {
        glow.addColorStop(0, 'rgba(0, 0, 0, 0.055)');
        glow.addColorStop(0.5, 'rgba(0, 0, 0, 0.025)');
        glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
      }
      cachedGlow = glow;
    };

    const initNodes = () => {
      nodes = [];
      const spacing = 55; // Exact original grid density
      const cols = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;

      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          const x = i * spacing;
          const y = j * spacing;
          nodes.push({
            x,
            y,
            vx: 0,
            vy: 0,
            baseX: x,
            baseY: y,
            radius: Math.random() * 1.2 + 1.2,
            label: `${(i * 7).toString(16).toUpperCase()}:${(j * 11).toString(16).toUpperCase()}`,
            pulse: Math.random() * Math.PI * 2,
            nearFactor: 0,
          });
        }
      }
    };

    const canInteractiveLoop = () =>
      window.innerWidth >= 768 &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const handleResize = (force = false) => {
      const rect = container.getBoundingClientRect();
      cachedRectLeft = rect.left;
      cachedRectTop = rect.top;
      const nextWidth = Math.max(1, Math.round(rect.width || window.innerWidth));
      const nextHeight = Math.max(1, Math.round(rect.height || window.innerHeight));

      // Ignore vertical-only mobile address-bar height shifts during scroll
      if (
        !force &&
        width > 0 &&
        nextWidth < 768 &&
        Math.abs(nextWidth - width) < 2 &&
        Math.abs(nextHeight - height) < 160
      ) {
        return;
      }

      const dpr = Math.min(
        window.devicePixelRatio || 1,
        nextWidth < 768 ? 1.5 : 2,
      );
      width = nextWidth;
      height = nextHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildGlowGradient();
      initNodes();
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isIntersecting || isCoveredByNextSection) return;
      const localX = e.clientX - cachedRectLeft;
      const localY = e.clientY - cachedRectTop;
      if (localX >= 0 && localX <= width && localY >= 0 && localY <= height) {
        mouse.targetX = localX;
        mouse.targetY = localY;
        if (!mouse.active) {
          // Initialize smoothed cursor directly at entry coordinates to prevent entry jump from (-1000, -1000)
          mouse.x = localX;
          mouse.y = localY;
          mouse.prevX = localX;
          mouse.prevY = localY;
          mouse.vx = 0;
          mouse.vy = 0;
          mouse.speed = 0;
          mouse.active = true;
        }
      } else {
        mouse.active = false;
      }
    };

    const handleMouseLeave = () => {
      mouse.active = false;
    };

    handleResize(true);

    let lastTime = performance.now();

    const renderFrame = (now: number, scheduleNext: boolean) => {
      animationFrameId = 0;
      if (scheduleNext && (!isRunning || !isIntersecting || isCoveredByNextSection)) {
        isRunning = false;
        return;
      }

      // Normalize dt across high-refresh displays
      const dt = Math.min(Math.max((now - lastTime) / 1000, 0.001), 0.05);
      lastTime = now;

      // Smooth cursor interpolation & graceful entry/exit envelope
      const targetInfluence = mouse.active ? 1 : 0;
      const influenceRate = mouse.active ? 24 : 10;
      mouse.influence +=
        (targetInfluence - mouse.influence) * (1 - Math.exp(-influenceRate * dt));
      if (!mouse.active && mouse.influence < 0.002) {
        mouse.influence = 0;
        mouse.x = -1000;
        mouse.y = -1000;
        mouse.prevX = -1000;
        mouse.prevY = -1000;
        mouse.speed = 0;
      }

      if (mouse.influence > 0) {
        const cursorLerp = 1 - Math.exp(-30 * dt);
        mouse.x += (mouse.targetX - mouse.x) * cursorLerp;
        mouse.y += (mouse.targetY - mouse.y) * cursorLerp;

        // Smoothed mouse velocity in px/ms (matching original `(mouse.x - mouse.prevX) / (dt * 1000)`)
        const instVx = (mouse.x - mouse.prevX) / (dt * 1000 || 1);
        const instVy = (mouse.y - mouse.prevY) / (dt * 1000 || 1);
        const instSpeed = Math.min(Math.hypot(instVx, instVy), 4.5);

        const speedLerp = 1 - Math.exp(-22 * dt);
        mouse.vx += (instVx - mouse.vx) * speedLerp;
        mouse.vy += (instVy - mouse.vy) * speedLerp;
        mouse.speed += (instSpeed - mouse.speed) * speedLerp;
      }

      const frameMoveDx = mouse.x - mouse.prevX;
      const frameMoveDy = mouse.y - mouse.prevY;
      const frameMoveDist =
        mouse.influence > 0 ? Math.hypot(frameMoveDx, frameMoveDy) : 0;
      // Sub-step fast cursor sweeps so no grid nodes are skipped between frames
      const subSteps =
        mouse.influence > 0
          ? Math.min(4, Math.max(1, Math.ceil(frameMoveDist / 18)))
          : 1;
      const subDt = dt / subSteps;

      const speed = mouse.speed * mouse.influence;

      // Monochrome palette for Dark Mode (Pure White) & Light Mode (Pure Black)
      const nodeColor = isDarkMode ? '255, 255, 255' : '0, 0, 0';
      const accentColor = isDarkMode ? '255, 255, 255' : '0, 0, 0';

      ctx.clearRect(0, 0, width, height);

      if (cachedGlow) {
        ctx.fillStyle = cachedGlow;
        ctx.fillRect(0, 0, width, height);
      }

      // Node Physics Engine (Exact original Hooke's Law Spring-Mass-Damping system,
      // made frame-rate-independent across 60Hz/120Hz/144Hz)
      const SPRING_K = 18; // Exact original spring stiffness
      const DAMPING = Math.pow(0.82, dt * 60); // Exact 60Hz-normalized velocity resistance
      const mouseRadius = mouse.radius;
      const mouseRadiusSq = mouseRadius * mouseRadius;
      const nearLerp = 1 - Math.exp(-24 * dt);

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.pulse += dt * 3;

        // Apply cursor repulsion along interpolated path (prevents stepping during fast motion)
        if (mouse.influence > 0.001) {
          for (let s = 1; s <= subSteps; s++) {
            const tStep = s / subSteps;
            const sampleX = mouse.prevX + frameMoveDx * tStep;
            const sampleY = mouse.prevY + frameMoveDy * tStep;

            const dx = sampleX - n.x;
            const dy = sampleY - n.y;
            const distSq = dx * dx + dy * dy;

            if (distSq < mouseRadiusSq && distSq > 0.0001) {
              const dist = Math.sqrt(distSq);
              const power = (1 - dist / mouseRadius) * mouse.influence;
              const force = power * (520 + speed * 45);
              const invDist = 1 / dist;

              // Exact original impulse force pushing node away from cursor
              n.vx -= dx * invDist * force * subDt;
              n.vy -= dy * invDist * force * subDt;
            }
          }
        }

        // Calculate restoring force back to home anchor point (baseX, baseY)
        const homeDx = n.baseX - n.x;
        const homeDy = n.baseY - n.y;

        n.vx += homeDx * SPRING_K * dt;
        n.vy += homeDy * SPRING_K * dt;

        // Apply frame-rate-normalized Damping
        n.vx *= DAMPING;
        n.vy *= DAMPING;

        // Integrate position with exact original 60x velocity scale (preserves full 3D depth well)
        n.x += n.vx * dt * 60;
        n.y += n.vy * dt * 60;

        // Smooth proximity transition for node highlight
        const curDx = mouse.x - n.x;
        const curDy = mouse.y - n.y;
        const curDistSq = curDx * curDx + curDy * curDy;
        const targetNear =
          mouse.influence > 0.01 && curDistSq < mouseRadiusSq
            ? mouse.influence
            : 0;
        n.nearFactor += (targetNear - n.nearFactor) * nearLerp;
        if (n.nearFactor < 0.001) n.nearFactor = 0;
      }

      mouse.prevX = mouse.x;
      mouse.prevY = mouse.y;

      // Draw Connections across all dynamically displaced nodes within MAX_CONN_DIST = 75
      // (Preserves all 3D compressed wave triangulations while batching strokes by alpha)
      const MAX_CONN_DIST = 75;
      const MAX_CONN_DIST_SQ = MAX_CONN_DIST * MAX_CONN_DIST;
      const maxConnAlpha = isDarkMode ? 0.18 : 0.13;

      for (let b = 0; b < ALPHA_BUCKETS; b++) {
        bucketX1[b].length = 0;
        bucketY1[b].length = 0;
        bucketX2[b].length = 0;
        bucketY2[b].length = 0;
      }

      const len = nodes.length;
      for (let i = 0; i < len; i++) {
        const n = nodes[i];
        const nx = n.x;
        const ny = n.y;

        for (let j = i + 1; j < len; j++) {
          const n2 = nodes[j];
          const ndx = nx - n2.x;
          if (ndx > MAX_CONN_DIST || ndx < -MAX_CONN_DIST) continue;
          const ndy = ny - n2.y;
          if (ndy > MAX_CONN_DIST || ndy < -MAX_CONN_DIST) continue;
          const distSq = ndx * ndx + ndy * ndy;

          if (distSq < MAX_CONN_DIST_SQ) {
            const ratio = 1 - Math.sqrt(distSq) / MAX_CONN_DIST;
            const bucket = Math.min(
              ALPHA_BUCKETS - 1,
              Math.floor(ratio * ALPHA_BUCKETS)
            );
            bucketX1[bucket].push(nx);
            bucketY1[bucket].push(ny);
            bucketX2[bucket].push(n2.x);
            bucketY2[bucket].push(n2.y);
          }
        }
      }

      ctx.lineWidth = 0.7;
      for (let b = 0; b < ALPHA_BUCKETS; b++) {
        const x1s = bucketX1[b];
        const segCount = x1s.length;
        if (segCount === 0) continue;
        const y1s = bucketY1[b];
        const x2s = bucketX2[b];
        const y2s = bucketY2[b];

        const alpha = ((b + 0.5) / ALPHA_BUCKETS) * maxConnAlpha;
        ctx.strokeStyle = `rgba(${nodeColor}, ${alpha.toFixed(4)})`;
        ctx.beginPath();
        for (let k = 0; k < segCount; k++) {
          ctx.moveTo(x1s[k], y1s[k]);
          ctx.lineTo(x2s[k], y2s[k]);
        }
        ctx.stroke();
      }

      // Render Node Points, Compact Spatial Radar Rings & Hex Coordinate Readout
      ctx.font = '8px ui-monospace, SFMono-Regular, Consolas, monospace';

      for (let i = 0; i < len; i++) {
        const n = nodes[i];
        const dx = mouse.x - n.x;
        const dy = mouse.y - n.y;
        const distSq = dx * dx + dy * dy;
        const nf = n.nearFactor;

        const idleAlpha = (isDarkMode ? 0.25 : 0.22) + Math.sin(n.pulse) * 0.08;
        const baseAlpha = idleAlpha + (0.9 - idleAlpha) * nf;

        ctx.fillStyle =
          nf > 0.25
            ? `rgba(${accentColor}, ${baseAlpha})`
            : `rgba(${nodeColor}, ${baseAlpha})`;

        const idleRadius = n.radius + Math.sin(n.pulse) * 0.3;
        const currentRadius = idleRadius + (n.radius * 1.55 - idleRadius) * nf;

        ctx.beginPath();
        ctx.arc(n.x, n.y, Math.max(0.5, currentRadius), 0, Math.PI * 2);
        ctx.fill();

        // Compact Spatial Radar Rings on close cursor proximity (exact original distSq < 1764)
        if (mouse.influence > 0.05 && distSq < 1764) {
          const pulseRing = ((n.pulse * 12) % 14) + 3;
          const ringAlpha = (1 - pulseRing / 17) * 0.35 * mouse.influence;

          ctx.strokeStyle = `rgba(${accentColor}, ${ringAlpha})`;
          ctx.lineWidth = 0.85;
          ctx.beginPath();
          ctx.arc(n.x, n.y, pulseRing, 0, Math.PI * 2);
          ctx.stroke();

          // Hex Coordinate Readout
          ctx.fillStyle = `rgba(${accentColor}, ${0.78 * mouse.influence})`;
          ctx.fillText(n.label, n.x + 7, n.y - 7);
        }
      }

      if (scheduleNext && canInteractiveLoop()) {
        animationFrameId = requestAnimationFrame(render);
      } else {
        isRunning = false;
      }
    };

    const render = (now: number) => {
      renderFrame(now, true);
    };

    const resizeObserver = new ResizeObserver(() => {
      const prevWidth = width;
      handleResize(false);
      if (!canInteractiveLoop() && width !== prevWidth) {
        renderFrame(performance.now(), false);
      }
    });
    resizeObserver.observe(container);

    const startLoop = () => {
      if (!canInteractiveLoop()) {
        renderFrame(performance.now(), false);
        return;
      }
      if (!isRunning && isIntersecting && !isCoveredByNextSection) {
        isRunning = true;
        lastTime = performance.now();
        animationFrameId = requestAnimationFrame(render);
      }
    };

    const stopLoop = () => {
      isRunning = false;
      if (animationFrameId) {
        cancelAnimationFrame(animationFrameId);
        animationFrameId = 0;
      }
    };

    let scrollCheckRaf = 0;

    const evaluateHeroCoverage = () => {
      scrollCheckRaf = 0;
      const scrollY = window.scrollY || 0;
      cachedRectTop = -scrollY;
      const heroH = height || window.innerHeight || 1;
      isCoveredByNextSection = scrollY >= heroH - 4;

      if (isIntersecting && !isCoveredByNextSection) {
        startLoop();
      } else {
        stopLoop();
      }
    };

    const onScroll = () => {
      if (!isIntersecting && !isRunning) return;
      if (scrollCheckRaf) return;
      scrollCheckRaf = requestAnimationFrame(evaluateHeroCoverage);
    };

    const io = new IntersectionObserver(
      (entries) => {
        isIntersecting = Boolean(entries[0]?.isIntersecting);
        evaluateHeroCoverage();
      },
      { threshold: 0 }
    );
    io.observe(container);

    const onWindowResize = () => handleResize(false);

    window.addEventListener('resize', onWindowResize, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('mouseleave', handleMouseLeave);

    evaluateHeroCoverage();

    return () => {
      stopLoop();
      if (scrollCheckRaf) cancelAnimationFrame(scrollCheckRaf);
      io.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener('resize', onWindowResize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [isDarkMode]);

  return (
    <div
      ref={containerRef}
      aria-hidden={!showOverlay}
      className={
        className ??
        'relative w-full h-screen overflow-hidden select-none bg-[#FFFFFF] dark:bg-[#000000]'
      }
    >
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />

      {showOverlay && (
        <div className="relative z-10 flex h-full flex-col items-center justify-center text-center px-4 pointer-events-none mix-blend-difference text-white">
          <h1 className="font-mono text-6xl md:text-9xl font-black tracking-tighter uppercase leading-none">
            Constellation
          </h1>
          <p className="mt-4 font-mono text-xs md:text-sm max-w-lg opacity-70">
            High-velocity dynamic mesh. Sweep your cursor quickly across the grid to unleash kinetic shockwaves.
          </p>
        </div>
      )}
    </div>
  );
}
