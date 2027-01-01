# P5補充｜全遊戲UI／UX操作流程研究

> **現行授權與裁決**：S1＋S2於23:07獲授權施工及定點驗收，提交 `edae325` 外審A−；23:24已授權S3完整整合、必要修正與測試中心發布。P5正式結案尚未授權。能力不足不允許競賽開始且不消耗當日機會；既有海選失敗仍耗機會的提案及待裁決已取消。環景只有WebGL滿版、失敗自動靜態原圖兩層，不做CPU投影、無玩家備援控制，歷史CPU研究僅技術參考。正式規則與兩項最新裁決以[主要設計](../../關卡設計再思考.md#immersive-ui)為準。臨時目的地session-only及單一研習行程已確認。

2027-01-01（臺灣）；前次調查基準 e85f6d7ec7fe6d1e7184c4e34a1582b98c6123ce；本次五批裁決適用性檢查的程式基準 16c6984aeea7fe320b385c2dee35db21f2f62336，公開程式來源 5c6967bc3fcf2e97416beea17fea3df265505197，gh-pages 3edc540437e77c5eeb46748ebcb92470a6ff2c6b。使用者實玩後P5**暫不結案**；[先前驗收與發布](沉浸介面改版前置作業.md#p5-completion)保留。本次五條研究線唯讀公開體驗、現行source、可靠外部案例／實際可見證據，主線只提交文件及原有介面的實測截圖，不改正式程式、美術、數值、存檔、網站。P5為本輪沉浸／操作流程補正，不提前啟動C2/C3/D-03/U/E/F及題庫。一律區分實測、源碼判斷、提案和未裁決；各步數按玩家點擊或選值計，步行、傳送／資源不定等待與實際5秒研習另計，不把程式掛載成功視為品質驗收。

## 0｜使用者裁決與研究邊界

- 正式量產前系統、玩法、美術、操作與作者基底成熟，不拿E線大量故事或預設一兩院試產驗證未成熟基底；前作長期反覆修改已成經驗。E具體方式等前置完成再議。
- 問答工程運作不等於內容成熟：與70挑戰核心／158正式版本／310代表題材、AVG、完整戰鬥引擎相較，試玩題例不能作正式品質標竿。需研究40院知識定位、虛構超自然與真實知識、自足推理、內容深度趣味、題型干擾項、合理時間、圖表圖像、代表精品、知識正確歧義重複分布與驗收。12,000題未開工，是否獨立於U及研究順序／規模待議；不改現行10秒／10題／6正解及失敗免費規則。
- 本次22:45五批裁決及16條通用UX原則已正式確認，唯一當前規格見[主要設計第十三章](../../關卡設計再思考.md#immersive-ui)。此前加入方式、收合、30次限制、推薦權重、研習末位、競賽返回及世界地圖候選均由新裁決取代，下方保留實際舊版操作證據，非新設計。
- U及問答品質研究、E正式內容依既定前置邊界，不開工。不變更原數值/合法守門/美術，不部署。

## A｜場景沉浸呈現

### 目前操作、實測與根因（高優先P5）

A線桌機雲端Chrome 1363×936，公開#exploration 主城→所在地圖→住宅標記（2點擊／1段合法步行，自動入場）；返回1點，選單→世界地圖→01數學→前往（4次選擇）→所在地圖→空王廣場（2點擊／1段步行，自動入場）。兩景外框486.719²，僅18.57%視口；原圖484.719²、左右約438px空白、標題x8/y58、返回右上、原圖／回正中央下方y712、空白狀態文字底部y903。雲端Chrome此處回退原圖，獨立#panorama亦明示WebGL不可用，不能把該設備限制當所有玩家環景故障。獨立工作室實際切換學院120景、住宅41間（晨窗學舍與立繪）、七館（活動總廳），方圖＋控制區（CSS 680px）且部分需捲動。它是研究／美術比較，不等同正式場景，仍可保存原圖對照與回正技術並區隔玩家控制。主線另以實際headless Chromium 151.0.7922.34 WebGL軟體渲染進入兩場景並取得數值和截圖（下方彙整）。

結構根因：`src/exploration/workshop.mjs:40–90 createSceneSurface` 共同服務academy/residence/hall；renderScene 432–451將場景名、圖區、操作拆列；`workshop.css:29–37` stage 1:1 object-fit contain；`src/immersive/frame.css:14–18` 三列grid及width min(100%,52dvh)。索引已確認120院景＋41住宅＋7館=168等距柱狀球面360×180，原方視場院景96～124°、住宅100～128°、七館96～110°，patchApproved全部false，不變更素材、不啟用未核可貼補。畫面被框成中央展品，問題不是逐院圖品質。

### 主線跨視口補充實證

同一公開來源，以實際Chromium 151.0.7922.34、模擬視口，從主城合法走入住宅、返回、跨院至01數學沿地圖入空王廣場、返回及開選單。三視口各兩景，均有可見WebGL Canvas且未出現fallback提示，零JS錯誤；故中央小圖為正常成功投影時就有的布局缺陷，不是雲端無WebGL才發生。原始資料：[scene-geometry.json](P5-supplement-evidence/scene-geometry.json)（包含座標、可視元素、按鈕與實際場景文字，截圖係現況，不是施工原型）。

| 視口 | 住宅及院景stage尺寸 | 占視口 | Canvas占比 | 實景 |
|---|---:|---:|---:|---|
| 1280×900 | 468×468 | 19.01% |18.85% | [院景](P5-supplement-evidence/desktop-academy.webp)／[住宅](P5-supplement-evidence/desktop-residence.webp) |
| 390×844 | 374×374 |42.49% |42.04% | [院景](P5-supplement-evidence/portrait-academy.webp)／[住宅](P5-supplement-evidence/portrait-residence.webp) |
|844×390|202.80×183.38|11.30%|11.06%|[院景](P5-supplement-evidence/landscape-academy.webp)／[住宅](P5-supplement-evidence/landscape-residence.webp)|

橫向可見Canvas已為非正方形200.80×181.38，現方視場投影可能受布局壓縮，入場toast在中央下方覆蓋原圖與回正按鈕，充分說明不只空白且控制與提示互相爭位。原圖／回正仍依使用者正式移除，不需要另外修這兩按鈕。短視窗1024×360、窄320×720未進場實測，本次僅以CSS預估上限約9.5%和40.1%，後續驗收必須真操作；不宣稱實體手機。

## B｜常駐行動追蹤及自動尋路

### 真實現況與原因（高優先P5）
公開P5 #progression全新隔離情境1363×936，天文起點點「追蹤並前往發布人物」1次→合法傳至數學院、步行到巡訪導覽員、NPC開場對話。返回探索（未承接）→點地走遠→點右側「步行前往 巡訪導覽員」→立即再點地，角色確實改走玩家指定位置，原單一追蹤留存。再次點同右側按鈕1次可續行；因此不是每一次都失去追蹤，不誇大使用者問題。主線390×844及844×390也實際點追蹤並在抵達數學後手動點地，保留側欄但沒有明確暫停狀態（圖證見後）。右上桌機約230×200，手機直向231.67×220.14（約15.5%畫面）、橫向231.67×156（約11%），「收合追蹤」占整列、取消追蹤、精確指引、NPC與步行按鈕。若關閉／收合或切換新追蹤，原快捷不易找到，至少任務總覽→目標→追蹤，另需分類或展開。D線實測非追蹤承接只短暫toast，須另追蹤才有常駐入口；研習完全無此入口。真正缺口是長期行動意圖、多項管理、停止可辨與研習共用，而非重造尋路。

源碼e85f6d7：tasks/domain.mjs L98 track單一collections.trackedTask、L102 guidance僅投影該ID、L79完成清該ID、L96 NPC按此排序、L159匯入驗證；已承接tasks獨立。exploration/workshop.mjs L268 trackTask增generation、取消導航、寫單一ID，L270唯一未承接精確NPC自動啟動；L283–311 navigateGuide守門、跨院/進場/合法路徑、地圖就緒與18秒等待上限；L337 onManualNavigate使generation失效清guideWalkKey/guideNotice而不清永久進度；L313–320 guideStudy不連續，多院後要求再點。L137–140功能窗已有preserveIntent；main-city/prototype.mjs L98–99 cancelNavigation/setSuspended、L261畫布pointerdown清舊路。immersive/frame.mjs L21/37有獨立收合trackCollapsed、L36全域HUD；frame.css L33右欄至320px/40dvh、手機95%/30dvh、橫向右側。已有內捲能力但未有多項管理；舊P2測試把收合視為通過條件需後續更新。task-guidance.mjs L29–59合法actions可選，不把取消追蹤當放棄；player-state/model.mjs v2 collections普通物件需領域驗證與遷移。

### MMO外部證據
- 桌機黑色沙漠：[官方客服](https://support.pearlabyss.com/blackdesert_naeu/en-US/Faq/Home/Detail?_faqNo=42)右擊世界地圖或任務目標設定目的地、T自動移動；未知位置不導航。[Steam官方GM說明](https://store.steampowered.com/news/posts/?appids=582660%26enddate%3D1552487641&enddate=1684898547)右側任務widget/O任務窗；實看[原廠導航圖](https://s1.pearlcdn.com/NAEU/Upload/News/46c36bc65d720230303022622889.png)世界地圖紫線與地上藍箭頭，不遮角色。借目標與移動模式分開，不抄右擊＋鍵盤兩步。
- 黑色沙漠MOBILE：[官方季節指南](https://www.world.blackdesertm.com/Ocean/Wiki?wikiNo=550)實看[1000×625官圖#5右上任務捷徑](https://s1.blackdesertm.com/GL/forum/BDM/Upload/WIKI/038b15c309020260713185305069.png)，點任務自動前往。[2021-07-20官方更新](https://www.world.blackdesertm.com/Ocean/News/Detail?boardNo=1245)任務增多且完成項藏下方時改最多顯示3（大沙漠4）、可回報優先及一擊完整清單；借固定小區域與可管理，不照搬數量或自動打怪。
- RO Origin [Beginner’s Guide §1.2、1.12](https://roo-global.gitbook.io/guide/beginners-guide)社群作者指南站；右側清單內滑動、點任務啟動導航、三橫線詳情清單，跨區Kafra傳送。外鏈對應圖未載入，僅文字證據。不抄自動戰鬥。
- 嘗試實播[KIMO BDO指南01:11 widget / 01:30自動導航](https://www.youtube.com/watch?v=E90zNbvTfyM&t=71s)及[BD Mobile Altinova索引](https://www.youtube.com/watch?v=IZQbEmHzGzw)，前者Google unusual traffic／reCAPTCHA阻擋，未解、不聲稱實看影片，章節及索引非實播證據。以實際原廠圖與說明交叉研究，後續有可取得影片再補觀察，不虛報。另實際檢視《Diablo Immortal》[玩家2022-08-29錄影擷取兩幀](https://ecency.com/@afterglow/diablo-immortal-second-impression-or-video-gameplay)（1000×563）：21:18中央NAVIGATING、左側The Risen Dead與腳印；21:19戰鬥中斷，原任務及腳印留存，中央NAVIGATION PAUSED…加圓形方向箭頭續行。原文GIF媒體未成功播放，這是實際錄影兩個時刻的截圖，不是完整影片實播或官方。另[BDO南美官方指南](https://www.sa.playblackdesert.com/pt-br/Wiki?wikiNo=64)實看右側六條與排序設定；不照抄六條上限。

## C｜能力導向研習與自動行程

### 現行操作與權威

C線桌機1363×936公開#study：數學指定20額度、十能力0，選1次→開始→20預扣為19，完整播放後推理3/感知1/時序1。當次倒數正好跨00:01自然恢復20/下一點09:51，非無扣點。完成「返回探索」先回立證萬物館，再「返回原探索位置」回戶外。選單→世界地圖→02天文→前往→選單→前往研習才自動走白環之下；手動點地取消，toast消失無持續行程入口。跨院實際時長不可靠（並行視窗與資源）；不當真機數據。研習本身左景右能力，已封版5秒美術演出不當A線球面改造。

`src/exploration/workshop.mjs:314–320 guideStudy` 主城開世界地圖，跨院requestTravel後return並提示再次研習，同院才goDoor，場景renderScene另開始。immersive-role已有前往研習與能力任務分離，study/workshop下拉1–10，activity-view投影正式state及controller.start/finishLocked。study-authority lockStudyResult驗證專屬scene、1–10、有額度、layout.axes及10%獨立大成功鎖結果；activities beginActivity/finishActivity預扣整批一次結算、回原場景。service單寫入fence、交易receipts，model.schema2十能力/quota/activity。計畫不可避開正式權威。

## D｜全遊戲操作流程橫向檢查

### 跨裝置補充圖證（主線）

另在全新隔離Chrome Headless 151同一公開來源，用觸控模擬390×844／844×390實際點擊追蹤、跨院手動點地、切角色技能及資源、切問答→挑戰、開紀事錄長篇、開專用存檔情境選單，並直接進入研習、競賽、校外指定情境觀察開始/返回位置。每視口12個畫面狀態，零JS錯誤；非全活動結算或真機測試。實際畫面而不是以無溢出斷定良好，頭尾需和D線桌機實際勝負及流程結合。

[完整原始UI及按鈕位置資料](P5-supplement-evidence/mobile-flow.json)；[直向手動打斷](P5-supplement-evidence/portrait-manual-stop.webp)、[橫向手動打斷](P5-supplement-evidence/landscape-manual-stop.webp)、[直向技能](P5-supplement-evidence/portrait-skills.webp)、[橫向資源](P5-supplement-evidence/landscape-resources.webp)、[直向研習](P5-supplement-evidence/portrait-study.webp)、[橫向研習](P5-supplement-evidence/landscape-study.webp)、[直向競賽](P5-supplement-evidence/portrait-contest.webp)、[橫向校外](P5-supplement-evidence/landscape-off-campus.webp)、[直向挑戰](P5-supplement-evidence/portrait-challenge.webp)、[橫向紀事錄](P5-supplement-evidence/landscape-chronicle.webp)、[存檔選單](P5-supplement-evidence/portrait-save-menu.webp)。

具體可見：手機直向任務卡231.67×220.14、橫向231.67×156，現有「收合追蹤」、取消鈕及單一追蹤未承接狀態都可見，沒有暫停/續行明確語意。兩種視口當前研習只有單院1–10下拉、真實十能力、額度及開始，不提供規劃概覽；橫向研習左右分欄保留視聽美術方形，不因A改球面而拉伸。競賽目前下拉13場、一次只看選中四軸條件；校外準備畫面橫向以小段深色內容集中頂部、下半全空，但開始確認仍有真實玩法價值。角色五分類及資源行數仍可選與查看，角色金錢標題與列名重複、主城HUD仍顯「萬道廣場・中央放射」，皆應在整體文案/直接操作清整時處理，不因測試所用「試玩」名稱把所有專用工具刪除。

### D線桌機實際行動與新發現

2027/1/1遠端Chrome 1363×936，普通隔離情境並實際操作目標，和主線手機視口互補。高：一般目的斷裂／反覆操作、重大可見性；中：加重負擔或易誤解；低：文案、測試工具價值較小。以下步數為玩家操作（不計合法步行、網路過場與玩法作答），提案數是預估而非已施工；不同路線上下文不同，不混作同一平均。

| ID／嚴重度 | 實際問題、路徑或正向結果 | 前次修正方向參考（正式執行以下新裁決為準） |
|---|---|---|
| D1 高 | #exploration 直接NPC承接「繼續」後只toast「已承接」，無常駐入口，回任務總覽→找目標→追蹤至少2追加操作（另可能切院） | 已承接自動加入常駐清單，0追加操作；排序照第一批，永久承接不變。 |
| D2 高 | 同NPC合法Q/N兩列皆「步行前往 巡訪導覽員」。選核對數量→等抵達→再選核對數量→開始問答，3操作（不含作答）。劇情亦須再選、開始。劇情完成只返回，要再找後續支點。 | 所選合法actionId保存至抵達，重新驗證後呈現對應活動；2操作（選目標＋必要開始），普通泛用NPC互動仍可列多項；Q/B計時或風險確認保留。N已選合法劇情抵達直接開始。結果同屏下一合法支點＋返回選項，保留並行自主順序。 |
| D3 高 | 角色→資源→「前往校內競賽」從數學只到萬道廣場中央停止，須再選單→競賽館→走到館→「參加校內競賽」才能看賽；共6操作，含三次重複的明確目的動作。 | B同一navigateIntent接跨院合法傳送、步行、入館、呈現選賽，預估從角色3操作；手動停止仍續行，不自動參賽或消耗每日資格。 |
| D4 高 | 實際桌機追蹤板x1123–1355與主城獎盃入口x1119,y367圖示重疊；主線手機追蹤卡也占11～15.5%整視口，HUD另在上下邊。 | A/B共用安全區、可視區與hit testing；必要內捲及完整展開、全HUD隱藏照舊，不獨立收合；操作不可透傳遮蔽，驗證主要動線。 |
| D5 高 | 競賽館fallback約487×487（18.6%），四緣分散名稱／說明／返回／主要活動；Q/N/B/校外/競賽預備常是深色空殼內容約645×270（14%），主線校外橫向圖證。實際AVG原圖左、對話右大片，雲端WebGL不可用不是所有真機問題。 | A主景及局部覆蓋；活動準備可在原場景疊最少內容，保留合法開始、失敗和返回，非所有中間頁都省。完整AVG敘事演出、美工及任務戰鬥子空間留U，不提前實作。 |
| D6 高 | #task-battle 聚證圓規I追蹤、NPC承接、走到單一動作NPC直接進準備（好設計），開始後2.5秒砂耳咕嚕1/1、HP1150、故事100→99；結果已顯示「已取得能力：聚證圓規 I碎片」，返回又跳相同「取得能力」模態，需再繼續探索（2次離場）。下一階顯「已開放」，回總覽II卻「條件已達成，任務尚未推出」，無可承接鈕。 | 只呈現一次結果＋獎勵含選擇續行/返回（1次離場），維持權威交易receipt，不二次發獎；分「數值條件達成」與「正式內容可承接」，碎片未滿四不稱道具啟用。此案例不同於原P5手動回報後獎勵。 |
| D7 中 | 角色技能卡「查看此院任務」只跳同院總覽，需再找到特定技能/另一條路線；細節欠缺哪能力差多少。 | 保留skillId/targetId深連結、聚焦合法下一階，顯真缺口及C規劃入口，不自動排程；看技能→看門檻→研習規劃由多面板跳轉縮為詳情＋直接目的（約2動作）。資源真實產率保留；C2/C3交易未施工不是P5故障。 |
| D8 中 | 校內競賽13項下拉逐項才能比較四能力及門檻。學術辯論推理/感知/精神/協調40、門檻24；料理感知/轉化/生命/時序40/24。比較全部需13次選擇。 | 同屏逐項可捲資格/今日已參/可參/差軸及單場開始；從全列表點1場即以此賽確認，毋須逐一開組合；不一鍵全賽、不改Q及13項同日契約。欠缺能力詳細資訊顯規劃研習捷徑、帶方案；競賽資格為正式推薦類別。 |
| D9 中 | 真實問答第1題正解19／每次+4，解析後下一題；10作答、9下一題、1查看結果為規則內，不能當20次浪費。中止免費、回探索且已追蹤支點仍在；重挑需原路徑。 | 問答失敗成果直接再次挑戰/返回、保留已選支點；重抽及中止作廢正確保留。解析有知識價值；題庫、10秒、自動下一題等屬問答深入研究，不在P5裁決。 |
| D10 低（測試工具） | #interaction挑戰型首屏70玩法列表、版本題材、七巧板僅上緣。搜尋燈陣→點C14兩操作、再捲至完整4×4及重試；按第一格操作0→1、5/16→8/16；回玩法選擇保留盤面（正向）。 | 測試工具選擇/遊玩分區或聚焦供實玩，不將70選單當正式支點本身缺陷；真任務C只呈現當前盤面，保留核心、難度與盤面，勿重驗158。 |
| D11 低／正向 | 紀事錄選長篇、點下一頁，實際長篇1–2/13，轉場控制暫disabled合理，書本/目錄首屏。 | 保留封版紙張翻頁、小字/標準，不因P5另做美工。正式收錄未施工。 |
| D12 中 | 世界地圖選單→世界地圖→下拉40院→前往4次；主城原8圖示初見不夠清楚、需所在地圖查館名。 | 跨院傳送改固定順序40院名稱文字網格，點即前往，不另搜尋或確認；若目的已明確直接導航，不重進選圖。不能新增任意院內瞬傳或強制快捷。 |
| D13 低／中 | 實際手機角色資源金錢分組/列名重複，HUD主城「萬道廣場・中央放射」開發字樣。 | 共用角色投影/自然名稱與介面文字一次核對；不刪額度、產率、真實門檻與必要風險警告。 |
| D14 保留 | 專用存檔選單有共用入口、重置和匯入風險須明確。普通試玩不同情境及重整仍隔離；主線手機實開存檔選單，既有P5持久化和故障證據不重跑。 | 不將所有確認視為冗餘。保留不可逆重開/匯入確認、正式與試玩隔離、音量偏好與活動強制恢復。新行動意圖若持久化須依原權威遷移驗收，不能先宣布通過。 |

D線代碼索引：`exploration/workshop.mjs` trackTask/navigateGuide/guideStudy/guideCompetition、NPC選擇及出場，L494 reward下一階投影；`activity-view.mjs` L92–104結果與重複取得提示、競賽/校外準備、AVG及結束；`progression/immersive-role.mjs` L28/31/39–41角色入口及材料；`immersive/frame.mjs/css`導覽及HUD事件；`tasks/domain.mjs`實際合法內容／門檻投影；`main-city/prototype.mjs`地圖引導，maps.mjs主城label；web/development-center/interaction-workshop.mjs之選擇/玩法屬測試呈現，不改核心。桌機D實際取得碎片/競賽/問答/紀事錄/挑戰操作結果為研究觀察，不冒充已修正或重跑全量。室內、住宅、館舍另外A實證；正式入口未發布，既有P5正式保存的隔離實測證據保留，沒有操作使用者正式存檔。

## E 線｜外部實證與設計支援

研究時間：2027-01-01（臺灣）。本線提供設計依據，不代替 A～D 對本作公開版的實際操作數據；未安裝或實際登入外部遊戲，不聲稱已遊玩外部案例或看完未取得的影片。外部圖像僅供研究辨識，不納入遊戲資產，原始鏈結讓外部複核可以回看。

### E1｜既有知識及 Taste Skill 原始碼回讀

直接回讀 [game-dev-knowledge](https://github.com/franksky1207/game-dev-knowledge) main 的 [UI與UX](https://github.com/franksky1207/game-dev-knowledge/blob/main/UI%E8%88%87UX.md)、AI開發工程、渲染與特效、效能與資源、遊戲系統五分類。前四項有正式研究；遊戲系統仍未有正式研修成果，不冒稱已有推薦演算法。本輪另讀 [Taste Skill 2.6.0 固定 SHA 033b4aa](https://github.com/Leonxlnx/taste-skill/tree/033b4aa63209158a6a8dd90c8a20bc2e782efbca/skills/taste-skill) 之 SKILL.md、references/system.md、interactions.md、compose.md、perf.md、scripts/lib/look-task.mjs。僅原始碼檢視，不執行自帶 Stop hook、gate、外部依賴或安裝腳本。

| 所讀實證 | 轉換成 P5 補充要求 | 不可直接套用 |
|---|---|---|
| SKILL.md Interaction：控制靠近結果、回復選擇與焦點、實際檢查中途及反向 | 不讓玩家失去已選目標及返回位置；任務、研習都以玩家原意完成而非面板元件是否存在 | 網站 hero 構圖、行銷文案、八區塊、配色禁令 |
| references/interactions.md 控制只做它真正能做的事情、單一主流程應有初態→操作→結果 | 將「下一步」動作與其門檻放同區，按鍵語意指向目標；已成功結算才顯示成功，未滿足門檻說明缺多少 | 自動循環的展示動畫不等於真實可玩流程；不能以動態卡片掩蓋重複點選 |
| scripts/lib/look-task.mjs 實際限制步驟、tap/drag/key/scroll/see 檢查、最後必有可見結果、拒絕外部操作 | 本作既有合法隔離瀏覽器腳本加「看得見、做得完、能續行、能反悔」檢查點，按一次使用者意圖一次，不以測試快捷鍵偽造 | 外部工具僅設計可信本機HTML，非通用遊戲測試器；不用24步上限衡量遊戲 |
| references/perf.md 三次載入中位數、主機過忙降級、WebGL off只是代理、位元組與個數可查實 | 全視口、同場景雙版依同一輸入事件比較；拉大場景需重測繪製解析度、峰值context/decoder/快取；最終以視覺與真操作驗收 | 不直接使用網站LCP/CSS等預算替代遊戲的流暢度或畫面品質 |

### E2｜成熟遊戲及技術案例：觀察和可借鏡處

**實際觀看官方畫面（非本代理實際遊玩）**
- **FFXIV**：[官方 HUD guide](https://na.finalfantasyxiv.com/uiguide/know/know-hud/hud-name.html)，[實際查看的官方圖 1856×1040](https://lds-img.finalfantasyxiv.com/uiguide/na/69/7088c385050c47fac66f5502b53992e824e930.jpg) 是非戰鬥第三人稱遊戲畫面：人物在中央，右側小地圖下有常駐 Duty List，清楚分三項任務並有子目標、勾選與箭號。官方操作說明分開任務名稱（開日誌）和目標（開地圖定位），不是本作所需自動走路的證據。借鏡 B/D 是「追蹤項目和當前目標一直可達、詳情與直接行動有不同按區」；不要搬整套 MMO 的巨大隊伍、快捷技能列。選項充足時把進度、目前目的地、可行動狀態放同列，而非所有接受任務一律佔滿HUD。
- **Myst（Cyan 開發者 Steam 官方商店圖）**：[商店頁](https://store.steampowered.com/app/1255560/myst/)、[畫面1](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1255560/ss_5d8c01be7f86daeff25aada94b6f2defec2e487e.600x338.jpg)、[畫面2](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1255560/ss_254d4b2d3432e24df05a737fb64cc41ff1692f64.600x338.jpg)、[畫面3](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1255560/ss_749f09c0da139a3dcd0085ff6e08e6c645ef5515.600x338.jpg)、[畫面4](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1255560/ss_73211ba42e9e2c13ea81d8a410c3dc46093ba4fb.600x338.jpg)。已下載四個600×338的官方展示圖並實際辨識：建築步道、夕陽港口、岸邊樓台、霧中樹林，畫面由場景占滿，主要可探索區／空間關係在中央，沒有展示相片用的外框。這些是商店靜態畫面，並不能證明所有實際控制的位置，也不能證明相同投影方法。A線借鏡「場景本身是遊戲」，不需要照抄實時3D或純去HUD，更不可依圖裁重要內容。
- **Another Code: Recollection**：[Nintendo 官方介紹](https://www.nintendo.com/us/store/products/another-code-recollection-switch/) 明示具有可選提示和導航、觀察場景、對話與調查；本輪取得[官方人物宣傳圖](https://assets.nintendo.com/image/upload/f_auto/q_auto/dpr_2.0/Microsites/another-code-recollection/TwoMemories-Screenshot-WithFrame)，確認是帶宣傳框的人物場景，不是真正的遊戲HUD或導航證據，因此不能用它推論操作位置。設計借鏡是 D：在玩家確實卡住時提供上下文提示，不能不問就揭露刻意隱藏的目標或代解挑戰。

- **Genshin Impact 的研修導引官方動圖（開發中畫面）**：[官方4.5座談會](https://www.hoyolab.com/article/25548707)內的[原始動圖](https://upload-os-bbs.hoyolab.com/upload/2024/02/27/8fd46ee1a098f9e86b34ef59b7be1018_8255022258213541059.gif) 已取得600×1080、290影格。實際逐格觀看第0、72、130、217格：開頭角色Barbara旁列「Character Level / Weapon / Artifacts / Character Talents」分類；才藝列旁直接顯示升級建議、缺材料來源、右側快捷操作。72格進角色才藝頁；217格跳至冒險手冊敵人項目並可按 Navigate。動圖本身有開發中畫面字樣，這只能證明當時官方展示的流程，不能假設現行實測畫面或一鍵自動導航。C/D 借鏡「以養成缺口起始 → 同一列立即接可做的行動」，本作則可再將多院天數排到同一行程，無須逐一要求玩家中途操作。另三張官方文章圖直接URL回403，未觀察那些圖。

**官方文字／可查閱的功能機制（不冒稱實際畫面／遊玩）**
- **Genshin Impact** [官方4.5研修討論](https://www.hoyolab.com/article/25548707)，[官方5.6更新 Training Guide / Level-Up Plan](https://genshin.hoyoverse.com/en/news/detail/155739)：已有養成目標的規劃概念；5.6針對材料不足與需求已滿明示進度、差額及可製作的提示。C線應在十能力目前值附近顯示預計值、剩餘差額、可能解鎖的目標，而非逼玩家到80技能/40道具逐項抄門檻。其資料及玩法與本作不同，不照抄基於玩家流行配裝的推薦、不把推薦方案自動提交。雙軸門檻需算共同進度，不能只挑高主能力。官方4.5的一份動圖已實際逐格辨識（見上），其餘三張文章圖無法取得。
- **World of Warcraft** [官方6.2開發預覽 Adventure Guide](https://worldofwarcraft.blizzard.com/en-us/news/18539917/62-ptr-patch-notes-june-2) 以角色等級、裝備、任務進度等條件建議適合內容並提供行動入口；是歷史版本的功能說明，不假設現行畫面一樣。 [官方Shadowlands更新說明](https://worldofwarcraft.blizzard.com/en-us/news/23529209) 說明在畫面內提示任務方向以減少反覆開啟地圖。C/D借鏡「推薦有上下文且接執行」，B借鏡「畫面內恢復意圖」，但此案未證明自動移動、跨院或本作接受契約。
- **Guild Wars 2** [2013遊戲Wiki所保存的更新紀錄（社群維護，官方網域）](https://wiki.guildwars2.com/wiki/Game_updates/July_2013) 說明當時 watch list 上限20、最前6個顯示於HUD。這是歷史數量不是本作應採的配額；B線借鏡「視窗可見容量≠全部追蹤的容量」。依本次使用者裁決以常駐可捲動＋完整展開查看與直接執行，**不設獨立收合、第三模式或強制6/20數量**。
- **ESO** [官方支援 active quest](https://help.elderscrollsonline.com/app/answers/detail/a_id/2620/~/how-can-i-check-what-my-active-quest-is%3F) 有任務焦點切換、地圖pin和遊戲中按鍵操作。B線應將「焦點切換」和「任務承接/放棄」分開，任何停止移動和切換都不應重置永久任務進度。不同於 ESO，可依本作合法條件提供「繼續前往」按鈕。

**投影及輸入的技術依據**
- [Pannellum 部分環景說明](https://pannellum.org/documentation/examples/partial-panorama/) 以角度覆蓋和垂直偏移描述不足360度的環景；[reference](https://pannellum.org/documentation/reference/) 文件有 yaw/pitch/FOV 範圍與避免超出圖像區域的條件；[Marzipano RectilinearView](https://www.marzipano.net/reference/RectilinearView.html) 有 viewport 尺寸與視角限制，[Hotspots](https://www.marzipano.net/docs.html) 可讓內容隨視角投影。兩案只提供幾何設計依據，並非採用新函式庫提案。A線應沿既有投影、依真實 viewport 更新，區分固定畫面HUD與世界錨點（不可用CSS把靜態 hotspot 當投影）。設計 FOV 候選時令 aspect=a=width/height、hFOV=2atan(a·tan(vFOV/2))，按比例重算而非硬把同影像拉成直向；每案中心、角落均須符合實際素材覆蓋，若極端比例無法同時保留角度與主體，優先合法縮放／平移重構，必要受控背景延伸或 fallback 待 A 線實測，不可直接定案。
- [Xbox Game Accessibility Guideline 112](https://docs.xbox.com/build/game-principles/accessibility/xag-deep-dives/xag-112-ui-navigation) 要求一致的導航順序、返回入口、重排焦點與複雜集合的多種查找方式。借鏡 D：學院、能力、技能、任務、活動面板應維持返回和選擇焦點；如果上下文已表達目的，從當前卡片直接到目標而非又進一層資料庫。此不是全面無障礙合規聲明。
- [WCAG 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum) 最小互動目標24CSS px／相鄰間距例外，44px可作主要手機操作的候選人體工學基準；[2.5.2](https://www.w3.org/WAI/WCAG22/Understanding/pointer-cancellation.html) 以放開時觸發、可取消、避免下壓立即執行不可逆操作。B/C可利用 list pointer/scroll 與 map pointer 事件分離、scroll 不停止路線；手指滑出目標不執行。不要將資訊列、滾動、拖曳誤算地圖點選；不可因無障礙建議去改正式戰鬥時序或手動移動必要快速輸入。

### E3｜研究轉化
以上官方圖片、可取得的實際畫面／GIF、官方文件及Taste Skill原則作為適用性與驗收依據；不照抄外部遊戲功能、配額、HUD或資料權威。五批最新正式規格優先，修正方向及可執行工程契約見後。原研究完整歷史可由16c6984的Git版本查閱。外部完整MMORPG影片播放因驗證或403未取得，不虛報觀看；真機Safari未驗，本次不執行正式程式施工或部署。


## F｜五批正式裁決適用性、工程設計與驗收（本次研究）

判定「符合」為舊實作已具備相應條件，「部分」為可重用但不完整，「未實作」為缺口，「衝突」為和新裁決明確不符。基準16c6984源碼及公開操作證據，未修改正式程式，未驗新方案。正式唯一規範在[主要設計第十三章](../../關卡設計再思考.md#immersive-ui)，不在報告自行改裁決。

### F-A 第一批｜多行動與單一導航

| 裁決 | 適用性與實際位置 | 工程、守門及驗收 |
|---|---|---|
| 已承接全部自動加入、未承接僅主動前往、確認研習自動加入 | 未實作／部分：tasks/domain.mjs accept只建tasks，track覆寫單一collections.trackedTask；workshop.openTaskOpening只有toast、task-guidance追蹤前往；guideStudy無行程 | accept／合法主動前往／確認plan同一權威交易入列；路過、看總覽不入列；未達門檻/無內容不得加；普通NPC承接也有列，不自動走下一步 |
| 任務整項完成／研習完成或取消剩餘自動移除 | 部分：finishTargets只清單一trackedTask；plan缺 | 原子完成同交易清所有受影響行動（同步擊殺可多任務）；不清單一支點未完成任務。取消全部剩餘與清列，鎖定批次先依原規則完成。 |
| 不手動移出、取消追蹤、管理、數量上限，常駐內捲／完整展開、無收合、全域HUD隱藏 | 衝突／部分：frame.mjs trackCollapsed、task-guidance取消追蹤；frame.css 40/30dvh有單列捲動且遮圖；舊p2.browser.cjs:38收合是通過條件 | 刪取消追蹤/收合控制與測試舊預期；完整展開沿registerPanel僅名稱、目標、進度、直接行動，不是任務詳細重複或管理。有限viewport不限制項數；隱藏/回復全HUD、場景隱HUD，內捲不透傳地圖。 |
| 執行→可回報→加入序；切換停止但保留進度；多合法節點展開 | 未實作／部分：domain.actions單一ID優先，標記排序非列順序；trackTask提升generation並取消原路，覆寫舊ID；guidance有陣列卻缺穩定pointId/objectId，同NPC走路鍵可重複 | ordered保存加入序，真正active優先、合法report其次，暫停不冒稱執行，排序穩定；選定合法節點用不可混淆key，選後不再選，切行動停止舊path但不刪進度。 |
| 中間節點成果直接給後續及返回、不自動串接；重入保留意圖待主動 | 部分：activity-view有結果、refreshHeader重新計合法actions但須回找；單一trackedTask保存，世代/path為暫態；boot recovery原有 | 成果讀同一正式最新合法投影，點後續才執行，無可選時返回；選定key持久化、重載runtime暫停，已鎖批先原契約恢復後續等待。 |
| 臨時小窗只非任務非研習單目的；有才顯名稱狀態、手動點地停止保留、點窗續 | 未實作：map click/door/NPC及goDoor僅路徑＋toast；prototype pointerdown cancelNavigation，workshop.onManualNavigate清世代無原temp | 相同runner temp種類及獨立小窗，點窗續、×獨立event；直接指定合法目的地才建立，移動打斷不把舊temp當不存在。推薦普通無名地面click僅手動控制，非另立命名臨時目的；見邊界說明。 |
| ×／抵達／切正式行動消失，新temp取代，無另停／續鈕或清單 | 未實作：抵達movement callback無temp生命周期 | 單一runtime temp、原子換目的，真正合法抵達（跨院競賽須入館選賽可用，不能到主城就清）/×/正式切換清temp，不另管理；臨時目的建議session-only，正式action/plan才持久。 |

**新發現高優先：** guidance(s)缺不含位置的穩定pointId/objectId，navigateGuide比對JSON且walkKey多為目的NPC/point/door，同NPC不同節點可能誤合併。requestNpc/requestDoor/requestWorldPoint抵達回呼未攜帶世代，跨院或切換快速回呼可污染新行動。requestTravel用Boolean(run回傳snapshot)可能將blocked-by-sleep誤當成功（源碼風險，未聲稱已實際重現）。prototype.visibility取消path卻未通報上層暫停，面板preserveIntent可能舊路喚回。guideCompetition僅到主城就return（已實證）。

**推薦資料／介面契約**（工程候選命名，非新規則）：collections.actions:{version,ordered:[{kind:task,id},{kind:study,planId}],selected:{kind,id,actionKey?}|null}，任務權威tasks獨立、plan由F-B定義，清單只引用及順序；可合法操作目標與進度由domain純投影guidanceFor(taskId,s)，不為每列改trackedTask或寫存檔。actionKey包括taskId＋pointId/objectId＋pickup/deliver/report/accept，需opaque不曝露隱藏NPC或位置，range/clue仍不攜露座標；同一ID不重複開始。只目前執行focus作追蹤標記，非所有已入列標為追蹤。合法錯誤/內容失效的未承接臨時意圖由權威驗證後停止，不誤刪已接受永久任務、不能卡死；此非玩家手動取消追蹤。完成移除按權威原子交易。建議一份已確認未完成研習行程（重新規劃不得暗改，欲新行程先合法取消剩餘或完成），不加多份行程管理。

單runner runtime {generation,phase,expectedMap/scene,target,activeIntent,temp}；每次await前後、抵達callback都核對世代、selected key、writer fence、合法位置和activity狀態。world.createWorldNavigation.travel/enterScene/interactNpc已有固定入口／42px與near、ensureFree守門，main-city/prototype已有goNpc/goDoor/goWorldPoint及合法移動，重用、不重造。已成功送出原子交易不可回滾，按新權威位置續行；blocked-by-sleep明確處理非truthy。手動停、面板查看（preserveIntent）、新行動（resume:false）、切背景、pagehide/reset/import/takeover/dispose撤舊世代；同點重點去重。投影與ID不另造任務／能力／消耗權威，合法活動鎖定時不得以切換/×逃避。場景第三批隱藏所有戶外HUD，離開恢復。未選節點普通NPC多選、已選精確合法節點抵達再核對ID，Q/C/B進準備，N直接開始；不得因回呼直接完成或自動領獎。

**持久化方案與遷移**：v2 model top-level exact keys但collections是plain，validateDState目前只校舊trackedTask。A/B共用一次schema3或同一嵌套版本，推薦schema3防舊客戶端忽略資料（實際實作驗證後決定）；migrateState加v2分支，v2材料已quarter不可再換算，v0/1舊精度保留；repository.parseExport現僅0/1/2及migration [0,1]需更新，checksum、備份scope、initial import與receipts/fence保留。v2 trackedTask兼容轉單列，補全部合法已承接未完成（無歷史跨來源時間，穩定原task列順序，再合法legacy未承接；不虛構時戳）。去重、validateDState及plan語義、完成/終止清selected同交易，匯入/接管/普通測試重置不復活舊callback。不可在UI監看後另寫存檔；正式、測試scope同一服務但隔離。

**點擊和驗收**：前次已實測手動停止仍單列可一擊，切換會覆寫快捷（重找至少2–4擊）；新方案原列一擊且可辨狀態，有多合法節點才展開選；一般自由目的小窗一擊續，×不需更多確認。六視口真實直接NPC承接、主動未承接、2任務+plan、可回報與長列排序、完整展開/關閉無第三模式、臨時替換/×/自然抵達/切正式消失、手動移動與內捲／HUD不誤觸、同NPC不同支點、跨院最慢舊await時切換、場景無戶外HUD、重新載入/失去writer/72h/鎖定回放與合法額度、無錯路/重扣/重發。前置資料+共用runner與C入場API、再各域捷徑；定點更新tests/immersive/p2.browser.cjs:32–38、p2.test.mjs標記/hiddenMark、p234-integration.browser.cjs、p1.browser.cjs位置/資源，以及tests/exploration/world、activities、tasks/domain、player-state/kernel。只重跑受影響；既有40圖、158版、美術、200關不重跑。臨時普通無名地點與跨重載暫存、多行程不新增功能；若明確要臨時跨重載或並行多份plan才需新裁決。


## F-B｜研習規劃、精確推薦及自動行程工程研究（第二批＋第四批跨系統）

基準 main `16c6984aeea7fe320b385c2dee35db21f2f62336`；沿用已封版的正式研習演出與每次5秒、3／1／1、獨立10%大成功；本次只研究、無正式程式異動。前次P5使用者裁決前的30次上限及取消後可個別改序、提早達標停止等候選均退役，下列為新裁決落地方案。

### B1 逐裁決適用性（以實際原始碼核對）

| 裁決項目 | 現況與差距 | 建議直接接入 |
|---|---|---|
| 任何正常探索處開啟規劃／真實十能力 | 部分。src/exploration/workshop.mjs guideStudy:313–320 在主城先開世界地圖、跨院只傳送再要求前往研習；immersive-role.mjs:28能力／研習入口；src/study/workshop.mjs:58有真值但只單院活動視圖。前次公開1363×936實研20→19扣、普通增量推理3／感知1／時序1，跨院須重點，證明既有問題。 | 現有P1互斥主要面板新增研習規劃（入口替代guideStudy，不另疊窗）。自由探索、無睡眠/鎖活動才啟動；從可用角色詳情帶目標。 |
| 推薦／依能力兩種；無全部學院分類；主軸院所＋兩附帶成長 | 未實作。layouts.mjs共40真實院，axes順序唯一來源；model.AXES有真十軸，study-authority按同資料認證。 | 依能力只列layout.axes[0]等於所選軸之院，呈現副軸；兩模式共用行程表；不另全部院選擇。 |
| 多院、次數與順序；目前額度限制，不另30上限／自動分批 | 尚未。study-authority.mjs lockStudyResult及activities.beginActivity硬驗單批1–10；model.mjs QUOTA_MAX=100。 | 規劃接受合法總額0<total<=當時quota；順序可在確認前調整，確認後只續或全取消；單院長段由系統切10+...餘數，維持既有批上限和5秒/次。 |
| 推薦技能、競賽資格分兩區，各自最少次數排序 | 尚未。acquisition.mjs ACQUISITION_TARGETS/readAcquisitionStatus具80技能×4與碎片、真40/120/360/1080一或雙軸、前階；contest/live-authority.mjs contestEligibility讀四軸及現行s.contest.q/used，不可取legacy authority PARAMS.q0=12。 | B2精確覆蓋求解器，不改資料契約；技能只列下一合法階且僅能力不足，競賽使用目前四軸及live Q，清楚區分資格與參賽/冠軍；無內容的技能顯「數值門檻」非正式可承接。 |
| 完整多院見證一次加入、已排保證值即時納入兩類、不重複推薦、不把大成功算保證、不加權 | 尚未。現有能力投影只是當下值，無計畫。 | 同一草稿內以所有已排院數×3/1/1計保證值；加入見證按缺口重算，已保證達標從推薦列移除；排序以最少額度逐區，平手以穩定正式ID排序；不以戰鬥／生產主觀加權。 |
| 確認後傳送→合法尋路→專景→研習→下一院，無逐院確認；確認時核額、批開始時才扣 | 衝突：workshop guideStudy跨院return、renderScene:443才給開始鈕，activity-view:45–48、study/workshop仍手選1–10及開始。權威已合。 | 重用A共用單一路徑、場景入場。新增共用plan協調，不假按鈕，不遠端授權，controller.start/finishLocked直接受合法場景、batch最大10與現有時間守門驗證。 |
| 大成功提前達標仍完整走原行程 | 既有單批完整播符合；多段未實作。 | 只投影重算當前門檻與成果，不改已確認次數/院序。 |
| 手動中止移動保留，常駐續行；重進先完成鎖批、其餘待玩家；剩餘只續/全部取消 | 部分。workshop既有generation/導航取消，沒有行程ID；activities interruptActivity/recoverAfterReload 對study recover-locked；study/workshop recovery modal強制完成原批。 | 以A同一active action保存plan引用，世代令牌禁止舊回呼；重進普通未鎖計畫標暫停，鎖批續原結果且後續保持暫停，不自動跳轉；取消僅未開始後段，若已有鎖批可標記結束本批後停止，不撤銷也不改成果。 |
| 完成停在最後一院研習場景；十能力實增量、大成功次數、新達成門檻一次成果 | 部分。activities.finishActivity:54–60 累加鎖定結果、location=returnPoint；研習workshop單批結果，需再返回院景；無整行程總結。 | 每批同一交易更新plan游標、實增量及大成功累計，最後以原returnPoint保留專景；合法完成後移除行動清單並同屏顯合計，不重覆產生成果通知。 |
| 能力不足項目詳細資訊才顯「規劃研習」，帶入已算方案同一panel，不加清單快捷、不讓已達標顯示 | 未實作。immersive-role.mjs技能卡詳情目前「查看此院任務」，競賽畫面一次一項資格。 | D技能deep link與競賽詳情均呼叫同一個開啟規劃函式（傳goalRef與權威revision）；已有草稿合併合法見證，不能疊第二窗；從最新快照再計算，必要時顯方案已更新。進入不自動確認、不預扣。 |

### B2 精確最少次數：有上限整數覆蓋，不使用估算冒充

正式資料共同來源：`src/study/layouts.mjs` （40院主軸3、副軸1與1）；`src/player-state/model.mjs` （10軸全部非負整數、QUOTA_MAX=100）；`src/progression/acquisition.mjs` （下一階實際要求與前階、80技能單雙軸需求32種不同組合）；`src/contest/authority.mjs`（13個實際競賽四軸名冊）＋`live-authority.mjs contestEligibility`（state.contest.q的當期實際值，可小數）。所有院向量必從layouts衍生而非重抄名冊。

令玩家當前已結算的十軸能力為 x、草稿未執行院次數為 p_j；保證增量 g=Σp_j v_j，其中 v_j固定3/1/1。對某合法候選的 k=1、2、4 項門檻 t_i，缺口 r_i=max(0,ceil(t_i)−x_i−g_i)。能力為整數、Q可小數，ceil(t_i)不能捨入。剩額 B=quota−Σp_j（B≤100，非30）。目前額度內可加入的整數問題（全門檻不受額度限制的精確排序見B5；共用同一求解權威）：

```
min    Σ n_j
s.t.   Σ v_ji n_j >= r_i  (i=1…k)
       n_j 非負整數， Σ n_j <= B
```

如果所有r_i=0，已達／計畫已保證達，從推薦移除；未達前階/所需前置非研習可解者不作假推薦；碎片不是技能研習門檻。只提供當前可合法加入草稿的完整見證，不把未來額度、隨機大成功或未實現的技能解鎖充作保證；如超過當時剩額，明示不可加入／不足，不以B+1冒充真最少數。技能/競賽各自依真正精確最少次數、同分以ID排序；額度不足的項目明示不足，不可一次加入。最小值的高門檻精確驗證見本段後方補強；本輪不新增長期跨日養成排程。Q資格預估使用當下live Q—not tomorrow—05:00後權威+5，重新計算；今日已參列於已參區，沒有當日合法參賽捷徑（若設計要求準備明日，須用未來Q規則明示不確定，不冒稱當日資格）。研習值≥1080仍可用依能力模式，不加主觀權重。

**推薦精確搜尋方案（獨立Node實測；不引入外部solver依賴）。**
1. 每候選把40院向量投影到該k項。相同向量去重保留一個真實academyId及可替代同等院ID，若 v 支配 w（每維≥且至少一維>），任何使用w的方案可換v不增加次數，故可刪w而不影響最少數見證。只對該缺口的求解做此刪除；依能力研習畫面仍展示所有符合同主軸的院。13競賽中真正未受支配投影僅5～9種；單軸最低直接ceil(缺口/3)。
2. 使用固定向量順序枚舉每種院數，不枚舉所有排列。對剩下可用向量的每個suffix預先算非負權重 w，使所有suffix院 w·v_j≤1；對正缺口但suffix無對應增量直接不可行。任意方案需要 n≥ceil(w·r)。用整數矩陣Cramer決定正規化有理數 w=num/den，所有權重逐一驗非負及 num·v≤den，故下界不會因浮點誤剪最佳方案。可選全部雙線性LP對偶頂點（方程 k≤4），約束向量與非負性；勿使用LP ceil當整數答案。
3. 從最大合法下界L至B逐一嘗試固定額度n。DFS枚舉院種i的數量 c=0…min(n,max_{v_i[k]>0}ceil(r_k/v_i[k]))；因這個上界後該院所有可貢獻的缺口都已歸零，再加此院不可能改善存在≤n可行解，可安全刪。殘缺口 r'=max(0,r−c v_i)，餘額n−c。如下一suffix下界>L餘額即剪；若同suffix同殘缺口已在不少於剩餘額度的搜尋證實失敗，也可記憶剪枝。以c+剩餘下界遞增及穩定tie次序嘗試，僅影響找見證速度，非UI權重。
4. 預先覆蓋每個有可能的院組合，搜尋樹按院次數唯一分支；剪枝各有上述可行性證明。因此第一個成功 n 的所有更小值都已不可能，真數學最少；見證用實際layouts及實際門檻驗算。若窮盡至B仍無解，僅能證明目前額度不足，不造一個虛假數值。等額多見證選一穩定解（實際院ID可供玩家在草稿調整），不再加主觀權重；同院批次排序屬展現／導航，不改最少額度。

**迴歸/效能原始資料**：Node獨立研究檔 `p5r-B-benchmark.mjs`、原測輸出 `p5r-B-benchmark.log`。執行 `node p5r-B-benchmark.mjs /path/to/wandao-stories`；固定xorshift seed 77191907。正式source沒有修改。本機V8結果不是手機Safari效能承諾。
- 32種實際技能需求＋13競賽，對小缺口與3–7額度用獨立完整投影40院 BFS（不做支配刪除）交叉驗540/540一致。
- 13競賽各100個以100次真向量混合後隨機額外0/1/2/5一軸，合計1300個近額度極限案例：保存執行合計856.75ms、單例max6.88ms、最深搜尋實際節點數最大168，另一次同碼量測1.668s/max36.20ms；不同共機負載、不宣稱固定性能。67個可行方案最少次數高於LP下界；3例窮盡100無解（下界恰100），例機械發明推理141／操控103／構造68／策略160，DFS3個搜尋節點、272剪枝，證100不可行。不能將LP ceil當精確。
- 全新0能力、Q=24、100額度，全80個技能下一階+13競賽計93項，7.48ms；單軸需14例如01A，雙軸最多27。各競賽最少（按實際id）：2/4/8/9=21、1/3/10/11/12=22、0/5/6=24、7=25。不是同時能加入所有方案，加入任何方案即重算剩額與增量。
- 01數學10+29語言10草稿計20點，推理40、時序40、感知10、轉化10；剩80。已保證達標7技能移除，剩73可加，競賽順位重算5.21ms；01A零值單推理40需14，01B雙軸各40需20；二軸總單次最多4證20下界。
- 50組不同現值、真Q含小數、當前額度0–100的全推薦投影共約80ms，單組max4.58ms（包含所有選入可行者/排除者）；手持版實驗尚未執行。學術辯論Q24.2、推理23其餘0，缺=2/25/25/25，LP下界20但實際21；回到現有liveAuthority比較必須≥24.2。01A已習I且推理40時，只推薦下一階至120需要27，不推薦已學I或跨過II的III。
- 先前嘗試用「選一仍缺的軸→每次選一院」逐步DFS，雖正確但大缺口探索慢而停止，不採該繁重排列方案。最終按院種類計數＋suffix精確下界大幅減枝，保留證明與最終可重現測量，不將逾時當不可達。理論最壞組合仍大，保留Web Worker候選、快照revision + debounce非每秒重算；現行Node表明無須先導入複雜外部ILP庫。若真正裝置最壞超予算，可工作者異步、取消過期任務、分批回填「正在計算」；絕不以逾時或尚未完成標「不足」及排序；100額度邊界維持精確。

### B3 研習規劃UX、時鐘與共用交易方案

同一個主要面板：頂十能力實值＋按需顯保證預計（不把期望1.1當保證）、獨立研習額度/倒數。兩選擇模式固定「推薦研習｜依能力研習」。推薦內部兩區「技能解鎖」「競賽資格」各自按最少額度；卡片只顯目標名及最少次數、展開或詳細資訊顯缺軸與完整見證，一次加入全部院段（已確認方案不改順序）。依能力按十軸點主軸院所，列附加兩軸；加減數量、確認前調整順序、刪除草稿，行程摘要與一次確認。手機上下兩區同一可捲面板/固定底確認不遮住列表；橫向左右欄；不設打字搜尋、第三類、疊加視窗或額外研習按鈕於技能/競賽清單。能力不足詳情才有「規劃研習」，帶合法goalRef；開啟直接把可行見證帶入草稿而非自動開始；若額度不足留在原操作處顯不足原因和下次恢復時間。完整草稿多院見證 可使用相同院連續段合併，不能為減少旅行而偷偷更動使用者排序。編輯前以目前額度B重算；確認時再 checkpoint，以已排保證增量重新計算與排除重複推薦。完成全部計畫再彙總通知；各次既有動畫及大成功信息繼續呈現，但不跳出獨立能力達標通知。

**最小整合**：原`player-state.model.mjs` schema2`collections`允許普通物件且無固定旗標欄位。可沿用該容器新增嚴格領域驗證，例如collections.studyPlan （名稱候選）包含planId、orderedSegments[{academyId,requested,completed}]、activeBatchId、stage（paused/travelling/studying/complete）、generation或revision、cancelAfterBatch、cumGains和greatCount、門檻事件摘要。前者為唯一行程意圖，後者是本次行程由正式交易推導的摘要，不重作能力/額度權威。collections無該plan即無行程，原schema2檔可用明確缺省遷移，不須因容器存在就宣稱所有資料安全；如修改schema必有既有合法存檔匯入、匯出及命名空間驗證。不另localStorage權威。建議一份未完成已確認行程；一般自由探索若存在該行程，從同一規劃入口顯「繼續／全部取消」而非編輯後續，再建新行程須先全取消或完結。這符合「剩餘只提供繼續或全部取消」且避免兩份計畫同時花額；若使用者其實欲多份獨立已確認行程並列，此為唯一需確認的設計取捨，不默認二套排程。

**原子性及復原**：service.command:110、exploration/activities.mjs:140–155、191 目前start、settle和receipt操作ID；study-authority鎖結果先驗所在專屬場景和1–10。必在原start同一交易關聯planId/segmentIndex/batchIndex/activeBatchId, spendQuota一次並鎖定結果，非計畫先扣全部或每個畫面扣；controller.finishLocked原finish交易更新能力＋該plan游標及累計摘要，finish:activityId 去重。若已完成但回應遺失，讀service已提交快照／receipt，不能自生成新批重領；移動與活動只以共用A世代控制，不複製進度權威。從已鎖批重進先依既有recover-locked重播完整原批、同一結果不重抽，結算後後續為暫停等待玩家按續；未鎖重載同樣暫停，無背景連續行程。正常checked batch完成後自動接下一院，移動/載入取消時保留意圖與剩餘段; 已完成傳送不回滾，從當前合法位置重算。取消全部剩餘不可撤銷鎖批：若正在鎖，僅設定完成當批後停止（不提前離場、不影響原活動播放）；一旦結算成功才移除plan行動。若未鎖則立即取消未開始部分；已完成成果仍權威結算。最後保留最後專屬研習場景（現有returnPoint），彙總十能力實際增量與大成功累計，新達門檻按每批交易中以同一時間快照比較before/after合法資格事件，跨日若Q變動則顯當前是否仍達標，不保證未來。不要把行程途中其他成長算進本行程；只加每批鎖定結果的真增量。

**時間風險**：`time.mjs`恢復10分鐘1點，上限100，05:00競賽Q+5、used重置，72h休眠沿用。規劃不能依未來恢復先借額；確認時真足夠、每批開始再由權威檢查（手動中止、重載、異常時間/額度不足保留原行動，原位顯不足與下次恢復）。途中大成功早達標也完成原行程；跨日資格可能升高但不默默追加或縮短已確認行程，不將推估稱保證未來參賽。新plan協調不得觸發舊namespace資料或修改現有研習數學、原動畫、音樂、研習場景資產。普通指定情境刷新原初態，專用持久情境及未發布正式存檔依既有保存契約。

### B4 後續分工與驗收

1. 先導入B5補強後的共用純求解器（B2保留≤100原基準測試），並驗超額真最少排序與禁止加入（只讀layouts、acquisition、contest），獨立Worker或同步小型演算按正式快照/草稿revision計，不因quota倒數每秒跑；以上研究腳本為推薦算法證據，不是正式程式。新增測試固定資料、單雙四軸、30以上至100、分數Q、次階前置、已排/不足、已使用/跨日、整數不可行/下界差；以見證合法驗算、較小n不可行、獨立小例BFS；測全93項手機Chrome/實體Safari p50/p95（若有設備），逾時仍顯計算中、不可冒稱最少數。
2. 與A共用一個action intent、navigation generation、自由探索面板及場景進出；B規劃和D能力不足詳情可平行以單一合法snapshot/ref API先定。C滿幅環景完成後接入場景ready、快速自動與正常手動轉場；研習活動方形美術比例不改。
3. 實際桌機、手機390×844、844×390、窄320×720/短視窗：從主城與不同院真實安排多院合計>30至100（不要求每例完整播放500秒；選一條代表合法方案真播，其他鎖定/中斷/狀態測試），每批上限10但玩家無重複確認，依原速度合法傳送與步行；保證值對實際增量不虛報、早大成功仍完整結算；手動停止、切任務、全取消、重載鎖批、舊callback晚到、音訊和載入故障、72h、額度不足/跨日、重入、settle response遺失、快速雙擊、單一寫入者遷移及不重領。最後留最後專屬場景、一次總成果。真實操作紀錄、快照/receipt與UX證據相互核對，非只DOM或綠燈。
4. 本批工程建議單一已確認研習行程，其他行動照舊；只有將來另要求多份已確認獨立研習計畫並列才需裁決。超過當時額度亦可精確求最少次數以排序，不能加入行程或預約未來Q，詳高門檻補強。其餘候選皆可直接依既定五批裁決和既有權威工程實作。

### B5｜補強遠超現行額度的精確排序（正式建議；取代B2只推薦可加入的初步界面取捨）

依主協調補查「兩類各依真正最少次數排序」：即使當前額度100不能加入，也可顯示經證明的真正最少數，明確標「目前額度不足／尚缺N點」並禁一次加入；不把「100不可達」當真最少101。只有已安排保證達標項目移除；兩類皆以精確數排序，不擅改為可加入/不可加入未排序混表。未來Q不可預約仍維持，這是以目前門檻計算最少次數。研究補強如下：

* 無額度上限的LP鬆弛具基本可行最優解，因非負變數且約束k≤4，其最多k個非零院變數。向上取整仍滿足非負增量覆蓋，整數可行上界至多ceil(LP)+k−1。以有理數對偶頂點最大下界L=ceil(LP)為始，無上限精確搜尋只需檢查L至L+k−1（當前可加入則量B是否足夠，非把算法上限硬設100）。高門檻不因每次5秒而真的重跑幾萬次；只算院數，UI仍按已裁決當前額度限制確認。
* 先計算suffix所有有效有理權重num/den及其遮罩（將若干維權重歸零仍有效），枚舉院i的c時，剩餘向量可行必須對每權重满足 max(0,r−c v)·num ≤den*(n−c)，等價於每個遮罩的線性不等式 `c*(num·v−den) >= num·r−den*n`。係數正、負、零分別界定lo、hi、不可行，另無後續覆蓋軸直接要求c v_i≥r_i；以精確整數界取ceil/floor，僅在交集整數區間枚舉，完整搜尋不漏。為防極高值溢位，正式若逼近safe integer限制用BigInt整數判定或明確受控數值安全範圍；現行研究數值到Q一百萬整數安全，不宣稱任意裝置任意Q固定耗時。
* 另一必要性：對任意合法權重，固定n之slack=n den−num·r；每個院用量的reduced cost=den−num·v非負，且每軸excess非負，兩者加權和≤slack。reduced cost>slack之院必不能用；若num_i>slack，軸i不能有1點以上超額，必恰等缺口，故所有尚合法院對此軸增量的gcd必整除缺口。模數條件不符就精確排除該n，符合只表示不能用此剪枝，仍需完整搜尋。
* 主線獨立SciPy HiGHS MILP高門檻58例真院向量見證（scipy status0僅數值結果）。我的補強版以有理數對偶、區間／模數及完整整數計數搜尋，**58/58** 全數獨立求得完全一致真最少次數，並逐例驗算可行院數。32組單／雙軸需1080：單軸360次、雙軸540/600/720次；13項競賽Q1080需905–1120次；Q10000（13項）需8375–10371次。其中54例LP ceil恰與整數答案相等；4例LP ceil低1次，學術辯論10001、神射手9168、商業經營10001、極限救護9878。尤其商業經營四軸各10000，若10000次且每次投影最多4，則每軸必恰10000；達滿4的向量轉化軸只有0或3，不能整除10000，故該LP下界不可能；10001真見證成立。其餘三例完整計數剪枝求證，不依賴MILP numerical optimality。
* 獨立補強腳本 `p5r-B-high.mjs`、`p5r-B-high.log`；CLI `node p5r-B-high.mjs /path/to/wandao-stories /path/to/high-threshold-crosscheck.json`，跨驗上述58例與主線數據。首次實際證明58例計1.571s（含每例前置模型生成、單例求解max3.07ms）；Q100000、1000000的13×2個等軸壓力實測均完成精確見證／搜尋；Q1e6神射手916668次（LP ceil 916667），單例91.42ms、13896節點；其餘此組多數低於1ms，非任意Q及不均衡缺口的 worst-case 保證。原版逐個c枚舉在Q10000商業經營遇長搜索而於20秒停止、未誤報不可能，補強區間／模數後成功。建議使用改良版、保留原100額度測試並重新執行低額度交叉回歸作後續施工驗收；若真手機極端慢，以可取消的worker精確搜尋、列表保留「計算中」直到真排序完成，不改近似也不悄悄將未算者標作不可達。目前無須再向使用者詢問超額排序政策：依已裁決保留兩類真最少排序，只有合法餘額之方案可以一次加入；高門檻數值存在即可顯真最小，不另開跨日養成排程。

**證據鏈與恢復補充：** [100額度精確腳本](P5-decision-evidence/p5r-B-benchmark.mjs)、[保存輸出](P5-decision-evidence/p5r-B-benchmark.log)；[獨立MILP名冊](P5-decision-evidence/layouts-contests.json)、[交叉核對腳本](P5-decision-evidence/high-threshold-crosscheck.py)、[58例整數見證](P5-decision-evidence/high-threshold-crosscheck.json)、[高門檻精確復核腳本](P5-decision-evidence/p5r-B-high.mjs)、[保存輸出](P5-decision-evidence/p5r-B-high.log)（保存輪58例含前置模型約1545ms、最慢搜尋約1.96ms；Q100萬神射手約108.66ms，非任意缺口保證）。正式若接入改良版必再跑舊100額度全交叉及手機性能；不得用MILP數值status單獨宣稱數學最少。末批交易同時清行動列，但需從已提交receipt/行程累計摘要復原最終成果顯示，避免settle後重載或回覆遺失使成果消失；摘要不是額外領取。

## F-C｜168個環景、比例、入景準備與正式場景操作

**依第三批正式裁決；研究而非施工。** 實際源碼、索引、既有實玩證據及本輪新增純數學實驗讀取基準 `16c6984aeea7fe320b385c2dee35db21f2f62336`、原公開版`5c6967b`。既有公開三視口進120院景/住宅的實際證據保留：[scene-geometry.json](P5-supplement-evidence/scene-geometry.json)、[桌機](P5-supplement-evidence/desktop-academy.webp)、[直向](P5-supplement-evidence/portrait-academy.webp)、[橫向](P5-supplement-evidence/landscape-academy.webp)。本輪未再開瀏覽器分頁、不聲稱新版本已渲染或真機通過；以現有不同裝置實錄與本輪數學/程式對照進行方案研究。

### C1. 素材與接線適用性

三份實際Git索引 `assets/backgrounds/scene-index.json`（120/120、FOV 96–124°），`assets/residences/residence-index.json`（41/41、100–128°），`assets/main-city/index.json`（7/7館、96–110°）合168張；全部1774×887、equirectangular、完整 yaw[-180,180]/pitch[-90,90]素材覆蓋，合法 camera yaw[-90,90]/pitch[0,60]、原始方形水平=垂直FOV、patchApproved=false；總紋理資源76,046,832 bytes，單張解碼RGBA約6 MiB，不全部同時載入。登錄 centerYaw/Pitch 本來就是每景經美術驗收的中立取景偏移，例空王廣場−2/+2、免費住宅−4/−12、不同院景有−28/0、0/+20；不能擅自硬置全部素材中心為0。

特別區分素材168與當前正式可到訪數量：`src/exploration/world.mjs:47–63` 將120院景及主城8門連到sceneId，其中住宅門仍固定免費00，餘40住宅由既有 `src/main-city/appearance.mjs`、`ui.mjs:130–139,154–205` 展示索引按選定scenePath載入；尚未接C3正式持有、選擇入住及交易，不把40個展示房屋宣稱正式可居住。本輪設計是168共用正式場景投影相容契約，**不提前接C3持有權威**。正式探索共用 `createSceneSurface`，獨立#panorama的院景／住宅／館舍及舊主城預覽也共用同一sphere math/renderer，驗收工具可使用原圖/回正檢驗，不等於正式玩家控制被保留。

| 第三批裁決項 | 現況／程式證據 | 判定／建議 |
|---|---|---|
| 168景填滿遊戲畫面、桌機直橫手機自適應 | frame.css:14–18 scene三列grid，stage min(100%,52dvh)；workshop.css:29–37 1:1、contain、獨立控制列。前次三視口測正常WebGL場景19.01%、42.49%、11.30%占屏，橫向Canvas200.8×181.4受擠壓 | 衝突；場景模式專屬滿版surface，CSS absolute inset:0、viewport固定、無垂直頁捲。各模式獨立適配，不改地圖或研習美術方構圖 |
| 正確透視、既有合法視角、直接拖曳 | sphere.mjs:18–25正規化只允許方FOV，sphereRay:30–41與warp-renderer:31–49等extent。拖曳pointer capture/touch-action:none、boundPose合法；矩形固定雙FOV會令同焦距不成立 | 部分；保留既有真球面及角度守門，另傳有效矩形viewExtent（見C2），手勢依有效視野、觸控命中分離，合法上仰與左右端點不因橫直向改變 |
| 正式移除原圖/視角回正；每次進場最佳初始視角 | workshop.mjs:58–65工具列；sphere-view:20、25預設pose(0,0)並已有reset，中心由renderer:81套登錄偏移。story/scene-view:157–158/288有類似控制，main-city/ui:111/128–139及工具可用 | 控制衝突；拿掉正式原圖/環景切換與回正（不另保留Home重設捷徑），最初pose由已驗收中立登錄取景(0,0)+centerYaw/Pitch。旋轉視窗與拖曳不能誤觸「重新進場」；真正返回再次進場才回初始。保留研究工具與備援靜態原圖資產 |
| 真正具備呈現條件後切換 | workshop:435先screenShow('scene')，439–440建立surface再beginTransition；66–67原圖onload與onerror都resolveReady，85–87球面失敗才顯提示。sphere-view:21–22載入後即canvas.hidden=false，paint在後續rAF，第一幀尚未知；只能依renderedPose判斷已畫 | 衝突；一個可取消的scene renderReady（真實首幀或有效實圖備援），保留原畫面或穩定loading至成功再原子揭露，錯誤可重試或合法返回，不將雙失敗當ready |
| 入景隱藏所有戶外探索HUD、無叫出HUD額外按鈕；離場自然恢復 | frame.mjs:36,85 setScreen('scene')使hud與toggle隱藏，保存hudHidden偏好；hud包含身份、資源、快捷、track。frame.controls依CSS:32移上緣，音量/全屏仍顯；test-tools也附加控制 | HUD本身符合；不再另開行動清單或臨時目的地小視窗於室內。正式普通場景只保留名稱/返回/當前必要功能；音量/全屏仍在探索與活動、值不變，普通場景不新增額外控制；測試專用必須區隔。離場恢復先前全域HUD偏好，不強迫總是展開 |
| 必要功能直接浮層，中央無控件、大底板取消、同類位置一致、手機便利 | workshop:436–451、223把標題、工具、場景說明與locationActions排獨立列；imm-notice在下方中部，前次短橫toast蓋舊原圖/回正 | 衝突；固定上緣名稱/返回，場景功能集中右下或短橫側邊，44px觸控候選，無功能不設底列；局部對比底/陰影非整幅大板；toast改相關操作邊緣，中央只保留環景。背景拖曳和浮層點擊互斥，位置不依轉角消失 |
| 手動較沉浸轉場、自動行程快轉場 | frame.mjs:95–100單一可取消世代，280ms才示loading，css 48–52固定120/140ms淡入；workshop:380–385 requestDoor不攜帶本次目的來源 | 部分；沿用單一generation/Abort與prefers-reduced-motion，從AB共用導航意圖傳 transitionMode（manual/itinerary），手動候選短柔和淡入遮接縫、自動跳過多餘演出但同renderReady；不預設每院反覆固定停頓或改權威位置 |
| 環境動態後U、依場景特色不強制，每張不新生美術 | V環境動態主要地圖呈現，sphere-view按需paint非持續全幅動畫 | 本次不施工。保留RAF按需與既有索引；U另研究需要的環景動態，不開無差別常駐particlerender、場景素材重製或戰鬥子空間 |

### C2. 透視模型及獨立可重現實證

對W×H的CSS視口令a=W/H，原登錄方FOV F，t=tan(F/2)。保留短軸方視錐、長軸擴張的候選：tx=t·max(a,1)，ty=t·max(1/a,1)；有效水平FOV=2atan(tx)，垂直=2atan(ty)。Ray=(u·tx,v·ty,1)正規化後沿既有yaw/pitch及登錄center角旋轉；焦距 W/(2tx)=H/(2ty)，因此不是拉伸正方投影，原方視錐也完整包含在中間。不要修改`scene.viewFov`及`normalizeSphereScene`的方形登錄約束；建議renderer.draw可接可選`viewportExtent`或`viewportFov`、shader分開ray extent與原patch extent，`sphereRay/sphereSample/Footprint`、`moveSpherePose`與`sphere-view`採一致有效aspect，舊呼叫無參數仍維持舊方FOV。原圖 patchDisabled維持；不能以擴展viewport extent誤把原patch映射放大。以CSS尺寸為准而非backing canvas四捨五入尺寸，兩者比例最多1px誤差。

| 遊戲視口 | F96° H×V | F110° H×V | F128° H×V |
|---|---:|---:|---:|
|1280×900|115.32×96|127.57×110|142.14×128|
|1440×900|121.26×96|132.73×110|146.09×128|
|390×844|96×134.82|110×144.14|128×154.60|
|844×390|134.82×96|144.14×110|154.60×128|
|320×720|96×136.38|110×145.43|128×155.54|
|1024×360|144.87×96|152.34×110|160.54×128|

本輪獨立`projection-check.mjs`以實際168個索引、六視口、三個yaw[-90,0,90]×兩pitch[0,60]×25屏幕點共151,200次抽樣，全部紋理uv界內；中心世界角均保持，最大焦距差5.684e−14、最大ray norm誤差2.22e−16；另每視口用原patch UV比對中央同一射線不位移。這是數學驗證、非新shader/WebGL畫面已測。極端短橫向長軸可達160.54°，邊緣透視誇張屬真球面投影的自然結果而不是非等比變形；以保留原短軸為基準優先滿幅。若實際場景視覺不舒適，可比較統一長軸控制如最多145°並按比例縮短短軸（僅候選、不是強硬門檻），須實景驗證重要內容可達，不能用任意剪裁或放寬yaw/pitch冒充通過。無須為每個場景新增硬編碼壁紙或圖像，不是U畫質重做。

### C3. 呈現生命週期、備援與工程邊界

- 沿用world.mjs:138–153合法進出景交易、服務位置與返回點唯一權威；實際作者場景ID/path索引查核不變。sceneId的合法交易可能已成立但尚在載圖，呈現state另有pending/ready/fallback/error，**不可還原舊權威位置或以失敗冒充新位置**；重載照sceneId恢復，失敗UI提供真正重試與合法返回（自動行程暫停），不能卡黑畫面。入景後原圖與pano可並行預取，已支持WebGL時以首個renderer.draw成功後/下一rAF證實有效Canvas為揭露事件，不用`show()`resolve或image.src/onerror當ready。準備階段可在具實際尺寸但未揭露的surface paint，不能display:none造成clientWidth=0或因不可見永遠等ready。舊畫面仍保有最後一幀或loading、所有操作按交易守門inert；取消/重置/離場觸發Abort/世代失效，過期texture/索引/renderer/context清理，僅current job可commit。離場不要先顯示未準備地圖，也需同樣ready與合法回點核對。切換畫面/活動不得額外啟動、重置研習或重複扣額。
- `sphere-view.mjs:9–18`既有RAF合併/ResizeObserver及長邊1024 backing cap、最大DPR2可沿用。滿幅後CSS像素數增加但不等於全解碼：兩套RGBA output canvas（2d＋shader）長邊1024、1280×900視口實1024×720約5.625MiB、390×844/844×390約3.7MiB；原紋理和fallback原圖各一份，原圖各尺寸，JS/driver實際峰值另測，不主張無資源成本。離場free renderer/textures/raf/listeners、觀察器、pointer、舊Promise，音量及播放權威沿既有共同設定，無資源尚未畫的重複自動轉場。環景動態及視覺美工升級不接本P5。
- WebGL可用優先。WebGL unavailable/context lost/texture失敗時，先重新建立一次或明確fallback：用真實CPU球面投影而非假水平平移；本輪用獨立Node synthetic 1774×887 RGBA、相同ray與水平wrap/clamp、雙線性取樣驗證純JS成本（7次中位）237×512=19.44ms、512×237=19.63ms、473×1024=74.59ms、1024×473=66.17ms、1024×720=104.48ms；僅數學像素計算、不含DOM/Canvas copy/解碼/真機且同一工作環境負載可能變動。說明高解析CPU不能承諾60fps，推薦當WebGL不可用且素材可解碼，可另行實證worker分段上限、拖動512長邊、放手逐步較高品質產生真正同Ray畫面，拒絕過期worker回覆。不把CPU實驗當正式完成。若不得不用既有方形原圖（連CPU/紋理也失敗），只用最大可用contain、保留必要景物、明示暫時不支援環景/重試，不拉伸也不偽稱可拖曳；**靜態原圖不可能同時滿足任意比例全幅+不剪裁+不變形**，這種極端例外應明確驗證及裁決是否允許作故障備援，不能降低正式正常場景標準。原圖/回正選單依裁決移除，備援不等於增加玩家控制。
- 正式scene採單層共享surface，名稱和返回在安全區上緣，同類主操作邊緣；一般空景無「在此可自由觀賞」大底板。對有多個scene locationActions的場景，僅必要功能按鈕集中一小區，數量過多時內捲或單一展開小工具區候選，不重建整個戶外HUD。B的臨時導航與行動清單在scene不可見但資料保留，C研習行程由已確認合法動作直接開始，完成保留最後研習場景。D問答/挑戰/戰鬥一次確認，以及競賽返回選擇畫面等另用共用activity-flow，不把環景和既有方形研習、戰鬥活動美術混淆。story/scene-view.mjs原AVG固定立繪、對話、選項不隨相機變形，現有投影底層要保方形相容，正式玩家原圖/回正也移除；第三批不等於全面重做AVG演出（留U）。

### C4. 驗收／故障備援邊界

先純角度/比例契約（原有`tests/panorama/sphere.test.mjs`七項及矩形新增center/focal/patch/seam、pose clamp/拖曳方向），再共用surface生命週期測試（失敗/重試、首幀前後、超慢/次序亂、resize、double click、回到原探索位置、背景/重載/接管、播放器資源釋放與世代）。舊`tests/panorama/browser-smoke.cjs`針對**研究工作室**而驗方stage與手按回正，不能把方形UI門檻移植新正式場景；保留該對照。另`tests/immersive/p1.browser.cjs`原路線返回場所與map navigation測試、p3-activities故事固定層、p4普通/專用隔離、p5-perf及city-preview/contest/activities只跑被影響的代表接線（競賽D改返回契約時相應更新，勿為維持舊斷裂流程讓測試過）。

168索引資料契約全驗（非全部168美術重審）；代表院景包含不同FOV/偏移、開闊及室內，住宅至少免費00及一付費展示（不虛構購買）、館舍活動/競賽/戰鬥/library；六視口實際操作，證據截圖保留。成功正常WebGL：surface佔滿viewport，必要名稱/返回/按鈕位於安全區實際命中無重疊、調頭視覺自然、拖曳/鍵盤達yaw±90/pitch60不破界；同次resize保留相機方向、真正新進場返回各自初始取景；手動轉場對比自動同資源條件、記錄等待與操作數，不把網頁載入時間誤歸演出。原圖/回正/戶外HUD與可叫出HUD鈕不出現在正式scene，離場自然復原先前全域偏好。故障場景不能空白/假ready；輕量CPU備援若選用則要真實裝置測拖曳延遲/恢復品質，舊WebGL/靜態fallback可對照；不聲稱Safari真機驗收。實際設備快取/資源回收及p50/p95同條件定點，勿全校重跑大型已封版驗收。

不再問是否滿版、原圖/回正、HUD、轉場方向；已明確決定。真正可能需裁決：極端裝置連WebGL及實際CPU球面均不可用時，最大contain原圖作明示故障備援是否接受（如不同意則要將CPU真球面支援列施工必要條件）。正常ViewExtent取捨以代表畫面實證選定，不在研究階段先寫死硬上限或要求再裁決所有像素。特定場景初始取景若因長軸自然透視失焦，只做既有合法坐標內畫面校準，不能擅自改美術、素材登錄或修改已驗合約。

## F-D｜活動、任務、競賽與能力捷徑施工前置研究

基準：前次公開來源 `5c6967bc3fcf2e97416beea17fea3df265505197`，本次唯讀查核 main `16c6984aeea7fe320b385c2dee35db21f2f62336`。前次P5補充研究的真實公開操作證據繼續有效；這次另外做源碼與權威定點測試，不宣稱再次完成全套瀏覽器操作。不修改正式程式、不提交、不部署。

## 1. 任務行動：一次表達意圖，保留同一合法支點

|裁決|現行問題及證據|最小施工與驗收|
|---|---|---|
|選定支點後前往、抵達不重選|`src/exploration/workshop.mjs`：`navigateGuide` (283–311) 只以 NPC／位置／入口 ID 作 `walkKey`；`requestWorldPoint` (387–389)、`requestNpc` (391–399) 又從所在地重新枚舉動作，兩個支點共享同NPC時不能唯一辨識玩家初始選擇。|A線共用導引意圖應含 `taskId`、`pointId` 或任務物件／報告的正式 action identity，並有 generation/cancellation；到達後以當下權威重新解析完全相同動作。意圖不是新的玩家資料權威。不得用標題、座標、NPC單獨作支點ID。真正唯一的目標直接銜接；同時有多個合法支點而尚未選定時只在前端選一次。原支點失效時提示並顯示新合法選擇，不擅自選另一支點。跨院走合法入口；範圍／線索僅提供已公開資訊，不洩漏隱藏座標。NPC一般對話、首次正式任務對話承接、必要的物件取交與劇情語意保留。測試同NPC兩任務、同位置兩支點、跨院、途中手動接管、恢復舊意圖、支點中途變得非法、遲到回呼、無意圖自行抵達等。|
|N直接啟動；Q/C/B一次開始確認|`src/exploration/activity-view.mjs` `entry` (267–300) 目前四類都顯示「開始」。|只有玩家選定的合法N、明確抵達該動作時自動開始；不能因只是進入共有場景或路過NPC而自動啟動N。自動開始仍經 `controller.start`、額度與任務守門；使用世代／一次性啟動，活動已存檔恢復或重掛畫面不可重新 start。Q/C/B保持一個開始按鈕，對外提示真實規則、難度等，避免要求先選支點再選支點。N必要劇情線索在演出內自然呈現，不因「玩法說明」再新增確認。|
|問答失敗直接重試|`showResult` (90–108) 已有 `success !== true` 重試；`startAndDraw` (258–266) 每次重新開始合法活動、建立新問答session。|這項已基本具備，不另造重試流程。測新抽10題、10秒每題、6正解門檻、失敗／中斷不扣、成功一點及重新載入無重授；切背景問答作廢，非沿用舊倒數及配題。挑戰及任務戰鬥的原有合法免費重試不改。|
|任務結果與能力獎勵只顯示一次|前次實際 #task-battle 聚證圓規I 戰鬥成功，砂耳咕嚕1/1、HP1150、故事100→99， `返回探索` 前已顯示取得，回地圖又顯示「取得能力」。來源：`activity-view.showResult` L96 讀 `r.acquired`／`r.applied.acquired`；`workshop.onChange` L238 把剛完成能力排入 `pendingRewards`，`maybeShowRewards` L490–495 返回又顯示。|此為同一原子成果的顯示重複，不代表實際重發。依 activity/receipt/target ID 去重顯示：活動中累積的合法新取得合併至同次成果畫面；一般NPC交件、回報等非活動取得則只走既有取得視窗。不可全域關掉 pendingRewards：同步擊殺可能先完成另一任務，最後一筆 kill receipt 不一定包含早先的獎勵；中斷或失敗時其他已完成能力也需呈現一次。測同步多成果、額度1且同次完成兩支點扣至0、先取得他項再結束或中斷、非活動取得、重載等；交易與永久完成契約不動、不引入領取狀態。|
|成果後清楚下一階、追蹤／下一支點|`showResult` 目前只有返回及重試/校外下一關；`resolveCompletion` 等依 `overview` 的 available，可能誤顯示下一階已開放。|從目前正式 domain snapshot 投影合法下一行動，不修改 tracked 選擇來查詢。可執行支點則讓玩家在成果畫面選擇下一個（並行支點保留所有合法選擇）；欠能力、前階、碎片或內容未推出須分別顯示。點選才銜接，先解除舊活動 owner/計時器、清理 activityRequest 後再合法接線，絕不自動替玩家接受或開始下一任務。任務完成依 A 線清除該項、保留其他行動。若尚不足故事額度，原操作位置顯示實際下一點倒數。|

額度零不得主動開始新的支點；一般NPC對話、承接、移動與合法免費任務物件不額外耗額。`player-state/activities.mjs` L87–101 的同步擊殺飽和扣減、`src/exploration/activities.mjs` 的 finish/kill receipt 與 C/D 原子取得統一保留。避免背景重掛、自動開始與結果下一步造成重複交易。測試發現的任何 guard 先以 domain/repository 為準，再投影UI；UI的禁止點擊不是正式守門。

## 2. 能力捷徑、任務條件及研習計畫

`src/progression/immersive-role.mjs` L29–34 的技能顯示「查看此院任務」只帶 academy ID；`workshop.showTaskOverview` L260–264 重設篩選；`tasks/domain.mjs` L68 以 `ACQUISITION_TARGETS` 遍歷480個目標，未連接正式內容者仍可能 `status:available`，但 `taskId:null/contentConnected:false`。`progression/acquisition.mjs` L38–53 已有精確 target/requirements/missing/status/current，不需新權威。

* 技能詳情以能力ID+下一合法階／精確 targetId 跳至既有任務窗，展開對應院、路線和階級並置入視野；不能只選院、不能顯示80條假的任務。已IV無下一階。
* 四種文案須明確分開：已取得、條件已達尚未有正式任務內容、內容有接且條件達標可承接、條件未達。未達前階或碎片等不可用研習假裝解除；展示實際能力缺值。鎖住的任務內容和發布NPC不能提前曝光。
* 技能與競賽摘要皆不堆砌「規劃研習」按鈕；詳情只有實際指定能力不足才出現，達標移除。以目標現有ID、權威需求及現存計畫送 B/C 共用研習規劃，替換目前主要功能窗，不建立第二個視窗／另一套專用規劃器。規劃以當下能力與既排程的保證增量計算，隨機大成功另列；已有排程足以達標即如實說明，不重複加點；不偷偷執行、明確確認整份行程。若不足額度／無法在研究上限內可行，呈現缺口，不能冒充完整達標方案。
* 競賽Q可能因校準有小數；規劃若能力為整數，門檻須用 `ceil(Q)`，保留原公式；不把Q固定24或從顯示文字反向取值。能力改變、額度恢復與每日05:00重置後重新投影，不修改競賽／研習數學。
* 驗收精確跳轉不同院、同院不同技能、I/II/III階和IV已完成；內容未連接不冒充可承接。單雙能力不足、前階未得、達標、現行排程已含足夠增量、Q分數小數、當日已參賽與跨日等情境。能力缺口規劃以 C 線計算為唯一來源。

## 3. 校內競賽

現行 `workshop.guideCompetition` L322–326 跨院先傳主城，提示再按一次，進競賽場景 L445 還需「參加校內競賽」，`activity-view.entry` L282–293 下拉選項另開比賽，結果 L90–108 回探索／競賽館再開。新方向：角色資源快捷→單一暫時導航意圖 `contest-menu`（非永久任務行動）→合法主城入口→尋路至競賽館→打開13競賽選單，不自動參賽。主城同院、所在場景、已在競賽館等分支都走同一意圖和返回契約，途中手動接管可回原有行動入口，取消不改當日機會；不另建地圖或時間權威。

同頁三區：可參加、能力不足、今日已參加；已參加優先分類。顯示四能力實際及門檻，缺值以一致標記，詳細再可規劃研習；不在所有摘要排一排研習按鈕，不用逐個切換才能查13項。選定可合法參與的競賽→一次參賽→既有完整結果→確認直接回同一選單，同一競賽已用、其他未用立即按最新權威顯示；離開選單只需單一正常返回方式，原廳及探索 returnPoint 不能消失。不得重走競賽館、再按進入或自動連賽。清理 `contestScene`、音訊owner、RAF/訂閱再開 selector；可用 workshop 現行 activity generation 換掛或同一 mount 明確清理，避免舊競賽非同步回呼污染新活動。每次開場重新驗證最新Q／05:00／used，若期間實際資格變化才提示，不習慣性加二次確認。

### 保留既有競賽守門的條件式裁決

現行正式模型的「海選不合格」是有意義的實際第五名結果，不等同於沒有參賽權；`src/contest/live-authority.mjs` L6–28 以 M≥Q 決定 qualified，若不合格回 `place:1`（代表第五名）、零獎、不校準；`src/player-state/activities.mjs` L24–27 只拒絕同日已用，仍合法開始並花該日資格。直接將「能力不足」全部禁用會實質修改既有競賽規則。實跑控制：fresh player 四能力 `[0,0,0,0]`，Q24，qual=false，used=false；實際 `lockContestResult → beginActivity → finishActivity` 得 place1、金錢與洗煉材料0，當日 used=[0]，再參同一項拒絕。建議在未改裁決前仍分類能力不足，詳情標明明知海選會失敗、消耗當日機會，保留合法參賽；若使用者意指能力不足就禁止參賽，須明確裁決且正式 guard 同步改，不只禁用按鈕。分類不等於新參賽守門；推薦保留既有權威，不自行推翻原規則。如使用者確實要禁止不足參賽，才需要另裁決。前次測試 `tests/immersive/p5-contest.browser.cjs` 目前明確按下拉及返回 hall 二次進入，施工後改為同一場景連續兩種競賽，涵蓋三區、每日重置、鎖定結果恢復、資源只結算一次。保留13種指定材料／正式模型／競賽演出，不重新跑全部長期數學研究。

## 4. 校外戰鬥

`activity-view.showResult` L98–106 現有成功下一關、失敗重試、返回探索；`startAndDraw` 直接同mount，不需再走館舍；這部分底層已符合方向。`player-state/activities.mjs` L28–29 守門 next uncleared stage、日成功次數<10、1倍速；L42只允許因重新載入中斷，L64–66 成功才增加且跨日依開始日，失敗不增。實跑同一權威：第1關失敗 `successesToday=0`，同關重試成功=1；第2關開始後模擬跨日結果 `cleared=2,successesToday=0,activity=null`，保持舊日歸屬。這是控制測試，並非真人戰鬥重驗。前次 P5 真實代表關完成證據有效。

要補的具體UX：若結果顯示時跨05:00，`showResult` 目前在 mount 當刻算是否可按下一關且 settlement 後 refreshEntry 停止，可能先封頂的結果一直不顯示新可用下一關。以權威 snapshot 刷新同一結果CTA，日已滿顯示下次05:00與限制，200通關不再出現下一關；失敗保持本關免費重試。成功／失敗結果各清楚顯示下一關／重試及離開，點按才開始，不自動連戰、無重新傳送、無冗餘「固定一倍速」文案。關閉、背景、每日鎖、結算、防重既有規則不動。用一組合法代表戰鬥，實際完成/失敗/重試/下一關/退出、跨日結果視窗刷新與最後200關守門；不重跑200關。

## 5. 共用畫面與流程收斂

`src/immersive/activity.css` L33–39 的 preparation/result 中央卡 max680，前次公開 landscape-off-campus 截圖有效（內容小框、周圍大量留白）。起跑前應保留A線正式全視野場景投影作視覺主體，以短規則／必要資訊覆蓋，不另在中央塞巨大背景或工程卡片；活動真正開始才進既有完整玩法。Q/C/B 在唯一開始前顯示必要規則，複雜C使用真實核心規則及可展開詳細說明，不僅「完成即可推進」。N直接接劇情並保留閱讀必要資訊；不得以新UI減少實際玩法。研習與競賽能力達標消息放同次成果（多個新達標集中列示），不再另跳開關卡通知，不強制接受／切換追蹤。任務內容未推出不可列為已可承接。

額度不足：在原按鈕／行動位置顯示不足原因及依正式 `quota` 投影的 MM:SS；不另跳頁、不要自行建立恢復碼或虛擬時計。滿額不倒數；故事／研習彼此独立；競賽及校外每日限制仍維持05:00資訊，不增加秒數常駐。可透過預先顯示原因與正式 guard 備援，不能以 disabled UI 偽裝原子權威。

## 6. 施工順序與實證驗收

1. 主協調者先鎖定 A線 typed action／temporary intent、共用行動視窗、活動返回及 generation/disposal；B/C 提供最小正式研習 planner prefill 接口。
2. D 更新 exact guide arrival→直接合法活動、結果 CTA、去重成果、精確 target jump；不要改 Q/C/N/B 引擎、底層數值與原子交易。競賽分區在使用者裁決前遵守現行合法海選失敗；新流程採同一 selector 與 owner。最後共用局部樣式及短文案。
3. 更新既有測試期望：`tests/immersive/p234-integration.browser.cjs`（N自啟 / 選點一次 / 精確下一支點）；`p5-contest.browser.cjs`（舊 hall→dropdown→hall 改同頁與結果返回選單）；`p5-activity.browser.cjs`（完整戰鬥、額度、次關及退出）；`p5-quota.browser.cjs`（零額原位置提示、恢復與更新），擴充 `p2.test.mjs`/活動單元測試。桌機1280×900、手機390×844及844×390，必要窄短；以真實同情境畫面、點按次數、合法結果、位置、音訊／世代、資料隔離為判準，不以DOM或模擬成功回呼替代。已有合法158版本及200關證據不無故全重跑。
4. 至少六種真實代表流程：跨院未接任務→NPC一次承接；同NPC兩個合法已接支點→選擇後不中途重選、N自啟；Q/C/B一次開始、問答失敗直接新抽、成功扣一次；任務戰鬥同步與獎勵只一次、合法下一行動；角色技能不足精確任務/研習計畫→確認計畫但不遠端研習；角色競賽→傳送/尋路一次→選單→兩次合法不同競賽→直接選單與單一退出；校外真實關卡結果→下一關/免費重試/離開。

本次新增定點證據：對 `p2.test.mjs`、`p4-session.test.mjs`、`p5-loadout.test.mjs`、`session.test.mjs` 執行 Node 測試 **9/9 通過**（3.23秒）；前述不合格競賽、校外失敗/成功/跨日實際 domain 控制腳本成功，未改資料。真機 Safari、手機效能與上述尚未施工的新流程要待施工後實測。既有公開操作證據 D 線重複顯示已確認，不能只依代碼推測「已修復」。

**結論**：能力不足分區應保留既有合法參賽權、海選未過／零獎且消耗一次的提示；只有使用者明確想取消此權利，才需要新規則裁決。其餘依既有權威及共用契約施工。本階段僅研究，不動正式程式。

## F-E｜跨系統資訊呈現與UX橫向施工規劃

基準為 main `16c6984aeea7fe320b385c2dee35db21f2f62336`。唯讀查核現行程式、既有P5瀏覽器證據、隔離研究HTML的桌機及手機模擬Chromium尺寸實測；未修改正式程式或美術、未重新發布。最新使用者五批裁決優先於前次研究的候選。以下不宣稱未施工功能已完成。

## 1. 跨院傳送：直接選擇40院

**現況與根因。** `src/exploration/world.mjs:44–46` 的 travelDestinations() 提供萬道廣場及40院，共41個選項，院名包含01～40；`workshop.mjs:123–126,148,161,225–230,383,561` 使用「世界地圖」入口、下拉選擇及另一次「前往學院／主城」操作。沒有真正的地理世界地圖可顯示。選擇目的地後再執行同一意圖屬冗餘操作。

**正式方向。** 改「跨院傳送」文字網格，依既有01～40順序但只顯示自然院名；無圖片、編號、分類、打字搜尋或額外確認。當前學院保留原位置，明確不可再次傳送，不移除造成順序跳動。建議在學院時另有獨立「返回萬道廣場」按鈕（主城隱藏），不將主城塞進40院網格；保留舊有可合法回主城能力。直接點擊合法目的地即執行；`world.mjs:126–133` 的 free/合法入口／同地圖／場景／活動守門不變，不新增學院內任意位置傳送。世界地圖舊文字及 selector 的所有調用同步整理，包括出口觸發、場景守門、焦點、資料初始化與刷新。主城目的地仍用既有ID與原入口權威。

**尺寸實證。** 在儲存庫外建立HTML，直接使用現有 frame.css 及真實40院名稱，測候選最小欄寬96／108／128px，共6×3=18組；按鈕48px高、8px間距、院名不分行、單一內部捲動。Chromium研究畫面沒有文字溢出。候選108px結果：

| 視口 | 欄×列 | 完整可見院數 | 典型按鈕寬×高 |
|---|---:|---:|---:|
| 1280×900 | 7×6 | 40 | 115.28×48 |
| 1440×900 | 7×6 | 40 | 115.28×48 |
| 390×844 | 3×14 | 39 | 113×48 |
| 320×720 | 2×20 | 20 | 138.5×48 |
| 844×390 | 6×7 | 24 | 125.83×48 |
| 1024×360 | 8×5 | 32 | 114.88×48 |

最小96px桌機8欄、390直向3欄、844橫向7欄，較密；最小128px桌機6欄、390直向2欄（26院可見）、844橫向5欄。建議從108px自適應最小寬及48px高度起步，而非硬寫各視口欄數。實際正式皮膚及安全區域須再驗。不是手機真機或Safari驗收。研究圖及數據在[P5本次研究證據](P5-decision-evidence/)中（以下原始檔名） `p5r-E-grid.json`、`p5r-E-grid-1280x900.png`、`p5r-E-grid-390x844.png`、`p5r-E-grid-844x390.png`；實驗腳本 `p5r-E-grid.mjs`。不新增正式世界地圖美術。

**驗收。** 六視口順序／字體／觸控／捲動；點按後僅一次合法傳送；捲動不誤觸、快速重擊受既有守門限制；同院按鈕不可執行；活動鎖定期間不偷渡；返回主城可達，入口定位及人物方向保持既有契約。鍵盤焦點、Esc及返回操作遵循P1框架。

## 2. 全遊戲資訊呈現的新增缺陷

下表區分源碼確證（S）及前次P5公開實測證據（P），不把推論當作新測量。

| Priority | 問題及證據 | 修正與驗收 |
|---|---|---|
| 高 | HUD／浮層可壓到地圖互動點（P：前次桌機HUD範圍 x1123–1355，與館舍圖示附近重疊；手機追蹤區約231.7×220.1直向、231.7×156橫向）。`frame.css:19–34,62–80` 以覆蓋層及壓縮高度布置，DOM無溢出不足以證明可玩。 | 與A/C線統一行動列及HUD可互動安全區；控制以外透明區不攔截點擊，必要時藉合法相機/移動重新看見被遮擋物；不新增第三個追蹤呈現模式。用 elementsFromPoint 與實際點擊／移動驗證入口、NPC、定位點、地圖底部及HU D顯隱後操作；地圖始終主體。 |
| 高 | 玩家進場景仍顯示非場景必要的全域按鈕及到達提示；`frame.mjs:26,85` controls audio／fs，`frame.css` 通知浮層；前次橫向通知覆壓控制。S/P。 | 依A線正式場景裁決只保留場景名、返回及實際必要互動；移除「原圖」「視角回正」及重複到達提示。一般場景不額外顯示探索HUD/工程工具；既有音訊與全螢幕權威保留，玩家可依共用合法位置操作／Esc退出原生全螢幕。測切場景不破壞狀態。 |
| 高 | 額度不足只由控制器錯誤訊息或獨立數值告知；`activity-view.mjs:294–297` 任務活動啟動、`study/workshop.mjs:56–60` 泛用不足文字。S。 | 在原點擊區顯示原因、下次恢復時間、停用／仍可選其它行動；共用 `immersive/quota.mjs` 權威投影；不要點了才全域顯示錯誤，不增時間權威。 |
| 高 | 玩法試玩選擇與遊戲同頁，`web/development-center/interaction-workshop.mjs:101–159` chooseGame後仍留選擇器，`interaction-workshop.css:92` 選擇器高度可達170px；較大視口不自動定位，手動回選擇只捲動畫面。P/S。 | 測試中心先選指定玩法情境，再進獨立實玩畫面；入口選擇與遊戲互斥；回選擇走正式合法退出（問答中斷作廢、挑戰不偷重置或代判），玩法保持原本尺寸及客觀判定。桌機、手機、短視窗實際成功、失敗、重試、返回；不重跑158個玩法。 |
| 中 | 任務總覽開啟路徑不一；`workshop.mjs:260–264` 每次一般快捷都可能按當前院重設已選學院，角色連結又另帶目標；玩家忘記剛才找到的卡。S。 | 同一會話保留學院／篩選／捲動與焦點；只有明確「查看此院任務」才切指定學院。關閉不等於放棄。 |
| 中 | 任務標題含學院識別碼及開發式詞語；`task-guidance.mjs:91–105` visible 精確／範圍／線索、數量及狀態；`immersive-role.mjs:29–41` 重複金錢標題、院號。S。 | 自然中文避免內部代號，條件與可見性仍完整；院號是否保留依既有混合顯示契約：管理型任務總覽與收藏可保留有查找價值的識別，跨院網格按最新裁決完全不顯。不要把公開線索降成程式內部精確座標，也不要把發佈NPC缺資料的代表性目標誤稱可直接執行。 |
| 中 | 任務活動的必要規則不一：問答有題數／過關條件，挑戰一般只寫「完成挑戰即可推進任務」；玩法工作室已有實際版本 guide。S。 | 重用 registry 的 guideFor/resolveGuide、shared view(stageFrame)中目的、操作、成功與失敗條件；開始前簡短完整，複雜再展詳細；不洩露解法、不增加重複確認、不在活動中覆蓋盤面。 |
| 中 | 舊隔離城市外觀館 `ui.mjs:225` 有名稱／院別搜尋；工程測試工作室亦有搜尋。S。 | 正式一般探索選擇使用分組、篩選、捲動等遊戲式選擇，不打字搜尋；獨立工程/素材/音訊測試的高密度檢索若有驗收用途可保留，禁止洩到正式玩家介面。匯入檔、必要文字輸入並非一般探索搜尋。C2/C3未施工的館舍不提前改造。 |

## 3. 能力達標、額度、說明與首次教學

**達標通知。** `workshop.mjs:192–238` 的狀態變動現在處理已完成任務提示；`study/workshop.mjs:97–104` 結算僅一段完成文字。尚未找到通用「新能力門檻達標」成果投影。已裁決合併該次活動成果，不在探索或一般狀態更新另跳通知。實作以同一正式成功交易前後的 readAcquisitionStatus、實際能力和前階條件比較；僅真正從未滿足到達標的目標，列出新增條件與已達成能力。不能用推薦預計成長、大成功機率或地圖切換冒充新解鎖；門檻達成與任務內容已正式配置是不同概念。鎖定研習恢復時沿B線計畫的結算基準／操作識別，同一次活動只合併一次；競賽Q隨有效每日重置成長，避免把單純日期變動誤判成玩家能力成長。未取得正式內容的目標不提供假的立即執行。平時仍可開任務總覽查看實際狀態。

**額度不足。** `immersive/quota.mjs` 共用投影與250ms刷新沿用，不新增權威。故事、研習獨立，顯示下一點 MM:SS；滿額無倒數。研習多次所需超過剩餘點數時，清楚標示尚缺幾點及下一點恢復時間，不允許提交不足行程。競賽已參賽及校外達每日10關上限，在原操作區說明「05:00更新」或由權威dayKey計算實際下一重置日期；不新增常駐秒數倒數。例如00:30上限已用完，下一重置是同日05:00，不可固定硬寫「明日」。72h休眠、異常時間或鎖定時只顯示真實可用狀態；不承諾補發。維持失敗重試免費、同步支點額度扣至0、研習批預扣及不可跳過；避免用泛稱`insufficient`將未來C2材料不足誤譯成額度不足。

**必要規則與教學。** 現行 `formal-entry.mjs:47–52` firstVisit 只由初始存檔條件推導，無逐系統首次教學記錄；`workshop.mjs:577` 歡迎訊息只是入口說明。依最新裁決，首開只教基本探索；各系統真正首次使用時提供簡短、可略過的引導，後續不重播。每次活動開始前都有簡短而完整必要規則，複雜玩法再可展詳細。具體教學內容、何時正式接入及持久化偏好由未來教學研究規劃，不在P5偷偷創作開場或整套系統教材。現在可規劃共用「已看／略過」接口以及隔離測試驗證；正式進度和測試情境的旗標不得互染。研習行程自動續院時不要每次再要求玩家確認；劇情直接開場可用輕量規則說明，無新增強制頁。現有保存/匯入/重新開始二次確認等不可逆操作警告保留。

## 4. 六種視口及操作驗收計畫

| 玩家意圖／流程 | 現有成本與問題 | 修正後驗收目標 |
|---|---|---|
| 去另一院 | 開世界地圖→選下拉→按前往（3次）；找名稱／番号 | 開跨院傳送→直接點院名（2次）；40個自然名稱。 |
| 看已找過的任務 | 重新開總覽可能重置篩選／院別 | 視窗恢復同一選取與捲動；明確跨院導航另處理。 |
| 額度不足 | 啟動後泛用錯誤或另找HUD | 原按鈕旁可見不足原因及精確下一恢復時間。合法其它活動仍能做。 |
| 玩法試玩 | 選擇器長駐、同頁再捲動到盤面 | 選擇情境後進實玩；合法退出回選擇；真正操作面積不再被工具擠壓。 |
| 遊戲首次 | 通用歡迎文字與功能清單 | 基礎探索簡短指引，系統真正首次使用另短提示（內容與時機未施工）。 |
| 看成果 | 各活動結果／任務提示各自散落 | 一次成果內顯示實際新增能力與達標門檻，無多餘全域跳窗。 |

正式施工後使用 1280×900、1440×900、390×844、844×390、320×720、1024×360 Chromium 六視口、取得實際截图和普通玩家操作證據。保留前次P5既有瀏覽器證據，不以DOM正常代替可玩。針對額度0→1、99→100、背景切換、時鐘修正、快速開始／退出、隔離存檔、鎖定恢復、活動原子結算、HUD隱藏、地圖手動接管（與C線）重新驗證受影響項目。以合法示範任務和玩法真通關為核心，不能修改或略過領域判定使測試通過。不增加正式題庫、C2/C3/D03或U線內容，不重跑大型已結案驗收。Safari及真機未取證仍記限制。

## 5. 第五批及共通UX原則落地檢查

以下是橫向驗收面向（此列號非原16條逐字次序；正式全文以主要設計第十三章為準，不新增規則）；A～D專項依各自研究報告，E線負責全體協調。

| 原則／核對面向 | 可執行驗收 |
|---|---|
| 1. 以玩家目的而非程式分類設計 | 每個操作說明能從探索畫面找到，研習直接依養成目的，任務回到合法目標。 |
| 2. 玩家已表達意圖不再次選擇 | 跨院一擊；常用活動開始與場景入內不重開同一選單。 |
| 3. 避免多餘確認 | 已決意圖直接行動；刪除重複確認而保留存檔覆寫等不可逆警告。 |
| 4. 中斷與繼續自然 | 手動接管不遺失隊列，單擊合法續行；問答作廢與研習恢復等既有活動契約保持。 |
| 5. 重要狀態就地顯示 | 清楚下一目標、額度不足、恢復時間、完成與合法下一步。 |
| 6. 地圖與玩法為主 | HUD不遮主要互動點；測試選擇與實玩畫面分離。 |
| 7. 專用畫面自然沉浸 | 120場景相容、場景名及必要操作，不原圖或視角回正控制。 |
| 8. 資訊層級明確 | 玩家可判斷現在在哪、做什麼及如何返回；避免重複標題。 |
| 9. 相關資訊集中 | 研習需求、預計及實際結算區分，能力達標合併結果；不足原因不需另找。 |
| 10. 不顯示開發術語 | 正式資料不變，畫面只自然玩家術語；測試專有資訊保留於測試工具。 |
| 11. 不用打字搜尋作一般選擇 | 跨院40院純名稱與捲動；一般遊戲實際目的用可掃視分類；測資選擇工具與正式隔離。 |
| 12. 所有裝置自然適配 | 六視口文字、觸控、焦點、內部捲動及安全區域。 |
| 13. 必要規則簡短完整 | 活動前目標、操作、成功／失敗條件；複雜再展開，不給解答也不重複提示。 |
| 14. 教學按首次需求且可略過 | 只在首次真正使用發生；正式教學內容／時機後續獨立研究，不用代表資料冒充正式。 |
| 15. 不增加不必要的通知 | 真達成的新條件在該次活動成果；重要異常與不可逆警告不移除。 |
| 16. 實證優先 | 前後同情境截圖、完整操作步驟、點擊／狀態／回歸證據；不以螢幕尺寸或單元測試冒充真機實玩。 |

**協作邊界：** A線常駐行動追蹤及尋路；B線研習規劃與權威結算；C線負責場景實際渲染；D線各活動直接接入；E線跨院選擇、共通文案／額度／通知／選擇器與實證標準。共同改動主要集中 `src/exploration/workshop.mjs`、`src/immersive/frame.mjs`、`frame.css`，指定一名整合者避免同檔互相覆寫。測試工具不得進入正式遊戲；研究成果不等於已施工。

### F-E補充：主線新實際公開操作及研究證據

本次重新以公開來源5c6967b、Chromium 151.0.7922.34、1280×900／390×844／844×390，三組獨立隔離context完成「選單→世界地圖→下拉選01數學→前往」、「所在地圖選具名入口→手動點地中斷」：各3個畫面、零JS錯誤，41個舊選項（含主城）；三視口手動打斷後均無獨立臨時目的地小窗。即使導航合法，沒有續行入口的問題仍成立。未再開使用者瀏覽器分頁、執行後已關上下文。本次數據[原始公開操作](P5-decision-evidence/current-travel-baseline.json)；[桌機下拉](P5-decision-evidence/desktop-current-world-selector.webp)、[直向下拉](P5-decision-evidence/portrait-current-world-selector.webp)、[橫向下拉](P5-decision-evidence/landscape-current-world-selector.webp)、[桌機中斷](P5-decision-evidence/desktop-manual-interruption.webp)、[直向中斷](P5-decision-evidence/portrait-manual-interruption.webp)、[橫向中斷](P5-decision-evidence/landscape-manual-interruption.webp)。新文字網格研究示意：[1280](P5-decision-evidence/p5r-E-grid-1280x900.webp)、[390直](P5-decision-evidence/p5r-E-grid-390x844.webp)、[844橫](P5-decision-evidence/p5r-E-grid-844x390.webp)、[18組數據](P5-decision-evidence/p5r-E-grid.json)，含實際既有樣式及真院名，不是正式實作。環景數學[151200次結果](P5-decision-evidence/projection-check.json)、[驗證腳本](P5-decision-evidence/projection-check.mjs)、[CPU合成像素](P5-decision-evidence/cpu-projection-probe.json)及[原始腳本](P5-decision-evidence/cpu-projection-probe.mjs)；全實驗獨立於正式引擎。正式教學、U場景動態、新美術及問答內容品質均不啟動。

## G｜工程實際相依與分批建議（授權後才施工）

不將五批對話硬切五個工程；以共用狀態、呈現與玩家目的作分工，指定一名workshop/frame/service共同檔協調者。各線之間先鎖接口／測試正負例，不另造玩家權威。

| 批次（建議） | 可平行子工作及前置 | 產出與定點驗收 |
|---|---|---|
| S1 共用行動與場景底座 | A、B共同先定一次collections/schema遷移、actionKey、planId與原子receipt／generation；平行C獨立投影/scene readiness與視覺疊層原型，E文字grid/共用原位狀態投影只在其模組準備；協調者串workshop/frame | 原子完成清列／承接入列、多行動排序、臨時目的的×/替換/抵達、合法選點與單一路徑、手動/背景/重載等待主動、固定合法視角/首有效幀/異常備援及原位置返回；六視口HUD/場景無遮擋、文字選院1選即前往。 |
| S2 目的導向活動接線 | S1權威就緒後，B研習精確solver/計畫/扣批與結算，D合法選定Q/C/N/B、下一支點、獎勵去重、競賽選單、校外結果，E階段性測試選擇/盤面及必要文案可平行；D技能競賽詳情prefill依B規劃接口 | 十能力目前值、2推薦類及依能力模式、真最少整數方案、已排保證增量、100額度/跨日、縮短目的流程、研習鎖定/完整播/一次結算/終止、競賽2種連續合法參賽、海選不足現行權威、校外下一關/失敗重試/額度跨日CTA、問答失敗從成果重試、N直接開始、選點不重選與任務碎片一次結果，同步多取得不漏。 |
| S3 跨系統整合/玩家實玩 | A–E共同，以同一合法初態跟前次公開版本比較，保留測試/正式隔離；不另做大批玩法數學或資產重驗，發布及使用者實玩需工程授權 | 真實桌機1280/1440、手機390/320直向與844/1024橫/短，長清單、HUD與浮層命中、實際場景拖曳/旋轉與轉場；行程、競賽、其他任務、臨時導航快速切換、中斷重載、writer接管、休眠、鎖定重播、同步擊殺、防重耗點/獎勵、合法返回及下一步可理解。錄實際點擊／等待／活動動畫分別計算、相同情境畫面，不能以DOM或測試全綠代替UX。背景暫停與資源/owner/回收、同場景p50/p95，真機Safari限制如實報告。 |

### 最高優先與新增風險總覽

高：一個action key對應真支點而非NPC目的地、過期回呼和truthy休眠成功假象；新schema不可在UI層另寫、舊批次結算後重載不能跑第二批；研習推薦必須精確而非LP鬆弛，100額度外需明確區分未能規劃；正常環景小型與橫向變形、過早ready/錯誤resolve；D任務同步取得重複顯示或漏發呈現、內容未推出冒稱可承接、競賽同目的被分兩次、校外結果跨日資格不刷新。中：原位置額度與05:00語意、同景結算返回/能力不足詳情預填、文字網格目的與當前院、HUD命中、測試選擇與盤面擠壓、能力達標及通知、教學與文案；低：重複標題和顯示用語。已經合法具備問答失敗重試、校外成功下一關/失敗重試、原子鎖定、場景隱HUD等功能直接重用，不強行重造。

### 真正需要使用者額外裁決的範圍

- **競賽海選不足（23:07已裁決，非未決）：** 能力不足者不得開始、不得消耗機會；保留詳情和研習規劃，三區互斥、今日已參優先，合格賽Q、獎勵、每日重置與數學模型不變。舊海選失敗耗券方案退役。
- **備援（23:07已裁決，非未決）：** 正常場景滿幅WebGL球面，失敗自動等比靜態原圖；保留合法場景功能與返回，無CPU投影、無備援切換、無無限等待。舊CPU候選僅研究證據。
- **技術邊界不作新功能選擇題：** 單一確認中的研習行程、臨時小窗session-only是最簡推薦；尚未完成行程再點規劃只可續或全部取消解除後新規劃（不默改）；普通地圖點地只手動移動，不取代具名臨時目的。若使用者另外要求多份研習行程或跨重載臨時目的地再議。N抵達直接開始無額外開始鈕，必要敘事提示在首畫面，不讓通用規則要求新增確認。所有五批已被裁決項不重新提問。

### 研究/後續工程界線

本次P5補充為操作與沉浸底座，U另研究完整戰鬥子空間、環境動態、增加美術、未實現設計與整體品質；新手教學正式文字和接入時機、12,000題高品質問答研究／創作另案；C2/C3/D-03未啟動，41住宅全量渲染契約不意味正式住宅權威已接。E量產須所有基底真正成熟，不預設先正式量產1–2院。前次研究報告及證據（9a655a7前）僅文件，沒有正式程式、美術、發布或P5結案；後續施工證據見下節。


### 獨立複核與交付結論

獨立複核線完整回讀附件382行、各工作線及最終權威文件，核對五批與16原則、程式／畫面證據、遷移與原子守門、工程相依、UX步數及研究證據範圍。由複核發現的舊「視角回正」、單追蹤/NPC優先、世界地圖用詞、正式內容試作語義、研習結算後成果復原、腳本路徑及B2/B5額度內外排序文字，已修正。獨立複核確認精確整數證據及S1–S3施工分期可承接，無現行規則必須阻擋開工的新增矛盾；G列條件式取捨不是必答清單。現行數值及已結案工程原權威保留。新增連結及git diff --check驗證通過。上述為前次研究結論；後續S1／S2已獲授權，實作及定點證據見下節。


<a id="s12-implementation"></a>
## S1／S2 正式施工與定點驗收（2027-01-01）

施工基準為外審A的 `9a655a7`；五線使用共用正式框架及領域權威，main限定本批差異，**本節為S1/S2歷史施工證據：當時S3、部署及正式結案均未授權；23:24後S3已授權，詳本文件S3統合驗收**。現有正式資產與數值不重製、不重跑158玩法或200關整套測驗。

| 線 | 共用程式及實際接入 | 定點實證 |
|---|---|---|
| A | `tasks/domain.mjs`、`exploration/workshop.mjs`、`task-guidance.mjs`、原地圖移動器；已承接自動入列／永久完成移除、明確加入待承接、實際同NPC支點識別、常駐與展開同源、一次性臨時地點、手動接管保留行動，任務總覽保留選擇狀態。 | Chromium 1280×900實際跨院找發布者、開場仍需承接對話；同NPC兩合法點可選、不錯開問答而是指定劇情，展開只有一套清單；實際指定Q只有一個「開始問答」，確認前未啟動或扣額，確認後payload為q；角色競賽捷徑傳送主城、手動移動中斷，常駐臨時行動點一下恢復，進館自動開啟三區競賽選單且未消耗機會。另實際兩院研習從規劃走路、入場、播放、結算、移動下一院、終點摘要2/2。 |
| B | `study-solver.mjs`、`study-planner.mjs`、worker、`study-itinerary.mjs`、正式活動及研習演出接線；以LP對偶下界與整數完備搜尋取得真最少次數（不截斷100），行程確認上限當前可用額度、每段分批1～10次，原子鎖定和逐批結算，恢復待主動續行；顯示保證成長、實際大成功及達標。 | 31/31相關測試含原權威及休眠；Chromium390×844獨立Worker＋IndexedDB、兩院兩次真5秒演出，自動返回／摘要、100→98、無正式DB；A另測真實導航。整數安全界限缺口10^12，超出明確報無法求解而非虛稱最短。 |
| C | `sphere.mjs`、`sphere-view.mjs`、`scene-surface.mjs/css`、劇情場景與共用frame；168景的等比焦距滿版投影、規定視角限制；WebGL首次實際渲染才就緒，失敗自動顯示已解碼原圖contain，不提供玩家切模式／原圖／回正鈕，不使用CPU投影。 | 168景×六視口數學投影檢查；Chromium六視口真WebGL及強制失敗的原圖備援、拖曳／方向鍵、Context loss、延遲資源卸載、兩資產均不可用仍允許返回；競賽館正式隔離場景活動進出，桌機及直向全視窗，返回radial(1330,414,down)。 |
| D | `activity-view.mjs`、`live-authority.mjs`、`activities.mjs`、角色介面；競賽依資格三區、能力未達禁止開始與扣券，真成果一次性、同一競賽選單、能力不足只從詳細需求帶入研習草案；精確支點與成果回呼、校外合法下一關及免費重試。 | 13項能力不足守門、Q及資格門檻，跨05:00校外即時資格；實際競賽完整結算兩次（水準與名次依既有權威），冠軍金25,600與指定兩材各800僅一次；13項不足不扣券，學術辯論目標24次共3段、技能01A II階差額27次1段實際預填。 |
| E | 正式frame、quota、文字院別選院grid、工作室分離選擇與遊玩；無打字搜尋、主城獨立、常駐／展開沒有第三態、原操作位置額度不足可得MM:SS，正式與測試工具隔離。自動研習不加固定淡出等待，正常轉場仍可取消。 | 六種Chromium視口（1280×900、1440×900、390×844、844×390、320×720、1024×360）；世界grid分別7、7、3、6、2、8欄，40院與主城可直接點擊、無橫溢／JS錯誤，選盤實際挂載、返回清理；快轉場定點驗證舊世代commit拒絕、正常轉場仍保留。 |

### 正式狀態、獨立複核及邊界

- 存檔schema 2→3：`collections.actions`（stable sequence、selected精確key）、`studyPlan`、`studySummary`；既有已承接未完成進度入列、明確舊追蹤保留、不重複發獎；臨時導航不入檔。v1舊整數和生產分子轉為四分之一，v2維持精確材料值。實際Chromium IndexedDB v1與v2遷移驗收14+2800000/3600000→14.75及新分子400000；非法rank/item、跨命名空間及偽造資料拒絕，不改版本序號。操作憑AB原子交易／fence／時間權威，不新增資料來源。
- 獨立唯讀複核另外發現：臨時點無活動時應抵達即清除；活動返回呈現就緒才可開研習／下個目標；研習視窗即時額度與推薦更新及worker銷毀；角色精確任務捷徑須覆蓋隱藏該目標的篩選；角色直接前往競賽須抵達後進選單；換檔／重置／接管時以fence取消舊意圖與獎勵，不將匯入完成任務當新獲得。施工線已修正；鎖定研習及交易仍按既有合法恢復。
- 核心回歸59/59（授權範圍內的kernel、migration、acquisition、contest、study-plan、task、exploration、P2、P4、sphere測試）。本次各線定點證據覆蓋六個視口，不代表所有活動每一視口都完整通關；未取得實體裝置或Safari，不重跑既有大型效能／全遊戲驗收。跨線共同實玩、長時間效能及完整公開入口讀回由S3後續授權。
- 實證索引：[核心測試記錄](S12-evidence/core-tests.log)、[A同NPC支點](S12-evidence/A-parallel.webp)、[A暫停續行](S12-evidence/A-temporary-paused.webp)、[A直接競賽](S12-evidence/A-direct-contest.webp)、[A問答確認](S12-evidence/A-quiz-confirm.webp)、[A研習規劃](S12-evidence/A-study-draft.webp)、[A研習摘要](S12-evidence/A-study-summary.webp)、[C投影](S12-evidence/C-scene.json)、[C實際場景](S12-evidence/C-live.json)、[C異常與取消](S12-evidence/C-edge.json)、[D競賽獎勵](S12-evidence/D-contest.json)、[D資格不足](S12-evidence/D-insufficient.json)、[D角色精確目標](S12-evidence/D-role.json)、[E六視口](S12-evidence/E-ui.json)、[E轉場](S12-evidence/E-fast.json)。其餘同目錄實際截圖為代表驗收證據，不納入公開資產。
- 正式公式、既有正式美術／音訊與資料索引不變，唯不足競賽的新守門、場景兩級呈現與本次UI/UX正式裁決已承接。S1/S2完成當時的前版公開來源5c6967b、gh-pages 3edc540；其後S3外部複核A−授權整合、修正及發布，正式P5結案仍須外審與實玩。


<a id="s3-integration"></a>
## S3共同整合驗收與修正

基準 `edae325cae82bd0fd611434f046d79a08cceed1a`，外部A−，使用者23:24授權。四線平行，其中B依原共用權威拆分任務操作、活動及存檔實證；協調主線負責限定作用域、共用接口、獨立複核及發布。**不進後續C2/C3/D-03/U/E/F或問答品質研究、不增加正式美工、正式內容與題庫、不重跑158／200全套。**

### 數學、45次真實研習與長程驗收
- 正式求解器與原獨立驗證交叉：540小規模BFS、1300接近百點的案例（獨立SciPy/HiGHS MILP 1300/1300，另原精確搜索交叉）、58高門檻案例全部相符；核對整數見證、單／雙／四軸及超百點精確最少次數，不把額度上限當數學答案。詳[A原始驗證](S3-evidence/A-exact.json)及[A獨立MILP](S3-evidence/A-milp.json)。原數學契約不改。正式原生Worker實際冷啟動2,300.3ms，同一Worker在加入、移除、編輯保證成長五次暖計算37.0／52.1／33.3／53.5／75.6ms；推薦精確排序及已被安排涵蓋目標移除／恢復均正確。這是Chromium觀測、末段有另一測試瀏覽器啟動，非真機保證；見[A Worker實際效能](S3-evidence/A-worker-perf.json)。
- 實際Chromium三院45次之完整行程：01數學、25資訊、02天文各15（10＋5批）、六個不同鎖定ID。全程真5秒演出，連同UI、載入、等待、移動共375.772秒；初始代表性十軸40，研習額度原99→正式自然恢復1→扣45→55，沒有其他額度扣除。大成功4次，實際增量為推理99、感知65、操控16、構造0、轉化0、生命0、精神0、時序49、協調0、策略16（總245＝5×49），最後仍在天文bg-02-01；本案初始門檻已達故無新增門檻，另作零起點補驗：實際14次（10+4）同院行程111.063秒，跨批不同鎖定ID但保留同Canvas、原音軌與圖片資源，播放位置跨界增加1.030秒／實際間隔0.825秒，城市BGM暫停、ambient關閉，音樂來源僅1；實際成長推理42／感知14／時序14，達01A-1及07A-1技能任務門檻而非習得，成果十軸與名稱可見。音訊管理僅一AudioContext，結束只城市兩個owner、快取51.70MB、無錯誤。見[A跨批音樂](S3-evidence/A-audio14.json)。當中大成功仍完整執行原訂次數。詳[A長程原始紀錄](S3-evidence/A-long-study.json)與[A成果畫面](S3-evidence/A-long-summary.webp)。
- 研習規劃改善實際可用性：原80列推薦及草稿同列靠後，須長捲；改可獨立捲動推薦、直接可見草稿及確認，桌機雙欄、手機直向優先草稿，緊湊橫向。保證成長與實際成長不混用，達標不是習得。另修正同院跨批不必退出重進、BGM重啟，及強制恢復過早點擊引發兩份decode、首個ready懸置的競態（前次並未發現）；背景未鎖批不得偷扣，行程保留明確可續。實際手動暫停後點行動續行、2次已鎖批重載保持同ID/結果/預扣、完整重播≥10秒後剩餘暫停、取消未開始1次、已完成2/3；摘要跨重載保留，各十軸、再次Esc只確認一次消失。修正程式卸載不得自動消耗未讀成果、以及跨休眠守門未實際提交時不可隱藏摘要。見[A恢復與取消](S3-evidence/A-recovery.json)。
- 測試中心既有「學院研習」直接開真正共用研習規劃（20點，可由測試工具設定），不增入口；正式研習場景也可直接規劃，動畫仍原權威。

### 跨系統、交易與存檔
| 目的 | 實際操作／證明 |
|---|---|
| 多任務及精確支點 | 02D→01A→01D實際NPC承接，保存加入序與目前行動優先；常駐/展開同一份清單，範圍／線索不洩露坐標。Q一次確認，成功直接選N；N不再確認，完成直接前往領物，原故事額度各一次，領物免費。見[B實際三任務](S3-evidence/B-actions.json)。 |
| 臨時目的 | 修正舊實作把臨時目標塞在行動清單；獨立小窗僅顯具名目的地，手動移動停止，點小窗續行、替換、×及抵達清除，無任務時不顯行動或展開，session-only。角色競賽捷徑跨院實走入館直接三區，不扣票。 |
| Q/C/N/B | Q真0/10失敗不扣→直接重新開始新鎖定→10題通過扣1，成果合法C範圍移動去天文NPC，單一確認及真盤通過扣1；同NPC選定Q/N不錯選，N直接開始。兩個B任務合法進入，第一個中斷免費，第二實戰擊殺同步發兩枚碎片、同一成果列出且返回無第二獎勵。見[B問答/挑戰](S3-evidence/B-QC.log)、[同步戰鬥](S3-evidence/B-sync-quests.json)。 |
| 競賽／校外 | 13種不足守門不扣機會，詳情研習方案24次；兩個合格競賽實際連續在同館結算兩次不重走、已用0/1及各自獎勵正確。實際校外第1關真1倍通過扣每日一次，直接啟動第2關未再扣；第200關合法測試配置失敗後免費直接重試、每日10次守門。非200全部重打。 |
| 正式/測試保存 | v1/v2→v3 IndexedDB實際14.75及分子400000，非法rank/item/跨庫/偽造拒絕；桌機及390直向正式非鎖定流程、性別、匯出/匯入/損壞/重置/重載及備份；正式30分鐘離線鎖定研習強制回復（轉場修正後通過），72h+保留離開時資源、額度、Q與鎖ID、無整段補發，合法重新播放一次。writer接管、舊writer拒寫、故障注入、回執防重由實際IndexedDB工程測試支持。 |
| 指定試玩隔離 | 實際19卡、5分類，#study規劃起點、2次鎖定中重置、舊DB刪除、不殘留、音量偏好保留；套用能力120、初始5點、1秒後正常恢復至6；重新載入只保留合法測試設定；保存情境實際走路後精確位置恢復、一般會話清理、無正式DB。延遲真實素材切換及載入時重置，舊畫面及音訊不殘留。詳[P4重點回歸](S3-evidence/P4-study-reset.json)。 |

### 視覺與生命週期
- 正式168景同一投影、六視口幾何及代表性實際WebGL、比例靜態備援；無CPU投影、非「原圖」模式切換。真實背景首幀期間只計前景等待，隱藏時停止繪製；回前景+旋轉重新繪圖。AVG原場景失去WebGL立即使用靜態圖，正常敘事操作/返回不受阻。
- 真實Chromium循環12次＋背景測試共13個GL context；13/13 release、26/26 texture刪除、13/13 buffer/program釋放、26/26 shader刪除；RAF、計時器、ResizeObserver、Canvas皆回0，監聽回基線2。模擬隱藏12.4秒未假ready/誤降級，回前景旋轉正常。見[生命週期](S3-evidence/D-scene-lifecycle.json)、[AVG](S3-evidence/D-story-lifecycle.json)。此為Chromium模擬 visibility，不冒稱真手機鎖屏。
- 世界文字網格原正式轉接外層flex造成一欄，S3以相同實際畫面發現修正至合宜欄數，40院固定自然名及主城獨立一擊；[實際修正前](S3-evidence/C-world-before.webp)、[實際修正後](S3-evidence/C-world-after.webp)。清除重複金錢標題、研習成果錯用取得能力標題、獨立臨時目的、萬道廣場內部佈局名，並保持角色及任務條件、正式內容可用性與線索分離。六視口真實探索（1280×900、1440×900、390×844、320×720、844×390、1024×360）網格分別7/7/3/2/6/8欄，院名按鈕48px、scrollWidth=clientWidth、HUD切換及任務院別/展開/捲動跨角色切換保存，真實點院40及回主城；第一輪最後續測誤點已選的disabled推理選項，未完成的是測試步驟、非功能；修正腳本後六種規劃和工作室實際盤面續測全通過，選擇器退出釋放、頂部控制不壓盤、無程式錯誤或頁面外捲動。短橫向既有挑戰下方可合法內捲，未聲稱所有158版同時滿版。見[C六視口探索](S3-evidence/C-six-viewports.json)、[C規劃及玩法補測](S3-evidence/C-planner-and-interaction.json)。

### 五批與16條共通原則橫向核對

五批：①常駐行動與獨立臨時目的地，②研習規劃與真實行程，③滿版場景兩級備援，④目的導向活動與資格守門，⑤自然名稱網格、額度與必要資訊。對照前述各線的實際證據；不以「S1/S2已完成」或DOM存在為驗收結論。

| 第十三章16條正式原則（依原次序） | 實際觀察及適用界線 |
|---|---|
| 1 玩家目的優先 | 研習按目的與能力規劃；角色技能捷徑精確階、競賽從角色直接導航。 |
| 2 畫面主體優先 | HUD透明區不攔點、行動窗內捲與整體HUD可隱藏；環景滿版、戶外HUD隱藏、工作室選擇與真實盤面分離。 |
| 3 清單只顯必要資訊 | 40院純名稱（主城獨立），行動區只名稱／目標／進度與執行，詳細資料按需；競賽三區、額度和合法條件原位。 |
| 4 延續已表達意圖 | 實際Q/N/B同NPC精確支點、角色競賽入館即開選單、手動中斷後點常駐/臨時小窗續行，任務院別與篩選/展開/捲動保存。 |
| 5 無實際需求的控制不顯示 | 無原圖/回正/倍速、正式選院無圖片、無第三收合態、不擴設管理工具；重要音量、合法返回保留。 |
| 6 跨系統捷徑不增加原負擔 | 角色技能定位精確階、欠缺能力詳情直接進唯一研習規劃，角色競賽合法跨院尋路。 |
| 7 優先共用既有介面 | 單一正式frame、同清單移到展開窗；Q/C/N/B沿用真實核心；單一正式時間/存檔交易，場景及研習規劃同源。 |
| 8 同類按鈕一致 | 返回/確認/關閉/音量一致，研習成果不再用取得能力標題；保留不同玩法適合的控制。 |
| 9 不為低頻要求增加高頻負擔 | 無手動管理追蹤或臨時導航清單、無常駐多餘恢復時間，成果合併；工程工具只在測試入口。 |
| 10 合理自動處理不額外決定 | 選定跨院及任務直接續行，研習多院/同院分批無二次確認；保留玩家選具體新任務/競賽/下一關。 |
| 11 只必要確認 | Q/C/B一次、N直接、競賽結果返選賽、校外成功下一關/失敗重試；不可逆存檔替換仍二次確認、既鎖研習強制恢復。 |
| 12 一般選擇不用工具式搜尋 | 40院自然名網格、任務依院別/狀態/類型，研究素材工作室可留高密度檢索；未施工館舍不套新功能。 |
| 13 無程式代號或開發術語 | 萬道廣場自然名稱、不顯固定一倍速、去重金錢；保留能力/額度/未配置內容明確真相。測試專用資訊有獨立工具。 |
| 14 手機驗實際品質 | 六視口真操作、拖曳/內捲、48px選院及觸控；實際390×844正式保存、Q/C/B與競賽代表性操作；實體手機/Safari未取得。 |
| 15 簡化但不限制自由 | 多已承接任務保留、並列合法支點、行程可中斷/續行/取消剩餘，臨時目標可替換；原玩法成功規則及不可跳過研習未改。 |
| 16 點擊須必要而非形式數量 | Q題數/通關、C版本玩法、B目的及必要開始規則；N直接，完成一次性，仍保留實質玩家選擇和解說。首次教學正式內容及時機未授權，不冒稱已完成。 |

補充第五批：能力新達標只在該活動成果、額度原位MM:SS、一般選擇無文字搜尋、必要規則簡短，正式首次引導與開場內容另待授權。

**前次額外UX八類核對**：HUD透明區及按鈕命中／場景不必要控制／原位額度不足／玩法選擇與盤面分離／總覽保存選擇與捲動／自然文字及去除重複金錢／活動簡明規則／正式選擇無搜尋。各項採正式C／D實測與已保留之對照畫面；未施工C2/C3的館舍不變，工程素材檢索仍屬工作室。未以本批重新製作任何正式內容。

### 獨立效能對照

前版P5相容源碼16c6984（公開5c6967b後僅研究文件）與S3當前程式、共用同一正式資產，在其他瀏覽器全關後分離新context，以同一合法學院入口、1.4秒準備及4秒idle／同路徑真實移動4秒序列測量。數值為p50/p95/>50ms長幀**數量**（單位ms、ms、幀；以4秒樣本計），不是FPS或真機硬體保證：

| 視口 | P5 idle → S3 idle | P5 move → S3 move |
|---|---|---|
| 1280×900 | 16.7/33.4/2 → 16.7/50/7 | 16.7/50/5 → 16.7/33.4/3 |
| 1440×900 | 16.7/33.4/2 → 16.7/33.4/4 | 16.7/50/7 → 33.3/66.6/10 |
| 390×844 | 16.7/16.8/3 → 16.7/33.2/3 | 16.7/16.8/1 → 16.7/16.8/3 |
| 844×390 | 16.7/16.8/4 → 16.7/33.4/7 | 16.7/33.4/4 → 16.7/33.4/2 |
| 320×720 | 16.7/16.8/3 → 16.7/16.8/3 | 16.7/16.8/1 → 16.7/33.4/5 |
| 1024×360 | 16.7/16.8/4 → 16.7/33.4/5 | 16.7/33.3/3 → 16.7/33.3/4 |

1440與320疑似移動退化針對性反向順序各一次：1440為33.3/66.7/9→33.3/50.1/7，320為16.7/33.2/3→16.7/16.8/2，先前劣化未再重現。其餘中位數穩定，p95有混合掉幀與軟體繪圖/主機負載波動。**不宣稱全面更快，只在該同環境短時樣本未發現可重現持續劣化**；未驗Safari/真機、長時間實際電池、溫度或OS RSS。

初始教材源碼／實際網路相同運作條件，S3增加69,899 bytes（1280總10,240,546→10,310,445；載圖29均相同），沒有預載任何環景、研習影格或Worker；正式世界/美術無異動。實際臨時目的地列、HUD更新4s約9–13 childList變化，不逐幀重建。12/12案例0 JS／HTTP錯誤、無頁面外捲，釋放後frame/Canvas/暫時DB/audio owner均0；共用音訊解碼cache仍保留28,224,000 bytes（不冒稱為零），單一AudioContext無殘留owner。WebGL、音訊及研習長程的真實釋放證據見各線。
- 原始： [六視口配對](S3-evidence/D-performance.json)、[1440反向](S3-evidence/D-performance-1440-reverse.json)、[320反向](S3-evidence/D-performance-320-reverse.json)。

必要核心回歸83/83（共用時間/交易、遷移、任務、研習、競賽、場景、玩法接線、保存與音訊底座），0失敗。詳[原始測試](S3-evidence/core-tests.log)，只測授權影響域與既有底座，不是158版及200關全量重跑。


大量行動清單另用隔離工程合成資料（120個真實取得目標I階、共用已驗收Q樣本與合法NPC，domain.accept 120次及validateDState，不屬正式內容或公開情境）：同正式frame/workshop實裝三視口1280×900／390×844／844×390皆120列，合法內部捲到底，無橫溢/JS錯誤。mount 832ms；展開、捲動、截圖總牆鐘1511／240／344ms（非CPU/FPS）；最後1列實際點選精確Q一次確認778ms，未開始、故事100且已承接120維持。見[120任務隔離壓力實證](S3-evidence/D-120-action-stress.json)。真正正式任務未量產，不用此合成資料冒稱120正式玩家任務通關。

B追加手機390×844實測：合法指定普能力39→角色技能I不足→詳情進精確1次研習草案→實際合法傳送、步行、入景且完整5秒演出→研習成果十軸與「技能任務門檻：折線截擊Ⅰ階」→玩家確認→返回角色完全相符的目標，01A-1變為available（尚未習得）。選單正式名稱「跨院傳送」而非暗示不存在的世界地圖。0頁面錯誤。[角色與達標實測](S3-evidence/B-role-achievement.json)。

獨立唯讀複核逐條對照證據、正式權威界線、導航世代、過期回呼、隔離、10軸研習成果確認及從鎖定回復；發現成果關閉誤消耗/同步throw、隱藏未鎖批不應偷偷開始、16正式條文排列及短視口測試誤點等已修正。效果表兩種疑似下降按反向順序複測未重現。最終結論：**內部獨立複核通過，無須阻擋發布之未解決程式問題**；不替代ChatGPT外部複核、使用者實玩和真機驗收。


### 正式測試中心建置、發布及公開讀回

- S3程式與工程證據來源main `fde5b9f75b921c9b9ec91f7cbbd8a9fad5f773b9`（119/119變更檔遠端讀回SHA一致；正式assets/world樹完全相同），使用既有stage CONTEST乾淨來源依正式白名單建置。稀疏checkout缺少既有研究建置依賴時只補齊同SHA檔案，未更改或重跑正式戰鬥研究；正式quick-profile及visual-observation projection檢查通過。
- 建置1061檔，test 1060檔，發布149,818,766 bytes；相對原gh-pages 1053檔增加8檔，35檔變更／1026相同／0刪除，無正式入口、研究證據或工程fixtures。固定main按需原資源2822項、203,077,194 bytes（非首下載），正式manifest4204項／474,223,299 bytes保持。見[實際build](S3-evidence/build.log)；[乾淨建置19入口](S3-evidence/build-routes.json)全部通過。
- gh-pages `d277e6de787137352ef945cc16bd5c2f27c3ab92`（parent 3edc540），Pages deployment run [53161027942](https://github.com/franksky1207/wandao-stories/actions/runs/53161027942) completed success。1061/1061完整遠端tree檔名及Git blob精確一致。
- 實際公開網址讀回source `fde5b9f75b921c9b9ec91f7cbbd8a9fad5f773b9`：[新版測試中心](https://franksky1207.github.io/wandao-stories/test/?v=fde5b9f)。37/37公開HTTP200及檔案SHA與建置完全一致（全部35變更檔加必要入口與靜態素材），另固定main raw環景與研習影格2/2實際SHA一致。[公開HTTP/SHA](S3-evidence/public-hashes.json)；[固定來源抽驗](S3-evidence/public-pinned.json)。
- 公開Chromium桌機實際19/19功能入口、5分類、原13功能hash相容、工作室真實操作、音訊試聽、紀事錄頁及測試工具reset等，0 JS/HTTP錯誤；正式存檔未建、普通情境DB清理、專門保存獨立保留。[公開路由實證](S3-evidence/public-routes.json)。
- 實際公開390×844「學院研習」開規劃，選數學／天文各1，確認後合法跨院、2次真5秒演出和結算，完成總耗時38.571秒。初始20，扣2、自然恢復1，最終19，實際增加推理3、感知4、操控1、時序2，結束天文bg-02-01，單一隔離DB與無JS/HTTP。見[公開研習讀回](S3-evidence/public-study.json)、[行程畫面](S3-evidence/public-study-draft.webp)、[成果畫面](S3-evidence/public-study-result.webp)。
- 公開「任務追蹤與取得」1280×900真實操作：02出發→數學NPC經對話承接、同NPC精確Q單一確認，實際0/10失敗不扣、按重新挑戰新鎖、通過扣1；成果選合法C範圍前往天文，用原地圖星環觀測員進C並一次確認、真實盤通過扣1，未提前自動完成N或取得技能。見[公開Q/C](S3-evidence/public-QC.log)。公開初次工程讀回腳本曾因根頁轉址至web/development-center的相對模組URL、代理連線配置錯誤而停止，修正**測試腳本**後實際重驗通過，非正式功能、資源缺失或Pages部署失敗，不須重建網站。
- 公開後僅更新本發布證據、承接文件與公開驗收腳本，不改發布來源程式，不重部署。正式入口未對外發布，P5仍等待ChatGPT外部複核及使用者遊玩採納。

### 使用者實玩清單（直接到既有隔離情境）

1. [學院研習](https://franksky1207.github.io/wandao-stories/test/?v=fde5b9f#study)（手機直向）：進入直接開研習規劃，點「依能力研習」，數學學院「加入 1 次」、點感知再天文學院「加入 1 次」→「確認並開始研習（2 次）」，觀察不需逐院再次點擊，結束最後院、十軸成果及真實額度。
2. [任務追蹤與取得](https://franksky1207.github.io/wandao-stories/test/?v=fde5b9f#progression)（桌機或手機）：初始數學院任務總覽，折線截擊I「前往發布人物」，抵達巡訪導覽員→「繼續」承接。常駐點「聽取調查緣由」直接進劇情；或「核對數量」只一次開始問答，失敗可直接重試，成功看後續合法節點。行動仍可手動中斷並在常駐直接續走。
3. [校內競賽](https://franksky1207.github.io/wandao-stories/test/?v=fde5b9f#contest)（手機或桌機）：初始合格，選「學術辯論大賽」→「參加競賽」→結果確認回同選單，已參移區。要看不足守門可由「測試」設定十項初始能力0→套用後全部能力不足，選學術辯論詳情→規劃研習。
4. [自由探索](https://franksky1207.github.io/wandao-stories/test/?v=fde5b9f#exploration)（手機橫向）：選單→「跨院傳送」→直接點天文學院；可從所在地圖點場景入口前往，進場景時戶外HUD隱藏、拖曳環景，返回自然恢復。不用輸入搜尋或二次傳送確認。若只看環景，從學院研習入口「關閉」規劃後直接拖曳數學研習場景。
5. [校外戰鬥日常](https://franksky1207.github.io/wandao-stories/test/?v=fde5b9f#off-campus)（桌機）：預設十種I階技能合法初態，開始第一關；勝利結果「挑戰下一關」不重走館舍。失敗者可免費重試，既有戰鬥規則維持。可略過，工程端已做真1倍通關及代表性失敗驗收。

一般測試重新整理回合法情境起點，只有[保存、離線與恢復](https://franksky1207.github.io/wandao-stories/test/?v=fde5b9f#save-recovery)獨立保存；不要求使用者重複工程大批測試。

<a id="p5-visual-repair"></a>
## P5補強｜視覺空間、全螢幕及測試中心整合（2027-01-02）

基準main `8c38e2d`，先前公開來源 `fde5b9f`。使用者iPhone Safari實玩發現常駐行動占幅過大、AVG小型正方形構圖、競賽主畫面太小及留白；六線授權僅視覺、既有玩法布局、Fullscreen/PWA與入口整併，不重新平衡、生成美術或提前U等後續批次。**美術是主體，UI配合美術及玩法**。手機直向優先，橫向與桌機各自構圖；實際主圖、人物、盤面、有效視口而非容器尺寸是證據。共用正式規則見[第十三章](../../關卡設計再思考.md#immersive-ui)。

### A～D 實際視覺比較及修正

各線依實際現行程式及同情境Chromium原始圖作前後對照（1280×900、1440×900、390×844、320×720、844×390、1024×360；A另390×680近似較短Safari有效視口，均非實體手機）。研究圖以原尺寸不縮放前後並排，標頭在畫面外，無生成新美術。以下尺寸輔助判斷，並非僵化占幅標準。

| 線別／主要修正 | 真實畫面與操作結果 |
|---|---|
| A 戶外 | 收斂常駐卡與單獨執行按鈕為可點整列；單項維持原完整展開但相鄰控制，不新增模式。多合法分支使用既有完整選擇，禁止自動選錯支點；全域HUD隱藏、五項常駐資源、排序、精確尋路及獨立臨時目的地保留。390×844單研習常駐247×150→164×50（寬63%→42%、高17.8%→5.9%）；390×680高22.1%→7.4%。3項、10項及120項對照，390×844十／大量清單247×228→164×205，完整可視2→4列，120全保留且內捲至最後；短橫、桌機皆測實際清單。HUD頂部位置、資源、捷徑結束y157→105（390）、y117→57（844），桌機y74→57。實際點單一研習鎖4次扣100→96、合法Q選擇一次確認尚未扣、多合法分支選N直接開始、120項選最後合法目標（隔離合成、非正式任務量產）、暫時目的地續行替換取消；通知移至不遮蓋清單，獨立臨時目的地全名及狀態清楚。33組匹配前後幾何與操作0頁面外溢／JS。 [幾何](P5-visual-evidence/A-geometry.json)、[真操作](P5-visual-evidence/A-operations.json)、[直向常駐](P5-visual-evidence/A-action-390x844.webp)、[短手機](P5-visual-evidence/A-action-390x680.webp)、[120項](P5-visual-evidence/A-many120-390x844.webp)、[通知](P5-visual-evidence/A-notice-final.webp)。 |
| B AVG／一般NPC | 真正重新構圖而非放大合成方圖：既有球面投影填滿有效視口，依透明邊界保完整人物等比例（實際角色長寬比誤差≤2%）；必要資訊浮層、說話者及對話精簡且可讀，原劇情、音訊、任務結算不變。390×844舊279×279（畫面約24%）→真實環景填幅，人物盒高162→558，對話盒264→149，實拍可見背景與全身、非單指容器面積。1024×360舊主圖約96²，改為滿幅球面與人物、底部對話。NPC隔離角色若無正式圖不任意指派；一般NPC對話依實際角色畫面位置避開重要人物，必要時置頂暫隱戶外HUD、離開恢復，六視口目標重疊0。修正暫停地圖旋轉時Canvas被重設變黑（只重繪，不恢復模擬/尋路），獨立複核發現快速退出防重，恢復原run守門並加本地按鈕pending，雙擊一次、故障可重試實測。實際單／雙人18圖、真實敘事完成原子結算及測試無JS錯誤；正式靜態備援、角色比例及資源生命週期仍有效。 [AVG直向](P5-visual-evidence/B-avg-390x844.webp)、[橫向](P5-visual-evidence/B-avg-844x390.webp)、[NPC直向](P5-visual-evidence/B-npc-390x844.webp)、[六視口避遮](P5-visual-evidence/B-npc-adaptive.json)、[退出防重](P5-visual-evidence/B-exit-guard.json)。 |
| C 競賽與研習 | 保留正式1:1源圖及雙方人物，不增加第二Canvas或美術請求；移除錯誤3:2框與重複大容器，標題、輪次、能力及結果鄰近畫面、橫向並排，方形長寬限制導致外側合理留白不強裁。競賽主圖390由241→374（面積約+141%），桌機610→834，短橫248→294；研習390維持374已接近寬度上限，桌機711.5→834，短橫208→294，必要三軸及進度緊鄰，全部十軸保留規劃與成果。最終六視口兩者主圖邊長834／834／374／324／304／294（依1280、1440、390、844、320、1024順序），實拍場景與角色完整。規劃十軸緊湊、推薦/能力選院及行程區內捲，底部實際確認全露出，末項有操作空間；成果通知改緊湊覆蓋實際返回場景，十軸/達門檻/確認不省略。真實競賽冠軍結算金25,600及兩材各800、Q72.6699、同館確認；3次連續研習真15秒與追加1次成果驗證，實際扣額/成果/原音訊不變。 [競賽直向](P5-visual-evidence/C-contest-playing-390x844.webp)、[研習直向](P5-visual-evidence/C-study-playing-390x844.webp)、[規劃](P5-visual-evidence/C-study-draft-390x844.webp)、[成果](P5-visual-evidence/C-study-result-390x844.webp)、[競賽結果](P5-visual-evidence/C-after-contest.json)、[研習驗收](P5-visual-evidence/C-after-study.json)、[規劃旋轉](P5-visual-evidence/C-planner-final.json)、[成果六視口](P5-visual-evidence/C-result-final.json)。 |
| D 玩法橫向 | 問答題目及選項清晰放大，正／誤顏色恢復，下一題與答案區鄰接；不更改抽題/時間/成功條件。代表三種實際挑戰燈陣、泡泡、雙流，不改盤面及正確判定；短橫規則獨立內捲、盤面及必要控件優先，移暫時離開到頂部，844×390與1024×360燈陣主及目標各4×4皆完整可見，實際盤面220²/190²；泡泡原14:15比例主圖及角度／發射皆可立即操作，手機試過更大垂直排但遮發射，明確退回可同時操作的並排配置。雙流維持原700:398及主控制、次要規則合法內捲。三種實際操作（燈格→操作1、泡泡角1°→實際發射/供球2→1、雙流放出一拍），非假回呼。方形戰鬥畫面保留原幅不拉伸，校外1440由655→754.5、390由362→366、844由278→317、1024由248→287，必要HP/目標/成果鄰接。代表任務戰鬥真結算，實際校外第1關演出及六視口、館舍滿幅環景皆正常；館舍/住宅/學院環景沿S3共用投影，F真切換住宅與館舍；不改已正確畫面。角色、任務及共用資訊視窗維持可讀內捲，既有合理內容寬度及窗型保留。未重驗全部158/200。 [問答](P5-visual-evidence/D-quiz-review-390x844.webp)、[短橫燈陣](P5-visual-evidence/D-challenge-lamp-1024x360.webp)、[泡泡](P5-visual-evidence/D-challenge-bubble-320x720.webp)、[雙流](P5-visual-evidence/D-challenge-flow-390x844.webp)、[校外](P5-visual-evidence/D-battle-844x390.webp)、[任務戰鬥](P5-visual-evidence/D-task-battle-390x844.webp)、[館舍](P5-visual-evidence/D-hall-390x844.webp)、[真泡泡操作](P5-visual-evidence/D-bubble-operation.webp)、[最後盤面資料](P5-visual-evidence/D-challenge-final.json)、[戰鬥資料](P5-visual-evidence/D-battle-final.json)。 |

共用框架保留原真實權威、畫面切換及唯一音訊所有權，以類型專屬布局處理不同構圖。未重製原圖、增減任何正式技能數值、戰鬥數值、任務/額度/經濟、人物比例設定、景點或素材索引。技術安裝圖示僅由既有512入口圖縮圖，見E。獨立程式複核發現B快速退出缺口；獨立視覺工作者直接檢視原始前後圖，發現短橫/窄屏挑戰主要操作遮擋及HUD提示重疊；皆定點修正、再以真操作與實圖複核。方形來源的合理留白不是未完成，不用任意拉伸或裁人物取得表面滿版。

### E｜全螢幕與測試中心獨立視窗

查閱日期：2027-01-02（臺灣）；工程基準 main 8c38e2d；Chromium 151.0.7922.34 實際本機隔離瀏覽器。未登入、安裝、接入正式遊戲、未建立 Service Worker。以下區分官方能力、工程檢查與裝置實測。

## 平台與必要取捨
- [WHATWG Fullscreen API](https://fullscreen.spec.whatwg.org/) 定義 fullscreenEnabled、fullscreenElement、requestFullscreen、exitFullscreen 與 transient user activation；Permissions Policy 可能禁止整個頁面／iframe，所以瀏覽器品牌支援不保證當前頁可用。採實際 document.fullscreenEnabled===true、目標可連結、標準 enter/exit 方法、當前 fullscreen element ownership；直接同步點擊呼叫後驗證狀態，不用 viewport 尺寸或 UA 假裝全螢幕。若請求拒絕，該會話隱藏失效入口一次說明（正常沉浸框架仍可用）；絕不退出其他元素的全螢幕。
- [Apple Safari 16.4 官方 release notes](https://developer.apple.com/documentation/safari-release-notes/safari-16_4-release-notes) 明示不帶前綴的 Fullscreen API 是 macOS 和 iPadOS；非 iPhone 任意 DOM 全螢幕承諾。[WebKit 官方問題 #206854](https://www2.webkit.org/show_bug.cgi?id=206854) 截至查閱仍 NEW（2026-10-24 iPhone 27.0 報告 #328773 被併為重複）；[Safari 26.4 官方技術更新](https://webkit.org/blog/17862/webkit-features-for-safari-26-4/) 仍有硬體鍵盤接脫時 fullscreen 的修正，故不把「iPhone」硬編為永遠 false，也不將此修正推論為任意 iPhone 元素全面支援。iPhone Safari 影片全螢幕不可套到 Canvas 或遊戲框架；iPadOS/Safari、mac Chrome、Windows Chrome/Edge、Android Chromium 經標準能力判斷可選擇真正全螢幕，仍需使用者點擊及允許；未使用已退役前綴或試圖繞過 iPhone 限制。iPhone 的「加入主畫面／Open as Web App」是不同的 standalone 視窗模式，不等於系統層任意 DOM fullscreen，狀態列或 Home indicator 仍可能可見。[Apple iOS 26 官方操作方式](https://support.apple.com/en-az/guide/iphone/iphea86e5236/26/ios/26) 由 Safari 分享功能手動加入，網站不代裝。
- [WebKit iOS/iPadOS 16.4 Home Screen](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/)：manifest standalone 可在加入主畫面時提供 app-like 模式；[WebKit 17.0](https://webkit.org/blog/14445/)：macOS Safari 網站可加入 Dock；[Microsoft Edge 官方最佳實務](https://learn.microsoft.com/en-us/microsoft-edge/progressive-web-apps/how-to/best-practices) 描述 standalone 視窗與瀏覽器安裝機制；[Chrome Developers Android 2023](https://developer.chrome.com/blog/whats-new-in-web-on-android-io2023) 安裝不再一律需 SW fetch handler，不能據此承諾所有 Chrome 版本一定主動推廣安裝、離線或同資料。使用者仍可依各瀏覽器的實際選單決定。沒有自行 prompt、常駐廣告、下載自動部署程式、預快取或 app store 流程。
- [WebKit 17.2 儲存行為](https://webkit.org/blog/14787/webkit-features-in-safari-17-2/) 清楚指出建立 Home Screen 或 Dock web app 可複製 cookies，但其他本機儲存不複製，建立後資料也不共享。因此不得聲稱同 origin 即可讓 Safari 分頁與 iPhone/iPad Home Screen/mac Dock 共用 IndexedDB，甚至同平台不同 app profile／私密、清除站點、OS回收亦不是通用跨環境保證。僅測試中心可選加入；既有 ordinary test 每次初態契約維持；save-recovery 專用資料在不同容器可能有各自的獨立進度，若須移轉只能由玩家明確匯出/匯入且驗證（並非本次執行）；正式玩家入口未加 manifest，正式 namespace 不在公開試玩；不增加登入、同步、遷移或自動共享。
- [W3C Web App Manifest](https://www.w3.org/TR/appmanifest/) id 依 start_url origin 解析，scope/start 為 URL。既有公開入口 /wandao-stories/test/ 會轉到 /wandao-stories/test/web/development-center/；manifest 使用穩定 id /wandao-stories/test/，start_url ./、scope ./（只 canonical nested test-center），display standalone，預設回首頁；無版本 hash。192店內圖是既有512學院入口圖的 LANCZOS 技術縮圖（無新美工），512直接引用既有發布圖，兩者只作安裝識別、沒有複製正式資產的另份遊戲資料。Builder僅明確白名單兩個 install metadata 檔，檢查 manifests/installs icon 路徑存在；source正式game入口不發布。
- [WebKit Safari 15.4 新 viewport 單位](https://webkit.org/blog/12445/new-webkit-features-in-safari-15-4/) 與 [WebKit iPhone X safe area](https://webkit.org/blog/7929/designing-websites-for-iphone-x/)：100dvh 隨 browser chrome 可用範圍變動，viewport-fit=cover 需留 env(safe-area-inset-*)，內容以安全區保護。沿用既有 frame 100vh fallback 後覆 100dvh，兩 HTML 均 viewport-fit=cover；不以 JS innerHeight 每幀重寫 viewport、固定螢幕方向或為偽全螢幕隱藏網址列。瀏覽器旋轉/viewport 變更依現有 Canvas 尺寸調整，不重建玩家權威。真正 iOS notch、網址列動態、手勢區、Safari/WebKit 版本 bug、實體裝置 app install 待實機，不以模擬 viewport 冒認。

## 定點實證
node --test tests/immersive/fullscreen.test.mjs 4/4（支持/所有權/遮斷、進出/清理、拒絕及假 resolve 均隱藏）。
tests/immersive/fullscreen.browser.cjs：真 Chromium 使用者 click 原生 requestFullscreen 取得 fullscreenElement=immersive-frame，退出變 null；原有隔離玩家位置/面向不變，音樂偏好調成27%後跨6個 viewport 逐次真正 touch 音量面板皆27%，未重啟資料。1280×900、1440×900、390×844、844×390、320×720、1024×360 六段 viewport 逐次實際調整，frame/canvas 實際 CSS 幅滿，canvas pixels 跟隨，doc 無外部捲動，位置一致。安全區模擬 env 值皆0，因此只證實基本8px安全邊距而非 iPhone notch。
實際 HTTP Permissions-Policy: fullscreen=() 導致 fullscreenEnabled false，控制隱藏，正常畫面/音量仍可用。另真瀏覽器隔離注入「請求被拒」測錯誤路徑（非真 Safari拒絕），一則短提示、入口隱藏、fullscreenElement null，不宣稱進入全螢幕。
本機以公開同型前綴路徑提供 HTML/manifest/兩圖，HTTP 200，CDP Page.getAppManifest 無 parser errors，Page.getInstallabilityErrors 無 errors（Chrome 151本機；不等同實際安裝或所有平台可主動提示）。192/512 bitmap 解碼尺寸正確、MIME 正確、SW registrations=0。未安裝 App 也未跨 app copy IndexedDB。
實證：[六視口、原生進出、權限、manifest](P5-visual-evidence/E-fullscreen-manifest.json)。頁面錯誤0，所有 browser contexts 關閉。建置實際 GitHub Pages 路徑/回應由主線驗證，未從本地成功冒稱公開發布完成。

## 共用與舊戰鬥實驗室追加檢查
公開 #battle 的歷史內層放大鈕已有 sharedControls 隱藏；舊獨立掛載先前仍直接對任意 fullscreenElement 退出，可能誤退出非本遊戲元素，且只把戰場 square 全螢幕會把退出鈕留在外側。修正使用相同 controller，非 sharedControls 才掛，真正容器包含戰鬥、結果及退出控制，退回設定時釋放、卸載／等待中的請求皆清理；公開 #battle 保持唯一共用frame，不出現第二個控制。
tests/immersive/legacy-fullscreen.browser.cjs 真 Chromium 844×390 三模式全過：公開共用原生 enter/exit 且內層 hidden，歷史單獨戰鬥開始實際第1關至可見戰場後 native enter/exit，Permissions Policy 禁止時舊鈕 hidden。沒有重跑200關。實證：[舊戰鬥三模式](P5-visual-evidence/E-legacy-battle.json)。全部 context 關閉、0 page errors。


### F｜歷史分群版（使用者拒絕，不是現行設計）

**2027-01-02 01:15使用者判定F不通過：19直達僅分群和壓縮，首頁更難看。** 下列當時的瀏覽器與工具數據只供三版本比較及能力保留的歷史依據；現行設計與真正11入口見[最終實玩修正](#p5-final-playtest-repair)。

基準 8c38e2d。只改測試首頁呈現、目錄與檢查斷言；沒有另建世界、正式情境、玩家權威、素材或測試入口。所有路由逐一有明確用途；保留不是為湊19，三個目的式區段十二個功能群，19個現存直接連結，18普通、1專門持久化；後續數量依實際價值調整。

| 原hash | 方案 | 現有程式／獨立價值及不合併機制原因 |
|---|---|---|
| exploration | 保留，遊戲流程／探索 | 正式 authority，萬道廣場至40院、120場景、NPC與合法跨院；不能代替專用配置檢視工具。 |
| role | 併入角色與任務群，原hash保留 | 正式 authority，已習得合法代表技能的五類角色視窗；起點不同於任務追蹤，不要求玩家重新造角。 |
| progression | 同群原hash | 正式 authority，指定前置達標、跨院任務追蹤/承接/取得；不另設完整整合開局。 |
| study | 學院活動群 | 正式 authority，研習場景／兩種規劃／多院行程，與原展示無重複。 |
| contest | 同群 | 正式每日資格與合法結果、資源獎勵；不是歷史演出模型。 |
| off-campus | 戰鬥流程群 | 正式次關、每日10關／失敗不扣，既有合法預置單一或多技能；不能代替任選200關工具。 |
| task-battle | 同群 | 正式任務支點、故事額度及技能/碎片；具與校外獨立流程驗收價值。 |
| save-recovery | 保留獨立指定情境 | 唯一持久隔離命名空間；不用一般試玩存檔假裝正式進度。 |
| interaction | 玩法與演出／任務玩法 | 既有Q/C/N直接選項、70核心158版本及既有代表內容，正式任務未有量產正文；不把檢視途徑刪掉。 |
| chronicle | 同區／閱讀演出 | 短中長篇、曲面翻頁，正式收錄尚未施工。 |
| battle | 同區／關卡及戰力 | 任選200正式關與詳細合法戰力配置，不死觀察；保留一個現有工作室而非重建第二引擎，正式下一關另測。 |
| city | 降為美術與檢視工具／場景外觀 | 八館／住宅／男女造型展示；C3正式購買、收錄未接，不冒充商品取得。 |
| panorama | 同群原hash | 學院120、住宅41、館舍7直接選擇及原圖比較、住宅造型；唯一可直接觀賞全景，與正式入場不同。 |
| locations | 同群原hash，清楚標作定位點工具 | 選40院、顯示語意/用途、精確座標走到；非正常玩家任務導引，對NPC/後續內容有驗收價值。 |
| contest-visual | 檢視工具／競賽演出 | 13賽、男女對手與造型配件；舊演出模型/測資不算每日競賽權威及獎勵，保留直達工具。 |
| effects | 檢視工具／特效及改善比較 | 正式技能特效（單一、連播、跨院組合）及系統演出；可重播/逐項檢查，與戰鬥引擎真實觸發不同。 |
| visual-prototype | 同群低頻觀察工具 | V原版／改善版遮擋、動態及代表性戰鬥VFX，仍有U線原版與現行同情境比較價值；非正式遊戲模式，未再加入特效。 |
| art | 檢視工具／素材資料館 | 正式索引的分類/搜尋/放大/逐幀，純素材查閱留普通頁。 |
| audio | 同群 | 16正式音樂、123個音效實際試聽；正常共用音量，純聽覺頁。 |

所有舊13hash（與6新hash）保留原目的，已退役 #foundation/#story 不復活。舊5個大分類/19巨大首頁卡不當契約。沒有新首頁中間選單、重複正式存檔、任意全遊戲進度或工程注入入口。

## 瀏覽器
Chromium 151.0.7922.34，前後同來源地圖、相同 viewport，手機模擬非真機。六視口 homepage 真實截圖、文件高度與整個連結位於首屏的計數（不是 viewport 以下不可抵達）：
| 視口 | 原→新文件高px | 首屏連結原→新 |
|---|---:|---:|
| 320×720 | 2467→983 | 4→11 |
| 390×844 | 2288→958 | 5→15 |
| 844×390 | 1651→710 | 2→8 |
| 1024×360 | 1580→714 | 2→6 |
| 1280×900 | 1541→900 | 10→19 |
| 1440×900 | 1541→900 | 10→19 |
所有最終連結高≥52px，無橫向文檔溢出、JS錯誤。桌機三欄全可見，手機二欄高度均衡，320去除非必要圖示避免窄字；沒有進入遊戲的第二次點擊。頁面仍可合法上下捲動。
原19route桌機實際開啟，19/19、零JS/HTTP；新版從首頁逐一點19個實際link，19/19、零JS/HTTP、普通/正式DB無污染；legacy/authority單一框架與頁面資源正確。既有互動選版本→盤面／重置、戰鬥第5關配置→重置保留、紀事錄長篇翻頁、音訊實際播放/停止通過。其餘各活動完整真實流程沿用S3實證，本批不重跑158、200或大量遊玩數學。
實證：[首頁原版](P5-visual-evidence/F-before-home.json)、[新版](P5-visual-evidence/F-after-home.json)、[實際直達19項](P5-visual-evidence/F-direct-routes.json)，[手機直向比較](P5-visual-evidence/F-home-390x844.webp)、[手機橫向比較](P5-visual-evidence/F-home-844x390.webp)、[桌機比較](P5-visual-evidence/F-home-1280x900.webp)，另三視口同目錄。保留具用途低頻工具而非硬清一個名稱相似路由。測試 p4-session 4/4，以真實目錄id動態覆蓋及唯一持久化約束；p4-routes/p4 browser 的固定5/19改成導出目錄驗證，以後能力經裁決可改。

七個低頻工具追加定點實際操作（不是只掛載），7/7、0 JS/HTTP錯：
1. #city 由完整地圖實際尋路至活動總廳，進館，按對應展示項目，研習/競賽/校外/任務四直達仍在；返回主城。
2. #locations 選第一合法點，真走到原定位點；未吸附、原始座標抵達成功。
3. #panorama 由學院切住宅、選女性造型，切七館與指定第二館，類別/選項有效。
4. #contest-visual 選第二競賽、女性玩家造型，讀回角色性別F，未產生正式競賽進度。
5. #effects 點下一效果、播放，取得實際播放fixture。
6. #visual-prototype 切換遮擋，確認aria-pressed反轉，切戰鬥比對並等待真實renderer載入。
7. #art 選研習動畫分類，點素材卡開放大檢閱，關閉對話。
證據：[七項低頻工具定點](P5-visual-evidence/F-tool-audit.json)；完整驗收指令 P4_AUDIT_TOOLS=1 / P4_HOME_LINKS=1 / P5_CITY_HALL=1 搭配 tests/immersive/p4-routes.browser.cjs。兩輪額外低頻驗證只重用既有工作室，不重跑數學、200關及158版本。

### 最後整合、獨立複核與效能（發布前）

- 真實320×720燈陣最終修正格子等比例（原共用按鈕min-height拉高盤面）：主盤159×159，主／目標16格皆完整、實際點一格操作計數1。[窄屏實證](P5-visual-evidence/D-lamp-narrow-final.json)。獨立視覺複核確認A常駐、B人物、C方圖及D短橫盤面、F首頁；發現的提示重疊、NPC遮擋、泡泡發射遮擋、短橫燈陣及B雙擊離開守門皆完成修正及實圖／操作複驗。B真實退出雙擊只呼叫一次，拒絕可重試；E實際瀏覽器Fullscreen與安裝metadata獨立驗證。沒有新設計裁決衝突或未處理阻擋性問題；非ChatGPT外部複核。
- 效能由主協調者等六線結束、關閉其餘瀏覽器後單獨執行同實際學院地圖/移動、4秒idle+4秒moving、fresh contexts；使用S3已發布原程式及相同正式素材，測試fixture/權威相同。Chromium軟體GPU，非iPhone/Safari或長期耗電驗收。

| 視口／輪次 | idle p50／p95 ms 原→新 | moving p50／p95 ms 原→新 | >50ms長格（idle／moving）原→新 |
|---|---|---|---|
| 390×844 | 16.7/33.4→16.7/33.3 | 16.7/33.3→16.7/16.8 | 6/2→4/5 |
| 844×390 | 16.7/16.8→16.7/33.3 | 16.7/33.3→16.7/33.3 | 1/4→3/3 |
| 844×390反序 | 16.7/33.4→16.7/16.8 | 16.7/33.3→16.7/16.8 | 3/4→2/2 |
| 1280×900 | 16.7/50→33.3/66.6 | 33.3/66.7→16.7/50.1 | 5/11→7/8 |
| 1280×900反序 | 33.3/50.1→16.7/50 | 16.7/33.4→33.3/83.3 | 7/3→5/12 |

反序變化方向不一致，無法證稱真機或穩定FPS提升；尤其桌機軟GPU移動有明顯單次波動，需要真機再測，沒有為數字而改地圖、粒子或美術。各輪單一可見Canvas，切換/離場後frame、Canvas及測試DB均0，audio owner均0、共用音訊cache28,224,000 bytes／1條，無pending decode；地圖圖塊及sprites解碼量相同。未提前下載環景、研習影格或啟動求解器Worker。首載原始傳輸bytes增加435,518；詳細資源逐檔核對其中402,916是舊公開精簡 `src/interaction/catalogue.json`（131,494）與本機新來源的原完整檔（534,410）比較差異，不是本輪遊戲配置增量，剩約32.6KB含共用呈現程式／CSS／HTTP overhead；公開製品以乾淨建置檔案實測為準，不拿此差異當發布增量。完整[直向](P5-visual-evidence/perf-portrait.json)、[橫向](P5-visual-evidence/perf-landscape.json)、[桌機](P5-visual-evidence/perf-desktop1280.json)、[橫向反序與逐檔](P5-visual-evidence/perf-reverse-landscape.json)、[桌機反序與逐檔](P5-visual-evidence/perf-reverse-desktop1280.json)。禁止重跑已結案長程45次、1,898求解、158挑戰、200關；本輪合法短流程、必要定點測試及原始規格不變。
- 受影響核心定點回歸見[測試紀錄](P5-visual-evidence/core.log)。正式assets、world及正式遊戲數值、終局、存檔、時間權威未修改，公開建置排除工程測試及研究證據；正式遊戲入口仍不發布。P5待外部複核及使用者實玩，不啟動後續。

### 乾淨建置、實際公開發布及讀回

- 遠端main實際發布來源 `ed6b424709d60535ff1070fba670af92fde5aa11`，tree `777e8f23c5c1e3639a0e4f32c5f26fe96103e45a`，parent `8c38e2d`。163檔程式／文件／驗收證據精確提交與讀回，正規assets及world樹原樣、時間／玩家存檔／正式戰鬥及任務權威未變。依既有stage CONTEST從遠端乾淨checkout建置，[build.log](P5-visual-evidence/build.log)，正式quick profile／visual observation定點通過，未重跑已結案數學及量產美術。
- 實際Pages輸出1066檔（/test/ 1065）；149,954,138 bytes，S3舊1061檔／149,818,766 bytes→新增5、變更25含新增、1041相同、0刪除，容量+135,372 bytes（0.09%，含47,307 bytes的技術安裝圖標，manifest 505 bytes及新呈現程式／發布metadata，無新增正式遊戲美術）。**因完整查證19項各有測試用途，本輪沒有硬刪有價值的程式／資產；19直達改3用途區、12功能群。** 精簡的是重複首頁大卡與分類、不是削減工具。源按需2822資源／203,077,194 bytes及正式素材manifest4204/474,223,299 bytes保持；公開實際精簡 `src/interaction/catalogue.json` 新舊同131,494 bytes，前述本機測量差已核對。正式遊戲入口、研究圖證、測試腳本均未發布，無SW。
- 乾淨建置頁19/19首頁直接點入其指定情境，0頁面JS/HTTP錯，六線真實操作及76/76核心定點均通過。[建置19路由](P5-visual-evidence/build-routes.json)。
- gh-pages `2e299ba0a5736468184b5ee98b4d1f9bdcaf37a0`（parent d277e6d，tree e6741943a702665e4e573528259e3437d5537e97）；Pages run [53168055117](https://github.com/franksky1207/wandao-stories/actions/runs/53168055117) completed success。遠端完整樹1066/1066路徑及Git blob完全一致。實際公開source讀回 `ed6b424709d60535ff1070fba670af92fde5aa11`，28/28變更及必要文件 HTTP200/SHA一致（含manifest Content-Type application/manifest+json、兩圖及精簡catalogue），2/2固定main raw背景/研習影格抽驗一致。[公開HTTP/SHA](P5-visual-evidence/public-hashes.json)、[固定來源](P5-visual-evidence/public-pinned.json)。
- 實際公開測試中心 [新版](https://franksky1207.github.io/wandao-stories/test/?v=ed6b424) 桌機由首頁逐一點19/19入口、三用途區12群、原13 hash功能保留、無JS或HTTP錯；普通情境及專門保存隔離。另實際公開Chromium 390×844指定情境：NPC承接及多合法行動→精確N開始，常駐163.8×50、AVG真實390×844環景及人物、旋轉保持活動ID，故事額度100→99、支點正式completed；校內競賽374×374完整場景，真實結算25,600金及指定兩材各800、確認回競賽選單；一實際5秒研習374²，額度20→19、能力推理3／感知1／時序1，完整成果。三條流程0 JS/HTTP錯誤。[公開19路由](P5-visual-evidence/public-routes.json)、[公開三流程明細](P5-visual-evidence/public-flow.json)、[AVG直向](P5-visual-evidence/public-progression-avg-portrait.webp)、[競賽](P5-visual-evidence/public-contest-playing.webp)、[研習](P5-visual-evidence/public-study-playing.webp)、[成果](P5-visual-evidence/public-study-result.webp)。
- 內部獨立程式及畫面複核通過、發布後讀回均完成；沒有尚需使用者裁決的重大玩法變更。實體iPhone/Safari、瀏覽器工具列動態、安全區、真機記憶體與長期熱／耗電、主畫面App安裝及分區保存仍待實體驗收；本機Chromium視口不冒充真機。方形場景幾何留白及少數複雜挑戰次要說明的內捲是合理取捨，不強制拉伸／裁圖，本輪不重驗全部158核心組合。所有驗證context關閉。僅補寫此發布證據及必要測試腳本，不重部署。P5尚不正式結案。

### 使用者再次實玩（優先手機直向）

1. [自由探索](https://franksky1207.github.io/wandao-stories/test/?v=ed6b424#exploration)：看上方位置／五資源／捷徑，點選單→前往研習→依能力研習，選遠院加入1次再確認；在自動走路時手動點地停止，右側應只有一條精簡可點研習行動與「展開」，點整列續行。沒有第三種收合。
2. [任務追蹤與取得](https://franksky1207.github.io/wandao-stories/test/?v=ed6b424#progression)：折線截擊Ⅰ階「前往發布人物」→抵達巡訪導覽員→「繼續」承接；常駐點含多目標的整列，完整視窗選「聽取調查緣由」直接進劇情。點「繼續」看男女角色與主背景、旋轉橫向；畫面滿幅、人物不被對話蓋住，正常結算回探索。這是實際公開已完成的路徑。
3. [校內競賽](https://franksky1207.github.io/wandao-stories/test/?v=ed6b424#contest)：初始已合格選「學術辯論大賽」／「參加競賽」，看完整場景與人物，結果「確認結果」回選賽。 [學院研習](https://franksky1207.github.io/wandao-stories/test/?v=ed6b424#study) 直接「依能力研習」→數學院「加入1次」→「確認並開始研習（1次）」，看滿幅原比例研習畫面、緊湊成果。
4. [問答、挑戰與劇情](https://franksky1207.github.io/wandao-stories/test/?v=ed6b424#interaction) 可選實際玩法及示範版本，橫向看盤面與操作，次要規則內捲；不必重驗所有158個。比較首頁[新測試中心](https://franksky1207.github.io/wandao-stories/test/?v=ed6b424)三用途區及直接連結。
5. iPhone Safari若無標準全螢幕按鈕是正常，若想更大可開[新版測試中心](https://franksky1207.github.io/wandao-stories/test/?v=ed6b424)後用Safari分享→「加入主畫面」→依系統版本選「開啟為網頁App」。仍需連線、不等於真正DOM fullscreen；普通情境重整即回起點，專門持久保存與原Safari分頁可能是不同資料容器，不能保證共享。此步是可選，不是遊玩必須。

<a id="p5-final-playtest-repair"></a>
## P5最終實玩指定修正（2027-01-02 01:15）

基準main `9a31ef3`，前公開來源 `ed6b424`。使用者實玩接受前次其餘成果，手機全螢幕及PWA維持現狀；**前次F線首頁19直達分群及視覺判定不通過**，上述F的工程數據保留作歷史證據，不作現行驗收結論。本次A片真正逐次研習回饋與AVG共同構圖，B線真正整併、恢復原版卡片、必要定點及獨立複核；不擴大至正式下一期。

### A｜逐次行程回饋及AVG

#### A1/A2｜研習實證
底層仍是原子批次、預鎖定真實隨機結果及原有恢復程序，沒有第二份權威。UI每滿5秒擷取真正播完的locked roll前綴、與已正式結算行程gains合併為唯讀投影，尚未播完的roll不顯示，未到交易結算不提前寫入能力。重載回已正式結算前綴，原鎖批依原契約從頭重播，保留同一ID、隨機內容及預扣額度。相鄰同院規劃合併為一段連續顯示，非連續回訪另起該院序號而全程累計保持。只顯正增量、變動軸簡短回饋，不另顯逐次／大成功統計；原最終成果確認只列正增量，不另顯大成功次數，既有取消／門檻通知保留。直向初次累計展開後修正場景錨點，不因行程成果變多重置相機或場景。大成功演出、音訊及正式機率仍原樣。

- **真實23次完整行程**（數學14、天文8、回訪數學1，167.293秒含移動、未加速）：真實4次鎖定交易10＋4＋8＋1。首個5秒之前零預覽，第一完成後第2／14且推理+3、感知+1、時序+1，正式能力未提前登記。第10／14時前9次+27/+9/+9、已正式批次done0；第11／14顯+30/+10/+10、done10、同場景sceneCount=1與同BGM，未暴露10＋4。換天文第1／8仍+42/+14/+14；非連續回數學第1／1累計仍保留；最終23次正式增量推理45、感知39、操控8、時序23（此輪均普通結果），無重複成果。每次完成前綴1～22及第23次統一成果皆實際觀察，0 JS/HTTP錯。[全程數據](P5-final-evidence/study-plan.json)、[10／14](P5-final-evidence/study-plan-math-tenth.jpg)、[11／14](P5-final-evidence/study-plan-math-batch-seam.jpg)、[跨院](P5-final-evidence/study-plan-cross-academy.jpg)、[回訪](P5-final-evidence/study-plan-revisit.jpg)、[成果](P5-final-evidence/study-plan-summary.jpg)。
- 1/10和相鄰、非相鄰同院、14與23等投影定點單元3/3（含1與10的精確邊界、已完成前綴大成功實值），實際行程亦涵蓋10次第一鎖與單次回訪。不重跑先前45次長程或1,898模型。另真實2次研習中斷、重載、同一鎖、無額度重扣、預覽回0、重播完整，正式成果+9/+3/+3；[原始](P5-final-evidence/study-recovery.json)。大成功真實反映增量、不另計數。
- **跨批次中斷定點**：專用合法隔離fixture以真實領域交易建立前10次已正式成果（不冒稱前10段現場動畫），啟動第二鎖4次，實際播完一個後第12／14、+33/+11/+11但持久能力未增加；實際重載後恢復第11／14、已持久+30/+10/+10、同ID與精確預鎖結果；真實後4次重播23.574秒≥20、額度85不變、完整14次正增量推理45／感知15／時序15。初次驗收合法恢復時鐘+1（非程式重發），遠離恢復邊界合法fixture定點複測通過，保留原時鐘規則。六視口實拍及直向穩定錨點，[重載](P5-final-evidence/study-cross-recovery-reloaded-prefix.jpg)、[重播](P5-final-evidence/study-cross-recovery-replayed-first.jpg)、[原始](P5-final-evidence/study-cross-recovery.json)、[最終手機390](P5-final-evidence/study-final-390x844.jpg)、[手機橫向](P5-final-evidence/study-final-844x390.jpg)、[桌機](P5-final-evidence/study-final-1280x900.jpg)。
- 獨立程式複核另發現舊隔離試玩跨分頁完成時等待恢復modal未清投影，修正待鎖消失後一律清理；實際兩分頁5秒合法結算及另一頁恢復驗證：[結果](P5-final-evidence/study-legacy.json)。原持久原子結算、研習公式、5秒、10%大成功、額度與睡眠規則全不修改。

#### A3｜AVG單雙共同構圖

根因：原雙人每人分別限制42%畫面寬、78%高，較寬衣服及配件先觸寬上限，造成相同類型角色可見高度不一致。先以正式數學任務「失準的觀測紀錄」原單／雙切換重現，讀透明實際bbox而非整張留白圖。80張既有正式立繪可見長寬比範圍0.26759～1.71689，80/80逐張讀alpha；寬端實際目視可區分直立部件寬大的角色（最寬約1.043）與五個真正橫向特殊非人形（1.299起），1.18分界取實際間隔，不以單一寬窄門檻把正常配件誤作矮角色。雙人共享組合尺度、共同寬度及可用高度限制；直立參考同高，真橫向特殊體型參考同長軸保持本形，群組一起等比縮放、合理安全間隔及自然腳底對位，無單人獨立寬帽縮小、無拉伸。畫面更新共同commit，兩人已載入才確定群組，保留原背景、說話者狀態、對話及合法退出；不增加固定等待。

實際正式數學AVG六視口單雙切換：390×844原雙人可見高357.4／296.7px→336.6／336.6px，單人555.4px；1280×900單人608.8→雙人均544.1，844×390單人207→雙人均185px。真實玩家逐段切換12張對照，無改規則；群組縮放純幾何另以80全部非排序雙人排列、6視口、3種對話高度，56,880組雙人及1,440單人通過無裁切、拉伸或遮疊（此為幾何而非窮舉實際遊戲）。[80 alpha實證](P5-final-evidence/avg-alpha80.json)、[幾何](P5-final-evidence/avg-group-audit.json)、[390雙人前後](P5-final-evidence/avg-two-390x844.webp)、[390單人前後](P5-final-evidence/avg-one-390x844.webp)、[橫向](P5-final-evidence/avg-two-844x390.webp)、[桌機](P5-final-evidence/avg-two-1280x900.webp)，全部實圖同目錄。實際四組代表性立繪（寬配件直立、圓形直立、窄與橫特殊、兩橫向）各三視口12/12實圖，保持比例及正確單雙切換／說話者，非以幾何代替目視。[代表組合原始](P5-final-evidence/avg-representative-pairs.json)、[寬配件手機](P5-final-evidence/avg-accessory-upright-390x844.webp)、[橫向特殊手機](P5-final-evidence/avg-horizontal-accessory-creature-390x844.webp)。獨立目視複核通過。

### B｜從19個獨立入口真正整併


首頁僅 11 個直接連結；角色三起點及美術六工具是同入口內部選擇，不再是一張卡片下面多個獨立入口。原本 19 個的路由對照：

|舊入口|新入口及實際處理|用途依據|
|---|---|---|
|exploration|原樣保留 #exploration|獨立自由傳送、學院路徑/地圖/NPC/場景操作|
|role|#role 的角色資訊起點|與任務和任務戰鬥使用同一正式領域、同一探索工作室，差異僅初始化；預先習得合法示範技能|
|progression|#role?scenario=progression|跨院追蹤與能力取得初態，原 hash 直接轉入此起點|
|task-battle|#role?scenario=task-battle|已習得示範技能的任務戰鬥初態，原 hash 直接轉入|
|study|原樣保留 #study|直接研習規劃、連續行程及結算|
|contest|原樣保留 #contest|真實參賽資格、結算、每日限制，非美術觀察|
|off-campus|原樣保留 #off-campus|真實下一關及每日突破、合法交易和返回|
|battle|原樣保留 #battle|任選200關、配置、重複觀察及非正式戰力比較；與真實每日進度分開才不混淆權威|
|interaction|原樣保留 #interaction|獨立 Q/C/N 直接試玩，內容驗收不必先解鎖/探索|
|chronicle|原樣保留 #chronicle|長短篇、翻頁閱讀驗收|
|save-recovery|原樣保留 #save-recovery|獨立持久存檔；唯一跨次試玩保留，非一般臨時測試|
|art|#art 美術工作室 gallery 子頁|統一一個框架，實際素材目錄|
|city|#art?view=city|館舍及外觀預覽仍有獨立視覺價值，非 C3 正式消費|
|panorama|#art?view=panorama|168 場景、住宅、七館實際視角檢查|
|locations|#art?view=locations|低頻固定定位點工程檢視與原始座標走到驗證；降為美術工作室內工具，不再佔首頁|
|contest-visual|#art?view=contest-visual|競賽各造型及演出，不錯誤消耗參賽機會|
|effects|#art?view=effects|特效組合觀察，不需要正式戰鬥資源|
|visual-prototype|舊 URL 誠實轉 #art?view=effects，獨立公開比較退役|已結案的 V 靜態3組戰鬥/已選地圖前後比較，並無新作者輸入、配置、可重用資料功能；研究證據留 Git，公開不再載入其專用模組|
|audio|原樣保留 #audio|共用音樂、音效試聽及音量偏好，不綁任一玩法|

## 角色多起點同一權威
`#role` 是單一頁面起點選擇，不掛載任何玩家資料、框架或 IndexedDB；3個選項只是合法測試初始化，不是新增整合遊戲開局。選定才依既有 createIsolatedScenario(role|progression|task-battle) 建立 UUID 臨時資料庫，以及 createFormalTaskWorkshop 單一掛載。切換起點從同一測試工具回到選擇器，先清除舊 frame、repository、異步和 scratch DB；每種起點的合法初始化選項分開保留在 sessionStorage，未保留玩法成果。舊 #progression/#task-battle 使用 canonical hash 直接到相應起點。


首頁直接11項，非19個連結藏在卡片內；以原S3完整清楚卡片、自然閱讀及層次為基礎，恢復單欄手機及雙欄桌機，允許正常捲動，內文字級13px，無資訊壓縮競賽。三版本相同視口實圖（原版S3／使用者拒絕F／新版）保留：[390×844](P5-final-evidence/home-390x844.webp)、[844×390](P5-final-evidence/home-844x390.webp)、[1280×900](P5-final-evidence/home-1280x900.webp)；[手機全頁](P5-final-evidence/home-390x844-full.webp)及[桌機全頁](P5-final-evidence/home-1280x900-full.webp)。另三視口及量測表同目錄。使用者裁決重視卡片、層次及操作，不以首頁高度或首屏項數作通過依據。

角色共同入口的實際Chromium三視口、三起點共9/9：選擇器本身無正式/隔離DB、三起點各同一正式工作室與一份UUID隔離DB、合法重置保留起點設定並不污染其他起點（角色能力141、任務起點仍40），返回同一選擇器及首頁清除臨時DB。舊progression hash轉canonical，0頁面錯。 [角色選擇器](P5-final-evidence/role-picker-390x844.webp)、[實際結果](P5-final-evidence/role-picker-results.json)。

**美術工作室真正整合**：單一共享沉浸frame、同一工作室導覽bar及獨立子介面host，一次僅一個active子介面、同一audio/退場/重置，切分頁不重新掛不同頂層route；快速切換採序列清理及generation避免過期資源。6個類型：素材資料、館舍外觀、場景住宅、競賽演出、戰鬥特效及開發定位點。原定位點有真實NPC量產價值，清楚標示開發工具，不列主首頁。實際操作：研習影格次序、原館舍尋路到住宅並切預覽、住宅/七館環景、13競賽及女角造型、實際跨院組合特效播放、學院定位點走到原始座標（非吸附）；快速切換特效→環景→美術仍同一frame、單一子介面，桌機及390×680無外溢／JS錯誤。獨立程式檢出audio同步失敗可能錯誤顯示但底層仍活躍，改非致命同步失敗處理。 [工作室操作數據](P5-final-evidence/art-results.json)、[手機美術](P5-final-evidence/art-mobile-gallery.webp)、[手機動態特效](P5-final-evidence/art-mobile-effects.webp)、[定位點](P5-final-evidence/art-location-exact.webp)。

**退役與重複程式清理**：V比較只選預寫案例、原版/改善固定切換、無作者新增資料或可重用配置，V已正式接受，故不保留第七個分頁。刪除僅舊比較入口用的4專用模組（web/development-center/visual-prototype.mjs/.css、src/main-city/visual-map-prototype.mjs、src/battle/visual-workshop.mjs），移除index CSS link與主城舊專用visualPrototype死注入（空音訊替身、固定假環境、比較點位等）。保留正式createFormalVisualController、正常音訊、探索/NPC、原暫停重繪、戰鬥renderer及所有資產；2個已退役比較專用測試移除由Git追溯，真正正式地圖測試留存、戰鬥程序化測試由比較wrapper改呼叫正式BattlePresentation，驗證同既有事件及數值不變。臨時初始化/角色/任務/任務戰鬥共用既有權威及同一正式工作室，不新增第二套遊戲。Builder fail-closed，主入口≤12、一入口一張首頁卡、8別名不成canonical、唯一保存DB、角色及art內選項必須與實際路由吻合，4退役模組禁止公開建置，沒有正式入口、工程fixtures、研究檔或SW。PWA及FullScreen現況不改。

**獨立整合**：舊19網址逐一對應目的實際操作19/19，新11 canonical從首頁直接點、8舊hash解析至對應共用子情境；舊V顯退役提示轉入正式特效，沒有獨立歷史頁。0 JS/HTTP錯誤，僅專門保存固定測試DB留存。手機390×844存檔/重置定點9/9，研習鎖定預扣後重置清除舊DB，合法初態、恢復、重載只保留指定初態，音量保留；持久保存真實行走後重載位置相同。死注入清理後真實主城→活動總廳合法走路、canonical四連結及返回通過。 [舊網址與獨特能力實證](P5-final-evidence/B-routes.json)、[存檔](P5-final-evidence/B-persistence.json)、[主城清理後](P5-final-evidence/B-city-cleanup.json)。受影響核心定點37/37（含研習、故事、入口、儲存及正式V）[紀錄](P5-final-evidence/core.log)，無大型數學、158版或200關重跑。

獨立視覺者實際目視原單雙人物、80輪廓代表組合、手機直／橫向及桌機、六視口研習累計及實際行程；主協調者實際目視新舊三首頁、代表AVG及研習。發現第一增量出現時原垂直置中會跳動32px，修正直向穩定錨點並以新六視口實拍；跨批及回訪組合不再露底層分批。獨立程式複核兩項防護已修正並再確認，未見阻擋發布問題。正式美術、PWA/Fullscreen、數學、領域及正式存檔契約皆未變。手機皆Chromium模擬視口，非真機，等待使用者iPhone再次實玩及ChatGPT外審。

### 統一發布與公開讀回

經乾淨遠端 main 原始碼 `46db67a5fdf50c4b682e0838f3294738ff130463` 建置新版測試中心，gh-pages `da5fab64e6d9bd93eb9f8471ed4c83bc407767f4`；[Pages 53173552867](https://github.com/franksky1207/wandao-stories/actions/runs/53173552867) 已完成且成功。遠端發布樹與建置結果逐路徑/Blob一致1066/1066（/test/ 1065）；1047未變、19變動（4新增、4退役），總容量149,954,138→149,942,385 bytes（減少11,753 bytes）。正式資產、世界資料、玩家狀態及PWA/Fullscreen不變，未發布正式遊戲。公開22/22抽取檔案HTTP與雜湊相符，4/4退役專用模組HTTP404。

乾淨建置及實際公開網址分別操作19/19歷史測試用途及首頁11個真正入口，無JS或HTTP錯誤。公開任務流程由舊progression轉共用角色入口，合法NPC承接、單人至雙人AVG（同組比例及等可見高）、旋轉保持進度，正式結算故事100→99。公開研習兩次實際5秒播放，首個5秒前零增量，首輪大成功後即見+6/+2/+2、第2／2，正式能力未提前入帳，最終額度20→18且成果無零值或大成功次數，正常結算。所有測試context已關閉。證據：[建置](P5-final-evidence/build.log)、[建置入口](P5-final-evidence/build-routes.json)、[公開入口](P5-final-evidence/public-routes.json)、[公開雜湊](P5-final-evidence/public-hashes.json)、[公開操作](P5-final-evidence/public-flow.json)、[公開首頁](P5-final-evidence/public-home.webp)、[公開AVG](P5-final-evidence/public-progression-avg-double-portrait.webp)、[研習首輪前](P5-final-evidence/public-study-before-first.webp)、[首輪後](P5-final-evidence/public-study-after-first.webp)、[研習結算](P5-final-evidence/public-study-result.webp)。

[新版測試中心](https://franksky1207.github.io/wandao-stories/test/?v=46db67a)；[研習](https://franksky1207.github.io/wandao-stories/test/?v=46db67a#study)、[角色／任務共用選擇器](https://franksky1207.github.io/wandao-stories/test/?v=46db67a#role)、[美術工作室](https://franksky1207.github.io/wandao-stories/test/?v=46db67a#art)。使用者可安排同院14次觀察第10→11次、逐次累計及跨院保留；任務起點尋路NPC並聽取調查緣由，觀察單雙人轉換；由首頁確認11入口及兩個真正共用工具。此段與公開證據為發布後純文件補錄，不重部署。P5仍待外審及使用者最終實玩，不自行開啟下一工程。

<a id="p5-battle-hud-stability"></a>
## P5指定實玩補修｜戰鬥即時資訊與戰場穩定（2027-01-02 01:49）

使用者已接受研習、AVG與11入口整併；手機任務戰鬥仍因即時文字長度變化而上下晃動。本輪僅修呈現層，維持必要資訊、戰場優先、原比例及正常震動。另一回報「任務戰鬥看不到敵人」成因未確定，列C3／D-03及U驗證，不在本輪改引擎、敵人配置、美術、震動、子空間設計或數值。

**根因重現**：原 `currentBattleDetail` 每次把時間、指定敵人／同步目標、HP串成一段文字，`auto auto`直向網格隨換行重新置中。以原正式CSS與原DOM字串控制變因（布局測試，不是改遊戲結果），390×844時間「1 秒」→「1.19 秒」，相同擊殺0/1及HP99，資訊欄高度149.14→172.39px，Canvas Y214.92→203.30（−11.62px）。多個長同步名稱壓縮原366²→366×329.5（Y−71.3px），320原296²→296×267.5。工作室另有出現／消失的首領血條、低血提示、技能冷卻清單等，長內容會造成文檔滾動與戰場部分不可見。

**施工**：共用純顯示格式模組 `src/battle/presentation/live-hud.mjs`，任務、校外採固定小數兩位及等寬數字的時間、指定敵人／擊倒、HP獨立欄位；固定目標名稱及所有同步進度保留，欄位只更新實際變更文字，不改權威值。手機大多使用精簡同行欄位，極窄屏採可讀性所需的緊湊布局；獨立視覺格與可內捲資訊區使人數、額度、警示與數字無法重排戰場。戰力配置／首領觀察保留MM:SS及五個計數、玩家與首領HP、近期技能、冷卻、模式、必要通知、暫停及返回；啟動時移入可捲資訊區，結束或退出恢復設定/結果，無額外永久工具或重複資料。首領血條及低血提示不再影響Canvas格，原權威、動畫及震動不變。獨立複核發現原工作室即時狀態訊息可能被live外框隱藏，已將原狀態移入資訊區且退出後復位，保留必要回饋。

**六視口實證**（1280×900、1440×900、390×844、844×390、320×720、1024×360）：獨立布局壓測以正式CSS與結構操作時間、擊殺、HP量級、超長敵名、8個長同步任務、額度回復、首領血條與64技能監看；12組均0px尺寸／位置差、無橫向溢出/欄位溢出，戰場完整正方形。任務戰場基準727／727／366／298／296／268px，校外754.5／754.5／366／317／296／287px，修正不變；工作室608／608／372／313／302／283px→833／833／372／323／302／293px，短橫向從部分落在視窗外變為完整可見。390×844普通場仍366²（133,956px²），320×720同296²（87,616px²）；1024×360工作室283²→293²（80,089→85,849px²），且完整顯示而非裁掉下半。未以增高資訊區、減小戰場、關掉震動等方式通過。實圖人工審查與獨立複核皆保留，模擬Chromium六視口非實體iPhone/Safari。

[原換行數值](P5-battle-hud-evidence/independent-before-digit-sweep.json)、[原版布局](P5-battle-hud-evidence/independent-before-boundary.json)、[新版12組壓測](P5-battle-hud-evidence/independent-boundary.json)、[原校外六視口](P5-battle-hud-evidence/before-off-campus.json)、[原工作室](P5-battle-hud-evidence/before-boss.json)、[真實任務活動](P5-battle-hud-evidence/final-task-activity.json)、[真實校外第5關](P5-battle-hud-evidence/final-off-boss.json)、[真實手機任務](P5-battle-hud-evidence/final-task-live-390x844.webp)、[真實短橫向首領](P5-battle-hud-evidence/final-off-boss-1024x360.webp)。核心定點5/5通過（含既有引擎事件／renderer生命週期、共用數字格式），[核心記錄](P5-battle-hud-evidence/core.log)；另永久布局與真實活戰回歸腳本置於tests/immersive。未重新執行200關、158版本或研究。

**真實連續戰鬥**：正常校外六視口42個實際畫面取樣，戰力配置六視口42取樣，均同視口唯一戰場矩形、0 JS錯誤；[校外正常](P5-battle-hud-evidence/final-off-campus.json)及[工作室](P5-battle-hud-evidence/final-workshop.json)。校外第5關由測試情境合法已突破4關起始，真實勝利57遊戲秒、240/240、HP609.79、每日剩9並正常前往第6關；152取樣，六視口無因動態資訊而移位；[勝利結果](P5-battle-hud-evidence/final-off-boss-late-50.webp)。任務戰鬥六個合法獨立活動初態均走實際開始、真實中斷或成功，實際5/5成功結算保留權威；非假呼叫成功。工作室第100關採原設定中的合法觀察模式，真實连续98秒自然勝利，94個不同時計樣本、9→10秒72→84擊殺、16個首領血條出現時段取樣與其後真實死亡消失，390×844 Canvas始終[9,58,372,372]，零變化及零頁面錯誤；高位秒數99→100未在此實戰達成（自然提前勝利），由明確隔離的布局壓測與數字單元覆蓋，不冒充實戰。 [完整長戰鬥記錄](P5-battle-hud-evidence/actual-long.json)、[9秒](P5-battle-hud-evidence/actual-long-0009.webp)、[10秒](P5-battle-hud-evidence/actual-long-0010.webp)、[首領出現](P5-battle-hud-evidence/actual-long-boss.webp)、[普通手機](P5-battle-hud-evidence/final-off-campus-390x844.webp)、[短橫向工作室前](P5-battle-hud-evidence/before-boss-1024x360.webp)／[修正後](P5-battle-hud-evidence/final-workshop-1024x360.webp)。實際視覺及獨立複核通過，所有本機瀏覽器/context已關閉。

**統一發布及公開實測**：乾淨遠端main `e146d9207c0d94e85c1fcea4bd7922de43faf0a6` 建置，gh-pages `1d474da3ba239704c677393b0f6a8cf6caa4caa4`，[Pages 53177255623](https://github.com/franksky1207/wandao-stories/actions/runs/53177255623)完成成功。遠端完整1067/1067路徑及Blob SHA與建置一致；舊1066→1067，1059相同、7更新、1新增共用格式、0刪除，總149,942,385→149,953,168 bytes（+10,783 bytes）。14/14公開HTTP/SHA一致，PWA、正式美術及數值資料不變。實際公開Chromium操作三個入口：校外第1關手機直向12次已投影有效數字的即時取樣固定366×366、工作室短橫向12次293×293完整可見並正常返回設定、角色任務起點NPC合法承接→任務戰鬥15取樣固定366×366→真正成功取得碎片1、故事100→99；三項最終皆0 JS/HTTP錯誤。公開任務驗證首次測試腳本相對進度查詢路徑錯誤（非遊戲故障），修正測試腳本後走真實流程通過。[公開結果](P5-battle-hud-evidence/public-flow.json)、[公開檔案](P5-battle-hud-evidence/public-hashes.json)、[建置](P5-battle-hud-evidence/build.log)、[手機校外](P5-battle-hud-evidence/public-off-campus.webp)、[短橫向工作室](P5-battle-hud-evidence/public-workshop.webp)、[手機任務](P5-battle-hud-evidence/public-task.webp)、[任務結果](P5-battle-hud-evidence/public-task-result.webp)。所有瀏覽器及context已關閉。最後僅補文件／證據，不重部署。 [新版測試中心](https://franksky1207.github.io/wandao-stories/test/?v=e146d92)；P5仍待ChatGPT外審與使用者實玩，不自動結案、不開始後續工程。
