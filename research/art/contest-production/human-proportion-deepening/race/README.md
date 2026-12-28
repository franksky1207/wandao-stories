# 幻獸競速：結果一致的連續賽道演出

此專項是使用者追加的視覺演出要求，**不改競賽規則、臨場、勝負亂數、外觀亂數及發獎**，不把畫面上的距離當實際比賽成績。無新增圖片及音效。

- 原版在揭曉前使用固定不同起點／相同速度，揭曉時把勝者拉至 x=.77、敗者拉至 x=.65；可能造成畫面落後者瞬間領先。
- 新版同一終點 x=.82，從兩道一致的幻獸前緣參考 x=.25 開跑；各既有幻獸的四張影格同尺寸，前緣有效 alpha 範圍約 .977～.991，採固定右緣參考，跨影格不位移 sprite 中心。最小終點時間差約 .054×4 秒，遠大於前緣細微視覺差。每個幻獸的步頻由其連續已跑距離控制，跨終點後自然減速至靜止；畫面揭曉不再改站位。近／遠賽道分層，背鞍使用新共同人體幾何反推足點，與所在影格鞍點一致。
- 六種演出曲線：一路領先勝、後來居上勝、拉鋸險勝、拉鋸惜敗、先領先後遭超越、持續落後敗。拉鋸版實際於 0.60 秒、1.40 秒、2.60 秒出現交替領先。使用畫面已可見四軸平均差的粗略分類選擇曲線傾向，與獨立 cosmetic hash 搭配；**絕不表示權威分數差**。
- 開始當輪之後，權威原有閉包先凍結 pending 結果；新增 token 檢查的唯讀布林讀取，沒有任何隱藏倍率、臨場分數、權威亂數或新對手。未揭曉畫面的 snapshot／getState 不輸出結果或演出計畫。同輪計畫保留於 scene，立即略過、正常揭曉、重播共用同一軌跡。唯一原權威 reveal() 負責結算；讀取不結算，重播不結算，下一輪重新產生自己的計畫。
- 每種曲線均保持4秒，數學上單調前進、同時起點，連續速度與前後段銜接，勝方先通過 x=.82，雙方於終點後平順減速。沒有瞬移、回跑、速度瞬間突變或結算跳位。

## 證據

- 六張模式名稱的8格 JPG 是實際 Chromium 使用正式 ContestScene 並連續執行4秒 RAF、在固定時點擷取原生 canvas 後縮成聯絡表；每模式實際 235～240 次畫面更新，未載入失敗／缺漏。每格上方為時間及兩個前緣參考位置（僅研究圖標註，正式 UI 不顯示）。各模式是真實渲染診斷，並不提供正常工作室強制勝敗選擇。
- close-win-swap.jpg / close-loss-swap.jpg 補足顯著拉鋸時刻的實圖，及對應 JSON 座標證據。
- 實際測試中心入口，1366×900 男玩家正常播放第一輪勝；390×844 女玩家八強跳過並落敗；皆取原合法 fixture、不指定勝敗。重播最後整張 canvas 原始 PNG data 同值、權威狀態/收據/外觀不變、對手均一名；來源載入正常，頁面無 JS 錯誤，見 browser-result.json。三張 ui-*.jpg 為實際工作室截圖。
- 定點單元測試：每種曲線 4,000 個間距樣本、單調前進與移動／速度界限、終點速度連續、拉鋸交替領先、重播重現、token 不符不讀值、唯讀結果符合唯一揭曉且不提前改狀態。加測原 authority 契約開放的 78 個比對案例全部通過。8/8 測試合格，未重跑200關或其他大型研究。

## 重現

在 repo 根目錄啟動靜態 HTTP 伺服器（預設使用 8879），執行：

```sh
node --test src/contest/race.test.mjs src/contest/authority.test.mjs
PLAYWRIGHT_MODULE=/path/to/playwright CHROMIUM=/path/to/chromium node research/art/contest-production/human-proportion-deepening/race/browser.cjs
PLAYWRIGHT_MODULE=/path/to/playwright CHROMIUM=/path/to/chromium node research/art/contest-production/human-proportion-deepening/race/close.cjs
```

可由 CONTEST_PORT 與 RACE_EVIDENCE 改定點測試路徑。此處瀏覽器為實際 Chromium，手機為視口模擬而非手機真機；此專項不裁決全遊戲正式結案、手機真機、Safari 或主觀視覺滿意度。最終整體獨立複核由非本施工者進行。
