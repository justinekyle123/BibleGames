import { AmbientTheme, BiomeType } from '@/features/persistence/schema';

/**
 * Procedural Web Audio synthesizer producing:
 * - Warm ambient Temple music (D-Dorian drone, ancient lyre arpeggios, soft bronze singing bowl, limestone hall echo)
 * - Atmospheric Desert music (Hijaz modal drone, breathy ney-flute phrases, distant oud fifths, sweeping dune wind)
 * - Expressive interactive sound effects (correct/incorrect quiz chimes, coin sparkle, hint scroll, level-up, 2.5D adventure SFX)
 * Zero external audio files required.
 */
export class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private reverbInput: GainNode | null = null;
  private windGain: GainNode | null = null;
  private windSource: AudioBufferSourceNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private windLfo: OscillatorNode | null = null;

  // Sustained ambient drone nodes (crossfaded gently by theme)
  private droneGain: GainNode | null = null;
  private droneFilter: BiquadFilterNode | null = null;
  private droneOscs: OscillatorNode[] = [];
  private droneLfo: OscillatorNode | null = null;

  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;
  private musicEnabled = true;
  private sfxEnabled = true;
  private ambientTheme: AmbientTheme = 'temple';
  private unlocked = false;
  private musicTimerId: number | null = null;
  private phraseIndex = 0;

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.78, this.ctx.currentTime, 0.05);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    this.updateMusicBusGain();
    if (enabled && this.unlocked && this.musicTimerId === null) {
      this.scheduleNextMusicNote(400);
    }
  }

  public setSfxEnabled(enabled: boolean): void {
    this.sfxEnabled = enabled;
    if (this.sfxBus && this.ctx) {
      this.sfxBus.gain.setTargetAtTime(enabled ? 0.92 : 0, this.ctx.currentTime, 0.04);
    }
  }

  public setAmbientTheme(theme: AmbientTheme): void {
    if (this.ambientTheme === theme && this.droneFilter) {
      this.applyThemeVoicing(theme);
      return;
    }
    this.ambientTheme = theme;
    this.phraseIndex = 0;
    this.applyThemeVoicing(theme);
    if (this.unlocked && this.musicEnabled && !this.muted) {
      // Gentle transition cue note in the newly chosen soundscape
      this.playMusicPhrase();
    }
  }

  public getAmbientTheme(): AmbientTheme {
    return this.ambientTheme;
  }

  private updateMusicBusGain(): void {
    if (!this.musicBus || !this.ctx) return;
    const target = this.musicEnabled ? 0.72 : 0;
    this.musicBus.gain.setTargetAtTime(target, this.ctx.currentTime, 0.35);
    if (this.windGain) {
      this.windGain.gain.setTargetAtTime(
        this.musicEnabled ? (this.ambientTheme === 'desert' ? 0.11 : 0.042) : 0,
        this.ctx.currentTime,
        0.4
      );
    }
  }

  public unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.78;
      this.masterGain.connect(this.ctx.destination);

      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = this.musicEnabled ? 0.72 : 0;
      this.musicBus.connect(this.masterGain);

      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = this.sfxEnabled ? 0.92 : 0;
      this.sfxBus.connect(this.masterGain);

      this.createReverbSend();
      this.createNoiseBuffer();
      this.startAmbientWindLoop();
      this.startAmbientDrone();
      this.applyThemeVoicing(this.ambientTheme);
      this.scheduleNextMusicNote(900);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    this.unlocked = true;
  }

  /**
   * Warm stereo-feeling stone hall delay feedback network feeding the music bus.
   */
  private createReverbSend(): void {
    if (!this.ctx || !this.musicBus) return;
    const input = this.ctx.createGain();
    input.gain.value = 0.55;

    const delayA = this.ctx.createDelay(1.2);
    delayA.delayTime.value = 0.36;
    const delayB = this.ctx.createDelay(1.2);
    delayB.delayTime.value = 0.54;

    const dampA = this.ctx.createBiquadFilter();
    dampA.type = 'lowpass';
    dampA.frequency.value = 1450;

    const dampB = this.ctx.createBiquadFilter();
    dampB.type = 'lowpass';
    dampB.frequency.value = 1150;

    const fbA = this.ctx.createGain();
    fbA.gain.value = 0.42;
    const fbB = this.ctx.createGain();
    fbB.gain.value = 0.38;

    const wet = this.ctx.createGain();
    wet.gain.value = 0.46;

    input.connect(delayA);
    input.connect(delayB);

    delayA.connect(dampA);
    dampA.connect(fbA);
    fbA.connect(delayB);
    dampA.connect(wet);

    delayB.connect(dampB);
    dampB.connect(fbB);
    fbB.connect(delayA);
    dampB.connect(wet);

    wet.connect(this.musicBus);
    this.reverbInput = input;
  }

  private createNoiseBuffer(): void {
    if (!this.ctx) return;
    const len = this.ctx.sampleRate * 3;
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.055 * white) / 1.055;
      data[i] = last * 2.5;
    }
    this.noiseBuffer = buffer;
  }

  private startAmbientWindLoop(): void {
    if (!this.ctx || !this.musicBus || !this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = this.ambientTheme === 'desert' ? 420 : 250;
    filter.Q.value = this.ambientTheme === 'desert' ? 1.15 : 0.7;

    // Slow wind gust modulation
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.value = 0.09;
    lfoGain.gain.value = 110;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    const gain = this.ctx.createGain();
    gain.gain.value = this.musicEnabled ? (this.ambientTheme === 'desert' ? 0.11 : 0.042) : 0;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicBus);
    src.start();

    this.windSource = src;
    this.windFilter = filter;
    this.windGain = gain;
    this.windLfo = lfo;
  }

  private startAmbientDrone(): void {
    if (!this.ctx || !this.musicBus) return;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;
    filter.Q.value = 1.2;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.11;

    // Gentle breathing shimmer LFO on drone cutoff
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.value = 0.07;
    lfoGain.gain.value = 65;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    // Open fifth harmonic drone (D2 + A2 + D3 detuned warm pad)
    const freqs = [
      { f: 73.42, type: 'sine' as OscillatorType, g: 0.55 },
      { f: 110.0, type: 'triangle' as OscillatorType, g: 0.24 },
      { f: 146.83, type: 'sine' as OscillatorType, g: 0.22 },
      { f: 147.2, type: 'sine' as OscillatorType, g: 0.12 },
    ];

    const oscs: OscillatorNode[] = [];
    for (const voice of freqs) {
      const osc = this.ctx.createOscillator();
      const vg = this.ctx.createGain();
      osc.type = voice.type;
      osc.frequency.value = voice.f;
      vg.gain.value = voice.g;
      osc.connect(vg);
      vg.connect(filter);
      osc.start();
      oscs.push(osc);
    }

    filter.connect(gain);
    gain.connect(this.musicBus);
    if (this.reverbInput) {
      gain.connect(this.reverbInput);
    }

    this.droneFilter = filter;
    this.droneGain = gain;
    this.droneOscs = oscs;
    this.droneLfo = lfo;
  }

  private applyThemeVoicing(theme: AmbientTheme): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.droneFilter) {
      this.droneFilter.frequency.setTargetAtTime(theme === 'temple' ? 320 : 410, now, 0.8);
      this.droneFilter.Q.setTargetAtTime(theme === 'temple' ? 1.0 : 2.1, now, 0.8);
    }
    if (this.droneGain) {
      this.droneGain.gain.setTargetAtTime(theme === 'temple' ? 0.11 : 0.085, now, 0.8);
    }
    // Shift top pad voice slightly for Temple (open fifth) vs Desert (low Hijaz warmth)
    if (this.droneOscs[1]) {
      this.droneOscs[1].frequency.setTargetAtTime(theme === 'temple' ? 110.0 : 108.9, now, 0.9);
    }
    if (this.windFilter && this.windGain) {
      this.windFilter.frequency.setTargetAtTime(theme === 'desert' ? 440 : 240, now, 0.7);
      this.windFilter.Q.setTargetAtTime(theme === 'desert' ? 1.25 : 0.65, now, 0.7);
      this.windGain.gain.setTargetAtTime(
        this.musicEnabled ? (theme === 'desert' ? 0.11 : 0.042) : 0,
        now,
        0.5
      );
    }
  }

  private scheduleNextMusicNote(delayMs: number): void {
    if (typeof window === 'undefined') return;
    if (this.musicTimerId !== null) {
      window.clearTimeout(this.musicTimerId);
    }
    this.musicTimerId = window.setTimeout(() => {
      this.musicTimerId = null;
      if (!this.ctx) return;
      if (this.musicEnabled && !this.muted && this.ctx.state === 'running') {
        this.playMusicPhrase();
      }
      const nextDelay =
        this.ambientTheme === 'temple'
          ? 2700 + Math.random() * 2100
          : 3200 + Math.random() * 2600;
      this.scheduleNextMusicNote(nextDelay);
    }, delayMs);
  }

  private playMusicPhrase(): void {
    if (!this.ctx || !this.musicBus || !this.musicEnabled || this.muted) return;
    const now = this.ctx.currentTime;

    if (this.ambientTheme === 'temple') {
      // D Major Pentatonic / Dorian sacred lyre (kinnor) arpeggio + occasional singing bowl
      const scale = [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25];
      const count = 2 + (this.phraseIndex % 3);
      for (let i = 0; i < count; i++) {
        const idx = (this.phraseIndex * 2 + i + Math.floor(Math.random() * 2)) % scale.length;
        const freq = scale[idx];
        this.playMusicTone(freq, 2.1 + Math.random() * 0.9, 'triangle', 0.068, i * 0.36);
        this.playMusicTone(freq * 2, 1.3, 'sine', 0.022, i * 0.36 + 0.02);
      }
      if (this.phraseIndex % 3 === 0) {
        // Distant resonant sanctuary bronze singing bowl
        const bowlFreq = this.phraseIndex % 6 === 0 ? 293.66 : 440.0;
        this.playMusicTone(bowlFreq, 4.4, 'sine', 0.055, 0.15);
        this.playMusicTone(bowlFreq * 2.003, 2.8, 'sine', 0.018, 0.15);
      }
    } else {
      // D Hijaz (Phrygian Dominant) desert reed/ney flute phrase & occasional oud pluck
      const hijaz = [293.66, 311.13, 369.99, 392.0, 440.0, 466.16, 523.25, 587.33];
      const startIdx = this.phraseIndex % 5;
      const phraseLen = 2 + (this.phraseIndex % 2);
      for (let i = 0; i < phraseLen; i++) {
        const idx = Math.min(hijaz.length - 1, Math.max(0, startIdx + (i % 2 === 0 ? i : -1)));
        const freq = hijaz[idx];
        const t = now + i * 0.72;
        this.playDesertFluteNote(freq, 1.35 + Math.random() * 0.55, 0.06, t);
      }
      if (this.phraseIndex % 2 === 1) {
        // Warm low oud pluck on D or A
        const oudFreq = this.phraseIndex % 4 === 1 ? 146.83 : 220.0;
        this.playMusicTone(oudFreq, 1.9, 'triangle', 0.085, 0.05);
      }
    }

    this.phraseIndex += 1;
  }

  private playMusicTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0
  ): void {
    if (!this.ctx || !this.musicBus) return;
    const start = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(freq * 3.4, start);
    filter.frequency.exponentialRampToValueAtTime(Math.max(180, freq * 1.2), start + duration);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.045);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicBus);
    if (this.reverbInput) {
      gain.connect(this.reverbInput);
    }

    osc.start(start);
    osc.stop(start + duration + 0.08);
  }

  private playDesertFluteNote(
    freq: number,
    duration: number,
    volume: number,
    startTime: number
  ): void {
    if (!this.ctx || !this.musicBus) return;
    const osc = this.ctx.createOscillator();
    const vib = this.ctx.createOscillator();
    const vibGain = this.ctx.createGain();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 0.985, startTime);
    osc.frequency.exponentialRampToValueAtTime(freq, startTime + 0.14);

    vib.type = 'sine';
    vib.frequency.value = 4.6;
    vibGain.gain.value = 2.8;
    vib.connect(vibGain);
    vibGain.connect(osc.frequency);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.22);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.musicBus);
    if (this.reverbInput) {
      gain.connect(this.reverbInput);
    }

    osc.start(startTime);
    vib.start(startTime);
    osc.stop(startTime + duration + 0.06);
    vib.stop(startTime + duration + 0.06);

    // Subtle airy breath component
    if (this.noiseBuffer) {
      const breath = this.ctx.createBufferSource();
      breath.buffer = this.noiseBuffer;
      const bf = this.ctx.createBiquadFilter();
      bf.type = 'bandpass';
      bf.frequency.setValueAtTime(freq * 2, startTime);
      bf.Q.value = 3.2;
      const bg = this.ctx.createGain();
      bg.gain.setValueAtTime(0.0001, startTime);
      bg.gain.linearRampToValueAtTime(volume * 0.28, startTime + 0.2);
      bg.gain.exponentialRampToValueAtTime(0.0001, startTime + duration * 0.9);
      breath.connect(bf);
      bf.connect(bg);
      bg.connect(this.musicBus);
      breath.start(startTime, Math.random() * 0.6, duration);
    }
  }

  public setBiomeAmbience(biome: BiomeType, active: boolean): void {
    if (!this.ctx || !this.windFilter || !this.windGain) return;
    const now = this.ctx.currentTime;
    const isDesert = biome === 'sinai_canyon' || biome === 'exodus_sinai';
    const targetGain =
      !this.musicEnabled
        ? 0
        : active
          ? biome === 'parting_sea'
            ? 0.12
            : isDesert
              ? 0.095
              : 0.042
          : 0.02;
    const freq =
      biome === 'parting_sea'
        ? 520
        : biome === 'sanctuary_courtyard'
          ? 240
          : isDesert
            ? 430
            : 300;
    this.windFilter.frequency.setTargetAtTime(freq, now, 0.45);
    this.windGain.gain.setTargetAtTime(targetGain, now, 0.45);
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    slideTo?: number,
    delay = 0
  ): void {
    if (!this.ctx || !this.sfxBus || this.muted || !this.sfxEnabled) return;
    const start = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), start + duration);
    }

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(gain);
    gain.connect(this.sfxBus);
    osc.start(start);
    osc.stop(start + duration + 0.03);
  }

  private playNoiseBurst(duration: number, freq: number, q: number, volume: number): void {
    if (!this.ctx || !this.sfxBus || !this.noiseBuffer || this.muted || !this.sfxEnabled) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq, now);
    filter.Q.value = q;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxBus);
    src.start(now, Math.random() * 0.8, duration);
  }

  // ---- Interactive Quiz Answer Sound Effects ----

  /** Uplifting ancient lyre chord + golden coin sparkle scaled gently by streak */
  public quizCorrect(streak = 1): void {
    if (!this.unlocked) return;
    const boost = Math.min(4, Math.max(0, streak - 1));
    const transpose = Math.pow(2, boost / 12);
    const chord = [392.0, 493.88, 587.33, 783.99];
    chord.forEach((f, i) => {
      this.playTone(f * transpose, 0.52, 'triangle', 0.13, undefined, i * 0.055);
      this.playTone(f * 2 * transpose, 0.28, 'sine', 0.04, undefined, i * 0.055 + 0.015);
    });
    // Coin reward sparkle tail
    this.playTone(1174.66 * transpose, 0.26, 'sine', 0.06, undefined, 0.26);
    this.playTone(1567.98 * transpose, 0.34, 'sine', 0.055, undefined, 0.33);
  }

  /** Warm somber descending oud/horn sigh for an incorrect answer */
  public quizIncorrect(livesLeft = 1): void {
    if (!this.unlocked) return;
    this.playNoiseBurst(0.14, 240, 1.0, 0.1);
    this.playTone(261.63, 0.28, 'triangle', 0.14, 233.08, 0);
    this.playTone(196.0, 0.42, 'sawtooth', 0.075, 164.81, 0.12);
    this.playTone(146.83, 0.48, 'triangle', 0.11, 130.81, 0.14);
    if (livesLeft <= 0) {
      // Deeper solemn closing note when all 3 lives are spent
      this.playTone(110.0, 0.72, 'triangle', 0.13, 98.0, 0.34);
    }
  }

  public outOfLives(): void {
    if (!this.unlocked) return;
    const notes = [293.66, 261.63, 220.0, 146.83];
    notes.forEach((f, i) => {
      this.playTone(f, 0.55, 'triangle', 0.11, f * 0.96, i * 0.14);
    });
  }

  public hintReveal(): void {
    if (!this.unlocked) return;
    this.playNoiseBurst(0.14, 1750, 2.2, 0.06);
    this.playTone(523.25, 0.3, 'sine', 0.09, undefined, 0);
    this.playTone(659.25, 0.36, 'triangle', 0.08, undefined, 0.08);
    this.playTone(987.77, 0.42, 'sine', 0.06, undefined, 0.16);
  }

  // ---- Core UI & 2.5D Adventure SFX ----

  public uiClick(): void {
    if (!this.unlocked) return;
    this.playTone(460, 0.06, 'triangle', 0.08, 320);
  }

  public uiConfirm(): void {
    if (!this.unlocked) return;
    this.playTone(392, 0.14, 'triangle', 0.1, 440, 0);
    this.playTone(587.3, 0.22, 'sine', 0.1, undefined, 0.055);
  }

  public footstep(biome: BiomeType): void {
    if (!this.unlocked) return;
    const baseFreq =
      biome === 'elah_valley' ? 780 : biome === 'parting_sea' ? 980 : 610;
    this.playNoiseBurst(0.055, baseFreq + Math.random() * 180, 1.4, 0.045);
  }

  public jump(): void {
    if (!this.unlocked) return;
    this.playTone(190, 0.16, 'triangle', 0.12, 410);
    this.playNoiseBurst(0.09, 640, 1.2, 0.05);
  }

  public land(intensity = 1): void {
    if (!this.unlocked) return;
    const v = Math.min(1.4, Math.max(0.4, intensity));
    this.playTone(110, 0.11, 'sine', 0.13 * v, 48);
    this.playNoiseBurst(0.07, 290, 0.9, 0.06 * v);
  }

  public action(kind: 'sling' | 'staff' | 'dash'): void {
    if (!this.unlocked) return;
    if (kind === 'sling') {
      this.playNoiseBurst(0.11, 1400, 2.2, 0.14);
      this.playTone(520, 0.12, 'triangle', 0.08, 220);
    } else if (kind === 'staff') {
      this.playTone(220, 0.34, 'sine', 0.12, 330);
      this.playTone(440, 0.42, 'triangle', 0.07, 660, 0.04);
      this.playNoiseBurst(0.24, 900, 1.0, 0.11);
    } else {
      this.playNoiseBurst(0.14, 1100, 1.4, 0.11);
      this.playTone(300, 0.12, 'sine', 0.08, 520);
    }
  }

  public pickup(combo = 1): void {
    if (!this.unlocked) return;
    const notes = [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25, 739.99];
    const idx = Math.min(notes.length - 1, Math.max(0, combo - 1));
    const freq = notes[idx];
    this.playTone(freq, 0.28, 'triangle', 0.14, undefined, 0);
    this.playTone(freq * 2, 0.18, 'sine', 0.05, undefined, 0.02);
  }

  public beaconLit(): void {
    if (!this.unlocked) return;
    const chord = [293.66, 440.0, 587.33, 739.99];
    chord.forEach((f, i) => {
      this.playTone(f, 0.55, 'triangle', 0.11, undefined, i * 0.06);
    });
    this.playNoiseBurst(0.22, 1200, 0.9, 0.08);
  }

  public hitEnemy(): void {
    if (!this.unlocked) return;
    this.playTone(170, 0.16, 'sawtooth', 0.11, 68);
    this.playNoiseBurst(0.12, 420, 1.2, 0.12);
  }

  public playerHurt(): void {
    if (!this.unlocked) return;
    this.playTone(185, 0.22, 'sawtooth', 0.14, 72);
    this.playTone(130, 0.25, 'triangle', 0.12, 60, 0.04);
    this.playNoiseBurst(0.15, 260, 0.9, 0.12);
  }

  public hornTelegraph(): void {
    if (!this.unlocked) return;
    this.playTone(196, 0.42, 'sawtooth', 0.045, 210);
    this.playTone(293.66, 0.45, 'triangle', 0.05, 305, 0.05);
  }

  public heavySlam(): void {
    if (!this.unlocked) return;
    this.playTone(95, 0.34, 'sine', 0.26, 32);
    this.playNoiseBurst(0.28, 210, 0.7, 0.18);
  }

  public scrollOpen(): void {
    if (!this.unlocked) return;
    this.playNoiseBurst(0.12, 1800, 2.0, 0.06);
    this.playTone(392, 0.25, 'sine', 0.09, 440);
    this.playTone(587.33, 0.35, 'triangle', 0.08, undefined, 0.08);
  }

  public victory(): void {
    if (!this.unlocked) return;
    const notes = [293.66, 369.99, 440.0, 587.33, 739.99];
    notes.forEach((n, i) => {
      this.playTone(n, 0.65, 'triangle', 0.12, undefined, i * 0.11);
      if (i >= 2) {
        this.playTone(n / 2, 0.75, 'sine', 0.07, undefined, i * 0.11);
      }
    });
  }

  public levelUp(): void {
    if (!this.unlocked) return;
    const arp = [392.0, 493.88, 587.33, 783.99, 987.77];
    arp.forEach((n, i) => {
      this.playTone(n, 0.55, 'triangle', 0.13, undefined, i * 0.075);
      this.playTone(n * 1.5, 0.35, 'sine', 0.05, undefined, i * 0.075 + 0.03);
    });
  }

  public achievementUnlock(): void {
    if (!this.unlocked) return;
    // Warm gilded fifth fanfare + bell sparkle for badge unlocks
    const notes = [440.0, 554.37, 659.25, 880.0];
    notes.forEach((n, i) => {
      this.playTone(n, 0.62, 'triangle', 0.12, undefined, i * 0.09);
      this.playTone(n * 2, 0.3, 'sine', 0.045, undefined, i * 0.09 + 0.02);
    });
    this.playTone(1318.51, 0.5, 'sine', 0.06, undefined, 0.36);
  }

  public defeat(): void {
    if (!this.unlocked) return;
    const notes = [293.66, 261.63, 220.0, 174.61];
    notes.forEach((n, i) => {
      this.playTone(n, 0.55, 'triangle', 0.11, undefined, i * 0.14);
    });
  }

  public dispose(): void {
    if (this.musicTimerId !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.musicTimerId);
      this.musicTimerId = null;
    }
    try {
      this.windSource?.stop();
      this.windLfo?.stop();
      this.droneLfo?.stop();
      this.droneOscs.forEach((o) => o.stop());
      this.ctx?.close();
    } catch {
      // ignore close errors
    }
    this.droneOscs = [];
    this.ctx = null;
  }
}
