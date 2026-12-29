# B線｜獨立實際瀏覽器音訊複核

本次為音訊共用架構工程的獨立定點驗收，未修改正式程式、既有素材、權威判定或候選曲目，也未重跑已結案大型戰鬥、全部競賽或全玩法驗收。執行腳本：[tests/audio/unified-browser.cjs](../../tests/audio/unified-browser.cjs)；[原始證據（兩次執行、失敗前置條件及定點複驗）](browser-audit.json)。

## 入口盤點與保護契約

|現有入口及舊owner|承接責任|
|---|---|
|主城 CityAudio|既有暫用三曲輪播／手選單曲、天氣環境聲、音量與靜音；一般館間同曲持續，離開主城畫面停環境聲，保留已通過使用者iPhone Safari首播修法。新BGM/環境兩lease同一原生Context，不改正式音樂。|
|音訊工作室|正式16首BGM、123音效，依原操作播放、停止及試聽，離開釋放其owner。|
|戰鬥特效工作室|只播放現有技／道具與系統演出音效，不新增BGM。|
|校內競賽|原每屆合法曲庫抽取及各輪語義，勝敗／音效與音訊獨立。|
|校外對戰|原一般／魔王曲庫、N03前奏、音樂固定1倍速、既有聲槽節流及結算提示；不改戰鬥權威。|
|關卡玩法工作室|既有問答／挑戰／劇情操作及勝敗SFX，不新增原本沒有的背景音樂。|
|美術、環景、首頁|未有音樂播放需求，維持無聲，不為了共用機制新增音樂。音訊診斷離線計算獨立測試，不算正式播放owner。|

主城已通過使用者實機驗收之修補契約不可退役：可信touch release／touchend／click中同步呼叫原生resume；先前resume pending且Context suspended/interrupted時，後續有效手勢可真正重試，不讓過期promise重啟音軌；不因主動靜音或0音量解除偏好；Canvas及權威不等待音訊。一般功能館往返同曲，主城背景動態與環境聲停／恢復互不干涉。

## 儀器方法及覆蓋

Chromium 158.0.8127.0，390×844行動觸控模擬視口；各主要功能分別以全新頁面／會話直接進入，從未先進音訊工作室解鎖。使用實際瀏覽器可信tap/click及正式本地HTTP資產。注入觀測器計數原生AudioContext、來源start/ended、原生currentTime，並將各原生destination入口導經一個unity pass-through AnalyserNode（不建立第二播放路徑、不中途更改音量）；RMS/peak為最終原生destination前數位PCM，非單看state、旗標、曲名或播放計時。故障注入只用於明確標記的受控拒播／pending案例；其native狀態、RMS及下一可信操作仍為真實WebAudio。以獨立真Chromium測試音源校驗儀器，正常RMS約0.706、受控拒播／pending時0且原生suspended、後續可信操作1 context成功輸出。

|全新會話直接入口|實際行為|樣本峰值RMS（線性）|Context／離開後|
|---|---|---:|---|
|主城|首次tap、隔離SFX以驗BGM|0.1001932|1，聲源0／owner0|
|音訊工作室|選一般BGM播放|0.1807258|1，聲源0／owner0|
|校內競賽|第01項海選後開一輪|0.1600722|1，聲源0／owner0|
|戰鬥特效工作室|重播代表性正式技能|0.0004548|1，聲源0／owner0|
|關卡玩法工作室|開始問答後點選答案|0.0132910|1，聲源0／owner0|
|校外對戰|第1關短段啟動後退出|0.0376196|1，聲源0／owner0|

六功能首次合法手勢前Context均為0，播放後原生currentTime前進，觀測到實際PCM非零；離開各入口後取樣RMS低於0.00002且所有該owner聲源與owner均清除。特效響度大小不同是短促技能取樣及原定混音，非主觀聽感或音量正規化依據。

另於同一文件完成：
- 主城→活動總廳→返回主城，音軌ID同且播放位置前進，主城場景暫停不斷BGM。
- 全域靜音目的端近零，解除後實際非零；受控document.hidden／visibilitychange事件停聲，受控恢復實際非零（非實體手機背景切換）。
- 工作室依序切換音訊→特效→關卡→競賽→戰鬥→主城→音訊，每次先確認前一owner清理／零輸出，再進下一功能播出實際PCM。全程context ID=1、無新增Context；共享解碼cache≤64MiB。
- 初輪cross-owner特效沒有輸出，證明先前將全域SFX設0是合法跨工作室偏好，而非缺陷。定點複驗先確認特效SFX仍0，再由介面設35，真實播放成功。不重跑其他8個已通過案例。
- 最後退出owner=0、active聲源=0；受控非BFCache pagehide使原生Context實際closed、解碼cache0。不是用關閉旗標冒充釋放。
- 受控兩案：首次native resume永久pending或NotAllowedError拒播，均實測RMS0及native suspended；下一次可信手勢後同一context native running、目的端RMS約0.1059575、BGM只成功開始1次，未先訪其他工作室。背景音成功訊號並非靠解除靜音偏好。

## 驗收裁決及證據界線

直接入口36/36、受控故障8/8、定點交叉切換35/35（含兩次執行各自無JS／音訊HTTP異常的共通證據，總80項通過）；共9個有效案例9/9。B線音訊工程獨立客觀驗收A；受控場景不是iPhone或原生Safari，全裝置相容性與人耳主觀聽感不由本次推論。當前環境未安裝可運行的Playwright WebKit binary；不因此重開已結案主城驗收，也不將未持有裝置列新阻礙。正式素材、音量、權威及各系統音樂用途不變；本文件不代替使用者正式驗收。

重現：`NODE_PATH=<Playwright所在node_modules> CHROME_BIN=<Chromium路徑> node tests/audio/unified-browser.cjs --out=/tmp/unified-audio.json`；可用 `--cases=switch` 等進行定點複驗，或設定 `--base=<已發布測試中心頁>` 執行公開版本核對。
