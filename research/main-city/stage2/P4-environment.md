# P4｜環境及音訊原型實作

範圍：2026-12-29主城第2階段，純呈現候選，未更動戰鬥、競賽、關卡及既有音訊來源。

## 候選、接口及資源
- `src/main-city/environment.mjs` 共享單一 CityEnvironment；3種密度（fixed、medium、rich）×4時段（dawn/day/dusk/night）×3天氣（clear/cloud/rain），提供手動切換及自動日夜（240秒完整循環即時原型加速週期）／隨機天氣（約32秒轉換，獨立視覺亂數）。固定風景保留時段天氣色調，不動粒子；適量15光點/46雨線/2雲霧層，豐富35光點/96雨線/4雲霧層，皆同Canvas視窗；柔和漸色及夜間局部入口燈光（若傳入世界轉視窗投影），不生成完整地圖多版本。
- 控制只影響 `elapsed`／`cycle`／`weatherClock`；dt限0.25秒，離開時pause、背景不累算；不觸及世界週數、結算、金錢、功能門檻等權威。
- 沉浸試玩可關閉候選控制；入口、人物、操作介面由共用渲染於環境後描繪以維持可視性，雨線只繪圖不攔輸入。沒有以環境變化遮住建築或增添探索功能。
- 資源：額外正式生圖0、音效檔0、BGM檔0；96粒子上限；只用有限Canvas填色、漸層及線段；不配置整圖或多viewport像素buffer。實際度量待整合測試。

## 音訊
- CityAudio採既有正式 `createAudioEngine`、`presentationPreferences` 及原正式音量／全域靜音；既有 `assets/music/music-index.json` 選 `bgm-contest-light-01` Sunny City（暫用的輕快競賽曲，非本作主城正式選曲），`assets/sound-effects/sound-index.json` 選 `AV-STEP-LIGHT` 腳步音。索引本地release入口與來源音檔assetBase可分離傳入。現有其他正式曲目與音效不變。
- 模式silent、music、ambient、steps為無聲、BGM、BGM＋環境、BGM＋環境＋腳步；原音量設定即時套用（候選BGM乘0.65以貼合長期大廳聽感）；環境源是一個3秒低通非音樂噪聲循環，clear/cloud/rain濾波／gain變化，並使用同一音訊context及SFX音量，重用現成腳步。腳步僅由真位移moving驅動，最多每0.39秒一次。停止時不再觸發。
- 使用真實手勢 `unlock`，AudioContext.resume先於非同步索引抓取；路由暫停、隱藏、dispose時共用引擎pause／stop／dispose，噪聲停止及斷接，silent回收cache；用epoch/engine原有token拒絕晚到播放。若索引、AAC或AudioContext不可用，getStatus.error保留原因，並不阻斷原型。原型外未新增播放器、資產、第三方SDK。
- 建議整合呼叫：傳 `repoBase,assetBase` 給CityAudio，候選音訊選項點擊後呼叫 `setMode`、`unlock`；每幀 `update(dt,moving)`，環境設定同步 `setWeather`；設定改變同步 `setPrefs`。主城暫停時兩者pause、可見恢復resume、離開dispose。

## 已取得驗證及限制
`node tests/main-city/environment.test.mjs` 通過：36種組合實際遍歷Canvas模擬draw呼叫、節點/粒子畫圖、時段及天氣自動切換、pause/resume/dispose、共享audio-engine注入替身驗證初次音訊unlock、模式切換、腳步節流、背景暫停、resume、mute及context釋放。此為定點程式測試，不等於視覺或人耳音質驗收；實際Chromium/WebKit與使用者試玩及iPhone證據須由共用原型整合後補充，未取得真機不得宣稱。

原型建議優先比較白天固定與夜晚適量，再比較清晨、黃昏、陰/雨及自動變化；宜保留簡潔入口辨識、不以粒子量代替美術。正式日夜週期、天氣變化頻率、環境豐富度、曲目及腳步音值尚待使用者裁決。
