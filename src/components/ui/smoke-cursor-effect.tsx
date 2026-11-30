/**
 * ArtiCode — WebGL Eulerian Navier–Stokes Fluid Smoke Cursor Effect
 *
 * Clean-room implementation built on the MIT-licensed WebGL Fluid Simulation
 * architecture by Pavel Dobryakov (Copyright (c) 2017 Pavel Dobryakov, MIT License),
 * incorporating finite-difference surface-normal relief shading and velocity-gated
 * sub-stepped splat injection calibrated for ArtiCode's monochrome design system.
 */

import { useEffect, useRef, useState } from 'react';
import { isDarkSurfaceAtPoint } from '@/lib/surfaceTheme';
import { useTheme } from '@/theme';

const MOBILE_VIEWPORT_QUERY = '(max-width: 1023px)';
const FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

function canRunSmokeEffect(): boolean {
  if (typeof window === 'undefined') return false;
  const isMobileViewport = window.matchMedia(MOBILE_VIEWPORT_QUERY).matches;
  const hasFineHoverPointer = window.matchMedia(FINE_POINTER_QUERY).matches;
  const prefersReducedMotion = window.matchMedia(REDUCED_MOTION_QUERY).matches;
  return !isMobileViewport && hasFineHoverPointer && !prefersReducedMotion;
}

interface FluidConfig {
  simResolution: number;
  simMaxAxisDesktop: number;
  simMaxAxisTouch: number;
  dyeResolutionDesktop: number;
  dyeResolutionTouch: number;
  dyeMaxAxisDesktop: number;
  dyeMaxAxisTouch: number;
  densityDissipationDesktop: number;
  densityDissipationTouch: number;
  velocityDissipation: number;
  curl: number;
  pressureIterationsDesktop: number;
  pressureIterationsTouch: number;
  splatRadiusDesktop: number;
  splatRadiusTouch: number;
  splatForce: number;
  inkAmount: number;
  lightAmount: number;
  maxSplatDyeDesktop: number;
  maxSplatDyeTouch: number;
  alphaLowDesktop: number;
  alphaLowTouch: number;
  alphaHighDesktop: number;
  alphaHighTouch: number;
  alphaCapDesktop: number;
  alphaCapTouch: number;
  idleTimeoutMs: number;
}

const FLUID_CONFIG: FluidConfig = {
  simResolution: 128,
  simMaxAxisDesktop: 320,
  simMaxAxisTouch: 360,
  dyeResolutionDesktop: 768,
  dyeResolutionTouch: 640,
  dyeMaxAxisDesktop: 1080,
  dyeMaxAxisTouch: 960,
  densityDissipationDesktop: 0.85,
  densityDissipationTouch: 0.7,
  velocityDissipation: 2.0,
  curl: 2.0,
  pressureIterationsDesktop: 14,
  pressureIterationsTouch: 10,
  splatRadiusDesktop: 0.00085,
  splatRadiusTouch: 0.00068,
  splatForce: 2600,
  inkAmount: 0.068,
  lightAmount: 0.062,
  maxSplatDyeDesktop: 0.19,
  maxSplatDyeTouch: 0.22,
  alphaLowDesktop: 0.003,
  alphaLowTouch: 0.0025,
  alphaHighDesktop: 0.016,
  alphaHighTouch: 0.026,
  alphaCapDesktop: 0.18,
  alphaCapTouch: 0.28,
  idleTimeoutMs: 2200,
};

interface FBOFormat {
  internalFormat: number;
  type: number;
  linear: boolean;
}

interface RenderTarget {
  texture: WebGLTexture;
  fbo: WebGLFramebuffer;
  width: number;
  height: number;
  texelSizeX: number;
  texelSizeY: number;
  attach: (unit: number) => number;
}

interface DoubleRenderTarget {
  width: number;
  height: number;
  texelSizeX: number;
  texelSizeY: number;
  read: RenderTarget;
  write: RenderTarget;
  swap: () => void;
}

interface ShaderProgramWrapper {
  program: WebGLProgram;
  uniforms: Record<string, WebGLUniformLocation | null>;
  bind: () => void;
}

interface QueuedSplat {
  x: number;
  y: number;
  dx: number;
  dy: number;
  amount: number;
  useLightSmoke: boolean;
}

