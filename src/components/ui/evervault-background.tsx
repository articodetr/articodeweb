import { useEffect, useRef, useState } from 'react';

/**
 * Monochromatic programming-code texture replacing the original ASCII binary string
 * (`01000001 01101110...`) from Digital Studio Labs' `EvervaultBackground` (module 9064).
 * Preserves the exact continuous character-stream density (`text-xs whitespace-pre-wrap
 * break-all font-mono font-normal leading-3 select-none`) and 40s linear infinite scroll loop.
 */
const BASE_CODE_SOURCE = [
  'export interface RuntimeKernel<TState, TPayload> { readonly id: string; readonly version: "4.2.0"; dispatch(action: KernelSignal<TPayload>): Promise<CommitReceipt<TState>>; verifyDeterminism(hash: Uint8Array): boolean; }',
  'const createDistributedPipeline = <T extends Record<string, unknown>>(config: ClusterTopology): ExecutionGraph<T> => { const nodes = new Map<string, WorkerShard>(); return Object.freeze({ schedule: async (task: ComputeJob<T>) => { const shard = selectOptimalShard(nodes, task.priority); return shard.execute(task.payload, { timeoutMs: 1200, retryPolicy: "exponential-backoff" }); } }); };',
  'function compileSurfaceShader(gl: WebGL2RenderingContext, source: string, stage: number): WebGLShader { const shader = gl.createShader(stage)!; gl.shaderSource(shader, source); gl.compileShader(shader); if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) { throw new DiagnosticsError(gl.getShaderInfoLog(shader) ?? "Shader compilation failed"); } return shader; }',
  'export async function orchestrateInferenceStream(prompt: Float32Array, weights: TensorBuffer, signal: AbortSignal): AsyncGenerator<TokenFrame, TelemetrySummary, void> { let cursor = 0; while (cursor < weights.shape[0] && !signal.aborted) { const logits = matmulFp16(prompt, weights.slice(cursor, cursor + 64)); yield { index: cursor, confidence: softmaxMax(logits), timestamp: performance.now() }; cursor += 64; } return { totalTokens: cursor, latencyP99: 14.2 }; }',
  'type ImmutableLedger<K extends PropertyKey, V> = { readonly [P in K]: Readonly<V>; } & { readonly merkleRoot: `0x${string}`; readonly committedAt: bigint; };',
  'const verifyZeroTrustSession = async (headers: ReadonlyHeaders, keystore: HsmKeyring): Promise<SessionPrincipal> => { const signature = headers.get("x-articode-sig"); const nonce = headers.get("x-articode-nonce"); if (!signature || !nonce) throw new UnauthorizedException("Missing cryptographic envelope"); const verified = await keystore.verifyEd25519(signature, nonce); return { principalId: verified.sub, scopes: verified.permissions, issuedAt: verified.iat }; };',
  'class FrameScheduler { private rafId: number | null = null; private readonly subscribers = new Set<(dt: number, elapsed: number) => void>(); start(): void { let prev = performance.now(); const loop = (now: number) => { const dt = Math.min((now - prev) / 1000, 0.016667); prev = now; this.subscribers.forEach((fn) => fn(dt, now)); this.rafId = requestAnimationFrame(loop); }; this.rafId = requestAnimationFrame(loop); } }',
  'export const reconcileVirtualTree = <TNode extends FiberNode>(current: TNode | null, workInProgress: TNode, lanes: number): FiberEffectList => { if (current !== null && current.memoizedProps === workInProgress.pendingProps && (lanes & current.childLanes) === 0) { return bailoutOnAlreadyFinishedWork(current, workInProgress, lanes); } return beginWork(current, workInProgress, lanes); };',
  'const quantizeVectorIndex = (embeddings: Float32Array, centroids: Float32Array, subvectors: number): Uint8Array => { const out = new Uint8Array(embeddings.length / subvectors); for (let i = 0; i < out.length; i++) { out[i] = nearestCentroidL2(embeddings, i * subvectors, centroids, subvectors); } return out; };',
  'export function createEdgeCacheMiddleware(ttlSeconds = 3600, staleWhileRevalidate = 86400) { return async (req: EdgeRequest, ctx: ExecutionContext): Promise<EdgeResponse> => { const cacheKey = new URL(req.url).pathname; const cached = await caches.default.match(cacheKey); if (cached) return cached; const fresh = await fetchUpstream(req); ctx.waitUntil(caches.default.put(cacheKey, fresh.clone())); return fresh; }; }',
].join('  //  ');

const CODE_PATTERN = `${BASE_CODE_SOURCE}  //  `.repeat(3);

