# 第1R-C批｜玩家理解與遊戲體驗

**歷史批次已正式結案（2026-12-29 17:51）：** 本批原施工測試、決策及發布證據保留；新版有效成果由[全校挑戰玩法最終結案](../gameplay-quality-review/final-quality/README.md)統整。第2～9批亦已正式結案，舊P／四類與49／110為歷史；本批當時待驗事項不等同現行待裁決，不補寫未取得的真人或真機證據。
**正式結案（2026-12-28 23:55:46 臺灣）：** 第1R-C已正式結案：使用者實玩新版後接受目前體驗，特別說明其益智遊戲經驗不能代表一般玩家。外部技術／工程及引導A、白話與體驗B、AI獨立初玩A26/B14/C0/D0；保留多條件閱讀負擔、手機捲動、真人及實體手機/Safari/主觀視聽限制。既有13核心23版40題材、Q兩院與劇情原型直接承接，不重新全修。 [永久性的核心規範及後續授權](../關卡玩法開發規劃.md)。純文件結案，不單獨發布。

## 授權和保護
承接 main `17325fa1950b57bc05d9fb891ed5d2ec3f88572d`，前版公開來源 c306599877eaaae34a84d628ed9c631563f10d22。使用者實玩確認遊戲有趣，但規則、目的、能操作什麼、失敗原因及如何改善不明。最高原則：讓玩家把思考用在如何通關，而不是用在理解遊戲究竟要他做什麼。

70核心/158挑戰版本＋獨立問答，實際本機範圍13挑戰、23版本、40題材及Q兩院、劇情隔離展示。三類25/50/25，故事必要成功、同難免費重試、多解、不提供答案或自動完成。問答10秒、10題、六對、解析不限時。H1～H5規範已寫入唯一正式名冊、開發規劃與相關正文。M11仍離線，不改玩家存檔、正式故事、題庫、戰鬥或競賽。

## 首次遊玩與規則稽核
[A工作線](first-player-baseline.md)先從公開舊版實際遊玩，不讀程式或見證；40題材初驗B22/C18。依其十項判準標記（可能重複，同一題材有多項障礙）：主要目的0、第一步24、規則40、可操作物28、操作變化25、目前達成9、尚缺條件37、失敗原因26、改善方向40、AI推估續玩意願18；收益與趣味需真人裁決。此為原始觀察分類，不是彼此獨立的程式bug數，未測終局不虛構。B工作線由三組負責模組的研究者逐題材檢查實際規則、資料與呈現：
- [B組：時序、裝置、雙流、牽引](rules-a.md)（14組）
- [B組：攝影、折面、重心、探碼、巡探](rules-b.md)（14組）
- [B組：燈、管路、閃避、打磚、Q、劇情](rules-c.md)（12組挑戰＋Q／劇情）

## 共用工程
任務、怎麼玩、過關條件直接呈現；規則與操作示例、卡關思考方向按需展開。各玩法按實際權威狀態揭露當前未達項目、拒絕原因、失敗地點與時間。未完成不假裝成功、不給答案、最佳一步或另建假判定。共用H1～H5契約與正式玩法數量不變，沿用CSS/SVG/Canvas、正式場景及音效。

Q：明示已答對數及目標、解析顯示自己的答案（逾時說明）、正確答案與原因，十題結算區分5/6門檻；劇情直接顯示目前段數、最後一段按結束，不強制動畫。三種視口定點真瀏覽器驗證：[紀錄](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1rc/shared/shared-results.json)（157 checks），[Q數學](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1rc/shared/Q-01.webp)、[Q天文](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1rc/shared/Q-02.webp)、[劇情](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1rc/shared/narrative.webp)。本次非實體手機、Safari或真人驗收。

