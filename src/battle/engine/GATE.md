# 第7批正式關卡／資格／進度交易介面

## 資料權威

tools/compile-battle-stages.mjs 由現有 research/balance-model/off-campus-v2/formal-200.json 唯一正式採納入口生成 formal-stages.generated.mjs，保護正式檔、三固定來源的SHA-256及Git blob一致。生成資料是讀取型快照，不重建、手寫或新增第二份遊戲數值。於完整專案根使用 node tools/compile-battle-stages.mjs --check 可核對原始位元組及生成結果一致；未過不得採用。

formal-stages.mjs 啟動檢核來源catalog的對應pin、40＋40敵、177技槽與23道具槽、200關／9,772預定敵／1,052波，唯一王與實際首次登場、前側圓形錨點及合法先前波觸發、200王前波清空。血攻採來源幾何插值、類別及個別倍率各乘一次，四位攻擊／整數生命。正式參數C保護，碰撞半徑與幾何共同預設等價；0.0125僅第7批候選共同固定邏輯格，.00625等細步僅在隔離debug可供精度比較，不宣稱真機或精度收斂。

## 公開介面

- listStages()、stageInfo(stage)：只讀顯示資料；正式唯一 buildFormalEncounter(stage) 不接受覆寫難度、敵組與時序。
- validateDebugBuild(player)、getLegalProfiles()：開發測試中心可編輯自訂合法取得樣本、任意200關及可重現seed，沒有正式所有權或成就。原生純療示例清楚不可進場。若編輯來源示例的實際技能等級而不使用自帶的合成進度見證，先移除舊見證；傳入見證時仍依相同來源驗證。禁止直接HP／ATK／詞綴總數及不合法道具、裝備。
- createDebugBattle({stage,profileId?,player?,seed?,step?,observation?})：同唯一核心，無持久化adapter。測試中心不呼叫正式保存入口。
- canEnterFromOwnership(snapshot)：正式可參戰顯示與底層同一個已習得當前階級判定。createOfficialBattle({stage,ownershipProvider,progressStore})：內部固定唯一createBattleSession實作，不接受外部候選seed、raw player、engineFactory、任意關卡、C參數或debug替代。只能下一個未通關；已通關不可重打。累計故事40／160開放2／3倍，4倍候選未開放。
- Game-base的可信 ownershipProvider.readBattleOwnership() 回傳 {week,freeActivity:true,storyFirstClearCount,player:{skills|ranks,nonCombatRanks,items,equipment,spec},progress:{storyByRoute,attainedStudy}}。提供方必須由真正已習得能力及現有道具、裝備產生，不可將故事條件當作習得或使用測試玩家充當正式保存來源。正式共用底座未建完整，provider是介面，不是新養成或時間系統。
- 保存adapter progressStore.read() 讀取正式戰鬥進度fragment {firstClearWeeks:[週1,週2,...]}；每項為線性關卡首次通關所在週，通關布林由長度衍生，不存多餘戰績。progressStore.atomicUpdate(mutator) 必須在同一真正保存交易內讀取最新fragment、以同步純函式得到 {next,result}、完整提交後才resolve result；出錯須整筆回滾。這是未來共同存檔底座必須滿足的契約，無默認localStorage或記憶體假正式存檔。
- 正式session wrapper advanceTo/step 是async；完成同刻所有事件後只從同一已綁定權威session讀終局，檢查true win、合法planned/spawned/killed、存活、seed與時間一致，即刻等待atomic commit，才允許 result()。同關重複結算以既有首次週去重不覆寫；失敗、逾時、放棄不寫入。交易失敗後可 settle() 重試，無可見「已通關」的成功回覆、不得丟失待保存終局，不等待動畫/音訊/使用者確認。達200僅保存既定線性通關；不生新模式、養成獎勵、金錢或額外記錄。未完成局不保存。
- createMemoryProgressStore 只供隔離測試，必須明示注入，不作正式遊戲預設。真正瀏覽器重載／磁碟交易／跨主遊戲模組整合待共同底座及第8批驗證。客戶端遊戲的可信adapter是內部程式契約，並非抗外部作弊安全系統。

## 實際驗收

正式來源現SHA-256 3e5b54700a381e633fd38dfde4f8a22d6a5ca31837ca3cb22a424d926795a428；原三pin亦驗SHA256與gitBlob。200關全部9,772 actors以獨立log-exp公式重新核對，不執行200場模擬；一般200中型7560/36、200王900000/205、195王個別倍率包含且不再重乘，正側面/波次及40王唯一均通。所有256階資格248符合／8純療不符合，非戰鬥、僅道具、非法詞綴/數值不符合。9組資格及交易/異常/去重Node驗收、1組實際共同核心第1關合法正式綁定與隔離debug測試通過；後者在隔離記憶體adapter下取得真權威win與一次原子提交，不稱完整正式玩家存檔或正式數值勝率驗收。

## 測試中心敵方配置隔離（追加）

明示敵方自訂需在 debug 呼叫提供 enemyConfig:{enabled:true,enemyId?,bossId?,overrides?:[{enemyId,skills?,items?}]}。一般敵ID替換該場普通敵，王ID只能替換王關的一位王；原完整波次、合法觸發、預定敵數、位置及C參數皆保持，換身份以同關既有C及實際size/ID個別倍率計算血攻（不自訂數值）。overrides 只接受所得名單中實際出現且唯一敵ID；技能用64種主動正式階級ID、同技能家族不能重複，普通1–2個技能與0–1道具、王2–4個技能與0–2道具，技能強化道具須具必要對應技能家族，原生觸發仍由核心判定，低階或不合實際條件不強行觸發。未供任一欄則保留該身份正式配置。不得傳入自訂係數、碰撞、血攻、敵人或技能完整程式物件。沒有明示 enemyConfig 時完全回既有正式波次，正式入口永遠拒debug欄。listDebugEnemyChoices() 提供80敵姓名、類別、尺寸、正式預設技能/道具ID，validateDebugEnemyConfig(stage,config) 使用實際同一輸入校驗並提供已選ID、波次、數量，非另一套權威。自訂結果送同一核心、指紋有明示debug記號，永遠不得寫入正式進度。

新增所有80個正式敵身份可作隔離替換（普通測試關1、Boss測試關5）、固定波次/觸發/C值與合法數量、約束及禁止正式入口接受自訂的Node反例共2組，gate 11/11通過。真核心自訂回歸另行驗證，並非正式關卡勝率研究。

實際同核心自訂回歸亦完成：第1關同波次替換 battle-enemy-40（07A-IV＋07D）seed42 確認敵方真正開出11次07A根，無偷用原身份其他能力；第5關替換 battle-boss-40 同核心合法執行。兩場皆為隔離debug樣本，不是原正式第1／5關勝率證據。雙debug標記缺少任一、偽造技能係數物件、正式入口傳入敵方自訂均拒絕；正式預設與不存檔debug原測仍通過。全9,772正式擺位皆可容同類最大合法半徑，無須移動位置。能力槽／道具關聯驗證由 enemy-debug-config.mjs 單一守門，UI gate及權威core共用。合計13組Node驗收全通（11契約＋2實際core），正式主遊戲save adapter仍未接入。
