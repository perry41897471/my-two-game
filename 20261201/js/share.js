(function (global) {
  'use strict';

  /**
   * 取得乾淨的分享目標網址（HTTPS 線上環境直接使用當前頁面網址，本機 file:// 則讀取 og:url）
   * @param {Document} [doc]
   * @param {Location} [loc]
   */
  function getShareUrl(doc, loc) {
    const locationObj = loc || global.location;
    const documentObj = doc || global.document;

    if (locationObj && (locationObj.protocol === 'https:' || locationObj.protocol === 'http:')) {
      return locationObj.origin + locationObj.pathname;
    }

    if (documentObj) {
      const ogUrlMeta = documentObj.querySelector('meta[property="og:url"]');
      if (ogUrlMeta && ogUrlMeta.getAttribute('content')) {
        return ogUrlMeta.getAttribute('content');
      }
    }

    return 'https://example.com/preconception-quiz/';
  }

  /**
   * 依本局成績組裝 Facebook 分享文案
   * @param {{ score: number, correctCount: number, totalQuestions?: number, rankTitle: string }} summary
   */
  function buildShareQuote(summary) {
    const total = summary.totalQuestions || 4;
    const score = Number.isFinite(summary.score) ? summary.score : 0;
    const correctCount = Number.isFinite(summary.correctCount) ? summary.correctCount : 0;
    const rankTitle = summary.rankTitle || '備孕知識探索者';

    return (
      '我在《孕前健檢大挑戰》4 題快問快答中答對 ' +
      correctCount +
      '/' +
      total +
      ' 題、拿下 ' +
      score +
      ' 分，獲得「' +
      rankTitle +
      '」稱號！快來一起挑戰孕前健康小知識！'
    );
  }

  /**
   * 組裝 Facebook Sharer 連結
   */
  function buildFacebookShareLink(summary, doc, loc) {
    const shareUrl = getShareUrl(doc, loc);
    const quote = buildShareQuote(summary);
    const params = new URLSearchParams({
      u: shareUrl,
      quote: quote
    });
    return 'https://www.facebook.com/sharer/sharer.php?' + params.toString();
  }

  /**
   * 開啟 Facebook 分享視窗（不依賴彈窗回傳狀態，相容手機 Facebook 內建瀏覽器）
   */
  function shareToFacebook(summary) {
    const fbUrl = buildFacebookShareLink(summary);
    const shareQuote = buildShareQuote(summary);
    let opened = null;

    try {
      opened = global.open(fbUrl, '_blank', 'noopener,noreferrer');
    } catch (_err) {
      opened = null;
    }

    if (!opened && global.location) {
      global.location.href = fbUrl;
      return { method: 'redirect', url: fbUrl, quote: shareQuote };
    }

    return { method: 'window', url: fbUrl, quote: shareQuote };
  }

  /**
   * 複製分享文案與連結至剪貼簿
   */
  async function copyShareText(summary) {
    const quote = buildShareQuote(summary);
    const shareUrl = getShareUrl();
    const fullText = quote + '\n' + shareUrl;

    if (global.navigator && global.navigator.clipboard && typeof global.navigator.clipboard.writeText === 'function') {
      try {
        await global.navigator.clipboard.writeText(fullText);
        return true;
      } catch (_err) {
        // 繼續嘗試傳統選取複製備援
      }
    }

    if (global.document) {
      try {
        const textarea = global.document.createElement('textarea');
        textarea.value = fullText;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        global.document.body.appendChild(textarea);
        textarea.select();
        const copied = global.document.execCommand('copy');
        global.document.body.removeChild(textarea);
        return Boolean(copied);
      } catch (_err) {
        return false;
      }
    }

    return false;
  }

  global.PreCheckGame = global.PreCheckGame || {};
  global.PreCheckGame.Share = {
    getShareUrl: getShareUrl,
    buildShareQuote: buildShareQuote,
    buildFacebookShareLink: buildFacebookShareLink,
    shareToFacebook: shareToFacebook,
    copyShareText: copyShareText
  };
})(typeof window !== 'undefined' ? window : globalThis);
