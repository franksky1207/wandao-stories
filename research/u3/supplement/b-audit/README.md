# U3-B 智慧下載：完整資產與建置邊界稽核

研究基準 main `288cafacb2840e61bd18d05b2b1807ce2e9f7721`；現行 Pages gh-pages `efade7a43bd9878659ab66db749f57cbf81f92d7`，發布來源 `b572458fbada77fe330ea874c46380d05f691fb8`。本文件是容量與資源依存研究，不是已完成的 U4 下載實作。無修改正式程式、刪除資產、部署。

## 如何盤點

1. 全部 Git tracked 路徑 8,538；其中 `assets/` 5,122 個檔案逐檔讀 byte、SHA-256；另掃整個 Git 樹媒體延伸名。未出現在稀疏工作樹的研究媒體由 Git blob 取得 bytes 並算 SHA-256，不把稀疏缺檔當排除依據。
2. 實跑原始 `tools/build-development-center.mjs --stage CONTEST`，取得實際投影、程式閉包、公開清冊。正式入口 `web/game/index.html` 未公開部署；比照 build 的 import、動態 import、HTML link/script、CSS URL、new URL 擷取方式，加上 inline import，得到 236 個依賴路徑、0 缺檔。靜態閉包不足證明全部執行期需求，另逐項展開索引與正式程式實際路徑：地圖、環景、戰鬥、競賽、研習、音訊、角色、外觀、技能道具、全校圖鑑。
3. 取得現行公開部署 manifest 與 GitHub 完整遞迴樹（truncated=false）；路徑完全相符，manifest 本身 Git blob SHA1 驗證；1,076 個最新 build SHA256 與舊 manifest 相符的檔案，並把實際本地 bytes 算 Git blob SHA1 與遠端樹核對，1,076/1,076 成功。只兩個 release-info 版本鎖變化。未重下載 150MB 遠端資產，也不宣稱全體逐 URL HTTP 實測。
4. 各資產具體引用原因、來源（main 或 build-overlay）、byte、SHA-256、scope 收錄在 `resource-inventory.json`。索引展開的被選定媒體路徑全部存在（0 缺檔）；源端 producer metadata、歷史來源檔及研究媒體不自動納入下載。以 SHA-256 內容唯一計數，不將路徑數當作儲存唯一檔數。本輪分類是保守的完整包候選，不代表每項資產在現有未量產的正式流程中已逐條實玩；正式 U4 應新增 build fail-closed 引用檢查與各 route 瀏覽器請求實測。

## 實際容量（十進位 MB，原始 byte 可見 audit-summary.json）

|範圍|邏輯檔|raw bytes|唯一 SHA-256 bytes|
|---|---:|---:|---:|
|main assets 全部（含非播放器文件）|5,122|623,514,654|623,514,654|
|main assets 媒體（U1 口徑）|4,960|608,814,051|608,814,051|
|main 研究/比較/原型媒體（非 runtime，含 sparse blob）|977|157,510,861|157,374,500|
|現行發布 overlay manifest 內檔|1,078|149,976,755|149,951,112|
|現行遠端 Pages tree（另 manifest 與 .nojekyll）|1,080|150,199,073|未做全部遠端 SHA256重抓|
|候選共用 canonical payload（媒體+執行碼+索引）|5,231|620,906,053|620,906,053|
|候選正式入口+共用（不含未來新資產）|5,233|620,919,654|620,919,654|
|候選完整測試中心（含仍有活引用的18舊入口圖）|5,288|623,960,496|623,934,853|
|正式及測試聯集（canonical 路徑合一）|5,290|623,974,097|623,948,454|
|相較正式包之測試額外內容|57|3,054,443|3,028,800|
|正式入口獨有（現行未部署）|2|13,601|13,601|
|未合一現行已知 raw JSON alias 的聯集|5,297|627,945,479|627,919,836|
|連非必要的所有舊 source index 也保留的上界|5,301|629,406,632|628,916,128|

