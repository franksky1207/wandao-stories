# 第3批前置｜既有程式與資料盤點證據

**歷史證據：原前置規劃時點的查閱、統計與獨立判斷保留；其中舊3B～3F執行預算及樣本建議已退役，不作現行要求。現行方法見[主計畫](README.md)，3A已正式結案，後續均未授權執行。**

本文件為主規劃的唯讀來源附件，非第二套進度。所有程式均未執行；以source固定commit之實際資料核對。

## 第3批前置盤點：數學研究程式、測試與承接（唯讀）

本次僅規劃、靜態讀取及核對**既有**研究證據；沒有 import 或執行任何研究引擎、沒有執行測試用例、沒有新模擬、沒有改寫既有來源、沒有施工3A–3F。基準為第2批裁決完成的 main `5bb65d40992e2e1e5a1163d0f191d0bf659dd8b3`。實際 GitHub compare `efc197423dcf9807712e4199ef12ec3260f42bec`→`5bb65d4` 為 ahead 12 commits、behind 0； `research/balance-model/` 只有 README.md 異動，所有61個程式（60 .mjs、1 .py）原 Git blob 不變。以舊基準完整 Git tree 對本機程式內容計算 Git blob SHA-1（非只看檔名）；60 .mjs 全相同，剩餘 `contest-portfolio.py` 由主協調者在固定commit讀回、核對原blob `5344fee46a5ba4902c5033a769a3f4edb0039ee0`，讀其實際源碼。逐檔完整清單、分類、原blob及可見靜態本地依賴見文件末表。未將舊README中的重現命令真正執行。

## A. 可直接承接的核心與資料

1. **純公式、非戰鬥與合法資料優先保留。** `battle-precision-model.mjs` L12–46 的 `effectiveGear`、`normalDamage`、`extraQuantity`、`affixBaseline`、`sampleAffix`、`BATTLE_START`（1150生命、108攻、5%暴擊、1.5暴傷、四個有效上限.75/2.5/.35/.55）、獨立亂數流可抽成單一共用純函式，與 `battle-integrated-model.mjs` 開頭重複版本核對後只保存一份新版入口，舊檔歷史不動。沿用19詞綴的正式欄位、截斷常態品質、主副合法、區域加乘法、額外數量機率。敵方不自動繼承玩家暴擊/詞綴；只以敵方自身合法屬性代入。
2. **數據先編譯，不重創作者候選。** `battle-integrated-candidates.json` 保留64種256階、829段與40件道具的候選及能力ID。 `battle-integrated-build-candidates.mjs` 是當時以981ae82的兩份正式文件/原combat-candidates輸入編譯器，含段係數、合法來源及段索引；可移植其*解析/驗證方法*，不得直接重跑覆寫封版表或以歷史名稱對接。另接最新80敵配置（177技能位/23道具位）、296效果研究、安全/控制來源、封版A＋M和23裁決model-input-contract。用穩定ID連結，所有段的0傷害（療/控）仍是合法事件，不能用正傷害過濾全部能力。
3. **養成輸入保留。** `lifecycle-final.mjs` 的權限/研習門檻、十軸、熟練、故事每週、裝備抽樣、40%原價分解、25%合法折扣、11料、研習/故事互斥、競賽、生產等既有非戰鬥流程； `contest-final.mjs` 的 `sealedRound`、`settleOutcome` 等及依賴 `contest.mjs`、`contest-portfolio.mjs`，不重跑競賽配置LP/整數求解（Python+NumPy+SciPy）。`curve-loadouts.mjs` 與其audit的已付費合法製作/洗煉和權限見證可沿用。普通ivOrdinary每槽一次製作二選一，ivWash每槽四次製作＋四次洗煉、至多兩鎖，ivHigh每槽十次製作＋十六次洗煉、至多四鎖，ivPerfect合法理論+25%上緣而非抽樣/真人正常可得；四組不得隨戰局結果重新抽裝。
4. **必須適配養成耦合處**：`lifecycle-final.mjs` L81目前用舊倍速門檻，0起2倍、120/480/1200開3/4/5倍；須改新版0/40/160/400（4倍僅條件候選，邏輯結果不因倍速變）。L266、336以`ACT.some(id=>ranks[id])`作參戰資格，會錯允許純治療，須改實際已習得階合法傷害判定（不可借高階/道具、正式62種I階）；不要重研究非戰鬥、不要讓原文禁通關重打改變。L135–145合法權限/道具守門保留。原 `battle-dense-lifecycle.capture` 用 `onBattleSlot` 保留相同固定研究時間窗，不實際戰鬥，為配對控制，並用ownerHash保存slots/builds；新版同一組已擁有輸入/非戰鬥軌跡可作比較樣本，**原fight slots/遊戲週不能不經新資格、倍速和戰鬥時間便宣稱新版合法生涯**。3F必要重新評估戰鬥時間對養成資源/活動排程耦合，不以舊158/160通關率作驗收門檻。原兩次同配置失敗停候、13/8週間隔是研究玩家政策、非遊戲懲罰。
5. **精確事件時間工具**：`battle-precision-model.mjs` L69–77 1e9納秒邏輯時鐘、MinTimes、小根堆，`Q`按時間排程，觀測step只分箱、不影響權威事件或亂數。可保留事件佇列、穩定次序、生命區間觀測、零命中就緒計數、去重、獨立隨機流等設計。這是研究時間架構，不是正式引擎固定步長裁決。舊role單方、幾何、終局不直接沿用。

## B. 必須重建的新版共用底座（預計3A，非本次執行）

