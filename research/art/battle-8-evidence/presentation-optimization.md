# 純呈現同時間戳最佳化：獨立定點驗收

不接觸戰鬥權威、數值、資料或研究精度，不重跑18個精度配對。以第7提交前的實際renderer與bridge對照本輪兩個純呈現改動（同時間戳少做重覆update(0)，merged浮字逆向搜尋不再複製array）。兩版SHA見結果JSON。

基準檔由第7正式提交取回，整理成臨時 `before/presentation/{renderer,motifs}.mjs`、`before/runtime/presentation-bridge.mjs`，其SHA須與JSON的before一致。重現：`node tools/battle-acceptance/presentation-optimization.mjs . /tmp/presentation-optimization.json /tmp/before`。需要現有Node/@napi-rs/canvas環境，不新增執行時依賴。

- 4種浮字模式×6個實際Canvas畫面批次，共24/24：演出actor state、HP、effects、numbers、事件順序及audio事件、每批PNG SHA完全一致；峰值監測這組也一致。包含大量同刻、替身spawn/死亡/summonEnd、重覆eventId、合併時間窗內外、同logical不同real TTL與terminal。純synthetic committed event fixture，不是正式戰鬥/音訊真機。
- 小樣本暖機後交錯三次中位數：1800個橋接輸入，不包含最終Canvas draw，CPU 209.604→104.898ms（約50%下降），牆鐘196.05→88.52ms，update呼叫1803→5。
- 321個事件含實際Canvas draw，中位CPU 78.46→86.65ms、牆鐘82.89→86.66ms；不支持整體渲染速度改善的結論，樣本與環境多工均有限。沒有實際版3×流暢證明，更不是4×正式開放證據。
- 沒有發現實質呈現退化。僅CPU bookkeeping壓力局部改善，未改權威時序、事件順序或真實效果，不為效能刪除必要演出。