function computeGridDimensions(
  baseSize: number,
  viewportW: number,
  viewportH: number,
  maxAxisCap: number
): { width: number; height: number } {
  const aspect = viewportW / Math.max(viewportH, 1);
  let w = baseSize;
  let h = baseSize;
  if (aspect > 1) {
    w = Math.round(baseSize * aspect);
  } else {
    h = Math.round(baseSize / Math.max(aspect, 0.01));
  }
  const capScale = Math.min(1, maxAxisCap / Math.max(w, h));
  return {
    width: Math.max(2, Math.round(w * capScale)),
    height: Math.max(2, Math.round(h * capScale)),
  };
}

function probeRenderableFormat(
  gl: WebGLRenderingContext | WebGL2RenderingContext,
  internalFormat: number,
  type: number,
  linear: boolean
): FBOFormat | null {
  const tex = gl.createTexture();
  const fbo = gl.createFramebuffer();
  if (!tex || !fbo) return null;

  try {
    const filter = linear ? gl.LINEAR : gl.NEAREST;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, 4, 4, 0, gl.RGBA, type, null);

    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      tex,
      0
    );

    const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
    return status === gl.FRAMEBUFFER_COMPLETE
      ? { internalFormat, type, linear }
      : null;
  } catch {
    return null;
  } finally {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.deleteTexture(tex);
    gl.deleteFramebuffer(fbo);
    gl.getError();
  }
}

function initWebGLContext(
  canvas: HTMLCanvasElement
): { gl: WebGLRenderingContext | WebGL2RenderingContext; format: FBOFormat } | null {
  const attrs: WebGLContextAttributes = {
    alpha: true,
    depth: false,
    stencil: false,
    antialias: false,
    premultipliedAlpha: true,
  };

  const gl2 = canvas.getContext('webgl2', attrs) as WebGL2RenderingContext | null;
  if (gl2) {
    gl2.getExtension('EXT_color_buffer_float');
    gl2.getExtension('OES_texture_float_linear');
    const halfFloat = probeRenderableFormat(gl2, gl2.RGBA16F, gl2.HALF_FLOAT, true);
    if (halfFloat) return { gl: gl2, format: halfFloat };
    const rgba8 = probeRenderableFormat(gl2, gl2.RGBA, gl2.UNSIGNED_BYTE, true);
    if (rgba8) return { gl: gl2, format: rgba8 };
    return null;
  }

  const gl1 = (canvas.getContext('webgl', attrs) ||
    canvas.getContext('experimental-webgl', attrs)) as WebGLRenderingContext | null;
  if (!gl1) return null;

  const halfFloatExt = gl1.getExtension('OES_texture_half_float');
  const halfFloatLinear = !!gl1.getExtension('OES_texture_half_float_linear');
  if (halfFloatExt && halfFloatLinear) {
    const hfFormat = probeRenderableFormat(
      gl1,
      gl1.RGBA,
      halfFloatExt.HALF_FLOAT_OES,
      true
    );
    if (hfFormat) return { gl: gl1, format: hfFormat };
  }

  const fallback8 = probeRenderableFormat(gl1, gl1.RGBA, gl1.UNSIGNED_BYTE, true);
  return fallback8 ? { gl: gl1, format: fallback8 } : null;
}