## 逐核心改善（全23版本、40題材）
|玩法|已處理組數|重點改善|規則|
|---|---:|---|---|
|C14 燈陣翻轉|4|逐格勾叉、實際翻轉作用、鎖格及空洞、明暗目標|不變|
|C05 旋轉管路|4|斷口位置、無入口暗線、混線及同層／上下層、出入口符號與拒絕|不變|
|C08 三線閃避|2|當輪/下輪封路、首個合法選線與拒絕原因、撞擊輪次/線、漏收配額|不變|
|C17 彈牆打磚|2|失球位置、剩球、分區磚數與反彈方向、失敗保留畫面|不變|
|C31 時序排演|4|每個角色、道具、杯椅、遮雨需求的達標與衝突拍、可見預演；空方案不再只通用未達|不變|
|C32 裝置解謎|4|配件相容拒絕及缺件名稱、路段物理要求與剩餘資源、三機各條件與具體缺項|不變|
|C37 雙流機關|3|每個交會目標、合力與剩餘水量、舟位置與逐粒目的地、具體停滯與錯盤|不變|
|C38 牽引機關|3|各端牽引量與掛扣、相連物件及限位、全部目標逐項實際比較|不變|
|C40 錯視攝影|4|存照當下條件、甲乙照片對照及不同位置/魚、剩餘移動次數|不變|
|C42 摺面解謎|4|每個展架/櫃的尺寸、通道、保護格、折線與真接觸物件/首次碰撞角；保留失敗形態|不變|
|C44 重心疊塔|2|材料、每層接觸與重量中心、窗／通道／寶石等逐條條件，翻倒層方向|不變|
|C57 主動探碼|2|先做實驗再選規則；公開證據是否足夠、自己已試過的輸入及矛盾列，不揭露答案|不變|
|C66 影櫃巡探|2|目前/下一拍巡影位置與光紋、印記、出口、實際撞擊/照見/換位位置時間|不變|

例如「所有有效通路須接源、零混流」改為「所有管子都有入口供應、同標記出口接通，沒有斷口，也沒有兩種流體混在一起」；「先裝好必需零件」改為實際指出缺件；「尚未達成必要演出」改成漏項、衝突拍、角色/物件；「檢查俯視圖及空間條件」改為當下實際未符合的空間/尺寸/通道條件。各題材仍獨立使用其實際公開目標。