|舊代碼實證|新版必要接口或適配|原因/不通過例|
|---|---|---|
|`battle-precision-model.mjs` L174–187 必encounter.boss、90秒固定王、120停小怪、180秒上限，L521/L649 勝需≥120；L295甚至減最後一個物件當王|統一wave plan / planned roster / remaining planned IDs；160常關無王、40王獨一指定ID，合法清場提前波、原定時間照生、每關各自Boss條件、時間上限候選120/180而非最早通關限制|Q9–14；空場若下一波待生不能贏，最後當刻已承諾合法事件先結清、同亡失敗；今後召物/投射等非預定必殺實體不能延遲勝利。|
|L181–188 `d,ang`極距狀態；L362 `abs(e.d-center.d)`查附近、L447用徑向距/角差<.8分群；L280按一維距離推進|地面x,y,[0,1]及正式半徑；停止/普攻合法中心距離、網格與有限排斥、技能強制位移優先；2D segment/ray/circle/cone/路徑及真正碰撞；歷史研究距離乘候選scale .07（.06/.08）且中心搜索與實際碰撞分開|Q1/2及第1批裁決；**等極距、相反方向的敵人並非彼此鄰近**，徑向代理會把它們當同區/鏈靶。普通技能數字不能無條件加圈，立繪遮擋/裁切不擴大碰撞；禁止以數值化名義省略命中差異。|
|L162–174 單一玩家HP/attack/gear/skills，L631–639 敵迴圈只有普通raw attack與玩家閃避，舊e.cd到期就緒與玩家先可參考|統一actor/side/authority/target/root/segment/trigger ID、HP/屬性狀態，敵主動及道具與普通時計獨立；合法友/敵/自身/無旁靶等逐段而非渲染；死者不可發新根、每個原生／有限反應各結算後重新驗證|Q1–2，80正式配置未實際接入舊引擎；不能把敵人的有效主動總DPS直接加在普攻常數之上。|
|L329–361 控制主要操作敵人；L406–408 `e.marks[key]`僅按技能key，源碼坦承12D無連續刷新／轉移；L567 跳過 `killLink` / `dotTransfer`用unsupported計數|玩家合法暈/凍阻止新主動、冷卻繼續、既有效果按契約；緩/純移動束縛/位移/嘲諷對固定玩家自然無作用，不替代；硬控遞減窗與倍率候選；DoT key=(施放者ID,技能/來源,目標,契約槽)、全域明文共享例外|Q3–4、Q8；同名異施者效果不可覆蓋、同施者刷新/疊加/共享槽/上限不能因換model被改。位移阻牆不是拒控Q，Boss免移及硬控明文承接。|
|L220、L528、L603 `summons`只有數量/expired timestamp Map；未呈現不同施者、敵方召物、承傷替身，舊終局只看active敵|actor ownership與獨立召物權威生命週期、一般召物不可傷/阻路/選靶，35A才有承傷、倒下、II以上合法誘導普通敵且無永久嘲諷；死亡後既有召物依原終止條件存續，終局清除|Q5–7、Q13；不得將具象跑者/幻影/地形畫面轉成可選敵；35A I不能提前開解鎖效果。|
|L410–465 impact/native及I終端區分、R反應與獨立crit/qty種子；舊步長、5倍、同刻早勝等歷史測試|抽純公式、保留先前合法I終端、不套二次暴擊，補權威source actor/skill/item/召物父來源與歸因；禁止未授權多根/死後根、每一不同來源事件獨立；Q15重試合法種子重新抽取、數學配對種子與正式玩家重試分離|Q1–15；Q22按實扣及合法治療/控制、時計輸出必要歸因，不保留全程逐擊紀錄作玩家存檔。 |
|L89–157 createHealthTrajectory 硬分[0,90,120,180]三段，源碼輸出每秒/事件trace可選|窗口依新wave/王實際登場切分或通用分桶；固定大小整體統計，代表失敗才開原始trace，保留有符號實血與低血連續區間|Q21低血25%純視覺；Q22當次統計和歸因。Q16暫停、Q17離開重試、Q18浮字150ms、Q19普通10Hz和關鍵即時、Q20近期6/8、Q23原子保存保留作介面、權威事件/時鐘的契約及後續正式驗收，不在數學工具中做UI、存檔或正式引擎。|

3A規劃用同一份可編譯的技能／道具／敵人／場次與玩家schema、一個權威研究底座；不要每個階段複製整套代理。供3B–3F以統一 `simulate(inputs)` 介面引入、更換合法配置而不另造差異引擎。純數學可用離散固定幾何微步（位置/碰撞/首次穿越）＋絕對時間事件（冷卻／時間序列／死亡），或嚴格有證據的解析穿越；舊`nextInstant` L479–512用極距reachTime計算下一時刻、空場及ready根跳躍有用，但在2D、近鄰及真正連續路徑合法命中出現前不得照搬跳過碰撞。舊無旁靶、角差、條件跳過等不屬正式行為；需要定點反例及較細權威參照，若簡化改變命中、源、勝負或合法序列，必須棄用近似，不能用速度換錯結果。

## C. 舊原始證據和運算成本（不重新試跑）

實讀：
- `battle-c-final-life-results.json` summary：288條、224,640週、160願戰/128不戰、158通關，45,045合法戰鬥結果＝2,468最終配置重新計算＋42,577精確重用；原始prefix/spec與owner hash可驗證，3A核心改變即**舊戰鬥勝負不能進新版cache**，原已擁有裝備/技能/資源歷史可以作測試輸入並適配資格/時鐘，原通關序列、舊週次與勝率只能歷史比較。
- `battle-c-final-stage-results.json` actual=1,968、logicalLabels=3,080（配對共用不是實算）；`battle-c-final-endpoint.json` total=2,496（四主組512×4與七診斷64×7，主組同配對seed不是2,048獨立敵群）；`battle-integrated-candidate-probes.json` total=8,160 加以前6/7候選例；舊模型結果的數字與授權時間不同，不混合分母。
- `battle-precision-results.json` counts canonical=344、archivedRowsUsed=1,376、archivedLiveReplay=96、observerReplays=48；6情境實際保存事件瞬點中位 entry86/entry-frontier90/mixed138/control1,749/control-frontier1,710/full-stress5,348.5，full-stress最大5,560、命中中位9,726、pendingPeak P90 179。這是歷史事件負擔量尺，不是新2D同屏上限或真機FPS。 `battle-integrated-step-results.json` counts: stepBattles1024/newControl256/reused128/boundary512；舊離散ceil步長造成時鐘偏移，不能拿.125觀測框當正式物理步長。已讀既有數值正文、README及相應JSON/源碼，沒有找到可信可逐場套用的CPU牆鐘計時，遊戲時長/實際玩家養成小時/舊commit時間不是運算時間。**本次無新大型效能試跑、不得從這些數據捏造分鐘/秒每場**。可規劃事件量/樣本數/代表機制成本估算並待獲授權3A定點基準量測後換算CPU時數。
- `battle-c-final-life.mjs` L179–206、212–244、248–274 具精確memo/分段存檔；L124–150原199前置、L141仍要求舊最早120秒、L193–197固定L200 1,752名與老輸入，**重建driver戰鬥/勝負/波制**。好用工藝可移植：每25場原子gzip checkpoint、SHA鍵 owner/spec/參數、分組 seed、不把重用當新算、workers cap=availableParallelism、分區續算；端點 `battle-c-final-endpoint.mjs` 16個seed一塊、可驗證完成分片。新cache key至少包含凍結邏輯引擎及資料hash、精確關卡wave/王/全部配置、法定已擁有build及時鐘、所有參數、種子域/版本、合法單位映射；不能僅按關卡/戰力/平均裝備通關率快取；新舊底座任何依賴變了不得重用舊結果。
- 事件堆、固定排序、選定技能reach快取（有geometryRevision失效）可減負；新版空間索引須對真實x,y建格、所有鄰近合法對、禁止前N截斷且最壞O(N²)保留。將治療/DoT/召物/技能整體數字提前編譯成不可變契約和快速查表，單獨模擬種子或職涯可平行，不允許相同權威場次內改變次序。避免每個事件尋找所有敵人、反覆排序/全表解析、逐場產出完整trace；以摘要（命中/有效傷害/治療/控制、碰撞、空場、峰值、最低HP等）為常態，必要代表失敗開trace。不A/B/C、整合、精確、舊third四引擎平行全部重算。
- 規劃提出必要點測→小樣本→代表關→候選篩選→配對/留出→最終完整200關→生涯：改一個位置判定先回歸機制及相關場；只改第x關，該場精確spec不同必重算（第x關解鎖前完全相同者可重用），職涯後綴進度受前關結果變動才重播；核心時鐘、合法命中、源規則代表影響廣，須重驗相關單元與所有必要廣泛回歸，不能用舊cache掩蓋。分層样本由主規劃定數，不因早期GPU無人值守成功而虛稱新精確2D可同時完成45,045場。

