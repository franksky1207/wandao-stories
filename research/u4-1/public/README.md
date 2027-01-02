# U4-1 公開發布

正式乾淨main建置來源 `953ad37af3cb31ab547993a142b7623ab9972075`，release `f8fee1c46b3fa4b3748f5cfd5a5ef80454f786e57439c9bf399ee4391aa9874a`；`gh-pages` `9cae4079fd33c5cb44869b144dcf26cc904abd3e`，tree `71c1c34ebf33cac8614a6f038b10bce73aad6d86`。既有分支，未新增分支或公開正式遊戲入口。GitHub Pages [build and deployment 53327873291](https://github.com/franksky1207/wandao-stories/actions/runs/53327873291) completed / success。

- [公開網址](https://franksky1207.github.io/wandao-stories/test/?v=953ad37)；實際HTTP release-info回讀符合建置來源。根worker及清冊在project root。
- [遠端tree核對](remote-tree.json)：1090/1090路徑與Git blob一致；[公開HTTP實物](http-sha.json)26/26 bytes/SHA-256相同（24個變更新檔及2個保留路徑）。另[固定main來源原始資源](../a/raw-http-953ad37a.json)9/9 HTTP/SHA正確。
- 公開版全量新profile測試由[實際腳本](../../../tests/resources/u41-public-gate.browser.cjs)記錄。測試機的proxy CA不在Chromium信任庫，因此第一次頁面載入有 ERR_CERT_AUTHORITY_INVALID；只在專用隔離測試Chromium加入測試旗標重試，公開HTTP以正常curl TLS與實際SHA獨立核對；不建議或要求玩家關閉TLS驗證。

**公開全量真實安裝及進場通過。** [完整紀錄](full-download.json)：由全新隔離storage從實際公開GitHub Pages及固定main SHA來源，下載全部5,304邏輯資源，230.701秒（約3分51秒）至完整門禁ready；進入實際探索，readback source953ad37a，返回11入口首頁、手機390×844與1280×900布局冒煙，0 JS/HTTP錯誤。根SW實際scope `https://franksky1207.github.io/wandao-stories/`、controller `player-resource-sw.js`；browser storage estimate 635,936,735 B（cache635,930,880 + SW5855），非手機實際記憶體。 [首進](initial.jpg) ／ [實際探索](exploration.jpg) ／ [桌機尺寸首頁](home.jpg)。測試機網路及瀏覽器配置與使用者手機不同，不能承諾同耗時；未經實體iPhone Safari驗收。
