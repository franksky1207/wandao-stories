# F組｜技術架構、效能、存檔及驗收

2026-12-29，第1階段獨立研究；基準 main `12c26c4781e88816f96782e752d172c8e488720d`。只讀程式、規格及既有驗收證據；下列方案及預算皆為研究候選，未編寫原型、未進行實機跑分、未改正式程式／存檔。使用者裁決以[19](../../../docs/19-主城系統規劃.md)及[09](../../../docs/09-存檔與完成度規格.md)為準。

## 1. 現行技術資產盤點（已確認）

|讀取證據（基準相對路徑）|實際情形／承接建議|
|---|---|
| [web/development-center/app.mjs](../../../web/development-center/app.mjs) | 原生ES module＋hash route，依release-info來源SHA組合assetBase；各工作室動態import，route token阻止舊promise污染已切換頁，dispose及pagehide清理。新增隔離原型可作獨立extended route候選（第2階段才施工），不另建站或把其他模組都預載。|
| [src/battle/presentation/sprite-renderer.mjs](../../../src/battle/presentation/sprite-renderer.mjs) | SpriteBatch已有Canvas2D及WebGL2 alpha批次、ctx lost/restore、防超量預檢、逐頁記憶體上限等經驗；預設1024頁、16頁、64 MiB紋理預算；GL初始化使用preserveDrawingBuffer等戰鬥參數，不宜原封搬進主城。主城只有一玩家，少量動畫，尚無需要同量級批次／GPU。|
| [src/battle/presentation/atlas-runtime.mjs](../../../src/battle/presentation/atlas-runtime.mjs) | EffectAtlasCache已有fetch/AbortSignal、createImageBitmap及Image備用、解碼預算與在途保留、LRU、frame pin、失敗／回退、close。預設解碼64MiB、blob32MiB、3在途，屬戰鬥預設。重用策略／抽取最小通用介面，不把新地圖硬塞戰鬥特效schema。|
| [src/interaction/shared/session.mjs](../../../src/interaction/shared/session.mjs) | createSession、clock、pauseReasons、visibility/focus、cleanup 已有分層契約；保留多重暫停原因及一次清理概念，移動與渲染仍需專屬loop，不能以挑戰成功、R/M規則或時鐘直接代表主城。|
| [src/audio/audio-engine.mjs](../../../src/audio/audio-engine.mjs)、[preferences.mjs](../../../src/audio/preferences.mjs) | 共用播放、單次手勢unlock、暫停／resume、停止、音量、資源清除及dispose、舊非同步播放由epoch防競態；測試偏好localStorage 70／35與全域mute，明確非玩家存檔。未確認主城曲目／環境音，研究後以同一音訊責任承接，避免主城及功能各播一份。|
| [docs/12](../../../docs/12-技術架構規格.md)、[docs/15](../../../docs/15-開發計畫與進度.md) | 既有戰鬥、競賽及關卡工作室各已結案的隔離成果，正式全遊戲接線和玩家存檔尚未施工。不可將它們的測試設定sessionStorage、本地音量或authority fixture誤認為正式跨功能存檔。|
| [assets/outfits/outfit-index.json](../../../assets/outfits/outfit-index.json) | 120款240張男女正面加免費母體2張，與242戰鬥圖別有一套；無主城動畫素材，不能直接宣稱可用。240款是已有造型映射數，不是要同時在記憶體中的角色數。|
| [既有大規模權威模型驗證](../../balance-model/off-campus-v2/horde-rebuild/performance/README.md) | 等價模型7案權威結果相同、4案呈現事件串SHA等價；這是Node測試／舊C權威證據，不是主城FPS。12規格另載使用者桌機198/200權威同步A及高密軟體GPU C/P1限制；手機Safari未完整實證，不能外推出主城。|
|[Sprite Batch容量預檢實證](../../balance-model/off-campus-v2/horde-rebuild/performance/sprite-capacity.md)|實際Chrome SwiftShader軟體GPU，24張現有atlas+12 WebP、480²、六個短幀，同序繪圖。暖fit 157 sprites 83.3→81.3ms；超限24頁384 sprites 201.7→36.6ms、上傳13→0，像素SHA一致，頁上限16／64MiB。只是舊戰鬥超限預檢對照，不是主城、多裝置或硬體GL性能承諾。可借用先做資源會計再選後端的策略。|
| [最終關卡品質驗收](../../interaction/gameplay-quality-review/final-quality/README.md) | 70核心／158版／310題材保護；原Linux WebKit驗收和iPhone Safari分列。只承接既有成果及介面，不重跑或改規則。|

