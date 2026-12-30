import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export interface AudioTrack {
  id: string;
  title: string;
  src: string;
}

/**
 * Single easy-to-edit track list for the portfolio ambient player.
 * Replace `title` or `src` here to swap any of the 3 slots.
 */
export const AUDIO_TRACKS: AudioTrack[] = [
  {
    id: 'monstar',
    title: 'giữ lấy làm gì - MONSTAR',
    src: '/assets/aistudio/gi__l_y_l_m_g__741398f7.mp3',
  },
  {
    id: 'lofi',
    title: 'Lofi',
    src: '/assets/aistudio/YTSave.to_YouTube_Media_NzNQR0930V8_free-lofi-type-beat-be-mine-just-mine-prod-yusei_007_256k_82a5e69d.m4a',
  },
  {
    id: 'seasons',
    title: 'seasons - wave to earth',
    src: '/assets/aistudio/YTSave.to_YouTube_Media_CnVVjLOGVoY_wave-to-earth-seasons_008_128k__1__98017b03.m4a',
  },
];

export interface AudioControllerState {
  tracks: AudioTrack[];
  activeTrackId: string;
  volume: number;
  isMuted: boolean;
  isSoundEnabled: boolean;
  isPlaying: boolean;
  failedTrackIds: Record<string, boolean>;
  selectTrack: (trackId: string) => void;
  setVolume: (nextVolume: number) => void;
  stepVolume: (delta: number) => void;
  toggleSound: () => void;
}

interface UseAmbientSoundOptions {
  /** When true (e.g. inside 3D Folio), smoothly fade out and pause main-site audio. */
  suspended?: boolean;
}

interface PersistedAudioPrefs {
  trackId: string;
  volume: number;
  muted: boolean;
  lastNonZeroVolume: number;
}

const STORAGE_KEY = 'portfolio_audio_prefs_v1';
const DEFAULT_VOLUME = 0.2;
const FADE_IN_MS = 450;
const FADE_OUT_MS = 300;

function clampVolume(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_VOLUME;
  return Math.round(Math.max(0, Math.min(1, value)) * 100) / 100;
}

function getTrackById(trackId: string): AudioTrack {
  return AUDIO_TRACKS.find((track) => track.id === trackId) ?? AUDIO_TRACKS[0];
}

function loadPrefs(): PersistedAudioPrefs {
  const fallback: PersistedAudioPrefs = {
    trackId: AUDIO_TRACKS[0].id,
    volume: DEFAULT_VOLUME,
    muted: false,
    lastNonZeroVolume: DEFAULT_VOLUME,
  };

  if (typeof window === 'undefined') return fallback;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedAudioPrefs>;
    const validTrack = AUDIO_TRACKS.some((t) => t.id === parsed.trackId)
      ? (parsed.trackId as string)
      : fallback.trackId;
    const volume = typeof parsed.volume === 'number' ? clampVolume(parsed.volume) : fallback.volume;
    const lastNonZeroVolume =
      typeof parsed.lastNonZeroVolume === 'number' && parsed.lastNonZeroVolume > 0
        ? clampVolume(parsed.lastNonZeroVolume)
        : volume > 0
          ? volume
          : fallback.lastNonZeroVolume;
    const muted = typeof parsed.muted === 'boolean' ? parsed.muted : volume === 0;

    return { trackId: validTrack, volume, muted, lastNonZeroVolume };
  } catch {
    return fallback;
  }
}

function savePrefs(prefs: PersistedAudioPrefs): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage restrictions
  }
}

/**
 * Single centralized ambient audio controller with 3 selectable looping tracks,
 * persistent volume/mute/track state, smooth fade-in/out, graceful missing-file
 * handling, autoplay unlock, automatic pause while inside 3D Folio, and
 * lightweight Web Audio UI micro-foley.
 */
