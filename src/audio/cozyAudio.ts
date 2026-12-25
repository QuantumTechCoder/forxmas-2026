export type SoundChannelId = 'fireplace' | 'wind' | 'musicBox' | 'keycaps';
export type WeatherMode = 'flurries' | 'blizzard' | 'clear';

interface ChannelNodes {
  gain: GainNode;
  cleanup?: () => void;
}

const CHIME_NOTES = [
  523.25, // C5
  587.33, // D5
  659.25, // E5
  783.99, // G5
  880.0,  // A5
  1046.5, // C6
  1174.66 // D6
];

// Cozy winter music box melody (Hz, duration in beats)
const MUSIC_BOX_MELODY: Array<[number | null, number]> = [
  [659.25, 1], [587.33, 0.5], [523.25, 1.5], // E5, D5, C5
  [392.0, 1], [440.0, 0.5], [523.25, 1.5],   // G4, A4, C5
  [587.33, 1], [659.25, 0.5], [783.99, 1.5], // D5, E5, G5
  [659.25, 1], [587.33, 2],                  // E5, D5
  [659.25, 1], [783.99, 0.5], [880.0, 1.5],  // E5, G5, A5
  [783.99, 1], [659.25, 0.5], [523.25, 1.5], // G5, E5, C5
  [587.33, 1], [523.25, 0.5], [440.0, 1.5],  // D5, C5, A4
  [392.0, 1], [523.25, 2],                   // G4, C5
];

const MUSIC_BOX_BASS: Array<[number | null, number]> = [
  [261.63, 3], // C4
  [196.0, 3],  // G3
  [220.0, 3],  // A3
  [196.0, 3],  // G3
  [174.61, 3], // F3
  [261.63, 3], // C4
  [174.61, 3], // F3
  [261.63, 3], // C4
];

class CozyAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private channels: Partial<Record<SoundChannelId, ChannelNodes>> = {};
  private volumes: Record<SoundChannelId, number> = {
    fireplace: 0.2,
    wind: 0.75,
    musicBox: 0.55,
    keycaps: 0.25,
  };
  private muted: Record<SoundChannelId, boolean> = {
    fireplace: false,
    wind: false,
    musicBox: false,
    keycaps: false,
  };
  private weatherMode: WeatherMode = 'flurries';
  private fireOn = true;
  private masterMuted = false;
  private windFilter: BiquadFilterNode | null = null;
  private windIntensityGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  public async ensureContext(): Promise<AudioContext> {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.masterMuted ? 0 : 0.85;
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuffer = this.createBrownPinkNoiseBuffer(this.ctx, 4);
      this.initAllChannels();
    }
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
    return this.ctx;
  }

  public isStarted(): boolean {
    return this.ctx !== null && this.ctx.state === 'running';
  }

  private createBrownPinkNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const length = ctx.sampleRate * seconds;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.03 * white) / 1.03;
      data[i] = lastOut * 3.2;
    }
    return buffer;
  }

  private initAllChannels() {
    if (!this.ctx || !this.masterGain) return;
    this.setupFireplace();
    this.setupWind();
    this.setupMusicBox();
    this.setupKeycaps();
    this.syncChannelGains();
  }

  private syncChannelGains() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    (Object.keys(this.volumes) as SoundChannelId[]).forEach((id) => {
      const ch = this.channels[id];
      if (!ch) return;
      let target = this.muted[id] ? 0 : this.volumes[id];
      if (id === 'fireplace' && !this.fireOn) {
        target = 0;
      }
      ch.gain.gain.setTargetAtTime(target, now, 0.08);
    });
  }

  public setVolume(id: SoundChannelId, volume: number) {
    this.volumes[id] = Math.max(0, Math.min(1, volume));
    this.syncChannelGains();
  }

  public setMuted(id: SoundChannelId, isMuted: boolean) {
    this.muted[id] = isMuted;
    this.syncChannelGains();
  }

  public setMasterMuted(isMuted: boolean) {
    this.masterMuted = isMuted;
    if (!this.ctx || !this.masterGain) return;
    this.masterGain.gain.setTargetAtTime(isMuted ? 0 : 0.85, this.ctx.currentTime, 0.04);
  }

  public setFireOn(on: boolean) {
    this.fireOn = on;
    this.syncChannelGains();
  }

  public setWeatherMode(mode: WeatherMode) {
    this.weatherMode = mode;
    if (!this.ctx || !this.windFilter || !this.windIntensityGain) return;
    const now = this.ctx.currentTime;
    if (mode === 'blizzard') {
      this.windFilter.frequency.setTargetAtTime(620, now, 0.6);
      this.windFilter.Q.setTargetAtTime(3.2, now, 0.6);
      this.windIntensityGain.gain.setTargetAtTime(1.35, now, 0.6);
    } else if (mode === 'flurries') {
      this.windFilter.frequency.setTargetAtTime(360, now, 0.6);
      this.windFilter.Q.setTargetAtTime(2.0, now, 0.6);
      this.windIntensityGain.gain.setTargetAtTime(0.85, now, 0.6);
    } else {
      this.windFilter.frequency.setTargetAtTime(220, now, 0.6);
      this.windFilter.Q.setTargetAtTime(1.1, now, 0.6);
      this.windIntensityGain.gain.setTargetAtTime(0.35, now, 0.6);
    }
  }

  private setupFireplace() {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const ctx = this.ctx;
    const chGain = ctx.createGain();
    chGain.connect(this.masterGain);

    // Warm analog room-tone filter for the entire fireplace
    const warmthFilter = ctx.createBiquadFilter();
    warmthFilter.type = 'lowpass';
    warmthFilter.frequency.value = 4800;
    warmthFilter.Q.value = 0.5;
    warmthFilter.connect(chGain);

    // Layer 1: Deep hearth rumble (wood burning low-end)
    const rumbleSource = ctx.createBufferSource();
    rumbleSource.buffer = this.noiseBuffer;
    rumbleSource.loop = true;
    const rumbleFilter = ctx.createBiquadFilter();
    rumbleFilter.type = 'lowpass';
    rumbleFilter.frequency.value = 210;
    const rumbleGain = ctx.createGain();
    rumbleGain.gain.value = 0.65;

    const rumbleLfo = ctx.createOscillator();
    rumbleLfo.type = 'sine';
    rumbleLfo.frequency.value = 0.35;
    const rumbleLfoGain = ctx.createGain();
    rumbleLfoGain.gain.value = 0.14;
    rumbleLfo.connect(rumbleLfoGain).connect(rumbleGain.gain);

    rumbleSource.connect(rumbleFilter).connect(rumbleGain).connect(warmthFilter);
    rumbleSource.start();
    rumbleLfo.start();

    // Layer 2: Soft dancing flame rush / sizzle
    const flameSource = ctx.createBufferSource();
    flameSource.buffer = this.noiseBuffer;
    flameSource.loop = true;
    const flameFilter = ctx.createBiquadFilter();
    flameFilter.type = 'bandpass';
    flameFilter.frequency.value = 900;
    flameFilter.Q.value = 0.75;
    const flameGain = ctx.createGain();
    flameGain.gain.value = 0.16;

    const flameLfo = ctx.createOscillator();
    flameLfo.type = 'sine';
    flameLfo.frequency.value = 1.6;
    const flameLfoGain = ctx.createGain();
    flameLfoGain.gain.value = 0.05;
    flameLfo.connect(flameLfoGain).connect(flameGain.gain);

    flameSource.connect(flameFilter).connect(flameGain).connect(warmthFilter);
    flameSource.start();
    flameLfo.start();

    // Layer 3: Multi-textured organic wood crackles & pops
    let active = true;
    let crackleTimer: number | null = null;
    let thumpTimer: number | null = null;

    const triggerCrackleBurst = (kind: 'spark' | 'snap') => {
      if (!this.fireOn || this.muted.fireplace || ctx.state !== 'running') return;
      const now = ctx.currentTime;
      const dur = kind === 'spark' ? 0.004 + Math.random() * 0.007 : 0.012 + Math.random() * 0.016;
      const len = Math.max(32, Math.floor(ctx.sampleRate * dur));
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);

      for (let i = 0; i < len; i++) {
        const env = Math.exp(-i / (len * (kind === 'spark' ? 0.22 : 0.3)));
        data[i] = (Math.random() * 2 - 1) * env;
      }

      const src = ctx.createBufferSource();
      src.buffer = buf;

      // Crisp woody crackle filter
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value =
        kind === 'spark' ? 2800 + Math.random() * 2400 : 1200 + Math.random() * 1400;
      bp.Q.value = kind === 'spark' ? 1.8 : 1.1;

      const g = ctx.createGain();
      const peak = kind === 'spark' ? 0.14 + Math.random() * 0.18 : 0.22 + Math.random() * 0.26;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(peak, now + 0.0012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      src.connect(bp).connect(g).connect(warmthFilter);
      src.start(now);

      // Add a subtle woody body resonance for larger snaps
      if (kind === 'snap') {
        const bodyOsc = ctx.createOscillator();
        bodyOsc.type = 'triangle';
        bodyOsc.frequency.setValueAtTime(420 + Math.random() * 340, now);
        bodyOsc.frequency.exponentialRampToValueAtTime(140, now + 0.018);

        const bodyGain = ctx.createGain();
        bodyGain.gain.setValueAtTime(0.0001, now);
        bodyGain.gain.linearRampToValueAtTime(0.08 + Math.random() * 0.06, now + 0.002);
        bodyGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);

        bodyOsc.connect(bodyGain).connect(warmthFilter);
        bodyOsc.start(now);
        bodyOsc.stop(now + 0.028);
      }
    };

    const scheduleCrackle = () => {
      if (!active) return;
      const isCluster = Math.random() < 0.28;
      if (isCluster) {
        const count = 2 + Math.floor(Math.random() * 3);
        for (let i = 0; i < count; i++) {
          window.setTimeout(() => {
            if (active) triggerCrackleBurst(Math.random() < 0.65 ? 'spark' : 'snap');
          }, i * (18 + Math.random() * 35));
        }
      } else {
        triggerCrackleBurst(Math.random() < 0.58 ? 'spark' : 'snap');
      }
      const nextMs = 70 + Math.random() * 340;
      crackleTimer = window.setTimeout(scheduleCrackle, nextMs);
    };

    // Occasional warm log settle / deep ember pop
    const scheduleLogThump = () => {
      if (!active) return;
      if (this.fireOn && !this.muted.fireplace && ctx.state === 'running') {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(160 + Math.random() * 90, now);
        osc.frequency.exponentialRampToValueAtTime(55, now + 0.08);

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.14, now + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);

        osc.connect(g).connect(warmthFilter);
        osc.start(now);
        osc.stop(now + 0.1);
      }
      thumpTimer = window.setTimeout(scheduleLogThump, 2200 + Math.random() * 3800);
    };

    scheduleCrackle();
    scheduleLogThump();

    this.channels.fireplace = {
      gain: chGain,
      cleanup: () => {
        active = false;
        if (crackleTimer) clearTimeout(crackleTimer);
        if (thumpTimer) clearTimeout(thumpTimer);
        rumbleSource.stop();
        rumbleLfo.stop();
        flameSource.stop();
        flameLfo.stop();
      },
    };
  }

  private setupWind() {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const ctx = this.ctx;
    const chGain = ctx.createGain();
    chGain.connect(this.masterGain);

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 360;
    filter.Q.value = 2.0;

    const intensityGain = ctx.createGain();
    intensityGain.gain.value = 0.85;

    // Slow gust LFO modulating filter frequency
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.14;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 160;
    lfo.connect(lfoGain).connect(filter.frequency);

    // Secondary slower LFO modulating wind swell
    const swellLfo = ctx.createOscillator();
    swellLfo.type = 'sine';
    swellLfo.frequency.value = 0.07;
    const swellGain = ctx.createGain();
    swellGain.gain.value = 0.25;
    swellLfo.connect(swellGain).connect(intensityGain.gain);

    src.connect(filter).connect(intensityGain).connect(chGain);
    src.start();
    lfo.start();
    swellLfo.start();

    this.windFilter = filter;
    this.windIntensityGain = intensityGain;
    this.setWeatherMode(this.weatherMode);

    this.channels.wind = {
      gain: chGain,
      cleanup: () => {
        src.stop();
        lfo.stop();
        swellLfo.stop();
      },
    };
  }

  private setupMusicBox() {
    if (!this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const chGain = ctx.createGain();

    // Warm lo-fi filter + subtle echo
    const lofiFilter = ctx.createBiquadFilter();
    lofiFilter.type = 'lowpass';
    lofiFilter.frequency.value = 2600;

    const delay = ctx.createDelay(1.0);
    delay.delayTime.value = 0.32;
    const delayFeedback = ctx.createGain();
    delayFeedback.gain.value = 0.25;
    const delayWet = ctx.createGain();
    delayWet.gain.value = 0.28;

    lofiFilter.connect(chGain);
    lofiFilter.connect(delay);
    delay.connect(delayFeedback).connect(delay);
    delay.connect(delayWet).connect(chGain);
    chGain.connect(this.masterGain);

    let stepIdx = 0;
    let bassIdx = 0;
    let bassBeatsLeft = 0;
    let active = true;
    let timer: number | null = null;
    const beatMs = 430;

    const playNote = (freq: number, vol: number, decay: number) => {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      // Tiny lo-fi detune wobble
      osc.frequency.setValueAtTime(freq * (1 + (Math.random() - 0.5) * 0.004), now);

      const overtone = ctx.createOscillator();
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 2, now);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(vol, now + 0.012);
      env.gain.exponentialRampToValueAtTime(0.0001, now + decay);

      const overtoneGain = ctx.createGain();
      overtoneGain.gain.value = 0.14;

      osc.connect(env);
      overtone.connect(overtoneGain).connect(env);
      env.connect(lofiFilter);

      osc.start(now);
      overtone.start(now);
      osc.stop(now + decay + 0.05);
      overtone.stop(now + decay + 0.05);
    };

    const tick = () => {
      if (!active) return;
      const [freq, beats] = MUSIC_BOX_MELODY[stepIdx];
      if (!this.muted.musicBox && ctx.state === 'running') {
        if (freq) playNote(freq, 0.22, 1.4);
        if (bassBeatsLeft <= 0) {
          const [bFreq, bDur] = MUSIC_BOX_BASS[bassIdx];
          if (bFreq) playNote(bFreq, 0.11, 2.0);
          bassBeatsLeft = bDur;
          bassIdx = (bassIdx + 1) % MUSIC_BOX_BASS.length;
        }
      }
      bassBeatsLeft -= beats;
      stepIdx = (stepIdx + 1) % MUSIC_BOX_MELODY.length;
      timer = window.setTimeout(tick, beats * beatMs);
    };
    tick();

    this.channels.musicBox = {
      gain: chGain,
      cleanup: () => {
        active = false;
        if (timer) clearTimeout(timer);
      },
    };
  }

  private setupKeycaps() {
    if (!this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const chGain = ctx.createGain();
    chGain.connect(this.masterGain);

    let active = true;
    let timer: number | null = null;
    let burstRemaining = 0;

    const triggerKeycap = () => {
      const now = ctx.currentTime;
      // Soft tactile thock
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      const baseFreq = 260 + Math.random() * 140;
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.025);

      const oscEnv = ctx.createGain();
      oscEnv.gain.setValueAtTime(0.18 + Math.random() * 0.08, now);
      oscEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.032);

      // Tiny crisp top click
      const clickLen = Math.floor(ctx.sampleRate * 0.008);
      const clickBuf = ctx.createBuffer(1, clickLen, ctx.sampleRate);
      const data = clickBuf.getChannelData(0);
      for (let i = 0; i < clickLen; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (clickLen * 0.35));
      }
      const clickSrc = ctx.createBufferSource();
      clickSrc.buffer = clickBuf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.value = 2100 + Math.random() * 900;
      hp.Q.value = 1.8;
      const clickGain = ctx.createGain();
      clickGain.gain.value = 0.25;

      osc.connect(oscEnv).connect(chGain);
      clickSrc.connect(hp).connect(clickGain).connect(chGain);

      osc.start(now);
      osc.stop(now + 0.04);
      clickSrc.start(now);
    };

    const scheduleKey = () => {
      if (!active) return;
      if (!this.muted.keycaps && ctx.state === 'running') {
        triggerKeycap();
      }
      if (burstRemaining <= 0) {
        burstRemaining = 4 + Math.floor(Math.random() * 12);
        timer = window.setTimeout(scheduleKey, 550 + Math.random() * 1400);
      } else {
        burstRemaining -= 1;
        timer = window.setTimeout(scheduleKey, 75 + Math.random() * 110);
      }
    };
    scheduleKey();

    this.channels.keycaps = {
      gain: chGain,
      cleanup: () => {
        active = false;
        if (timer) clearTimeout(timer);
      },
    };
  }

  public async playCeramicClink() {
    const ctx = await this.ensureContext();
    const now = ctx.currentTime;
    const out = this.masterGain ?? ctx.destination;

    const partials = [
      { freq: 1920, gain: 0.16, decay: 0.14 },
      { freq: 3140, gain: 0.1, decay: 0.09 },
      { freq: 4480, gain: 0.04, decay: 0.06 },
    ];

    partials.forEach((p) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(p.freq + (Math.random() - 0.5) * 35, now);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(p.gain, now + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, now + p.decay);

      osc.connect(g).connect(out);
      osc.start(now);
      osc.stop(now + p.decay + 0.02);
    });
  }

  public async playOrnamentChime(index: number) {
    const ctx = await this.ensureContext();
    const now = ctx.currentTime;
    const out = this.masterGain ?? ctx.destination;
    const freq = CHIME_NOTES[index % CHIME_NOTES.length];

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    const shimmer = ctx.createOscillator();
    shimmer.type = 'triangle';
    shimmer.frequency.setValueAtTime(freq * 2, now);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.2, now + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);

    const shimmerGain = ctx.createGain();
    shimmerGain.gain.value = 0.12;

    osc.connect(env);
    shimmer.connect(shimmerGain).connect(env);
    env.connect(out);

    osc.start(now);
    shimmer.start(now);
    osc.stop(now + 1.15);
    shimmer.stop(now + 1.15);
  }

  public async playCarolNote(freq: number) {
    const ctx = await this.ensureContext();
    const now = ctx.currentTime;
    const out = this.masterGain ?? ctx.destination;

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    const bell = ctx.createOscillator();
    bell.type = 'sine';
    bell.frequency.setValueAtTime(freq * 2, now);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.24, now + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.95);

    const bellGain = ctx.createGain();
    bellGain.gain.value = 0.18;

    osc.connect(env);
    bell.connect(bellGain).connect(env);
    env.connect(out);

    osc.start(now);
    bell.start(now);
    osc.stop(now + 1.0);
    bell.stop(now + 1.0);
  }

  public async playSleighBells() {
    const ctx = await this.ensureContext();
    const now = ctx.currentTime;
    const out = this.masterGain ?? ctx.destination;

    const bellFreqs = [2480, 3120, 3890, 4620];
    for (let burst = 0; burst < 3; burst++) {
      const start = now + burst * 0.11;
      bellFreqs.forEach((f, i) => {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f + (Math.random() - 0.5) * 90, start);

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, start);
        g.gain.linearRampToValueAtTime(0.055 / (i * 0.35 + 1), start + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0001, start + 0.24);

        osc.connect(g).connect(out);
        osc.start(start);
        osc.stop(start + 0.26);
      });
    }
  }

  public async playKittenMeow() {
    const ctx = await this.ensureContext();
    const now = ctx.currentTime;
    const out = this.masterGain ?? ctx.destination;

    // Dual-oscillator glottal source (warm sawtooth + triangle) with pitch contour ("m-ee-a-ow")
    const osc1 = ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(640, now);
    osc1.frequency.exponentialRampToValueAtTime(910, now + 0.13);
    osc1.frequency.exponentialRampToValueAtTime(760, now + 0.27);
    osc1.frequency.exponentialRampToValueAtTime(530, now + 0.44);

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(644, now);
    osc2.frequency.exponentialRampToValueAtTime(916, now + 0.13);
    osc2.frequency.exponentialRampToValueAtTime(534, now + 0.44);

    // Subtle natural vocal vibrato
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 6.2;
    lfoGain.gain.value = 11;
    lfo.connect(lfoGain);
    lfoGain.connect(osc1.frequency);
    lfoGain.connect(osc2.frequency);

    // Vowel formant F1 ("ee" -> "aa" -> "oo")
    const f1 = ctx.createBiquadFilter();
    f1.type = 'bandpass';
    f1.Q.value = 4.2;
    f1.frequency.setValueAtTime(840, now);
    f1.frequency.exponentialRampToValueAtTime(1320, now + 0.16);
    f1.frequency.exponentialRampToValueAtTime(710, now + 0.44);

    // Vowel formant F2
    const f2 = ctx.createBiquadFilter();
    f2.type = 'bandpass';
    f2.Q.value = 5.4;
    f2.frequency.setValueAtTime(2200, now);
    f2.frequency.exponentialRampToValueAtTime(2650, now + 0.14);
    f2.frequency.exponentialRampToValueAtTime(1580, now + 0.44);

    const f1Gain = ctx.createGain();
    f1Gain.gain.value = 0.72;
    const f2Gain = ctx.createGain();
    f2Gain.gain.value = 0.36;

    // Gentle breathy aspiration noise
    let noiseSrc: AudioBufferSourceNode | null = null;
    const noiseGain = ctx.createGain();
    if (this.noiseBuffer) {
      noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = this.noiseBuffer;
      const noiseFilter = ctx.createBiquadFilter();
      noiseFilter.type = 'bandpass';
      noiseFilter.frequency.value = 2400;
      noiseFilter.Q.value = 1.6;
      noiseGain.gain.setValueAtTime(0.001, now);
      noiseGain.gain.linearRampToValueAtTime(0.045, now + 0.06);
      noiseGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.42);
      noiseSrc.connect(noiseFilter).connect(noiseGain);
    }

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.24, now + 0.045);
    env.gain.setValueAtTime(0.22, now + 0.18);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.46);

    const srcMix = ctx.createGain();
    srcMix.gain.value = 0.65;
    osc1.connect(srcMix);
    osc2.connect(srcMix);

    srcMix.connect(f1).connect(f1Gain).connect(env);
    srcMix.connect(f2).connect(f2Gain).connect(env);
    if (noiseSrc) {
      noiseGain.connect(env);
      noiseSrc.start(now);
      noiseSrc.stop(now + 0.48);
    }
    env.connect(out);

    lfo.start(now);
    osc1.start(now);
    osc2.start(now);
    lfo.stop(now + 0.48);
    osc1.stop(now + 0.48);
    osc2.stop(now + 0.48);
  }

  public async playGiftUnwrapBurst() {
    const ctx = await this.ensureContext();
    const now = ctx.currentTime;
    const out = this.masterGain ?? ctx.destination;

    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((f, idx) => {
      const start = now + idx * 0.055;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, start);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(0.14, start + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.85);

      osc.connect(g).connect(out);
      osc.start(start);
      osc.stop(start + 0.9);
    });
  }

  public async playCozyChordProgression() {
    const ctx = await this.ensureContext();
    const now = ctx.currentTime;
    const out = this.masterGain ?? ctx.destination;

    // Warm jazz-holiday lo-fi progression: Cmaj9 -> Am9 -> Fmaj7 -> G6
    const chords = [
      [261.63, 329.63, 392.0, 493.88, 587.33],
      [220.0, 261.63, 329.63, 392.0, 493.88],
      [174.61, 220.0, 261.63, 329.63, 392.0],
      [196.0, 246.94, 293.66, 329.63, 440.0],
    ];

    chords.forEach((chord, cIdx) => {
      const start = now + cIdx * 0.88;
      chord.forEach((freq, nIdx) => {
        const osc = ctx.createOscillator();
        osc.type = nIdx === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, start);

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1600, start);

        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, start);
        g.gain.linearRampToValueAtTime(0.055, start + 0.08);
        g.gain.exponentialRampToValueAtTime(0.0001, start + 0.95);

        osc.connect(filter).connect(g).connect(out);
        osc.start(start + nIdx * 0.02);
        osc.stop(start + 1.0);
      });
    });
  }
}

export const cozyAudio = new CozyAudioEngine();
