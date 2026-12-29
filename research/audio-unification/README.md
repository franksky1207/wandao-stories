# B線｜全系統音訊統一（正式結案）

2026-12-29 23:12 ChatGPT外部複核A，使用者實際遊玩正式接受；原9/9案例、80/80檢查通過，另9項公開定點測試通過。施工來源 `c515c952542cdcf14402911f84824fb6a60cd7ad`、公開 gh-pages `96eb7ac47f9d622a02779056f468a9ed29f70730`。不重啟工程或重跑研究。

## 現行共用音訊生命週期

- 唯一 `src/audio/shared-audio-manager.mjs` 由可信手勢懶建立頁面唯一原生AudioContext；六功能各自owner、engine graph／Gain、請求及解碼會員與生命週期。同URL合併解碼，合計64MiB LRU；最後consumer取消才abort，過期無主資料不入cache。
- 可信iOS touch pointerup/touchend/click同步resume；不把可信觸控起播拖到非同步後。pending/interrupted/reject允許下一次有效手勢重試，過期請求不得覆蓋成功狀態。不強制解除主動靜音／音量0，不因新手勢或一般功能進出重播。
- 主城BGM＋環境音、音訊工作室、校外戰鬥、校內競賽、特效及關卡玩法工作室接入；無聲首頁、美術館、純環景維持無聲。保留各功能原音量策略、正式16首邏輯BGM／17實體、123音效、N03前奏、勝敗提示及節流。音訊錯誤不得阻礙權威。
- 主城館內外共用同曲同owner，場景隱藏時停渲染／環境音、非必要不斷BGM；真正離開該功能釋放其owner。路由token/isCurrent及隔離mount防止過期owner與聲源。普通功能切換保持已解鎖Context；非BFCache pagehide完整釋放manager；BFCache留待pageshow復原。另行OfflineAudioContext離線驗收不是第二個正式live Context。
- 正式玩家接線承接[音訊模組](../../src/audio/README.md)與[主城19規格](../../docs/19-主城系統規劃.md)；不可恢復已退役獨立live Context模式或因音訊更改正式判定。定點[獨立複核結果](browser-review.md)、[公開發布證據](publication.md)。測試腳本保留於 `tests/audio/unified-browser.cjs`。

原始瀏覽器JSON及重複過程證據留[瘦身前固定Git版本](https://github.com/franksky1207/wandao-stories/tree/6089c00ab97469adff054b4efbb82d3979616618/research/audio-unification)。既有Chromium、受控故障測例不是全部真機或聽感的證據，使用者實玩另已接受。
