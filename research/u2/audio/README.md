# U2 橫向補強｜聲音是情境與可辨識的回饋，不是每個動作都加一聲

研究基準：萬道 main `da65e455de980e477d2d1608ca1d35382fa6ff29` 程式／資產（U1已結案，後續main變更僅研究文件），通用知識 `9e5805dc1ef0f5addb6d8c38d26f01419bc9d078`。本線補B/C/D/E/G共同的**實際發聲接入、轉場及成本**，不是重做CD室內連續配樂、戰鬥音效全量驗收或創作新音樂。全程只讀使用者正式本地音效庫；無音檔輸出、無生成／下載外部音樂、無正式程式與資料變動。

## 1. 全遊戲現況：實碼、權威與品質不同層次

依 `docs/10-美術與音樂規格.md#七全遊戲音樂音效與場景所有權`、`docs/07-互動與演出規格.md`，共用 AudioContext、64MiB解碼LRU、音樂70%／音效35%、共用靜音、合法手勢解鎖、重要音效優先與ducking、原曲位置延續均保留。1280/手機等一般視口及CD結案證明生命週期代表情境可運作，而非正式全部音訊品質已驗。所有結果只讀權威或由合法回執顯示，音訊失敗不得阻斷遊戲。

| 場景 | 實際程式／音源 | 研究機會，不等同施工授權 |
|---|---|---|
| 主城／40院戶外、室內館舍、住宅及普通功能窗 | `src/main-city/environment.mjs:142+` CityAudio單一探索會話，3首既有輕快競賽曲（暫定最終曲庫未裁決），所有院目前共用輪播；天氣噪聲床獨立owner，戶外才發聲，無腳步聲 | B線聲景位置／距離（另有模型實驗）；各院特色不等於40首專曲，先辨識場景需要的少量聲音母題，維持既有同曲同進度。日夜及天候真正未決；不強加腳步聲（既有正式選擇）。 |
| 研習 | `src/study/workshop.mjs:129,182–192` 兩首既有輕快曲、有效研習進入時選一首，普通P-S14-a／大成功G04（0.184／1.60秒）；同院連續底層批次不重啟 | E線已量測；長行程的重要回饋有視覺增量，G04兼作戰勝及大成功，需比對長時疲勞、音量、是否宜較輕量的短提示，裁決後才換，不擅改5秒及大成功。 |
| 競賽 | `src/exploration/activity-view.mjs:255–277` 同賽各輪同曲（各輕快／熱血3首），13種CUES事件映射；非冠軍一律`finishBattle('lose')`用G05 | E線獨立辨識非冠軍也有獎盃、獎勵，是否應用較中性回饋是品質問題，不把非冠軍改成勝負權威；不重新平衡競賽。 |
| 正式任務Q/N/C | 下節有專項接入差異。Q無逐題SFX owner；N共用scene-view但無段落cue、專曲owner；C現有音效owner但呼叫錯誤ID | 具目的的動作、對話節拍、合法結果才觸發；不是每頁、每字或每秒倒數加音。正式內容尚未量產，不能把工作室的聲音能力當正式內容已接。 |
| 正式任務／校外戰鬥 | 10首分一般／首領各5首，正式事件resolve、音效密度合併、來源段／接觸／狀態語義、一次結算。 `src/audio/audio-engine.mjs` 已有優先序、合併、voice limit、limiter及ducking | D線只調整演出、實體清晰度與重要提示；不得讓技能亮度、音效響度或pan暗示錯誤攻擊座標、虛假命中，或重播已處理的事件。 |
| 首次開局／紀事／收藏 | 正式開場及標題遊戲音樂未製作；紀事與一般館舍沿探索配樂，裝備／所有權已有實際資料回饋 | G/C/F線的首訪、紀事及獎勵層次以真正取得、重要事件為準；不無條件播放勝利聲、不播放不存在的正式故事或物件。 |

## 2. 兩項可追溯的實作落差：不是美學主觀偏好