## 2. 渲染與系統架構候選

|候選|優點|問題／維護|研究裁決建議（非正式採用）|
|---|---|---|---|
|Canvas2D＋DOM UI|專案已有實例；少量紋理、完整圖層、逐格及2D剛性部件足夠，觸控與文字按鈕可用DOM、ARIA|全屏逐幀覆繪、高清/多透明層帶寬、遮罩/網格變形成本可能超限；需測實際瓶頸|首個基線，場景視窗渲染、不畫全地圖到巨canvas；不以省工犧牲畫面|
|WebGL2＋DOM UI|批次、紋理層、shader光影、骨架網格有優勢；可重用SpriteBatch概念|上傳、額外GPU記憶體、渲染精度、context失效、混合與shader色彩一致問題；需自己維護生命週期|如Canvas2D未達畫質/手感/效能或動畫方案本來需要網格，做同一資料同一鏡頭正式比較；保留可辨識2D回退|
|純DOM/CSS分層|小型icon/UI、彈層、無障礙、靜態地圖縮圖適合|大量平移層、DOM布局與合成層記憶體；不適合作每粒粒子及多片地圖|用於介面和個別靜態/輕量元素，不作先決世界引擎|
|OffscreenCanvas/Worker|重繪或大量路徑計算已證實佔主執行緒時有隔離效益|訊息與資源轉移/錯誤重建；Safari 16.4 Offscreen 2D、17才有Offscreen WebGL，須實際feature detect；主角一人，簡單碰撞與尋路未必需要|不作最低相容性前提；先測main loop，必要才加，取消舊工作token|
|通用引擎/第三方2D runtime|成熟場景/網格/骨架工具可能省工|引擎增包、授權、格式與發布相依，易複製現有路由/音量/測試制度；Live2D專用模型不等同多向行走|只有已比較、證實必要效益/授權/瀏覽器相容性才納入正式候選|

建議共用單一主城模型（位置/朝向、路徑、可達區、入口請求、鏡頭世界座標，不含養成時鐘）與Renderer介面；讀入同一背景及人物素材描述，兩個渲染端只負責畫面。碰撞、視覺投影、渲染尺寸、輸入CSS座標<->世界座標分離；resize/orientation更新view transform，不改世界速度/位置，固定縮放係數可比較但非玩家變焦。渲染rAF以timestamp推進、輸入同一pointer事件系統；建議試固定步1/60s，單幀超過100ms先截斷並只在可控上限補步，恢復時reset timestamp不追趕隱藏時間；動畫視覺時間獨立。這是原型參數候選，步長及死區需C組定點實玩。不可讓效能降級改變速度、路線、入口合法條件；環境特效可作比較性壓力降級，不新增使用者品質開關或正式規則。

