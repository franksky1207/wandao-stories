# U3-E｜從自由開場到長期回歸：真實行動、音訊所有權與可承受的視覺成本

**研究範圍與基準**：`e392cd96de043f801d12268c4b0cd412b7be86cf`、U1/U2既有有效證據、九批使用者裁決及獨立庫最新 `91d8be334b3e872a9a50c05ac4e451bb7c8252e7`（知識正文 `9e5805dc1ef0f5addb6d8c38d26f01419bc9d078`）。本線只在本地隔離 HTTP 回應替換呈現程式或 schema 候選，正式遊戲、存檔、數值、美術、公開試玩未修改。所有播放皆為使用者現有授權的本地音源，不取用外部音樂、不產生或輸出音源。案例頁為既有正式入口或正式邏輯的隔離作者測試；不新增正式任務、NPC配置、題目或敘事。Chromium 151 合成視口，不冒稱真人、iPhone Safari、電量、聽感或實體手機效能已驗。

## 1. 首次開場、自由發展與放置生產的早期理解

正式入口目前透過 `src/immersive/formal-entry.mjs` 的 `onOpening({state,signal})` 留下開場呈現掛鉤；完成合法角色選擇且開場 callback 返回後才建立正式玩家會話。因此未來 E 的開場可引用 C 線有限 AVG 演出能力，不建立第二套開場播放器或另外的正式存檔。開場並非已存在的正式劇情，本輪不虛構劇情文字、開場獎勵或任務。U4 在 E 正文未產生時應以可取消隔離腳本測序、資源失敗、重新載入及選角；開場關閉/中斷沿現有 hook abort 措施，不提前保存半完成角色或讓錯誤演出阻擋合法世界。開場後世界完全自由。正式開場美術及具體正文仍由 U3 整體與後續授權處理，A 線另有真實入口構圖比較。

### 1.1 兩輪實際畫面與合法操作

原本正式新角在廣場只顯示短暫歡迎通知，無生產價值說明。第一輪於**實際新角色正式本地入口**中插入非模態、可略過的單次提示，導向既有「操作說明」視窗或直接消失。另在實際角色資源頁第一訪顯示一次情境式提示，說明資源積累與持有生產技能的關聯。不安排推薦活動、不強制研習／進工坊，不開新評分、不授權新功能。第一輪短橫與原本歡迎通知重複及重疊；繁中文字多，320×720 占22.2%，資源頁略過按鈕沿用普通 button 外觀太弱。第二輪精簡為：

> 你可以自由探索。生產技能會加快材料與金錢累積，為日後裝備製作、洗煉做準備。

「查看玩法」直接打開真有內容的既有說明；「先探索」或者實際移動/打開其他畫面一樣會移除提示；無 modal、無焦點強搶、無每日再次跳出。移除初次 welcome toast，非移除通用通知功能。資源頁的點擊提示改用同遊戲按鈕、44px 可觸控尺寸。詳細數值留在主動回查的既有說明：資源有基礎產率、持有對應技能Ⅰ每種材料 5→20/時；離線不到72小時最多生產12小時。此數值直接查 `economy.mjs`、`time.mjs`；不是許諾所有技能Ⅰ同時提升、不是把材料數字當金錢數字，也不誤稱研習門檻達成已習得能力。

| 視口 | 第一輪提示/畫面百分比 | 第二輪提示/畫面百分比 |
|---|---:|---:|
| 390×844 | 16.5% | 12.3% |
| 320×720 | 22.2% | 14.7% |
| 844×390 | 15.7% | 11.8% |
| 1024×360 | 14.0% | 10.6% |
| 1280×900 | 4.7% | 3.5% |
| 1440×900 | 4.2% | 3.1% |

六視口實際畫面幾何與截圖；第二輪HUD/共用控制遮擋0、按鈕44px、不新增外部頁捲動。第一輪與舊toast重疊是**視覺檢視發現**而非幾何數據顯示與HUD衝突；第二輪直接消除，不拿DOM測試冒充美感。實際點「查看玩法」看到原操作說明新章，點角色→資源，顯示實際材料產率5/時；點「略過提示」、關閉、重新載入，再進資源頁不重現；但手動操作說明仍能回查「生產與裝備」。無新增技能／無扣研習額度／無任務；時間造成合法基礎產出照原權威執行。**未做受試玩家理解或長期趣味測試**。

