# U1｜美術、動畫、音訊與實際運用基準

基準：`ab618171eca6925b659c3c2399f511475c5718d4`（本輪U1開始前）。本線讀取資產主表、各類配置索引、實際引用及既有遊玩／工作室影像，未重製、未改正式程式、未重新生成／下載音樂、未重新進行全校美術或戰鬥驗收。這是U2研究基準，不是品質升級方案或施工裁決。

## 1. 全資產索引核對

以 [素材主表](../../assets/manifest.json) 的 `items` 為物理資產權威，與 `git ls-files assets` 以及本機檔案長度交叉比對：4,204筆，ID及path各4,204個唯一值，**0未登Git、0缺檔、0大小不符**，合計474,223,299 bytes。未重算4,204筆SHA或逐檔解碼；歷史美術驗收、來源、授權、SHA仍由主表及原研究保存。各類索引有部分歷史「待複核」描述，不取代後來[正式美術規格](../../docs/10-美術與音樂規格.md)與結案裁決。

| 主表 type（群組） | 件數 | bytes | 用途與對應權威 |
|---|---:|---:|---|
| background／background-panorama | 120＋120 | 117,599,916 | [院景索引](../../assets/backgrounds/scene-index.json)，三景原圖及一對一環景，不為同一景重複算內容 |
| residence／residence-panorama | 41＋41 | 27,885,384 | [住宅索引](../../assets/residences/residence-index.json)，免費及付費住宅原圖、環景 |
| city-map／academy-map | 1＋40 | 58,146,410 | [主城](../../assets/main-city/index.json)、[學院](../../assets/academies/index.json)完整原地圖 |
| city-hall／city-hall-panorama | 7＋7 | 7,921,144 | 主城七館原圖及環景 |
| npc／outfit | 80＋242 | 99,472,672 | [NPC](../../assets/characters/npc-index.json)、[玩家造型](../../assets/outfits/outfit-index.json)，後者120主題男女240加初始2 |
| city-character | 32 | 175,436 | 男女各四方向四格固定Q版 |
| battle-player／battle-enemy／battle-boss／battle-background | 242＋40＋40＋20 | 54,740,636 | [342戰鬥主體](../../assets/battle/battle-index.json) |
| battle-effect | 1,846 | 33,075,888 | [402邏輯類別](../../assets/battle/effects/index.json)，不是1,846種獨立技能 |
| contest-* | 378 | 20,806,953 | [競賽索引](../../assets/contest/index.json)：175獨立美術＋203衍生遮罩（13景、8獸、36道具、12配件、14頭、4後髮、88身體、203遮罩） |
| study-animation | 384 | 3,724,012 | [研習索引](../../assets/study/index.json)30套男女動作母圖衍生影格，6種8格、8種16格，加男女大成功 |
| skill-icon／item-icon／trophy-icon | 320＋40＋4 | 4,976,462 | [364圖示](../../assets/ui/icons/icon-index.json)，正式能力數據379項不等於379張新圖 |
| city-entry-ui／city-reader-ui | 18＋1 | 1,674,104 | 七館入口示意及紀事錄書本 |
| music | 17 | 39,554,554 | [16邏輯曲目](../../assets/music/music-index.json)，其中1曲前奏、循環分檔 |
| sound-effect | 123 | 4,469,728 | [共用音效](../../assets/sound-effects/sound-index.json)，不以呼叫次數等同資產數 |

資產目錄共5,122個Git檔，其中媒體4,960、MD143、JSON19；主表外另有756個有獨立衍生索引的媒體：學院640張512切片66,322,566 bytes、主城6張755,810 bytes（合計646 Q95切片67,078,376 bytes）；戰鬥圖集110頁67,512,376 bytes（`assets/battle/effects/runtime-atlas/`，正式效果圖之派生）。共計134,590,752 bytes，未把衍生物誤當漏登獨立素材。兩種口徑總合608,814,051 bytes是可追溯資產檔總量，**不是網站初載或實際下載容量**。沒有在主表中發現裝備圖示、獨立CG、院徽等類別；`assets/animations`、`cg`、`items`、`emblems` 目錄目前各僅 README，其命名不是已完成美術證據。

