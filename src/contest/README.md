# 校內競賽共用隔離執行架構

正式來源仍為《遊戲玩法構想》八、校內競賽，以及已封版、已數值驗收的 `research/balance-model/contest-final.mjs` 與 `contest.mjs`。此處將該公式逐值移植為無 Node／研究模擬依賴的瀏覽器模組；不修改原研究檔，不是13種玩家操作遊戲，也尚未接正式全遊戲存檔。

- `authority.mjs`：固定13週循環、四軸海選、三角分布NPC及臨場、完整精度比較、Q追趕與唯一收據；外觀亂數只作標識；海選無對手、每輪一位、勝出才生成下輪。開始後權威結果先在閉包內凍結，揭曉才提交；過期或重複token安全忽略。畫面只拿原始四軸及對手名字，不拿臨場倍率或臨場後分數。
- `presentation.mjs`：只依獨立 cosmetic seed 挑選核可頭、衣體、後髮、姿勢、配件及安全色票；同輪固定。共同 timeline 4秒，正常播放／跳過／自動略過都走同一個揭曉入口；取消與重播不結算。
- `scene.mjs`：既有精美背景＋頭身與透明物件分層，D雙人、W工位、R賽道／天空的共同畫布；手、腳、頸、鞍按正式索引錨點。衣料／髮色僅使用索引內經目視核可的灰階遮罩與色票，按 `luma-chroma-v1` 原像素明度保持及 RGB gamut 限制計算，alpha不改；同衣體各姿色票取交集避免跳色，M3/F3固定原色。不因無核可遮罩而重生配色。膚色以 gain-mask-v1 同時處理配對頭與所有衣體姿勢，限實證03男兩姿×opp-m-05 共同核可0.86/1，其他均原色。配件僅按實證白名單及逐頭位置／尺寸隨機，未核可者可在獨立試看手選。騎乘需明確通過專用mount、heightScale與rideCompatible；不通過時回退起終點人物展示。
- `web/development-center/contest-workshop.mjs`：同一測試中心 `#contest`，13項、男女、合法數值測試情境、海選／三輪／獎品／立即跳過／自動略過／不參賽與重播；只有隔離測試狀態。情境是從小量合法輸入中找到相應結果，並非強制勝敗或真實養成週次見證。獨立Q版頭身／衣體姿勢／配件／核可色票試看不接權威。重用 `src/audio` 共用音量、靜音、停止與釋放；候選BGM檔與正式清冊分離，不替使用者決定最終曲目。既有戰鬥程式及素材不動。
- 當前背景及兩人相關素材按需讀取，最多64張解碼圖片（若單一完整場景需超過上限，優先保留所需；現行素材測試量低於上限）、20張重用配色畫布；切換場景逐步回收，離頁清空；不整校一次解碼。原生畫布900²，CSS等比；不採另一套3D、骨架或戰鬥運算引擎。

定點測試：

```sh
node --test src/contest/*.test.mjs
# 先以靜態伺服器呈現 repository root，再跑實際 Chromium：
CONTEST_URL=http://127.0.0.1:8861/web/development-center/#contest CHROMIUM=/path/to/chromium node web/development-center/tests/contest-ui-browser.cjs
# 獨立視審07棋桌與同輪外觀固定、衣髮膚色／配件合成定點複驗：
node web/development-center/tests/contest-ui-targeted.cjs
```

測試只涵蓋13項公式、六種結果、短雙循環、套色與生命週期，以及實際瀏覽器視口和演出；不重跑既有大型數值、生涯、戰鬥工程。手機視口模擬不等於手機真機／原生Safari。音源播放及技術驗收不等於使用者主觀選曲。
