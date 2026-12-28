/**
 * Lightweight zero-asset Web Audio API synthesizer for Folio3D.
 * Provides horn and collision impact sounds without external MP3 files.
 */
class WebAudioSynth {
  private ctx: AudioContext | null = null;
  private muted = false;
  private lastImpactAt = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMuted(muted: boolean): void {
    this.muted = Boolean(muted);
  }

  public isMuted(): boolean {
    return this.muted;
  }

  /** Friendly dual-tone compact car horn ("beep-beep!"). */
  public playHorn(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const playTone = (freq: number, start: number, dur: number, peak: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, start);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1450, start);

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(peak, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    };

    playTone(392, now, 0.14, 0.055);
    playTone(494, now, 0.14, 0.045);
    playTone(392, now + 0.16, 0.18, 0.055);
    playTone(494, now + 0.16, 0.18, 0.045);
  }

  /** Soft wooden/toy collision thud scaled by impact velocity. */
  public playImpact(velocity = 2): void {
    if (this.muted) return;
    const nowMs = Date.now();
    if (nowMs - this.lastImpactAt < 90) return;
    this.lastImpactAt = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) return;

    const strength = Math.min(1, Math.max(0.15, Math.abs(velocity) / 10));
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(135 + strength * 90, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.11);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09 * strength, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  public dispose(): void {
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

export const webAudioSynth = new WebAudioSynth();