重現（儲存庫根目錄；唯讀，小型核對）：

```python
import json, os, subprocess
from collections import Counter
rows = json.load(open('assets/manifest.json'))['items']
paths = set(subprocess.check_output(['git','ls-files','assets'],text=True).splitlines())
print(len(rows), len({r['id'] for r in rows}), len({r['path'] for r in rows}))
print(sum(r['bytes'] for r in rows))
print([r['path'] for r in rows if r['path'] not in paths or
       not os.path.isfile(r['path']) or os.stat(r['path']).st_size!=r['bytes']])
print(Counter(r['type'] for r in rows))
media = {p for p in paths if p.endswith(('.webp','.png','.wav','.m4a'))}
print(Counter('/'.join(p.split('/')[:2]) for p in media-{r['path'] for r in rows}))
```

## 2. 資產實際路由與使用狀態

「正式接線」指目前共用程式及正式資料具備路由；「隔離可看」指已可操作的作者／測試情境，不能視為已量產全部正式內容。按家族列出可查的來源，而非武斷聲稱每張圖每首音訊都曾在真實完整遊戲中使用。

| 家族 | 現行程式／呈現 | 現況與U2品質研究價值 |
|---|---|---|
| 主城與40院 | [地圖配置](../../src/main-city/maps.mjs)→[共用探索渲染](../../src/main-city/prototype.mjs)（`createCityWorkshop`受探索控制器調用，切片、鏡頭、碰撞、固定角色；正式門口由`exploration.onDoor`接管） | 正式可探索，646切片按需；原圖保留供資料館。1,936合法NPC候選位置不是NPC數量。原地圖精細構圖與實際鏡頭視野、HUD遮擋、角色80px比例、地標辨識需以真實操作研究；不重新以全圖品質當作實際探索品質。 |
| 168環景 | [共用場景](../../src/exploration/scene-surface.mjs)、[AVG](../../src/story/scene-view.mjs)按原圖與sphere索引，圖片快取、一對一替換、正常WebGL投影及原圖靜態備援 | 120院景＋41住宅＋7館，三類已接線；正式館場/住宅可進出，工作室可看各原圖和環景。不將靜態備援當作真可拖曳環景。後續重點是固定觀察中心的構圖、特定劇情/情緒照明、室內人物與家具比例，與正式玩法內容是否匹配；不用先新增168個三維空間。 |
| 80 NPC立繪與Q版 | [scene-view](../../src/story/scene-view.mjs)預載獨立NPC圖層、保留場景原圖／環景；[戶外drawNpc](../../src/main-city/prototype.mjs)取 `CHARACTERS[n.gender]` 的idle第一格，與玩家共用男女Q版 `characters.mjs` | 80立繪可供劇情選用且已有單雙人構圖驗收；未見80專屬戶外Q版，當前NPC樣本共用男女通用形象；正式NPC名冊／配置未量產。已知呈現缺口是將來正式探索時不同NPC身份與世界居民不夠視覺區別，而非要求80張立繪變Q版或在此批生成1,280角色。 |
| 玩家造型242正面＋242戰鬥圖 | [正式所有權與路徑](../../src/main-city/appearance-authority.mjs)、[商店私宅呈現](../../src/main-city/formal-appearance.mjs)、[戰鬥畫面](../../src/exploration/activity-view.mjs)將合法穿搭 `-front.webp` 轉同ID `-battle.webp`，不影響戰力。戶外及研習仍以性別固定Q版 | 造型已能合法買／換及戰鬥實際運用；戶外Q版不跟換裝，並非已正式承諾逐裝戶外貼圖。U2可研究造型收藏價值、在不同情境讓玩家感受自己穿的裝，以及動畫、材料與畫面成本。 |
| 研習384格 | [場景腳點及動作配置](../../src/study/layouts.mjs)、[study/workshop](../../src/study/workshop.mjs)，40院對應原背景、30套共用性別動作、真播放與成長 | 現有14動作、額外慶祝，P5已修同院跨批連續、逐次累積；不是新缺陷。原圖畫中室內深處小人物可加強看清動作、學院特徵及成功情緒；研究不必重做384影格，不得改5秒或研習公式。 |
| 13項校內競賽 | [競賽演出](../../src/contest/)、[正式活動](../../src/exploration/activity-view.mjs)、[素材工作室模組](../../web/development-center/contest-workshop.mjs)使用身體、頭、後髮、衣/膚/髮遮罩、道具、場景，正式結果仍由競賽權威 | 13場景175獨立圖、203遮罩已正式採用，動態預覽可切各種造型、配色，並非靜態背景裝飾。U2應比較不同競賽畫面的運動方向、演出節奏、角色辨識；保留原學院特色，不因13種玩法強迫相同鏡頭。 |
| 戰鬥主體、技能/道具特效 | [活動共用入口](../../src/exploration/activity-view.mjs)以battle-index和effects/index載入玩家、敵人、背景，預載合法當場敵人以免首幀死亡不可見；[共用呈現橋](../../src/battle/runtime/presentation-bridge.mjs)→[renderer](../../src/battle/presentation/renderer.mjs)，`formal-mappings.generated.mjs`依實際事件，atlas快取 | 342主圖、64×4技能/40道具＝296邏輯效果829來源段、402正式特效，不是每一段都獨立新圖。任務戰鬥與校外同權威引擎；敵人瞬時生死可見性已完成CD定點修正；U2應看密集戰鬥辨識、特效覆蓋、情緒與鏡頭，不重跑200關。子空間與召喚專案見下。 |
| UI與閱讀 | [ability-presentation](../../src/progression/ability-presentation.mjs)及[ability-view](../../src/progression/ability-view.mjs)共用各階及道具圖示；[equipment-ui](../../src/progression/equipment-ui.mjs)、[equipment-comparison](../../src/progression/equipment-comparison.mjs)現有純文字比較；[chronicle-reader](../../src/main-city/chronicle-reader.mjs)引用書本圖；[main-city/ui](../../src/main-city/ui.mjs)舊館舍圖文選項使用18個入口圖 | 364技能、道具、獎盃圖示已保留正式表；28裝備沒有專屬圖，見下。18館舍入口美術仍可在美術工作室的主城原型看到，但現行正式探索門進入另由`exploration.onDoor`與scene/workshop管理，不能把18張圖當成正式HUD已全部使用。尤其歷史名稱「本週競賽」「week」素材不能恢復為正式時間制度；U2逐張判斷可否重用視覺而去除舊詞義，不強行接入。紀事錄書本實際運用，正式收錄與開場專屬資產尚未完成。 |
| V局部環境與程序化美術 | [視覺世界](../../src/main-city/visual-world.mjs)、[圖層資料](../../src/main-city/visual-map-data.mjs)、[程序化戰鬥](../../src/battle/visual-procedural.mjs)及[正式policy](../../src/battle/visual-policy.generated.mjs) | 原41圖150候選，125已採（73遮擋52環境），25不採；244戰鬥來源段真事件增強、未新增美術，實際施工清冊[對應位置](../../research/academies/visual-render-disposition.json)與[前後證據](../../research/academies/visual-render-comparison.jpg)。未採用位置不是欠帳。局部水、光、汽、前景能提升生命感，U2研究自然度、可見性、幀時間、重複疲勞，不擴大成全量再施工。 |
| 音樂、環境聲與音效 | [共用音訊](../../src/audio/README.md)，[正式事件與音效](../../src/audio/formal-audio-map.generated.mjs)，[探索會話CityAudio](../../src/main-city/environment.mjs)→[正式探索workshop](../../src/exploration/workshop.mjs)，配合活動owner、背景暫停及離開釋放 | 詳第5節。 |