## D. 全61個程式分類與Git blob

分類：**D** 直接使用受保護的非戰鬥／純工具／既有合法資料（列作計畫，不執行）；**A** 適配/移植架構或契約、測試工具再利用（舊結果不作新驗收）；**R** 新版必要核心重建，舊版只作語意對讀；**H** 固定歷史比較或非此次任務，不重跑。每列以basename相對 `research/balance-model/`；依賴為從實際程式靜態讀取的同目錄 .mjs 引用，不代表JSON/Markdown/Git/內建模組的全部依賴。Node.js 20+，歷史曾使用24.24.0；Python競賽搜尋需NumPy/SciPy，不是新版戰鬥必要依賴。舊重現README有精確 pin、原始檔與雜湊，如舊封存版本SHA與現行不同，應讀正確pin，不能從今版代碼反證舊實際結果。

|檔名|分類|用途及承接|同目錄.mjs依賴|Git blob SHA-1|
|---|---|---|---|---|
|affix-combat-probes.mjs|A|19詞綴×情境配對探針；改引統一底座，舊結果歷史|affix-formal-audit.mjs, battle-integrated-model.mjs|f6f3863f4fa0977a590d3ac4ce4ea20a7158167b|
|affix-formal-audit.mjs|D|解析正式詞綴/合法槽/基準及上限，保留只讀核對|—|dae3215df671e464cc017708a56de457597a9722|
|b10-foundation.mjs|D|研習/故事/經濟/競賽基礎合法數字驗證，封版結果沿用|contest-final.mjs|36c87ecc36b85bc2ca87a7fb256438de79bd113f|
|b10-research-check.mjs|A|早期完整性和數值測試查驗；新版改基準/新契約，勿執行含戰鬥的舊邏輯|battle-integrated-model.mjs|24bf65c04179a12f12b6e055fc1addc9e7d20603|
|battle-c-final-adjacent.mjs|H|舊C相鄰掃描，用取樣配對思想但不執行舊候選|battle-c-final-stage-baseline.mjs, battle-dense-curves.mjs, battle-precision-model.mjs, battle-stages.mjs, curve-loadouts.mjs|6fad7bdfc37b03f1ad54fce47b1b389e615bbb02|
|battle-c-final-endpoint-audit.mjs|H|舊端點固定結果/種子檢查，不重算|battle-dense-curves.mjs, battle-precision-model.mjs, curve-loadouts.mjs|0828ccaf07a24d1bbb9550ff62d6ca287236beb4|
|battle-c-final-endpoint-pilot.mjs|H|舊C末關pilot|battle-dense-curves.mjs, battle-precision-model.mjs, curve-loadouts.mjs|861cabb6d58edac548b66c7d85ddbc71c0bccb3d|
|battle-c-final-endpoint.mjs|A|16筆原子塊、512主組/64診斷配對、驗證雜湊與worker，換新版末關|battle-dense-curves.mjs, battle-precision-model.mjs, curve-loadouts.mjs|4168aaf79ac075f622593b495b61a0a61a826d05|
|battle-c-final-extra-seams.mjs|H|舊局部難度差檢查|battle-c-final-stage-baseline.mjs, battle-c-final-stages.mjs, battle-dense-curves.mjs, battle-precision-model.mjs|31f912817f5c01da3e721504d037e0b2fb8c33fb|
|battle-c-final-l184-diagnostic.mjs|H|舊184關診斷|battle-c-final-stage-baseline.mjs, battle-precision-model.mjs|72ea8aea7d765a1a1449d50ec51eb4900f68b84b|
|battle-c-final-l184-holdout.mjs|H|舊184關留出|battle-c-final-stage-baseline.mjs, battle-precision-model.mjs|e14e111384bfc53c546eee6814609a1e2f3e4aa5|
|battle-c-final-l184-strong-holdout.mjs|H|舊184強配留出|battle-c-final-stage-baseline.mjs, battle-precision-model.mjs|4dafec3f4eba1b9beb61e4e481d80dcb166adf95|
|battle-c-final-life.mjs|A|合法owner/prefix/endpoint、hash快取、每25場checkpoint及worker架構；改勝負、波段、核心|battle-c-final-stages.mjs, battle-dense-lifecycle.mjs, battle-precision-model.mjs, lifecycle-final.mjs|9d3a8456470993d189c23f95cb27019b51079311|
|battle-c-final-life.test.mjs|A|分段續算及合法序/快取測例改新模型|battle-c-final-life.mjs, battle-dense-lifecycle.mjs, lifecycle-final.mjs|6c13acd309134291aa9ce32874f505482a312084|
|battle-c-final-regression.test.mjs|A|R09獨立暴擊/數量、詞綴、時鐘、死與療傷、密度觀測測例保留法理；改舊120/180/5倍|battle-dense-curves.mjs, battle-precision-model.mjs, curve-loadouts.mjs|4267d474038a32eacf9ba85bdedb4e25a6f8e613|
|battle-c-final-seam-ceilings.mjs|H|舊相鄰難度上界|battle-c-final-stage-baseline.mjs, battle-precision-model.mjs, curve-loadouts.mjs|329c927761f03d51c33a3ea6f40fe4c103d0f8bf|
|battle-c-final-stage-baseline.mjs|H|舊184/185修整前C基準|battle-c-final-stages.mjs, battle-dense-curves.mjs|4a101c461f3ff9589e4fee35087c8a03a5f5cbcc|
|battle-c-final-stage-study.mjs|A|配對關卡、記錄實算/重用、裸裝/已擁有及局部敏感度driver架構|battle-c-final-stage-baseline.mjs, battle-dense-curves.mjs, battle-precision-model.mjs, battle-stages.mjs|471f1f207adb27edf541014e64c5f823fb9024c4|
|battle-c-final-stage.test.mjs|H|針對舊C區間鎖定/調幅/seed規格原歷史|battle-c-final-stage-baseline.mjs, battle-c-final-stages.mjs, battle-dense-curves.mjs|8525f61a4a2b17ab74dae4b3824f959e40e2d2fd|
|battle-c-final-stages.mjs|H|舊C正式歷史200關數據及局部overlay；不是新版生成配置|battle-dense-curves.mjs|ee08c2d8ca54fd767bec0e9170ae4c0c278a1337|
|battle-c-first-cadence-probe.mjs|H|舊首關cadence，不當新版首關機制|battle-c-final-stages.mjs, battle-precision-model.mjs|681cda8034da30aef350bf921c6a3a0e4b6e2061|
|battle-dense-curves.mjs|R|A/B/C全200王舊配置，固定seed與形式參考但新版另建|battle-stages.mjs|7d94ee3dda8329c0ab158ddee0aee46e0d3a3f95|
|battle-dense-lifecycle.mjs|A|capture/replay、合法養成/seed分離及快照，需新資格/倍速/節奏與引擎|battle-dense-curves.mjs, battle-precision-model.mjs, lifecycle-final.mjs|aea2c62ea62f51b0b1d86458ed4630f3e3a3fee7|
|battle-dense-lifecycle.test.mjs|A|養成快照/合法配對基礎改新版|battle-dense-lifecycle.mjs, lifecycle-final.mjs|eecb541de211da0b338d911f5b3c15478cb23b31|
|battle-dense-study.mjs|H|歷史A/B/C密度整批試算，不重跑|battle-dense-curves.mjs, battle-stages.mjs|06ee9377f30c490054ad5304f8c2115d94564bc7|
|battle-dense-witness.mjs|H|舊代表關組探針，不算新驗收|battle-dense-curves.mjs, battle-precision-model.mjs, curve-loadouts.mjs|5702e9630007c514639466e8e463f7f598f9c880|
|battle-dense.test.mjs|H|舊特定曲線、配置、歷史時間規則|battle-dense-curves.mjs|edd1fa2707227a6e490876510122484b947a544d|
|battle-health-trajectory.test.mjs|A|真實血線/療傷/低血時間等觀測測例；改新相位時鐘|battle-precision-model.mjs|f0ecc99d808b5d4caf94392ac7b1243f42afba05|
|battle-integrated-build-candidates.mjs|A|封版來源編譯／驗證架構，舊pin語義；不重寫原829效果段|—|a0dfa8def372ae4e4672f8bc0416ed6fa203e692|
|battle-integrated-candidate-probes.mjs|A|逐階/道具觸發與邊界探針結構，適配權威2D、目標與源|battle-integrated-model.mjs|886e831aaddb067b8353e829e9d8d2dad0b9c2fd|
|battle-integrated-model.mjs|H|早期固定步長徑向模型，公式與precision重複，不保留新版第二引擎|—|f7d44c148f397c1e2e46cb18a40575e6e1c17811|
|battle-integrated-step-study.mjs|H|舊fixstep控制敏感度歷史證據，方法可參考新3A|battle-integrated-model.mjs|6a77194dd43967286811e4db7054fca15d79caae|
|battle-integrated.test.mjs|A|公式/合法來源/控與死亡測例移植，整套舊固定步長不重跑|battle-integrated-model.mjs|504f84b62c616999e880cc79b1e93282d0cb96ff|
|battle-precision-model.mjs|R|唯一推薦事件時鐘外殼，但徑向、單方、波/勝負、源/召物須重建|—|37e6354f7e4abb2582af95ea74479280362c109d|
|battle-precision-study.mjs|A|舊fixstep與絕對事件對照/paired、觀察格分離方法移植|battle-integrated-model.mjs, battle-precision-model.mjs|2943801ed774b9a0c065516f341877c68b794f35|
|battle-precision.test.mjs|A|精確根時間、終端與觀測不變測例適配|battle-precision-model.mjs|ed1f137d72cc6d5a5e313f42d4a2faec6530eb1c|
|battle-stage-28-review.mjs|H|舊28關定點研究，不能宣稱新版異常|battle-integrated-model.mjs, battle-stages.mjs|568e02953ab989032cdc59fd5491527d30b0a1e9|
|battle-stage-early-probe.mjs|H|舊早期幾何壓力/關卡probe|battle-integrated-model.mjs, battle-stages.mjs|b29fb45fe8c8da08aacef25ecfe5f833b998e605|
|battle-stages.mjs|R|舊200關、族形、makeEncounter全部王；曲線/參數工具可參考，建立新的有限波次/ID|battle-integrated-model.mjs|f80515bc18f159f3be5ebf6e807b2a5de59c83fe|
|battle-stages.test.mjs|A|早期關卡守恆與合法配置測例改新16×10＋40含王|battle-stages.mjs|0f52966a2b4ffbe6a20e8548d30035efd6ce42b5|
|battle-third-model.mjs|H|早期代理戰鬥模型，不用舊門檻/事件序|—|8913ecb33321fd4d9d03adfd6ce26b7ad7ccd1fb|
|battle-third.mjs|H|早期戰鬥架構與研究驅動器，固定pin和原結果|battle-third-model.mjs, models.mjs|18f958c207f0a41079e683d267c2ef35b0bed7c4|
|battle-third.test.mjs|H|舊版行為測例，只保留舊版重現|battle-third-model.mjs|c78860dc415d928b7a5f955e9455f2cb12bf84a9|
|contest-final.mjs|D|非戰鬥正式三級對手、臨場、獎項及經濟事件函式|contest-portfolio.mjs, contest.mjs|212abd97f72185d3e1bdd838b88b2e3d674d57e9|
|contest-final.test.mjs|D|既有非戰鬥測例保留，無必要本次重跑|contest-final.mjs, contest.mjs|63c3fab11b9587a65dd311b2480314bb46ac607f|
|contest-noise.mjs|H|歷史臨場分布解析及抽樣；競賽已結案|—|225c175ee6ecba0287d384580c5bdb71715ad536|
|contest-portfolio.mjs|D|已有40院/競賽組合，contest-final依賴保留|—|81a78c136117edb21d09a41c292a98232ec2ea1f|
|contest-portfolio.py|H|NumPy/SciPy LP/MILP/anneal搜尋；成果已保留，不為戰鬥重跑|—|5344fee46a5ba4902c5033a769a3f4edb0039ee0|
|contest-recalibration.mjs|H|歷史競賽三案校準，非此次|contest.mjs|2319b188245827c6303797e77a728394cf8b5a5b|
|contest.mjs|D|contest-final依賴的既有軸/噪音/種子/合法函式；舊單對手/歷史CLI不重跑|contest-portfolio.mjs|6273b2feac49ebdbc123b12671d749cef1a66e6f|
|curve-baseline-audit.mjs|D|唯讀原始歷史結果解碼；舊勝率只作對照|—|d3af7f28d235ff5d6b131a185b18fa4a6c4db120|
|curve-evidence-check.mjs|D|唯讀原固定輸入摘要及hash檢查；不跑戰鬥|—|0e6be7fcb9522c6b3e0e933fddfe536cfa35ba44|
|curve-horde-probe.mjs|H|舊極密代理probe，無真實2D或效能時間保證|battle-dense-curves.mjs, battle-precision-model.mjs, curve-loadouts.mjs|adf09ffb5117ac484036f12b93aef3ac02bb76c4|
|curve-loadouts-audit.mjs|D|既有四組裝備/合法養成與投入佐證；直接承接原抽樣證據|battle-integrated-model.mjs, curve-loadouts.mjs|eae472da2cfb200b939e68db042b21e0a5d0ba82|
|curve-loadouts.mjs|A|合法製作、洗煉、條件式權限、樣本；改純公式模組import及正式ID，保留其策略|battle-integrated-model.mjs|79f5124db2b956111247362c090e45d953e7ffff|
|curve-stage-index.mjs|H|原A/B/C逐關資料轉表，不能當新版配置|—|5f23433f2ca3a592b7e72cfccfe3ca1af8f7ca5a|
|curve-win-audit.mjs|H|舊代理勝率分析；可能另跑舊代理，不重跑|battle-dense-curves.mjs, battle-precision-model.mjs, curve-loadouts.mjs|7422c59f0000a3546696c5afad46a862eb19e049|
|lifecycle-final.mjs|A|非戰鬥合法養成公式可沿用；參戰入口/倍速/耦合/時窗適配|battle-integrated-model.mjs, battle-stages.mjs, battle-third-model.mjs, contest-final.mjs|dbb38f34cce76b33df1c82e2719af20ab41a6c23|
|lifecycle-final.test.mjs|A|合法養成守恆/事件狀態測例，更新舊參戰與速度斷言|battle-integrated-model.mjs, battle-stages.mjs, contest-final.mjs, lifecycle-final.mjs|1c3b3962a1a2afdec19bb0479cfaa494fa97b1f5|
|models.mjs|H|初期綜合跨系統模型，舊研習門檻20/40/80/160；不能直接覆蓋後來定案|—|80c4f05e518e8efeca9bc06d984b2d5df91fc2f0|
|run.mjs|H|初期整套輸出、固定Git提交重現，勿重新跑前十批|models.mjs|42bcb8a0914dad5a3b0eec5e36ed9112b48f03e7|

