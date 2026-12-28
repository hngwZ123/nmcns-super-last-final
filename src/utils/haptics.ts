/**
 * Subtle Android haptic feedback helper (#45).
 * Silently ignored on unsupported browsers/iOS or when reduced motion is active.
 */
export function safeVibrate(pattern: number | number[] = 10): void {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  try {
    if (typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // Ignore blocked vibration calls
  }
}
