# 遊戲底層及可測讀取邏輯

## AB-01共用底座

`src/shared/ab-contract.mjs`統一穩定識別、場景／返回位置、活動狀態守門、交易識別及已定三項額度契約。固定世界登錄與玩家變動資料分離，`src/academies/points/01.json`～`40.json`為固定定位點唯一權威，`src/academies/points.mjs`載入與嚴格原座標判定；`src/player-state/`為本機共用保存、時間與交易底座。AB-01不接完整活動、正式任務或養成。

## 用途、內容與管理
4A/4B [共用Canvas2D呈現](battle/presentation/CONTRACT.md) 與4C [共用音訊](audio/README.md) 已完成；第7批 [唯一權威戰鬥核心](battle/engine/ENGINE-MIGRATION.md)、[正式關卡／資格／原子存檔介面](battle/engine/GATE.md)、[事件橋接](battle/runtime/presentation-bridge.mjs) 已接入開發測試中心。以正式C來源為唯一權威；全遊戲養成與持久化底座未建立，不宣稱已正式發布遊戲。

## 第10批共用故事責任

第10批共用故事呈現、三類玩法轉接及週制流程隔離於 `src/story/` 分離：scene-view（畫面、環景及NPC）、level-adapter（現有權威引擎轉接）、progress（隔離故事狀態）、city-bridge（主城試玩承接）、workshop（隔離試玩）及 fixtures（非正式測試資料）。採共用正式資產與權威引擎、不建立正式玩家存檔或正式內容。詳[關卡開發規劃](../research/interaction/關卡玩法開發規劃.md#batch10)。

## 後續可能承接的責任（非正式目錄或施工授權）

紀事公開投影；正式內容載入與驗證；共用操作行為；閱讀／進度狀態。確定實際架構與需要後才建檔。

## 前置條件、後續與驗收
先依對應批准與資料契約，再單獨授權施工。 有新項目時，查核來源、適用狀態和連結；同步更新此索引、[交接](../HANDOVER.md) 與相關權威檔。

## 相關文件
- [12-技術架構規格](../docs/12-技術架構規格.md)
- [13-內容創作與驗收規範](../docs/13-內容創作與驗收規範.md)
- [專案首頁](../README.md)
