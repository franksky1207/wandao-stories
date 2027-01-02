# A｜正式智慧下載與實際共用資源

以U3逐檔稽核及前作成熟工程為基礎，保留採完整聯集、同內容hash實際跨頁共享、不設免下載入口的正式裁決。根SW限 `/wandao-stories/`，同origin其他專案獨立。正式源碼位於[src/resources](../../../src/resources)，[正式清冊建置](../../../tools/build-player-resources.mjs)與[測試中心建置](../../../tools/build-development-center.mjs)聯動。公開測試中心仍11入口，不公開正式開始頁；未來正式入口與現有測試中心共用根門禁。

- 07e4d351清潔建置全包5304邏輯檔、5303唯一hash、627,961,168B；[對照](reconciliation.json)。
- 841e28d7優化清潔建置，同檔數、627,961,606B；[實際逐檔分類/內容驗證](reconciliation-841e28d.json)，測試專用淨增3,031,719B，適合完整聯集。七個原始索引別名約3.97MB，與公開投影內容不同不能僅基於名稱去重。原U3已辨識的4,973個必要main資產全保留，非執行期原始資料、研究與工具不下載，也不刪除其來源。
- [六視口首次門禁實拍](gate-views/results.json)；直接以#battle開啟尚未下載的入口仍停在門禁，未建立實玩UI。證據為Chromium視口，非真實iPhone。
- [完整下載及版本測試](../../../tests/resources/u41-full.browser.cjs)、[清除與多頁互斥](../../../tests/resources/u41-clear.browser.cjs)、[隔離局部租約失效](../../../tests/resources/u41-lease.browser.cjs)、[資源分類重現](reconcile.py)。本機鏡像只更改 transport URL 及其清冊digest，不修改資源本身的任何位元或hash，不能將本地耗時當成公開CDN下載保證。

## 最終建置與實驗證據

正式候選建置來源 `953ad37af3cb31ab547993a142b7623ab9972075`、release f8fee1c46b3fa4b3748f5cfd5a5ef80454f786e57439c9bf399ee4391aa9874a，[實際完整清冊獨立分類](reconciliation-953ad37a.json)：5304邏輯、5303唯一、627,962,383 B，測試專用58個邏輯/57唯一，3,031,719B淨增，共用5245與正式入口模組1；排除/保全原規劃資料及研究原圖不變。實際固定Git原始路徑9個[HTTP與SHA樣本](raw-http-953ad37a.json)通過。六視口[最終首次門禁](final-gate-views/results.json)均正常，未下載的#battle也不啟動遊戲。

第一次全量下載在121個已驗證雜湊暫停後關閉重開，續傳至5,303個實際Cache內容，重新逐檔SHA驗證，正式測試入口可操作。最終build只增加4個不同雜湊（43,265B），其他5,299個直接重用；實際整套重新驗證＋增量36.420秒。原串行全hash約42.667秒，四工獨立[重驗實驗](bounded-verification.json)15.190秒、全部5303、0差異；不能把隔離實驗秒數直接當成所有裝置冷啟動值。整體新版首次可用時間受網路、裝置、持久儲存及瀏覽器影響。

[最終實際資源序列](final-resource-sequence.json) exit0：同一browser隔離正式入口實際掛載、僅穩定bootstrap請求、不重下載共用資源；關閉重啟並物理切斷資源傳輸，17次失敗連線、成功網路bytes無增加仍進場；故意503使新版本不啟動、已鎖舊頁資源仍讀200，重試只補新hash、切換後舊頁仍讀200；將音樂索引hash儲存內容換成相同長度零值，實際SHA檢出並只修復需要檔。AAC Range206、32B。實驗版本ID由本機鏡像URL重算，只替換傳輸來源、不更動被驗證內容，非公開CDN/IPhone測量。

[14種門禁後真實玩法回歸](../routes/README.md)。資源處理 namespace 以專案Cache與IDB租約為限，正式與試玩存檔保持其獨立資料權威。清除及重新下載實驗另見最終複核。

### 完整清除、重下載及公開讀回

[實際清除及雙頁競爭/取消續傳](final-clear-sequence.json)：活躍正式分頁存在時拒清除；關閉後整套具名cache hash歸零，3筆實際合法正式/隔離IndexedDB snapshot bytes+SHA不變，其他同源專案型cache、IDB、localStorage均保留。原未pin舊gate被拒，重試重開具名Cache；下載取消50→71已驗證hash保留。兩頁並行請求、單writer及取消續接的真完整清冊耗時83.439秒，最終5303/5303唯一hash；mirror5329次回應、629,864,422B檔案response-size合計（含bootstrap、取消時在途五個map的重試，不是精確wire bytes、不代表整包重抓）。Chromium多進程RSS相加peak1,034,876KiB，shared pages可能重複計入，非單頁獨占RAM或手機值。具名清除立即生效、底層磁碟回收可延遲；本次profile曾物理共存舊cache及新資料，瀏覽器自動回收、關閉後約617MiB。後續[冷重啟真實進場](final-postclear-reentry.json)48.096秒含完整驗證及11卡片掛載，不重下載媒體；storage estimate635,025,887B，與內容量627,962,383B有metadata及瀏覽器儲存開銷差異。 [獨立QuotaExceededError故障注入](../review/quota-953/result.json)驗證保留已完成2hash、明確錯誤及不繞門禁，不等於真實OS空間／iOS驅逐測量。

[公開部署及真實全量下載](../public/README.md)：GitHub Pages實際全新隔離profile完成全包230.701秒，進遊戲及返回11入口，0 JS/HTTP錯誤，未借用前述mirror profile。公開真機Safari及實際使用者網路仍待驗。
