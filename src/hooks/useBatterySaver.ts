import { useEffect, useState } from 'react';

interface BatteryManagerLike extends EventTarget {
  charging: boolean;
  level: number;
}

interface NavigatorWithBattery extends Navigator {
  getBattery?: () => Promise<BatteryManagerLike>;
}

/**
 * Safely feature-detects navigator.getBattery() (#47).
 * Suggests pausing background effects when unplugged and below 20%.
 */
export function useBatterySaver(effectsEnabled: boolean) {
  const [lowBattery, setLowBattery] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (typeof navigator === 'undefined') return;
    const nav = navigator as NavigatorWithBattery;
    if (typeof nav.getBattery !== 'function') return;

    let battery: BatteryManagerLike | null = null;
    let cancelled = false;

    const evaluate = () => {
      if (!battery || cancelled) return;
      setLowBattery(!battery.charging && battery.level < 0.2);
    };

    nav
      .getBattery()
      .then((b) => {
        if (cancelled) return;
        battery = b;
        evaluate();
        b.addEventListener('levelchange', evaluate);
        b.addEventListener('chargingchange', evaluate);
      })
      .catch(() => {
        // Unsupported or blocked
      });

    return () => {
      cancelled = true;
      if (battery) {
        battery.removeEventListener('levelchange', evaluate);
        battery.removeEventListener('chargingchange', evaluate);
      }
    };
  }, []);

  return {
    showChip: lowBattery && effectsEnabled && !dismissed,
    dismiss: () => setDismissed(true),
  };
}
