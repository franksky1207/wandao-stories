# U3橫向施工邊界與U4共用契約（原U3交付基準）

> 21:30新裁決及U4三階段以[補充研究](../supplement/README.md)優先。智慧下載為U4-1、召喚真空間戰力變動與側避/短暫重疊可接受，裝備原圖名母題已否決；此頁保留原有各檔案責任及驗收依據，不將舊未決列再次當裁決。

## 1. 邊界實查

[程式](boundary-audit.mjs) 用正式部署器相同的字面依賴解析方式，從現行測試中心 index.html 沿 JS/CSS/HTML 靜態、字面 dynamic import 與相對 new URL 檔案走訪；[結果](boundary-audit.json) 為267可達碼檔、572依賴、0缺檔、0不合白名單、0研究目錄。此不是新建置、執行階段資產追蹤或全量驗收；正式部署另有明示資料/美術投影和檔案清冊。U3本輪不部署。

關鍵反例：`research/u3/c/prototype.mjs` 不合現行發布白名單；但若誤把研究檔搬成 `src/interaction/quiz/research/example.mjs`，目前路徑正規式本身允許（若被runtime字面引用則可能發布）。U4**不得直接把隔離fixture、答案、故障注入或原型搬入可達src**；應重做受測的最小正式實作，獨立檢查生產依賴樹、白名單和資料投影，確保樣本、答案見證及研究腳本排除。新增合法模組必須使用明確字面import（不假設任意執行期字串路徑被建置工具發現）；新縮圖、題圖、音效與正式資料索引也要有明示發布投影而非新增大目錄全拷貝。

共用衝突點：正式 `workshop.mjs` 82,214 bytes、28條直接出依賴；`activity-view.mjs` 43,426 bytes、27條出依賴。玩家狀態model被17檔直接引用，音訊engine被8檔引用。五線直接各改這些檔案極可能失去事件、owner或資料權威。以下採**先共用契約、分專責模組、最後單一整合者接線**，不建立平行權威。

## 2. U4候選施工批次與責任（未授權，不是排定工期）