瀏覽器相容性均以實際context建立與資源載入的結果判斷（WebGL2不可從WebGL或OffscreenCanvas存在推斷）。讀取MAX_TEXTURE_SIZE、實際DPR與canvas backing尺寸；不依賴GPU名稱作判斷，不預設手機可配置巨大4096+紋理／canvas。WebGL失效取消渲染，釋放頁，重建context或替換canvas作2D備援並保留角色狀態，非啟用建築人物剪影替代。相關來源：[WebKit Safari16.4](https://webkit.org/blog/13966/)、[WebKit Safari17](https://webkit.org/blog/14445/)、[HTML Living Standard Canvas](https://html.spec.whatwg.org/multipage/canvas.html)、[WebGL工作組規格](https://registry.khronos.org/webgl/specs/latest/2.0/)、[WebGL最佳化文件](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices)。版本發布是API支援證據，不是iPhone執行速度證據。

## 3. 大圖資源預算（理論估算，非裝置上限）

假定解碼為RGBA8：W×H×4 bytes / 1048576 = MiB；WebP磁碟壓縮不降低同像素解碼需求。GPU上傳可能與CPU解碼共存兩份，另含buffer、轉碼、驅動等開銷，WebGL整套mipmap時紋理多約1/3；實際Canvas/OS壓縮、重用不可保證。無法從GPU API得知全機可用VRAM，所以以下為自行追蹤的預算，不冒稱RSS或實機容量。

|圖像尺寸|單張解碼|CPU＋GPU各一份|
|---|---:|---:|
|2048²|16|32 MiB|
|4096²|64|128 MiB|
|6144×4096|96|192 MiB|
|8192²|256|512 MiB|
|1024²切片|4|8 MiB|
|512²切片|1|2 MiB|

候選地圖構圖完整、輸出可切片；切片不等於地磚／地圖編輯器。原圖統一座標和美術透視，先確認真正的分區原生高品質細節，後封裝1024與512兩種大小比較；預留2–4px重疊取樣邊，裁切有效面／UV避免重複透明混合及濾波接縫，縮圖獨立供全地圖。例：6144×4096切1024共24片，不需全部同時解碼；假定可視區加適量buffer常駐6片(24MiB)、最多8片(32MiB)，CPU/GPU雙份48–64MiB。若視口更寬、固定縮放下看到較多片，實測可見片數，不能為預算裁去應見畫面；512切片需更多HTTP及queue，比較下載請求與抖動。假定4096×4096大圖以1024切片共16，壓縮未實測，可用0.15/0.35/0.70MiB每片三情景，完整16片總2.4/5.6/11.2MiB；24片則3.6/8.4/16.8MiB。6初入片0.9/2.1/4.2MiB；理論10Mbps純傳輸0.75/1.76/3.52秒，還需RTT、解碼及TLS，非保證首屏速度。保留整體畫面品質再決定原生尺寸；不接受低解析度單純放大。

人物逐格例：256×256影格×(4方向×6走路+4待機)＝28×0.25=7MiB解碼，八方向56影格14MiB；若選8走＋2待機，四方向10MiB／八方向20MiB；若128方圖，是1/4。未含atlas空白/補邊；部件式則按實際元件atlas像素算，不用240套全載入、不以理論低圖數取代視覺驗收。240套若每套壓縮0.3/0.8/1.5MiB，總72/192/360MiB；正式進主城只取目前套裝及必要固定母體，換裝時預載候選及釋放上套，最多1–2套解碼。若固定男女方案只取玩家一款。B組須另計人工/資產驗收。

|候選項目|手機首輪目標|桌機候選|
|---|---:|---:|
|地圖解碼（含在途，優先必要片）|24–32MiB|32–64MiB|
|人物＋環境解碼|12–20MiB|20–32MiB|
|解碼常駐上限（合計）|48–64MiB|96MiB|
|WebGL紋理額外上限|48–64MiB|96MiB|
|壓縮blob JS快取（可回收）|8MiB|16MiB|
|音訊解碼|12–20MiB|20MiB|

Canvas backing大小例：390×844@DPR2，ARGB/RGBA約5.02MiB／surface；DPR3約11.3MiB。844×390同；1366×900@1.5約10.55MiB／surface。兩～三份中間／畫布會放大至10–34MiB；不疊無限CSS layer、render target、全屏filter。手機DPR 1.5／2／原生與桌機1／1.5／2作畫質及效能對照，注意原始固定世界縮放不可被渲染DPR改變。假設手機64解碼＋64GL＋8blob＋20audio＋2×5.02surface＝166MiB應用資源粗估峰值，不含JS/OS，不是宣稱可用上限；主動監測及壓低可選常駐，若峰值造成重載/灰屏，先降非可見快取、可選粒子、DPR（保畫質比較），不得縮小功能地圖、改控制速度以假通過。若兩路均不足，回到原生圖層與切片策略降低峰值而非升級引擎。

音訊PCM：48kHz雙聲道float32每秒384,000B，60秒約22MiB，120秒44MiB，故不無限制解碼長曲全集；有長BGM時評估共用管理中的 streaming/HTMLMediaElement相容路徑（新增責任須後階段批准）與播放生命週期。音量/靜音維持，失敗不得阻塞移動與進門。若現有音效適合才使用，不擅自製聲。

載入策略：低解析度縮圖僅地圖UI／載入提示、不當正式背景顯示；合法可視片首批優先，移動方向接近邊界時預抓鄰片，旋轉/切換/回頁保證當前畫面必要片pin，閒置才預取；避免 speculative preload淘汰可見片；跨片或入口等待有回饋，不讓未載圖的空白可走區陷害玩家；真正可走的碰撞與入口配置是小型資料，先載且不依賴圖像亮暗。失敗片重試/明確提示；輸入與移動在可以看清的連續區域保持順暢。具名地圖revision、尺寸/y軸方向、切片座標、邊界、來源SHA/內容hash一致。解碼併發先測2–3，AbortController中止舊請求並關閉過期ImageBitmap；WebGL evict顯式deleteTexture。不要只追蹤JS heap；影像/GPU可能另配置。24片不必全部預載、更不可全載學校240套。

## 4. 場景生命週期與合法交易

候選責任狀態：entryLoading → cityActive → leaving (入口token鎖定、取消rAF/輸入、自動路徑、非必要預取、主城環境音) → featureActive（主城渲染/動畫全部停）→ returning（權威合法退出、返回入口安全點、必要資源載入）→ cityActive；hidden/freeze及dispose為額外原因。暫停不是CSS隱藏；路由切換必須主動停止，即使document仍可見。返回時不復播舊auto-enter token或手動長按，避免再次誤觸；多次快速點擊、過期Promise、異常取消都由序號/唯一會話識別隔離。短切換可保留少量已預算圖塊，進入高密戰鬥或記憶體壓力時釋放，回程必要片優先；不共存兩個render loop或同時播放BGM。背景分頁/鎖屏事件以visibilitychange、pagehide配合恢復，pageshow (bfcache)重校時及資源、不累積移動或天氣步數；網頁背景可能無事件或遭冷回收，不把關頁事件當唯一存檔保障。參考[WebKit耗電](https://webkit.org/blog/8970/how-web-content-can-affect-power-usage/)、[HTML動畫時鐘](https://html.spec.whatwg.org/multipage/imagebitmap-and-animations.html#animation-frames)、[HTML document visibility](https://html.spec.whatwg.org/multipage/interaction.html#page-visibility)。

主城位置與朝向為同一玩家存檔的獨立責任欄位，不先定正式schema或另建平行存檔。候選持久化：同一正式保存介面提供位置/朝向更新patch（含mapRevision及有限數值驗證）；移動中低頻1–2秒節流、停止時尾端checkpoint、進入建築或切換週次前最後穩定位置保存；瀏覽器hide僅best-effort。立即保存的權威功能成功仍依原機制，不能因位置寫入拖延結算，不能以舊位置快照覆蓋最新週次/資源。測試「重新登入保留最後位置」時要明示突發斷電可遺失尚未commit的一小步，若使用者要求完全相同的任一瞬時座標，另研究更密checkpoint與電量權衡，不承諾物理斷電即無損。只有可確認commit後才顯示已保存，錯誤顯示重試、保留記憶體最後合法位置，失敗不能私造成功。

驗證位置有限值、合法區且無碰撞；其world bounds及nav revision可比對；無效、缺失、舊座標遷移不可行時回中央廣場安全點，朝向無效採候選預設，非新增獎勵。功能中退出枱：正常返回原建築門口；在功能中離開遊戲、刷新或異常時，是否恢復功能或回門口須09共同研究，不先定案；原戰鬥規定主動退出/重載放棄未完成且不獲獎勵，隱藏暫停返場，勝利立即保存；故事關卡只在完成推進，重進下一關，館內重玩無獎勵；競賽跳過不重領。主城不得統一把這些改成全局保存局內或全局重新開始。

同一正式權威層負責合法活動、校內成功門檻、週次、金錢、選擇、領獎與結算；入口提出intent，進門再次核對（即使路線中解鎖或週狀態變動），無權時依既有UI展示，不誤扣資源。若權威保存架構採本地交易，可考慮IndexedDB short-lived原子交易、操作Id/版本檢查、事件重播去重；重要週次/獎勵與其已處理識別同一commit，位置patch獨立只寫自有欄，並發衝突重讀最新或拒絕過期寫入，絕不複製全部save覆寫。只作技術候選，後端/同步/身份未定。存儲配額/淘汰/私密瀏覽可能拒絕保存；瀏覽器持久化申請不可假定必允許；可重建cache與玩家資料責任分離。規格證據：[IndexedDB 3.0 atomic transaction](https://www.w3.org/TR/IndexedDB-3/)、[WebKit Safari17 storage policy](https://webkit.org/blog/14445/)。使用者資料不得在公開測試中心讀寫；隔離fixture存放獨立測試識別或純記憶體，作存檔介面Mock故障注入，無真實成長、無交叉公開私密存檔，也不留原型資料遷移進正式系統。

## 5. 階段2量化驗收（候選目標，階段1未實測）

同一素材與狀態、固定動線與輸入重播，先Canvas2D/最少環境基線，再WebGL2及配對比較；不全排列。每組至少3次cold/warm，記錄裝置、OS、瀏覽器版本、DPR、實際刷新率、視口、路線、候選ID、資源數量與網路條件；桌機Chrome/Firefox/Safari(若可)、390×844/375×667/844×390/1366×900響應式，Playwright WebKit Linux只作相容代理；至少實際iPhone Safari及一台中階Android Chrome、低耗電模式及低記憶體情境後再正式裁決（原型階段拿不到真機時標B，後續指定必驗）。

|驗收情境|量測／初始研究門檻（非正式遊戲門檻）|
|---|---|
|連續行走20–60秒、換向、窄道與地圖邊|rAF幀間P50/P95、>50ms幀比例、輸入到可見位移P95；60Hz候選P95≤22ms、P50≤17ms、>50ms<1%，輸入P95≤100ms；低階30fps備選P95≤38ms，速度軌跡仍一致；若不達優先分析瓶頸，不能以平均FPS掩蓋瞬移或漏操作|
|首入、換裝、冷/熱返回|計首個可走畫面/必要片齊備、輸入解鎖，10Mbps/100ms RTT代理下首入≤5s、warm回城≤1s為初始目標；記錄請求、bytes、解碼延遲、peak/unsettled、miss/eviction與重複下載；不以空白或低解析正式畫偽造首畫|
|環境壓力|固定與動態環境同路線，測P95及CPU、GPU/composite、資源峰值增量；20分鐘持續行走/停留，熱身前後再走同動線，目標P95衰退<20%且無黑屏/重載；經常性熱/耗電問題再調非核心環境方案。D組材質與粒子方案一致比較|
|各功能進出20次，背景／鎖屏10次，翻轉10次|主城不可見時更新/動畫/音源數歸零（必要唯一時鐘以狀態保存介面完成，不用render維持），返回單一loop；同門口且合法，無舊token／路徑殘留；第2–20次穩態resident無持續單調增長，dispose自有資源/事件/音源為0；可再生且有上限cache單列|
|context loss/URL 404/CORS/解碼/慢請求/斷線|不觸發結算、提示及可恢復路徑；無stale圖層、無重複載入/進門；GL切Canvas或重建圖像，位置與朝向不被錯誤修改；若必要圖不可辨識則明示不可作候選驗收|
|存檔故障注入與權威|NaN/越界/建築內/不存在revision→中央安全點；雙入口、移動接管、延遲權限變化、週切、結算後重載、拒絕寫入、雙分頁舊revision/重播同操作、功能中異常；檢查位置patch不覆蓋正式資源、週次在城不變、所有已完成獎勵只結算一次；未定恢復政策以雙候選流程試驗、不先判定|

長時耗電及發熱：相同硬體、亮度、電量區間、電源/低電量狀態、室溫、Wi-Fi、音量與瀏覽器前景設定；20分鐘靜置／同動線走／動態環境3條件至少各3次，順序交錯、冷卻後再測、勿邊充電。記錄實機OS電池百分點差（粗粒度、有系統因素）、表面溫度/系統熱警訊（如有量測工具）、幀間P95前後、CPU timeline energy impact與memory；外接電表如有可測整機功耗，但不假定iOS網頁Battery API存在或能得絕對W。桌機可用Safari Web Inspector CPU/Memory/Rendering Frames/Layers、Chrome Performance/Memory，行動Remote Inspector也僅診斷頁面，不等同直接電池電量，另記錄開啟inspector overhead。應以相對同裝置的環境/渲染候選增量決定，不先設定普遍安全溫度或硬體VRAM門檻。官方來源：[WebKit CPU timeline](https://webkit.org/blog/8993/cpu-timeline-in-web-inspector/)、[Rendering Frames](https://webkit.org/blog/3996/introducing-the-rendering-frames-timeline/)、[Memory debugging](https://webkit.org/blog/6425/memory-debugging-with-web-inspector/)、[Layers](https://webkit.org/web-inspector/layers-tab/)。

必要原型證據：固定對照ID與一份共用測試地圖/碰撞、可重播輸入、每個場景回傳渲染及生命週期計數、image bytes/texture bytes理論帳本、機型/瀏覽器版本、異常輸入/儲存測試結果、畫面錄影及使用者盲測問卷；分開客觀效能、手感、美術評級與實機限制。未採用的渲染方案只需同素材且能分辨差異，不做整套遊戲。工程估算：共用路由/隔離資料及save adapter mock約0.5–1人日、Canvas2D與載入帳本1–2、WebGL對照及失效備援1–2（若需要）、跨視口／生命週期／故障與重播1–2、真機熱耗電與整理1–2，共3.5–7人日基線＋可選1–2人日WebGL對照；不含美術、人物、尋路、UI設計等其他組工作，估算以有效工時1人日6h，平行牆鐘不可直接相加、非承諾工期。實機若不可取得，提供其餘已驗並正式保留真機驗收。大風險：高解析視窗尺寸、貼圖上傳/接縫、GPU與解碼雙峰、骨架複雜服裝、行動存檔異常、現有測試中心與正式存檔尚未共用。若出現資料遺失/重複結算、畫面不可辨、既有系統污染或生命週期漏資源，停止該候選，不以降低合法條件掩蓋。

## 6. 結論／保留

既有原生ESM及隔離路由、音訊、Canvas2D＋WebGL2經驗足以作最小主城候選，暫無引入大型引擎的必要性。優先以真正美術與控制手感衡量Canvas2D基線，再依實際畫質和資源差異比較可選WebGL；分區載入、單人物按需資源、渲染/權威分離及唯一路由生命週期應優先研究。實際尺寸、DPR、環境豐富度、骨架及runtime、固定速度、存檔寫入時機／異常恢復、快捷方式、地圖指定目的地均待實證／使用者裁決。未進行任何程式施工、原型、音訊或候選美術生成，未改gh-pages。

## 7. 跨組交叉檢查附記（獨立初稿完成後）

- B→F：B以128/192px、32/64格計基礎CPU 2/4或4.5/9MiB，與本組以256px為高尺寸壓力估算並不矛盾；B的192八向換裝短暫兩套且CPU/GPU雙持有為36MiB，因此不可將F「人物＋環境12–20MiB」套在GPU＋CPU總和；它只是CPU解碼層預算。可先驗低格基線與192等畫質候選，再做256壓力。242實體含240學院造型與2初始母體；B總容量須加2，F表240純學院估算。換裝失敗只能保留合法已載外觀或固定視覺備援，不改權威造型ID。逐格/簡單拆件可用共同Canvas2D底座，骨架網格或專有runtime必須個別驗授權、實機、畫面及維護，不能把擁有WebGL2等同支持Cubism。
- D→F：D的完整120秒stereo PCM 40.4–43.9MiB＋mono環境5.05MiB，候選總45–52MiB，大於F首輪音訊12–20MiB。兩者不是同一負載：低預算基線先測短loop或單track；M/S2長聲源壓力另依45–52MiB帳本。以F總雙份資源例166MiB，將音訊20替換52即198MiB（仍不含瀏覽器/OS），若共用既有音訊cache還留多首則更高；故主城/功能互斥owner、過期cache釋放以及單曲按需十分關鍵。若中方案視覺高品質且效能不佳，先查音訊cache/畫布合成/DPR及紋理留存，不先取消日夜或場景音，短loop／串流只是候選需聽感和Safari證據。D所提音效owner及非battle pause不保證拒絕後來聲源，主城應在事件產生源停發並以token取消晚到播放。
- E→F：E的合法入口再次校驗及導航堆疊與F一致。既有週活動、候選門、待選工坊交易需按實際權威流程；未定週中返回、直接快捷進入的返回點不可由本組「同門口」一般規則推論，原型以明確測試候選fixture區隔。真實時間的既有放置收益自然流逝，不建立按步數/停留的另類成長；功能交易與城位置寫入小欄位不互相覆寫。E的12–22小時包含入口fixture/UI/使用者流程，F全量估算中1–2日整合測試須扣除實際共用案例，主協調者合計時勿重複計價。
