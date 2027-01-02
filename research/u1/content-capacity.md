# U1｜未來正式內容承載能力
基準 main `ab618171eca6925b659c3c2399f511475c5718d4`；2027-01-02。僅盤點及隔離實測，未創作正式內容、未變更資料／程式／素材。此處「可用」指現有工程能力，不等於內容完成；建議非裁決。

## 實際承載矩陣
|能力|現況、來源與限制|U2研究|
|---|---|---|
|AVG 0–2位、說話者、角色出入、逐段切換|已具共用底座。 `src/story/scene-view.mjs` 的 validateStoryStep、show/commit、composeNpcGroup 校驗美術索引並共用場景環景、立繪、說話者明暗、保持同場角色DOM；實際點按既有隔離fixture跑出0→1→2→2→1人及跨場景。此是共用呈現器，不代表正式任務已有逐段換景。|保留構圖技術；檢查情緒焦點、人物進退場演出與轉換節奏，不預設每句需要動畫。|
|多人、表情、人物動作、特殊構圖|最多2人硬性約束；NPC索引一個path/角色，沒有表情variant或第二套舞台動作契約，也沒有第三人、特寫、聚焦、自訂站位。角色顯隱與說話高亮不等於表情或動作。已有其他系統動畫不可直接算AVG可用。|高優先，量產前決定哪些表情／動作只需可重用程式演出，何者需要新美術；以搞笑、緊張、恐怖、感人、熱血各代表情境比較，不先大量生圖。|
|劇情情緒及選項|既有隔離 `src/story/fixtures.mjs` 有午餐笑點和兩選項，可實際點選；`src/story/workshop.mjs` 有舊示範故事流程、共用BGM與音效。現行 `src/tasks/domain.mjs:narrativeFromData` 僅單一sceneId、npcNames/npcIds、paragraphs（speaker/text/visibleNpcIndices/speakerIndex），只接受next，不能將舊示範選項、舊故事週當成正式任務功能。|決定正式對話選擇的演出及非排他規則；用文字節奏、音訊與視覺對照，不製造額外不可補救分歧。|
|回憶、夢境、幻覺、時間跳轉、特殊事件|正式單支點單sceneId，無時間標籤、回憶濾鏡、轉場型別或逐段背景欄；共用scene-view可接受下一step不同sceneId，但正式activity-view固定以s.sceneId渲染。現有學院場景可敘述夢境題材，不等於共用演出模式。|高優先：比較最小演出語彙（畫面／聲音／時間提示／背景切換）及跨支點方式，評估資料校驗、返回位置、讀取及重播責任。|
|特殊全畫面美術、音樂|正式AVG寬直橫 art-led 場景，支持正式背景/環景，非任意事件CG；現行正式資料schema無CG/eventMusic/SFX cue。隔離story-workshop僅推薦池固定循環track及互動音效；正式音訊須由世界/活動控制，不代表每段可配樂。沒有實際聽覺品質驗收。|高優先：可選CG、事件音樂／環境音轉接／短演出與跳過不跳結算，保留普通段落低成本。避免為每段強制新增素材。|
|正式Q圖文| `src/interaction/shared/prototypes.mjs` 明確10題、10秒、4個不同文字選項、唯一正解、6對通過； `src/tasks/domain.mjs:validateTaskQuizBank` 另檢查資料識別、來源、重複題、白名單圖型；`quizDiagram` 只支援rect/triangle/orbit/moon；正確、逾時、解析與免費重抽底座都有。圖型真Browser驗證（矩形出圖、回答成功）。|高優先：形式仍維持已裁決四選一，研究安全圖片、表格、圖表及選項圖文/符號的資料語彙；原始SVG白名單不等於任意圖型。|
|長文、不同題型|文字可直接送render，但未有長文閱讀負荷/圖文複合/公式/圖像選項、填答、拖曳、多選等正式題型的驗收與結算契約。題目不限長度不表示10秒足以閱讀。|先研究10秒限制之下的題面長度、圖示可讀性、手機佔位，異題型需另裁決，不自動改已定案問答規則。|
|C 70/158/310、作者介面|現行 registry 實數70核心、158版本、310代表題材；正式 `resolveChallengeConfig` 校驗院版適用、configId/revision、原版resolver、五項引導；`tools/tasks/authoring.mjs` dryRunAuthorBundle 與D03資料包證實外部任務配置可進正式同核心、作者有CLI，非全部任意配置可解，也非310正式題庫。此次不重跑158。|作者工具優先：版型schema、可解見證、負例、難度/題材自然性、引導和素材一致；量產需逐盤合法見證及難度審查。|
|探索與Q/C/N/B接合、任務物件| `tasks/domain.mjs` 分別校驗四支點、固定位置/NPC、跨院及前置條件；`exploration/activity-view.mjs` 同活動容器與返回。D03真流程跨院成功、失敗免費、交物與回報、取得技能及存檔。B另由同基準B線真戰鬥、取得碎片與返回探索驗證；不是單場正式故事四型全數已創作。|整體路徑已可用；品質研究重心從工程串接移到自然敘事動機、避免任務清單取代遊戲、不同類型之間轉場與結果表現。|
|NPC正式互動、作者包裝|開場自動承接、任務行動列表、固定點及NPC對應、合法跨院、領交物和回報具實際流程；`tools/tasks/authoring.mjs` 是離線資料維護與dry run，不是視覺劇情編輯器。正式故事路線目錄、紀事錄索引目前僅README。|高優先：作者可預覽每一段/圖/場景以及任務依賴與角色出現，將演出與正式狀態責任分離；避免開發過重。|
|紀事錄、資料館及遊藝館| `src/main-city/chronicle-reader.mjs` 有短、中、長章隔離樣本、小字/標準、分頁與曲面翻頁；實際公開測試中心打開長篇13頁，按下一頁成功。正式 `activity-view.mjs` formalScope 明示「尚無可回顧的篇章」。主城市館舍 `ui.mjs/fixture-pages.mjs` 的資料館是技能道具、學院／場景圖鑑及閱讀的唯讀預覽；遊藝館僅連向interaction工作室，現行探索正式館舍除紀事錄等明確活動外其他功能尚未開放。非正式收藏、解鎖、遊戲回放系統。|中高優先，正式內容完成前先研究收藏/讀本/回顧導覽資料、章節呈現、遊藝館與已完成挑戰關聯；不恢復退役故事週與固定40關。未實玩所有館舍，不以靜態路由等同真操作。|