- [直式改前原型](evidence/first-direction-390x844.jpg)、[橫式重疊問題](evidence/first-direction-844x390.jpg)
- [直式精簡](evidence/refined-first-direction-390x844.jpg)、[橫式精簡](evidence/refined-first-direction-844x390.jpg)、[桌機精簡](evidence/refined-first-direction-1280x900.jpg)
- [資源首次使用](evidence/refined-resources-first-use.jpg)、[既有操作說明中的回查](evidence/refined-first-direction-help.jpg)
- [實際六視口、操作與存檔狀態](evidence/journey-refinement.json)、[共同腳本](journey-prefetch.cjs)

**U4實作契約**：Intro 綁真正新角開場完成後 `session.firstVisit`（已存在），正常保存重載、匯入舊玩家、切換活動均不再跳；不增加一個「回歸推薦」權威。每個經裁決的必要功能共用小型情境式說明元件，由實際首次開啟/合法活動觸發。候選在資源分頁以 `settings.u3ResourceHintSeen`、既有 service 持久化示範；正式以有界版本/固定 key 集合（例 `settings.helpSeen={version:1,keys:[...]}`）集中存儲，不用多套localStorage或每次彈窗新欄位。首次提示呈現即可記錄，關閉或離開不影響權威；失寫入當次仍可略過，日後可由既有說明查看。尤其競賽/問答有真實倒數時，**提醒必須在活動進入前或就緒非計時段，不占答題10秒、不打斷結果**。設定與收藏資料分開，失敗不阻斷活動。一次性提示不能用成每日待辦、領取或強制任務。

## 2. 全玩家旅程：意圖和合法權威不換成「活躍度」

已重用U2-G六視口正式新角色→自由探索→角色/任務→跨院→重載合法證據，以及 U1/CD 的長行程研習、裝備、競賽和戰鬥正式回執；此輪新增真正 D03 Q/N/C 兩輪完整事件及研習四輪。編排順序不等於玩家必須照做：

|玩家情境｜可做的事|具體工程契約、交叉工作線|
|---|---|
|第一次：自由探索、查看資源/能力、任務、學院|A共用邊緣提示；B保留41目的直接傳送；C開場不提供虛構任務。生產、裝備關聯說清楚但不引導某條「最佳」路線。|
|自由選擇能力／任務|真實能力門檻、真實任務存在且可承接才給導航。研究示例80技能Ⅰ保證研習14–27次係門檻不是習得（U2）。玩家可以先碎片、競賽、探索，毋須強制先做生產。|
|常駐行動、同地點與跨院|沿P既有行動欄/追蹤及手動取消，保持原目標不消失；本輪 B 新美術標記不得改合法命中/尋路。|
|問答／挑戰／AVG|C資源先準備、倒數只從四選項完整顯示之後；取消不扣、成功一次扣、完成後結果自然導向下一目標/原探索。三類探索原曲續播，E已實證。|
|任務／校外戰鬥|D子空間轉場與原位置/合法回執分離；一般、首領、里程碑呈現不增加等待與額度，事件音效不冒充新獎勵；真正召喚座標與傷害影響不能為美術偷改。|
|研習／競賽成長|D結果與真正門檻/資格詳情相接，不自動承接或傳送；每輪勝敗清楚，最終非冠軍也能是正向回饋，優先修現行略過/隱藏分數契約差異，不重算數學。|
|裝備／外觀／住宅／圖鑑|B嚴守真擁有物品、比較及收據；圖鑑首次實訪/正式對話保存；獎盃只投影已有13×4權威。住宅沒有學院歸屬，不給住宅學院篩選。紀事重要篇章以及跨院索引共用同篇章；不可暴露未解鎖圖片/秘密。|
|失敗／中止／背景／回歸|真正免費重試、72小時休眠及既有離線收益，不新增簽到、週次、推薦循環。不以播放聲音、畫面準備或縮圖可見判定交易成功；回到原有位置和合法任務進度。|

沒有真人實際長期玩E正式內容、開場故事和未創作任務仍欠；未證每個路徑玩家偏好，也不需要現在把所有路徑都變成教學頁。

## 3. 音訊：真實任務 Q/N/C 前後比較及終端回饋