| 差異／階段 | 責任與正式位置（新增模組名稱待施工選定） | 依賴及驗收 |
|---|---|---|
| 0 共用底座 | 主協調者專責 `src/exploration/workshop.mjs`、`activities.mjs`、`src/immersive/frame.mjs`、`src/player-state/service.mjs/model.mjs/repository.mjs`、`src/tasks/domain.mjs` 與同一版本遷移，凍結對外接口後再讓各線接新元件；建立樣式語意token、生命週期/音訊owner、取消世代、通知與結果投影 | 無第二套時計、玩家狀態、導航、載入器。先整合舊功能回歸，備份／匯入、重載、休眠、跨分頁接管、pending交易、失敗原子性有合法反例；舊存檔缺歷史證據不臆造。 |
| 1 確認的契約差異 | E音訊：`src/audio`、探索畫面及 `activity-view` 的Q/C/N事件接線；D競賽：`src/contest` 呈現控制和 `activity-view` 既有結果鎖定 | 不改研習／競賽模型或戰力。Q/C/N連續探索原曲，真活動他曲暫停/返場續播同位置；錯ID定點拒絕及真事件合法ID；不延遲結算或音尾強制等待。競賽讀鎖定結果、立即/自動跳過、無臨場分數、同一獎勵/日機會。 |
| 2 A視覺／元件 | `src/immersive/frame.css/activity.css/quota.css`、各領域CSS，實際共用骨架及浮層/功能窗、資訊層級、可讀狀態 | 先提供token與元件界面給 B/C/D/E，不能用通用皮膚強迫全部畫面。六視口等同實際入口，同合法資料，截圖＋操作；保持畫面主體、短橫向、P5戰鬥穩定。 |
| 3 B世界與圖鑑 | `src/exploration/world-selector.mjs`、`world.mjs`、`src/main-city/prototype.mjs`、`visual-world.mjs`、`environment.mjs`、`task-markers.css`、`formal-appearance.mjs`，共用收藏投影與`chronicle-reader.mjs` | 41直傳不加步驟；戶外完整圖/碰撞/定位不變；合法玩家和NPC相互辨識；住宅只有階級/持有，無院籍；造型三交叉篩選；120/80訪問事件由唯一服務交易；獎盃原資料；紀事只已解鎖、學院/內容雙索引、共篇章、不重做書頁；館舍既有功能保留。 |
| 4 C作者與內容呈現 | `src/interaction/quiz/batch1-quiz.mjs`、`src/story/scene-view.mjs/level-adapter.mjs`、新有限內容驗證及`tools/tasks`，`src/tasks/domain.mjs`由主協調者接規格 | 既存70/158/310不無條件重驗。Q必須完整呈現後10秒、10/6、固定自然順序另驗分布，無分級/配額；資產故障、頁面取消不扣額或錯發；N有限可驗證局部匯合/換景，世界location與扣額一節點不變；作者dry-run+真掛載、隔離樣本不公開為正式。 |
| 5 D戰鬥與成長演出 | `src/battle/engine` 只在使用者明確裁決真召物機制後具體施工；`presentation/renderer.mjs`、`runtime/presentation-bridge.mjs`、`src/contest/scene.mjs`、研習呈現/結果 | 戰鬥獨立子空間、既圖與場景殼、有效方形戰場不變、時間權威與跨演出不干涉；召物動真座標且碰撞/推距/命中公平不靠移圖。合法同seed近點/前方方案需用完整數據裁決，不假稱平衡等價；保守17實體壓測仍有容量失敗，須補安全分配（不得丟實體、藏圖／瞬移）及合法上限反例，否則禁止正式接入召喚改動。第5/50/200、任務回原位，研習已完成每次5秒成長，不重做。 |
| 6 E旅程與技術 | `src/immersive/formal-entry.mjs`、`frame.mjs`共用提示連接、`src/exploration/workshop.mjs` 的延遲活動裝載/真意圖預取，`tools/build-development-center.mjs`白名單 | 開場後一次方向不自動導向、首次提示可略/回查；生產用途/持有權威真資料；完整圖/功能先，實測證明裝飾成本才自降。冷/暖、首次活動等待、取消/切頁/旋轉、離開/重入，資源owner/快取及不留計時器；正式開場故事留E。 |
| 7 主協調整合與獨立複核 | 本輪成果決議後再授權。選對已受影響永久測試及六視口實際合法代表流程；清楚區別現有真資料/隔離作者樣本/技術實驗/外部真機；保護CD、P、V、AB正式結案 | 具體施工後先獨立複核；若授權發布，維持11入口測試中心及乾淨來源、版本/遠端資產/iPhone Safari限制核對，不用U3原型占公開入口，不提前公開正式遊戲。 |

### 共用實證矩陣（避免無條件重跑已結案大型批次）