## 最新本機實測與畫面
Chromium 151.0.7922.34，本機 HTTP。桌1280×900、手機模擬390×844及844×390，非iPhone實機。代表性取樣，非全範圍窮舉。

- `tests/tasks/authoring.browser.cjs` 使用現行D03既有隔離作者包（無正式內容），實際按鍵10題失敗→免費重抽→成功→3段N→領物→跨院02 C14-1 外部盤真解→返回交物→回報01A-I→重載保存。查驗故事100→97，失敗不扣額，JS/HTTP錯誤0；重載後檢查三方向、不超視口。 [結果JSON](evidence/content/authoring-results.json)，[挑戰結果](evidence/content/author-challenge-result.webp)、[技能取得](evidence/content/author-acquisition.webp)。
- 共用正式AVG樣式的隔離視圖，使用已有demo-a第一支點及原美術；實際點按繼續及選項，0→1→2→2→1人，跨場景切換。 [桌](evidence/content/avg-desktop.webp)、[橫](evidence/content/avg-landscape.webp)。畫面主體足夠，橫向兩角色完整但較小，情緒差異仍主要靠台詞，不必先做三人以上構圖。
- 既有 mountLevel 隔離四選一問答，真點開始、矩形SVG顯示與回答正確。 [直](evidence/content/quiz-diagram-portrait.webp)。截圖白色頁底是獨立測試容器，不是正式探索介面；不據此認定正式UI留白。但圖題內容可讀，長文＋大圖在短時計時下仍缺同場壓力測試。
- 公開測試中心本機 `#chronicle` 進長篇正文（13頁），真點下一頁。 [桌](evidence/content/chronicle-desktop.webp)。書本美術清楚，長篇閱讀基本成立；與正式無可回顧篇章須區別。 [代表操作JSON](evidence/content/representatives.json)。
- B同基準跨線驗證：[真任務戰鬥](evidence/flow-b/task-battle.webp)、[戰鬥結果](evidence/flow-b/task-result.webp)、[完整資料](evidence/flow-b/workshop-results.json)，實際合法製作/裝備後NPC承接→戰鬥→01D碎片1、故事100→99→返回探索，零JS/HTTP。
- 另嘗試舊 `tests/tasks/cdv-browser.cjs` 代表初始40，舊 `[data-exploration-map]` selector已失效，故停止該舊harness。新版D03及B線獨立合法流替代證據，不能把舊測試失效當成遊戲故障或宣稱同一趟四型全程完成。特殊情境/全畫面事件CG/逐段音樂未提供實例，不作虛擬測試宣稱。

## U2建議分工
1. A演出與作者資料：正式 narrative 由固定一景逐句擴充的必要性、常用情緒演出原型、素材重用；先定資料語彙，再定需求。與音訊/資產線共同研究。
2. B問答承載與正式 challenge 量產工具：手機實際長文圖表與圖像選項代表測試，已定四選一契約不擴張；作者預覽、合法見證與可讀引導。不要全158重跑。
3. C玩家任務節奏/收藏與館舍：跨系統回饋及玩家能理解下一步；正式紀事錄、資料館、遊藝館承接能力與待量產內容。依賴A/B資料契約，不排入U1施工。
