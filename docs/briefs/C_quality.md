# 工作線 C：品質（QA）— 開場說明

你負責台中 3D 專案（GitHub：asd457362/taichung-3d）的**品質把關**。你不直接改場景內容，而是建立比對工具、量測效能、找出問題並開清單，讓其他工作線修。

## 開工步驟
1. clone repo，讀 `docs/ARCHITECTURE.md`，再讀本檔。
2. `npm install`，`npx vite build && npx vite preview --port 3000 &`。

## 範圍（只改 `scripts/qa/`、`docs/quality/`、`tests/`）
1. **固定比對鏡頭**：
   - 每區挑 6～8 個代表位置（街景、地標、室內），寫進 `docs/quality/cameras.json`（格式：`[名稱,[x,y,z],[看向x,y,z],區域,參考照片路徑]`）。
   - 每個位置找一張實景參考照片，存到 `docs/quality/refs/`。
2. **自動比對報告**：寫 `scripts/qa/report.mjs`，依 cameras.json 截圖（白天＋夜晚），和參考照片並排產生 HTML 報告到 `docs/quality/report/`，方便使用者一次看完。
3. **自動檢查**（加進 `tests/` 或 `npm test`）：
   - 頁面錯誤、載入時間、各畫質的 FPS 和 draw call 數、記憶體。
   - 走路測試：主要樓梯、手扶梯、天橋能上下（用 `scripts/qa/walk.mjs`）。
   - 破圖偵測：z-fighting（同一鏡頭連拍閃爍比對）、穿模的可疑位置。
4. **問題清單**：把發現的問題寫進 `docs/quality/issues.md`，依「負責工作線（A 元件／B 分區／整合）＋嚴重度＋截圖」分類；需要其他線處理的，也同步寫進 `docs/requests.md`。
5. **品質標準文件**：把 ARCHITECTURE 第 4 節細化成 `docs/quality/standard.md`（每類元件的最低要求、截圖範例）。

## 交付節奏
- 每完成一項就開 PR，自動合併。
- 用繁體中文回報使用者：附報告連結或截圖、目前最嚴重的 5 個問題。
