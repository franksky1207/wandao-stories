# U4-1 獨立工程複核

範圍：U3結案、U4-1共用智慧下載、UI/保存、音訊/效能，非U4-2美術與玩法升級。直接讀實作、乾淨建置、完整清冊，獨立重驗關鍵故障與畫面；並逐一檢視各線真實瀏覽器操作/狀態。原U3/AB/CD已結案數值不重開。未見 assets/、world/、核心 battle engine 或競賽數學異動。

## 一、獨立執行核對

- 乾淨發布候選 `953ad37af3cb31ab547993a142b7623ab9972075` 逐檔實物讀取、SHA-256及長度檢查：[報告](reconciliation-953ad37a.json)：5304/5304對應，627,988,124 B 邏輯，5303個不同hash／627,962,383 B。U3 4,973/4,973 必要main資產全部涵蓋；無研究、private、tests、evidence、originals禁路徑。完整聯集測試專用淨增57 hash／3,031,719 B。7個必要來源索引別名保留獨立內容。相對841e28d只改5個邏輯檔、4個hash 43,265 B，無媒體資源改動。清冊 release `f8fee1c46b3fa4b3748f5cfd5a5ef80454f786e57439c9bf399ee4391aa9874a`。另於隔離 shadow source 插入未核准的動態資產字串，正式 builder 實際拒絕；任意程式動態計算並非能靜態完全證明，執行期SW仍拒未列入清冊的路徑。
- 直接用最新完整建置，另開六 fresh Chromium contexts 直達 `#battle`，6/6均必須停在門禁，遊戲shell隱藏、卡片0、無JS錯、無水平溢出；首次唯一可見操作「開始下載」44px。6 context 共60次 bootstrap HTTP／265,920 B，raw資產請求0。實際檢視[320×720](gate-953/320x720.jpg)、[844×390](gate-953/844x390.jpg)、[1440×900](gate-953/1440x900.jpg)及[六視口數據](gate-953/results.json)；配色/字級清楚，無主操作裁切，第一次不混入清除/修復等無效選項。
- Web Locks 不可用 fallback 真 Chromium IndexedDB [租約過期/接管測試](../../../tests/resources/u41-lease.browser.cjs)：雙頁中第2頁時間位移180秒模擬舊租約過期，接管及釋放後第1頁舊 fence 仍拒絕「下載控制權已轉移，請重試」，不會接回 writer。另實際重現舊 Cache handle 在 `caches.delete` 後仍能讀寫 detached 物件；新名 cache 全空。正式修正為在 writer 鎖內每次重新開啟具名Cache，避免另一頁清除後舊門禁使用失效 handle。
- 真完整清冊＋獨立 Chromium 空間故障注入：[測試](../../../tests/resources/u41-quota.browser.cjs)／[結果](quota-953/result.json)／[實拍](quota-953/quota.jpg)。只允許前2個實際 hash body 寫入，後續故意拋 QuotaExceededError 6次。2個已驗證內容仍保留、active不存在、不能進場、localStorage sentinel保持、0 JS錯；錯誤台灣中文清楚「儲存空間不足。請釋放裝置空間後重試；已驗證的資源仍可保留。」只4.13MB流量，非整套全下載，也不宣稱 OS/iPhone 實際 quota 耗盡。
- B真保存與遷移、收據校驗、正式/隔離匯入及圖鑑/引導權威靜態比對；獨立 Node `tests/player-state/u4-discovery.test.mjs tests/player-state/kernel.test.mjs tests/player-state/s12-migration.test.mjs` 21/21。
- C音訊owner、Q/N/C探索曲續播、活動終端音效/離開取消、renderer生命週期及既有世界/沉浸權威，獨立 Node `src/audio/shared-audio-manager.test.mjs src/battle/runtime/presentation-bridge.test.mjs tests/exploration/*.test.mjs tests/immersive/*.test.mjs` 37/37。實際檢視B角色390×844、工坊1024×360、任務暖紙1280×900、A首頁與完整門禁，情境材質各自成立；下一階段才重新配置個別玩法構圖。

## 二、實際整合證據複核