## 3. 代表畫面與原圖對照

本線實際打開並檢視同一份Git基準內的4張原美術及8張既有Chromium／工作室證據（部分僅存在Git物件，由 `git show ab618171:<path>` 直接讀回）。照片是歷史工程證據，不冒充本輪新實玩或真機測量；本輪未額外保存多張重複截圖。下表為直接觀看所得的質性結論，操作／效能由U1其他線擴充。

| 實際圖像來源 | 直接觀看結果 | 研究含義 |
|---|---|---|
| [數學原景](../../assets/backgrounds/01/01-01.webp)、[球面](../../assets/backgrounds/01/01-01-pano.webp)、[NPC](../../assets/characters/01/01-01.webp)、[原地圖](../../assets/academies/01/maps/math-formal.webp) | 同一學院金白拱廊、群山與明亮庭園有一致特色；原人像衣飾、輪廓、手勢細緻，地圖構築與原地景具有風格連續性。球面原檔呈水平延伸，與投影後視野不同。 | 保留原美術設計價值，而不把原始方圖與投影球面直接比較「哪張更好」。 |
| [單人](../../research/new-design-immersive/P5-final-evidence/public-progression-avg-single-portrait.webp)、[雙人](../../research/new-design-immersive/P5-final-evidence/public-progression-avg-double-portrait.webp) | 手機直向的AVG背景接近全畫面，單人全身清楚可識別；雙人平衡，無昔日獨立縮放造成明顯失衡問題，仍自然留下人物上方大片天空；對話位於下緣。 | 既有P5修復有效，非必須重做。可針對情緒／角色表情、多人站位及特殊構圖再研究實際效果，不代表現有單人/雙人構圖失效。 |
| [研習直向](../../research/new-design-immersive/P5-final-evidence/study-final-390x844.jpg) | 場景近正方形利用直向可用寬度，恢弘數學學院室內畫面漂亮；人物在大殿下方很小，能辨認位置但動作細節遠弱於原192²影格。上下有獨立控制及成長信息的空間。 | U2品質上限：在不任意裁景、遮額度、縮放造成失真或改研習時間的條件下，研究如何充分看見動作、使加成與成功感自然出現。 |
| [競賽演出工作室](../../research/new-design-immersive/P5-final-evidence/art-contest-module.webp) | 競賽角色、場景及中央器物可辨識；右側是工作室控制，不是正式玩家HUD。 | 可把場景與角色演出用於正式舞台，但不據此斷言正式直向仍有工作室留白。應按13類實際競賽代表場景研究。 |
| [住宅環景工作室](../../research/new-design-immersive/P5-final-evidence/art-panorama-residence.webp) | 木材、光線及獨立玩家人像可看到，工具視窗比正式遊玩窄，周圍有大量測試區。 | 靜態/工作室構圖不能當成正式滿版缺陷；可研究住宅與持有造型、收藏及活動的遊玩價值，驗證正式路徑。 |
| [戰鬥特效組合工作室](../../research/new-design-immersive/P5-final-evidence/art-effects-combo.webp) | 可看不同人物／敵人／召喚特效並存，技能形狀與色彩有辨識，但人物輪廓被多層特效包圍。 | 是密集視覺風險的具體例子，非正式遭遇必然遮擋或數值錯誤證據；以同一戰鬥事件錄影比較焦點、攻擊來源、時間及辨識。 |
| [裝備雙選](../../research/equipment-ux/public/390-dual-craft.jpg) | 於直向共用比較表順序明確，仍為純文字「主詞綴＋階」名稱；沒有裝備視覺身份，長列表需要讀數字。 | 保留已通過交易、比較表差值、候選中斷規格，28圖示與名稱可增加玩家直覺及情緒價值而不新增比較欄或確認步驟。 |
| [能力直向基本介紹](../../research/cd-final/ui/390x844-role-basic.jpg) | 現有技能圖示即使列表縮小仍有藍色剪影／線條可認出，基本資料與階級分層自然。深青/金的共同介面易辨識，但多個圓角框、邊框與按鈕重複使整體偏管理面板。 | 圖示的既有一致畫風可作新裝備對照；U2考慮介面藝術語言與資訊表情，不降低必要數值可讀性。 |