靜態全量分類：D=9、A=19、R=3、H=30，合計61；每個檔案實際內容計算Git blob均一致。D分類個別CLI可能仍會計算非戰鬥舊研究，**本次僅沿用已結案資料/適用純工具，不執行**。關鍵純公式另由混合R/A檔抽出單一來源，不能將R/A檔整體當作新版正確模型。


# 第3批前置規劃：以前十批數值原始資料盤點（資料線）

**基準** 5bb65d40992e2e1e5a1163d0f191d0bf659dd8b3（第2批23裁決正式結案）。本文件為規劃證據片段，不是新數值成果、研究工程授權或正式遊戲規格；本線僅實際讀取、解壓縮既存資料、核對Git及靜態程式。不執行任何既有或新版模擬、測試模型、自動調參、200關／生涯研究。

## 1. 實際盤點方法與完整性

根據目前repo的資料完整性清點清單（b3-inventory-manifest.json，實際基準同上），research/balance-model/ 共122個追蹤檔，52,694,078 bytes：57 JSON、60 MJS、3 CSV、1 Markdown、1 Python。讀取舊本地完整度最高的stage4研究工作樹（efc197423…，git tree 80049b…）、closeout Git tree（同一舊樹）、較新battle-size-root（c57cab…，git tree ad7dca…），以 git ls-tree -r 比對122檔，舊工作樹與較新在此目錄僅README.md的blob不同。實際SHA逐檔補核：stage4已具121檔，其中120個非README等實際資料與現行清單逐檔一致；未物化的contest-portfolio.py由現行另行取得的b3-contest-portfolio.py補核SHA一致。README以較新說明與全系統研究正文及最新結案規劃為準，不把舊README當現行規格。此方式不重新抓1,188張圖，不把歷史可重現使用前提誤當已重跑通過。

