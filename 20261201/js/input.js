(function (global) {
  'use strict';

  function isSpaceKey(event) {
    return event.code === 'Space' || event.key === ' ' || event.key === 'Spacebar';
  }

  function blurActiveControl(doc) {
    if (doc && doc.activeElement && typeof doc.activeElement.blur === 'function') {
      doc.activeElement.blur();
    }
  }

  /**
   * 綁定滑鼠點擊與空白鍵控制模組
   * @param {{ engine: any, elements: Record<string, HTMLElement | null>, callbacks: Record<string, Function>, doc?: Document }} config
   */
  function createInputController(config) {
    const engine = config.engine;
    const els = config.elements;
    const callbacks = config.callbacks || {};
    const doc = config.doc || global.document;
    const STATES = engine.STATES;

    function bindClick(el, handler) {
      if (!el || typeof handler !== 'function') {
        return;
      }
      el.addEventListener('click', function (event) {
        // 滑鼠或觸控點擊後移除焦點殘留，避免後續按空白鍵誤觸按鈕重複執行
        if (event.detail > 0 && typeof el.blur === 'function') {
          el.blur();
        }
        handler(event);
      });
    }

    bindClick(els.startGameBtn, function () {
      if (callbacks.onStart) callbacks.onStart();
    });

    bindClick(els.pauseBtn, function () {
      if (engine.getState() === STATES.PLAYING || engine.getState() === STATES.PAUSED) {
        engine.togglePause();
      }
    });

    bindClick(els.resumeGameBtn, function () {
      if (engine.getState() === STATES.PAUSED) {
        engine.togglePause();
      }
    });

    bindClick(els.quitToTitleBtn, function () {
      if (callbacks.onReturnTitle) callbacks.onReturnTitle();
    });

    bindClick(els.nextQuestionBtn, function () {
      if (engine.getState() === STATES.FEEDBACK) {
        engine.nextStep();
      }
    });

    bindClick(els.playAgainBtn, function () {
      if (callbacks.onPlayAgain) callbacks.onPlayAgain();
    });

    bindClick(els.backToTitleBtn, function () {
      if (callbacks.onReturnTitle) callbacks.onReturnTitle();
    });

    bindClick(els.soundToggleBtn, function () {
      if (callbacks.onToggleSound) callbacks.onToggleSound();
    });

    bindClick(els.shareFacebookBtn, function () {
      if (callbacks.onShareFacebook) callbacks.onShareFacebook();
    });

    bindClick(els.copyShareBtn, function () {
      if (callbacks.onCopyShare) callbacks.onCopyShare();
    });

    // 使用事件委派處理動態選項按鈕點擊
    if (els.optionsList) {
      els.optionsList.addEventListener('click', function (event) {
        const target = event.target instanceof Element ? event.target.closest('[data-option-index]') : null;
        if (!target || target.disabled) {
          return;
        }
        if (event.detail > 0 && typeof target.blur === 'function') {
          target.blur();
        }
        if (engine.getState() !== STATES.PLAYING) {
          return;
        }
        const index = Number(target.getAttribute('data-option-index'));
        if (Number.isInteger(index)) {
          engine.submitAnswer(index);
        }
      });
    }

    function handleKeyDown(event) {
      if (!isSpaceKey(event)) {
        return;
      }
      const currentState = engine.getState();
      if (currentState !== STATES.PLAYING && currentState !== STATES.PAUSED) {
        // 非遊戲進行或暫停狀態時不進行狀態切換；但若焦點在一般頁面空白處也阻止意外捲動
        if (
          doc &&
          doc.activeElement &&
          doc.activeElement.tagName !== 'BUTTON' &&
          doc.activeElement.tagName !== 'SUMMARY' &&
          doc.activeElement.tagName !== 'A'
        ) {
          event.preventDefault();
        }
        return;
      }

      event.preventDefault();
      event.stopPropagation();

      if (event.repeat) {
        return;
      }

      blurActiveControl(doc);
      engine.togglePause();
    }

    if (doc) {
      doc.addEventListener('keydown', handleKeyDown, { passive: false });
    }

    return {
      destroy: function () {
        if (doc) {
          doc.removeEventListener('keydown', handleKeyDown);
        }
      }
    };
  }

  global.PreCheckGame = global.PreCheckGame || {};
  global.PreCheckGame.createInputController = createInputController;
})(typeof window !== 'undefined' ? window : globalThis);
