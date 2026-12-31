# A線：研習BGM正式補修與結案（2027-01-01）

使用者已實玩原A線，發現無背景音樂；本次僅補修音樂接線及針對性驗收，不重製或修改任何研習美術、動畫影格、流程數值、校外戰鬥、正式音檔及正式玩家存檔。

## 裁決與實作

- `assets/music/music-index.json`增設 `usagePools.study`，只引用既有正式Loop Town（`bgm-contest-light-03`，118.469002秒）及Bright Eyes（`bgm-contest-light-02`，66.460998秒），仍為16首邏輯／17實體音檔，原四個競賽／戰鬥分類池不改。建置驗證池恰為這兩首原有曲目。
- 使用既有共用AudioContext及AudioEngine owner，單次研習入口均勻抽選一次；索引載入後即排入既有信任手勢解鎖流程，不以切院、性別、結果、次數或完成批次重新抽選。循環採原曲既有loop範圍，暫停／恢復沿用原playhead，音量與靜音維持共用。普通及大成功原SFX不改，混音、重要音效duck照常。
- 背景或鎖屏觸發visibility時暫停並保存位置，瀏覽器允許後恢復。離開才淡出（120ms）並釋放owner；路由等待該短暫清理完成才開始下一工作室，其他既有owner預設dispose不改。音樂索引及SFX索引獨立容錯，BGM載入失敗仍能完成研習。
- 原音檔SHA256：02 `00e2fe157cb8684f446bc3036398ce58a9e5d1fbcd121923651f87815b1b837e`（1,355,661 bytes）、03 `c9d374994e824f2d77575c5c79021167a4a9a23114860fe7873bd4cdf8651f5b`（2,542,329 bytes）。無新增音源或重複資源。

## 實測（Chromium WebAudio，未宣告實體iPhone/Safari已驗）

`browser-local.json` 為真Chromium實際解碼、AudioBufferSource節點數及播放位置的17個檢查點紀錄，Loop Town從首次受信任手勢後0.110s向前推進；院別／性別／模式切換位置向前、不換曲；音樂41%、音效52%、全域靜音停在0.679s，解除後接續。普通成功一次結算、原樂5.790s；連續十次全部大成功（11次總結算）同一music source，完成時55.919s，原SFX累計11次實際播放。批次中背景visibility模擬暫停，1.1秒後同6.769s且music source=0，回前景7.169s且music source=1；研習有效時間同停。再次開批、重整強制恢復、原額度87且不重扣，重新完整播放兩次後總結算13、只發一次；離開研習後city已載入且原owner不存在。單獨攔截音樂二進位請求，音樂節點0、錯誤`Failed to fetch`，原普通SFX仍實際播放、額度99、結算1，無動畫或結算阻斷。上述本地17項0頁面錯誤/非預期HTTP失敗。

`browser-loop.json` 為第二首Bright Eyes由首頁實際點選進入後的完整自然循環：真WebAudio source=1，67個實際位置取樣65.489s→0.058s自然環回，未換曲或重啟；離開時實際AudioParam向0線性淡出，51次owner取樣無study與其他owner重疊，原owner釋放後city才接管。此為第二首實際解碼及播放／循環證據。

`unit.log` 為13項共用音訊、競賽音樂、研習狀態回歸，全部通過；另`tests/study/audio-pool.test.mjs`驗正式池引用及原16/17資產未變。測試入口 `tests/study/audio-browser.cjs`（CHROME_BIN指定可用Chromium；STUDY_BASE指定網址；STUDY_VERIFY_WRAP=1可增加一整首自然循環觀察）。

本次不重新執行384格美術或200關校外戰鬥，正式研習仍為隔離試玩。發布及讀回見本章末與[新版研習正式設計](../../../關卡設計再思考.md#study-closed)；當時等待使用者實機驗收，後續正式裁決見本章末。

## 公開發布驗證

A線main獨立提交及實際建置來源 `1cfbc18873f4db59e73060aa173eb7b42e4e3fe2`，gh-pages `6313950de9b5cf7df36cd9d0fee9eacf67bf14fa`。正式建置963檔test輸出，僅7個變更公開檔，均HTTP200且與建置位元一致；兩首原音檔從該來源SHA實際HTTP200且SHA256完全相符（`public-bgm.json`）。正式全校及研習資產索引數不變，未重跑384格美術驗收。公開真Chromium由首頁進入兩個隨機選擇分支，數學男大成功Loop Town 0.119→5.239秒，美食女普通Bright Eyes 0.102→5.660秒，均實際decode、music source=1、SFX played=1、額度99、0頁面錯誤（`public-browser.json`）。[公開研習試玩](https://franksky1207.github.io/wandao-stories/test/?v=1cfbc18#study)。2027-01-01 01:01（臺灣）使用者已實際遊玩補修後公開版本並正式接受成果，ChatGPT外部複核A級，A線正式結案。保留既有全部驗收及發布證據，不重新生圖、測試、修改程式或部署。隔離研習成果與可重用正式素材、音訊契約均封版；全域正式養成、時間權威及玩家存檔仍未接線。
