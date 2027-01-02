# 裝備UX補強｜整體品質與新裝備已讀領域

- 整體品質為每條實際詞綴值除以自身階級與主／副基準後的等權平均，ratio=1即100%。計算及排序保留浮點實際精度，不依顯示四捨五入，也不採主詞綴的分位分級。不更改詞綴ID、基準、合法池、抽取公式、戰力或既有單條品質的歷史研究方法。
- 兩排序 `compareEquipment(a,b,'tier-quality'|'quality-tier')` 分別階級優先及整體品質優先，皆高到低；同值以取得時間及永久件ID穩定比較。
- 存檔schema v5新增每件 `newUnread:boolean`。普通製作取得、選定雙候選、意外中斷取得首件皆標新；未選中候選不進持有清單。只有管理介面確實開啟該件詳情，透過 `markViewed` 原子服務操作消除該件標示。查看僅修改旗標，不增加裝備revision、不消耗材料、不影響戰力、不把其他件設為已讀。洗煉維持原旗標、穿戴及收藏鎖不改旗標；分解隨永久件ID消失。
- 原v0～v4明確遷移及匯入：舊持有件一律已讀，舊未決製作的合法候選標新，恢復正常中斷首件；舊未決洗煉的原裝備與候選已讀。原ID、詞綴lineId、抽取值、鎖定、穿戴欄、消耗及收據不改。原子遷移及writer fence接管不新增第二權威。新v5匯出／匯入保留每件狀態。
- 已讀操作仍走原 `service.command` 序列與repository交易；不佔用製作／洗煉操作in-flight鎖，可快速檢視多件。舊writer完全拒絕更新，故障前／後及操作重播與一般交易相同；已讀旗標不是可更改數值的UI內部資料。

## 實證

`node --test tests/progression/equipment.test.mjs tests/player-state/kernel.test.mjs tests/player-state/s12-migration.test.mjs tests/progression/cd-stage2-battle.test.mjs` 共33/33，包含等權平均、兩排序、精度、獨立已讀狀態、原候選／洗煉／分解、v4→v5保存與回歸。原 `equipment.test.mjs` 內既有短固定亂數回歸仍通過，未重新研究抽取分布或改數學。

`tests/progression/equipment-unread.browser.cjs` 實際Chromium IndexedDB、獨立工程命名空間、合成但滿足裝備領域能力門檻的固定測試初態；六組實證：

1. 普通製作與雙候選取得New，查看寫入前故障無變動，已提交回應遺失以既有receipt恢復，重播不重扣／改值；洗煉維持已讀、讀取不改裝備revision。
2. 真第二分頁接管後，舊writer無法清除另一件New。
3. 新頁重新開啟保留第一件已讀、第二件未讀，正常新writer可將第二件標已讀。
4. 實際把隔離IndexedDB快照轉成合法舊v4格式、重開觸發正式遷移與付費未決製作首件恢復；舊已持有件維持已讀、新取得首件標新、消耗與穿戴不變。
5. 真匯入舊v4付費未決製作匯出、取得第一件New，查看後v5匯出保持false。
6. 真匯入舊v4已付費未決洗煉，不誤標New、不退材料；分解移除整件及附帶的標示。

`real-idb.json` 6/6，0 JavaScript／HTTP錯誤；此為隔離工程IDB持久化與交易驗證，非正式遊戲玩家內容或真機驗收。公開試玩六視口與操作由主協調者統一實測。

既有C2 `tests/progression/equipment-persistence.browser.cjs` 在v5下亦定點重跑通過，`c2-persistence-regression.json`：原候選正常/中斷預設、付費守門、提交前／後故障、回應遺失、重播、舊writer、原子交易前移動競態、短背景與72h休眠、待決匯入全8組仍成立，零JS／HTTP錯誤。

雙候選在付費pending快照中可有內部 `newUnread:true`，但未取得前不進持有inventory；只有選定的一件（或中斷首件）進入持有清單，另一件消失，不產生獨立New標示或權利。UI管理清單只從持有inventory投影New。
