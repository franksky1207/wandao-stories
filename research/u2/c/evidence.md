# U2 C｜可重現證據與界線

環境：2027-01-02，遊戲main基準da65e455，所有頁面在本機HTTP、Playwright真Chromium 151；窄屏/手機是模擬viewport，不是實體iPhone。現行遊戲唯讀；隔離瀏覽器/資料庫、頁面context與server都關閉，未部署。不下載外部美術或音訊，未執行外部不可信程式。本研究也未驗真人操作耗時、實際美感偏好、發熱、長期留存或正式題庫難度。

## 研究腳本（由專案根目錄執行，按自己的實際研究目錄調整）

需有Node 及Playwright、相容 Chromium 執行檔；不要求新安裝。以本地參考遊戲checkout為根，指定環境或使用已存在依賴。腳本輸出到此研究目錄 evidence（請使用可寫的隔離副本或另行保存；**重驗會產生額外逐步PNG，不應全部提交**）。

- `node research/u2/c/quiz-audit.mjs "$PWD"` — 24隔離題正解位置、實際schema的突變探針、抽題機率模型。精確組合數，**非真實難度資料**。[結果](evidence/quiz-audit.json)
- `node research/u2/c/narrative-audit.mjs "$PWD"` — 現行N資料合約與共用view data探針，以及本地唯一終點圖的1正例6反例。[結果](evidence/narrative-audit.json)
- `WANDAO_ROOT="$PWD" PLAYWRIGHT_MODULE=/actual/playwright CHROMIUM_EXECUTABLE=/actual/chromium node research/u2/c/live-quiz.cjs` — 由原D03作者fixture改為定點測試，沒有新問題；實際UI走路、承接、10題九對一逾時、N三段、扣額，六視口。[結果](evidence/live-quiz.json)、[窄屏第四選項部分裁切](evidence/live-quiz-narrow.png)、[0/1/2角色](evidence/live-avg-contact.jpg)。題序隨機，重驗圖題未必落相同視口，須按實驗結果如實紀錄。
- `QUIZ_ONLY=1 WANDAO_ROOT="$PWD" PLAYWRIGHT_MODULE=/actual/playwright CHROMIUM_EXECUTABLE=/actual/chromium node research/u2/c/prototype-test.cjs` — prototype.html 本機獨立真DOM/CSS比較，原CSS仿真 vs 精簡版，兩者均有共用控制/故事額度佔位，6視口×正常/長文重複壓力×兩模式。只比較幾何/閱讀可能性，按鈕上的音量與全螢幕為不具互動的佔位；正式音訊/計時由真D03權威另驗。[結果](evidence/quiz-fair-results.json)、[直向](evidence/quiz-compare-320.jpg)、[橫向](evidence/quiz-compare-844.jpg)。第一輪曾未留共用控制佔位，後明確修正、重驗24組；只保留較公平最終測試，不把早期數值當最終結論。
- `STORY_ONLY=1 WANDAO_ROOT="$PWD" PLAYWRIGHT_MODULE=/actual/playwright CHROMIUM_EXECUTABLE=/actual/chromium node research/u2/c/prototype-test.cjs` — 現行裝飾不變／微暗角/短移動／講者放大32%三組×3視口×同場/換景；實際共用scene-view＋既有示範文字及素材，不作正式作者合約。已有結果從首輪共同測具抽出story部分（Q佔位修正不修改story邏輯）。[結果](evidence/story-results.json)、[直向](evidence/story-compare-390.jpg)、[橫向](evidence/story-compare-844.jpg)、[桌機](evidence/story-compare-1280.jpg)。圖片為相同拍攝條件縮覽，個別全尺PNG不長期保留；重驗可重新截。
- `WANDAO_ROOT="$PWD" PLAYWRIGHT_MODULE=/actual/playwright CHROMIUM_EXECUTABLE=/actual/chromium node research/u2/c/challenge-test.cjs` — 原C63/C04掛載真失敗／重試／成功、非法線不前進、卸載。[結果](evidence/challenge-results.json)、[取珠](evidence/challenge-take-loss.png)、[一筆畫](evidence/challenge-edge-loss.png)。腳本含離線實驗操作，不得部署玩家版或透出解答。
- `WANDAO_ROOT="$PWD" PLAYWRIGHT_MODULE=/actual/playwright CHROMIUM_EXECUTABLE=/actual/chromium node research/u2/c/diagram-test.cjs` — 原SVG現有兩種圖型資料比例突變對照，比例候選僅以語意資料畫外形（未完整設計所有標示）。[結果](evidence/diagram-results.json)、[原圖/比例探針](evidence/diagram-probe.png)。

來源及版本：本地正式源碼路徑及已核對之知識庫固定SHA見各正文，外部案例為官方原文/開發者文檔，僅引用及提煉、不轉載資料/正式題、第三方畫面/音訊。選項/圖形/敘事作者管線的任何新格式都是建議，尚待U3合法裁決和正式驗收。
