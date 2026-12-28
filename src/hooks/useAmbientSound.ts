import { useCallback, useEffect, useRef, useState } from 'react';

const AMBIENT_TRACK_URL = '/assets/aistudio/gi__l_y_l_m_g__741398f7.mp3';
/** Very gentle background ceiling (~13%) so playback never startles listeners. */
const TARGET_VOLUME = 0.13;
const FADE_IN_MS = 650;
const FADE_OUT_MS = 380;

/**
 * Plays the user-supplied background MP3 softly (looped, ON by default)
 * with smooth fade-in/out ramping and graceful autoplay unlock on first
 * user interaction if the browser blocks unmuted autoplay on load, plus a
 * crisp Web Audio 35mm shutter click when sound is enabled.
 */
export function useAmbientSound() {
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const fadeRafRef = useRef<number | null>(null);
  const userMutedRef = useRef(false);
  const unlockCleanupRef = useRef<(() => void) | null>(null);

  const cancelFade = useCallback(() => {
    if (fadeRafRef.current !== null) {
      window.cancelAnimationFrame(fadeRafRef.current);
      fadeRafRef.current = null;
    }
  }, []);

  const clearUnlockListeners = useCallback(() => {
    if (unlockCleanupRef.current) {
      unlockCleanupRef.current();
      unlockCleanupRef.current = null;
    }
  }, []);

  const ensureAudio = useCallback((): HTMLAudioElement | null => {
    if (typeof window === 'undefined') return null;
    if (audioRef.current) return audioRef.current;

    const audio = new Audio(AMBIENT_TRACK_URL);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0;
    audioRef.current = audio;
    return audio;
  }, []);

  const rampVolume = useCallback(
    (audio: HTMLAudioElement, to: number, durationMs: number, onDone?: () => void) => {
      cancelFade();
      const from = audio.volume;
      const start = performance.now();

      const step = (now: number) => {
        const elapsed = now - start;
        const progress = Math.min(1, elapsed / Math.max(1, durationMs));
        // Gentle ease-out curve for smooth perceived loudness
        const eased = 1 - (1 - progress) * (1 - progress);
        const nextVol = Math.max(0, Math.min(TARGET_VOLUME, from + (to - from) * eased));
        audio.volume = nextVol;

        if (progress < 1) {
          fadeRafRef.current = window.requestAnimationFrame(step);
        } else {
          fadeRafRef.current = null;
          if (onDone) onDone();
        }
      };

      fadeRafRef.current = window.requestAnimationFrame(step);
    },
    [cancelFade],
  );

  // Start background music immediately on load; if blocked by autoplay policy,
  // retry cleanly on the visitor's first interaction (unless they clicked mute).
  useEffect(() => {
    const audio = ensureAudio();
    if (!audio) return;

    const startPlayback = () => {
      if (userMutedRef.current) return;
      audio.volume = Math.min(audio.volume, TARGET_VOLUME);
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            if (!userMutedRef.current) {
              clearUnlockListeners();
              rampVolume(audio, TARGET_VOLUME, FADE_IN_MS);
            } else {
              audio.pause();
            }
          })
          .catch(() => {
            // Autoplay blocked before first gesture — keep state ON and arm retry listeners
            if (userMutedRef.current || unlockCleanupRef.current) return;

            const onFirstGesture = (e: Event) => {
              if (userMutedRef.current) {
                clearUnlockListeners();
                return;
              }
              const target = e.target as Element | null;
              if (target && typeof target.closest === 'function' && target.closest('[data-sound-control="true"]')) {
                return;
              }
              startPlayback();
            };

            const events: Array<keyof WindowEventMap> = ['pointerdown', 'keydown', 'touchstart', 'click'];
            events.forEach((evt) => window.addEventListener(evt, onFirstGesture, { passive: true }));
            unlockCleanupRef.current = () => {
              events.forEach((evt) => window.removeEventListener(evt, onFirstGesture));
            };
          });
      }
    };

    startPlayback();

    return () => {
      clearUnlockListeners();
    };
  }, [ensureAudio, rampVolume, clearUnlockListeners]);

  const toggleSound = useCallback(() => {
    setIsSoundEnabled((prev) => {
      const next = !prev;
      const audio = ensureAudio();
      if (!audio) return false;

      if (next) {
        userMutedRef.current = false;
        clearUnlockListeners();
        audio.volume = Math.min(audio.volume, TARGET_VOLUME);
        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            setIsSoundEnabled(false);
          });
        }
        rampVolume(audio, TARGET_VOLUME, FADE_IN_MS);
      } else {
        userMutedRef.current = true;
        clearUnlockListeners();
        rampVolume(audio, 0, FADE_OUT_MS, () => {
          audio.pause();
        });
      }
      return next;
    });
  }, [ensureAudio, rampVolume, clearUnlockListeners]);

  const getOrCreateAudioContext = useCallback((): AudioContext | null => {
    if (!isSoundEnabled || typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      if (!ctxRef.current) {
        ctxRef.current = new AudioCtx();
      }
      const ctx = ctxRef.current;
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => undefined);
      }
      return ctx;
    } catch {
      return null;
    }
  }, [isSoundEnabled]);

  const playShutterClick = useCallback(() => {
    const ctx = getOrCreateAudioContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const len = Math.floor(ctx.sampleRate * 0.055);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i += 1) {
        const env = Math.exp(-i / (ctx.sampleRate * 0.011));
        const bounce =
          i > ctx.sampleRate * 0.026
            ? Math.exp(-(i - ctx.sampleRate * 0.026) / (ctx.sampleRate * 0.008)) * 0.55
            : 0;
        ch[i] = (Math.random() * 2 - 1) * (env + bounce);
      }

      const src = ctx.createBufferSource();
      src.buffer = buf;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2200, now);
      bp.Q.setValueAtTime(1.1, now);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.22, now);

      src.connect(bp);
      bp.connect(g);
      g.connect(ctx.destination);
      src.start(now);
    } catch {
      // Ignore Web Audio errors on restricted devices
    }
  }, [getOrCreateAudioContext]);

  /** #11 Delicate ~60ms filtered noise paper-rustle on 3D card flip. */
  const playPaperRustle = useCallback(() => {
    const ctx = getOrCreateAudioContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const dur = 0.062;
      const len = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i += 1) {
        const p = i / len;
        const env = Math.sin(p * Math.PI) * Math.exp(-p * 1.4);
        ch[i] = (Math.random() * 2 - 1) * env;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1850, now);
      bp.frequency.exponentialRampToValueAtTime(3400, now + dur);
      bp.Q.setValueAtTime(0.9, now);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.08, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);

      src.connect(bp);
      bp.connect(g);
      g.connect(ctx.destination);
      src.start(now);
    } catch {
      // Ignore Web Audio errors
    }
  }, [getOrCreateAudioContext]);

  /** #11 Soft low-pass wooden/camera click on tab switch. */
  const playTabClick = useCallback(() => {
    const ctx = getOrCreateAudioContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(290, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.042);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(920, now);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.09, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.048);

      osc.connect(lp);
      lp.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.05);
    } catch {
      // Ignore Web Audio errors
    }
  }, [getOrCreateAudioContext]);

  /** #11 Subtle warm harmonic chime when the 6-stroke signature finishes. */
  const playSignatureChime = useCallback(() => {
    const ctx = getOrCreateAudioContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const freqs = [523.25, 659.25]; // C5 + E5 warm soft interval
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + idx * 0.045);

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now + idx * 0.045);
        g.gain.linearRampToValueAtTime(0.045, now + idx * 0.045 + 0.025);
        g.gain.exponentialRampToValueAtTime(0.0008, now + idx * 0.045 + 0.65);

        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + idx * 0.045);
        osc.stop(now + idx * 0.045 + 0.7);
      });
    } catch {
      // Ignore Web Audio errors
    }
  }, [getOrCreateAudioContext]);

  useEffect(() => {
    return () => {
      clearUnlockListeners();
      cancelFade();
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
        audio.src = '';
        audioRef.current = null;
      }
      const ctx = ctxRef.current;
      if (ctx) {
        void ctx.close().catch(() => undefined);
        ctxRef.current = null;
      }
    };
  }, [cancelFade, clearUnlockListeners]);

  return {
    isSoundEnabled,
    toggleSound,
    playShutterClick,
    playPaperRustle,
    playTabClick,
    playSignatureChime,
  };
}