function compileGLShader(
  gl: WebGLRenderingContext | WebGL2RenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

const VERTEX_SHADER_SOURCE = `
  attribute vec2 aPosition;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform vec2 texelSize;
  void main() {
    vUv = aPosition * 0.5 + 0.5;
    vL = vUv - vec2(texelSize.x, 0.0);
    vR = vUv + vec2(texelSize.x, 0.0);
    vT = vUv + vec2(0.0, texelSize.y);
    vB = vUv - vec2(0.0, texelSize.y);
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

const SPLAT_FRAGMENT_SOURCE = `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uTarget;
  uniform float aspectRatio;
  uniform vec3 color;
  uniform vec2 point;
  uniform float radius;
  uniform float uMax;
  void main() {
    vec2 p = vUv - point;
    p.x *= aspectRatio;
    vec3 splat = exp(-dot(p, p) / radius) * color;
    vec3 base = texture2D(uTarget, vUv).xyz;
    vec3 next = base + splat;
    if (uMax > 0.0) next = min(next, vec3(uMax));
    gl_FragColor = vec4(next, 1.0);
  }
`;

const ADVECT_FRAGMENT_SOURCE = `
  precision highp float;
  precision highp sampler2D;
  varying vec2 vUv;
  uniform sampler2D uVelocity;
  uniform sampler2D uSource;
  uniform vec2 texelSize;
  uniform float dt;
  uniform float dissipation;
  void main() {
    vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
    vec4 result = texture2D(uSource, coord);
    float decay = 1.0 + dissipation * dt;
    gl_FragColor = result / decay;
  }
`;

const DIVERGENCE_FRAGMENT_SOURCE = `
  precision mediump float;
  precision mediump sampler2D;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uVelocity;
  void main() {
    float L = texture2D(uVelocity, vL).x;
    float R = texture2D(uVelocity, vR).x;
    float T = texture2D(uVelocity, vT).y;
    float B = texture2D(uVelocity, vB).y;
    vec2 C = texture2D(uVelocity, vUv).xy;
    if (vL.x < 0.0) L = -C.x;
    if (vR.x > 1.0) R = -C.x;
    if (vT.y > 1.0) T = -C.y;
    if (vB.y < 0.0) B = -C.y;
    float div = 0.5 * (R - L + T - B);
    gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
  }
`;

const CURL_FRAGMENT_SOURCE = `
  precision mediump float;
  precision mediump sampler2D;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uVelocity;
  void main() {
    float L = texture2D(uVelocity, vL).y;
    float R = texture2D(uVelocity, vR).y;
    float T = texture2D(uVelocity, vT).x;
    float B = texture2D(uVelocity, vB).x;
    gl_FragColor = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
  }
`;

const VORTICITY_FRAGMENT_SOURCE = `
  precision highp float;
  precision highp sampler2D;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uVelocity;
  uniform sampler2D uCurl;
  uniform float curl;
  uniform float dt;
  void main() {
    float L = texture2D(uCurl, vL).x;
    float R = texture2D(uCurl, vR).x;
    float T = texture2D(uCurl, vT).x;
    float B = texture2D(uCurl, vB).x;
    float C = texture2D(uCurl, vUv).x;
    vec2 force = vec2(abs(T) - abs(B), abs(R) - abs(L));
    float len = length(force) + 0.0001;
    force = force / len * curl * C;
    force.y *= -1.0;
    vec2 velocity = texture2D(uVelocity, vUv).xy + force * dt;
    gl_FragColor = vec4(velocity, 0.0, 1.0);
  }
`;

const PRESSURE_FRAGMENT_SOURCE = `
  precision mediump float;
  precision mediump sampler2D;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  varying vec2 vUv;
  uniform sampler2D uPressure;
  uniform sampler2D uDivergence;
  void main() {
    float L = texture2D(uPressure, vL).x;
    float R = texture2D(uPressure, vR).x;
    float T = texture2D(uPressure, vT).x;
    float B = texture2D(uPressure, vB).x;
    float divergence = texture2D(uDivergence, vUv).x;
    float pressure = (L + R + B + T - divergence) * 0.25;
    gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
  }
`;

const GRADIENT_SUBTRACT_FRAGMENT_SOURCE = `
  precision mediump float;
  precision mediump sampler2D;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  varying vec2 vUv;
  uniform sampler2D uPressure;
  uniform sampler2D uVelocity;
  void main() {
    float L = texture2D(uPressure, vL).x;
    float R = texture2D(uPressure, vR).x;
    float T = texture2D(uPressure, vT).x;
    float B = texture2D(uPressure, vB).x;
    vec2 velocity = texture2D(uVelocity, vUv).xy;
    velocity.xy -= vec2(R - L, T - B);
    gl_FragColor = vec4(velocity, 0.0, 1.0);
  }
`;

/**
 * Surface-Normal Relief Display Shader:
 * Estimates the 3D surface normal from finite-difference neighboring dye samples
 * (`normal = normalize(vec3(dx, dy, length(texelSize)))`) and shades the smoke body
 * (`shade = clamp(dot(normal, vec3(0.0, 0.0, 1.0)) + 0.55, 0.45, 1.0)`) so every ribbon
 * fold and curl edge catches subtle monochromatic relief lighting.
 * Strict monochrome output for ArtiCode:
 * - Dark surfaces (`lite > ink`): Silver-white (`vec3(0.93, 0.93, 0.95)`)
 * - Light surfaces (`ink >= lite`): Charcoal-graphite (`vec3(0.055, 0.055, 0.06)`)
 */
const DISPLAY_FRAGMENT_SOURCE = `
  precision highp float;
  precision highp sampler2D;
  varying vec2 vUv;
  varying vec2 vL;
  varying vec2 vR;
  varying vec2 vT;
  varying vec2 vB;
  uniform sampler2D uTexture;
  uniform vec2 texelSize;
  uniform float uAlphaLow;
  uniform float uAlphaHigh;
  uniform float uAlphaCap;
  void main() {
    vec3 c = texture2D(uTexture, vUv).rgb;
    float ink = c.r;
    float lite = c.g;
    float density = max(ink, lite);

    float dx = length(texture2D(uTexture, vR).rgb) - length(texture2D(uTexture, vL).rgb);
    float dy = length(texture2D(uTexture, vT).rgb) - length(texture2D(uTexture, vB).rgb);
    vec3 normal = normalize(vec3(dx, dy, length(texelSize)));
    float shade = clamp(dot(normal, vec3(0.0, 0.0, 1.0)) + 0.55, 0.45, 1.0);

    float alpha = density * shade;
    alpha *= smoothstep(uAlphaLow, uAlphaHigh, density);

    bool isLight = lite > ink;
    float effectiveCap = isLight ? uAlphaCap : min(0.32, uAlphaCap * 1.42);
    alpha = min(alpha, effectiveCap);

    vec3 color = isLight ? vec3(0.93, 0.93, 0.95) : vec3(0.045, 0.045, 0.05);
    gl_FragColor = vec4(color * alpha, alpha);
  }
`;

export function SmokeCursorEffect() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { theme } = useTheme();
  const isDarkThemeRef = useRef<boolean>(theme === 'dark');
  const [isEnabled, setIsEnabled] = useState<boolean>(() => canRunSmokeEffect());

  useEffect(() => {
    isDarkThemeRef.current =
      theme === 'dark' || document.documentElement.classList.contains('dark');
  }, [theme]);

  useEffect(() => {
    const mobileQuery = window.matchMedia(MOBILE_VIEWPORT_QUERY);
    const pointerQuery = window.matchMedia(FINE_POINTER_QUERY);
    const motionQuery = window.matchMedia(REDUCED_MOTION_QUERY);

    const syncAvailability = () => {
      setIsEnabled(canRunSmokeEffect());
    };

    syncAvailability();
    mobileQuery.addEventListener('change', syncAvailability);
    pointerQuery.addEventListener('change', syncAvailability);
    motionQuery.addEventListener('change', syncAvailability);

    return () => {
      mobileQuery.removeEventListener('change', syncAvailability);
      pointerQuery.removeEventListener('change', syncAvailability);
      motionQuery.removeEventListener('change', syncAvailability);
    };
  }, []);

  useEffect(() => {
    if (!isEnabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const isTouchDevice = false;

    canvas.style.clipPath = 'none';
    canvas.style.opacity = '1';

    const ctxBundle = initWebGLContext(canvas);
    if (!ctxBundle) return;

    const { gl, format } = ctxBundle;
    const allocatedTextures: WebGLTexture[] = [];
    const allocatedFBOs: WebGLFramebuffer[] = [];
    const allocatedPrograms: WebGLProgram[] = [];

    const vertexShader = compileGLShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SOURCE);
    if (!vertexShader) return;

    const buildProgram = (fragmentSource: string): ShaderProgramWrapper | null => {
      const fragShader = compileGLShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
      if (!fragShader) return null;
      const program = gl.createProgram();
      if (!program) {
        gl.deleteShader(fragShader);
        return null;
      }
      gl.attachShader(program, vertexShader);
      gl.attachShader(program, fragShader);
      gl.bindAttribLocation(program, 0, 'aPosition');
      gl.linkProgram(program);
      gl.deleteShader(fragShader);

      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        gl.deleteProgram(program);
        return null;
      }

      allocatedPrograms.push(program);
      const uniforms: Record<string, WebGLUniformLocation | null> = {};
      const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < count; i++) {
        const info = gl.getActiveUniform(program, i);
        if (info) {
          uniforms[info.name] = gl.getUniformLocation(program, info.name);
        }
      }

      return {
        program,
        uniforms,
        bind: () => gl.useProgram(program),
      };
    };

    const splatProgram = buildProgram(SPLAT_FRAGMENT_SOURCE);
    const advectProgram = buildProgram(ADVECT_FRAGMENT_SOURCE);
    const divergenceProgram = buildProgram(DIVERGENCE_FRAGMENT_SOURCE);
    const curlProgram = buildProgram(CURL_FRAGMENT_SOURCE);
    const vorticityProgram = buildProgram(VORTICITY_FRAGMENT_SOURCE);
    const pressureProgram = buildProgram(PRESSURE_FRAGMENT_SOURCE);
    const gradientProgram = buildProgram(GRADIENT_SUBTRACT_FRAGMENT_SOURCE);
    const displayProgram = buildProgram(DISPLAY_FRAGMENT_SOURCE);

    if (
      !splatProgram ||
      !advectProgram ||
      !divergenceProgram ||
      !curlProgram ||
      !vorticityProgram ||
      !pressureProgram ||
      !gradientProgram ||
      !displayProgram
    ) {
      gl.deleteShader(vertexShader);
      return;
    }

    // Full-screen triangle strip quad
    const quadBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const createRenderTarget = (
      w: number,
      h: number,
      filterParam: number
    ): RenderTarget => {
      const texture = gl.createTexture()!;
      allocatedTextures.push(texture);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filterParam);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filterParam);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        format.internalFormat,
        w,
        h,
        0,
        gl.RGBA,
        format.type,
        null
      );

      const fbo = gl.createFramebuffer()!;
      allocatedFBOs.push(fbo);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        texture,
        0
      );
      gl.viewport(0, 0, w, h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      return {
        texture,
        fbo,
        width: w,
        height: h,
        texelSizeX: 1 / w,
        texelSizeY: 1 / h,
        attach: (unit: number) => {
          gl.activeTexture(gl.TEXTURE0 + unit);
          gl.bindTexture(gl.TEXTURE_2D, texture);
          return unit;
        },
      };
    };

    const createDoubleRenderTarget = (
      w: number,
      h: number,
      filterParam: number
    ): DoubleRenderTarget => {
      let rtA = createRenderTarget(w, h, filterParam);
      let rtB = createRenderTarget(w, h, filterParam);
      return {
        width: w,
        height: h,
        texelSizeX: 1 / w,
        texelSizeY: 1 / h,
        get read() {
          return rtA;
        },
        set read(value: RenderTarget) {
          rtA = value;
        },
        get write() {
          return rtB;
        },
        set write(value: RenderTarget) {
          rtB = value;
        },
        swap() {
          const temp = rtA;
          rtA = rtB;
          rtB = temp;
        },
      };
    };

    const renderQuad = (target: RenderTarget | null) => {
      if (target) {
        gl.viewport(0, 0, target.width, target.height);
        gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
      } else {
        gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    let velocityRT: DoubleRenderTarget | null = null;
    let dyeRT: DoubleRenderTarget | null = null;
    let divergenceRT: RenderTarget | null = null;
    let curlRT: RenderTarget | null = null;
    let pressureRT: DoubleRenderTarget | null = null;

    const rebuildFramebuffers = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, isTouchDevice ? 2 : 1.5);
      const w = Math.max(2, Math.floor((canvas.clientWidth || window.innerWidth) * dpr));
      const h = Math.max(2, Math.floor((canvas.clientHeight || window.innerHeight) * dpr));

      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      const simDims = computeGridDimensions(
        FLUID_CONFIG.simResolution,
        w,
        h,
        isTouchDevice
          ? FLUID_CONFIG.simMaxAxisTouch
          : FLUID_CONFIG.simMaxAxisDesktop
      );
      const dyeDims = computeGridDimensions(
        isTouchDevice
          ? FLUID_CONFIG.dyeResolutionTouch
          : FLUID_CONFIG.dyeResolutionDesktop,
        w,
        h,
        isTouchDevice
          ? FLUID_CONFIG.dyeMaxAxisTouch
          : FLUID_CONFIG.dyeMaxAxisDesktop
      );

      const linearOrNearest = format.linear ? gl.LINEAR : gl.NEAREST;

      velocityRT = createDoubleRenderTarget(
        simDims.width,
        simDims.height,
        linearOrNearest
      );
      dyeRT = createDoubleRenderTarget(
        dyeDims.width,
        dyeDims.height,
        linearOrNearest
      );
      divergenceRT = createRenderTarget(simDims.width, simDims.height, gl.NEAREST);
      curlRT = createRenderTarget(simDims.width, simDims.height, gl.NEAREST);
      pressureRT = createDoubleRenderTarget(
        simDims.width,
        simDims.height,
        gl.NEAREST
      );
    };

    try {
      rebuildFramebuffers();
    } catch {
      return;
    }

    const splatRadius = isTouchDevice
      ? FLUID_CONFIG.splatRadiusTouch
      : FLUID_CONFIG.splatRadiusDesktop;
    const maxSplatDye = isTouchDevice
      ? FLUID_CONFIG.maxSplatDyeTouch
      : FLUID_CONFIG.maxSplatDyeDesktop;
    const alphaLow = isTouchDevice
      ? FLUID_CONFIG.alphaLowTouch
      : FLUID_CONFIG.alphaLowDesktop;
    const alphaHigh = isTouchDevice
      ? FLUID_CONFIG.alphaHighTouch
      : FLUID_CONFIG.alphaHighDesktop;
    const alphaCap = isTouchDevice
      ? FLUID_CONFIG.alphaCapTouch
      : FLUID_CONFIG.alphaCapDesktop;
    const pressureIterations = isTouchDevice
      ? FLUID_CONFIG.pressureIterationsTouch
      : FLUID_CONFIG.pressureIterationsDesktop;
    const densityDissipation = isTouchDevice
      ? FLUID_CONFIG.densityDissipationTouch
      : FLUID_CONFIG.densityDissipationDesktop;

    const applySplat = (
      x: number,
      y: number,
      velX: number,
      velY: number,
      dyeAmount: number,
      useLightSmoke: boolean
    ) => {
      if (!velocityRT || !dyeRT || dyeAmount <= 0) return;

      const aspect = canvas.width / Math.max(1, canvas.height);
      const correctedRadius = splatRadius * (aspect > 1 ? aspect : 1);

      splatProgram.bind();
      gl.uniform1f(splatProgram.uniforms.aspectRatio, aspect);
      gl.uniform2f(splatProgram.uniforms.point, x, y);
      gl.uniform1f(splatProgram.uniforms.radius, correctedRadius);
      gl.uniform2f(splatProgram.uniforms.texelSize, 0, 0);
      gl.uniform1f(splatProgram.uniforms.uMax, 0);

      // Velocity is injected only when non-zero (final sub-step of pointer segment)
      if (velX !== 0 || velY !== 0) {
        gl.uniform1i(splatProgram.uniforms.uTarget, velocityRT.read.attach(0));
        gl.uniform3f(splatProgram.uniforms.color, velX, velY, 0);
        renderQuad(velocityRT.write);
        velocityRT.swap();
      }

      const clampedAmount = Math.min(maxSplatDye, dyeAmount);
      gl.uniform1f(splatProgram.uniforms.uMax, isTouchDevice ? maxSplatDye : 0);
      gl.uniform1i(splatProgram.uniforms.uTarget, dyeRT.read.attach(0));
      if (useLightSmoke) {
        gl.uniform3f(splatProgram.uniforms.color, 0, clampedAmount, 0);
      } else {
        gl.uniform3f(splatProgram.uniforms.color, clampedAmount, 0, 0);
      }
      renderQuad(dyeRT.write);
      dyeRT.swap();
    };

    let isRunning = false;
    let rafHandle = 0;
    let prevFrameTime = performance.now();
    let lastInputTime = 0;
    let lastSurfaceProbeTime = 0;
    let activeLightSmoke = isDarkThemeRef.current;

    const pointerMap = new Map<number, { x: number; y: number }>();
    const splatQueue: QueuedSplat[] = [];

    const stepFrame = (now: number) => {
      rafHandle = 0;
      if (!isRunning) return;

      const dt = Math.min((now - prevFrameTime) / 1000, 0.016666);
      prevFrameTime = now;

      if (
        velocityRT &&
        dyeRT &&
        divergenceRT &&
        curlRT &&
        pressureRT
      ) {
        gl.disable(gl.BLEND);

        // Drain queued pointer splats
        if (splatQueue.length > 0) {
          const pending = splatQueue.splice(0, splatQueue.length);
          for (let i = 0; i < pending.length; i++) {
            const s = pending[i];
            applySplat(
              s.x,
              s.y,
              s.dx * FLUID_CONFIG.splatForce,
              s.dy * FLUID_CONFIG.splatForce,
              s.amount,
              s.useLightSmoke
            );
          }
        }

        // 1. Curl pass
        curlProgram.bind();
        gl.uniform2f(
          curlProgram.uniforms.texelSize,
          velocityRT.texelSizeX,
          velocityRT.texelSizeY
        );
        gl.uniform1i(curlProgram.uniforms.uVelocity, velocityRT.read.attach(0));
        renderQuad(curlRT);

        // 2. Vorticity confinement pass
        vorticityProgram.bind();
        gl.uniform2f(
          vorticityProgram.uniforms.texelSize,
          velocityRT.texelSizeX,
          velocityRT.texelSizeY
        );
        gl.uniform1i(
          vorticityProgram.uniforms.uVelocity,
          velocityRT.read.attach(0)
        );
        gl.uniform1i(vorticityProgram.uniforms.uCurl, curlRT.attach(1));
        gl.uniform1f(vorticityProgram.uniforms.curl, FLUID_CONFIG.curl);
        gl.uniform1f(vorticityProgram.uniforms.dt, dt);
        renderQuad(velocityRT.write);
        velocityRT.swap();

        // 3. Divergence pass
        divergenceProgram.bind();
        gl.uniform2f(
          divergenceProgram.uniforms.texelSize,
          velocityRT.texelSizeX,
          velocityRT.texelSizeY
        );
        gl.uniform1i(
          divergenceProgram.uniforms.uVelocity,
          velocityRT.read.attach(0)
        );
        renderQuad(divergenceRT);

        // 4. Jacobi Poisson pressure solver pass
        pressureProgram.bind();
        gl.uniform2f(
          pressureProgram.uniforms.texelSize,
          velocityRT.texelSizeX,
          velocityRT.texelSizeY
        );
        gl.uniform1i(
          pressureProgram.uniforms.uDivergence,
          divergenceRT.attach(0)
        );
        for (let i = 0; i < pressureIterations; i++) {
          gl.uniform1i(
            pressureProgram.uniforms.uPressure,
            pressureRT.read.attach(1)
          );
          renderQuad(pressureRT.write);
          pressureRT.swap();
        }

        // 5. Subtract pressure gradient from velocity
        gradientProgram.bind();
        gl.uniform2f(
          gradientProgram.uniforms.texelSize,
          velocityRT.texelSizeX,
          velocityRT.texelSizeY
        );
        gl.uniform1i(
          gradientProgram.uniforms.uPressure,
          pressureRT.read.attach(0)
        );
        gl.uniform1i(
          gradientProgram.uniforms.uVelocity,
          velocityRT.read.attach(1)
        );
        renderQuad(velocityRT.write);
        velocityRT.swap();

        // 6. Advect velocity field
        advectProgram.bind();
        gl.uniform2f(
          advectProgram.uniforms.texelSize,
          velocityRT.texelSizeX,
          velocityRT.texelSizeY
        );
        gl.uniform1i(advectProgram.uniforms.uVelocity, velocityRT.read.attach(0));
        gl.uniform1i(advectProgram.uniforms.uSource, velocityRT.read.attach(0));
        gl.uniform1f(advectProgram.uniforms.dt, dt);
        gl.uniform1f(
          advectProgram.uniforms.dissipation,
          FLUID_CONFIG.velocityDissipation
        );
        renderQuad(velocityRT.write);
        velocityRT.swap();

        // 7. Advect high-resolution smoke density field
        gl.uniform1i(advectProgram.uniforms.uVelocity, velocityRT.read.attach(0));
        gl.uniform1i(advectProgram.uniforms.uSource, dyeRT.read.attach(1));
        gl.uniform1f(advectProgram.uniforms.dissipation, densityDissipation);
        renderQuad(dyeRT.write);
        dyeRT.swap();

        // 8. Display pass with surface-normal relief shading & premultiplied alpha
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

        displayProgram.bind();
        gl.uniform2f(
          displayProgram.uniforms.texelSize,
          dyeRT.texelSizeX,
          dyeRT.texelSizeY
        );
        gl.uniform1f(displayProgram.uniforms.uAlphaLow, alphaLow);
        gl.uniform1f(displayProgram.uniforms.uAlphaHigh, alphaHigh);
        gl.uniform1f(displayProgram.uniforms.uAlphaCap, alphaCap);
        gl.uniform1i(displayProgram.uniforms.uTexture, dyeRT.read.attach(0));
        renderQuad(null);
      }

      // Auto-pause loop after idle timeout to save GPU resources
      if (now - lastInputTime > FLUID_CONFIG.idleTimeoutMs) {
        isRunning = false;
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        return;
      }

      rafHandle = window.requestAnimationFrame(stepFrame);
    };

    const wakeSimulation = () => {
      lastInputTime = performance.now();
      if (!isRunning) {
        isRunning = true;
        prevFrameTime = performance.now();
        rafHandle = window.requestAnimationFrame(stepFrame);
      }
    };

    const handlePointerSample = (
      pointerId: number,
      clientX: number,
      clientY: number,
      kind: 'mouse' | 'touch'
    ) => {
      const viewW = canvas.clientWidth || window.innerWidth || 1;
      const viewH = canvas.clientHeight || window.innerHeight || 1;
      const normX = clientX / viewW;
      const normY = 1 - clientY / viewH;

      const prev = pointerMap.get(pointerId);
      if (!prev) {
        pointerMap.set(pointerId, { x: normX, y: normY });
        activeLightSmoke = isDarkSurfaceAtPoint(
          clientX,
          clientY,
          isDarkThemeRef.current
        );
        lastSurfaceProbeTime = performance.now();
        if (kind !== 'touch') return;

        splatQueue.push({
          x: normX,
          y: normY,
          dx: 0,
          dy: 0,
          amount:
            (activeLightSmoke
              ? FLUID_CONFIG.lightAmount
              : FLUID_CONFIG.inkAmount) * 2.2,
          useLightSmoke: activeLightSmoke,
        });
        wakeSimulation();
        return;
      }

      let dx = normX - prev.x;
      let dy = normY - prev.y;
      const aspect = viewW / viewH;
      if (aspect < 1) dx *= aspect;
      if (aspect > 1) dy /= aspect;

      const startX = prev.x;
      const startY = prev.y;
      pointerMap.set(pointerId, { x: normX, y: normY });

      const dist = Math.hypot(dx, dy);
      const minThreshold = kind === 'touch' ? 0.00012 : 0.0002;
      const maxJumpThreshold = kind === 'touch' ? 1.5 : 0.75;
      if (dist < minThreshold || dist > maxJumpThreshold) return;

      const now = performance.now();
      if (now - lastSurfaceProbeTime > 24) {
        lastSurfaceProbeTime = now;
        activeLightSmoke = isDarkSurfaceAtPoint(
          clientX,
          clientY,
          isDarkThemeRef.current
        );
      }

      const clampedDist = Math.min(dist, 0.05) * (kind === 'touch' ? 0.8 : 1);
      const dirX = dx / dist;
      const dirY = dy / dist;

      const subSteps =
        kind === 'touch'
          ? Math.min(14, Math.max(1, Math.round(dist / 0.01)))
          : Math.min(3, Math.max(1, Math.round(dist / 0.018)));

      const speedFactor = Math.min(1, dist / 0.007);
      const baseDye = activeLightSmoke
        ? FLUID_CONFIG.lightAmount
        : FLUID_CONFIG.inkAmount;
      const stepDyeAmount =
        kind === 'touch'
          ? baseDye * 1.7
          : (baseDye * speedFactor) / subSteps;

      for (let step = 1; step <= subSteps; step++) {
        const t = step / subSteps;
        const isFinalStep = step === subSteps;
        splatQueue.push({
          x: startX + (normX - startX) * t,
          y: startY + (normY - startY) * t,
          dx: isFinalStep ? dirX * clampedDist : 0,
          dy: isFinalStep ? dirY * clampedDist : 0,
          amount: stepDyeAmount,
          useLightSmoke: activeLightSmoke,
        });
      }

      const maxQueueLength = isTouchDevice ? 140 : 48;
      if (splatQueue.length > maxQueueLength) {
        splatQueue.splice(0, splatQueue.length - maxQueueLength);
      }

      wakeSimulation();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== '') return;

      handlePointerSample(-1, e.clientX, e.clientY, 'mouse');
    };

    const onResize = () => {
      rebuildFramebuffers();
    };

    const listenerOpts: AddEventListenerOptions = {
      passive: true,
      capture: true,
    };

    window.addEventListener('pointermove', onPointerMove, listenerOpts);
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      isRunning = false;
      if (rafHandle) window.cancelAnimationFrame(rafHandle);

      window.removeEventListener('pointermove', onPointerMove, true);
      window.removeEventListener('resize', onResize);

      allocatedTextures.forEach((tex) => gl.deleteTexture(tex));
      allocatedFBOs.forEach((fbo) => gl.deleteFramebuffer(fbo));
      allocatedPrograms.forEach((prog) => gl.deleteProgram(prog));
      if (quadBuffer) gl.deleteBuffer(quadBuffer);
      gl.deleteShader(vertexShader);
    };
  }, [isEnabled]);

  if (!isEnabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="post-hero-smoke-cursor"
      className="pointer-events-none fixed inset-0 z-[30] hidden h-[100dvh] w-screen select-none md:block"
    />
  );
}
