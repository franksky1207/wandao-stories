# 快選視聽觀察模式（開發測試專用）
正式校外對戰入口、戰鬥模型、模型ID、數值、敵群配置與進度結算完全不變。快選視聽模式以既有 `prepareDebugBattle()` 通過完整合法玩家/關卡守門，再於該場輸入附加 `visualImmortalPlayer:true` 和 `encounter.visualImmortalPlayer:true` 兩個明確標誌。未附標誌的進階權威測試照原樣使用正式 model；標誌不完整、不符或其他值拒絕啟動。

`development-session.mjs` 只供開發工作室 async RPC 使用，worker/direct 均依兩個標誌分流。正式 `createOfficialBattle()`／`prepareFormalBattle()` 不接受此選項，不經開發分流；觀察結果/snapshot/terminal 明確標記 `formalProgressEligible:false`，且不接正式進度儲存。觀察mode重試/離場及正式模式切換重新建 session，清除所有旗標。

為維持原正式模型逐檔SHA與已驗證指紋，觀察模組由 `tools/compile-visual-observation.mjs` 從同一份正式 `engine/model.mjs` 依精確單一字串位置生成只供開發使用的最小變體；檢查原始正式SHA必須符合 `model-id.generated.mjs`，生成檔不得手改，也不得維護另一套技能或數值。正式model有經正式授權變更時，須先更新其正式模型指紋並確認生成器精確位置相容，再重新生成開發變體。執行 `node tools/compile-visual-observation.mjs --check` 確認來源SHA及產物逐位元組相同。

唯一觀察權威差異：玩家有效受傷後HP最低1，不設玩家死亡、不派發玩家死亡hook，沒有人工heal事件；其他目標/魔王/替身照舊，不改傷害、冷卻、碰撞、控場、波次、AI、敵HP、玩家輸出及正式傷害公式。合法命中、dodge、normal raw、actual=min(raw,舊HP)和原hit hook照舊。清完全部原預定敵人仍以相同勝利條件結算；時間用盡仍timeout，如未清完不可宣稱勝利。觀察結果不是正式有效通關/戰力證據。每場觀察digest及inputFingerprint有獨立版本標記，即使未觸發不死亦不可混用正式結果快取。

視覺其餘照舊。觀察模式被打到HP1時封頂actual=1，為保留試聽/視覺判讀，僅對觀察player hit保留正常原計算raw作畫面傷害數字，正式統計仍使用原actual；現有bridge只有初始snapshot同時標記觀察且不具正式通關資格、hit明確標記且目標是player時才用該raw，退出或重試清標誌，正式顯示仍只用actual。如此不捏造假治療/正式有效扣血。

定點驗收：`node --test src/battle/runtime/visual-observation.test.mjs`；須包含正反標誌檢查、受致死命中後仍HP1/正常傷害與hook、害敵/控場合法、無玩家死亡/虛構治療、獨立結算、正式預設原digest/ID未改、worker/direct一致以及切回正式後照樣死亡。
