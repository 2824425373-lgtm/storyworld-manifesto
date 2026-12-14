/**
 * Dual-Track Perspective-Aware Voice Acting + WebAudio Cinema Foley Engine.
 * Hardened against iOS Safari gesture restrictions, concurrent unlock races,
 * decode retries, indoor rain persistence, and end-of-clip glitch offsets.
 */
export class CinemaAudioEngine {
  constructor() {
    this.ctx = null;
    this.unlocked = false;
    this.muted = false;
    this.isIndoor = false;
    this.manifest = {};
    this.buffers = new Map();
    this.inflightFetches = new Map();
    this._unlockPromise = null;
    this._preloaded = false;
    this.activeMain = null;
    this.activeWhisper = null;
    this.mainGain = null;
    this.whisperGain = null;
    this.rainGain = null;
    this.masterGain = null;
    this.currentCam = 'pov';
    this.inEnding = false;
    this.triggeredEvents = new Set();
    this.lastPlayedClip = new Map();
  }

  async loadManifest(url = './audio/manifest.json') {
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    for (const c of data.clips || []) {
      this.manifest[c.id] = c;
    }
    return data;
  }

  async unlock() {
    if (this.unlocked && this.ctx && this.ctx.state === 'running') return true;
    if (this._unlockPromise) return this._unlockPromise;

    this._unlockPromise = (async () => {
      try {
        if (!this.ctx) {
          const AC = window.AudioContext || window.webkitAudioContext;
          this.ctx = new AC();

          this.masterGain = this.ctx.createGain();
          this.masterGain.gain.value = this.muted ? 0 : 0.92;
          this.masterGain.connect(this.ctx.destination);

          this.mainGain = this.ctx.createGain();
          this.mainGain.gain.value = 1.0;
          this.mainGain.connect(this.masterGain);

          this.whisperGain = this.ctx.createGain();
          this.whisperGain.gain.value = 0.0;
          this.whisperGain.connect(this.masterGain);

          this.rainGain = this.ctx.createGain();
          this.rainGain.gain.value = this.isIndoor ? 0.045 : 0.16;
          this.rainGain.connect(this.masterGain);

          this._startRainAmbience();
        }
        if (this.ctx.state === 'suspended') {
          await this.ctx.resume();
        }
        if (this.ctx.state === 'running') {
          this.unlocked = true;
          this.setIndoor(this.isIndoor);
          this.setPerspective(this.currentCam, true);
          if (!this._preloaded) {
            this._preloaded = true;
            this._preloadAll();
          }
          return true;
        }
        return false;
      } catch {
        return false;
      } finally {
        this._unlockPromise = null;
      }
    })();

    return this._unlockPromise;
  }

  async _preloadAll() {
    for (const id of Object.keys(this.manifest)) {
      await this._getBuffer(id);
    }
  }

  async _getBuffer(id) {
    if (!this.ctx || !this.manifest[id]) return null;
    if (this.buffers.has(id)) return this.buffers.get(id);
    if (this.inflightFetches.has(id)) return this.inflightFetches.get(id);

    const p = (async () => {
      try {
        const res = await fetch('./' + this.manifest[id].file);
        if (!res.ok) return null;
        const ab = await res.arrayBuffer();
        const decoded = await this.ctx.decodeAudioData(ab);
        this.buffers.set(id, decoded);
        return decoded;
      } catch {
        return null;
      } finally {
        this.inflightFetches.delete(id);
      }
    })();
    this.inflightFetches.set(id, p);
    return p;
  }

  _startRainAmbience() {
    const sr = this.ctx.sampleRate;
    const len = sr * 4;
    const buf = this.ctx.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.997 * b0 + white * 0.029;
        b1 = 0.985 * b1 + white * 0.032;
        b2 = 0.950 * b2 + white * 0.048;
        d[i] = (b0 + b1 + b2 + white * 0.045) * 0.72;
      }
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1150;
    filter.Q.value = 0.55;