## 4. 已知必查案例：子空間、召喚與裝備

### 4.1 任務戰鬥子空間、環景戰場
現行程式直接證據：
- [任務config驗證](../../src/tasks/domain.mjs) 47–81：合法背景限定 `assets/backgrounds/AA/AA-SS.webp`，同院且室內時必須對應場景。合法作者樣本 [sample.mjs](../../src/tasks/sample.mjs) 使用數學學院原圖 `assets/backgrounds/01/01-01.webp`、指定一般敵人。
- [activities](../../src/exploration/activities.mjs) 的 `battleBackground` 帶入任務指定原圖／室內原圖，校外取stageInfo.backgroundPath；[activity-view](../../src/exploration/activity-view.mjs) 313–330建立720正方形Canvas、載入正式戰鬥美術、`beginBattle(...,{background,snapshot})`。未給場景背景時是一般戰鬥背景fallback。
- [renderer](../../src/battle/presentation/renderer.mjs) 接靜態背景及2D actor/event。未找到任務戰鬥掛載正式球面投影、依環景方向渲染戰場，或空間扭曲／結界進入的獨立通用子空間流程。正常P淡入淡出並非已完成原構想的光效轉場。

所以「任務定點2D戰場」及共用引擎已接通；「原120院景可當靜態任務背景」具備；「120環景與20校外背景之合理安排、子空間藝術語言及完整轉場」仍未實現原構想。這是U2研究事項，不是CG全部失效，也不能單憑構想就新增副本或改判定。素材原圖多是平視或具深景空間的情境，未必都天然適合45°俯視正方形戰場，直接移植需驗證投影、畫面前後層、主角／敵人腳點、移動區域與重要場景物件遮擋。既有[CD敵人可見性修正](../../research/cd-remainder-phase2/A/README.md)已完成，早期一擊消失不當成現行缺陷。