export function useAmbientSound(options: UseAmbientSoundOptions = {}) {
  const suspended = Boolean(options.suspended);
  const initialPrefsRef = useRef<PersistedAudioPrefs | null>(null);
  if (initialPrefsRef.current === null) {
    initialPrefsRef.current = loadPrefs();
  }

  const [activeTrackId, setActiveTrackId] = useState<string>(initialPrefsRef.current.trackId);
  const [volume, setVolumeState] = useState<number>(initialPrefsRef.current.volume);
  const [isMuted, setIsMuted] = useState<boolean>(initialPrefsRef.current.muted);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [failedTrackIds, setFailedTrackIds] = useState<Record<string, boolean>>({});

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const shutterBufRef = useRef<AudioBuffer | null>(null);
  const rustleBufRef = useRef<AudioBuffer | null>(null);
  const fadeRafRef = useRef<number | null>(null);
  const unlockCleanupRef = useRef<(() => void) | null>(null);
  const activeTrackIdRef = useRef<string>(initialPrefsRef.current.trackId);
  const volumeRef = useRef<number>(initialPrefsRef.current.volume);
  const mutedRef = useRef<boolean>(initialPrefsRef.current.muted);
  const lastNonZeroVolumeRef = useRef<number>(initialPrefsRef.current.lastNonZeroVolume);
  const suspendedRef = useRef<boolean>(suspended);
  const wasPlayingBeforeSuspendRef = useRef<boolean>(false);
  const prevSuspendedRef = useRef<boolean>(suspended);
  const mountedRef = useRef<boolean>(true);
  const hasPlayedOnceRef = useRef<boolean>(false);

  const isSoundEnabled = !isMuted && volume > 0;

  const persistCurrentPrefs = useCallback(() => {
    savePrefs({
      trackId: activeTrackIdRef.current,
      volume: volumeRef.current,
      muted: mutedRef.current,
      lastNonZeroVolume: lastNonZeroVolumeRef.current,
    });
  }, []);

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

  const markTrackFailed = useCallback((trackId: string, failed: boolean) => {
    if (!mountedRef.current) return;
    setFailedTrackIds((prev) => {
      if (Boolean(prev[trackId]) === failed) return prev;
      if (!failed) {
        const next = { ...prev };
        delete next[trackId];
        return next;
      }
      return { ...prev, [trackId]: true };
    });
  }, []);

  const ensureAudio = useCallback((): HTMLAudioElement | null => {
    if (typeof window === 'undefined') return null;
    if (audioRef.current) return audioRef.current;

    const initialTrack = getTrackById(activeTrackIdRef.current);
    const audio = new Audio(initialTrack.src);
    audio.loop = true;
    audio.preload = 'metadata';
    audio.volume = 0;
    audio.muted = mutedRef.current;

    const handleError = () => {
      if (!mountedRef.current) return;
      // Ignore empty src teardown errors on unmount
      if (!audio.getAttribute('src')) return;
      markTrackFailed(activeTrackIdRef.current, true);
      setIsPlaying(false);
    };

    const handlePlay = () => {
      if (!mountedRef.current) return;
      hasPlayedOnceRef.current = true;
      setIsPlaying(true);
    };

    const handlePause = () => {
      if (!mountedRef.current) return;
      setIsPlaying(false);
    };

    const handleCanPlay = () => {
      if (!mountedRef.current) return;
      markTrackFailed(activeTrackIdRef.current, false);
    };

    audio.addEventListener('error', handleError);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('canplay', handleCanPlay);

    (audio as HTMLAudioElement & { __cleanup?: () => void }).__cleanup = () => {
      audio.removeEventListener('error', handleError);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('canplay', handleCanPlay);
    };

    audioRef.current = audio;
    return audio;
  }, [markTrackFailed]);

  const rampVolume = useCallback(
    (audio: HTMLAudioElement, to: number, durationMs: number, onDone?: () => void) => {
      cancelFade();
      const target = clampVolume(to);
      const from = audio.volume;
      const start = performance.now();

      const step = (now: number) => {
        const elapsed = now - start;
        const progress = Math.min(1, elapsed / Math.max(1, durationMs));
        const eased = 1 - (1 - progress) * (1 - progress);
        const nextVol = Math.max(0, Math.min(1, from + (target - from) * eased));
        audio.volume = nextVol;

        if (progress < 1) {
          fadeRafRef.current = window.requestAnimationFrame(step);
        } else {
          fadeRafRef.current = null;
          audio.volume = target;
          if (onDone) onDone();
        }
      };

      fadeRafRef.current = window.requestAnimationFrame(step);
    },
    [cancelFade],
  );

  const armAutoplayUnlock = useCallback(
    (retryPlay: () => void) => {
      if (mutedRef.current || suspendedRef.current || volumeRef.current <= 0) return;
      if (unlockCleanupRef.current) return;

      const onFirstGesture = (e: Event) => {
        if (mutedRef.current || suspendedRef.current || volumeRef.current <= 0) {
          clearUnlockListeners();
          return;
        }
        const target = e.target as Element | null;
        if (target && typeof target.closest === 'function' && target.closest('[data-sound-control="true"]')) {
          return;
        }
        clearUnlockListeners();
        retryPlay();
      };

      const events: Array<keyof WindowEventMap> = ['pointerdown', 'keydown', 'touchstart', 'click'];
      events.forEach((evt) => window.addEventListener(evt, onFirstGesture, { passive: true }));
      unlockCleanupRef.current = () => {
        events.forEach((evt) => window.removeEventListener(evt, onFirstGesture));
      };
    },
    [clearUnlockListeners],
  );

  const startPlayback = useCallback(
    (options?: { fadeFromZero?: boolean; allowUnlockFallback?: boolean }) => {
      const audio = ensureAudio();
      if (!audio) return;
      if (mutedRef.current || suspendedRef.current || volumeRef.current <= 0) return;

      const targetVol = volumeRef.current;
      audio.muted = false;
      if (options?.fadeFromZero) {
        audio.volume = 0;
      } else {
        audio.volume = Math.min(audio.volume, targetVol);
      }

      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            if (mutedRef.current || suspendedRef.current || volumeRef.current <= 0) {
              audio.pause();
              return;
            }
            clearUnlockListeners();
            markTrackFailed(activeTrackIdRef.current, false);
            rampVolume(audio, volumeRef.current, FADE_IN_MS);
          })
          .catch((err: unknown) => {
            const name =
              err && typeof err === 'object' && 'name' in err
                ? String((err as { name?: unknown }).name)
                : '';

            if (name === 'AbortError') {
              return;
            }

            if (name === 'NotAllowedError') {
              if (options?.allowUnlockFallback) {
                armAutoplayUnlock(() => startPlayback({ fadeFromZero: true, allowUnlockFallback: false }));
              }
              return;
            }

            // Missing file or unsupported audio source — mark softly without console spam
            markTrackFailed(activeTrackIdRef.current, true);
            setIsPlaying(false);
          });
      }
    },
    [armAutoplayUnlock, clearUnlockListeners, ensureAudio, markTrackFailed, rampVolume],
  );

  // Keep refs synchronized
  useEffect(() => {
    activeTrackIdRef.current = activeTrackId;
  }, [activeTrackId]);

  useEffect(() => {
    volumeRef.current = volume;
  }, [volume]);

  useEffect(() => {
    mutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    suspendedRef.current = suspended;
  }, [suspended]);

  // Initial mount: prepare audio and gently start if unmuted and not inside 3D Folio
  useEffect(() => {
    mountedRef.current = true;
    ensureAudio();

    if (!mutedRef.current && volumeRef.current > 0 && !suspendedRef.current) {
      startPlayback({ fadeFromZero: true, allowUnlockFallback: true });
    }

    return () => {
      mountedRef.current = false;
      clearUnlockListeners();
      cancelFade();
      const audio = audioRef.current as (HTMLAudioElement & { __cleanup?: () => void }) | null;
      if (audio) {
        audio.pause();
        audio.__cleanup?.();
        audio.removeAttribute('src');
        audio.load();
        audioRef.current = null;
      }
      const ctx = ctxRef.current;
      if (ctx) {
        void ctx.close().catch(() => undefined);
        ctxRef.current = null;
      }
    };
  }, [cancelFade, clearUnlockListeners, ensureAudio, startPlayback]);

  // Auto-stop smoothly when entering 3D Folio; resume on exit ONLY if previously playing and unmuted
  useEffect(() => {
    const wasSuspended = prevSuspendedRef.current;
    prevSuspendedRef.current = suspended;
    if (wasSuspended === suspended) return;

    const audio = audioRef.current;

    if (suspended) {
      const actuallyPlaying =
        Boolean(audio && !audio.paused) && !mutedRef.current && volumeRef.current > 0;
      wasPlayingBeforeSuspendRef.current = actuallyPlaying;
      clearUnlockListeners();

      if (audio) {
        if (!audio.paused) {
          rampVolume(audio, 0, FADE_OUT_MS, () => {
            if (suspendedRef.current) {
              audio.pause();
            }
          });
        } else {
          cancelFade();
          audio.pause();
          audio.volume = 0;
        }
      }
    } else {
      if (
        wasPlayingBeforeSuspendRef.current &&
        !mutedRef.current &&
        volumeRef.current > 0 &&
        hasPlayedOnceRef.current
      ) {
        wasPlayingBeforeSuspendRef.current = false;
        startPlayback({ fadeFromZero: true, allowUnlockFallback: true });
      } else {
        wasPlayingBeforeSuspendRef.current = false;
      }
    }
  }, [suspended, cancelFade, clearUnlockListeners, rampVolume, startPlayback]);

  const toggleSound = useCallback(() => {
    const audio = ensureAudio();
    const currentlyEnabled = !mutedRef.current && volumeRef.current > 0;

    if (currentlyEnabled) {
      if (volumeRef.current > 0) {
        lastNonZeroVolumeRef.current = volumeRef.current;
      }
      mutedRef.current = true;
      setIsMuted(true);
      clearUnlockListeners();
      persistCurrentPrefs();

      if (audio) {
        if (!audio.paused) {
          rampVolume(audio, 0, FADE_OUT_MS, () => {
            if (mutedRef.current || suspendedRef.current) {
              audio.pause();
              audio.muted = true;
            }
          });
        } else {
          cancelFade();
          audio.pause();
          audio.muted = true;
        }
      }
    } else {
      const restoreVol =
        volumeRef.current > 0 ? volumeRef.current : lastNonZeroVolumeRef.current || DEFAULT_VOLUME;
      volumeRef.current = restoreVol;
      lastNonZeroVolumeRef.current = restoreVol;
      mutedRef.current = false;
      setVolumeState(restoreVol);
      setIsMuted(false);
      clearUnlockListeners();
      persistCurrentPrefs();

      if (!suspendedRef.current) {
        startPlayback({ fadeFromZero: true, allowUnlockFallback: false });
      }
    }
  }, [cancelFade, clearUnlockListeners, ensureAudio, persistCurrentPrefs, rampVolume, startPlayback]);

  const setVolume = useCallback(
    (nextVolume: number) => {
      const clamped = clampVolume(nextVolume);
      const audio = ensureAudio();
      cancelFade();

      volumeRef.current = clamped;
      setVolumeState(clamped);

      if (clamped === 0) {
        mutedRef.current = true;
        setIsMuted(true);
        clearUnlockListeners();
        if (audio) {
          audio.volume = 0;
          audio.muted = true;
          audio.pause();
        }
      } else {
        lastNonZeroVolumeRef.current = clamped;
        const wasMuted = mutedRef.current;
        if (wasMuted) {
          mutedRef.current = false;
          setIsMuted(false);
        }
        if (audio) {
          audio.muted = false;
          audio.volume = clamped;
          if (!suspendedRef.current && (wasMuted || audio.paused)) {
            startPlayback({ fadeFromZero: false, allowUnlockFallback: false });
          }
        }
      }

      persistCurrentPrefs();
    },
    [cancelFade, clearUnlockListeners, ensureAudio, persistCurrentPrefs, startPlayback],
  );

  const stepVolume = useCallback(
    (delta: number) => {
      const base = mutedRef.current ? 0 : volumeRef.current;
      const next = clampVolume(Math.round((base + delta) * 100) / 100);
      setVolume(next);
    },
    [setVolume],
  );

  const selectTrack = useCallback(
    (trackId: string) => {
      const track = AUDIO_TRACKS.find((t) => t.id === trackId);
      if (!track) return;

      const audio = ensureAudio();
      const isSameTrack = activeTrackIdRef.current === track.id;

      activeTrackIdRef.current = track.id;
      setActiveTrackId(track.id);
      markTrackFailed(track.id, false);

      // Selecting a track explicitly unmutes & starts playing that track
      if (mutedRef.current || volumeRef.current === 0) {
        const restoreVol =
          volumeRef.current > 0 ? volumeRef.current : lastNonZeroVolumeRef.current || DEFAULT_VOLUME;
        volumeRef.current = restoreVol;
        lastNonZeroVolumeRef.current = restoreVol;
        mutedRef.current = false;
        setVolumeState(restoreVol);
        setIsMuted(false);
      }

      clearUnlockListeners();
      persistCurrentPrefs();

      if (!audio) return;

      if (!isSameTrack || !audio.getAttribute('src')) {
        cancelFade();
        audio.pause();
        audio.src = track.src;
        audio.loop = true;
        audio.volume = 0;
        audio.load();
      } else if (failedTrackIds[track.id]) {
        // Retry loading if user re-clicks a track that previously failed
        cancelFade();
        audio.src = track.src;
        audio.loop = true;
        audio.volume = 0;
        audio.load();
      }

      if (!suspendedRef.current) {
        startPlayback({ fadeFromZero: !isSameTrack || audio.paused, allowUnlockFallback: false });
      }
    },
    [
      cancelFade,
      clearUnlockListeners,
      ensureAudio,
      failedTrackIds,
      markTrackFailed,
      persistCurrentPrefs,
      startPlayback,
    ],
  );

  const getOrCreateAudioContext = useCallback((): AudioContext | null => {
    if (mutedRef.current || volumeRef.current <= 0 || suspendedRef.current || typeof window === 'undefined') {
      return null;
    }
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
  }, []);

  const playShutterClick = useCallback(() => {
    const ctx = getOrCreateAudioContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      if (!shutterBufRef.current || shutterBufRef.current.sampleRate !== ctx.sampleRate) {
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
        shutterBufRef.current = buf;
      }

      const src = ctx.createBufferSource();
      src.buffer = shutterBufRef.current;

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
      if (!rustleBufRef.current || rustleBufRef.current.sampleRate !== ctx.sampleRate) {
        const len = Math.floor(ctx.sampleRate * dur);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const ch = buf.getChannelData(0);
        for (let i = 0; i < len; i += 1) {
          const p = i / len;
          const env = Math.sin(p * Math.PI) * Math.exp(-p * 1.4);
          ch[i] = (Math.random() * 2 - 1) * env;
        }
        rustleBufRef.current = buf;
      }
      const src = ctx.createBufferSource();
      src.buffer = rustleBufRef.current;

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
      const freqs = [523.25, 659.25];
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

  const audioController: AudioControllerState = useMemo(
    () => ({
      tracks: AUDIO_TRACKS,
      activeTrackId,
      volume,
      isMuted,
      isSoundEnabled,
      isPlaying,
      failedTrackIds,
      selectTrack,
      setVolume,
      stepVolume,
      toggleSound,
    }),
    [
      activeTrackId,
      volume,
      isMuted,
      isSoundEnabled,
      isPlaying,
      failedTrackIds,
      selectTrack,
      setVolume,
      stepVolume,
      toggleSound,
    ],
  );

  return {
    isSoundEnabled,
    toggleSound,
    audioController,
    playShutterClick,
    playPaperRustle,
    playTabClick,
    playSignatureChime,
  };
}