- 跨裝置：既定1280×900、1440×900、390×844、320×720、844×390、1024×360；必要安全區/工具列與旋轉。以畫面、幾何及操作證明文字、焦點、可見目標與必要按鈕，不能以縮小主體、移除內容達標。原生iPhone Safari與實體裝置熱/電力須區分，模擬不等同真機。
- 交易與活動：沿用 `tests/player-state/kernel.test.mjs`、`browser.cjs`、`tests/immersive/session.test.mjs`、`cd-stage2-service-flow.browser.cjs`、`equipment-ux-independent.browser.cjs`、`tests/progression/equipment-comparison.test.mjs`；只在被改動而必要時跑相應流程，不重驗46次研習。
- 探索／圖鑑：`tests/main-city/movement.test.mjs`、`environment.test.mjs`、`tests/immersive/s12-scene-live.browser.cjs`、`s3-multi-action.browser.cjs`；新增首次真實訪問/合法核心NPC對話交易、重進只一次、非法/取消/測試模式隔離、跨分頁及舊檔遷移；不為UI修碰撞或角色尺寸權威。
- Q/C/N作者：`tests/tasks/domain.test.mjs`、`authoring.test.mjs`與`authoring.browser.cjs`、`tests/story/scene-view.test.mjs`、`avg-composition-pairs.browser.cjs`、`tests/immersive/s3-quiz-challenge.browser.cjs`；新增內容語意、圖片解碼、公式布局、固定位置正解與過期回呼，不重跑158版。
- 召喚／戰鬥：`src/battle/engine/official-battle.test.mjs`、`tests/progression/cd-stage2-battle.test.mjs`、`tests/immersive/p5battle-hud-live.browser.cjs`、`cd-stage2-battle-visual.browser.cjs`，加上D線真全時段掃掠、同seed代表普通/首領/任務/壓力結果；使用者先裁決碰撞機制衝突，不重做200關全面平衡。
- 音訊／時間：`src/audio/audio-engine.test.mjs`、`shared-audio-manager.test.mjs`、`tests/immersive/indoor-audio.browser.cjs`、`s3-study-audio.browser.cjs`、`p5-contest.browser.cjs`、`s3-performance.browser.cjs`。需真聽與真機的項目如音質/人類閱讀/趣味不可只以數字判定；實驗只作技術依據。
- 資產：以前後SHA及ID核對全部未授權原資產；只在批准的新增或衍生圖像與索引做必要增量。新縮圖不替換原圖；配色/token不改圖像；裝備28圖兩母圖、正式生產需另外授權與實際四尺寸驗收；正式NPC數待E。不得為了原型維持已無用途的舊館入口圖或新音訊。

## 3. 跨線技術參考（與U2照應）

- [W3C MathML Core](https://www.w3.org/TR/mathml-core/) 是可由瀏覽器原生實作的標準子集，承接C的語意公式；避免把TeX字串任意放HTML或載入未核可外部執行碼。字型及排版需真測，不以標準存在推論手機可讀。
- [W3C CSS Font Loading Level 3](https://www.w3.org/TR/css-font-loading-3/) 描述字型集合ready在必要排版和載入完成後的語意；C的題目readiness不可只等image load，還要必要字形、版面及當代資源owner。全頁其他非必要字型不應卡住Q正規計時；條件與取消需定點實證。
- [Chrome團隊 web.dev code-splitting](https://web.dev/learn/performance/code-split-javascript) 與[按意圖預取](https://web.dev/articles/preload-critical-assets) 說明拆模組節省初載卻可能增加首次互動等待，對E的同情境冷/暖準則有實質作用。不替換現有引擎或框架、不一開始預抓所有玩法／美術。

## 4. 新／調整資產需求的成本界線

現行 `assets/ui/icons/icon-index.json` 有360技能/道具圖示（不含4張512²獎盃），共4,623,854 bytes，單張實際3,946～29,138 bytes、中位數12,467、平均12,844。若28裝備圖保持256² Q95且資料分布接近現有圖示，粗略中位數外推349,076 bytes、平均359,633 bytes；以現行最大值外推815,864 bytes。這只是既有素材統計參考，不是新圖容量保證、下載上限或生圖次數規格。兩母圖4×4／4×3、每格正方、格序不變、透明及同母題形體遞進，首生後必要視覺複核、單格補修；U3不生正式資產。主協調者以 B實際名稱/圖形與界面研究作正式委任基礎。

- 41傳送縮圖、造型/住宅與競賽縮圖可從原有核可素材衍生索引及按需小圖，勿把多百MB原圖當清單首載。圖鑑首次解鎖仍使用原圖及既有索引；未解鎖不下載完整圖作列表背景，不建立新完整NPC立繪。
- 戶外光影、天候、局部動畫先查現存渲染層和實證；子空間用原20張戰場與原院景/既有素材、程式化轉場。U3並未授權新的正式NPC、開場美工、劇情配樂、戰鬥場景替換、28裝備圖量產；未來必要新增素材應明示用途、規格、索引、版權、安全區及發布增量。正式NPC實際人數先待E創作，不以32/院容量推產量。
- 精細視覺及微動效以token、程式幾何、現原美術比例、既有音訊和選擇性衍生縮圖為主；不提議新增大而不必要的依賴。P5環景固定投影、原比例及退出皆保護。
