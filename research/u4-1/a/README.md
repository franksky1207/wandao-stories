# A｜正式智慧下載與實際共用資源

以U3逐檔稽核及前作成熟工程為基礎，保留採完整聯集、同內容hash實際跨頁共享、不設免下載入口的正式裁決。根SW限 `/wandao-stories/`，同origin其他專案獨立。正式源碼位於[src/resources](../../../src/resources)，[正式清冊建置](../../../tools/build-player-resources.mjs)與[測試中心建置](../../../tools/build-development-center.mjs)聯動。公開測試中心仍11入口，不公開正式開始頁；未來正式入口與現有測試中心共用根門禁。

- 07e4d351清潔建置全包5304邏輯檔、5303唯一hash、627,961,168B；[對照](reconciliation.json)。
- 841e28d7優化清潔建置，同檔數、627,961,606B；[實際逐檔分類/內容驗證](reconciliation-841e28d.json)，測試專用淨增3,031,719B，適合完整聯集。七個原始索引別名約3.97MB，與公開投影內容不同不能僅基於名稱去重。原U3已辨識的4,973個必要main資產全保留，非執行期原始資料、研究與工具不下載，也不刪除其來源。
- [六視口首次門禁實拍](gate-views/results.json)；直接以#battle開啟尚未下載的入口仍停在門禁，未建立實玩UI。證據為Chromium視口，非真實iPhone。
- [完整下載及版本測試](../../../tests/resources/u41-full.browser.cjs)、[清除與多頁互斥](../../../tests/resources/u41-clear.browser.cjs)、[隔離局部租約失效](../../../tests/resources/u41-lease.browser.cjs)、[資源分類重現](reconcile.py)。本機鏡像只更改 transport URL 及其清冊digest，不修改資源本身的任何位元或hash，不能將本地耗時當成公開CDN下載保證。