追查《全系統數值平衡研究》§01–10、research/balance-model/README.md（全十批、C與生涯重現章節）、第3批使用者授權附件§五～七；實際解碼gzip＋Base64封存欄位以Python標準庫json/gzip/base64讀取，CSV逐列核計、計算原始記錄分布及SHA，不呼叫任何戰鬥模型。新輪研究須用最新正式技能/道具ID與名稱映射，歷史檔含上一版命名或早期候選，不覆蓋現行規格。

## 2. 十批來源及承接分類

D=直接承接正式規則／資料或不改的可重用舊工具；A=必須隔離、重新接入或驗證；N=新版必須新研究；H=保留舊歷史證據，不重當新版結果。「可重用」是保留可追蹤資料、設計與核對工具，並非免驗新互動。

|原批次|真實相關檔案及資料|分類與本批規劃|
|---|---|---|
|01 基礎養成|b10-foundation-results.json、study-results.json、economy-results.json、numeric-inputs.json、models.mjs、lifecycle-final.mjs；實際存在正式十軸、40院/80技/120路、經濟/交易及競賽輸入|D：既定研習、故事、材料、製作、洗煉、交易及資源資格；A：將真合法狀態提供共用戰鬥模型（3F）。不重跑非戰鬥大規模研究。|
|02 競賽|contest-final-results.json、contest-final-outcomes.json（64種子、10000週、gzip證據）、contest-final.mjs、b10-foundation-results.json；早期contest/NPC/portfolio不同版本可追溯|D：現行競賽公式與合法收支接口；A：3F的養成策略輸入與依賴（若既有非戰鬥軌跡確定相同，可重用）；H：896萬正式競賽週與舊配對樣本，不新增同樣試驗。|
|03 初值與戰鬥架構|affix-formal-audit.json.base，battle-third-results.json（335格、30,144場、73欄的原始packed資料已解碼核計），battle-stages-results.json（477格、14,288場及首關62I）|D：1150HP、108攻、5%暴率、150%暴傷，閃避／冷縮等原零、無玩家普攻及其他正式機制；A：精確事件詞彙及配裝見證；N：首關與新時間/位移/敵技合法性重驗，不把舊100%視為新版；H：舊最早120秒及首關空窗。|
|04 19詞綴|affix-formal-audit.json（19詞綴、基礎公式、合法配置、四種子各40,000抽值）、affix-combat-probes.json（152配對格、513代數探針、32種子×兩合法值=9,728場）|D：正式詞綴基準/階級倍率/合法池/抽值/乘加分區；A：沿用單軸及配對檢查方法，針對新敵人、碰撞/射程、控制、召喚、各詞綴實際收益；H：舊結果非新幾何證據，不全面重跑160,000抽樣或9,728場。|
|05 上限與品質|affix-formal-audit.json、curve-loadouts-audit.json；curve-loadouts.mjs內的合法IV三槽及抽取／鎖詞綴配置|D：暴率75%、暴傷250%、閃避35%、冷縮55%，其餘15種無全域硬帽，合法技能特例另依規格；D/A：裝備製作與洗煉原政策、可重現種子及合法取樣器（核對正式欄位與名稱後接入）；H：舊實戰勝率與極值推估。**注意**早期整合資料gear.detail仍有舊cap等欄（如dmg cap=.8），精確模型實際FORMAL_CAPS僅四軸；不可直接套舊metadata而把已撤帽恢復。|
|06 主動64技|battle-integrated-candidates.json（實際64×4=256階，逐tier.segments加總829段）及build-candidates.mjs，candidate-probes與precision模型|D：已封版技能機制/階級/來源合法性，既有829段研究係數及排列可作玩家端起始基準；A：正式名/ID橋接、基礎施放、真2D幾何及射程換算、敵我共用、每施放者來源和狀態。H：舊代理傷害結果，不把多段包絡重乘或把假設控制欄當正式。|
|07 道具40|battle-integrated-candidate-probes.json（8,160場含6批技能、混合、回復），edge.json 7邊界案；候選表40件＋16非戰鬥列，已讀合法觸發／終端|D：合法取得、技能關聯、原生P/S/T/N/R/C/Q/K、終端I以及反傷/溢傷/處決/防無限循環；A：按第2批23裁決和80配置，來源actor/owner/目標/召物/控制更新；N：合法敵方效果倍率、冷卻、實際同靶持傷、35A替身壓力；勿為演出增減機制。H：常規39件及09D活著跨線定向測例為歷史對照，不代表正式2D。|
|08 200關、三曲線、末關比較|battle-dense-{curves,tuning,stages,endpoint,...}、C final stage csv, stages.mjs、final-{stage,adjacent,endpoint,l184-strong-holdout,...}.json；逐行核驗200關與4組原始逐場結果|H：A/B/C、最終舊C200關、舊90/120/180、每王5次、敵人群重量/血攻、末關1,752，均不當新版結果；N：新版160一般＋40王、個別王生成、敵屬性/能力/速度/波次及異常關；D/A：配對比較、血線、空場、敵群擊殺、合法種子與裝備采樣方法。|
|09 精確時序|battle-precision-model.mjs、battle-precision-results.json、battle-integrated-step-results.json、battle-c-final-regression.test.mjs、battle-health-trajectory.test.mjs|D/A：奈秒時間可重現、原生／派生事件、分區、合法死亡、血線精確觀察、無目標就緒、量器、種子分流等候選模組與測試；N：2D新碰撞、前方生成、獨立敵普攻/主動、玩家固定位置可受控、所有新終局派生順序。H：舊代理1～5倍速回歸不等於4倍正式開放或新版驗證，舊敵行動與時鐘不可沿用。|
|10 長期合法策略|battle-c-final-life.mjs/results/seam-comparison/diagnosis、lifecycle-final.mjs及dense-lifecycle；實際拆解9×32生涯與45045筆真戰鬥|D：9策略合法養成邏輯、故事研習互斥、交易準則、競賽及不參戰自由。A：分離所有權養成輸出與新戰鬥輸入（只有相同政策、正式底座且不依舊戰鬥時間選擇的軌跡才可重用）；N：參戰資格、戰鬥選擇／卡關、戰鬥時間政策、首通、配裝互動及實際200關的新結果；H：舊158/160末關、45045筆，不能沿用舊生命週期prefix快取。|

