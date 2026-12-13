/* =========================================================================
   RABENHORST – Prozeduraler Klang (WebAudio): generative Musik, Ambiente, Effekte
   ========================================================================= */
'use strict';
(function () {
  const RH = window.RH, U = RH.U;
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

  const CH = {
    i: [0, 3, 7], ii0: [2, 5, 8], III: [3, 7, 10], iv: [5, 8, 12], v: [7, 10, 14], V: [7, 11, 14],
    VI: [8, 12, 15], VII: [10, 14, 17], I: [0, 4, 7]
  };
  const MINOR = [0, 2, 3, 5, 7, 8, 10];

  // Düstere, spärliche Stimmungen; 'pulse' = Herzschlag, 'amb' = Geräuschkulisse
  const MOODS = {
    title: { theme: true, tempo: 52, amb: 'rain' },
    ending: { theme: true, tempo: 46, soft: true },
    hall: { inst: 'piano', root: 45, prog: ['i', 'ii0', 'VI', 'ii0'], tempo: 42, dens: 0.16, pad: 0.07, amb: 'rainin' },
    study: { inst: 'piano', root: 48, prog: ['i', 'iv', 'ii0', 'V'], tempo: 40, dens: 0.14, pad: 0.06, amb: 'rainin' },
    library: { inst: 'piano', root: 43, prog: ['i', 'VI', 'ii0', 'v'], tempo: 38, dens: 0.14, pad: 0.1, amb: 'rainin' },
    dining: { inst: 'bell', root: 40, prog: ['i', 'ii0', 'i', 'ii0'], tempo: 34, dens: 0.06, pad: 0.16, amb: 'drone', pulse: true },
    courtyard: { inst: 'bell', root: 45, prog: ['i', 'VI', 'ii0', 'i'], tempo: 32, dens: 0.06, amb: 'rain' },
    chapel: { inst: 'organ', root: 45, prog: ['i', 'ii0', 'VI', 'V'], tempo: 30, dens: 0.08, pad: 0.16, padInst: 'organ', amb: 'rainin' },
    crypt: { inst: 'bell', root: 36, prog: ['i', 'ii0', 'i', 'VI'], tempo: 26, dens: 0.04, pad: 0.18, amb: 'drone', pulse: true },
    tower: { inst: 'pluck', root: 45, prog: ['i', 'VI', 'ii0', 'i'], tempo: 52, dens: 0.22, amb: 'rain', tick: true },
    upstairs: { inst: 'piano', root: 47, prog: ['i', 'VI', 'ii0', 'VII'], tempo: 40, dens: 0.15, pad: 0.06, amb: 'rainin' },
    music: { inst: 'piano', root: 50, prog: ['i', 'iv', 'V', 'i'], tempo: 46, dens: 0.22, amb: 'rainin' },
    lab: { inst: 'glass', root: 47, prog: ['i', 'ii0', 'VI', 'VII'], tempo: 38, dens: 0.12, pad: 0.08, amb: 'rainin' },
    observatory: { inst: 'glass', root: 52, prog: ['i', 'VI', 'III', 'ii0'], tempo: 36, dens: 0.16, pad: 0.12, amb: 'rain' },
    sanctum: { inst: 'glass', root: 45, prog: ['i', 'ii0', 'i', 'ii0'], tempo: 26, dens: 0.05, pad: 0.2, amb: 'drone', pulse: true },
    office: { inst: 'piano', root: 41, prog: ['i', 'iv', 'VI', 'V'], tempo: 48, dens: 0.12, pad: 0.07, amb: 'rainin' },
    villa: { inst: 'piano', root: 46, prog: ['i', 'VI', 'iv', 'V'], tempo: 44, dens: 0.18, pad: 0.06, amb: 'rainin' },
    villa_night: { inst: 'glass', root: 41, prog: ['i', 'ii0', 'i', 'VI'], tempo: 28, dens: 0.05, pad: 0.16, amb: 'drone', pulse: true },
    speicher: { inst: 'bell', root: 38, prog: ['i', 'VI', 'ii0', 'i'], tempo: 30, dens: 0.05, pad: 0.1, amb: 'rain' },
    kammer: { inst: 'organ', root: 33, prog: ['i', 'ii0', 'i', 'ii0'], tempo: 22, dens: 0.04, pad: 0.24, padInst: 'organ', amb: 'drone', pulse: true },
    silence: { silent: true, amb: 'rain' }
  };

  // Titelthema (D-Moll): [MIDI, Schläge]
  const THEME = {
    chords: ['i', 'VI', 'III', 'V', 'i', 'iv', 'V', 'i'],
    roots: [50, 46, 53, 45, 50, 43, 45, 50],
    mel: [
      [[69, 1], [74, 1], [72, 0.5], [70, 0.5], [69, 1]],
      [[70, 1.5], [69, 0.5], [67, 1], [65, 1]],
      [[69, 1], [72, 1], [77, 1.5], [76, 0.5]],
      [[76, 2], [73, 1], [76, 1]],
      [[77, 1], [76, 0.5], [74, 0.5], [74, 2]],
      [[70, 1], [74, 1], [72, 1], [70, 1]],
      [[69, 1], [73, 1], [76, 1], [79, 1]],
      [[74, 3], [0, 1]]
    ]
  };

  const AU = RH.audio = {
    ctx: null, ok: false, mood: null, pendingMood: null, amb: null,
    unlock() {
      if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      let ctx;
      try { ctx = this.ctx = new AC(); } catch (e) { return; }
      this.comp = ctx.createDynamicsCompressor();
      this.comp.threshold.value = -16; this.comp.ratio.value = 4;
      this.comp.connect(ctx.destination);
      this.musicBus = ctx.createGain(); this.musicBus.connect(this.comp);
      this.sfxBus = ctx.createGain(); this.sfxBus.connect(this.comp);
      this.ambBus = ctx.createGain(); this.ambBus.connect(this.comp);
      this.reverb = ctx.createConvolver();
      this.reverb.buffer = this.impulse(3.2, 2.4);
      this.reverb.connect(this.comp);
      this.musicSend = ctx.createGain(); this.musicSend.connect(this.reverb);
      this.sfxSend = ctx.createGain(); this.sfxSend.connect(this.reverb);
      const len = ctx.sampleRate * 2;
      this.noise = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.setVolumes();
      this.ok = true;
      this.step = 0; this.nextT = ctx.currentTime + 0.1;
      setInterval(() => this.tick(), 40);
      if (this.pendingMood) { const m = this.pendingMood; this.pendingMood = null; this.mood = null; this.music(m); }
    },
    impulse(dur, decay) {
      const ctx = this.ctx, len = Math.floor(ctx.sampleRate * dur);
      const b = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const d = b.getChannelData(ch);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
      }
      return b;
    },
    setVolumes() {
      if (!this.ok && !this.ctx) return;
      const s = RH.settings;
      const t = this.ctx.currentTime;
      this.musicBus.gain.setTargetAtTime(s.music * 0.55, t, 0.1);
      this.musicSend.gain.setTargetAtTime(s.music * 0.3, t, 0.1);
      this.sfxBus.gain.setTargetAtTime(s.sfx * 0.9, t, 0.1);
      this.sfxSend.gain.setTargetAtTime(s.sfx * 0.25, t, 0.1);
      this.ambBus.gain.setTargetAtTime(s.sfx * 0.6, t, 0.1);
    },

    /* ------------------------------------------------------- Stimmen */
    gainEnv(t, a, peak, d, sus, len, rel) {
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak, t + a);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0001, peak * sus), t + a + d);
      g.gain.setValueAtTime(Math.max(0.0001, peak * sus), t + Math.max(a + d, len));
      g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(a + d, len) + rel);
      return g;
    },
    osc(type, f, t, end, dest, detune) {
      const o = this.ctx.createOscillator();
      o.type = type; o.frequency.setValueAtTime(f, t);
      if (detune) o.detune.setValueAtTime(detune, t);
      o.connect(dest); o.start(t); o.stop(end + 0.05);
      return o;
    },
    piano(f, t, vel, len, bus, send) {
      const ctx = this.ctx;
      len = len || 2.5;
      const out = ctx.createGain();
      out.gain.setValueAtTime(0.0001, t);
      out.gain.linearRampToValueAtTime(vel, t + 0.006);
      out.gain.exponentialRampToValueAtTime(vel * 0.35, t + 0.35);
      out.gain.exponentialRampToValueAtTime(0.0001, t + len);
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass';
      lp.frequency.setValueAtTime(Math.min(9000, f * 9), t);
      lp.frequency.exponentialRampToValueAtTime(Math.max(300, f * 2), t + len);
      lp.connect(out);
      const parts = [[1, 1], [2, 0.42], [3, 0.18], [4.02, 0.08], [5.01, 0.04]];
      for (const [p, a] of parts) {
        const g = ctx.createGain(); g.gain.value = a;
        g.connect(lp);
        this.osc('sine', f * p, t, t + len, g, (Math.random() - 0.5) * 6);
      }
      out.connect(bus || this.musicBus); out.connect(send || this.musicSend);
    },
    pluck(f, t, vel, bus, send) {
      const ctx = this.ctx;
      const g = this.gainEnv(t, 0.004, vel, 0.25, 0.15, 0.3, 0.8);
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(f * 6, t); lp.frequency.exponentialRampToValueAtTime(f * 1.2, t + 0.6);
      lp.connect(g);
      this.osc('triangle', f, t, t + 1.4, lp);
      this.osc('sawtooth', f * 1.003, t, t + 1.4, lp);
      g.connect(bus || this.musicBus); g.connect(send || this.musicSend);
    },
    glass(f, t, vel, bus, send) {
      const g = this.gainEnv(t, 0.01, vel, 0.6, 0.3, 0.6, 2.2);
      this.osc('sine', f, t, t + 3.5, g);
      const g2 = this.ctx.createGain(); g2.gain.value = 0.3; g2.connect(g);
      this.osc('sine', f * 2.76, t, t + 3.5, g2);
      g.connect(bus || this.musicBus); g.connect(send || this.musicSend);
    },
    bell(f, t, vel, len, bus, send) {
      len = len || 5;
      const parts = [[0.5, 0.5], [1, 1], [1.19, 0.5], [1.56, 0.35], [2, 0.4], [2.51, 0.2], [3.01, 0.12]];
      const out = this.ctx.createGain(); out.gain.value = vel;
      for (const [p, a] of parts) {
        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(a, t + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0001, t + len / Math.sqrt(p + 0.3));
        g.connect(out);
        this.osc('sine', f * p, t, t + len, g);
      }
      out.connect(bus || this.musicBus); out.connect(send || this.musicSend);
    },
    pad(freqs, t, dur, vol, kind, bus, send) {
      const ctx = this.ctx;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + Math.min(1.5, dur * 0.4));
      g.gain.setValueAtTime(vol, t + dur * 0.7);
      g.gain.linearRampToValueAtTime(0.0001, t + dur + 1.2);
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = kind === 'organ' ? 1800 : 900;
      lp.connect(g);
      for (const f of freqs) {
        if (kind === 'organ') {
          for (const [p, a] of [[1, 0.6], [2, 0.35], [3, 0.15], [4, 0.12]]) {
            const gg = ctx.createGain(); gg.gain.value = a / freqs.length; gg.connect(lp);
            this.osc('sine', f * p, t, t + dur + 1.3, gg);
          }
        } else {
          const gg = ctx.createGain(); gg.gain.value = 0.5 / freqs.length; gg.connect(lp);
          this.osc('sawtooth', f, t, t + dur + 1.3, gg, -7);
          this.osc('sawtooth', f, t, t + dur + 1.3, gg, 7);
        }
      }
      g.connect(bus || this.musicBus); g.connect(send || this.musicSend);
    },
    noiseBurst(t, dur, vol, ftype, f0, f1, q, bus, send) {
      const ctx = this.ctx;
      const src = ctx.createBufferSource(); src.buffer = this.noise;
      src.playbackRate.value = 1;
      const f = ctx.createBiquadFilter(); f.type = ftype || 'bandpass';
      f.frequency.setValueAtTime(f0, t);
      if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
      f.Q.value = q || 1;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.01, dur * 0.2));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f); f.connect(g); g.connect(bus || this.sfxBus); if (send !== false) g.connect(send || this.sfxSend);
      src.start(t, Math.random() * 1.5); src.stop(t + dur + 0.05);
    },
    tone(f, t, dur, vol, type, f1, bus) {
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      const o = this.osc(type || 'sine', f, t, t + dur, g);
      if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      g.connect(bus || this.sfxBus); g.connect(this.sfxSend);
    },

    /* --------------------------------------------------------- Effekte */
    sfx(name, opt) {
      if (!this.ok) return;
      const t = this.ctx.currentTime + 0.01;
      const S = this.sfxBus;
      switch (name) {
        case 'step': {
          const s = opt || 'wood';
          if (s === 'snow') this.noiseBurst(t, 0.09, 0.22, 'lowpass', 900, 300, 0.7, S, false);
          else if (s === 'stone') this.noiseBurst(t, 0.05, 0.16, 'bandpass', 1900, 1200, 1.4, S, false);
          else if (s === 'carpet') this.noiseBurst(t, 0.05, 0.08, 'lowpass', 500, 300, 0.7, S, false);
          else this.noiseBurst(t, 0.05, 0.2, 'bandpass', 700, 400, 1.2, S, false);
          break;
        }
        case 'door':
          this.tone(70, t, 0.4, 0.5, 'sine', 45);
          this.noiseBurst(t, 0.5, 0.12, 'bandpass', 420, 200, 6);
          break;
        case 'shot':
          this.tone(70, t, 1.0, 0.5, 'sine', 25);
          this.noiseBurst(t, 0.35, 0.9, 'lowpass', 4000, 300, 0.6, S);
          this.noiseBurst(t + 0.02, 1.4, 0.25, 'bandpass', 900, 250, 0.7, S);
          break;
        case 'sting':
          this.tone(1480, t, 1.6, 0.07, 'sine'); this.tone(1568, t, 1.6, 0.07, 'sine'); this.tone(1661, t + 0.05, 1.4, 0.05, 'triangle');
          this.tone(46, t, 1.8, 0.3, 'sine', 40);
          break;
        case 'drip':
          this.tone(1500 + Math.random() * 500, t, 0.09, 0.05, 'sine', 700);
          break;
        case 'purr':
          this.noiseBurst(t, 1.6, 0.1, 'lowpass', 170, 90, 1.2, S);
          this.noiseBurst(t + 0.2, 1.4, 0.07, 'lowpass', 130, 80, 1.2, S);
          break;
        case 'meow':
          this.tone(520, t, 0.45, 0.05, 'triangle', 780); this.tone(780, t + 0.2, 0.35, 0.04, 'triangle', 480);
          break;
        case 'squeak':
          this.tone(3400, t, 0.06, 0.04, 'square', 2600); this.tone(2800, t + 0.08, 0.05, 0.03, 'square', 2200);
          break;
        case 'whisper':
          for (let k = 0; k < 9; k++) this.noiseBurst(t + k * 0.13 + Math.random() * 0.06, 0.07 + Math.random() * 0.05, 0.05, 'bandpass', 2200 + Math.random() * 1800, null, 5, S);
          break;
        case 'breath':
          this.noiseBurst(t, 1.1, 0.1, 'lowpass', 700, 250, 0.8, S);
          this.noiseBurst(t + 1.4, 1.3, 0.08, 'lowpass', 500, 200, 0.8, S);
          break;
        case 'scream':
          this.tone(820, t, 1.8, 0.035, 'triangle', 380); this.tone(1240, t + 0.05, 1.5, 0.02, 'sine', 600);
          break;
        case 'mbox':
          this.bell(mtof(opt || 69) * 0.994, t, 0.1, 2.6);
          break;
        case 'creak':
          this.tone(150, t, 1.0, 0.04, 'sawtooth', 95); this.tone(210, t + 0.3, 0.7, 0.025, 'sawtooth', 160);
          break;
        case 'slam':
          this.tone(55, t, 0.9, 0.9, 'sine', 30);
          this.noiseBurst(t, 0.8, 0.5, 'lowpass', 900, 80, 0.8);
          break;
        case 'locked':
          this.tone(1300, t, 0.03, 0.12, 'square'); this.tone(1100, t + 0.07, 0.03, 0.12, 'square');
          this.noiseBurst(t, 0.15, 0.12, 'bandpass', 3000, 2000, 3);
          break;
        case 'unlock':
          this.noiseBurst(t, 0.05, 0.3, 'bandpass', 2500, 1800, 4);
          this.noiseBurst(t + 0.12, 0.08, 0.35, 'bandpass', 1500, 900, 3);
          this.tone(1760, t + 0.15, 0.4, 0.06, 'sine');
          break;
        case 'pickup':
          this.tone(880, t, 0.5, 0.12, 'sine'); this.tone(1320, t + 0.09, 0.7, 0.12, 'sine');
          break;
        case 'paper':
          this.noiseBurst(t, 0.22, 0.18, 'bandpass', 2400, 4800, 1.5);
          break;
        case 'solve': {
          [62, 65, 69, 74, 77].forEach((m, i) => this.piano(mtof(m), t + i * 0.09, 0.18, 2.5, S, this.sfxSend));
          this.bell(mtof(86), t + 0.45, 0.06, 3, S, this.sfxSend);
          break;
        }
        case 'seal': {
          for (let i = 0; i < 6; i++) this.glass(mtof(74 + [0, 3, 7, 12, 15, 19][i]), t + i * 0.08, 0.08, S, this.sfxSend);
          this.pad([mtof(50), mtof(57), mtof(62), mtof(65)], t, 1.5, 0.1, 'organ', S, this.sfxSend);
          break;
        }
        case 'wrong':
          this.tone(110, t, 0.45, 0.35, 'sine'); this.tone(117, t, 0.45, 0.3, 'sine');
          this.noiseBurst(t, 0.12, 0.12, 'lowpass', 400, 200, 1);
          break;
        case 'tick': this.tone(1700, t, 0.02, 0.05, 'sine'); break;
        case 'horn': // Nebelhorn auf der Elbe, fern
          this.tone(98, t, 2.6, 0.16, 'sawtooth'); this.tone(97, t, 2.6, 0.1, 'square'); this.tone(147, t + 0.1, 2.4, 0.05, 'sawtooth');
          break;
        case 'hum': // tiefer Ton unter allem
          this.tone(41, t, 3.5, 0.35, 'sine', 39); this.tone(61.5, t + 0.2, 3.2, 0.12, 'sine'); this.tone(82, t + 0.4, 3, 0.05, 'triangle', 80);
          break;
        case 'knock':
          this.tone(opt ? 110 : 160, t, opt ? 0.22 : 0.08, 0.5, 'sine', 60);
          this.noiseBurst(t, opt ? 0.18 : 0.06, 0.35, 'lowpass', 600, 200, 1, S, false);
          break;
        case 'phono':
          for (let k = 0; k < 14; k++) this.noiseBurst(t + k * 0.09 + Math.random() * 0.05, 0.02, 0.12, 'highpass', 3000, null, 1, S, false);
          this.noiseBurst(t, 1.3, 0.05, 'bandpass', 1200, 900, 0.8, S, false);
          break;
        case 'radio':
          this.noiseBurst(t, 0.35, 0.18, 'bandpass', 1500 + Math.random() * 2000, 800, 0.6, S, false);
          this.tone(600 + Math.random() * 900, t, 0.2, 0.02, 'sine', 300 + Math.random() * 500);
          break;
        case 'bell2': // Dienstbotenklingel
          for (let i = 0; i < 10; i++) this.tone(2400, t + i * 0.06, 0.05, 0.06, 'triangle');
          break;
        case 'ring': for (let i = 0; i < 14; i++) this.tone(i % 2 ? 880 : 1040, t + i * 0.045, 0.04, 0.05, 'square'); break;
        case 'select': this.tone(900, t, 0.06, 0.08, 'sine', 1400); break;
        case 'back': this.tone(700, t, 0.06, 0.06, 'sine', 450); break;
        case 'click': this.noiseBurst(t, 0.03, 0.25, 'bandpass', 3000, 2500, 5, S, false); break;
        case 'caw': {
          for (let k = 0; k < 2; k++) {
            const tt = t + k * 0.28;
            const g = this.ctx.createGain(); g.gain.setValueAtTime(0.0001, tt); g.gain.linearRampToValueAtTime(0.18, tt + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, tt + 0.22);
            const bp = this.ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1300; bp.Q.value = 2;
            const o = this.osc('sawtooth', 820, tt, tt + 0.24, bp); o.frequency.exponentialRampToValueAtTime(520, tt + 0.2);
            bp.connect(g); g.connect(S); g.connect(this.sfxSend);
          }
          break;
        }
        case 'ignite':
          this.noiseBurst(t, 0.6, 0.3, 'lowpass', 300, 3500, 0.8);
          this.noiseBurst(t, 0.08, 0.3, 'bandpass', 4000, 3000, 2);
          break;
        case 'stone':
          this.noiseBurst(t, 1.8, 0.5, 'lowpass', 220, 90, 0.7);
          this.tone(48, t, 1.6, 0.45, 'sine', 38);
          break;
        case 'gear':
          for (let i = 0; i < 6; i++) this.noiseBurst(t + i * 0.07, 0.03, 0.22, 'bandpass', 2600, 2200, 6, S, false);
          break;
        case 'pour':
          for (let i = 0; i < 9; i++) this.tone(400 + Math.random() * 500, t + i * 0.05, 0.06, 0.06, 'sine', 900);
          this.noiseBurst(t, 0.5, 0.08, 'bandpass', 1200, 700, 2);
          break;
        case 'bell': this.bell(196, t, 0.35, 7, S, this.sfxSend); break;
        case 'chime': this.bell(mtof(81), t, 0.12, 3, S, this.sfxSend); this.bell(mtof(76), t + 0.4, 0.12, 3, S, this.sfxSend); break;
        case 'type': this.noiseBurst(t, 0.03, 0.3, 'bandpass', 2000, 1500, 3, S, false); this.tone(180, t, 0.03, 0.15, 'square'); break;
        case 'drawer': this.noiseBurst(t, 0.35, 0.25, 'lowpass', 700, 300, 1); this.tone(90, t + 0.3, 0.12, 0.3, 'sine'); break;
        case 'book': this.noiseBurst(t, 0.25, 0.25, 'lowpass', 800, 200, 1); this.tone(80, t + 0.18, 0.1, 0.35, 'sine'); break;
        case 'note': this.piano(mtof(opt), t, 0.25, 2.2, S, this.sfxSend); break;
        case 'glass': this.glass(2200, t, 0.08, S, this.sfxSend); break;
        case 'flutter':
          for (let i = 0; i < 6; i++) this.noiseBurst(t + i * 0.06, 0.05, 0.12, 'lowpass', 700, 300, 1, S, false);
          break;
        case 'magic':
          for (let i = 0; i < 10; i++) this.glass(mtof(70 + i * 2), t + i * 0.05, 0.05, S, this.sfxSend);
          break;
        case 'rumble':
          this.noiseBurst(t, 2.5, 0.35, 'lowpass', 150, 60, 0.7);
          break;
        case 'portcullis':
          for (let i = 0; i < 18; i++) this.noiseBurst(t + i * 0.12, 0.06, 0.25, 'bandpass', 1500 + Math.random() * 400, 1000, 4);
          this.tone(60, t, 2.4, 0.3, 'sawtooth', 45);
          break;
      }
    },

    /* ----------------------------------------------------------- Musik */
    music(name) {
      if (!this.ok) { this.pendingMood = name; return; }
      if (this.mood === name) return;
      this.mood = name;
      const m = MOODS[name] || MOODS.silence;
      this.cur = m;
      this.step = 0; this.bar = 0;
      this.nextT = this.ctx.currentTime + 0.4;
      this.setAmbience(m.amb);
      // Ausblenden/Einblenden
      const g = this.musicBus.gain, t = this.ctx.currentTime;
      g.cancelScheduledValues(t);
      g.setValueAtTime(0.0001, t);
      g.linearRampToValueAtTime(RH.settings.music * 0.55, t + 1.5);
      this.rng = U.rng((name.length * 977 + Date.now()) >>> 0);
    },
    setAmbience(kind) {
      if (this.ambKind === kind) return;
      this.ambKind = kind;
      const t = this.ctx.currentTime;
      if (this.amb) { const a = this.amb; a.g.gain.setTargetAtTime(0.0001, t, 0.6); setTimeout(() => { try { a.src.stop(); } catch (e) {} }, 3000); this.amb = null; }
      if (!kind) return;
      const src = this.ctx.createBufferSource(); src.buffer = this.noise; src.loop = true;
      const f = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain(); g.gain.value = 0.0001;
      if (kind === 'wind') { f.type = 'bandpass'; f.frequency.value = 400; f.Q.value = 0.6; }
      else if (kind === 'rain') { f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = 0.35; }
      else if (kind === 'rainin') { f.type = 'lowpass'; f.frequency.value = 900; f.Q.value = 0.4; }
      else { f.type = 'lowpass'; f.frequency.value = 120; f.Q.value = 2; }
      src.connect(f); f.connect(g); g.connect(this.ambBus);
      src.start();
      g.gain.setTargetAtTime(kind === 'wind' ? 0.14 : kind === 'rain' ? 0.2 : kind === 'rainin' ? 0.1 : 0.3, t, 1.5);
      // LFO für Böen
      const lfo = this.ctx.createOscillator(); lfo.frequency.value = 0.09;
      const lg = this.ctx.createGain(); lg.gain.value = kind === 'wind' ? 250 : kind === 'rain' ? 300 : kind === 'rainin' ? 120 : 40;
      lfo.connect(lg); lg.connect(f.frequency); lfo.start();
      this.amb = { src, g, lfo };
    },
    tick() {
      if (!this.ok || !this.cur || this.cur.silent) return;
      const m = this.cur;
      const ctx = this.ctx;
      const stepDur = 60 / m.tempo / 2; // Achtel
      while (this.nextT < ctx.currentTime + 0.25) {
        if (m.theme) this.themeStep(m, this.nextT, stepDur);
        else this.genStep(m, this.nextT, stepDur);
        this.nextT += stepDur;
        this.step++;
      }
    },
    themeStep(m, t, sd) {
      const bar = Math.floor(this.step / 8) % 8, s = this.step % 8;
      const soft = m.soft ? 0.6 : 1;
      const root = THEME.roots[bar], ch = CH[THEME.chords[bar]];
      // Begleitung: gebrochene Akkorde
      const pat = [0, 1, 2, 1, 3, 1, 2, 1];
      const notes = [root - 12, root + ch[1] - 12 + 12, root + ch[2], root + 12];
      const idx = pat[s];
      if (s === 0) this.piano(mtof(root - 12), t, 0.16 * soft, 3.5);
      this.piano(mtof(notes[idx] + (idx === 0 ? 12 : 0)), t, 0.055 * soft, 1.8);
      // Melodie
      let pos = 0;
      for (const [n, d] of THEME.mel[bar]) {
        if (Math.abs(pos * 2 - s) < 0.01 && n > 0) this.piano(mtof(n), t, 0.13 * soft, d * sd * 2 + 1.2);
        pos += d;
      }
      if (s === 0 && bar === 0 && this.step > 0) this.pad([mtof(50), mtof(57), mtof(62)], t, sd * 16, 0.035 * soft);
    },
    genStep(m, t, sd) {
      const r = this.rng;
      const barLen = 8;
      const s = this.step % barLen;
      if (s === 0) { this.chordName = m.prog[Math.floor(this.step / barLen) % m.prog.length]; }
      const ch = CH[this.chordName] || CH.i;
      const root = m.root;
      const inst = m.inst;
      const play = (midi, vel, len) => {
        const f = mtof(midi);
        if (inst === 'piano') this.piano(f, t, vel, len);
        else if (inst === 'pluck') this.pluck(f, t, vel * 0.8);
        else if (inst === 'glass') this.glass(f, t, vel * 0.7);
        else if (inst === 'bell') this.bell(f, t, vel * 0.5, 4);
        else if (inst === 'organ') this.pad([f], t, sd * 3, vel * 0.5, 'organ');
      };
      // Atempause: jede 4. Phrase leiser
      const phrase = Math.floor(this.step / (barLen * 4));
      const rest = phrase % 3 === 2 && s > 2;
      if (s === 0) {
        if (inst !== 'bell' || r() < 0.6) play(root - 12 + ch[0], 0.13, 4);
        if (m.pad) this.pad(ch.map(x => mtof(root + x)), t, sd * barLen, m.pad * 0.5, m.padInst);
      }
      if (m.pulse && (s === 0 || s === 1)) this.noiseBurst(t + (s ? sd * 0.1 : 0), 0.14, s ? 0.18 : 0.26, 'lowpass', 70, null, 1, this.ambBus, false);
      if (m.tick && s % 2 === 0) this.noiseBurst(t, 0.02, 0.05, 'bandpass', s % 4 === 0 ? 3200 : 2600, null, 8, this.ambBus, false);
      if (rest) return;
      if (r() < m.dens) {
        let midi;
        if (r() < 0.65) midi = root + 12 + ch[Math.floor(r() * 3)] + (r() < 0.3 ? 12 : 0);
        else midi = root + 12 + MINOR[Math.floor(r() * 7)] + (r() < 0.4 ? 12 : 0);
        play(midi, 0.06 + r() * 0.05, 2.2);
      }
    }
  };
})();
