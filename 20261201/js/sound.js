(function (global) {
  'use strict';

  /**
   * 輕量級 Web Audio API 音效合成器（無外部音檔依賴，離線或受限環境下皆安全無誤）
   */
  function createSoundManager(initialEnabled) {
    let enabled = initialEnabled !== false;
    let audioCtx = null;

    function getContext() {
      if (!enabled) {
        return null;
      }
      try {
        const AudioCtx = global.AudioContext || global.webkitAudioContext;
        if (!AudioCtx) {
          return null;
        }
        if (!audioCtx) {
          audioCtx = new AudioCtx();
        }
        if (audioCtx.state === 'suspended') {
          audioCtx.resume().catch(function () {});
        }
        return audioCtx;
      } catch (_err) {
        return null;
      }
    }

    function playTone(freq, durationSec, type, startOffsetSec, peakGain) {
      const ctx = getContext();
      if (!ctx) {
        return;
      }
      try {
        const now = ctx.currentTime + (startOffsetSec || 0);
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type || 'sine';
        osc.frequency.setValueAtTime(freq, now);

        const maxGain = peakGain || 0.08;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(maxGain, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + durationSec + 0.02);
      } catch (_err) {
        // 忽略受限瀏覽器音效錯誤
      }
    }

    function setEnabled(nextEnabled) {
      enabled = Boolean(nextEnabled);
    }

    function isEnabled() {
      return enabled;
    }

    function playClick() {
      playTone(540, 0.06, 'sine', 0, 0.05);
    }

    function playCorrect() {
      playTone(523.25, 0.12, 'triangle', 0, 0.09);
      playTone(659.25, 0.14, 'triangle', 0.08, 0.09);
      playTone(783.99, 0.2, 'triangle', 0.16, 0.09);
    }

    function playWrong() {
      playTone(310, 0.14, 'sawtooth', 0, 0.05);
      playTone(240, 0.22, 'sawtooth', 0.11, 0.05);
    }

    function playPause() {
      playTone(440, 0.09, 'sine', 0, 0.05);
      playTone(330, 0.12, 'sine', 0.07, 0.05);
    }

    function playResume() {
      playTone(330, 0.09, 'sine', 0, 0.05);
      playTone(440, 0.12, 'sine', 0.07, 0.05);
    }

    function playFinish(correctCount) {
      if (correctCount >= 3) {
        playTone(523.25, 0.12, 'triangle', 0, 0.08);
        playTone(659.25, 0.12, 'triangle', 0.1, 0.08);
        playTone(783.99, 0.14, 'triangle', 0.2, 0.08);
        playTone(1046.5, 0.3, 'triangle', 0.31, 0.09);
      } else {
        playTone(440, 0.14, 'triangle', 0, 0.07);
        playTone(523.25, 0.24, 'triangle', 0.12, 0.07);
      }
    }

    return {
      setEnabled: setEnabled,
      isEnabled: isEnabled,
      playClick: playClick,
      playCorrect: playCorrect,
      playWrong: playWrong,
      playPause: playPause,
      playResume: playResume,
      playFinish: playFinish
    };
  }

  global.PreCheckGame = global.PreCheckGame || {};
  global.PreCheckGame.createSoundManager = createSoundManager;
})(typeof window !== 'undefined' ? window : globalThis);