在同一份已經過D03作者資料驗證的合法隔離 bundle，以實際瀏覽器 NPC追蹤、接受任務、問答錯誤→免費重試成功、三段AVG、物件領取、跨院燈陣操作、交付回報、學會折線截擊Ⅰ及重載。沒有直接呼叫活動結果 API 或注入進度；基準與候選各一個真瀏覽器新隔離context，兩者正式邏輯及內容相同。兩者故事額度均100→99→98→97，Q失敗保留100，任務完成、技能Ⅰ、進度重載保存，無JS及必要HTTP錯誤；沒有正式內容或正式存檔。

### 3.1 探索BGM所有權落差確證

基準 `workshop.mjs` 的 `screenShow('activity')` 與 `openActivity` 強制主張音樂權，`activity-view.mjs` 的 `startAndDraw` 又主張一次；三種活動本身沒有專用配樂。對照值為實際 Web Audio engine 的 track ID、位置、音樂 source數、世界 `trackStarts` 和 owner旗標，非假音樂計時器：

| 情境 | 原版：開始→經900ms（秒） / musicSources | 候選：開始→經900ms（秒） / musicSources |
|---|---|---|
| Q 真問答 | 2.25→2.25 / 0 | 2.59→3.54 / 1 |
| N 真劇情 | 3.89→3.89 / 0 | 19.10→20.16 / 1 |
| C 操作→成功結果 | 6.63→6.63 / 0 | 27.47→27.84 / 1 |
| 返回探索 | 原曲續播但活動時整段消失 | 原曲不中斷，結果、退出全程繼續 |

全程使用實際探索曲 `bgm-contest-light-01`，活動時天候聲停止，世界owner維持 `trackStarts=1`，C額外SFX owner沒有BGM。退出該會話後管理器0 active owner、0 pending decode（重載後另走新會話，不把快取當成播放）。候選沒有新增區域聲景、音源、或配樂資料。第一輪調整只處理Q/N/C；第二輪將畫面切換的音樂意圖改為一次帶入 `screenShow('activity',{music:...})`，避免鎖定活動恢復時短暫解鎖又停曲；保留研究/競賽/戰鬥專用owner與原曲復播、資料館/比較介面探索曲續播。正式施工必須回歸已結案的CD音樂連續與隱藏回復，不替換現有三首曲庫。

### 3.2 挑戰SFX從真交易回饋勝敗，不從遊戲內部動畫直接播勝利

原版C四個不存在的 sfx-* ID；此輪實際燈陣中三次操作與一次勝利聲共四次呼叫皆 returned=false。候選以現有試玩工作室映射的 `AV-WOOD-CLICK` 處理三次操作（全部真播放排程 returned=true），成功回執後（故事97而非98時）唯一 `G04` 播放亦 returned=true。修掉已證實的錯誤ID，**也抑制內層playSound(success/failure)直接播終端效果**：外層 `finishAuthorityChallenge` 成功回傳同一 sessionid 的已提交結果後才發送一次勝敗音效；純表演或未保存的成功不可播勝利。播放失敗不能阻擋合法結算或返回。

- 源碼橫向讀現有 challenge modules：實際有 `interaction`、`click`、`hit`、`error`、`success`、`failure` 等；原正式四種映射也遺漏 click/hit。沿已存在工作室的語意ID：interaction/click→AV-WOOD-CLICK、hit→P-S04-a、error/miss（確有不合法操作/未命中事件才用）→P-S14-a；success/failure→G04/G05由已保存結果唯一播放；未知cue不盲目當音效ID、不因新未知 cue 判交易失敗。若作者新增其他語意，先確認現有音效表、與C線共用字典。
- 終端 C owner 原本在結果一出就 dispose，音尾可能被截掉。候選在**結果畫面**保留同一局 SFX owner，返回或重試立即釋放上一局；不等音尾結束、不讓玩家被迫等待、不建立新曲。此保守路徑正常閱讀結果可自然結束，快速退場截尾為明確可接受的離場取消；未將勝利聲跨任意新場景一直播。背景、全域靜音及銷毀要清除聲部/待解碼，不能復播先前結果；正式第二輪依 visibility 給 C owner 同樣 pause 保護。共用世界 BGM 與各活動owner混音、音量、duck/limiter不重建。
- 參考 U2 D 真戰鬥峰值音效request與密度、U2 audio 已有 decode trace，先不改音量數值，重要事件優先，辨識終端 cue、重要命中與背景混音，非重要音效可合併/限制頻率，不刪技能辨識或讓聲音成唯一資訊。實際裝置耳聽、音場、飽和失真、背景/長時熱/功耗不能由 returned=true 判定；U4 真人聆聽同一合法配置對照，不新增情緒音樂或空間聲景。

