(function (global) {
  'use strict';

  const STATES = Object.freeze({
    TITLE: 'TITLE',
    PLAYING: 'PLAYING',
    PAUSED: 'PAUSED',
    FEEDBACK: 'FEEDBACK',
    RESULT: 'RESULT'
  });

  const QUESTIONS_PER_GAME = 4;
  const TIME_LIMIT_MS = 20000;
  const BASE_SCORE = 150;
  const MAX_TIME_BONUS = 100;

  /**
   * 依答對題數評定備孕健檢稱號
   * @param {number} correctCount
   * @returns {{ title: string, desc: string }}
   */
  function getRankProfile(correctCount) {
    if (correctCount >= 4) {
      return {
        title: '金牌備孕達人',
        desc: '太棒了！你對孕前健檢、葉酸營養、疫苗防護與福利資源掌握得滴水不漏，是滿分級神隊友！'
      };
    }
    if (correctCount === 3) {
      return {
        title: '孕前健檢優等生',
        desc: '觀念相當紮實！只要再多留意一點小細節，就能以最佳狀態迎接健康新生命。'
      };
    }
    if (correctCount === 2) {
      return {
        title: '幸福備孕見習生',
        desc: '已經建立不錯的備孕概念囉！再挑戰一次複習衛教重點，離滿分達人更進一步！'
      };
    }
    return {
      title: '備孕知識探索者',
      desc: '每一次作答都是認識孕前健康的重要一步！歡迎再玩一局，把實用衛教小知識帶回家。'
    };
  }

  /**
   * 建立遊戲引擎狀態機（不直接依賴 DOM，可獨立進行單元測試）
   * @param {{ drawQuestions?: Function, nowFn?: () => number, onChange?: (snapshot: any, event: string) => void }} [options]
   */
  function createGameEngine(options) {
    const opts = options || {};
    const drawQuestionsFn =
      typeof opts.drawQuestions === 'function'
        ? opts.drawQuestions
        : function (count) {
            return global.PreCheckGame.Questions.drawQuizQuestions(count);
          };
    const nowFn =
      typeof opts.nowFn === 'function'
        ? opts.nowFn
        : function () {
            return typeof performance !== 'undefined' && typeof performance.now === 'function'
              ? performance.now()
              : Date.now();
          };
    const onChange = typeof opts.onChange === 'function' ? opts.onChange : function () {};

    let state = STATES.TITLE;
    let questions = [];
    let currentIndex = 0;
    let score = 0;
    let correctCount = 0;
    let history = [];
    let lastFeedback = null;

    let questionStartedAt = 0;
    let totalPausedMs = 0;
    let pauseStartedAt = null;
    let frozenRemainingMs = TIME_LIMIT_MS;

    function getRemainingMs() {
      if (state === STATES.PLAYING) {
        const elapsed = nowFn() - questionStartedAt - totalPausedMs;
        return Math.max(0, TIME_LIMIT_MS - elapsed);
      }
      if (state === STATES.PAUSED) {
        const elapsedAtPause = pauseStartedAt - questionStartedAt - totalPausedMs;
        return Math.max(0, TIME_LIMIT_MS - elapsedAtPause);
      }
      return frozenRemainingMs;
    }

    function getSnapshot() {
      const currentQuestion = questions[currentIndex] || null;
      return {
        state: state,
        totalQuestions: QUESTIONS_PER_GAME,
        currentIndex: currentIndex,
        questionNumber: Math.min(currentIndex + 1, QUESTIONS_PER_GAME),
        currentQuestion: currentQuestion,
        score: score,
        correctCount: correctCount,
        remainingMs: getRemainingMs(),
        timeLimitMs: TIME_LIMIT_MS,
        history: history.slice(),
        lastFeedback: lastFeedback,
        rank: getRankProfile(correctCount)
      };
    }

    function notify(eventName) {
      onChange(getSnapshot(), eventName);
    }

    function beginQuestionTimer() {
      questionStartedAt = nowFn();
      totalPausedMs = 0;
      pauseStartedAt = null;
      frozenRemainingMs = TIME_LIMIT_MS;
    }

    /**
     * 開始全新一局 4 題挑戰（可從 TITLE 或 RESULT 進入）
     */
    function startGame() {
      questions = drawQuestionsFn(QUESTIONS_PER_GAME);
      currentIndex = 0;
      score = 0;
      correctCount = 0;
      history = [];
      lastFeedback = null;
      state = STATES.PLAYING;
      beginQuestionTimer();
      notify('GAME_STARTED');
      return getSnapshot();
    }

    /**
     * 僅允許在 PLAYING <-> PAUSED 之間切換，避免於其他畫面誤觸
     */
    function togglePause() {
      if (state === STATES.PLAYING) {
        pauseStartedAt = nowFn();
        frozenRemainingMs = Math.max(0, TIME_LIMIT_MS - (pauseStartedAt - questionStartedAt - totalPausedMs));
        state = STATES.PAUSED;
        notify('PAUSED');
        return true;
      }
      if (state === STATES.PAUSED) {
        const resumedAt = nowFn();
        if (pauseStartedAt !== null) {
          totalPausedMs += Math.max(0, resumedAt - pauseStartedAt);
        }
        pauseStartedAt = null;
        state = STATES.PLAYING;
        notify('RESUMED');
        return true;
      }
      return false;
    }

    function recordFeedback(selectedIndex, isTimeout) {
      const q = questions[currentIndex];
      const remainingMs = getRemainingMs();
      frozenRemainingMs = remainingMs;

      const isCorrect = !isTimeout && selectedIndex === q.correctIndex;
      let earnedPoints = 0;
      if (isCorrect) {
        const timeBonus = Math.round((remainingMs / TIME_LIMIT_MS) * MAX_TIME_BONUS);
        earnedPoints = BASE_SCORE + timeBonus;
        score += earnedPoints;
        correctCount += 1;
      }

      lastFeedback = {
        questionId: q.id,
        category: q.category,
        question: q.question,
        options: q.options.slice(),
        selectedIndex: selectedIndex,
        correctIndex: q.correctIndex,
        correctText: q.options[q.correctIndex],
        explanation: q.explanation,
        isCorrect: isCorrect,
        isTimeout: Boolean(isTimeout),
        earnedPoints: earnedPoints,
        remainingMs: remainingMs,
        isLastQuestion: currentIndex >= QUESTIONS_PER_GAME - 1
      };

      history.push(lastFeedback);
      state = STATES.FEEDBACK;
      notify(isTimeout ? 'TIMEOUT' : isCorrect ? 'ANSWER_CORRECT' : 'ANSWER_WRONG');
      return lastFeedback;
    }

    /**
     * 提交選項答案（僅在 PLAYING 狀態放行）
     * @param {number} optionIndex
     */
    function submitAnswer(optionIndex) {
      if (state !== STATES.PLAYING) {
        return null;
      }
      const q = questions[currentIndex];
      if (!q || !Number.isInteger(optionIndex) || optionIndex < 0 || optionIndex >= q.options.length) {
        return null;
      }
      return recordFeedback(optionIndex, false);
    }

    /**
     * 題目倒數結束（僅在 PLAYING 且剩餘時間歸零時觸發）
     */
    function handleTimeout() {
      if (state !== STATES.PLAYING) {
        return null;
      }
      if (getRemainingMs() > 0) {
        return null;
      }
      return recordFeedback(-1, true);
    }

    /**
     * 從 FEEDBACK 推進至下一題，或於第 4 題完成後進入結算畫面
     */
    function nextStep() {
      if (state !== STATES.FEEDBACK) {
        return getSnapshot();
      }
      if (currentIndex >= QUESTIONS_PER_GAME - 1) {
        state = STATES.RESULT;
        notify('GAME_FINISHED');
        return getSnapshot();
      }
      currentIndex += 1;
      lastFeedback = null;
      state = STATES.PLAYING;
      beginQuestionTimer();
      notify('NEXT_QUESTION');
      return getSnapshot();
    }

    /**
     * 返回主畫面
     */
    function returnToTitle() {
      state = STATES.TITLE;
      questions = [];
      currentIndex = 0;
      score = 0;
      correctCount = 0;
      history = [];
      lastFeedback = null;
      pauseStartedAt = null;
      totalPausedMs = 0;
      frozenRemainingMs = TIME_LIMIT_MS;
      notify('RETURN_TITLE');
      return getSnapshot();
    }

    return {
      STATES: STATES,
      getState: function () {
        return state;
      },
      getRemainingMs: getRemainingMs,
      getSnapshot: getSnapshot,
      startGame: startGame,
      togglePause: togglePause,
      submitAnswer: submitAnswer,
      handleTimeout: handleTimeout,
      nextStep: nextStep,
      returnToTitle: returnToTitle
    };
  }

  global.PreCheckGame = global.PreCheckGame || {};
  global.PreCheckGame.STATES = STATES;
  global.PreCheckGame.QUESTIONS_PER_GAME = QUESTIONS_PER_GAME;
  global.PreCheckGame.TIME_LIMIT_MS = TIME_LIMIT_MS;
  global.PreCheckGame.getRankProfile = getRankProfile;
  global.PreCheckGame.createGameEngine = createGameEngine;
})(typeof window !== 'undefined' ? window : globalThis);
