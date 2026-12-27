# 3A獨立複核｜新版共用數學研究底座

未參與模型核心主要實作之獨立工作者 size_audit。完整閱讀使用者11:11附件338行（libfile_fceb86e3b9008191887e7cba451f8938）、19f40b1承接、第2批23裁決、3A規劃、正式能力來源及共用模型檔（model、catalog、geometry、skills、skills-21-40、items、protocol）。僅在研究底座下進行必要高風險定點與代表效能重跑，不更改程式、資料或自行提交，不進3B–F、正式200關、正式引擎及生涯模擬。

## 一、獨立反例及修正複驗

1. 硬控DR：原s.lastHard從上一施加時點算恢復窗，違背原候選「上一次有效硬控結束」口徑。自行實跑t=0凍4秒、recovery5秒、t=5.1再次凍4秒，原結果4秒，應為恢復期未滿且DR .5=2秒。主協調者修正並補具體測例；凍結版「DR recovery measured since effective hard-control end」實跑通過，t=5.1為2秒、再足窗復原。精確倍率/恢復秒仍研究數值。
2. 合法輸入：原simulateBattle可憑包含compiled segments及HP的假player繞過normalizeBuild；我實跑假maxHP10,000,000、ATK100,000得win。已修正正式研究入口強制normalizeBuild、正式enemyId能力及身分不得覆寫，合成測例留獨立介面。重跑原反例已拒絕，凍結版「always validates legal learned build and official enemy ability identity」通過；正式學習階級、配裝與進場資格不再由被測輸入自己宣告。
3. 有限波：原測例timeout7卻預定at80，且同刻t=0清場直接生波。已指出合法預定時點<T及下一完成權威步提前一組之契約。凍結版逾時預定拒絕、清場後下一固定步提前一整波，不重複掃過隊列；future planned wave与invalid future planned wave兩測例均獨立重跑通過。
4. 終局、事件及實際敵能力：定點驗玩家優先擊倒，死者不新開根；已承諾同刻尾段仍合法時造成雙亡則敗；I終端不作K、合法實扣截於HP；同名T不同owner獨立、召物主人亡仍合法時間段、死者不可療、來源owner/faction錯誤拒絕。自行透過正式skill API實際施放敵07B-I凍、17A-I暈，合法作用於固定玩家、未提前產生高階爆裂；35A-I/II皆能合法承傷/擊倒，I無誘導、II合法改靶，擊倒後不再出S。一般召物不作靶、不阻路；替身具體HP與合法選靶數值仍留3B。

## 二、凍結版靶向複驗

- integration.test.mjs 使用精確名稱過濾式player first / same-time mutual / terminal / same-name / owner/faction / DR recovery / ordinary summon / self heal / last / future planned wave / forged / identity / official / illegal：14/14通過。
- geometry.test.mjs 7/7：精確線段首接觸、穿透排序、圓面半徑不雙加、有限扇形、地面移動不穿玩家、當刻權威強移端點、合法替身選靶及一般召喚不可選。
- items.test.mjs 5/5：06D真合法原06A兩個移動收束，單一靶不虛造相撞；12D僅一次毒份轉移且保留下一權威tick、不dup、不用I死亡重觸發；08D共用易傷槽與I終端不再次乘；20D一次合法失靶改派。
- 另上述實際敵07B、17A與35A-I、II四個自寫定點探針4/4。此獨立最終定點實跑合計30例全通過，不把初輪重跑或catalog靜態映射計入30。初輪也實跑原catalog22個驗證、7幾何、3道具與9整合，原重複測例不重複計數。
- 其餘256階/829候選、40道具、80配置200能力位完整覆蓋由各研究工作線正式驗收結果提供；獨審不假稱逐段再重跑全套，模型實際高風險路徑與原始階級/守門已抽驗。

## 三、獨立效能重跑

確認主8種子benchmark檔已產出後，實際執行同一benchmark.mjs --cases=early,mid,late,boss,peak --seeds=1 --workers=2 --brute=true --out=/tmp/3a-audit-bench.json。五類各一seed，每類另配對2 worker、debug與brute，非正式關卡配置。輸出原始檔/tmp/3a-audit-bench.json；由主協調者保留適當研究證據。

|案例|單worker CPU ms|wall ms|遊戲秒|結果|
|---|---:|---:|---:|---|
|early|37.730|17.151|17|timeout|
|mid|189.025|81.713|10.18|win|
|late|577.918|298.289|9.99|loss|
|boss|312.501|183.820|9.2275|win|
|peak|2040.677|957.989|11.465|win|

單worker3.243場/s、兩worker2.149場/s（小樣本含初始化，不代表大批並行一定較慢或較快）；初始化wall93.06ms、CPU107.99ms。parallel/debug/brute authorityDigest mismatches=0/0/0，實際比較的是相同模型/步長/種子與合法幾何下權威結果一致。主研究benchmark 的.05→.025另行對照五類勝敗及預定／生成／擊殺相同但authority hash全異：early剩血差25.92；boss勝時差.5125秒，peak差.9325秒（約8.1%）。故目前僅機制研究底座與精確格網等價通過，**不宣稱.05時間步已證明數值等價**；後續參數比較須明示固定步長與候選，對臨界結論及相關場以.025或必要更細精度配對，若勝敗/壓力差的重要判斷改變須返必要定點及裁決。效能僅雲端Node研究環境，不等同Safari/手機/4倍正式實測；主協調者成本估算以多負載實測、不拿此單seed或遊戲秒冒充整批速度。控制步長在3B前必須有明確接受條件，不自行調整正式數值或減怪來加速。

## 結論
獨立靶向研究層複核通過，三項具體反例修正已實測，未見尚存本次已測必要機制缺失。時間步精度敏感性是尚明確存在的研究限制，非已鎖定正式數值，也非無問題保證；需保留在交付證據與後續獨立裁決。不得把全部829數值候選或本次小型測例冒充正式200關平衡、正式引擎與真機驗收。等待外部複核及使用者正式裁決，不自動啟動3B。