### 3.3 二輪補強：合法失敗／重試及真聲部音尾

使用已存在的數學學院C63-1七珠奪尾（既有合法版本及配置），在同一 D03 隔離作者包以合法NPC對話接入；不是新創正式挑戰。改用不同挑戰以實際產生失敗，再重試成功；原任務前置及結算遵守同一引擎。控制流程比對兩種 `screenShow` owner設定、明確確認 `settled.lastResult.activity.id===sessionId` 且該活動已結束才播勝敗。實際失敗 G05 returned=true、故事98不扣；成功G04 returned=true、故事97，兩聲各一次，和其間三次操作音效的真排程結果一致。兩種結果音效已在現有音源索引各有1.32秒、1.6秒正式檔。失敗結果當下activeVoices=1，下一次取樣（腳本等待350ms+處理延遲，實際曲位置已經增加1.34s）0；成功結果當下=1，等待350ms後=1，續等2s之後=0。其間世界曲連續前進、owner=city-ambience/city-bgm/exploration-challenge；實際返回=city-ambience/city-bgm；完整卸載0 owner及0 pending decode。這證明正常閱讀結果時未被同幀dispose切掉音尾，非人耳混音證明、未做每種失敗及背景/瞬間退出的完整聲場驗收。

[二輪真失敗、免費重試、成功、音尾與解除owner](evidence/audio-flow-candidate-refined.json)。

[基準真合法Q/N/C完整操作與音效幀](evidence/audio-flow-baseline.json)・[候選同情境](evidence/audio-flow-candidate.json)・[原型及實際操作腳本](audio-flow.cjs)。詳細數值、錯誤碼、原曲位置、事件結果、狀態均保留；腳本只是研究伺服器HTTP回應替換，零正式寫入。

## 4. 120場景與80核心人物圖鑑：同一存檔內的有界集合

### 4.1 權威與最小結構

`src/player-state/model.mjs` 目前 schema5，`repository.mjs` 同一 IndexedDB current/backup/fence/receipt/checksum 權威。新資料候選只用 `collections.discovered={version:1,scenes:[...],characters:[...]}`，各唯一、排序、正確canonical IDs（120場景 `bg-01-01…bg-40-03`，80人物 `npc-01-01…npc-40-02`）。兩個索引與實際正式 asset index **逐ID完全一致**；若未來內容識別方式改動，應由唯一目錄生成驗證，不在多個呈現頁重複人工列200項。以全滿時估算 JSON 欄位約2.3KB，僅ID，無圖、介紹、學院/時刻重複資料，不另建資料庫或成就。造型/住宅擁有用現行 `appearance.outfits/residences`、競賽獎盃用 `contest.trophies` 現有13競賽四名次及次數，裝備不設歷史收藏；紀事用 E 創作之篇章與合法劇情完成回執的派生可見性，共用一篇多索引，不在場景/人物集合塞其他資料、不把收藏事件當篇章關卡或第二種保存權威。

**「首次實際造訪」**定義為 `world-enter-scene` 通過合法戶外姿勢、門口距離/地圖、活動/休眠/裝備鎖的權威驗證，且同一交易成功持久化場景位置；只對120學院代表場景。點地圖/傳送到院、相簿預覽、AVG回憶/夢境背景、資源被預取、取消尚未提交的進入都不算。成功提交後即使瀏覽器立即關閉，回到該合法場景仍可證明曾進入；不以瀏覽器像素是否畫完推翻已保存的世界事件。U4定點檢查正常WebGL→既有靜態備援或兩者都失敗的重載提示，若場景不可顯示仍需清楚重試；不可把資源曾解碼、hover或未成功提交當到訪，也不可讓渲染失敗吞掉合法已保存進度。

**「首次正式對話」**同樣以合法固定核心NPC接近及實際對話呈現意圖交易成功持久化為界。現有 `world-interact-npc` 有無動作dialogue、多動作select、單一direct，並可由追蹤直接進活動而沒有對話。候選以**同一共享純呈現決策**由 actionKey、世代與正式 actions 解析：一般對話、合法任務開場、實際選擇／交付／回報對話可記錄；純靠近、只有AVG立繪、回憶／夢境／幻想之間換背景、追蹤精確直接進Q/C/N/B（無NPC對話）不可記錄。若合法NPC當下對話由AVG畫面承載，仍依同一正式互動開場與真回執，不以 speakerId/visibleNpc 或背景ID推定收藏。若在合法對話持久提交後立即關掉瀏覽器，這是已正當發起的正式對話，而不是聲稱所有字元已paint/玩家一定讀完。一般居民/非核心人物不進80人圖鑑；正式人物尚未量產，作者必須使用存在目錄中且合法地圖/點位的 canonical core身份。

