class SoundEffects {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(value: boolean): void {
    this.enabled = value;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') {
      return null;
    }
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      return null;
    }
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    startTimeOffset: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainLevel = 0.12
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + startTimeOffset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainLevel, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick(): void {
    this.playTone(540, 0, 0.06, 'triangle', 0.08);
  }

  public playHorn(): void {
    // Cheerful double "beep-beep" car horn
    this.playTone(440, 0, 0.09, 'triangle', 0.1);
    this.playTone(554.37, 0.11, 0.12, 'triangle', 0.1);
  }

  public playBoardPop(stepIndex: number): void {
    const scale = [392, 440, 493.88, 523.25, 587.33, 659.25, 783.99];
    const freq = scale[stepIndex % scale.length];
    this.playTone(freq, 0, 0.08, 'sine', 0.075);
  }

  public playSuccess(): void {
    // Bright C-E-G-C ascending chime
    this.playTone(523.25, 0.0, 0.14, 'sine', 0.13);
    this.playTone(659.25, 0.09, 0.14, 'sine', 0.13);
    this.playTone(783.99, 0.18, 0.16, 'sine', 0.14);
    this.playTone(1046.5, 0.27, 0.28, 'sine', 0.14);
  }

  public playRetry(): void {
    // Gentle non-punishing low double tone
    this.playTone(310, 0, 0.12, 'sine', 0.09);
    this.playTone(255, 0.1, 0.16, 'sine', 0.08);
  }

  public playFanfare(): void {
    const notes = [523.25, 659.25, 783.99, 659.25, 1046.5];
    const offsets = [0, 0.11, 0.22, 0.34, 0.46];
    const durations = [0.12, 0.12, 0.12, 0.12, 0.38];
    notes.forEach((n, idx) => {
      this.playTone(n, offsets[idx], durations[idx], 'triangle', 0.13);
    });
  }
}

export const soundFX = new SoundEffects();