原始重現命令應使用指定舊提交的隔離工作副本，如 README 首期a8d9ace4…、第3批 b7678bd3…、第十批981ae82f…；三曲線原始來源af847d49…及封存b2e7299c…；C封存b2e7299c…及輸入雜湊。不是在main拿現行規格覆蓋舊輸入；Node.js 20+，既錄環境24.24.0；競賽portfolio另記Python、NumPy2.3.5/SciPy1.17.0。歷史封存可追蹤，但本次不驗證重跑環境、不執行其測試／模型。舊多版本并存有歷史價值，3A只建單一共用新版數學底座，不把多代舊引擎全部搬進去。

## 3. 使用者指定數量，實檔核計

### (a) 62種具傷害的I階與正式技能候選

- battle-stages-results.json 的 packed 解碼為477個試驗格、14,288列戰鬥。依鍵 single-* 直接取62個、每個64個種子原始結果，共3,968；所有3,968 outcome=win，no-skill另64個全death，不混入。正式64主動技ID差集精確只有09A、36A兩個純療（不能用作參戰資格），無多餘單技ID。該檔的候選曲線mix與原設計每關魔王相連，非全部C或新版首關，不能以舊勝率作新版勝率。
- battle-c-first-cadence-probe.json 實讀3個候選 f​​rozen/evenlyEarly/firstSight，每組62×4=248，共744；三組均248勝，原 freezing 0–90秒空場中位75.475111279秒、通關中位120秒。不是新版時間規則，也不是3,968同一資料。第3D分層初篩逐技能不能省漏，之後針對同時卡住的機制組與留出再擴證。
- battle-integrated-candidates.json 實際64技256階829段、40件道具、16非戰鬥。合法ID及來源由正式296矩陣驗證；舊欄range單位、targetCap、控制fallback及舊gear.cap都不能視為現行正式數值。

