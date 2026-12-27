# 視聽重建第2階段｜音效比較原型及第三階段採用原檔

原42個聲音、舊索引及10首正式BGM原樣保留。2026-12-27 22:37第三階段正式採用本目錄中30個原檔（IDs見prototype-index.json的stage3Adoption及rebuild/index.json），餘12個為未採候選與現行原型相依，第四階段正式引用驗收後清理。原目錄及內容不搬移、不改。此處42個原型逐個提供同用途歷史比較，不是量產719聲；30採用原檔已原路徑登入正式素材主表、不另做遊戲機制。聲音不以新或舊、來自外部或程式合成作為採用優先順序。

- [prototype-index.json](prototype-index.json)：42個舊／新對照、候選配置、來源／授權、容量SHA、受限制的峰值／短窗active RMS試聽增益（非人耳等響度保證）。
- [逐檔取得及加工證據](../../../research/art/battle-av-rebuild/audio-prototype-evidence.json)：每個源檔、包SHA、源檔SHA、頁面、著作權、處理參數與原新實測PCM。來源為OpenGameArt的StarNinjas、artisticdude、rubberduck、Kenney及faxcorp本人CC0釋出；Kenney包內亦有CC0條款。原始包／原檔不部署，只保留取材證據。Freesound既有FS44～47等原始候選頁有CC0標記，但實際連線逾時，未取得、不冒稱試聽。
- 42個候選＝40個現成CC0源音加工＋2個專案原創無引用旋律之結算聲。全為mono、44.1kHz、PCM16 WAV，1,806,506 bytes；42個SHA唯一、可解碼、0削波。
- [真瀏覽器證據](../../../research/art/battle-av-rebuild/audio-prototype-browser.json)：實際Chromium 84個舊/新音效WebAudio解碼，84次逐項舊新播放啟動，1～4倍分別80個密集事件與結算、清理，普通及魔王BGM實際載入，BGM播放速率不變，音量0／靜音、離線密集混音及0削波。沒有主觀聽感、實體手機Safari與實際音響品質裁決。4倍仍是隔離研究。
- 原42逐項均有對照，但部分來源只是機制音色代理（玻璃代理晶體／冰、刀具代理尖銳投射接觸、晶石與魔法代理有效治療等），未證明適合所有技能。需以代表戰鬥實際作用及多重事件、不同音量與裝置聽感擇優；可保留舊音、重找素材或必要混音。

## 音效取材與混音SOP

1. 逐項依權威事件及第一階段音效需求辨識所需聲音，施法、飛行、真正命中、施加狀態、消散分開；沒合法事件不播對應聲。不要把幾何示意或素材名稱當作技能適配證據。
2. 優先品味符合的合法實錄或遊戲音效；逐檔確認原作者、來源頁、CC0／相容授權、第三方取樣鏈、原始sha，下載後驗包及解碼。免費商用不等於可公開再散布。CC0 1.0允許公開複製、改作、商用與再散布，仍不保證第三方權利；其他條款須另行確認。
3. 取材素材以原生高品質為主；候選可剪頭尾、截取瞬態、淡入尾、EQ與適當移調。原始有立體聲特色時後續保留立體聲，不一律縮混。此輪42候選使用mono PCM16以便對照，非所有素材固定最終格式。保留來源、加工配方、比較前後的SHA。
4. 試聽時同一個背景、音量及速度，A/B使用相同事件及緊接播放、實際混音；active RMS與峰值只是粗略電平規一，不以單一RMS推斷清晰度、品味或耐聽。必要時用BGM與密集事件做遮蔽比較；不可因效能圍欄出現削波、遺漏重要音。
5. 最高優先勝敗：BGM淡出、清空舊戰鬥來源、拒播結算後晚到事件、1倍播放率、獨立勝敗聲道，保留終局資訊、全域靜音／音效滑桿和退出清理。比較檔可以不同，機制不能變。
6. 共用重用依美術及遊戲品質，密集聲可依同事件與位置合併，重要回饋優先；不影響權威傷害或判定。持續聲需要合法起止與資源釋放，此原型42短聲不代表全部持續循環已製作。

## 使用契約

- 合併舊 index 和 prototype 的 sounds 供現有 createAudioEngine；只有傳入 prototypeProfile: prototype.profile 才讓事件選擇候選；不傳就使用原正式聲，不改正式事件映射。
- 工作室個別比較 playEffect(id, {audition:true, auditionGain: pair.old/candidate.auditionGain})；明確ID可保證聽到選擇的舊／新，不因候選profile而誤換；候選結算ID具有 terminalKind，仍走最高優先且不隨倍速改音高。
- 工具 tools/build-audio-prototype.py --sources <已驗證合法來源資料夾> 重建獨立候選；node --test src/audio/prototype-profile.test.mjs src/audio/audio-engine.test.mjs src/audio/settlement.test.mjs；真瀏覽器工具 tools/battle-acceptance/audio-prototype-browser.cjs <repo本地HTTP網址> <證據JSON>。後者需可用Playwright與Chromium（可設CHROMIUM），只測原型／瀏覽器，沒有替代正式真機驗收。

全部舊聲與候選都尚未由使用者裁決。不刪除舊檔、不把42原型候選當全量音效製作完成。
