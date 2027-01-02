# U3-B｜智慧下載、版本與跨頁資源共用：施工依據與隔離實驗

**定位：研究與U4-1計畫，不是正式接線、發布或全量裝置驗收。** 同批資產稽核是下載清單的分類依據；本原型用其中五個真實檔案，使用兩種入口與兩個研究版本，而不是以整個 assets 目錄等同玩家下載。

## 1. 前作承接：已取得、核對和檢查的實際版本

前作 [teacher-hell 固定 main 77a9536b39fbf266333ff30e2ce9739e15fa4f6c](https://github.com/franksky1207/teacher-hell/tree/77a9536b39fbf266333ff30e2ce9739e15fa4f6c)。[來源索引](evidence/teacher-source-index.json)逐檔比對 Git blob；不將前作整份程式、資產或設計複製到本作。

| 前作來源（固定版內路徑） | 已確認成熟機制 | U4-1承接／調整 |
|---|---|---|
| docs/24-A～F、24-智慧下載資源自動納入與擴充性補強 | 依正式閉包清冊，分離路徑、SHA、大小、相依、裝置選擇；首下載、整檔暫存、差集、離線、管理、存檔保護；第24-F既有獨立驗收81項，3座設備為模擬或本地候選，非實體手機 | 沿用完整門禁、差集及安全切換；萬道全套切片、環景、圖集需另行形成閉包，不套前作手機背景規則 |
| docs/三大網頁智慧下載資源共用統一改造-三階段施工成果、稽核與統一改造規劃、25-D-正式根入口與離線候選 | 共同seal、相同摘要快取、根與預覽入口共用已下載 bytes；工作室可依封印身份唯讀共用；工具頁導航不被玩家殼取代、pin依頁而非全域active；iframe子客戶端綁定父頁；前作全量4,279項、694,391,146 bytes清冊、局部 HTTP 20.39s 非CDN速度 | 萬道測試/正式共用實際位元組；隔離會話與正式存檔仍不同。測試中心無免下載工作室，所有玩家可用入口皆在同一門禁後 |
| web/player-resource-contract.js | validateManifest、resourcesFor、compareResources，區分內容與描述差異、路徑安全、漏依賴/損壞 | 擴充 mjs、mime、entry profile、canonical path、sourceCommit、內容/來源 URL映射 |
| web/player-resource-store.js | createResourceStore、verifiedCatalog、status/install；Cache Storage hash key、去重、8路上限、有限重試、QuotaExceededError停止；有 active/previous/release、明確清除範圍、mutation Web Locks | 優先移植成熟 hash/marker 模型，加版本和前後兩入口契約；不採原型每檔全量重hash；異常鎖支援必須安全 |
| web/player-resource-sw.js | 依clientId pin，Range服務（音訊）、舊pin回收與fallback控制；工具頁非玩家導航；manifest錯版不借用不同release | 根級scope、pin和跨頁共用；直接接新 canonical loading URL；保留工作室與正式頁來源區別、HTTP Range及Content-Type |
| web/player-download-ui.js、web/player-resource-settings.js | 檔案與bytes進度、暫停、取消保留、estimate/persist提示、兩次清除確認、管理和修復 | 深墨銀藍共用骨架，不照抄教師美術；進入前必要資源全齊；顯示實際額外下載 bytes 與資源管理，完全清除不碰任何存檔 |
| scripts/player-dependencies.mjs、build-player-resources.mjs、verify-player-resources.mjs | Acorn固定引用、CSS URL、動態引用拒絕未知、catalog遍歷/closure、建置後SHA與manifest sidecar核對 | 萬道既有 build overlay、assetBase、data index、環景/音訊/工作室及UI動態引用提供明確adapter；以建置實際 bytes 為準，不按資料夾盲目打包 |
| web/player-resource-packs.js、scripts/player-download-packs.mjs | 小文本檔可選封包；每包最多512KiB/128筆，單檔≤16KiB，總預算32MiB；校驗封包及各成員，不快取封包本身；續傳已有成員時改抓單檔 | 萬道 mjs MIME及解析需另納入，先測HTTP/2或CDN，非核心門禁前置條件 |

從固定版下載的原單元測試直接執行 `node --test test/player-resource-store.test.mjs test/player-resource-packs.test.mjs test/player-resources.test.mjs` **23/23通過**，[原始紀錄](evidence/teacher-tests.txt)。這是前作小範圍回歸，不是將前作全部工程重跑；依賴掃描器、UI/正式瀏覽器測試已查來源與原本驗收紀錄，本次沒有重跑完整前作候選。

## 2. 萬道資源範圍與真實跨頁

資產稽核另附完整分類及清單。下載選擇建議：**測試入口先完整下載共用＋必要測試專用；正式頁啟用時只補正式頁特有與異動。** 同一摘要即使不同 URL、不同版本、不同入口，都只存一次。原版測試中心先前建置以 `/wandao-stories/test/` 為publicBase，內容資源多來自固定SHA的 raw.githubusercontent.com assetBase。前作和萬道同屬 franksky1207.github.io origin，不能把 origin 全刪或用整個origin根SW，更不能刪前作快取。

正式設計：
- Worker 發行於 **/wandao-stories/player-resource-sw.js**，location scope **/wandao-stories/**，讓 `test/` 與未來根正式頁共用；不依賴 Pages 的自訂 Service-Worker-Allowed。明確只接管本作兩入口、正式資源和允許的子客戶端；未知URL不動。HTTPS與same-origin Worker腳本。
- 資源名空間 `wandao-player-files-v1`，所有鍵強制含專案根；若使用獨立 IDB metadata 則 `wandao-player-resources-v1`；存檔本身保留既有正式/隔離repository及版本，不新建玩家權威。**不可呼叫 caches.keys() 後全origin刪除，也不可清 localStorage/IndexedDB 全部**。
- manifest 每列 `{path,sourceUrl,size,sha256,mime,category,profiles,dependencies}`，path canonical、sourceUrl為固定同源或可信原始發布URL；拒絕未知外域、非法路徑、缺漏相依、opaque/不可讀、錯 MIME、HTTP錯誤、錯長度及錯摘要。先鎖 seal 的 release/sourceCommit/manifestSHA，再逐檔校驗。SHA sidecar 同源僅保證版本完整性，並非由獨立信任根驗簽。
- runtime 以固定release pin解析 canonical path → sha；將原 split assetBase URL統一由 resolver 提供同源可由 SW 服務的URL，例如 `/wandao-stories/res/<release>/<canonical-path>`，圖片、圖集、ESM、Worker、fetch、音訊全部由測試驗證閉包，避免下載後仍向 raw 直接取用，舊跨域 URL可納入顯式alias，但不能依賴 raw server自身 SW。跨域 fetch 必須 CORS 讀到 bytes，不能用 no-cors opaque。最好長期採 Pages 同源發行資源；若聯集/多版超出 Pages容量，按來源封印保留 raw immutable URL下載，runtime維持同源 resolver。需驗證 Range 206、正確 MIME、模組相依、Worker scope及離線載入錯誤回饋。
- 同源儲存區不等於所有瀏覽器模式共用：不同瀏覽器、private mode、PWA standalone可能為不同儲存容器。Safari WebKit 17+配額上限並非保證、可因資源壓力或使用者清理遭逐出；`navigator.storage.estimate()`只是估計，`persist()`結果不能保證永久儲存。以[WebKit官方](https://webkit.org/blog/14403/updates-to-storage-policy/)、[Service Workers 規格](https://www.w3.org/TR/service-workers/)、[Storage Standard](https://storage.spec.whatwg.org/)、[Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)為依據。原型只有Chromium本機，非iPhone實機。
- 正式版本門禁先查儲存估計、已下載 inventory、比對manifest。確定已驗證檔案才累計；區分清單總檔案和bytes、hash去重後所需網路bytes、完成檔案數。ABA頁面切換、版本檢查、修復、清理由同一跨頁mutation鎖。Web Locks若不可用需有安全IDB鎖+世代/lease/fencing（先獨立實測），不足即明確阻擋下載寫入；不能多Tab同時搶寫。
- install 先持久化已驗整檔，取消/關閉/斷線保留完成檔案；同一未完成檔案重新抓，不聲稱任意byte中斷續傳。有限重試加退避，QuotaExceededError停止而不暴力重試，提示釋放容量（新舊版本可能同時佔用，只垃圾回收無引用）。
- 完整驗證後 release record 與 active pointer 安全切換；舊頁維持自己的 release pin，不讀全域active；更新未完成的新頁禁止開始新release，不可混版，不強迫關閉舊頁。離線開已驗證封存的同版（若已知pending更新依前作門禁停止新頁），在線修復僅補缺/壞件；關閉正在更新頁，next boot依持久狀態續傳。
- 回收僅無 active/previous/pending/client pin 等引用之內容；重整或Worker更替仍恢復pin；有未知client暫時保留，待清理安全。清除資源先讓所有入口失效，通知現有遊玩頁安全返回門禁，之後限定資源名空間移除持久檔案並確認存檔 SHA/內容不變，再次進入必重新下載，清除前二次確認。bootstrap小殼可保留顯示下載頁，無內容payload不能進遊戲。不能只刪HTTP快取或只清頁面記憶體。
- 完整下載和解碼分離：只在gate逐檔校驗，不預先解碼；地圖按視窗切片、環景、戰鬥圖集及音訊原快取/owner維持。參考前作 `status()` 一次列舉 keys，以digest分組；掃描和下載有界並行（先4–8），每個驗證成功只增加計數，不每檔全量掃整個庫；入場深校驗、資源讀取時尺寸+摘要key檢查，有疑點停用並修復；深度完整性檢查明確按需，避免每取得影像逐次hash/解碼。對長音訊Range及較大圖集應避免全量copy，測量記憶體。

## 3. 原型與實驗證據

[原始實驗程式](prototype/) 為獨立 localhost HTTP、SW、IDB content-addressed blob（研究用，正式優先沿用前作 Cache Storage），以真實5個256×256圖示／512×512切片（見[盤點樣本](evidence/inventory-subset.json)精確比對 bytes/SHA）測 gate、跨頁及版本。三列每頁各1切片、1技能圖示、1額外圖示，研究版2只是合法的不同真實檔案映射，不是正式改技能圖示、測試專屬美術分類；真實下載清冊另附。每個入口URL別名故意不同，下載bytes same hash而非HTTP快取；網路強制 no-store。

重現（在本研究目錄；需要已裝Node、Playwright Chromium，不需要網路或安裝外部依賴）：
```bash
cd prototype
WANDAO_REPO=/path/to/wandao-stories PLAYWRIGHT_MODULE=playwright \
  CHROME_BIN=/path/to/chromium node verify.mjs
# 手動試驗：WANDAO_REPO=/path/to/wandao-stories node server.mjs
# 顯示網址後開 test/ 與 game/；server僅bind localhost，沒有發布
```
原型用獨立 `wandao-u3-resource-prototype` IDB 與 `wandao-u3-shell-1` Cache、實際 scope。測試利用對照別名與瀏覽器網路記錄，而非只模擬領域函數。[瀏覽器JSON收據](evidence/browser-result.json)，[手機直向畫面](evidence/mobile-first.png)、[桌機修復後畫面](evidence/desktop-repair.png)。Chromium 151.0.7922.34 本輪 18/18 定點案例通過（實際原型驗證12.674秒；不含研究、讀碼或其他工作時間）。已完成UI暫停、重載、跨頁首下載、真實清單digest、舊版pin、失敗原子切換、雙頁寫入互斥、完整性檢查/修復、清除兩次確認、同origin他專案Cache/獨立IDB/存檔保護、清除後另一已開頁及離線新頁不能進入。原型以真正瀏覽器發出網路請求、離線由 Playwright offline 模式，未停止 HTTP 伺服器，未做瀏覽器關閉/重啟冷啟。與前作成熟全量離線重啟證據分開。
 
已知限制：原型每次校驗逐檔、每新增一檔再次全掃，僅五檔研究不能擴大為5千檔原樣上線；SW每次取整blob重算hash、無Range/真正模組封印、無持久pin client mapping或回收、未完成quota填滿與Web Locks替代，也未持久化 pending 更新標記；原型只證明失敗保留舊active，未證明前作「已知待更新時阻擋新分頁的舊版啟動」契約（U4直接承接前作）；更新來源同一研究server，不能聲稱對公開Pages高負載、實際CORS、Safari/PWA storage partition或完整資源已通過。另一頁清除後門禁重新檢查，未實作主動通知已在戰鬥者、所有長生命期解碼資源即時清除；正式須以安全退出或停用後通知。實際 raw 固定提交地圖切片的 HEAD 為200、ACAO:*、114820B，GET SHA-256 與稽核相符（[headers](evidence/raw-cors-headers.txt)、[GET digest](evidence/raw-cors-get-sha256.txt)）；這僅為一筆實際HTTP來源驗證，非全量跨域瀏覽器驗收。研究 UI 版本選擇器與 fault endpoint 只供隔離驗證，不進公開。沒有將研究原型直接當正式施工。

## 4. 小檔封包取捨

依同批候選資產清單，套前作不改 MIME 的 .js/.json/.css/.md ≤16KiB 共有35個不同hash、265,561B；若補 .mjs 並採同上限，137個不同hash、980,478B（102 .mjs/32 .css/3 .json）。這只是eligible數，不是傳輸節省量。圖片、大型音訊及圖集佔絕大部分容量；HTTP/2下少量小檔是否值得額外封包與維護仍待測。建議U4-1先不加入封包作為必要路徑，保留前作成熟規格可選；若正式冷下載 profile 確認請求頭/RTT是瓶頸，僅對全新缺少的小文本檔打包、驗包+驗成員，續傳仍以單檔，不能讓pack成為第二份永久快取或增加檔案容量。發行時比較 CDN請求數、可恢復性與峰值記憶體；不無條件沿用前作封包。

## 5. U4-1施工責任與驗收清單

建議落點（不是本輪新增正式程式）：`src/resources/manifest-contract.mjs`、`resource-store.mjs`、`resource-resolver.mjs`、`resource-bootstrap.mjs`；`web/shared/player-download-ui.mjs`及設定panel掛P1共用frame；`web/player-resource-sw.js`應**建置映射至專案根**；現有開發中心建置工具輸出共用release seal + manifest + root SW，正式頁模板後續同門禁；依既有路徑命名慣例整合而非硬新增上述所有檔案。manifest builder 建議由 `tools/build-development-center.mjs` 實際入口驅動，通用 builder/verify 作為兩入口共同工作，源檔與build後bytes相符。實際檔名由U4讀回目前程式再確定。資源層不接觸玩家資料/交易。

| 工程順序 | 可驗收交付 |
|---|---|
| 1. 資料閉包、canonical resolver與seal | 稽核候選轉為可建置manifest；自動解析 ESM/CSS/URL 及合法dynamic adapters；新增一個正式素材/任務自動納入、未識別引用fail build；646張512×512地圖切片、環景、圖集、音訊、資料索引及實際工具入口全一致；對照來源與實際建置 SHA、逐檔readback |
| 2. 共用本機儲存、門禁與更新 | 首次真全量、暫停取消/進度、跨硬重啟、內容hash共用、delta、損坏重試、quota不足、同頁與跨頁/跨分頁；舊pin仍同版，原子切換。若新增正式入口只有隔離骨架無正式內容，不公開正式遊戲 |
| 3. SW路由、離線、Range及生命週期 | local HTTP 真停止、重新開瀏覽器、離線載入合法測試工作室/地圖/AVG/音訊/戰鬥代表流程；worker與canvas/音訊owner、升降方向、200/206、範圍之外頁不被接管；清除/更新時活動必安全退出或拒絕操作，存檔不污染 |
| 4. UI及性能 | 6視口清晰檔案與容量、計數（下載網路與已驗證時間分開）、取消/暫停/續傳/錯誤/修復/更新/管理；容量估計與快取失效提醒；冷載/熱載/增量/長時效能及peak，不用一次圖片解碼，不用本機吞吐冒充公開/手機 |
| 5. 獨立驗收與公開驗證（按U4階段授權） | 固定來源SHA、gh-pages、release manifest/完整bytes；HTTP/CORS正式讀回；公用路徑和跨版本清除存檔保護；iPhone實機或Safari不可用則明列，PWA獨立容器差異另驗；保留既有11入口，不以故障注入公開 |

**本輪停止線：原型/證據/規劃，沒有動正式程式、正式資產、存檔或部署。**