**A. 正式挑戰的音效ID並非正式音效索引。** `src/exploration/activity-view.mjs:196` 傳給`mountLevel`的四個語意cue映射全部以不存在的 `sfx-*` 開頭，正式`assets/sound-effects/sound-index.json` 123筆、family均查無這四個鍵；`playEffect`在解碼前即計`failed++`回false。舊測試工作室 `web/development-center/interaction-workshop.mjs:120–126` 卻是實際正式音效ID。這是可重現的正式挑戰呈現接入差異，非勝敗、資產缺失或玩家音量問題。

[重現腳本](audio-route.cjs)・[實測數據](evidence/audio-route.json)：真 Chromium 151，可信點擊解鎖 Web Audio，讀本地正式索引，從實碼抽出四個正式挑戰路由，用原 `createAudioEngine` 呼叫；對照既有工作室同四語意ID。

| 語意 | 正式挑戰所傳（failed／played增量） | 工作室對照（failed／played增量） |
|---|---|---|
| success | sfx-shared-success-01（1/0） | G04（0/1） |
| failure | sfx-shared-failure-01（1/0） | G05（0/1） |
| interaction | sfx-ui-click-01（1/0） | AV-WOOD-CLICK（0/1） |
| error | sfx-ui-error-01（1/0） | P-S14-a（0/1） |

8次呼叫4失敗4成功，成功4個本地資產HTTP200、播放已排程、零JS錯，靜音將activeVoices 3→0，釋放後owner=0、pendingDecodes=0；cache保留583,912 bytes（非聲音仍播）。**這是實際引擎／索引／音源的隔離實驗，未在正式任務完整進出流程聽感驗收，亦未錄音。** 不用新增音檔即可先對齊既有語意，但正式挑戰、Q、工作室間還需核對click、hit、complete、interaction等實際回呼。只修ID可能仍有終端音尾截斷的風險：`level-adapter.mjs`結果queueMicrotask交給外層，`activity-view` await權威結算即dispose challenge owner；引擎dispose只在音樂nodes存在時做音樂fade，無BGM的challenge owner會直接停止SFX。因此建議U3先裁決共同語意路由與**合法結果後只播一次**的結果owner／短淡出，不把播放成功當作交易成功、不要為等音效而阻擋返回。此截尾風險為源碼時序推導，未聲稱實際結果尾音已查驗。

**B. Q／N／C沒有專用BGM，現行world soundtrack卻被無條件停掉。** `workshop.mjs:171–179` screenShow(activity)一律`worldAudio.setExternalMusicActive(true)`；`activity-view.mjs:345`startAndDraw也如此。正式N renderNarrative只建立場景view、Q renderQuiz只畫題面、正式C只有sound owner＋SFX且無playTrack（參見169–225）。例外僅紀事錄、競賽／校外選擇以及off-campus結果解除（74／126／350）。因此實碼表明Q/N/C入口會主張音樂所有權、CityAudio暫停、且未選到專用BGM。這與docs/10「只有進入真具有專用配樂的活動才暫停原曲」存在落差，不推論全部工作室或CD室內場景配樂有問題。此為源碼追溯，未重跑C線十題/劇情流程收集聲音。建議U3定點裁決：一般C/Q/N維持世界配樂還是有意識的安靜段落；如果採沉默，須明示有意圖且不是意外owner奪取。任何確需專曲的敘事資料才轉交owner，失敗不應阻止遊戲，返回保持原曲／時間。

## 3. 聲景與成本方案：保守重用、按價值增加，拒絕全庫預載