正式 U4 不複製目前 `taskActionKey`：第二輪候選由 workshop 提供既有 `taskActionKey` 給 navigation，`npcPresentation` 單一決策回傳合法動作，避免各處重新實作 key 或路徑分類；同一選擇供合法交易與UI分支使用，不能在UI另猜模式。具體對話是否有文字/開場實際呈現必須與正式作者規格一致，不能拿通用placeholder或活動選項名稱補數據。每次收據都在 existing service 交易內加至唯一集合，回傳是否首次可供不阻塞的小型UI回饋。重複合法到訪是no-op set，不額外重複收益。

### 4.2 舊版保護與實際遷移實證

候選 schema6，更新現有 `migrateState`/repository `parseExport`、舊版遷移白名單，不增加存檔位。schema0–4先走既有材料精度/行動/裝備遷移，然後新集合；schema5→6最小擴充；schema6嚴格驗證唯一、合法ID、已知版本、排序及scope。FNV現有checksum是**意外損壞檢查，不是防本機作弊／密碼學證明**，不宣稱外部不能自行偽造。

比較選項：完全空集合簡單，但會失去可證實的過往探索；從舊任務/已習得能力推測全部訪問或談過多個NPC不可靠。**建議保守正證回填**：現有校驗成功的 `world-enter-scene` 交易 receipt中合法場景 location，以及當前確切位於該場景；舊 `world-interact-npc` receipt 只回填確證有文字的 `mode=dialogue` 核心NPC，舊 select/direct 缺實際 UI 意圖，不能猜。現有正式遊戲尚無正式NPC配置；過去未記錄無法憑空恢復，日後再訪/再對話合法解鎖。若 schema5 已有同名未識別擴充，拒絕無聲覆蓋並走既有備份復原。舊格式可匯入新版；舊程式不應被要求讀新格式，須標示版本相容方向。

**實證1**：實際本地 D03 UI，以 schema5 實際走天文學院場景 `bg-02-01` 後返回，取出真的 `world-enter-scene` receipt。重新載入切換唯一 HTTP應答schema6，舊存檔原地自動遷移為只含bg-02-01、不改額度/能力；傳送到數學不解鎖場景；實際合法走進bg-01-01才新增，重複到訪不增；一般NPC `cdv-npc-math-contact` 對話不解鎖，已有正式藝術身份的隔離core `npc-01-01` 一次正式對話才解鎖、重複不增，重載後兩場景/一人物一致。這是隔離既有合法點位和核心身份的測試，不是正式NPC量產。真匯出/新parser, scope formal拒絕隔離檔、修改校驗一致的非法ID/重複ID仍被拒絕。另一個真正CDV IndexedDB 用既有合法門口實證：提交後回覆遺失由服務讀既有持久receipt、只一筆解鎖；重複到訪仍一ID；非法ID回滾；新服務接管後舊fence操作拒絕；不混用正式庫。初次腳本把scenePose送給戶外入口被既有合法姿勢守門拒絕，後以同一實際測得門口的 `sceneId:null` 重新執行**僅故障交易**，不再重跑已成功的UI資料。此為測試轉接錯誤已修正而非正式存檔錯誤。
- [v5/v6存檔、交易、錯誤守門](evidence/museum-migration.json)、[合法實訪](evidence/museum-actual-scene.jpg)、[腳本](museum-migration.cjs)、[候選純權威集合](discovery-contract.mjs)。

**實證2**（依獨立複核深化）：隔離作者包通過原D03 dry-run驗證，只把現有核心藝術身份綁到既有合法隔離點位、既有燈陣的引導改精確以測試原有分支；並非正式作者NPC配置。合法追蹤抵達core01、**正式承接開場**已解鎖；合法十題問答成功後精確追蹤 core02 直啟挑戰，無對話、core02 **未**解鎖；實際完成挑戰、正常走回core02正式對話才新增core02。沒有用立繪出現或滑鼠點角色圖片當對話，亦沒有偷加獎勵。
- [真承接與直啟／對話雙證](evidence/museum-dialogue.json)。

