# U4-1 獨立複核（工程交付）

複核者直接檢視實作、實際清冊、瀏覽器證據與指定回歸，並非依工作線完成摘要。以下為初步獨立核對，完整清冊實測及最終發布待補。

## 審查及修正

- A：前置啟動原僅查 Cache key，委託修正後重啟完整逐項 hash 既有資源；進場確認同版 active、無 pending 且必要 hash 存在，進場不再重複 hash 全部檔案（仍進行一次 key 清冊核對）。更新／重試在 writer lock 內重新讀取清冊；不將格式或 hash 錯誤假稱為離線舊版。跨頁鎖定與舊資源 pin、音訊 Range、舊版回收仍需實測。
- A fallback：IDB 租約更新原可讓舊 writer 在新 writer 完成後重獲權限；改 renew-only、有效期間驗證、持久 fence。獨立實際 Chromium 雙頁測試 `tests/resources/u41-lease.browser.cjs` 通過：關閉 Web Locks 模擬 fallback，第二頁模擬過期 +180 秒，接管及釋放後第一頁舊 fence 仍以「下載控制權已轉移，請重試」拒絕。時間位移是故障注入，不是假稱實際等待。
- A 清冊：將正式索引群的動態遞迴內容和 U3 稽核獨立比較，4,973/4,973 必要原始 main 資產路徑皆有覆蓋；新版清冊補入正式入口模組（不公開正式 HTML），原發布 metadata 不誤列正式遊戲內容。動態引用位置由可稽核指紋拒未核准的資產字串拼接／模板；任意 JS 程式的動態值非靜態可完全證明，執行期仍拒未列入清冊路徑。未見研究、原始母圖、測試／私人資料路徑誤入清冊。
- B：v5→v6 migration、保留合法原狀、收據校驗、正式／隔離匯入範圍、發現集合及引導 ID 的有界約束實作，未改數值及交易。獨立 Node tests `tests/player-state/u4-discovery.test.mjs tests/player-state/kernel.test.mjs tests/player-state/s12-migration.test.mjs` 21/21。
- C：實際 patch 保持 Q/N/C 探索音樂，退場或重試釋放活動 owner，取消延遲音效，戰鬥結果音尾不中斷但離開清理，競賽音效在已提交結算後。實際隔離合法任務三節點完成、習得 01A I、story100→97 及重啟復原；探索 trackStarts=1 且 C 結算音效正常。基底懶載入，冷啟動候選約1,564ms/223 requests/8.37MB vs 基準3,751ms/250/10.07MB（本機 Chromium 測量，不是完整門禁時間或手機效能）。獨立 Node `src/audio/shared-audio-manager.test.mjs src/battle/runtime/presentation-bridge.test.mjs tests/exploration/*.test.mjs tests/immersive/*.test.mjs` 37/37。

## 清冊獨立實物核對

以乾淨建置來源 `07e4d351d789201e3e4731855315afc099f64752`，逐檔讀取來源實物（發布投影與固定 Git 源檔）實際計算 SHA-256 和長度，5304/5304 相符，627,986,811 B 邏輯量，5303 唯一內容／627,961,168 B，7 個來源索引別名共3,971,382 B；原必要 main 資產4,973/4,973，未見研究／私有／測試／驗收／母圖禁路徑。實驗性新增動態字串 `assets/nonexistent/\${id}.webp` 僅於隔離 shadow source 引入，實際 builder 拒絕，原正式程式未改。

第二次實際發布建置來源 `841e28d73d2e46363e3143bd3587e53e5d929584` 再逐檔核對：5304/5304 SHA-256 與長度皆一致，627,987,347 B 邏輯、5303 唯一／627,961,606 B；4,973/4,973 原必要 main 資產，禁路徑 0。相對前次僅 gate/store 及兩筆相同 release-info alias 共四邏輯檔變動，3 新 hash、36,953 B，無移除。清冊 release `c306ea53811ceb2a1d227952033a4f29222501c16fb447414ed916cdf3735128`。容量計算優化僅以 current/active/previous manifest 查 SHA 大小及單次 Cache keys，未識別舊 hash 才讀 metadata header；SHA 全量核對、writer、版本門禁、釋放與清除未弱化。

## 實際完整下載與持久化（瀏覽器此節待後續證據）

- 舊真完整清冊以本機 mirror 服務實際 bytes，非五檔原型。首次暫停時已驗證121個 hash 持久保存，關閉重開後同完整 profile 5,303 hash 可核驗。中途控制腳本重新接續，因此不從記錄推算一次連續首次下載時間。
- 舊版 full profile 冷檢查至 ready 49.530 秒（42.667 秒時顯示完成全 hash）。635,021,902 B 為該瀏覽器 storage estimate，非 decoded memory。實際進測試入口，音訊 Range 206、32 bytes，內容範圍13–44/3,059,136，隔離正式入口實際 mount 後 ready；第二頁未新增來源路徑，僅重取 15 次 bootstrap HTTP /64,251 B。同 origin 同 partition 的資源真共用。
- 新版來源841e28d，舊 profile 5,300 可重用 hash＋3 需新增，最終5,303 同完整清冊；51.435 秒含完整再驗證與實際增量。mirror 網路23次/121,242 B（實際三個新 hash 及 bootstrap；0 媒體資產重取）。storage estimate 637,879,007 B，含前版留存及 metadata。實際測試入口與音訊 Range 同樣成功。兩次測量條件不同，不把容量計算優化誇成已證明總延遲下降；約50秒冷門禁需使用者體驗裁決。
- mirror 使用正式實際 bytes、原始完整清冊與本機 source URL 轉譯，故實驗 release id 不同於公開原始清冊 id，並非公開 GitHub CDN 或實體 Safari/iPhone 下載耗時。