### 4.2 召喚協戰實體防重疊
`FORMAL_VISUAL.persistentActor` 確認五個持續實體的圖像路由：
| 技能ID | 實體素材 | 獨立分件 |
|---|---|---|
| 10A | fx-10-A-body | 無 |
| 14B | fx-14-B-doll | fx-14-B-arm-l/r |
| 18A | fx-18-A-totem | 無 |
| 20A | fx-20-A-turret | fx-20-A-barrel |
| 35A | fx-35-A-summon | 無 |

由 `node --input-type=module -e "import {FORMAL_VISUAL as v} from './src/battle/presentation/formal-mappings.generated.mjs'; console.log(v.persistentActor,v.actorParts)"` 重現；影像是正式特效主表套用實體定位，表中的五項不必然等同所有S類傷害技能。引擎`skills.mjs` 90–97：14B/18A/35A直接從 `r.aim` 生物件，多個召喚共享點；其他技能使用 `pt(r.origin,r.side,(i%3-1)*r.width*2)`，序號1即原點，超過3則槽位循環。10A／14B具有可移動召喚，`skills.mjs` 233–239更新攻擊追蹤位置。[geometry](../../src/battle/engine/geometry.mjs) 270行明文「No collision body for ordinary summons or 35A decoy unless an explicit future approved authority adds obstacle behavior」。[renderer](../../src/battle/presentation/renderer.mjs) 205–207由實體id轉貼圖，腳點定位、持續姿態，未見玩家同隊獨立排位邏輯。**已確認存在可以同位置重疊的結構性風險**，不是僅憑過去玩家回報推定；本輪尚未重新捕獲全部實際重疊場景及不同數量的逐幀量測，不聲稱所有技能皆必然重疊。