容量為內容本身，非最終 IndexedDB/Cache Storage quota、協定流量、瀏覽器內部 overhead 或雙版併存峰值。建議下載整個測試中心包，同時預先共享目前正式入口可共用資料，不針對測試逐項解鎖。測試額外內容約 3.03 MB（含舊圖），而非固定比例門檻。未來正式開場、題庫、完整任務、NPC 新美術等尚未產生，不可能計量；正式入口目前兩個獨有檔也可待正式頁發行增量下載。上表聯集僅為已存在資源基底；不意味正式遊戲已可正式推出。

## 實際資產依存

|群組|檔數/byte|影響與引用|
|---|---|---|
|41張完整主城/學院圖|41 / 58,146,410|非可任意排除母圖：main-city/ui.mjs setMapOpen 取 map.background；另 gallery 檢視、prototype.mjs 無 tiles fallback。|
|646切片|646 / 67,078,376|assets/academies/index + main-city/index derivedTiles；prototype.mjs viewport 載入及繪製，保留按需。|
|120院景原圖|120 / 58,881,682|scene-index、story/scene-view、scene-surface 原圖備援/研習場景。|
|120院景環景|120 / 58,718,234|同索引 panorama.path、WebGL 投影。|
|41住宅原圖+41環景|82 / 27,885,384|residence-index、appearance、scene-surface；與學院無歸屬關係。|
|7館舍原圖+7環景|14 / 7,921,144|main-city index、scene-surface；合計120+41+7=168環景。|
|80 NPC|80 portraits|npc-index 供正式故事可選角色與已存在測試，不因目前無正式任務正文而排除。|
|242正面造型與242戰鬥背面|484 / 112,275,264|outfit-index、battle-index。常駐已擁有渲染與任務/工作室參考。|
|一般敵40、首領40、戰場20|100 / 16,043,490|battle-index；正式活動與 battle studio。|
|402效果，1,846獨立影格|1,846 / 33,075,888|renderer.mjs _requestFrame：atlas failed/missing 時 _requestIndividualFrame；gallery/effect 工作室逐格預覽，非無效原稿。|
|runtime atlas|110 / 67,512,376|effect index runtimeAtlas.pages：renderer/_requestFrame、atlas cache。原圖與 atlas 不是 SHA 相同，不能「去重」兩類。|
|競賽|378|13 背景、203色遮罩、88身體、18頭/髮、12配件、36物件、8幻獸；contest/index + 正式競賽演出與 studio。|
|研習|384 / 3,724,012|study/index 30 組動作，study/workshop 依需求載入。|
|BGM 與 SFX|17實體檔 / 39,554,554；123 / 4,469,728|music-index playback/usagePools、sound-index sounds/globalBindings；prototype/ 目錄音源被正式採用，不可按資料夾名排除。|
|364技能/道具/獎盃圖|364|icon-index 實際角色/任務/競賽/工作室引用；320技能階+40道具+4獎盃。|
|32主城Q版幀|32|main-city/characters.mjs CHARACTERS 的 idle/walk 真實路徑。|
|18舊館舍入口圖|18 / 1,444,612|另列 retired-live：圖鑑可進、main-city/ui.mjs legacy renderPage 仍有動態路徑；academies 圖兼 PWA icon 建置來源。非證明全部仍需正式遊戲，也不能先刪。|
|紀事錄書本道具圖|1|chronicle-reader.mjs 明確引用。|

可選排除個別影格之聯集可降至 590,872,566 unique B，但現況 atlas 失敗回退及 art studio 不完整，**不建議**。只排除18個舊圖可降至 622,503,842 unique B，但仍有 live gallery 等引用，U4 若確定移除舊功能需先驗收所有替代入口，不能只用容量作刪除判準。任何正式開發未採用的歷史母圖或原型在 Git/研究目錄留存，不做資產刪除。

## 路徑、版本與跨頁真正共用

現行 Pages `/wandao-stories/test/` 的 `release-info.json` 設 `assetBase=https://raw.githubusercontent.com/franksky1207/wandao-stories/b572458.../`。最新本地建置明確保留同 SHA pin 模型；只有地圖、主城及投影等部分資產實際拷貝 overlay，其他 runtime 索引或圖片/音訊按需透過 raw base 取用。不能把 149.98MB 既有 overlay 或正式資產總清單 474MB 當完整下載需求。