const DARK_SURFACE_CLASS = 'bg-[#000000]';
const DARK_INK_CLASS = 'text-white/[0.11]';

type EvervaultMode = 'off' | 'pointer' | 'drift';

interface PointerCoords {
  x: number;
  y: number;
}

let lastGlobalMousePos: PointerCoords | null = null;

if (typeof window !== 'undefined') {
  window.addEventListener(
    'mousemove',
    (e: MouseEvent) => {
      lastGlobalMousePos = { x: e.clientX, y: e.clientY };
    },
    { passive: true, capture: true },
  );
}

/**
 * Inspects the host section element in the DOM to verify:
 * 1. It is NOT the Hero section (`#home`).
 * 2. Its actual rendered background color is black or near-black (luminance < 0.25).
 */
function isEligibleDarkSectionElement(el: HTMLElement | null): boolean {
  if (!el || typeof window === 'undefined') return false;
  const section = el.closest<HTMLElement>('section, footer');
  if (!section) return true;
  if (section.id === 'home') return false;

  const sectionThemeAttr = section.getAttribute('data-section-theme');
  if (sectionThemeAttr === 'light') return false;
  if (sectionThemeAttr === 'dark' || section.classList.contains('dark')) {
    return true;
  }

  const bg = window.getComputedStyle(section).backgroundColor;
  const match = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
  if (match) {
    const alpha = match[4] !== undefined ? parseFloat(match[4]) : 1;
    if (alpha > 0.1) {
      const r = parseInt(match[1], 10);
      const g = parseInt(match[2], 10);
      const b = parseInt(match[3], 10);
      const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
      return luminance < 0.25;
    }
  }

  return false;
}

export interface EvervaultBackgroundProps {
  tone?: 'light' | 'dark';
  spotRadius?: number;
  anchor?: 'page' | 'section';
  className?: string;
}

