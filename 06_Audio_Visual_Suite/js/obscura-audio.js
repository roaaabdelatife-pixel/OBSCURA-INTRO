/**
 * OBSCURA — Unified Audio Control System (Category 3)
 * Pure Vanilla JS, zero dependencies, ASP.NET MVC / static preview ready.
 * - Independent controls: Master, Background Music, Sound Effects, Character Voice, Mute All
 * - Persisted in localStorage
 * - Strict browser autoplay user-gesture gate
 * - Single active BGM with smooth crossfade
 * - Seamless Rain / Wind ambient loops with Fade In / Fade Out
 * - SFX anti-spam cooldown protection
 * - Automatic BGM ducking during Character Voice playback
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'obscura_audio_settings_v1';
  const DEFAULT_SETTINGS = {
    master: 0.85,
    bgm: 0.45,
    sfx: 0.78,
    voice: 0.90,
    muted: false,
  };

  function clamp(v, min = 0, max = 1) {
    return Math.max(min, Math.min(max, Number.isFinite(v) ? v : 0));
  }

  class ObscuraAudioManager {
    constructor(basePath = './audio') {
      this.basePath = basePath.replace(/\/+$/, '');
      this.settings = this._loadSettings();
      this.unlocked = false;
      this.listeners = new Set();

      // Registry of all Category 1 & 2 audio files
      this.manifest = {
        ambient: {
          rain: `${this.basePath}/ambient/rain_office_loop.mp3`,
          wind: `${this.basePath}/ambient/wind_subtle_loop.mp3`,
        },
        bgm: {
          ambient_mystery:       { src: `${this.basePath}/bgm/bgm_01_ambient_mystery.mp3`, loop: true,  label: 'Ambient Mystery' },
          investigation_tension: { src: `${this.basePath}/bgm/bgm_02_investigation_tension.mp3`, loop: true,  label: 'Investigation Tension' },
          discovery:             { src: `${this.basePath}/bgm/bgm_03_discovery.mp3`, loop: true,  label: 'Discovery' },
          suspense:              { src: `${this.basePath}/bgm/bgm_04_suspense.mp3`, loop: true,  label: 'Suspense' },
          completion:            { src: `${this.basePath}/bgm/bgm_05_completion.mp3`, loop: false, label: 'Completion' },
        },
        sfx: {
          // 6 distinct paper interactions
          paper_turn_page:        `${this.basePath}/paper/paper_01_turn_page.mp3`,
          paper_open_folder:      `${this.basePath}/paper/paper_02_open_folder.mp3`,
          paper_pull_sheet:       `${this.basePath}/paper/paper_03_pull_sheet.mp3`,
          paper_place_desk:       `${this.basePath}/paper/paper_04_place_on_desk.mp3`,
          paper_slide_stack:      `${this.basePath}/paper/paper_05_slide_from_stack.mp3`,
          paper_close_folder:     `${this.basePath}/paper/paper_06_close_folder.mp3`,
          // Discovery cues
          discovery_normal:       `${this.basePath}/sfx/discovery_normal.mp3`,
          discovery_important:    `${this.basePath}/sfx/discovery_important.mp3`,
          // Category 2 synced SFX
          lamp_flicker_hum:       `${this.basePath}/sfx/lamp_flicker_hum.mp3`,
          typewriter_burst_1:     `${this.basePath}/sfx/typewriter_burst_1.mp3`,
          typewriter_burst_2:     `${this.basePath}/sfx/typewriter_burst_2.mp3`,
          typewriter_burst_3:     `${this.basePath}/sfx/typewriter_burst_3.mp3`,
          typewriter_finish:      `${this.basePath}/sfx/typewriter_finish_paper.mp3`,
          stamp_rubber_impact:    `${this.basePath}/sfx/stamp_rubber_impact.mp3`,
          stamp_paper_friction:   `${this.basePath}/sfx/stamp_paper_friction.mp3`,
          case_closed_confirm:    `${this.basePath}/sfx/case_closed_confirm.mp3`,
          archivist_appear:       `${this.basePath}/sfx/archivist_appear.mp3`,
          archivist_disappear:    `${this.basePath}/sfx/archivist_disappear.mp3`,
        },
        voice: {
          archivist_early:        `${this.basePath}/voice/archivist_01_early.mp3`,
          archivist_trust:        `${this.basePath}/voice/archivist_02_trust.mp3`,
          archivist_mismatch:     `${this.basePath}/voice/archivist_03_mismatch.mp3`,
          archivist_hidden_truth: `${this.basePath}/voice/archivist_04_hidden_truth.mp3`,
        },
      };

      // Active playback state
      this.currentBgmKey = null;
      this.currentBgmAudio = null;
      this.bgmDuckFactor = 1.0;

      this.ambientState = {
        rain: { active: false, audio: null, fadeRaf: null, gain: 0.42 },
        wind: { active: false, audio: null, fadeRaf: null, gain: 0.28 },
      };

      this.currentVoiceAudio = null;
      this.currentVoiceKey = null;
      this.lastSfxAt = new Map();
      this.activeSfx = new Set();
      this.fadeHandles = new WeakMap();

      this._bindUnlockGesture();
    }

    _loadSettings() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return { ...DEFAULT_SETTINGS };
        const parsed = JSON.parse(raw);
        return {
          master: clamp(parsed.master ?? DEFAULT_SETTINGS.master),
          bgm: clamp(parsed.bgm ?? DEFAULT_SETTINGS.bgm),
          sfx: clamp(parsed.sfx ?? DEFAULT_SETTINGS.sfx),
          voice: clamp(parsed.voice ?? DEFAULT_SETTINGS.voice),
          muted: Boolean(parsed.muted),
        };
      } catch {
        return { ...DEFAULT_SETTINGS };
      }
    }

    _saveSettings() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.settings));
      } catch { /* ignore storage quota/privacy mode */ }
    }

    _bindUnlockGesture() {
      const unlock = () => {
        if (this.unlocked) return;
        this.unlocked = true;
        this._emit();
        window.removeEventListener('pointerdown', unlock, true);
        window.removeEventListener('keydown', unlock, true);
      };
      window.addEventListener('pointerdown', unlock, true);
      window.addEventListener('keydown', unlock, true);
    }

    onChange(fn) {
      this.listeners.add(fn);
      return () => this.listeners.delete(fn);
    }

    _emit() {
      const snap = this.getState();
      this.listeners.forEach((fn) => {
        try { fn(snap); } catch (e) { console.error(e); }
      });
    }

    getState() {
      return {
        settings: { ...this.settings },
        unlocked: this.unlocked,
        currentBgm: this.currentBgmKey,
        rainActive: this.ambientState.rain.active,
        windActive: this.ambientState.wind.active,
        currentVoice: this.currentVoiceKey,
      };
    }

    // Effective channel gains
    _effBgm() {
      return this.settings.muted ? 0 : clamp(this.settings.master * this.settings.bgm * this.bgmDuckFactor);
    }
    _effSfx(scale = 1) {
      return this.settings.muted ? 0 : clamp(this.settings.master * this.settings.sfx * scale);
    }
    _effVoice() {
      return this.settings.muted ? 0 : clamp(this.settings.master * this.settings.voice);
    }
    _effAmbient(kind) {
      const base = this.ambientState[kind].gain;
      return this.settings.muted ? 0 : clamp(this.settings.master * this.settings.sfx * base);
    }

    // Volume & Mute Controls
    setVolume(channel, value) {
      if (!['master', 'bgm', 'sfx', 'voice'].includes(channel)) return;
      this.settings[channel] = clamp(Number(value));
      if (this.settings.muted && channel === 'master' && this.settings.master > 0) {
        this.settings.muted = false;
      }
      this._saveSettings();
      this._applyLiveVolumes();
      this._emit();
    }

    setMuted(muted) {
      this.settings.muted = Boolean(muted);
      this._saveSettings();
      this._applyLiveVolumes();
      this._emit();
    }

    toggleMute() {
      this.setMuted(!this.settings.muted);
    }

    _applyLiveVolumes() {
      if (this.currentBgmAudio) {
        this.currentBgmAudio.volume = this._effBgm();
      }
      if (this.currentVoiceAudio) {
        this.currentVoiceAudio.volume = this._effVoice();
      }
      for (const kind of ['rain', 'wind']) {
        const st = this.ambientState[kind];
        if (st.audio && st.active) {
          st.audio.volume = this._effAmbient(kind);
        }
      }
      this.activeSfx.forEach((a) => {
        a.volume = this._effSfx(a._obscuraScale || 1);
      });
    }

    _fadeAudio(audio, targetVol, durationMs, onDone) {
      if (!audio) return;
      const prev = this.fadeHandles.get(audio);
      if (prev) cancelAnimationFrame(prev);

      const startVol = audio.volume;
      const startTime = performance.now();
      const dur = Math.max(40, durationMs);

      const step = (now) => {
        const p = clamp((now - startTime) / dur);
        // Smooth ease-in-out volume curve
        const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        audio.volume = clamp(startVol + (targetVol - startVol) * eased);
        if (p < 1) {
          this.fadeHandles.set(audio, requestAnimationFrame(step));
        } else {
          this.fadeHandles.delete(audio);
          if (onDone) onDone();
        }
      };
      this.fadeHandles.set(audio, requestAnimationFrame(step));
    }

    // ==================== AMBIENT (RAIN & SUBTLE WIND) ====================
    async setAmbient(kind, enabled, fadeMs = 1100) {
      const st = this.ambientState[kind];
      if (!st) return;
      this.unlocked = true;

      if (enabled) {
        if (st.active && st.audio && !st.audio.paused) return;
        st.active = true;
        if (!st.audio) {
          st.audio = new Audio(this.manifest.ambient[kind]);
          st.audio.loop = true;
          st.audio.preload = 'auto';
        }
        st.audio.volume = 0;
        try {
          await st.audio.play();
          this._fadeAudio(st.audio, this._effAmbient(kind), fadeMs);
        } catch (err) {
          st.active = false;
          console.warn(`Ambient ${kind} play blocked:`, err);
        }
      } else {
        st.active = false;
        if (st.audio) {
          const a = st.audio;
          this._fadeAudio(a, 0, fadeMs, () => {
            if (!st.active) a.pause();
          });
        }
      }
      this._emit();
    }

    // ==================== BACKGROUND MUSIC (SINGLE TRACK + FADE) ====================
    async playBGM(moodKey, fadeMs = 950) {
      const entry = this.manifest.bgm[moodKey];
      if (!entry) return;
      this.unlocked = true;

      if (this.currentBgmKey === moodKey && this.currentBgmAudio && !this.currentBgmAudio.paused) {
        return;
      }

      // Fade out previous BGM so two tracks never overlap awkwardly
      if (this.currentBgmAudio) {
        const oldAudio = this.currentBgmAudio;
        this._fadeAudio(oldAudio, 0, fadeMs * 0.85, () => {
          oldAudio.pause();
          oldAudio.currentTime = 0;
        });
      }

      const nextAudio = new Audio(entry.src);
      nextAudio.loop = entry.loop;
      nextAudio.preload = 'auto';
      nextAudio.volume = 0;

      this.currentBgmKey = moodKey;
      this.currentBgmAudio = nextAudio;

      if (!entry.loop) {
        nextAudio.addEventListener('ended', () => {
          if (this.currentBgmAudio === nextAudio) {
            this.currentBgmKey = null;
            this.currentBgmAudio = null;
            this._emit();
          }
        });
      }

      try {
        await nextAudio.play();
        this._fadeAudio(nextAudio, this._effBgm(), fadeMs);
      } catch (err) {
        console.warn('BGM play blocked:', err);
      }
      this._emit();
    }

    stopBGM(fadeMs = 800) {
      if (!this.currentBgmAudio) return;
      const oldAudio = this.currentBgmAudio;
      this.currentBgmKey = null;
      this.currentBgmAudio = null;
      this._fadeAudio(oldAudio, 0, fadeMs, () => {
        oldAudio.pause();
        oldAudio.currentTime = 0;
      });
      this._emit();
    }

    // ==================== SOUND EFFECTS (WITH ANTI-SPAM COOLDOWN) ====================
    playSFX(key, { cooldownMs = 130, volumeScale = 1.0 } = {}) {
      const src = this.manifest.sfx[key];
      if (!src) return null;
      this.unlocked = true;

      const now = performance.now();
      const prev = this.lastSfxAt.has(key) ? this.lastSfxAt.get(key) : -Infinity;
      if (now - prev < cooldownMs) return null;
      this.lastSfxAt.set(key, now);

      const audio = new Audio(src);
      audio._obscuraScale = volumeScale;
      audio.volume = this._effSfx(volumeScale);
      this.activeSfx.add(audio);

      const cleanup = () => this.activeSfx.delete(audio);
      audio.addEventListener('ended', cleanup, { once: true });
      audio.addEventListener('error', cleanup, { once: true });

      audio.play().catch((err) => {
        cleanup();
        console.warn(`SFX ${key} blocked:`, err);
      });
      return audio;
    }

    playRandomTypewriterBurst() {
      const idx = 1 + Math.floor(Math.random() * 3);
      return this.playSFX(`typewriter_burst_${idx}`, { cooldownMs: 260, volumeScale: 0.72 });
    }

    // ==================== CHARACTER VOICE (INDEPENDENT CHANNEL + BGM DUCK) ====================
    async playVoice(key, onEnded) {
      const src = this.manifest.voice[key];
      if (!src) return null;
      this.unlocked = true;

      this.stopVoice();

      const audio = new Audio(src);
      audio.volume = this._effVoice();
      this.currentVoiceAudio = audio;
      this.currentVoiceKey = key;

      // Gently duck BGM while The Archivist speaks
      this.bgmDuckFactor = 0.42;
      if (this.currentBgmAudio) {
        this._fadeAudio(this.currentBgmAudio, this._effBgm(), 350);
      }

      const finish = () => {
        if (this.currentVoiceAudio === audio) {
          this.currentVoiceAudio = null;
          this.currentVoiceKey = null;
          this.bgmDuckFactor = 1.0;
          if (this.currentBgmAudio) {
            this._fadeAudio(this.currentBgmAudio, this._effBgm(), 550);
          }
          this._emit();
        }
        if (onEnded) onEnded();
      };

      audio.addEventListener('ended', finish, { once: true });
      audio.addEventListener('error', finish, { once: true });

      try {
        await audio.play();
      } catch (err) {
        finish();
        console.warn(`Voice ${key} blocked:`, err);
      }
      this._emit();
      return audio;
    }

    stopVoice() {
      if (!this.currentVoiceAudio) return;
      const a = this.currentVoiceAudio;
      this.currentVoiceAudio = null;
      this.currentVoiceKey = null;
      a.pause();
      a.currentTime = 0;
      this.bgmDuckFactor = 1.0;
      if (this.currentBgmAudio) {
        this._fadeAudio(this.currentBgmAudio, this._effBgm(), 400);
      }
      this._emit();
    }
  }

  global.ObscuraAudioManager = ObscuraAudioManager;
})(window);