U4 需建立同源版本鎖定的 canonical request 路徑與 service worker scope（例如 `/wandao-stories/`），測試頁與未來正式頁皆由同一 manifest/hash store 映射。同內容的兩個路徑（如兩個相同 release-info，實測 25,643B 完全相同）可共享一個儲存物；同一張地圖在 repo/raw 與 overlay 亦為同一內容，不應雙重下載。不能把所有 cross-origin raw URL 無條件交給 SW 或宣稱不透明回應通過 SHA256。下載由可讀 bytes 來源驗證，執行期以 canonical 同源 URL 取得回應；相同內容不同舊路徑列 alias，路徑不同內容列不同版本/命名空間。

注意：11 個 asset runtime index 的 source/projection 有些逐 byte 相同，有些不同（例如 effect source 3,017,200B vs projection 1,732,565B）。現在 contest-workshop 仍直接 raw fetch contest/sound/effect/music 4 索引，panorama-workshop raw NPC，fixture-pages legacy 分支另 raw scene/icon，七個 source index 版本與投影不同、共 3,971,382B。若未驗證改路徑並合一，必須保留兩種 hash 的有意義 alias。正式採用精簡 projection 前驗證所有工作室使用欄位、索引完整性及離線操作；不能在相同 canonical 路徑悄悄覆蓋。同理，保留舊 source/projection 的真實 bytes 差額已另算，不把二者誤當相同 hash。

建置 metadata 自身不應自引用雜湊：當前 deployment-manifest 為 222,318B，單獨統計，U4 產物的 bootstrap/manifest/packs/service worker 完成後另計。保留既有解碼與圖集/LRU/音訊所有權機制；所有必要檔持久下載不等於全部解碼。

## 排除與驗收界線

- `assets/` 非媒體 162 檔含 README、source manifest（5,028,593B）、研究 production-progress、raw source index、sprites 製作 index、試驗 metrics。兩個外觀索引仍正式 runtime，11 個有 build projection，7 個 raw 版本依上列列為活 alias；其餘149檔 9,102,908B 排除的具體路徑保留清單。
- Git 根層全 8,538 項，不將 docs/世界觀全文/research/tests/tools/scripts/.github/工程工具直接加進玩家包。依既有實際 build 白名單，只允許正式程式依存與公開投影；其餘追蹤媒體977項仍Git保留。未來 E 正式內容用新的白名單及 schema 產生資料，不盲目把所有 research 送至玩家裝置。
- 動態資料可能增加：正式 NPC/任務/題庫及開場未量產。U4 實作應以現有 index 展開自動生成、檢查未知動態引用、將白名單與所有 11 測試入口的實際網路 trace 比對；新動態路徑漏列、被退役資產仍實際請求、HTTP 壞檔或 hash 不符應直接阻建或阻 release。
- 未執行全部 11 頁每個罕見狀態的離線路徑；本研究為依存保守上界和已知活引用，非完整正式上線驗收。iPhone 實體容量/強制清理、持久 storage 與下載時間現階段無實測，不保證跨瀏覽器永久保存。

## 重現

在獨立研究目錄執行：

```sh
REPO=/path/to/wandao-stories
OUT=/tmp/wandao-u3-audit
mkdir -p "$OUT"
(cd "$REPO" && node tools/build-development-center.mjs --source-commit "$(git rev-parse HEAD)" --stage CONTEST --out "$OUT/overlay")
python audit.py "$REPO" "$OUT/overlay/test" "$OUT"
```

`resource-inventory.json` 主資料、`audit-summary.json` 統計、`release-reconciliation.json` 遠端樹核對結果。本次公開 API 遠端清冊與樹的原本快照可由固定 SHA 再取得，`verify-release.py` 重現兩份版本對照。清單中同 canonical path 的不同 source index 及投影是一項重要診斷，不是雙重含入主包。建置已由固定 commit 驗證全部4,204 formal manifest 項目及正式索引分組，研究 inventory 再實讀全檔地圖切片、圖集、素材與排除理由。