待U4：上述已證普通對話、承接開場及直接跳活動三條邊界；select/交付/回報、取消未提交、渲染真正失敗、舊schema0–4全既有備份樣本以及新正式匯出/恢復等需與現有測試定點合併回歸；不能把本輪隔離候選宣告完成正式施工。

## 5. 呈現與權威載入拆開：條件式模組預取

U2已證 `workshop.mjs` 靜態掛載入口使標題即下載29個活動模組、約1.708MB未壓縮量；不要把正式角色、能力、戰鬥合法權威validator或正式目錄刪掉換快。U3在真正正式本機入口比較兩種**都延遲呈現載入**的方式：
- `lazy`：合法活動mount才import現有 `activity-view`；
- `confirmed-study-intent`：使用者確定研習計畫且同一 service 已提交合法行程後，若可見、非saveData/慢速2g，在實際跨院尋路中預取該**一個既有呈現入口**；共用單一promise，失敗清promise、mount前再查signal；選學院/只開研習規劃並關閉沒有預取。ES module import不能一概中止下載和解析，取消只能阻止舊generation掛載，已載入模組留作會話快取；不載全院、不預載所有圖/音訊。

同一個隔離HTTP為 `activity-view.mjs` 首次回應故意加350ms控制延遲，使用者真正點擊從新角色安排數學一研習、合法導航、5秒播放、一次結算（不是模造），交錯lazy→prefetch→prefetch→lazy。四輪各研習100→99、沒有習得任何技能、0 JS/必要HTTP錯誤。四輪首屏均202請求、7.84MB，同U2 lazy相符；初始不下載活動檔。第一輪額外探索提示/角色/放棄研習，故特定後段總資源數不宜與其他輪直接相比。兩輪預取開始後3.16/3.20秒模組ready，按需於實際mount才開始（0.99/0.77秒ready），已在行程中開始重疊工作的可行性成立；並非碼路徑耗時必定降低的證據。

|模式/輪|確認→研習場景可見（ms）|確認→正式研習結算（ms）|角色建立初期請求|
|---|---:|---:|---:|
|lazy 1|13,296|21,099|202|
|確認後預取 1|12,415|18,365|202|
|確認後預取 2|17,802|25,629|202|
|lazy 2|14,280|21,089|202|

這是受並行其他工作負載、真導航及素材解碼影響的localhost條件實驗，不證明尾延遲、手機或真網路速度提升，不用其時差承諾效能。**採用候選的必要條件**：U4先單線重測首屏及同一活動冷、熱、弱網/慢CPU、取消、重試、鎖定活動恢復及旋轉；若預取導致明顯可重現的地圖/輸入延遲，保持按需而免預取。優先載真正必要資源，不將所有裝飾背景先載入，不改資料權威、引導路徑與正式5秒。每個階段 pending/abort/generation檢查，直到實際首張可用畫面—not only `import()` resolved。原始[四輪ResourceTiming與單調時鐘](evidence/journey-prefetch.json)、[原型腳本](journey-prefetch.cjs)。

## 6. 跨B線圖庫資源實證：縮圖、原圖、可見窗口與回收

採 B線已用現有正式素材等比例/適合卡片裁切產生的524張研究縮圖，不另外生成美術。實際精確分類為 atlas41、scene120、core80、outfit242、residence41＝**524**。B先比較視覺/篩選，本線獨立用真Chromium解碼和ResourceTiming對同一24場景抽樣（8院每院3張）比較原圖eager、候選thumbnail eager，再用120場景視為已合法解鎖的成本極端研究，連續滑動列表窗口＋160px緩衝；這個極端不表示玩家初始獲得全部圖鑑。真正未解鎖場景不應先下載完整圖，僅合法點大圖後才載原圖。

|模式|初始已解碼幅數|初始傳輸|以實際natural尺寸計算的附著RGBA估算|
|---|---:|---:|---:|
|24原圖全載|24|11.667MB|143.97MiB|
|同24縮圖全載|24|0.137MB|1.46MiB|
|120縮圖可見窗口|38|0.203MB|2.32MiB|
|120窗口快速捲到底|38（總讀76）|累計0.417MB|2.32MiB|
|返回頂端|38（沒有再傳下載）|累計0.417MB|2.32MiB|
|依法點大圖|39|累計0.727MB|8.32MiB|
|關閉大圖／卸載列表|38→0|無額外傳輸|2.32→0MiB|

