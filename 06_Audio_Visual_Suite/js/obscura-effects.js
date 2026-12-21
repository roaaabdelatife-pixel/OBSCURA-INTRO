/**
 * OBSCURA — Interactive Visual + Audio Effects Engine (Category 2)
 * Lightweight code-driven effects synced tightly with ObscuraAudioManager:
 * 1. Flickering Desk Lamp (CSS lighting + faint electric hum)
 * 2. Gradual Text Appearance (character typing + skip + intermittent typewriter bursts + finish paper SFX)
 * 3. Evidence Discovery Moment (zoom + golden aura + normal/important discovery chime)
 * 4. Case Stamp (dossier + rubber stamp slam + micro-shake + synced impact/friction/confirm SFX)
 * 5. Opening Cinematic (video modal + Skip button)
 * 6. The Archivist Appearance (cinematic pan + appear/disappear SFX + independent Character Voice)
 */
(function (global) {
  'use strict';

  class ObscuraEffectsEngine {
    constructor(audioManager, assetRoot = '.') {
      this.audio = audioManager;
      this.assetRoot = assetRoot.replace(/\/+$/, '');
      this._lampLastAt = -Infinity;
      this._typingHandle = null;
      this._activeOverlay = null;
    }

    // ==================== 1. FLICKERING DESK LAMP ====================
    triggerLampFlicker(stageEl, { minCooldownMs = 3500 } = {}) {
      if (!stageEl) return false;
      const now = performance.now();
      if (now - this._lampLastAt < minCooldownMs) return false;
      this._lampLastAt = now;

      stageEl.classList.remove('is-lamp-flickering');
      void stageEl.offsetWidth; // restart CSS animation cleanly
      stageEl.classList.add('is-lamp-flickering');
      this.audio.playSFX('lamp_flicker_hum', { cooldownMs: 1200, volumeScale: 0.72 });

      window.setTimeout(() => {
        stageEl.classList.remove('is-lamp-flickering');
      }, 1350);
      return true;
    }

    // ==================== 2. GRADUAL TEXT APPEARANCE ====================
    startGradualText(targetEl, fullText, { charDelayMs = 46, onComplete } = {}) {
      this.stopGradualText();
      const chars = Array.from(fullText);
      let idx = 0;
      let charsSinceBurst = 4; // trigger first burst promptly
      let finished = false;

      const render = (done) => {
        const visible = chars.slice(0, idx).join('');
        targetEl.innerHTML = done
          ? visible
          : `${visible}<span class="ob-typing-cursor" aria-hidden="true"></span>`;
      };

      const finish = (skipped = false) => {
        if (finished) return;
        finished = true;
        if (this._typingHandle) {
          clearTimeout(this._typingHandle);
          this._typingHandle = null;
        }
        idx = chars.length;
        render(true);
        if (!skipped) {
          this.audio.playSFX('typewriter_finish', { cooldownMs: 300, volumeScale: 0.75 });
        }
        if (onComplete) onComplete({ skipped });
      };

      const tick = () => {
        if (finished) return;
        idx += 1;
        render(false);
        const ch = chars[idx - 1];

        // Intermittent click bursts (never annoying single-character spam)
        if (ch && ch !== ' ' && ch !== '\n') {
          charsSinceBurst += 1;
          if (charsSinceBurst >= 5) {
            charsSinceBurst = 0;
            this.audio.playRandomTypewriterBurst();
          }
        }

        if (idx >= chars.length) {
          finish(false);
          return;
        }

        let extraPause = 0;
        if (ch === '.' || ch === '؟' || ch === '!') extraPause = 240;
        else if (ch === '،' || ch === ',') extraPause = 120;
        else if (ch === '\n') extraPause = 260;

        this._typingHandle = setTimeout(tick, charDelayMs + extraPause);
      };

      render(false);
      this._typingHandle = setTimeout(tick, 140);

      return {
        skip: () => finish(true),
        isFinished: () => finished,
      };
    }

    stopGradualText() {
      if (this._typingHandle) {
        clearTimeout(this._typingHandle);
        this._typingHandle = null;
      }
    }

    // ==================== HELPER: MODAL OVERLAY ====================
    _createOverlay(innerHtml, onClose) {
      this.closeOverlay();
      const overlay = document.createElement('div');
      overlay.className = 'ob-fx-overlay';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.innerHTML = innerHtml;
      document.body.appendChild(overlay);

      const close = () => {
        if (!overlay.isConnected) return;
        overlay.classList.remove('is-open');
        if (this._activeOverlay === overlay) this._activeOverlay = null;
        window.setTimeout(() => {
          overlay.remove();
          if (onClose) onClose();
        }, 320);
      };

      overlay._closeFn = close;
      this._activeOverlay = overlay;
      requestAnimationFrame(() => overlay.classList.add('is-open'));
      return { overlay, close };
    }

    closeOverlay() {
      if (this._activeOverlay && this._activeOverlay._closeFn) {
        this._activeOverlay._closeFn();
      }
    }

    // ==================== 3. EVIDENCE DISCOVERY MOMENT ====================
    showEvidenceDiscovery({
      title = 'ساعة جيب متوقفة عند 11:42',
      description = 'عقرب الساعات متوقف بدقة على نفس التوقيت المذكور في دفتر الحارس، مع خدش نحاسي حديث على الغطاء الخلفي.',
      image = null,
      important = true,
      onClose,
    } = {}) {
      const imgSrc = image || `${this.assetRoot}/assets/dossier_cutout.png`;
      const badge = important ? 'دليل حاسم • KEY EVIDENCE' : 'دليل جديد • CLUE FOUND';
      const { overlay, close } = this._createOverlay(`
        <div class="ob-discovery-card ${important ? 'is-important' : ''}" dir="rtl">
          <div class="ob-discovery-card__badge">${badge}</div>
          <div class="ob-discovery-card__visual">
            <img src="${imgSrc}" alt="">
          </div>
          <h3 class="ob-discovery-card__title">${title}</h3>
          <p class="ob-discovery-card__desc">${description}</p>
          <button type="button" class="ob-btn-primary" data-close>العودة إلى التحقيق</button>
        </div>
      `, onClose);

      this.audio.playSFX(important ? 'discovery_important' : 'discovery_normal', { cooldownMs: 250 });

      overlay.querySelector('[data-close]').addEventListener('click', close);
      overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
    }

    // ==================== 4. CASE STAMP (CASE CLOSED) ====================
    playCaseStamp({
      caseTitle = 'القضية OBS-H01 — سر صانع الساعات',
      clues = '12 / 12 دليل',
      accuracy = '96%',
      hints = '1 تلميح',
      rank = 'محقق أول — Master Detective',
      onClose,
    } = {}) {
      const { overlay, close } = this._createOverlay(`
        <div class="ob-stamp-stage" dir="rtl">
          <div class="ob-stamp-dossier">
            <img src="${this.assetRoot}/assets/dossier_cutout.png" alt="">
            <div class="ob-stamp-seal">
              <div class="ob-stamp-seal__main">CASE CLOSED</div>
              <div class="ob-stamp-seal__ar">تم إغلاق القضية</div>
            </div>
          </div>
          <div class="ob-stamp-summary">
            <div style="font-size:1.15rem;font-weight:700;color:#F5E8CF;margin-bottom:8px;">${caseTitle}</div>
            <div style="display:flex;flex-wrap:wrap;gap:14px;justify-content:center;color:#A5B1BE;font-size:0.95rem;margin-bottom:16px;">
              <span>الأدلة: <strong style="color:#F5E8CF">${clues}</strong></span>
              <span>الدقة: <strong style="color:#79CBA8">${accuracy}</strong></span>
              <span>التلميحات: <strong style="color:#F5E8CF">${hints}</strong></span>
              <span>التقييم: <strong style="color:#E7C383">${rank}</strong></span>
            </div>
            <button type="button" class="ob-btn-primary" data-close>إغلاق المعاينة</button>
          </div>
        </div>
      `, onClose);

      const stage = overlay.querySelector('.ob-stamp-stage');
      const dossier = overlay.querySelector('.ob-stamp-dossier');
      const seal = overlay.querySelector('.ob-stamp-seal');
      const summary = overlay.querySelector('.ob-stamp-summary');

      // 1. Paper slide friction + dossier rises into center
      window.setTimeout(() => {
        dossier.classList.add('is-visible');
        this.audio.playSFX('stamp_paper_friction', { cooldownMs: 200, volumeScale: 0.78 });
      }, 140);

      // 2. Rubber stamp slams down + exact micro-shake + impact SFX
      window.setTimeout(() => {
        seal.classList.add('is-stamped');
        stage.classList.add('is-shaking');
        this.audio.playSFX('stamp_rubber_impact', { cooldownMs: 200, volumeScale: 0.92 });
      }, 950);

      // 3. Confirmation chord + investigation result panel
      window.setTimeout(() => {
        summary.classList.add('is-visible');
        this.audio.playSFX('case_closed_confirm', { cooldownMs: 200, volumeScale: 0.85 });
      }, 1520);

      overlay.querySelector('[data-close]').addEventListener('click', close);
    }

    // ==================== 5. OPENING CINEMATIC (VIDEO + SKIP) ====================
    playOpeningCinematic({ onClose } = {}) {
      const { overlay, close } = this._createOverlay(`
        <div class="ob-cinema-modal">
          <button type="button" class="ob-skip-btn" data-skip>تخطي المشهد • SKIP</button>
          <video playsinline controls autoplay src="${this.assetRoot}/video/opening_cinematic.mp4"></video>
        </div>
      `, () => {
        if (onClose) onClose();
      });

      const vid = overlay.querySelector('video');
      const s = this.audio.getState().settings;
      vid.muted = s.muted;
      vid.volume = s.muted ? 0 : s.master;

      const finish = () => {
        vid.pause();
        close();
      };
      overlay.querySelector('[data-skip]').addEventListener('click', finish);
      vid.addEventListener('ended', finish);
    }

    // ==================== 6. THE ARCHIVIST APPEARANCE ====================
    showArchivist({
      message = '«كنت أتوقع وصولك مبكراً.»',
      voiceKey = 'archivist_early',
      onClose,
    } = {}) {
      const { overlay, close } = this._createOverlay(`
        <div class="ob-archivist-stage">
          <img class="ob-archivist-stage__bg" src="${this.assetRoot}/assets/archivist_bg.jpg" alt="">
          <div class="ob-archivist-stage__scrim"></div>
          <button type="button" class="ob-skip-btn" data-close>إغلاق • CLOSE</button>
          <div class="ob-archivist-stage__caption" dir="rtl">
            <div class="ob-archivist-stage__role">THE ARCHIVIST • أمين الأرشيف</div>
            <div class="ob-archivist-stage__line">${message}</div>
          </div>
        </div>
      `, onClose);

      this.audio.playSFX('archivist_appear', { cooldownMs: 300, volumeScale: 0.82 });

      const voiceTimer = window.setTimeout(() => {
        if (voiceKey && overlay.isConnected) {
          this.audio.playVoice(voiceKey);
        }
      }, 550);

      const dismiss = () => {
        clearTimeout(voiceTimer);
        this.audio.stopVoice();
        this.audio.playSFX('archivist_disappear', { cooldownMs: 250, volumeScale: 0.72 });
        close();
      };

      overlay.querySelector('[data-close]').addEventListener('click', dismiss);
      overlay.addEventListener('click', (e) => { if (e.target === overlay) dismiss(); });
    }
  }

  global.ObscuraEffectsEngine = ObscuraEffectsEngine;
})(window);