### (b) C末關四組品質

battle-c-final-endpoint.json 的 packed gzip資料實讀2,496場；4主要組512/組、7診斷組64/組，各主組的512個(battleSeed,gearSeed)配對集合**逐一相等**並等於檔內seed bank，原metadata.oldSeedConflict=0。各組配置取樣交易依原逐場gear.transactions和curve-loadouts.mjs查核，不用任意品質名詞代替：

|組別|原實際策略/三槽交易總數|原勝局/場|原敗因|
|---|---|---:|---|
|ivOrdinary 普通|每槽付費1次製作，合法兩候選以平均詞綴倍率擇整件；3製作0洗煉|132/512|380死亡、0逾時|
|ivWash 合理|每槽4次合法製作、4次合法洗煉；12製作12洗煉，選整組，鎖≥1.07且權重≥.85，至多2鎖|344/512|168死亡、0逾時|
|ivHigh 高品質|每槽10次合法製作、16次洗煉；30製作48洗煉，鎖≥1.115高權重線至多4鎖，整組擇優|428/512|84死亡、0逾時|
|ivPerfect 理論極品|合法詞綴組合按上界 +25%；0實付製/洗交易，不是實抽到全極品或要求玩家擁有|512/512|0敗|

主組共2,048場，診斷組448場，合計2,496。64場診斷各組ivInitial 11勝、ivMatched 22、iiiFull/iiiIVGear/ivPartial/ivNoArtifacts皆0，ivDelayed20 1勝。主組配對不可當2,048個獨立敵情；勝率、血線及絕對參數僅歷史，不能為復刻舊25.78%/67.19%/83.59%/100%犧牲新配置合理性。可沿用抽樣器、合法付費和整組選擇規則、成長感觀測量；3E重新抽相同政策但新敵方、技能效果及時間機制，以初篩和留出控制成本，必要才擴至512。

### (c) 288生涯、224,640週與45,045戰鬥的真正來源

battle-c-final-life-results.json 中 raw.value gzip 解碼為byOwner=288與byBattle=160。byOwner全為780週，policy各32個：balanced、battle、study、story、gear、collection、contest、casual、optimize；32個共有的獨立原始種子，組間配對。網格=9×32、週數加總224,640；只有balanced/battle/gear/casual/optimize五策略各32=160有自願戰鬥；四策略128不出戰，不能算失敗。raw各byBattle的attempts逐列核對：
- 45,045個原始記錄，以 policy、seed、stage、ordinal 組合鍵逐列去重仍45,045，31,998勝／12,610死亡／437逾時；200關前44,708筆、200關337筆；實際前184關39,666筆。
- 158/160完成末關、2個第780週截尾；31,998個勝與unlocks筆數31,998相符。第200關158勝，非「全部必勝」。128×780非戰鬥週仍合法養成但非戰敗與戰鬥取樣。
- 按case.computed逐筆加總2,468，case.reused逐筆42,577，合計45,045，**並非45,045筆新增模型實算**。battle-c-final-life-seam-comparison.json讀到changed=[184,185]，paired=160、sameAttemptsBefore184=39,666、recomputed=2,131、exactlyReused=42,577。故最終配置新實算prefix 2,131 + 末關337 = 2,468。靜態battle-c-final-life.mjs: reuseRecorded比對前一階段所有權、正式輸入SHA、模型依賴、原種子演算法、boss／關卡表、步長及每場player的完整原技能道具裝備、速度、場次種子，只重用完全相同的原始結算；README另有既有單一生涯280場如實重用證據（非本次重跑）。
- 舊C已全局變成新160/40、敵方技能、新停怪與控制／召喚契約，不能證明任何舊C戰果與新模型完整相同，故舊45,045筆不能直接cache命中新結果。可重用的是合法非戰鬥軌跡（只有相同正式非戰鬥資料、策略且不受改變的戰鬥耗時／成長路徑影響）、所有權抽樣見證、種子生成器、按固定依賴雜湊的原子 checkpoint、逐次比對與全局管線。新3F如完全需要類似45k合法嘗試，規劃應預留**全部戰果重算**最壞情況；先小種子、定點留出、再擴大，不能預算仍只有2,468。早晚端點若改造成不同嘗試歷程，重算相應受影響生涯，不能強制舊玩家在相同週次通關。

### (d) 舊C200表及其他代表資料的真實分母

直接解析 battle-c-final-stage-index.csv：200行合法stage（1～200）；40種歷史BID各5次，時間欄全部90/120/180。49行old/new血量、攻擊、權重之一變動，其餘151未改；末關200為1,752隻、歷史B16第五次。不能把歷史B16代為現行唯一王順序或硬套其屬性／隊列。現行80配置正式封版（177技、23道具位）；最新一般關無王、每五關唯一王，Q10個別配置登場時點而非原研究C線A推薦王開局一律。Q11一般120／王180僅初始研究時限。
其他已實讀分母：battle-third-results.json 335格／30,144原始列；affix-combat-probes 152格／9,728；candidate-probes 8,160含技能與道具混合，edge 7另；battle-integrated-step-results 的 counts=step1,024、新control256、重用control128、boundary512（不能把重用128當實算）；battle-precision-results counts=canonical344、archiveRows1,376、archiveLiveReplay96、observerReplays48（不同口徑）；battle-dense-stages n8,688、912格及三曲線600配置；battle-dense-endpoint n1,068、27格；battle-c-final-stage-results=382格、實算1,968、logicalLabels3,080、old/new共用者不重算；battle-c-final-adjacent-results有200edges（199相鄰對＋額外199→200普通樣本）、2種子；l184-strong-holdout結果64列。前世代lifecycle-final-results 216生涯、1,123,200週、32,016戰鬥嘗試；不與正式末次288生涯及45,045混加。不同版本候選、重播、配對、重用、留出、觀測格各自分母，勿攤成「全部獨立樣本」。

