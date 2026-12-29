# C07 落塊消行｜預覽缺漏與手機操作區

## 根因與範圍

基線 main `c613935e9fe8247b47027376afb4c445c7535a98` 的下一塊供件資料及次序正確；舊 `pieceSvg` 僅給 `viewBox`，直接位於 flex 容器；下一塊 CSS 只有 `width:auto`、`max-width`、`max-height`，沒有確定的固有尺寸，而後續格有明確高度。Linux WebKit 26.5 的 390×844 手機視口實際重現：四題下一塊均為 0×0 CSS px、截圖中沒有任何方塊填色像素。其後續格仍有正常圖形。Chromium 基線並未重現 0×0，故不是權威序列、漏載、亂數或碰撞問題。

| 題材 | 下一塊 | WebKit 舊尺寸／實色像素 | WebKit 新尺寸／實色像素 |
|---|---|---|---|
| C07-1:01 萬形原野 | T | 0×0／0 | 60×40／169 |
| C07-1:20 百幕機城 | L | 0×0／0 | 60×40／161 |
| C07-2:27 有縫城 | I | 0×0／0 | 60×40／224 |
| C07-2:31 千流城 | O | 0×0／0 | 60×40／480 |

數字為截圖 PNG 中相應方塊內部完全吻合既有填色 RGB 的像素數，未把標題、背景及 DOM rect 數量當作圖形可見證據；抗鋸齒邊界不計。兩版本、四題均屬預覽必要資訊缺漏（舊 C）。修復後四題預覽及手機核心區評 A。未重評整體遊戲設計或美術。

## 修正

* 給每個 SVG 明確固有寬、高、aspect ratio、圖形角色；以有界明確 CSS 寬高呈現下一塊及後續，避免 flex 將無固有尺寸的 SVG 折疊。原圖形、色彩、格塊順序不變；保留異寬高比例。
* 由目前權威 `piece.index` 往後取供件，標註供件索引，等待數量與實際隊列一致；最後一塊在盤面時不顯示虛假預覽，結束時顯示未使用數量或供件用完。暫停／重試依既有生命週期呈現。
* 390/375 直向將棋盤及補件列並排，操作鍵緊貼棋盤下方，狀態與進度就近呈現；保留原本手機棋盤尺寸上限，觸控按鈕最小高度 44px，非核心說明在下方。橫向保持並排並精簡預覽高度。
* 唯一正式程式變更為 `src/interaction/challenge/batch5a-a.mjs` 的畫面尺寸、位置和資訊渲染；沒有變更 fixture、reduce、重力、碰撞、轉向、消除、成功判定或離線見證。

## 驗收

* 原測試 `node --test tests/interaction/batch5a-a.test.mjs`：10/10 通過。
* 原版 Chromium 16 組初始預覽與原版 WebKit 4 組初始預覽：`chromium-before.json`、`webkit-before.json`。
* 修後 Chromium 1366×900、390×844 四題各一場，共 8 場成功：逐次檢查實際盤面、預覽索引、順序、截圖像素、等待數、最後一塊、結算、重置、暫停凍結及 blur/focus 背景切換。畫面核心區含棋盤、供件、控制及狀態垂直跨度桌機 387.5–480px、直向 425.6–480.6px，無橫向溢出。詳見 `chromium-after-desktop-portrait.json`。另由獨立複核者在四視口（含 375×667、844×390）完成 16/16 合法成功及 68 組預覽圖形截圖像素證據，見同層 `../independent/c07-browser.json`、`c07-pixels.json`、`c07-pixel-samples.webp`。
* 修後 Linux WebKit 26.5 四個題材初始圖形均可見且順序正確（`webkit-after-initial.json`、四張預覽 PNG）。針對原使用者題材 C07-1:01 完整驗證：I（盤面）→T/I/L 預覽 → I/L → L → 無，損耗及剩餘數正確，4/4 塊合法消去 4 行成功、暫停、背景凍結及重置通過（`webkit-after-sequence.json`、末片/結局/佈局截圖）。因並行瀏覽器負載下 Playwright touch 每次操作可耗 2 秒以上，原測試實際記錄 tick 0→41→79 且自然落定第一片；因此該 WebKit 完整見證使用實際 DOM 按鈕 click 事件（非注入權威狀態），停在暫停時取像素畫面，仍實際經過事件處理、重力及正式結算。此結果不是實體 iPhone 或 Safari 觸控驗收。Chromium 四視口獨立實際操作證據另存。
* 在 Chromium 初次串行長測試的小手機/橫向部分，截圖與逐次 tap 的額外耗時令即時玩法進入終局，未將這些超時列為合格場次；獨立 16/16 正常場次已覆蓋，不更動重力或降低難度掩蓋測試時鐘影響。

重現腳本 `preview.cjs` 需已裝 Playwright 與 pngjs；`BASE` 指向測試中心且無 #，`BASELINE_MODULE` 可指定 Git 基線取出的舊模組，`VIEW` 選 desktop/portrait/small/landscape，`BROWSER=webkit`，`INITIAL_ONLY=1` 僅初始圖形，`DOM_ACTIONS=1` 使用瀏覽器 DOM 按鈕點擊。證據 JSON 未包含或向玩家公開離線見證；見證僅測試程序呼叫 `tools/interaction/batch5a-a-witness.mjs`。實體手機、iOS Safari、真人主觀操作仍未驗。
