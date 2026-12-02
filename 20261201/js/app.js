(function (global) {
  'use strict';

  const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

  function initApp() {
    const doc = global.document;
    const Game = global.PreCheckGame;
    const storage = Game.Storage;
    const sound = Game.createSoundManager(storage.getSoundEnabled());
    const STATES = Game.STATES;

    const els = {
      appShell: doc.getElementById('appShell'),
      screenTitle: doc.getElementById('screenTitle'),
      screenQuiz: doc.getElementById('screenQuiz'),
      screenResult: doc.getElementById('screenResult'),

      soundToggleBtn: doc.getElementById('soundToggleBtn'),
      soundToggleLabel: doc.getElementById('soundToggleLabel'),

      titleBestScore: doc.getElementById('titleBestScore'),
      titleBestCorrect: doc.getElementById('titleBestCorrect'),
      titleGamesPlayed: doc.getElementById('titleGamesPlayed'),
      startGameBtn: doc.getElementById('startGameBtn'),

      questionCounter: doc.getElementById('questionCounter'),
      stepDots: doc.getElementById('stepDots'),
      hudTimerBox: doc.getElementById('hudTimerBox'),
      timerValue: doc.getElementById('timerValue'),
      timerBarFill: doc.getElementById('timerBarFill'),
      currentScore: doc.getElementById('currentScore'),
      pauseBtn: doc.getElementById('pauseBtn'),

      quizBody: doc.getElementById('quizBody'),
      questionCategory: doc.getElementById('questionCategory'),
      questionText: doc.getElementById('questionText'),
      optionsList: doc.getElementById('optionsList'),

      feedbackPanel: doc.getElementById('feedbackPanel'),
      feedbackBanner: doc.getElementById('feedbackBanner'),
      feedbackIcon: doc.getElementById('feedbackIcon'),
      feedbackStatusText: doc.getElementById('feedbackStatusText'),
      feedbackPointsText: doc.getElementById('feedbackPointsText'),
      correctAnswerText: doc.getElementById('correctAnswerText'),
      explanationText: doc.getElementById('explanationText'),
      nextQuestionBtn: doc.getElementById('nextQuestionBtn'),
      nextQuestionBtnLabel: doc.getElementById('nextQuestionBtnLabel'),

      pauseOverlay: doc.getElementById('pauseOverlay'),
      resumeGameBtn: doc.getElementById('resumeGameBtn'),
      quitToTitleBtn: doc.getElementById('quitToTitleBtn'),

      newRecordBadge: doc.getElementById('newRecordBadge'),
      resultRankTitle: doc.getElementById('resultRankTitle'),
      resultRankDesc: doc.getElementById('resultRankDesc'),
      resultTotalScore: doc.getElementById('resultTotalScore'),
      resultCorrectCount: doc.getElementById('resultCorrectCount'),
      resultAccuracyText: doc.getElementById('resultAccuracyText'),
      resultBestScore: doc.getElementById('resultBestScore'),
      reviewDetails: doc.getElementById('reviewDetails'),
      reviewList: doc.getElementById('reviewList'),
      playAgainBtn: doc.getElementById('playAgainBtn'),
      shareFacebookBtn: doc.getElementById('shareFacebookBtn'),
      copyShareBtn: doc.getElementById('copyShareBtn'),
      backToTitleBtn: doc.getElementById('backToTitleBtn'),

      toastMsg: doc.getElementById('toastMsg')
    };

    let timerHandle = null;
    let toastTimer = null;
    let lastResultMeta = { isNewBestScore: false, stats: storage.getStats() };

    function showToast(message) {
      if (!els.toastMsg) return;
      els.toastMsg.textContent = message;
      els.toastMsg.hidden = false;
      if (toastTimer) {
        global.clearTimeout(toastTimer);
      }
      toastTimer = global.setTimeout(function () {
        els.toastMsg.hidden = true;
      }, 2800);
    }

    function updateSoundButton() {
      const enabled = sound.isEnabled();
      const iconEl = els.soundToggleBtn ? els.soundToggleBtn.querySelector('.pill-icon') : null;
      if (iconEl) {
        iconEl.textContent = enabled ? '🔊' : '🔇';
      }
      if (els.soundToggleLabel) {
        els.soundToggleLabel.textContent = enabled ? '音效：開' : '音效：關';
      }
      if (els.soundToggleBtn) {
        els.soundToggleBtn.setAttribute('aria-pressed', String(enabled));
      }
    }

    function renderTitleStats() {
      const stats = storage.getStats();
      els.titleBestScore.textContent = stats.bestScore.toLocaleString('zh-TW');
      els.titleBestCorrect.textContent = String(stats.bestCorrectCount);
      els.titleGamesPlayed.textContent = String(stats.gamesPlayed);
    }

    function updateTimerDisplay(remainingMs, timeLimitMs) {
      const safeRemaining = Math.max(0, remainingMs);
      const ratio = Math.max(0, Math.min(1, safeRemaining / timeLimitMs));
      const secondsText = (safeRemaining / 1000).toFixed(1);
      const isUrgent = safeRemaining <= 5000;

      els.timerValue.textContent = secondsText;
      els.timerBarFill.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
      els.hudTimerBox.classList.toggle('is-urgent', isUrgent);
      els.timerBarFill.classList.toggle('is-urgent', isUrgent);
    }

    function stopTimerLoop() {
      if (timerHandle !== null) {
        global.clearInterval(timerHandle);
        timerHandle = null;
      }
    }

    function startTimerLoop(engine) {
      stopTimerLoop();
      timerHandle = global.setInterval(function () {
        if (engine.getState() !== STATES.PLAYING) {
          return;
        }
        const remainingMs = engine.getRemainingMs();
        updateTimerDisplay(remainingMs, Game.TIME_LIMIT_MS);
        if (remainingMs <= 0) {
          engine.handleTimeout();
        }
      }, 50);
    }

    function renderStepDots(snapshot) {
      const dots = els.stepDots.children;
      for (let i = 0; i < dots.length; i += 1) {
        const dot = dots[i];
        dot.className = 'step-dot';
        const record = snapshot.history[i];
        if (record) {
          dot.classList.add(record.isCorrect ? 'is-correct' : 'is-wrong');
        } else if (i === snapshot.currentIndex && snapshot.state !== STATES.RESULT) {
          dot.classList.add('is-current');
        }
      }
    }

    function renderQuestionOptions(question) {
      els.optionsList.innerHTML = '';
      if (!question) return;

      question.options.forEach(function (optionText, index) {
        const btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'option-btn';
        btn.setAttribute('data-option-index', String(index));

        const letterSpan = doc.createElement('span');
        letterSpan.className = 'option-letter';
        letterSpan.textContent = OPTION_LETTERS[index] || String(index + 1);

        const labelSpan = doc.createElement('span');
        labelSpan.className = 'option-label';
        labelSpan.textContent = optionText;

        btn.appendChild(letterSpan);
        btn.appendChild(labelSpan);
        els.optionsList.appendChild(btn);
      });
    }

    function setOptionButtonsDisabled(disabled) {
      const buttons = els.optionsList.querySelectorAll('button');
      buttons.forEach(function (btn) {
        btn.disabled = disabled;
      });
    }

    function renderFeedback(snapshot) {
      const fb = snapshot.lastFeedback;
      if (!fb) return;

      els.feedbackBanner.className = 'feedback-banner ' + (fb.isCorrect ? 'is-correct' : 'is-wrong');
      els.feedbackIcon.textContent = fb.isCorrect ? '✓' : fb.isTimeout ? '⏱' : '✕';

      if (fb.isCorrect) {
        els.feedbackStatusText.textContent = '答對了！觀念超棒';
        els.feedbackPointsText.textContent = '+' + fb.earnedPoints + ' 分（含時間獎勵）';
      } else if (fb.isTimeout) {
        els.feedbackStatusText.textContent = '作答時間到！';
        els.feedbackPointsText.textContent = '+0 分';
      } else {
        els.feedbackStatusText.textContent = '答錯了，再接再厲！';
        els.feedbackPointsText.textContent = '+0 分';
      }

      els.correctAnswerText.textContent = fb.correctText;
      els.explanationText.textContent = fb.explanation;
      els.nextQuestionBtnLabel.textContent = fb.isLastQuestion ? '查看結算成績' : '下一題';
    }

    function renderResult(snapshot) {
      const stats = lastResultMeta.stats || storage.getStats();
      const accuracy = Math.round((snapshot.correctCount / snapshot.totalQuestions) * 100);

      els.newRecordBadge.hidden = !lastResultMeta.isNewBestScore;
      els.resultRankTitle.textContent = snapshot.rank.title;
      els.resultRankDesc.textContent = snapshot.rank.desc;
      els.resultTotalScore.textContent = snapshot.score.toLocaleString('zh-TW');
      els.resultCorrectCount.textContent = String(snapshot.correctCount);
      els.resultAccuracyText.textContent = '正確率 ' + accuracy + '%';
      els.resultBestScore.textContent = stats.bestScore.toLocaleString('zh-TW');

      els.reviewDetails.open = false;
      els.reviewList.innerHTML = '';
      snapshot.history.forEach(function (item, idx) {
        const li = doc.createElement('li');
        li.className = 'review-item ' + (item.isCorrect ? 'is-correct' : 'is-wrong');

        const titleDiv = doc.createElement('div');
        titleDiv.className = 'review-item-title';
        titleDiv.textContent =
          '第 ' + (idx + 1) + ' 題（' + item.category + '）：' + (item.isCorrect ? '✓ 答對' : item.isTimeout ? '⏱ 超時' : '✕ 答錯');

        const qDiv = doc.createElement('div');
        qDiv.textContent = item.question;

        const metaDiv = doc.createElement('div');
        metaDiv.className = 'review-item-meta';
        metaDiv.textContent = '正確答案：' + item.correctText;

        li.appendChild(titleDiv);
        li.appendChild(qDiv);
        li.appendChild(metaDiv);
        els.reviewList.appendChild(li);
      });
    }

    function render(snapshot, eventName) {
      els.appShell.setAttribute('data-state', snapshot.state);

      if (snapshot.state === STATES.TITLE) {
        stopTimerLoop();
        renderTitleStats();
        els.screenTitle.hidden = false;
        els.screenQuiz.hidden = true;
        els.screenResult.hidden = true;
        els.pauseOverlay.hidden = true;
        return;
      }

      if (snapshot.state === STATES.RESULT) {
        stopTimerLoop();
        els.screenTitle.hidden = true;
        els.screenQuiz.hidden = true;
        els.screenResult.hidden = false;
        els.pauseOverlay.hidden = true;
        renderResult(snapshot);
        return;
      }

      // PLAYING / PAUSED / FEEDBACK 共用 screenQuiz
      els.screenTitle.hidden = true;
      els.screenQuiz.hidden = false;
      els.screenResult.hidden = true;

      els.questionCounter.textContent = '第 ' + snapshot.questionNumber + ' / ' + snapshot.totalQuestions + ' 題';
      els.currentScore.textContent = snapshot.score.toLocaleString('zh-TW');
      renderStepDots(snapshot);
      updateTimerDisplay(snapshot.remainingMs, snapshot.timeLimitMs);

      if (snapshot.state === STATES.PLAYING) {
        els.quizBody.hidden = false;
        els.quizBody.classList.remove('is-concealed');
        els.feedbackPanel.hidden = true;
        els.pauseOverlay.hidden = true;
        els.pauseBtn.disabled = false;

        if (eventName === 'GAME_STARTED' || eventName === 'NEXT_QUESTION') {
          if (snapshot.currentQuestion) {
            els.questionCategory.textContent = snapshot.currentQuestion.category;
            els.questionText.textContent = snapshot.currentQuestion.question;
            renderQuestionOptions(snapshot.currentQuestion);
          }
        } else {
          setOptionButtonsDisabled(false);
        }
        startTimerLoop(engine);
        return;
      }

      if (snapshot.state === STATES.PAUSED) {
        stopTimerLoop();
        els.quizBody.hidden = false;
        els.quizBody.classList.add('is-concealed');
        els.feedbackPanel.hidden = true;
        els.pauseOverlay.hidden = false;
        els.pauseBtn.disabled = true;
        setOptionButtonsDisabled(true);
        return;
      }

      if (snapshot.state === STATES.FEEDBACK) {
        stopTimerLoop();
        els.quizBody.hidden = true;
        els.quizBody.classList.remove('is-concealed');
        els.pauseOverlay.hidden = true;
        els.pauseBtn.disabled = true;
        els.feedbackPanel.hidden = false;
        renderFeedback(snapshot);
      }
    }

    const engine = Game.createGameEngine({
      onChange: function (snapshot, eventName) {
        if (eventName === 'GAME_STARTED' || eventName === 'NEXT_QUESTION') {
          sound.playClick();
        } else if (eventName === 'PAUSED') {
          sound.playPause();
        } else if (eventName === 'RESUMED') {
          sound.playResume();
        } else if (eventName === 'ANSWER_CORRECT') {
          sound.playCorrect();
        } else if (eventName === 'ANSWER_WRONG' || eventName === 'TIMEOUT') {
          sound.playWrong();
        } else if (eventName === 'GAME_FINISHED') {
          lastResultMeta = storage.saveRoundResult(snapshot.score, snapshot.correctCount);
          sound.playFinish(snapshot.correctCount);
        }

        render(snapshot, eventName);
      }
    });

    Game.createInputController({
      engine: engine,
      elements: els,
      callbacks: {
        onStart: function () {
          engine.startGame();
        },
        onPlayAgain: function () {
          engine.startGame();
        },
        onReturnTitle: function () {
          sound.playClick();
          engine.returnToTitle();
        },
        onToggleSound: function () {
          const next = storage.setSoundEnabled(!sound.isEnabled());
          sound.setEnabled(next);
          updateSoundButton();
          if (next) {
            sound.playClick();
          }
        },
        onShareFacebook: function () {
          const snap = engine.getSnapshot();
          sound.playClick();
          Game.Share.shareToFacebook({
            score: snap.score,
            correctCount: snap.correctCount,
            totalQuestions: snap.totalQuestions,
            rankTitle: snap.rank.title
          });
        },
        onCopyShare: async function () {
          const snap = engine.getSnapshot();
          sound.playClick();
          const ok = await Game.Share.copyShareText({
            score: snap.score,
            correctCount: snap.correctCount,
            totalQuestions: snap.totalQuestions,
            rankTitle: snap.rank.title
          });
          showToast(ok ? '已複製戰績分享文案，可直接貼到 Facebook 或 LINE！' : '複製失敗，請手動選取分享。');
        }
      }
    });

    // 暴露唯讀與測試輔助介面（不影響正常遊玩）
    Game.activeEngine = engine;

    updateSoundButton();
    render(engine.getSnapshot(), 'INIT');
  }

  if (global.document) {
    if (global.document.readyState === 'loading') {
      global.document.addEventListener('DOMContentLoaded', initApp);
    } else {
      initApp();
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
