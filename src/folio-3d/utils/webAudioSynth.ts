/**
 * Lightweight Web Audio API synthesizer for Folio3D.
 * Provides a subtle outdoor ambient breeze bed and safe fallbacks if MP3s are unavailable.
 */
class WebAudioSynth {
  private ctx: AudioContext | null = null;
  private muted = false;
  private unlocked = false;
  private lastImpactAt = 0;
  private ambientSource: AudioBufferSourceNode | null = null;
  private ambientGain: GainNode | null = null;

  private readonly ambientTargetGain = 0.012;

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

  private startAmbientBreeze(ctx: AudioContext): void {
    if (this.ambientSource) return;
    try {
      const durationSeconds = 4;
      const sampleRate = ctx.sampleRate;
      const length = sampleRate * durationSeconds;
      const buffer = ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);

      // Soft pink-ish/brown-ish noise for warm outdoor breeze
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.02 * white) / 1.02;
        data[i] = lastOut * 2.2;
      }

      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 340;
      filter.Q.value = 0.7;

      const gain = ctx.createGain();
      gain.gain.value = this.muted ? 0.0001 : this.ambientTargetGain;

      source.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      source.start();

      this.ambientSource = source;
      this.ambientGain = gain;
    } catch {
      // Ignore if AudioBufferSourceNode fails
    }
  }

  public unlock(): void {
    if (this.unlocked) {
      if (this.ctx?.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.unlocked = true;
    this.startAmbientBreeze(ctx);
  }

  public setMuted(muted: boolean): void {
    this.muted = Boolean(muted);
    if (this.ambientGain && this.ctx) {
      const now = this.ctx.currentTime;
      try {
        this.ambientGain.gain.cancelScheduledValues(now);
        this.ambientGain.gain.setTargetAtTime(
          this.muted ? 0.0001 : this.ambientTargetGain,
          now,
          0.08,
        );
      } catch {
        this.ambientGain.gain.value = this.muted ? 0 : this.ambientTargetGain;
      }
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  /** Friendly dual-tone compact car horn fallback ("beep-beep!"). */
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

  /** Soft wooden/toy collision thud fallback scaled by impact velocity. */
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

  /** Crisp soft UI click fallback. */
  public playUiClick(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(840, now + 0.045);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.035, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  public dispose(): void {
    if (this.ambientSource) {
      try {
        this.ambientSource.stop();
        this.ambientSource.disconnect();
      } catch {}
      this.ambientSource = null;
    }
    if (this.ambientGain) {
      try {
        this.ambientGain.disconnect();
      } catch {}
      this.ambientGain = null;
    }
    this.unlocked = false;
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

export const webAudioSynth = new WebAudioSynth();
