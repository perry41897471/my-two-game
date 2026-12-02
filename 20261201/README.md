# 孕前健檢大挑戰（Preconception Health Quiz）

無伺服器純前端單機架構的輕量機智問答互動小遊戲。單局精選 **4 道孕前健康檢查題目**，結合限時計分、空白鍵暫停防偷看機制、即時「孕前健檢小知識」衛教解析，以及 Facebook 戰績分享卡片。

## 檔案結構

- `index.html`：主頁面結構與 Facebook Open Graph / Twitter 分享卡片標頭設定
- `styles.css`：響應式樣式表（桌機、平板、手機及 Facebook 內建瀏覽器皆適用，確保雙 Logo 安全定位不重疊）
- `js/questions.js`：16 題孕前健檢題庫（涵蓋營養與葉酸、傳染病與疫苗、遺傳與生育諮詢、生活與環境風險）與單局 4 題不重複抽題＋選項亂序模組
- `js/storage.js`：具無痕模式與封鎖儲存環境防呆的本地紀錄管理模組
- `js/sound.js`：Web Audio API 輕量音效模組（支援開關切換）
- `js/engine.js`：遊戲狀態機（`TITLE` / `PLAYING` / `PAUSED` / `FEEDBACK` / `RESULT`）與精準計時／暫停時間補償
- `js/share.js`：Facebook 分享文案組裝與分享導流模組
- `js/input.js`：滑鼠／觸控點擊與空白鍵（Space）暫停防誤觸控制器
- `js/app.js`：畫面渲染與主流程串接
- `assets/og-cover.png`：1200×630 Facebook Open Graph 預覽縮圖
- `1120109-坐月子logo.png`：左上角「臺南市到宅坐月子」Logo
- `公益彩金.png`：右下角「公益彩券 關懷·希望·愛／財政部關心您」Logo

## 操作說明

- **滑鼠／觸控**：點擊「開始遊戲」、選擇作答選項（A–D）、切換暫停／繼續、再玩一次或分享至 Facebook。
- **空白鍵（Space）**：於遊戲作答期間按下可切換暫停／繼續；暫停時會凍結倒數計時並遮蔽題目選項防止偷看，並自動攔截頁面捲動與按鈕重複觸發。

## 部署至 HTTPS 靜態空間與 Facebook 整合步驟

1. 將整個專案資料夾上傳至任一支援 HTTPS 的靜態網站託管平台（如 GitHub Pages、Cloudflare Pages、Netlify 或機關官網靜態空間）。
2. 取得正式 HTTPS 網址後，更新 `index.html` 中的 `<meta property="og:url">` 與 `<meta property="og:image">` 為完整 `https://...` 絕對網址（Facebook 爬蟲要求 `og:image` 為完整 HTTPS URL）。
3. 前往 [Facebook 分享偵錯工具（Sharing Debugger）](https://developers.facebook.com/tools/debug/) 輸入正式網址並點擊「再次抓取」，確認縮圖（1200×630）、標題與簡介預覽正常顯示。