同24原圖實際源檔 11,659,796B，derived130,228B；全120原圖58,881,682B、縮圖635,152B。窗口回收測量的是DOM移除src及附著實際decoded的像素估計，**不是實際瀏覽器/GPU resident memory被完全釋放**；cache、decoder中間峰值及OS由各裝置量。測量Chrome localhost並行時取decode完成個別記錄，不宣稱網路實效；所有實驗真正解碼成功無JS errors。 
- [連續滑動與查看原圖](evidence/thumbnail-window.jpg)、[完整大圖](evidence/thumbnail-full-preview.jpg)
- [ResourceTiming及實際解碼數](evidence/thumbnail-cost.json)・[腳本](thumbnail-cost.cjs)。重現先執行B的 `prototype/prepare-thumbnails.py` 生成純研究縮圖，不提交重複原圖。

**U4 契約**：縮圖與原圖路徑及同revision索引共用，對尺寸/構圖/亮暗/鎖定格式由B/A裁決；不可拿 CSS 縮放原圖假裝省下載、縮圖不能永久替代原畫或偷降正式畫質。優先視覺一致的卡片尺寸受限解碼，合法大圖永遠原亮度。連續滑動不手動分頁，保留焦點/捲動/快速篩選；對可見窗口保留placeholder與一至兩屏受限取得，過期請求只進安全cache、不將錯誤圖片放回新項目。關閉/切換清除觀察器/畫面資源；大圖預覽取消則清 owner。針對不同視口、鍵盤及觸控、篩選和快速重新進入一起實測，持有狀態變化不重載所有圖。沒有必要在首次標題下載524張。

## 7. U4橫向技術成本、依賴順序及驗收門檻

|工作與順序|既有唯一底座／不得另建|最低可用證據及回歸|
|---|---|---|
|前置共用設計語意與資源世代，A,E共同|沉浸框架、影音manager、正式玩家服務與scene/owner|固定六視口同情境畫面前後、文字可讀、地圖/玩法主體，縮圖/顯示/隱藏、視窗旋轉不重置。禁止新畫質選單。|
|權威收藏 schema及遷移，E/B/C需先確定契約|現行 service/repo/fence/receipt，canonical NPC、scene/catalogue|真v5/更舊受支援備份、回復、跨分頁、重複、scope、進入／直啟＆正式對話、背景中止與音訊錯誤；圖鑑依合法事件、不曝未解鎖全圖／劇情秘密。|
|A/B/C/D局部演出、合法展示與內容作者支援並行|現行導覽、活動鎖定、固定玩法/戰鬥數值|C完整10秒就緒後才計時（所有圖文/選項；失敗/取消不卡權威）；D召喚真幾何與原攻擊權威若有差異先裁決；B住宅無院籍、裝備不重複比較；Q/C/N共用探索曲。|
|E開場/情境教學、音效路由、條件式預取於可用底座接入|同一合法會話與實際內容，無新留存、經濟權威|真首訪一次/重載無；功能首次提示可略過、可回查，不占玩法計時；音訊owner成功/失敗/重試/進出、mute、背景與可見性、不重複＋所有權與現有專曲。|
|最終橫向效能/玩家旅程/存檔複核|U1/U2/AB/V/P/CD已有效證據|實際新角到原選擇活動，再合法結算/返回/取消/離線；用同場景/配置原版及候選，挑受影響樣本而非重跑158挑戰/200全關/長模擬。外部正式驗收另列。|

**裝置與效能方案**：
1. 現行六視口 320×720、390×844、844×390、1024×360、1280×900、1440×900（觸控模擬＋桌機鼠鍵），軟硬件固定且不與其他瀏覽器平行干擾。必要再測真iPhone Safari、iPad／Android Chrome、桌機Safari或可用平臺；不能取得就明列實體驗收限制，不叫合成視口真機通過。旋轉、工具列、safe-area保留既有契約。
2. 同樣的合法場景/戰鬥亂數/視口，至少多次冷／熱資料、正常與節制網路、低CPU實測：首畫面可操作/首次活動等待（從玩家意圖到可用首幀）、長幀與p50/p95影格、峰值/回收、解碼/HTTPbytes、canvas和WebGL context數、物件/事件/計時器、音訊owner數、cache與真正活動Buffer。觀察畫面質感/清楚主角/導覽/攻擊範圍，而不是固定FPS數值唯一驗收。長影格有可重現顯著退化，先找到shader/過量解碼/重複layout/無效工作，最佳化程式。不同活動用同情境基準，沒有統一的畫質裁決。
3. 受限預取先保正面資源、已選意圖/當前畫面，避免背景請求擠掉前景必要資源；記錄取消數及無價值bytes（不能以較少等待掩蓋更多資源耗用）。圖鑑大量列表和密集戰鬥持續遊玩後拆除/再進、資源及遊玩時鐘正常。Lru decoded audio cache64MiB不等於總活躍Buffer（U2音訊估算探索+最長首領可能超95MiB），須分開 owner/cache/實設備峰值；不能為省記憶體先放棄已結案原曲續播。
4. 如果同條件下真實實測仍證明無法維持品質，在使用者既定裁決範圍可自動降低**非必要裝飾性**特效密度/更新；不先降低手機畫質、不增加高中低設定、不降低正式美術/角色辨識/技主要效果、實際攻擊範圍與數值。現有正式操作不需要被迫等完整音尾或轉場。

