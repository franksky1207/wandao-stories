# 全遊戲共用音訊｜第四階段正式接入

唯一通用 factory：createAudioEngine({musicIndex,soundIndex,assetBase,assetURL,contextFactory,random})。正式123音效索引 assets/sound-effects/sound-index.json；無候選切換、無舊原型索引依賴。原10首BGM不改，手勢 unlock()，入場 beginBattle('general'|'boss') 隨機選合法分類，重試重新抽池；N03前奏及循環依原秒數，且播放率固定1。音訊錯誤只回false，不阻斷權威戰鬥。

正式聲音 formal-audio-map.generated.mjs 由 tools/build-formal-audio-map.py 投影已採用研究: 296效果、829來源段、369需求（包括13全域），聲音與資料可重現。formal-event-audio.mjs 依權威事件的來源ID/階級/段號和事件種類路由實際聲音：

- 起手／飛行／施放事件與接觸音分開；飛行、區域、序列聲僅隨真正來源段，不從畫面每幀生成。接觸須有效傷害；療效>0才播放療效，拒控僅真實抗性／免疫提示。
- 敵我共用同一套映射，來源側小幅聲量/音高差；低生命受傷、療效、接受控制、Boss、勝敗高優先。實際summon/decoy生命週期事件與一般敵人死亡區分。正式道具聲只讀實際帶itemId的派生事件，而非從原技能命中推測道具已觸發。未提供專屬獨立觸發/轉向事件者，僅在真正對應段、命中、控制、召喚或消散可觀察時播放，不為音效改權威；亦不假稱所有369需求事件在代表性實戰皆自然觸發。
- 移動聲可由權威snapshot的真實微位移進行呈現節流，handleMovement(event)；不新增權威事件，不從畫面補出攻擊。技能衝擊已具材質則不疊一般受擊，重大低生命提示例外。
- 預設手機16／桌機24總聲槽（保留4高優先），同聲類3、80ms同聲源/陣營合併、次要逾時丟棄；資料事件仍完整。音樂/一般SFX/結算/主Gain獨立；重要音效duck約-4.5dB，主動態限制器；結算G04/G05最高優先唯一聲槽、BGM約120ms淡出，禁止晚到戰鬥事件或重複結算聲；靜音、音量0、暫停、退出、重試、釋放依生命週期，BGM播放率始終1。
- 音效按需解碼、終端提示入場暖機；BGM解碼LRU約64MiB，非一次性載入全部聲源。全域靜音及音量只影響呈現。任何呈現狀態不可回讀權威。

驗證：python tools/build-formal-audio-map.py --check；node src/audio/formal-event-audio.test.mjs（123檔SHA、369/296/829結構及3772個隔離事件輸入）；node src/audio/audio-engine.test.mjs；node src/audio/settlement.test.mjs。tools/battle-acceptance/audio-formal-browser.cjs 透過實際Chromium HTTP入口：123聲逐一解碼/播放啟動、8個本地正式BGM與密集音效離線PCM混音無削波，1～4倍速終端生命週期通過；詳見 research/art/battle-av-rebuild/stage4-audio/browser-audit.json。這些均非人耳聽感或實體Safari/iPhone驗收，不宣稱所有素材主觀品質完全證實。

## 全校共用 AudioContext 與 owner 接線（B線，正式封版）

2026-12-29 23:12外部複核A及使用者實玩接受正式結案；6個功能／9案例80項通過，依[結案證據](../../research/audio-unification/README.md)承接，不重開。

- `shared-audio-manager.mjs` 是單一頁面執行期：`sharedAudioManager()` 安裝一組捕獲式可信手勢監聽，AudioContext 延遲到手勢才建立。滑鼠按下／觸控放開、touchend、click、非重複鍵盤事件仍可觸發重試。iOS 觸控 pointerdown 不當作解鎖；Safari interrupted／suspended 中先前未完成的 resume 不阻擋新手勢同步再次呼叫 resume。主城音訊啟動按鈕維持 click 專用；不假設瀏覽器一定允許／一定恢復。
- `createAudioEngine({manager,ownerId,...})` 預設使用同一 manager。隨頁面／功能掛載建立 owner，仍保留各 owner 音樂、音效、結算、duck、限流及 master/limiter 規則。停止／暫停／釋放只清除該 owner 的 source、gain、事件及解碼需求，不能 close/suspend 共享 context；主城可跨一般功能保留 owner，環境音使用獨立 lease。`manager.acquire({ownerId,onRunning,onStateChange})` 回傳 `getContext()`、`unlock()`、`output()`（獨立 gain 接到 destination）、`decode(path,{fetcher,kind,signal})`、`clearCache()`、`release()`。實際路由的 owner 生命週期由呼叫端負責，不能依靠引擎自動猜測目前遊玩模式；非一般功能專屬音樂不新增播放規則。
- 共享解碼 LRU 以完整資源 URL 為鍵，音樂與音效合計預設64 MiB，只保留有限 decoded AudioBuffer；超預算的單檔不進快取。相同 URL 的並行讀取共用一個 fetch/decode；一個 owner 取消不傷及其他消費者，最後一個取消才 abort，無主的晚到結果不入快取。owner 清理釋放本身引用與請求，快取仍能跨工作室復用。正在播放的 buffer 另由 owner 持有，故上限不是所有音訊記憶體的保證。
- 既有業務規則不變：音量、靜音、六首競賽池、原10首戰鬥音樂、主城暫用輪播、音效及權威事件映射不修改。播放來源仍固定正式索引。結算與重試沿用原合約。音訊模式、owner／context 狀態、局部快取統計及共用 cacheBytes/pendingDecodes 可從 `getStatus()` 追蹤；不把快取留存誤判為作用中的聲音。
- 明確注入 `contextFactory`（不傳 manager）是單元測試使用的隔離 context；正式工作室不得走此支線。音訊自動驗收的 live 聲音改走共享 manager，純測量的 OfflineAudioContext 是離線波形運算，不是第二個 live context。一般 route 變更只釋放owner而不重建AudioContext；真正非BFCache pagehide顯式清閉共享context、cache及手勢監聽，BFCache保留可恢復的manager，pageshow重新路由。
