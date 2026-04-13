/**
 * WCAG 2.1 contrast ratio and accessibility level checker.
 */

/**
 * Parse a hex color string to { r, g, b }.
 * Accepts #rrggbb, #rgb, rrggbb, rgb.
 * @param {string} hex
 * @returns {{ r: number, g: number, b: number }}
 */
export function parseHex(hex) {
  let h = hex.replace(/^#/, '');
  if (h.length === 3) {
    h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  }
  if (h.length !== 6 || !/^[0-9a-fA-F]{6}$/.test(h)) {
    throw new Error(`Invalid hex color: ${hex}`);
  }
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  };
}

/**
 * Compute relative luminance of an sRGB color per WCAG 2.1.
 * @param {{ r: number, g: number, b: number } | [number, number, number]} rgb
 * @returns {number} luminance 0-1
 */
export function luminance(rgb) {
  const [r, g, b] = Array.isArray(rgb) ? rgb : [rgb.r, rgb.g, rgb.b];
  const linearize = (v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

/**
 * Compute WCAG 2.1 contrast ratio between two colors.
 * @param {{ r: number, g: number, b: number } | [number, number, number]} color1
 * @param {{ r: number, g: number, b: number } | [number, number, number]} color2
 * @returns {number} contrast ratio 1-21
 */
export function contrastRatio(color1, color2) {
  const l1 = luminance(color1);
  const l2 = luminance(color2);
  const lighter = Math.max(l1, l2);
  const darker  = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Check WCAG AA compliance.
 * @param {number} contrast - contrast ratio
 * @param {'normal' | 'large'} textSize - 'large' = 18pt+ or 14pt bold
 * @returns {boolean}
 */
export function isAAPassing(contrast, textSize = 'normal') {
  return textSize === 'large' ? contrast >= 3.0 : contrast >= 4.5;
}

/**
 * Check WCAG AAA compliance.
 * @param {number} contrast - contrast ratio
 * @param {'normal' | 'large'} textSize
 * @returns {boolean}
 */
export function isAAAPassing(contrast, textSize = 'normal') {
  return textSize === 'large' ? contrast >= 4.5 : contrast >= 7.0;
}
