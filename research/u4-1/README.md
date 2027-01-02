# U4-1｜正式共用基底施工與驗收

承接U3原研究及補充研究外部A−、使用者正式結案（2027-01-03），[授權與決策](../../docs/17-正式決策紀錄.md#u41-authorization)。本次只處理共用基底及測試中心；正式標題、裝備新美術、召喚空間實作、全面個別玩法升級及E/F留後續授權。

- [A 完整智慧下載與跨頁共用](a/README.md)：正式清冊、瀏覽器持久儲存、版本鎖、門禁、增量、完整性、清除隔離及測試證據。
- [B 共用視覺語意、保存與首次合法事件](b/README.md)：UI基底、schema6遷移及保留既有權威。
- [C 音訊與效能](c/README.md)：現行正式程式、合法流程、音訊owner及資源生命週期。
- [獨立複核](review/README.md)：原始程式、正式產物與實際操作，不以研究原型代替。

真機iPhone Safari及跨瀏覽器儲存分區限制需如實保留。正式內容、核心數值、正式圖像及音訊檔均未更動。施工及發布狀態依[15開發進度](../../docs/15-開發計畫與進度.md)、[HANDOVER](../../HANDOVER.md)。

## 交接與發布

正式建置來源 `953ad37af3cb31ab547993a142b7623ab9972075`；gh-pages `9cae4079fd33c5cb44869b144dcf26cc904abd3e`；[Pages run 53327873291](https://github.com/franksky1207/wandao-stories/actions/runs/53327873291) 成功；[公開測試中心](https://franksky1207.github.io/wandao-stories/test/?v=953ad37)。[遠端1090檔tree](public/remote-tree.json)逐一一致，[公開26檔HTTP/SHA](public/http-sha.json)全數一致。正式頁未公開。

U4-2取得外部複核及使用者授權後，可直接承接：`src/resources/` 根門禁/正式清冊生成；`src/immersive/u4-theme.css` 三類共用語意材質；v6現有player-state唯一權威及合法首次訪問/對話/引導資料；原探索音訊與各活動owner及有界decode/預取。新資產必須在正式索引及真動態路徑納管後透過同一建置自動納入，已驗證未變hash不重抓。不產生第二套資料或版本系統。U3召喚真空間、28名稱與圖示、正式標題及各玩法演出仍待U4-2，正式故事/內容留E。
