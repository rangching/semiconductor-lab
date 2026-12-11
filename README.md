# 半導體實驗室從零開始：量測、元件與 AI 營運大腦：學習網頁

純靜態網頁（GitHub Pages）。內容在 `content.js`，影片連結在 `videos.js`（由流水線自動回寫）。

- 互動圖的計算核心：`interactive/physics.js`（瀏覽器 `window.Physics`，也可 `require` 給 node）
- 互動圖：`interactive/widgets.js`；數值測試：`node interactive/test_physics.js`
- 照片：`figs/`（已去 EXIF）。資料許可：只放通用原理、教科書層級知識與虛構假資料，實驗室實際資料用「資料整理中」占位卡。

本機預覽：`python3 -m http.server 8205`
