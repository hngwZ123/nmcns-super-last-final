/**
 * Curated fallback amber/obsidian/editorial swatches per assignment week (#20),
 * paired with safe same-origin 32x32 offscreen canvas extraction.
 */
export const WEEK_FALLBACK_PALETTES: Record<string, string[]> = {
  'bai-01-archive': ['#0F0907', '#78350F', '#D97706', '#FDE68A', '#FFF7ED'],
  'bai-02-sources': ['#120A08', '#991B1B', '#DC2626', '#F59E0B', '#FEF3C7'],
  'bai-03-prompt': ['#0B0705', '#92400E', '#F59E0B', '#FBBF24', '#FFFBEB'],
  'bai-04-together': ['#140B09', '#7F1D1D', '#C2410C', '#FDBA74', '#FFF7ED'],
  'bai-05-create': ['#0D0806', '#B45309', '#F59E0B', '#E11D2E', '#FEF3C7'],
  'bai-06-ethics': ['#120907', '#450A0A', '#991B1B', '#D97706', '#FDE68A'],
  'bai-07-learn': ['#070403', '#78350F', '#D97706', '#F59E0B', '#FFFBEB'],
};

function toHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return `#${clamp(r).toString(16).padStart(2, '0')}${clamp(g).toString(16).padStart(2, '0')}${clamp(b).toString(16).padStart(2, '0')}`.toUpperCase();
}

/**
 * Safely samples 5 representative swatches from a same-origin image via a 32x32
 * offscreen canvas. Falls back cleanly to curated hex values if tainted/unavailable.
 */
export async function extractImagePalette(
  src: string | undefined,
  projectId: string,
): Promise<string[]> {
  const fallback = WEEK_FALLBACK_PALETTES[projectId] ?? WEEK_FALLBACK_PALETTES['bai-01-archive'];
  if (!src || typeof document === 'undefined' || typeof Image === 'undefined') {
    return fallback;
  }

  // Only attempt pixel read on same-origin / data URLs to prevent tainted canvas warnings
  const isSameOrigin =
    src.startsWith('/') ||
    src.startsWith('data:') ||
    src.startsWith('blob:') ||
    (typeof window !== 'undefined' && src.startsWith(window.location.origin));
  if (!isSameOrigin) return fallback;

  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = window.setTimeout(() => resolve(fallback), 1800);

    img.onload = () => {
      window.clearTimeout(timer);
      try {
        const size = 32;
        const c = document.createElement('canvas');
        c.width = size;
        c.height = size;
        const ctx = c.getContext('2d', { willReadFrequently: true });
        if (!ctx) return resolve(fallback);
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);

        // Coarse bucket quantization (32-step per channel)
        const buckets = new Map<string, { r: number; g: number; b: number; count: number; sat: number }>();
        for (let i = 0; i < data.length; i += 4) {
          const a = data[i + 3];
          if (a < 180) continue;
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          // Skip extreme near-white paper backgrounds so swatches reflect artwork/UI accents
          if (r > 246 && g > 246 && b > 246) continue;
          const key = `${Math.floor(r / 32)}-${Math.floor(g / 32)}-${Math.floor(b / 32)}`;
          const maxC = Math.max(r, g, b);
          const minC = Math.min(r, g, b);
          const sat = maxC === 0 ? 0 : (maxC - minC) / maxC;
          const prev = buckets.get(key);
          if (prev) {
            prev.r += r;
            prev.g += g;
            prev.b += b;
            prev.count += 1;
            prev.sat += sat;
          } else {
            buckets.set(key, { r, g, b, count: 1, sat });
          }
        }

        const ranked = Array.from(buckets.values())
          .sort((a, b) => b.count * (1 + b.sat / b.count) - a.count * (1 + a.sat / a.count))
          .slice(0, 5)
          .map((item) => toHex(item.r / item.count, item.g / item.count, item.b / item.count));

        resolve(ranked.length >= 4 ? ranked : fallback);
      } catch {
        resolve(fallback);
      }
    };

    img.onerror = () => {
      window.clearTimeout(timer);
      resolve(fallback);
    };

    img.src = src;
  });
}