## 4. 已知模型風險及工具重用界線

靜態讀 battle-precision-model.mjs：使用地心距離d、角度ang、半徑近似、固定暫設控制與arenaEdge；原先spawn非王時clamp120、固定90/120 phases，且snapshot依E.at(-1)視為王。控制FALLBACK includes hardWindow8、[1,.5,.25,0]、bossSlowFactor.4、displacementMax2、arenaEdge14；這些是舊候選不是Q3/4已封版參數；敵人到點固定攻擊，未真做現行80組共用主動、Q1體型/合法距離和新場寬，再加Q5/6不承傷召物／替身、Q7死後續存、Q8跨施放者DoT。新A＋M固定圓半徑與真2D地錨、敵碰撞軟排斥、射程距離、獨立普攻/技能與控制、有限波次與精確全滅需要重新接入，以資料守恆及定點事件回歸驗證。原生計數與係數、時間、終端／守門、療傷血線觀測等可抽純函式模組，但須逐項對照現行權威，不能直接把舊整體simulateBattle宣稱可用。

靜態battle-c-final-life.mjs有每25次有效嘗試保存可驗checkpoint、atomic寫入及每場精確cache，endpoint.mjs每16場block+依賴hash、分worker與斷點續算。可保留此模式與合法cache鍵。新模型鍵至少包括規格/程式hash、關卡/80配置/時間與波次/個體種子及名單、實際玩家技能道具裝備與成長、控制/幾何/步長、有效事件及RNG邏輯版本，任何變更就失效；同樣畫面影響不了權威，倍速結果一致才可共用。證明像素、Canvas、原始圖、動畫與音訊不需要進入此數值底座。 

## 5. 運算量與實際執行時間盤點（不偽造時間）

從既存C末關2,496逐場raw讀到總3,525,423事件根、105,735,926 appliedHits（中位44,045/場、最大54,064），單場pendingPeak最大1,173、peakPerTick最大132。遊戲時間總317,272.634秒、中位139.762秒，舊45,045生涯總5,659,945.390遊戲秒、中位121秒；**這不是牆鐘、CPU秒、畫面FPS、真機效能、也非新運算成本保證**。新2D碰撞、多施放者敵方技能、替身和合法事件密度可能成為新瓶頸。既有README命令示意C stage3worker、endpoint4worker；生命週期owners3、prefix7、end1，末關16場block，生涯checkpoint每25次。此為既有工作執行結構與可恢復方式，不將worker數或Git時間戳推作耗時。所讀正式報告、結果欄位、程式靜態搜尋與聲明中的實時資料中，沒有可核對的以CPU/實際牆鐘計算單場耗時／吞吐率紀錄；不存在可從遊戲秒、提交時間或worker數合理換算成幾小時的直接依據。不得假稱過去跑一場幾毫秒或新版必需若干分鐘。

前置規劃可用實際樣本、根、hit與隊列工作量：
- 3A定點機制及合約後，經**另行正式授權**先用低密／中密／末端壓力代表、固定樣本做極小吞吐量/記憶體記錄（非本次）；再估算每階段 `Σ(各類實測單場牆鐘分布×計畫場數)/實際平行效率`，附P50/P90、主機環境、worker與快取命中率。
- 3B/C 先少量敵種與代表5關倍數、各時期關、控制/召物/同名DoT等高風險情境，用配對種子小樣本淘汰明顯違規或不可玩者；先合法事件/碰撞，再敏感度，避免整體模型每次重跑。
- 3D 首關62技必覆蓋，歷史64種子參考；可先8或16/技（496或992場），觀察失敗機制後針對邊緣和最終配置擴大獨立留出。全200關分層代表養成及合法裝備，先小樣本每關覆蓋，不拿全滿配裝做唯一基準。
- 3E 四裝備品質用共同battle/gear配對種子，先每組32/64試探（128/256場），再128/256、最終必要時512/組；每次只擴實質不確定區域，留出獨立新種子、分開主組與特殊診斷，不要求複製舊末關四組絕對勝率。
- 3F 所有9策略可先共同2～4種子（18～36生涯），先驗證養成與戰鬥合同無死循環、未取得權限不能裝備。新敵人及流程穩定後擴8/16、必要最終32；保留4種不參戰不算敗、其合法非戰鬥結果可直接核對。若原定樣本少到結果區間過寬、還有重大異常個案、留出不相容才擴，而非必照舊288與45,045。任何改戰鬥底座必使相關cache失效，改單關時利用相同依賴與實際軌跡守門，重新跑受改動場次及後續分岔生涯，無需強制重跑純非戰鬥和已精確一致的局部先前關。
- 上列是**樣本規劃建議與條件**，真正每階段數量、時長和最終驗證由主計畫統整。第3批尚未開始，且各階段需另行正式授權；沒有執行小樣本、機制測試、吞吐量基準或正式開發。

## 6. 可稽核指紋（現行清單SHA-256）

|檔（research/balance-model/）|SHA-256|
|---|---|
|battle-stages-results.json|d11b528e997b1ddc0db5bc54c2832c2e828119ef91a6116a2333b899352bfbf5|
|battle-c-final-endpoint.json|3c11ab56073f9213a1579c033d471f623ea631f9d4de319722557cc44f66fbd9|
|battle-c-final-life-results.json|8ed4f69cbe3851bc7251dc6cfb63efcb8365b7761b038d4349fc821c06b917e2|
|battle-c-final-life-seam-comparison.json|4957771dfad3256891b15e1a36f237a64c00b60aecbacf2afecc98a28879c910|
|battle-c-final-stage-index.csv|1a2ae60dc669a78d7b21f73596e2500eeea8d7d1b04e37cebab62576bdc098ab|
|battle-integrated-candidates.json|f5f01dc2194f55f9ea9ec934e86a88a99c5f0b5a96742f36b30c59d98ffac3af|
|affix-formal-audit.json|18a3e500ec0d0425af14a91957859555a3a481245ee0c14c3edd764ba9dbcb2a|

盤點起始可稽核時戳（首次附接後工作區檢查）台灣10:55:53（02:55:53 UTC），前置附接先花約10秒，完成時見檔後附時戳。並行研究互不加總。本線未改任何repo資料、未進行3A–3F或任何新測試／數值模擬。

完成時間（UTC）2026-12-27T03:00:46.725626+00:00；由首次工作區檢查起算 293 秒（排除前置附接）。
