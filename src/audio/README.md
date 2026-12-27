# 4C｜全遊戲共用音訊

唯一通用 factory：`createAudioEngine({musicIndex,soundIndex,assetBase,assetURL,contextFactory,random})`。UI手勢直接呼叫 `unlock()`、選曲 `playTrack(id,{loop:true})`、戰鬥入場 `beginBattle('general'|'boss')`、重試同方法重新抽池；不以引擎亂數選曲。N03由同一AudioContext時鐘用音樂索引的有效秒數排程前奏與循環；暫停保存音訊位置後停止原SourceNode、恢復建立新節點，且播放率固定1。播放失敗只回 false，不阻斷流程。`pause/resume/seek/stop/finishBattle/dispose` 控制生命週期。

`playEffect(id,{priority,side,tier,mergeKey})` 供單音試聽；正式接入 `handleEvent(event)` 讀取4A權威事件結構，296研究對應不代替權威語義。命中須有效實傷、有效治療須>0、控制須accepted，拒控只有合法抗性聲，死亡/王登場/結算事件只讀、不生成下一個事件。非音樂音效42項按需解碼；短音源共用，來源可重建，不使用第三方母音源。

預設手機16／桌機24音效同播聲槽（4保留高優先）、同系3聲、80ms演出聚合、已過時次要事件丟棄，P0/P1優先。重複事件鍵有界去重，合併不改權威事件；重要音效壓音樂約-4.5dB／0.30實秒，自動恢復。主/音樂/音效/duck各獨立Gain，主輸出有動態壓峰器。音量及靜音只影響演出。BGM解碼LRU約64MiB，必要片段依照索引實際大小，未預載十首。全域靜音不發SFX，保留曲目位置，恢復後接續。時間/權威機制不得回讀音訊狀態。

測試：`node src/audio/audio-engine.test.mjs`，`python tools/audit-audio-pcm.py`；真Chrome測試由工作室音訊頁 `#audio-browser-audit` 觸發 `browser-audit.mjs`，主線桌面瀏覽器實證另記；實機/主觀聽感不得假稱。正式權威引擎接入與真機/PWA/Safari驗收仍於第7、8批。
