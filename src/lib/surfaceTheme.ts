const RGB_STOP_RE = /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/g;

function relativeLuminance(r: number, g: number, b: number): number {
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

function detectComputedBgLuminance(
  style: CSSStyleDeclaration,
  opacity: number
): boolean | null {
  const bg = style.backgroundColor;
  if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') {
    const match = bg.match(
      /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/
    );
    if (match) {
      const alpha = (match[4] !== undefined ? parseFloat(match[4]) : 1) * opacity;
      if (alpha > 0.42) {
        const lum = relativeLuminance(
          parseInt(match[1], 10),
          parseInt(match[2], 10),
          parseInt(match[3], 10)
        );
        return lum < 0.48;
      }
    }
  }

  const stdBgClip = style.backgroundClip || '';
  const webkitBgClip =
    (style as CSSStyleDeclaration & { webkitBackgroundClip?: string })
      .webkitBackgroundClip || '';
  const isTextClip =
    stdBgClip.includes('text') || webkitBgClip.includes('text');
  const bgImage = style.backgroundImage;
  if (bgImage && bgImage.includes('gradient(') && !isTextClip) {
    RGB_STOP_RE.lastIndex = 0;
    let totalLum = 0;
    let totalWeight = 0;
    let m: RegExpExecArray | null;
    while ((m = RGB_STOP_RE.exec(bgImage)) !== null) {
      const alpha = (m[4] !== undefined ? parseFloat(m[4]) : 1) * opacity;
      if (alpha > 0.42) {
        const lum = relativeLuminance(
          parseInt(m[1], 10),
          parseInt(m[2], 10),
          parseInt(m[3], 10)
        );
        totalLum += lum * alpha;
        totalWeight += alpha;
      }
    }
    if (totalWeight > 0) {
      return totalLum / totalWeight < 0.48;
    }
  }

  return null;
}

/**
 * Determines whether the rendered visual surface directly beneath (clientX, clientY)
 * is dark or light by inspecting actual painted layers via `elementsFromPoint`
 * (falling back to ancestor `data-section-theme` only when no opaque layer is found).
 *
 * Checking real computed backgrounds first ensures accuracy during scroll-driven
 * diagonal wipes (where `data-section-theme` may lag for the navbar), inside
 * light/dark cards, and over hovered expanding CTA fills.
 */
export function isDarkSurfaceAtPoint(
  clientX: number,
  clientY: number,
  fallbackDark = true
): boolean {
  if (typeof document === 'undefined') return fallbackDark;

  const stack =
    typeof document.elementsFromPoint === 'function'
      ? document.elementsFromPoint(clientX, clientY)
      : (() => {
          const single = document.elementFromPoint(clientX, clientY);
          return single ? [single] : [];
        })();

  if (stack.length === 0) return fallbackDark;

  let firstThemeAttr: string | null = null;

  for (let i = 0; i < stack.length; i++) {
    const el = stack[i];
    if (!(el instanceof HTMLElement || el instanceof SVGElement)) continue;

    if (
      el.dataset.testid === 'custom-dot-cursor' ||
      el.dataset.testid === 'post-hero-smoke-cursor' ||
      el.closest('[data-testid="custom-dot-cursor"]')
    ) {
      continue;
    }

    const style = window.getComputedStyle(el);
    if (style.visibility === 'hidden' || style.display === 'none') continue;
    const opacity = parseFloat(style.opacity || '1');
    if (opacity <= 0.05) continue;

    if (el instanceof HTMLElement) {
      if (firstThemeAttr === null) {
        const attr = el.getAttribute('data-section-theme');
        if (attr === 'dark' || attr === 'light') {
          firstThemeAttr = attr;
        }
      }

      const bgIsDark = detectComputedBgLuminance(style, opacity);
      if (bgIsDark !== null) {
        return bgIsDark;
      }
    }
  }

  // Fallback: check top hit element's ancestor chain for data-section-theme
  if (firstThemeAttr !== null) {
    return firstThemeAttr === 'dark';
  }

  const topEl = stack[0];
  const themedSection = topEl?.closest?.('[data-section-theme]');
  if (themedSection) {
    const attr = themedSection.getAttribute('data-section-theme');
    if (attr === 'dark') return true;
    if (attr === 'light') return false;
  }

  return fallbackDark;
}