玩家裁決要求排除召喚本體的重疊，攻擊特效可交疊。U2需涵蓋上述召喚實體、獨立圖層與其他可能因後續會話新增的合法協戰來源；以實體／玩家像素覆蓋及辨識研究，區分「純視覺偏移」和「真座標改動」。若移動只是視覺偏移，攻擊射出點、範圍或命中提示可能錯位；若改權威座標，將改真攻擊距離及選靶，不得逕自採用。可先以代表靜止、多召喚位置衝突、移動追敵和陷入邊緣的真引擎事件做隔離比較，再決定配置方法；本輪不提出封版排列或改任何判定。

### 4.3 28件裝備名稱及圖示
[裝備資料](../../src/progression/equipment.mjs) 22、107–109以7個主詞綴×四階建立28種基底名稱，實際例如「傷害武器・I階」「暴擊率武器・I階」「暴擊傷害武器・I階」「基礎生命上限防具・I階」「冷卻飾品・I階」「數量飾品・I階」「範圍飾品・I階」，並非專屬裝備名稱。全量索引未出現equipment-icon，既有UI比較表內沒有對應專屬裝備圖像；[裝備圖示要求](../../UI與UX整體規劃.md#equipment-icons)已保存。該缺口被玩家列為後續改良構想，未授權生圖；保留原28基底、19詞綴ID、四階、候選交易、精確比較語義。待U2評估兩母圖4×4及4×3，列序、比例、安全留白與小尺寸可辨識；不能把「整體品質」視為新圖的稀有度、或將裝備圖示強制成戰鬥外觀。

### 4.4 技能、道具及其他美術使用
379玩家介紹與當階詞綴權威已完成；玩家介紹不是原始研究所有美術想像的實現證據。實際特效以正式引擎事件、映射/素材為準，尤其35A等召喚外觀與真實傷害型態須區別，未獨立核對每項技能原初提案與終版動作差異（U1其他玩法/歷史研究線負責完整技能機制溯源）。CD裝備比較及候選中斷已由[裝備UX證據](../../research/equipment-ux/README.md)定點確認；U2應把新名稱及圖示排進目前畫面而不是恢復工程字眼、A/B標示或重寫選擇契約。開場、新手引導、一般正式NPC、特定情緒CG等未量產；美術索引沒有開場CG、80位表情版本或獨立NPC步行圖，不等於每項都必須新做，需配合故事與美術方向評估。

## 5. 聽覺體驗基準及研究機會

- [正式Music索引](../../assets/music/music-index.json) 16曲／17檔：一般5、魔王5，輕快競賽3、熱血3。N03前奏與循環分開；研習只引用Loop Town（light-03）和Bright Eyes（light-02），無新音檔。正常活動中的專用配樂按既有權威選擇並維持同場／同賽；同院長程研習不換批重抽。原音樂主表與實際檔案存在、容量一致；本線不取回第三方曲式或重新生成、未作完整聲音盲聽與實機試聽。
- [CityAudio實際程式](../../src/main-city/environment.mjs) 預設playlist是三首既有輕快競賽曲Sunny City/Bright Eyes/Loop Town，其註解仍稱 `provisional city audition tracks`；代表當前播放方案具備，不代表已定全校永久探索曲庫。正式探索使用[workshop](../../src/exploration/workshop.mjs) 67–78建立同一owner，從戶外／室內會話適當抑制，真正專用活動才暫停，返回續原曲。不另建背景播放器；[室內音訊修復實證](../../research/indoor-audio-fix/README.md)已驗使用者直接進室內等流程，不將該缺陷重新列待修。
- [CityEnvironment](../../src/main-city/environment.mjs) 有dawn/day/dusk/night、clear/cloud/rain、預設autoDay/autoWeather、60秒原型循環及固定種子粒子。戶外天候聲為程序化噪聲／濾波，非獨立正式環境音檔；入室/背景停止，主城無腳步聲。這是現行美術演出能力，並非正式曆法、天候概率或最終日夜節奏裁決。
- 123共用音效含47重用及76新增，實際語義映射及共用來源由[sound-index](../../assets/sound-effects/sound-index.json)、[正式事件映射](../../src/audio/formal-audio-map.generated.mjs)及[音效來源](../../assets/sound-effects/SOURCE-LIBRARY.md)管理。共享音訊管理器及按需解碼、owner、獨立音樂/音效/全域靜音保持。不能只以聲音種類或發聲量判斷聽覺美感；之前戰鬥打擊感與聽感實測已接受，不重跑全部123音效驗收。U2代表流程可比較長期探索聽覺疲勞、跨院／入館／開始活動／返回的連續感、不同院景的聽覺識別、戰鬥密集聲源是否掩蓋重要訊號、音效力度節奏及必要環境聲。資產授權、真實手機耗電／音訊延遲及播放失敗仍需分層實證，不先假設要增加曲目數量。

## 6. 建議 U2 深入題目、優先與分工

| 優先 | 方向 | 證據及相依性 |
|---|---|---|
| 高 | D戰鬥：子空間與召喚可辨識、畫面主體、同事件比較 | 已確認子空間尚未實作及召喚重疊結構風險；與知識庫「權威事件＋視覺代理、穩定槽位」銜接；須避免視覺攻擊位置錯示及數值更動。 |
| 高 | A/F：28裝備名稱、圖示及獲取回饋 | 確定28基底現為主詞綴生成名稱，無專屬圖；先定藝術方向與可辨識小圖要求、與目前比較及交易界面相容，非本批生圖。 |
| 高 | B/C：NPC探索辨識及正式內容演出承載 | 目前固定NPC通用男女Q版、80核心立繪已存在；正式配置、題目、劇情未量產。研究戶外與AVG共同角色身份、必要新素材及情緒/人物進出場能力，在E之前建立成熟決策。 |
| 中高 | C/E/G：既有人像、競賽與研習的實際呈現上限、獎勵節奏 | 現有藝術可用且正式驗收已通過；研習觀察人物偏小、動作品質折損、競賽要按場景功能而非統一縮放。畫面尺度、可見性、資訊、手機短高視窗及同源素材比較，不重開P。 |
| 中 | B/F：環景、住宅、館舍、場景動態及資產重用 | 18舊館舍入口圖、168環景、125局部改善具備使用路由但正式採用程度不同；以具體用途評估保留、重組、重製或不使用，不為消耗圖量而恢復舊週制。 |
| 中 | B/E/G：日夜、天候、探索聽覺與音訊層次 | 可從現有原型能力做觀察，以正式決策釐清時間與曲庫；無須為圖面美觀接入新世界計時或大量音訊。 |
| 全線 | A/G：視覺藝術語言、實際素材呈現、效能／裝置證據 | P5正式可用不代表品質上限；已看見重複框、控制與真美術焦點的取捨；角色/戰鬥/AVG/挑戰不必同模板。所有改良應用相同情境做前後比較，保留資料完整與正式權威。 |

**界線與未證明事項：** 本線已核對全物理資產類別、主要正式與工作室引用及代表畫面，未逐張視覺複核所有4,204筆、未新逐幀驗證38個以上玩法、更未實測真實Safari或iPhone功耗。現有圖層、音效、圖示未充分運用的候選，只有在真玩家價值、未來正式內容及成本比較後才會形成U3裁決。不新增資產、不變更既有正式採用、不從本盤點自行啟動U2。