研究來源：獨立庫[首次體驗](https://github.com/franksky1207/game-dev-knowledge/blob/91d8be334b3e872a9a50c05ac4e451bb7c8252e7/knowledge/ui-ux/first-time-experience.md)、[任務與資源就緒](https://github.com/franksky1207/game-dev-knowledge/blob/91d8be334b3e872a9a50c05ac4e451bb7c8252e7/knowledge/performance-resources/asset-readiness-prefetch.md)、[schema evolution](https://github.com/franksky1207/game-dev-knowledge/blob/91d8be334b3e872a9a50c05ac4e451bb7c8252e7/knowledge/data-reliability/schema-evolution-and-migration.md)、[影音生命週期](https://github.com/franksky1207/game-dev-knowledge/blob/91d8be334b3e872a9a50c05ac4e451bb7c8252e7/knowledge/audio-design/audio-lifecycle.md)，搭配U2 G/audio source evidence、A/B/C/D研究。沿用U2已實讀的[ResourceTiming](https://developer.mozilla.org/en-US/docs/Web/API/PerformanceResourceTiming)、[Microsoft XAG105](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/105)、[Andersen等CHI2012](https://grail.cs.washington.edu/projects/game-abtesting/chi2012/)；引導是否能降低人類操作負擔仍待使用者實玩，不從外部案例引入其他遊戲的簽到、留存、世界規則或新音樂。

本線的交付結論：**研究原型和可施工契約已明確；非正式遊戲已完成或U4授權。** 舊版收藏回填僅正證、實際到訪及正式發起對話是權威界線（像素不是存檔權威）。首訪提示及條件式預取以真正合法情境實驗支持；在U4選擇採預取需重測技術成本（不是新的遊戲規則裁決）。音訊修正及特效最低品質以真實實測，不重研究已裁決的不新增聲景/情緒曲庫、不暗中導入其他遊戲制度。

## 重現

已存在 Node.js、Playwright、Chromium 環境；所有網路請求僅127.0.0.1、本地專案既有授權資產，不安裝依賴、不提交或修改正式程式。任一腳本可輸入正式根路徑、隔離輸出目錄，例：

```sh
node audio-flow.cjs /path/to/wandao /tmp/e-audio
U3_AUDIO_VARIANT=candidate node audio-flow.cjs /path/to/wandao /tmp/e-audio
U3_AUDIO_VARIANT=candidate-refined node audio-flow.cjs /path/to/wandao /tmp/e-audio
node museum-migration.cjs /path/to/wandao /tmp/e-museum
# 若合法UI已完成但故障測試需重新跑，只接續現有museum-migration.json
U3_MUSEUM_TRANSACTION_ONLY=1 node museum-migration.cjs /path/to/wandao /tmp/e-museum
U3_MUSEUM_DIALOGUE_ONLY=1 node museum-migration.cjs /path/to/wandao /tmp/e-museum
node journey-prefetch.cjs /path/to/wandao /tmp/e-journey
U3_JOURNEY_REFINE=1 node journey-prefetch.cjs /path/to/wandao /tmp/e-journey
# 使用B的prepare-thumbnails.py產生working/，再傳該目錄
node thumbnail-cost.cjs /path/to/wandao /tmp/generated-B-working /tmp/e-thumbs
```

`PLAYWRIGHT_MODULE`、`CHROMIUM_EXECUTABLE`可指定；縮圖腳本依相同路徑準備，不額外下載。關閉全部研究瀏覽器context，無正式分支或部署。
