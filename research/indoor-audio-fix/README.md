# CD實玩補修｜室內初始配樂與音訊交接

基準 `8166a9f48f66bfa985edf06ddbb8a3aa41382673`。使用者指出工坊直接試玩無背景音樂。前版同樣直接將試玩位置設為 `city-hall-workshop`，`renderState` 在室內先返回，只有戶外 `ensureMap` 才建立原 CityAudio，因此直入室內無 owner；不是音檔故障或裝備改版所致。原主城正式規劃已要求八館共用原曲及播放進度。

## 修正範圍

- CityAudio 由共用探索會話建立和釋放，地圖只借用共享實例；原獨立地圖工作室仍自行持有。不為直入室內建立隱藏Canvas、第二播放器或額外 AudioContext。
- 工坊、一般館舍、住宅、院景、紀事錄及競賽／校外戰鬥選擇介面皆沿用原輪播與音量；專用活動開始才暫停，專用音訊完成釋放後續播原曲。活動中的原研習、競賽與戰鬥曲目及時序不改。
- 室內不播放戶外天氣環境音；保留可信指標／觸控／鍵盤操作解鎖、靜音仍推進時鐘、背景暫停與原位置恢復、離開／重置清理音訊owner。沿用既有共用場景和音訊權威，無新增、複製、改換音樂或資產；無遊戲數值、玩法、正式存檔或裝備介面改動。

## 定點實證

可重跑 `CHROMIUM_EXECUTABLE=/path/to/chromium node tests/immersive/indoor-audio.browser.cjs`。實際 Chromium 151.0.7922.34、正式 BGM 音檔解碼、AudioBufferSourceNode 數量及位置隨實際時間前進，不只確認 play 函式曾被呼叫。受影響 Node 測試9/9，含既有八館連續播放、輪播、共用owner、手勢恢復與音效定點（模擬音訊時鐘）。實際瀏覽器主流程32項及補充正常地圖4項通過，零JS/HTTP錯誤：

- 新會話直接進工坊（桌機1280×900、手機390×844）有實際配樂，未先掛載地圖；返廣場後同曲、播放位置前進、僅一個 city-bgm owner、單 AudioContext。續進商店、住宅、紀事錄，不重開歌，不播放室外環境聲。
- 音樂音量及全域靜音、靜音時時鐘不停止，模擬 visibility 事件停止、回復原位置；真正退出測試中心釋放owner。
- 研習規劃直接室內→一次真5秒研習→結算返回，專用音樂播放時原探索音源為0；結束續播；直接競賽選擇→真競賽演出→確認結果與返館，同樣交接。
- 直接校外戰鬥選擇→一次真第一關戰鬥及自然結算→返回原館，專用BGM實際播放、探索音源0，結果與返回續接原曲。沒有重跑200關或大型研習行程。
- 額外手機模擬正常探索真觸控啟動、經合法地圖入口到工坊、返地圖並傳送數學學院，實際同軌位置遞增，釋放正常。直接室內主流程的首輪手機使用 Chromium 模擬視口上的滑鼠點擊；另公開手機測試改用實際觸控tap。這些不等同原生 Safari 或實體 iPhone 音訊驗收。

結果：[`browser.json`](browser.json)、[`normal-map.json`](normal-map.json)、[`node-tests.txt`](node-tests.txt)。不重開已結案工程或自行宣告CD結案。

## 發布及公開讀回

乾淨遠端main建置來源 `b572458fbada77fe330ea874c46380d05f691fb8`；gh-pages `efade7a43bd9878659ab66db749f57cbf81f92d7`；Pages run 53253462423 completed/success。1080/1080遠端發布檔雜湊一致、6變更路徑（3程式、3建置索引，零資產異動），10/10公開HTTP及SHA一致。公開實際桌機/手機模擬 Chromium（手機真tap）重驗工坊、返回地圖、商店、外觀窗、靜音／恢復、釋放共14項，零JS/HTTP錯誤。[`public.json`](public.json)、[`public-http.json`](public-http.json)。[工坊試玩](https://franksky1207.github.io/wandao-stories/test/?v=b572458f#role?scenario=workshop)。