- A完整真清冊最終 [resource sequence](../a/final-resource-sequence.json) 退出0：第一次暫停121個驗證hash持久保留；原實際完整 profile 5303，最新953ad37a可重用5299＋4新hash完成。4路bounded完整SHA（不弱化檢驗）直接等價實驗15.190s，5303/5303，627,961,606 B，錯0；最新實際 gate ready 36.420s 含重新核驗及43,265 B增量。局部修改只下載新hash，metadata尺寸計算使用current/active/previous內容大小+一次cache.keys，未知才讀header。實際測試中心、音訊Range206/32 B、隔離正式入口真mount。跨頁24→39 HTTP，129,108→195,738 B，路徑12→12，required5303/stored5307=含舊版4，不重抓媒體。關閉Chromium後mirror socket實際拒17次、成功網路bytes不增，冷啟動首頁成功；新增一測試hash之更新失敗、舊pin讀取HTTP200，重試切換後舊pin仍200、GC舊版，刻意同長度損壞index後阻擋及修復。
- C隔離真任務Q/N/C全合法三點完成，故事100→97、取得折線截擊Ⅰ及重載，始終trackStarts=1；競賽及研習、戰鬥既有權威保留、音量與生命週期。候選冷畫面1564.1ms/223 req/8.37MB vs 基準3750.6ms/250/10.07MB，僅本機實際一次比較。實驗音訊活躍buffer/LRU與地圖解碼量、下載持久儲存不混為browser總resident peak。[證據](../c/README.md)。
- 14個實際 route/variant 合計所有11 canonical入口；part1與part2共JS0/HTTP錯0/外部runtime req0、canonical study worker實際載入。初次腳本誤把隱藏confirmation子按鈕算觸控與已選disabled「推薦研習」再click，實圖並無缺陷，已修測試條件重跑。逐一檢視實圖：工坊新裝備I階96.6%，全域傷害+9.867%/魔王傷害+8.505%，可立即穿戴/洗煉/繼續製作；研習1/1 +3/+1/+1；競賽返回可參加12、今日已參加1；校外第1關51.3秒擊倒220、HP762.36、下一關2今日餘9。並保留其他現有試玩功能及首頁11卡片/資源管理入口，見[整合實證](../routes/README.md)。非重跑大型158/200。
- 真實保存/跨頁清除/完整再下載：前項profile中實際合法角色建立，live pin 活動分頁存在時清除拒絕（5304保留）；釋放後保留已開但未入遊戲的另一頁，實際清除成功，具名 Cache hash5304→0。原兩隔離＋一正式IndexedDB snapshot SHA/bytes完全相同，其他專案型 Cache/IDB/localStorage sentinel不變。舊未pin頁嘗試進場拒絕，待新下載。取消下載時觀測50→71已驗證hash保留，接續兩頁競爭同一writer後均完整 ready、5303/5303唯一。83.439s實際本機經過（包括取消重試），全部所需5303來源路徑查網路紀錄確實出現，缺0，僅5個取消時在途的地圖來源與8個bootstrap來源重複，其它每來源一次；5329請求／629,864,422 B含取消/入口等，非第二頁再下載整包。aggregated Chromium browser + child RSS 峰值1,034,876 KiB（重疊共享頁面可能重複相加、非獨立resident/GPU/真機值）。[清除/並發/保存證據](../a/final-clear-sequence.json)。

## 三、判定與範圍

本次發現的完整性、IDB stale fence、舊Cache handle、正式模組清冊、動態路徑、首度/空白操作及測試條件問題皆已精確修正並由以上實測支持。正式清冊及鏡像完整路徑、原底層玩法保存、UI/音訊基底與核心故障注入達內部複核要求。公開版實際部署讀回、真實iPhone/Safari實玩仍不能從本機Chromium推論；本文件不代替使用者與ChatGPT外部結案。清除後完整 ready 且另一次關閉重開瀏覽器真實進場讀回通過：48.096秒含完整再驗與首頁掛載、11卡片、5303 cache hashes、local及other sentinel保留，20次小型bootstrap HTTP／85,843 B、未重取任何媒體；storage estimate 635,025,887 B（cache 635,020,032 B，registration 5,855 B，非decoded memory）。**內部獨立複核通過，可交主協調者發布並讀回公開版本；不代替公開網頁驗證或使用者實玩。**

保留限制：mirror 測試供應所有正式實物，只改transport URL／對應實驗清冊digest，不是GitHub CDN或實體裝置下載耗時保證。Safari/獨立PWA/不同瀏覽器分區、實際OS quota壓力與資料驅逐仍須真機。Cache Storage 具名快取清除邏輯立即生效，實際瀏覽器底層可能等 detached handle/context 釋放才回收物理空間；可關閉不使用分頁/重開瀏覽器。故障時「已使用儲存空間」為上一輪取樣（quota示例0 MB，已完成2檔/0.51 MB真實），重檢刷新；不影響 gate、安全及合法儲存。U4-2/3、E/F未自動啟動。


主協調者發布後獨立讀回公開建置來源與遠端1090/1090、公開26/26 HTTP/SHA，實際新Chromium profile從公開網路完成全量230.701秒且進探索、返回11功能首頁，0 JS/HTTP錯誤；[公開實證](../public/README.md)。內部完成不代替真實iPhone及外部結案裁決。
