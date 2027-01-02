# U3補充最終U4工程相依及驗收提案

承接原[U3共用依賴與受影響永久測試](../../integration/README.md)、[20領域覆蓋](../../integration/coverage.md)與[新正式裁決](../../../../docs/17-正式決策紀錄.md#u3-supplement-decisions)。原五線外部A−、原授權通過，不重跑已有效大型驗收。本計畫不構成U4授權或發布批次。使用者可決定分階段、合併或一次驗收再發布。

## 一、U4-1先共用底座，避免重複權威

| 可平行線及依賴 | 候選檔案落點、權威 | 施工完成的可驗門檻 |
|---|---|---|
| 1A 資源建置、下載與持久 | 新設共用 src/resources/（清冊、檔案/封包取得、驗證、儲存、writer fence、版本指標/alias、設定）；單一 player-resource-sw.js **發布至project root**；現有 tools/build-development-center.mjs 及未來正式建置共同引入同一清冊工具。不在兩入口各做一份下載或SW資料庫。 | 同一內容hash僅寫一份；實際全清冊、進度、增量、中斷續傳/關閉重開/重試/損壞/存量/離線/回復、可用性、clear精確命名空間而不碰存檔；完整驗證前任何入口不得啟動遊戲；舊活動活躍期間更新不默換資源。 |
| 1B 共用框架/狀態與保存 | src/immersive/frame.mjs、frame.css、activity.css、quota.css、formal-entry.mjs、web/development-center/app.mjs。用單一UI gate接1A狀態，不以DOM或進度文字模擬verify。正式namespace與試玩/其他project各隔離；src/player-state/{model,service,repository}.mjs由協調者統一維護權威，館藏欄位依U3-E遷移與入口實證。 | 首次下載可操作，暫停/取消/修復/二次確認不會偷偷啟動。有效正式存檔：資源gate通過才直接恢復，不經標題、不寫新檔；空檔才正式開始，損壞/不支援不得誤認空檔。持有/日次/合法交易與跨分頁接管維持。 |
| 1C 音效與效能 | 共用src/audio/、探索、activity-view、既有按需runtime清冊alias。原U3-E已實證Q/N/C主曲持續、正確C聲效/音尾，不重做CD室內配樂。 | Q/N/C前後同探索曲及進度、真正結果聲、快速返回/重試/切頁不漏聲部，其他活動專屬owner完整。解碼、畫面、快取仍懶、有限、可回收；比較冷/熱及實體裝置，必要才降非核心裝飾。 |

1A先提供機讀契約給1B/1C及後續2階段工人；根UI gate與共享schema由主協調者唯一修改。正式下載管理須顯示總檔/完成檔、總/已下載容量、可理解進度、暫停／取消／修復／清除確認，包含第一次分頁、中斷、重開同一或不同入口與更新失敗恢復實驗。詳細設計與容量見B線研究。

### 部署與隔離實際邊界

- [GitHub Pages官方](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)：project站點位於 owner.github.io/repository。現有公開測試中心 https://franksky1207.github.io/wandao-stories/test/ ，未來正式根 /wandao-stories/；兩者同origin，**同origin也包含teacher-hell及其他project**。共同Storage須project-specific命名（例如wandao-resources-v1、wandao-resource-cache-v1及單獨manifest/active pointer），清除只刪資源庫/快取、不遍歷全origin刪cache、不清localStorage或刪其他IndexedDB、不移除其他project worker。不能連遊戲存檔／試玩存檔「重置」。
- [Service Workers規範](https://w3c.github.io/ServiceWorker/#service-worker-registration-scope) 的預設scope受script目錄限制。根 /wandao-stories/player-resource-sw.js 明示scope /wandao-stories/，兩入口同script同scope，不在/test/註冊worker期望控制父目錄，也不註冊整個/；不依賴Pages可加Service-Worker-Allowed自訂header。即使正式根頁暫未發布，也須從U4-1定根worker/共同清冊落點；未來正式入口同用。驗真controller/scope、重載與多分頁；不部署研究SW。
- [WebKit storage政策](https://webkit.org/blog/14403/updates-to-storage-policy/)、[WHATWG Storage](https://storage.spec.whatwg.org/)：有quota/驅逐、持久儲存權限與不同行為；Safari獨立Web App與一般頁面即便quota規則相似，也不能承諾同資料容器、永久保存或跨裝置共享。只保證同origin且同可用瀏覽器儲存分區時同hash可重用。估算不足、QuotaExceededError、使用者清除、驅逐及損壞須再驗／修復，發布前真機Safari/PWA單獨驗收；目前不擴大PWA功能。
- 約21:37（臺灣）實際HEAD：測試頁200、HTML UTF-8、Cache-Control max-age=600，未見Service-Worker-Allowed header；現公開建置SHA固定raw圖 https://raw.githubusercontent.com/franksky1207/wandao-stories/b572458fbada77fe330ea874c46380d05f691fb8/assets/backgrounds/01/01-01.webp 返回200 image/webp、309830 bytes、ACAO=*、ETag。只證代表性公開圖片回應及CORS方向，ETag/bytes不等同SHA-256。正式URL→hash精確版本對照，拒opaque/不可信response，同內容不同URL/跨包重用hash。建置若將必要原圖改為同scope canonical static URL供離線讀取，舊raw引用須改由同一alias或確認SW以實際可校驗資料映射；禁止未驗證network fallback混版。
- 完整下載僅持久儲存先滿足必要資源，**不意味立刻解碼未解鎖原圖**、建立其image element或公開機密。未量產/未公開E線劇情真相、作者答案或機密不得入包；公開原圖的預下載與玩家UI鎖定屬不同層級。原U3未解鎖不下載完整圖指列表執行期請求/展示，不否決新裁決的前置必要包。

## 二、U4-2全面升級的可平行責任

依1A版本/manifest、1B語意token/保存事件、1C音訊owner先行，各面可分責，協調者合併workshop.mjs、activity-view.mjs、frame.mjs、service.mjs、domain.mjs；不另複製資料權威。各檔/測試詳原U3施工表。

| 可並行工作 | 方向與必要依賴 | 驗收承接 |
|---|---|---|
| 視覺情境、正式標題/男女選角 | 深墨銀藍共用基底與角色等，暖紙墨棕任務/長文、暖鍛金屬工坊，活動原美術主體；下載UI一致語意，不強迫各玩法同材質。標題要求見下。 | U3-A真六視口；畫面可讀、可點、焦點、長文、短橫，不因補樣式改合法機制。 |
| 世界探索、室內、館舍/收藏 | 主城＋40院縮圖直傳、門/人辨識、原碰撞、戶外動態不加環景音；造型三篩選、住宅階級/持有，紀事雙索引及場景120/核心80首次合法事件。縮圖入清冊，不同時全解碼。 | 真傳送/交談/進出/收藏保存、防劇透；未訪不顯完整圖，不量產NPC。 |
| 裝備/經濟工坊 | C本次28新設計（舊母題否決），U4正式母圖16+12格及透明切片、命名依實圖微調；共同比較/排序/New/交易不改。 | 256/128/64/32實圖及真比較/庫存/洗煉/合法交易，建置自納新圖，增量確認未變舊圖不再下載。 |
| AVG、問答、挑戰、作者 | 有限N同節點背景/局部匯合、原音樂，Q四項/圖文完整後10秒、題材品質及固定自然順序稽核；158版外置承接，E留正式內容。 | 受影響Q/N/C/B作者驗證、真完成收據、無預讀/降難/固定配額，不全跑158。 |
| 戰鬥、召物、子空間/里程碑 | 動態安全出生、按族自由行走/固定部署、後續出生空間及強制側避/短暫重疊後分離。真位置變化接受、空間後重驗五族平衡，必要數值建議再裁決、不擅改正式技能數值與200關。任務原戰場/場景殼及5/50/200演出，不增等待/獎勵。 | A線補充＋原D比較、容量/控制/移動、同seed真輸出和傷害/替身承傷/控制貢獻、手機流暢度；未通過不宣稱已解，不重跑200。 |
| 研習、競賽/首次旅程 | 5秒已完成逐次真增長，達標可查/前往；13競賽縮圖及選中較大、立即/自動略過、輪勝敗不露分數、名次正向；初次引導可略回查、單次方向、明示生產價值。 | 真權威結果、交易/日次、無強迫活動、重載續行、合法返回；E創作正式開場故事。 |

### 正式標題、開始、選角的畫面/工程需求（非正式圖）

現行 src/immersive/formal-entry.mjs 具有非建立存檔probe inspectFormalEntry（valid/missing/corrupt/unavailable）、initialFormalCharacter、onOpening({state,signal})可取消掛鉤；valid直接正式createFormalSession恢復、missing才選角，現無正式開場圖或正文。U4-1先插共用資源門檻，U4-2保留原probe、角色ID與原子建立、匯入復原，不因下載錯誤建新檔、錯判corrupt或改回標題。

- 正式主視覺呈現萬道多世界/文明/知識/奇幻，與40院美術質感相容、非單一傳統東方式校門或無特色奇幻封面；不需要40院硬擠畫面、不創未裁決世界地理。不採U3城市地圖占位、無圖內文字，標題以HTML/獨立字型清晰，不增正式音樂或故事。正式圖須另待U4授權實玩裁決。
- 手機直式縱向主視覺居中、上標題下開始和必要匯入/設定、安全區、不可長文壓圖；短橫左右/側欄，不能把主景縮成小卡；桌機寬畫面主景及視覺焦點，有限操作區；既定六視口真構圖，不拉伸或因裁圖破壞焦點。依需求製作不同構圖稿而非任意放大，材質依實圖不強制三色。
- 男女選角使用現有正式男女基本人物樣式、真CHARACTERS ID/外觀與原選擇機制，兩者同等主體，不重新生核心NPC、不賦予能力/性格分支；直式兩欄/上下或適當預覽、短橫左右並列或可觸及切換、桌機兩側大畫面。旋轉不重置、必要控制可觸不遮臉、保留取消/確認。開場支援有限節拍/取消/背景變更及正式回世界；E才創作正式故事。
- U4新增標題、開始、選角實際需要的正式圖及衍生構圖應自動納入1A共同清冊。已下載未變hash直接使用，禁止因改畫面全包重取。

## 三、U4-3整合驗收及可裁決發布批次

1. 真資料：正式權威、HUD、跨系統合法代表流程（Q/C/N/B、研習、競賽、戰鬥、裝備、館舍藏品、存檔與返回）。重用已結案證據，不全重跑已通過的158版本、200關、46次研習等。
2. 下載端用實際最終清冊/發布來源核對全檔/容量/hash、未知引用、版本指標；首次完整→同/跨頁0未變資源再次抓取→增量更新→冷/暖/失敗→清除、再下載；多裝置quota/驅逐、低速、中斷及App容器、空間不足及峰值。證明存檔及teacher-hell不改。正式頁未公開前以合法隔離雙入口驗證，正式發布再核實際URL及檔案。
3. 六視口全流程畫面/操作、手機旋轉、WebGL備援、字形圖文、首次可用、UI/asset/audio owner生命週期、記憶體及回收，能取得真機則Safari/iPhone另驗。下載儲存與runtime按需解碼分別測量。
4. 全程使用者另授權才施工，整合驗收後讀回固定main來源與gh-pages，維持11測試入口或經另裁決改造。由使用者決定前中後分階段或一次發布；不提前正式公開遊戲、不進E/F。