    src.connect(filter);
    filter.connect(this.rainGain);
    src.start();
  }

  setMuted(flag) {
    this.muted = flag;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(flag ? 0 : 0.92, this.ctx.currentTime, 0.06);
    }
  }

  setIndoor(isIndoor) {
    this.isIndoor = Boolean(isIndoor);
    if (!this.rainGain || !this.ctx) return;
    this.rainGain.gain.setTargetAtTime(this.isIndoor ? 0.045 : 0.16, this.ctx.currentTime, 0.25);
  }

  setInEnding(flag) {
    this.inEnding = Boolean(flag);
    this.setPerspective(this.currentCam, true);
  }

  setPerspective(camMode, silent = false) {
    this.currentCam = camMode;
    if (!this.ctx || !this.unlocked) return;
    const now = this.ctx.currentTime;
    if (this.inEnding) {
      // Never mute ending monologue even if user inspects other cameras
      this.mainGain.gain.setTargetAtTime(1.0, now, 0.10);
      this.whisperGain.gain.setTargetAtTime(0.0, now, 0.10);
    } else if (camMode === 'bystander') {
      this.mainGain.gain.setTargetAtTime(0.18, now, 0.12);
      this.whisperGain.gain.setTargetAtTime(1.05, now, 0.12);
    } else if (camMode === 'cam') {
      this.mainGain.gain.setTargetAtTime(0.92, now, 0.12);
      this.whisperGain.gain.setTargetAtTime(0.0, now, 0.10);
    } else {
      this.mainGain.gain.setTargetAtTime(1.0, now, 0.12);
      this.whisperGain.gain.setTargetAtTime(0.0, now, 0.10);
    }
    if (!silent) this.playShutterClick(camMode === 'bystander');
  }

  stopVoices() {
    if (this.activeMain) {
      try { this.activeMain.stop(); } catch {}
      this.activeMain = null;
    }
    if (this.activeWhisper) {
      try { this.activeWhisper.stop(); } catch {}
      this.activeWhisper = null;
    }
    this.lastPlayedClip.clear();
  }

  resetActTriggers() {
    this.triggeredEvents.clear();
    this.stopVoices();
  }

  async playVoice(id, channel = 'main', offsetSec = 0) {
    if (!this.unlocked || !this.ctx || this.ctx.state !== 'running') return;
    if (this.lastPlayedClip.get(channel) === id) return;
    this.lastPlayedClip.set(channel, id);

    const buf = await this._getBuffer(id);
    if (!buf) {
      // Allow retry if transient fetch/decode failed
      if (this.lastPlayedClip.get(channel) === id) this.lastPlayedClip.delete(channel);
      return;
    }
    if (this.lastPlayedClip.get(channel) !== id) return;
    // Prevent 80ms end-of-clip glitch burst when unlocking late inside a cue window
    if (offsetSec >= buf.duration - 0.18) return;

    const targetGain = channel === 'whisper' ? this.whisperGain : this.mainGain;
    if (channel === 'whisper' && this.activeWhisper) {
      try { this.activeWhisper.stop(); } catch {}
    } else if (channel === 'main' && this.activeMain) {
      try { this.activeMain.stop(); } catch {}
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.connect(targetGain);
    src.start(0, Math.max(0, offsetSec));
    if (channel === 'whisper') this.activeWhisper = src;
    else this.activeMain = src;
  }

  triggerOnce(key, fn) {
    if (this.triggeredEvents.has(key)) return;
    this.triggeredEvents.add(key);
    if (this.unlocked && this.ctx && this.ctx.state === 'running') fn();
  }

  // --- GUARDED PROCEDURAL CINEMA FOLEY SFX ---
  playShutterClick(isSecret = false) {
    if (!this.ctx || !this.unlocked) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = isSecret ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(isSecret ? 520 : 880, now);
    osc.frequency.exponentialRampToValueAtTime(isSecret ? 210 : 190, now + 0.075);
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.085);
  }

  playCoinDrop() {
    if (!this.ctx || !this.unlocked) return;
    const now = this.ctx.currentTime;
    [3280, 4890, 6120].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.06);
      g.gain.setValueAtTime(0.10 / (i + 1), now + i * 0.06);
      g.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.06 + 0.32);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + i * 0.06);
      osc.stop(now + i * 0.06 + 0.34);
    });
  }

  playBootStomp() {
    if (!this.ctx || !this.unlocked) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.28);
    g.gain.setValueAtTime(0.68, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.36);

    const sr = this.ctx.sampleRate;
    const nBuf = this.ctx.createBuffer(1, sr * 0.25, sr);
    const d = nBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sr * 0.055));
    }
    const nSrc = this.ctx.createBufferSource();
    nSrc.buffer = nBuf;
    const ng = this.ctx.createGain();
    ng.gain.value = 0.42;
    nSrc.connect(ng);
    ng.connect(this.masterGain);
    nSrc.start(now);
  }

  playDoorKnock() {
    if (!this.ctx || !this.unlocked) return;
    const now = this.ctx.currentTime;
    [0, 0.32, 0.64].forEach((off) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(165, now + off);
      osc.frequency.exponentialRampToValueAtTime(58, now + off + 0.11);
      g.gain.setValueAtTime(0.35, now + off);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.13);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + off);
      osc.stop(now + off + 0.15);
    });
  }

  playDoorSlam() {
    if (!this.ctx || !this.unlocked) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118, now);
    osc.frequency.exponentialRampToValueAtTime(26, now + 0.48);
    g.gain.setValueAtTime(0.85, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.58);

    const sr = this.ctx.sampleRate;
    const nBuf = this.ctx.createBuffer(1, sr * 0.35, sr);
    const d = nBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sr * 0.08));
    }
    const nSrc = this.ctx.createBufferSource();
    nSrc.buffer = nBuf;
    const flt = this.ctx.createBiquadFilter();
    flt.type = 'lowpass';
    flt.frequency.value = 650;
    const ng = this.ctx.createGain();
    ng.gain.value = 0.55;
    nSrc.connect(flt);
    flt.connect(ng);
    ng.connect(this.masterGain);
    nSrc.start(now);
  }

  playClueChime() {
    if (!this.ctx || !this.unlocked) return;
    const now = this.ctx.currentTime;
    [587.33, 880, 1174.66].forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + idx * 0.08);
      g.gain.setValueAtTime(0.14, now + idx * 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.65);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.7);
    });
  }

  playHeartbeat() {
    if (!this.ctx || !this.unlocked) return;
    const now = this.ctx.currentTime;
    [0, 0.22].forEach((off, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(idx === 0 ? 64 : 54, now + off);
      osc.frequency.exponentialRampToValueAtTime(28, now + off + 0.16);
      g.gain.setValueAtTime(idx === 0 ? 0.34 : 0.22, now + off);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.18);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + off);
      osc.stop(now + off + 0.2);
    });
  }
}
