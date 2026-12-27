# 第8批獨立驗收重現工具

在正式repo根目錄執行；所有程式使用相同正式runtime，預設repo由import.meta.url解析；可顯式傳入repo根及結果路徑。避免無目的重跑，既有現測證據在 `research/art/battle-8-evidence/`。

- `node tools/battle-acceptance/coverage.mjs`：200關逐敵數值、來源及純模組、256階單root實際dispatch、80敵177主動位。只跑一次完整矩陣。
- `node --test tools/battle-acceptance/item-runtime.test.mjs`：40D正負trigger及實際producer等82個用例。16D原空反向判矢不強制造傷，合法新敵進反線才有終端傷害；以現行正式core執行，不修改權威。
- `node tools/battle-acceptance/session.mjs`：7場代表現測，與研究kernel同輸入比對，含1–4×分片兩案；不等同裝置效能。
- `node tools/battle-acceptance/gate.mjs`：真正runtime配隔離memory store，學會傷害技、禁止跳關、退出不保存、交易重試、同關並行贏只首通一次。不會接觸正式遊戲存檔。
- `node tools/battle-acceptance/precision.mjs`：9個歷史旗標完整原始輸入，18次直接新runtime現測；部分CPU較重，不應每次建置重跑。
- `node tools/battle-acceptance/dense.mjs`：一次最大預定普通關198的headless profile；不作整批效能或真機結案聲明。

以上輸出（除測例log）預設位於evidence目錄。已保存的JSON以驗收當時模型及來源fingerprint為準；後續不同fingerprint不能當精確cache。若只改無影響文件或移入工具，標明版本承接，不虛構重新實測。


- `presentation-optimization.mjs <repo根> <輸出JSON> <暫存before目錄>`：以第7批 `a5972197558fcbf02a72a217d36bd7069afb7db4` 的 `src/battle/presentation/{renderer,motifs}.mjs` 與 `src/battle/runtime/presentation-bridge.mjs` 個別以 git show 寫入專案外 before/presentation 及 before/runtime；本次實際Canvas比較需安裝 @napi-rs/canvas。正式repo不保留重複的舊renderer。24組狀態／像素／音訊順序等價、效能小樣本，非完整裝置FPS。