## 技術自檢與交叉修正
- [完整單元](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1rc/unit-tests.txt) 125/125（含既有98與新增回饋、引導與契約檢查），保護名冊71核心／158版的全部原始規則欄位與正式資源。
- [整合真瀏覽器](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1rc/integration/local-browser.json) 466/466，桌機1366×900、直390×844、橫844×390，所有40題材桌機可達、各版本手機代表、H1/H5實際可展開、Q/N及離開/清理。代表截圖[格盤手機](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1rc/integration/portrait-C14-C14-1.webp)、[裝置桌機](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1rc/integration/desktop-C32-C32-1.webp)、[巡探橫向](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1rc/integration/landscape-C66-C66-1.webp)為整合過程實圖；局部修正後另由獨立組定點確認。
- [格盤、即時及失敗證據](https://github.com/franksky1207/wandao-stories/tree/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1rc/legacy)：24/24格盤三種視口真通關/拒絕/重試，15項原即時定點加5項真失敗分支；無 JS/HTTP 錯誤。
- [裝置、時序及流場證據](assembly-flow/)：C31/32 desktop真UI 8題材62斷言，手機代表、C37/38六題材三視口18回合。另4,000排演及30,000次裝置/流/連桿操作與原始權威同輸入，規則狀態相同（排除呈現診斷敘述）。非以生成次數或盲猜逼過。
- [攝影、折面、重心、探碼、巡探](https://github.com/franksky1207/wandao-stories/tree/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1rc/rules-b-evidence)：16組（C40/42）、6組（C44）、87項（C57）、6組（C66）真瀏覽器，皆含原規則代表成功與實際拒絕／失敗，零JS/HTTP錯誤。
- 獨立組發現並修正：缺瓶梗時高度規格顯示勾選（改為尚待確認，不改判定）；照片都沒重疊魚卻錯誤稱同一魚（只在兩張皆有合法魚索引時比較）。空洞標籤、臺灣用詞、重複說明及sticky控制適配亦定點調整。正式核心、初態、解答、限制與數值未變；無新增生圖、正式音檔及圖檔。

## 最終獨立驗收與發布
兩工作線均未參與玩法修改；先實際由可見畫面遊玩，再閱讀權威規則、測試與離線見證，透過正常UI完成真合法成功、重要拒絕／失敗及重試，不注入成功結果。
- [獨立A組](review-a/README.md)：26題材，初見A21/B5，26/26真合法UI成功；另Q兩院、劇情實際操作。
- [獨立B組](review-b.md)：14題材，初見A5/B9，14/14真合法UI成功；C40同魚誤報及C42成功後容器占用誤報已局修，實際重載回歸。
- 合計40/40初見與合法成功，體驗 **A26/B14/C0/D0**（保留初見B級的閱讀密度、窄幅捲動、個別多條件理解負擔；不降玩法難度）。技術A限現有客觀規則；AI首次遊玩不是人類，主觀趣味、聽感、實體手機及Safari尚待。
- 最終局修改善包括C42已收納深／薄櫃從權威占用狀態正確顯示完成，而非誤報缺項；C32瓶梗待裝狀態、音樂題材三扇門字樣；C38標點、C14真空洞及臺灣用詞。無規則放寬。

## 正式發布、遠端及公開操作證據
- main實際建置來源 `6268a61ca8ad7bc90832c6fedcf52320ab2ab798`，tree `ba0d6f1cacdd685353e00db1c46a6c892b1237c6`，從承接基準新增124／修改40／刪除0，164個變更路徑逐檔Git blob SHA讀回一致；[main讀回](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1rc/public/main-readback.json)。
- gh-pages `b4c54c585ca73328ea174323b4437843bbf28b30`，tree `f07911ca9a2dd05cb479330407f994f131f63a05`；99個test檔＋.nojekyll，共100/100逐路徑Git blob SHA一致，98清冊SHA256本機核對，25個發布變更、保留其他頁面。[建置](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1rc/public/build.txt)、[發布讀回](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1rc/public/pages-readback.json)、[公開來源](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1rc/public/release-live.json)。
- 實際公開 [關卡玩法工作室](https://franksky1207.github.io/wandao-stories/test/web/development-center/#interaction)，Chromium 131.0.6778.33、直向390×844；[244/244公開檢查](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1rc/public/browser.json)：40/40可達且H1及H5實際可見、28組1R-A/B真實操作狀態改變、原12組真實格操作或即時開始／暫停／重試、Q兩院實答解析、劇情及離開清理；五個既有入口實際載入，零JS及HTTP錯誤。公開此輪是操作與接線驗收，40/40合法通關為獨立本機真UI證據，不把公開操作冒稱公開逐關通關。
- 公開實圖：[燈陣](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1rc/public/portrait-C14-C14-1.webp)｜[排演](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1rc/public/portrait-C31-C31-1.webp)｜[重心](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1rc/public/portrait-C44-C44-1.webp)｜[探碼](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1rc/public/portrait-C57-C57-3.webp)。
- 素材／戰鬥／競賽／音訊受保護，新增生圖0、音檔0、正式美術檔0。所有正式名冊原始核心及版本內容相同，新增唯一H1～H5引導契約；程式診斷及呈現局修不改正式機制。
- 本次唯一正式部署；後續純文件與驗收證據提交main不再同步gh-pages或來源標記。2026-12-28 22:40:03（臺灣）收到本批指令，23:11前完成所有實際公開操作，約31分鐘至公開驗收；其後僅文件保存及讀回。本批當時等待外部複核與使用者實玩裁決；其後已正式結案。