export function EvervaultBackground({
  tone = 'dark',
  spotRadius = 170,
  anchor = 'section',
  className = '',
}: EvervaultBackgroundProps) {
  const [mode, setMode] = useState<EvervaultMode>('off');
  const stageRef = useRef<HTMLDivElement | null>(null);
  const maskRef = useRef<HTMLDivElement | null>(null);
  const scrollBinaryRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (tone !== 'dark') {
      setMode('off');
      return;
    }

    const syncMode = () => {
      const isDesktopViewport = !window.matchMedia('(max-width: 767px)').matches;
      const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (isDesktopViewport && hasFinePointer && !prefersReducedMotion) {
        setMode('pointer');
      } else {
        setMode('off');
      }
    };

    syncMode();

    const queries = [
      window.matchMedia('(max-width: 767px)'),
      window.matchMedia('(hover: hover) and (pointer: fine)'),
      window.matchMedia('(prefers-reduced-motion: reduce)'),
    ];

    queries.forEach((q) => q.addEventListener('change', syncMode));
    return () => {
      queries.forEach((q) => q.removeEventListener('change', syncMode));
    };
  }, [tone]);

  useEffect(() => {
    if (tone !== 'dark' || mode === 'off') return;
    const stageEl = stageRef.current;
    const maskEl = maskRef.current;
    const binaryEl = scrollBinaryRef.current;
    if (!stageEl || !maskEl) return;

    // Verify the parent section has an actual black / dark-charcoal background and is not #home
    if (!isEligibleDarkSectionElement(stageEl)) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    const target: PointerCoords = {
      x: stageEl.clientWidth / 2,
      y: stageEl.clientHeight / 2,
    };
    const current: PointerCoords = { ...target };
    let clientPos: PointerCoords | null = null;
    let computedRadius = spotRadius;
    let isVisible = false;
    let rafId: number | null = null;
    let scrollRafId: number | null = null;
    let isRunning = false;

    const updateRadius = () => {
      computedRadius = Math.min(
        Math.max(
          spotRadius,
          0.34 * Math.min(stageEl.clientWidth, stageEl.clientHeight),
        ),
        360,
      );
    };

    updateRadius();

    const applyMask = () => {
      const gradient = `radial-gradient(${computedRadius.toFixed(0)}px at ${current.x.toFixed(1)}px ${current.y.toFixed(1)}px, transparent 0%, black 100%)`;
      maskEl.style.maskImage = gradient;
      maskEl.style.webkitMaskImage = gradient;
    };

    const tick = (t: number) => {
      rafId = null;
      if (!isRunning || !isVisible) {
        isRunning = false;
        return;
      }

      if (mode === 'drift') {
        target.x = stageEl.clientWidth * (0.5 + 0.38 * Math.sin(0.00009 * t));
        target.y =
          stageEl.clientHeight * (0.45 + 0.32 * Math.sin(0.000137 * t + 1.2));
      }

      const dx = target.x - current.x;
      const dy = target.y - current.y;

      if (mode === 'pointer' && Math.hypot(dx, dy) < 0.25) {
        current.x = target.x;
        current.y = target.y;
        applyMask();
        isRunning = false;
        return;
      }

      const lerpFactor = prefersReducedMotion ? 1 : 0.14;
      current.x += dx * lerpFactor;
      current.y += dy * lerpFactor;
      applyMask();
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!isRunning && isVisible) {
        isRunning = true;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      isRunning = false;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const updateLocalCoordinates = () => {
      if (!clientPos || !isVisible) return;
      const rect = stageEl.getBoundingClientRect();
      target.x = clientPos.x - rect.left;
      target.y = clientPos.y - rect.top;
      startLoop();
    };

    const handleMouseMove = (e: MouseEvent) => {
      clientPos = { x: e.clientX, y: e.clientY };
      if (!isVisible) return;
      updateLocalCoordinates();
    };

    const handleScroll = () => {
      if (!isVisible || !clientPos || scrollRafId !== null) return;
      scrollRafId = window.requestAnimationFrame(() => {
        scrollRafId = null;
        updateLocalCoordinates();
      });
    };

    const handleResize = () => {
      updateRadius();
      if (isVisible) {
        updateLocalCoordinates();
      }
    };

    if (mode === 'pointer') {
      if (lastGlobalMousePos) {
        clientPos = lastGlobalMousePos;
        const rect = stageEl.getBoundingClientRect();
        target.x = clientPos.x - rect.left;
        target.y = clientPos.y - rect.top;
        current.x = target.x;
        current.y = target.y;
      }
      window.addEventListener('mousemove', handleMouseMove, { passive: true });
      window.addEventListener('scroll', handleScroll, { passive: true });
      window.addEventListener('resize', handleResize, { passive: true });
    }

    applyMask();

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        isVisible = Boolean(entry?.isIntersecting);
        if (binaryEl) {
          binaryEl.style.animationPlayState = isVisible ? 'running' : 'paused';
        }
        if (isVisible) {
          if (clientPos) {
            const rect = stageEl.getBoundingClientRect();
            target.x = clientPos.x - rect.left;
            target.y = clientPos.y - rect.top;
          }
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0 },
    );

    observer.observe(stageEl);

    return () => {
      observer.disconnect();
      stopLoop();
      if (scrollRafId !== null) {
        window.cancelAnimationFrame(scrollRafId);
      }
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
    };
  }, [mode, spotRadius, tone]);

  // Strictly display ONLY on black / dark-charcoal sections
  if (tone !== 'dark') {
    return null;
  }

  const paragraphClass = `text-xs whitespace-pre-wrap break-all ${DARK_INK_CLASS} font-mono font-normal leading-3 select-none`;

  if (anchor === 'page') {
    return (
      <div
        ref={stageRef}
        data-evervault-mode={mode}
        className={`fixed inset-0 z-0 overflow-hidden ${DARK_SURFACE_CLASS} ${className}`}
      >
        {mode !== 'off' && (
          <div
            aria-hidden="true"
            className="evervault-pattern pointer-events-none absolute inset-0"
          >
            <div className="evervault-binary-layer absolute inset-0 z-[1] overflow-hidden">
              <div ref={scrollBinaryRef} className="evervault-scroll-binary">
                <p className={paragraphClass}>{CODE_PATTERN}</p>
                <p className={paragraphClass}>{CODE_PATTERN}</p>
              </div>
            </div>
            <div
              ref={maskRef}
              className={`pointer-events-none absolute inset-0 z-[2] ${DARK_SURFACE_CLASS}`}
            />
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-0 overflow-clip ${DARK_SURFACE_CLASS} ${className}`}
    >
      <div
        ref={stageRef}
        data-evervault-mode={mode}
        className={`sticky top-0 h-[100dvh] w-full overflow-hidden ${DARK_SURFACE_CLASS}`}
      >
        {mode !== 'off' && (
          <div className="evervault-pattern pointer-events-none absolute inset-0">
            <div className="evervault-binary-layer absolute inset-0 z-[1] overflow-hidden">
              <div ref={scrollBinaryRef} className="evervault-scroll-binary">
                <p className={paragraphClass}>{CODE_PATTERN}</p>
                <p className={paragraphClass}>{CODE_PATTERN}</p>
              </div>
            </div>
            <div
              ref={maskRef}
              className={`pointer-events-none absolute inset-0 z-[2] ${DARK_SURFACE_CLASS}`}
            />
          </div>
        )}
      </div>
    </div>
  );
}