- **基準A：修真正接入落差，保留目前曲庫及分流。** 成本最低；和C線正式題面、故事節拍、挑戰接入同步，可測同一事件的合法發聲。主城探索曲序與室內延續不動。缺少各院情境特色的品質機會仍留待研究。
- **候選B：情境語意／位置與事件分層。** B線已對9路徑不同半徑聲景模型實驗，建議場景具有水／風／設備等明確情境才建立少量局部環境owner，由真位置決定增益、短平滑轉場，控制最高2個可辨識位置聲源等模型參數須先依人耳、裝置裁決。勿把模型視為聲音已完成，環境聲加入後是否獨立音量是新UI取捨；必要警示不應被環境聲遮蔽。
- **候選C：重要敘事／活動才取得配樂意圖。** 按C線有限宣告式節拍資料，普通對話原曲連續、重要轉折可短音色提示或適當duck、確有理由才交接專曲；避免5秒一換曲、每次成功播1.6秒、重複日常成為提示音疲勞。U3逐類場景判斷，外部新音樂或音效若有必要需使用者授權，非本輪選曲決定。

PCM成本用現行曲目時長及44.1kHz立體聲Float32估計，**不是壓縮下載大小或實際裝置峰值**。3首世界暫用曲合計264.93秒／約89.14MiB，2首研習184.93秒／62.22MiB；5首一般戰鬥約177.4MiB，5首首領約204.8MiB，3首熱血約97.6MiB。在48kHz context將再增加約8.8%。若世界保留Loop Town 39.86MiB，戰鬥播放最長164.57秒約55.37MiB，兩owner就可能持有95.23MiB（同一Buffer若共用不重算）。現行LRU 64MiB只管cache，不是owner的總活躍記憶體，`playTrack`保存Buffer在`parts`、pause保留合法續播；應分開量測decoded cache、owner仍持有與decode暫存，不為省記憶體放棄原曲續播。優先沿現行lazy解碼、同URL去重、限制意圖預取；若未來實機證實高記憶體才比較長BGM採媒體串流與短SFX全Buffer，串流有loop精度、N03前奏分段、seek、resume、CORS等成本，絕不先更換共用引擎。參考[G的依條件載入與風險](../g/README.md)，不得一次載全16曲。

## 4. 外部原則與下一階段裁決／驗收

2027-01-02 查閱：[Microsoft XAG 105](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/105)依重要資訊區分音量與非聽覺替代；現有音樂／音效／全域靜音權威保留，若新加入語音/環境聲才研究新分群，不能令音樂問答與倒數僅靠聽覺並影響公平。[Audiokinetic Wwise Interactive Music Transitions（官方Project手冊）](https://www.audiokinetic.com/download/documents/WwiseProjectAdventure_en.pdf#page=168)概念上用情境間轉換規則而非隨每事件換曲，不安裝或導入Wwise。[MDN Web Audio practices](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices)說明短樣本buffer與長曲串流不同成本、可信手勢，非Safari實證。獨立通用知識[音訊生命週期與聲部模型](https://github.com/franksky1207/game-dev-knowledge/blob/9e5805dc1ef0f5addb6d8c38d26f01419bc9d078/knowledge/audio-design/audio-lifecycle.md)的固定版本實驗比較同頻率／獨立訊號fade與聲部排序；不可把模型增益直接當正式混音參數、無更動正式曲目。

U3建議優先處理兩項接入差異，按聲音語意（操作、可辨識的重要事件、情境環境、結算）與真權威事件作同一份契約，並與A介面回饋、B聲景、C敘事/Q/C、D戰鬥、E養成、F取得/G首次和回歸交叉核對。U4如批准須測**實際玩家流**：同一合法情境第一次／第二次重試、正確與錯誤、取消/背景/重載、結果與返回、mute（聲音不是唯一提示），音效一次、owner/播放位置/聲槽/載入失敗與p95、重要線索可辨識、長時實際聆聽與真機Safari。U2並未代替真人或真實裝置聽感與記憶體/耗電驗收、未創作題目/劇情/音樂。與CD室內已通過證據區分，不以單一隔離指標認定藝術品質。

## 重現

在已有 Node／Playwright／Chromium 的環境，`PLAYWRIGHT_PATH`、`CHROMIUM_PATH`可指定；`node audio-route.cjs /path/to/wandao /tmp/u2-audio-output`。腳本只在127.0.0.1服務既有正式索引與音效，結束關閉context和browser；不需要下載依賴、不輸出音源、不寫正式repo與存檔。
