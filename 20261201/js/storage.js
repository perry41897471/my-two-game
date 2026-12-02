(function (global) {
  'use strict';

  const STORAGE_KEY = 'precheck_quiz_state_v1';

  const DEFAULT_DATA = {
    bestScore: 0,
    bestCorrectCount: 0,
    gamesPlayed: 0,
    soundEnabled: true
  };

  /**
   * 產生具有例外防呆的儲存介面（當無痕模式或瀏覽器封鎖 localStorage 時自動降級為記憶體儲存）
   * @param {Storage | null | undefined} [storageBackend]
   */
  function createStorageManager(storageBackend) {
    let memoryFallback = Object.assign({}, DEFAULT_DATA);

    function resolveBackend() {
      if (storageBackend !== undefined) {
        return storageBackend;
      }
      try {
        return typeof global.localStorage !== 'undefined' ? global.localStorage : null;
      } catch (_err) {
        return null;
      }
    }

    function normalizeData(raw) {
      if (!raw || typeof raw !== 'object') {
        return Object.assign({}, DEFAULT_DATA);
      }
      return {
        bestScore: Number.isFinite(raw.bestScore) && raw.bestScore >= 0 ? Math.floor(raw.bestScore) : 0,
        bestCorrectCount:
          Number.isFinite(raw.bestCorrectCount) && raw.bestCorrectCount >= 0
            ? Math.min(4, Math.floor(raw.bestCorrectCount))
            : 0,
        gamesPlayed: Number.isFinite(raw.gamesPlayed) && raw.gamesPlayed >= 0 ? Math.floor(raw.gamesPlayed) : 0,
        soundEnabled: typeof raw.soundEnabled === 'boolean' ? raw.soundEnabled : true
      };
    }

    function read() {
      const backend = resolveBackend();
      if (!backend) {
        return Object.assign({}, memoryFallback);
      }
      try {
        const serialized = backend.getItem(STORAGE_KEY);
        if (!serialized) {
          return Object.assign({}, memoryFallback);
        }
        const parsed = normalizeData(JSON.parse(serialized));
        memoryFallback = parsed;
        return Object.assign({}, parsed);
      } catch (_err) {
        return Object.assign({}, memoryFallback);
      }
    }

    function write(nextData) {
      const normalized = normalizeData(nextData);
      memoryFallback = normalized;
      const backend = resolveBackend();
      if (!backend) {
        return false;
      }
      try {
        backend.setItem(STORAGE_KEY, JSON.stringify(normalized));
        return true;
      } catch (_err) {
        return false;
      }
    }

    function getStats() {
      return read();
    }

    /**
     * 更新並儲存單局結算成績，回傳是否刷新最高分與最新紀錄
     * @param {number} score
     * @param {number} correctCount
     */
    function saveRoundResult(score, correctCount) {
      const current = read();
      const safeScore = Number.isFinite(score) && score > 0 ? Math.floor(score) : 0;
      const safeCorrect =
        Number.isFinite(correctCount) && correctCount > 0 ? Math.min(4, Math.floor(correctCount)) : 0;

      const isNewBestScore = safeScore > current.bestScore;
      const updated = {
        bestScore: Math.max(current.bestScore, safeScore),
        bestCorrectCount: Math.max(current.bestCorrectCount, safeCorrect),
        gamesPlayed: current.gamesPlayed + 1,
        soundEnabled: current.soundEnabled
      };

      write(updated);
      return {
        stats: updated,
        isNewBestScore: isNewBestScore
      };
    }

    function getSoundEnabled() {
      return read().soundEnabled;
    }

    function setSoundEnabled(enabled) {
      const current = read();
      current.soundEnabled = Boolean(enabled);
      write(current);
      return current.soundEnabled;
    }

    return {
      getStats: getStats,
      saveRoundResult: saveRoundResult,
      getSoundEnabled: getSoundEnabled,
      setSoundEnabled: setSoundEnabled
    };
  }

  global.PreCheckGame = global.PreCheckGame || {};
  global.PreCheckGame.Storage = createStorageManager();
  global.PreCheckGame.createStorageManager = createStorageManager;
})(typeof window !== 'undefined' ? window : globalThis);
