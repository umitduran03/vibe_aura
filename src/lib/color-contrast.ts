/**
 * Dark-surface WCAG contrast helpers so AI-generated `theme_color_hex` values
 * always remain legible on Cosmos dark glass panels (`#100e1d`).
 */

type Rgb = [number, number, number];

const DARK_SURFACE_RGB: Rgb = [16, 14, 29]; // #100e1d

function parseHex(hex: string | null | undefined): Rgb | null {
  if (!hex || typeof hex !== "string") return null;
  let clean = hex.trim().replace(/^#/, "");
  if (clean.length === 3) {
    clean = clean
      .split("")
      .map((ch) => ch + ch)
      .join("");
  }
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function toHex([r, g, b]: Rgb): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    "#" +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")
  );
}

function linearize(channel: number): number {
  const srgb = channel / 255;
  return srgb <= 0.03928 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
}

function luminance([r, g, b]: Rgb): number {
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
}

function contrastRatio(rgbA: Rgb, rgbB: Rgb): number {
  const l1 = luminance(rgbA);
  const l2 = luminance(rgbB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function rgbToHsl([r, g, b]: Rgb): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  const l = (max + min) / 2;

  if (d === 0) return [0, 0, l * 100];

  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) {
    h = (gn - bn) / d + (gn < bn ? 6 : 0);
  } else if (max === gn) {
    h = (bn - rn) / d + 2;
  } else {
    h = (rn - gn) / d + 4;
  }
  h *= 60;
  return [h, s * 100, l * 100];
}

function hslToRgb(h: number, s: number, l: number): Rgb {
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = ln - c / 2;

  let r1 = 0;
  let g1 = 0;
  let b1 = 0;

  if (h < 60) {
    [r1, g1, b1] = [c, x, 0];
  } else if (h < 120) {
    [r1, g1, b1] = [x, c, 0];
  } else if (h < 180) {
    [r1, g1, b1] = [0, c, x];
  } else if (h < 240) {
    [r1, g1, b1] = [0, x, c];
  } else if (h < 300) {
    [r1, g1, b1] = [x, 0, c];
  } else {
    [r1, g1, b1] = [c, 0, x];
  }

  return [
    Math.round((r1 + m) * 255),
    Math.round((g1 + m) * 255),
    Math.round((b1 + m) * 255),
  ];
}

/**
 * Ensures an accent color achieves readable WCAG contrast against dark Cosmos surfaces.
 */
export function ensureReadableAccent(
  hex: string | null | undefined,
  fallback = "#c084fc",
  minContrast = 5.8
): string {
  const rgb = parseHex(hex);
  if (!rgb) return fallback;

  if (contrastRatio(rgb, DARK_SURFACE_RGB) >= minContrast) {
    return toHex(rgb);
  }

  const [origH, origS, origL] = rgbToHsl(rgb);
  let h = origH;
  let s = origS;

  if (s < 16) {
    // Near-monochrome (charcoal/black): shift to crisp platinum-lavender tint
    h = 250;
    s = 18;
  } else {
    s = Math.max(58, Math.min(88, s));
  }

  let l = Math.max(origL, 48);
  let candidate = hslToRgb(h, s, l);

  while (contrastRatio(candidate, DARK_SURFACE_RGB) < minContrast && l < 86) {
    l = Math.min(86, l + 2);
    candidate = hslToRgb(h, s, l);
  }

  return toHex(candidate);
}

/**
 * Normalizes a gradient endpoint color so white button labels stay readable.
 */
export function ensureButtonGradientColor(
  hex: string | null | undefined,
  fallback = "#8b5cf6"
): string {
  const rgb = parseHex(hex);
  if (!rgb) return fallback;

  const [h, origS, origL] = rgbToHsl(rgb);
  if (origS < 20) return fallback;

  const s = Math.max(58, Math.min(88, origS));
  const l = Math.max(42, Math.min(56, origL));
  return toHex(hslToRgb(h, s, l));
}
