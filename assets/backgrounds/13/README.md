# 13 靈魂學院｜背景美術生產紀錄

**完成狀態：3／3**（正式WebP已匯入；所屬批次ChatGPT外部A通過（既有美術證據不變））。本文件為院別生產紀錄，非平行配置或可用素材索引。

正式設定：[完整創作稿](../../../world/academies/13-靈魂學院/完整創作稿.md)、[第06批代表場景研究](../../../research/全校橫向研究/06-代表場景研究.md)。正式名稱與研習指定以[scene-index.json](../scene-index.json)為準，可用素材以[manifest.json](../../manifest.json)為準；遵循[全校量產SOP](../README.md)。

## 三景正式配置（引用既有索引）

|順序|場景名稱|素材識別碼|正式路徑（相對儲存庫根目錄）|固定研習背景|
|---|---|---|---|---|
|01|有無丘・白架斜湖望坡|`bg-13-01`|[`assets/backgrounds/13/13-01.webp`](13-01.webp)|是|
|02|萬身之城・三門把藍瓦街|`bg-13-02`|[`assets/backgrounds/13/13-02.webp`](13-02.webp)|否|
|03|老釉坡・白釉半棚|`bg-13-03`|[`assets/backgrounds/13/13-03.webp`](13-03.webp)|否|

## 學院整體美術方向

以本院完整創作稿第一章、第13-S1～S3場景（L191–210）、第06批研究§13及其橫向製作摘要、正式場景索引和封版背景SOP／介面規格為依據。共同精緻半寫實奇幻插畫，採蜂蜜黃、赤橙泥土與暖黃白石牆為底色，由靛藍灰色見身岩、白藍天然岩弧、老藍瓦及局部釉面形成對比，古木與陶石的實在質感；避免亡靈、鬼城、幽靈全身剪影、靈魂交換或蒐集等錯誤印象。所有接合顯紋、居民及互動樣件另層。三景分為斜湖低丘全景（安靜而完整的固定研習）、暖色街坊實用門把及雙向共居家具的中景、薄岩裂隙旁低矮半棚的器物尺度近景。場景放大辨識三條分離靛岩、三型門把及深藍槽架等真實地標；固定空桌椅與傘舖架具屬背景，臨時互動試件不入圖。

原生 ImageGen 1:1 各一次生成，三景同時提出請求，實際陸續回傳逐張看圖。實際請求開始 UTC 2026-12-25T05:14:46.750Z，生成側三張自檢紀錄完成 UTC 2026-12-25T05:17:33.438Z。各張個別回傳時間未單獨留存，endUtc 為完成此組自檢紀錄時間，不虛報獨立生成耗時。

## 各景構圖、生成提示詞與品質驗收

依封版SOP，以各景固定層為準，生成者每張實際看圖自檢、修正重檢；三景自檢合格才交分離的獨立審查者，後者依原稿逐張看圖，不使用生成者評級作判定。

### bg-13-01｜有無丘・白架斜湖望坡

- 自檢初次→送審：A→A。
- 自檢實際判斷：三條深靛實岩大小各異、以真草間隔；前景兩長凳及低石木望台承重合理，中景斜岸淺湖、赤橙砂岸與遠丘天然白架斷弧完整。白架真岩具有天然裂面，無巨客輪廓或接紋；光色、透視、安靜研習構圖及獨立層均正確。
- 獨立審查首次→最終：A→A。三段靛色石沿確有草地間隔，暖橘湖岸、蜜黃丘陵、半貝狀白架斷弧、雙木凳和低臺清楚；無整獸或長期顯紋，透視平衡、光色舒適，可直接採用。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:14:46.750Z／2026-12-25T05:17:33.421Z。平行工作時間不可加總。

**初次完整生成提示詞**

Use case: stylized-concept. Original game environmental background, native 1:1 square PNG, finely painted semi-realistic fantasy illustration, mature storybook environment concept art, convincing grounded natural materials and spatial perspective, luminous but soft natural light, tactile and painterly, warm honey and ochre earth, indigo-gray and chalky ivory local stone/ceramics, restrained blue accents. Beautiful world landscape, not a game UI. No people, NPCs, creatures, spectral silhouettes, ghost motifs, symbols, handwriting, typography, watermarks, borders. No movable props or dynamic interactive magical effects baked in. Full-square image carefully composed with readable landmarks and relaxed central area. Scene 1: 有無丘・白架斜湖望坡. A serene open-air view from a semicircular low hill downward toward a shallow peaceful diagonal lake (a diagonal shoreline, not gravity-defying water). Foreground honey-ochre grassy mound with EXACTLY THREE distinct exposed indigo-gray natural rock ledges, differing in size and length, each visibly separated by real contiguous golden grass; no interconnecting rocks or glowing contact lines. Two grounded ordinary wooden benches with realistic legs, and a low unobtrusive real stone-and-wood viewing platform on the slope. Midground lake reflects the warm orange-red sand shoreline, low vegetation, broad calm water. Distance: a line of natural elongated chalk-white and pale-blue stone ribs/partial broken arcs embedded into the honey-yellow hills like a half-open seashell, grounded and fragmented, neither architectural arches nor bones or animal bodies. Blue sky, gentle afternoon, quiet pastoral sweeping low-hill vistas and room to rest; no giant animal shape, no full outline, no floating stone, no contact patterns, no hats, no birds. Composition builds layered landscape with three unconnected near ledges in clear view and far white rib formations unmistakable against ochre landscape.

沒有局修或重製。


### bg-13-02｜萬身之城・三門把藍瓦街

- 自檢初次→送審：B→B。
- 自檢實際判斷：藍瓦、暖白石牆、棗紅木、長條／圓環／扁扣三型真把手、左側空桌及相對坐向、右傘舖竹環與藍布、遠大樹俱全。三只杯握位可辨，其中一只握處不清楚，且釉接件細節無法在小螢幕辨認，僅為次要工藝細節，不妨礙門把與雙向共居核心地標；另層可獨立呈現。無居民及假靈體，材質結構可信。
- 獨立審查首次→最終：B→B。藍瓦黃白石牆棗紅框、三種真門把、右傘舖及左同桌雙向椅完整，遠樹自然。桌面已有三個靜置杯，略減樣件更換彈性，可在其他獨立區域呈現操作物，不影響正式背景。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:14:46.750Z／2026-12-25T05:17:33.430Z。平行工作時間不可加總。

**初次完整生成提示詞**

Use case: stylized-concept. Original game environmental background, native 1:1 square PNG, finely painted semi-realistic fantasy illustration, mature storybook environment concept art, convincing grounded natural materials and spatial perspective, luminous but soft natural light, tactile and painterly, warm honey and ochre earth, indigo-gray and chalky ivory local stone/ceramics, restrained blue accents. Beautiful world landscape, not a game UI. No people, NPCs, creatures, spectral silhouettes, ghost motifs, symbols, handwriting, typography, watermarks, borders. No movable props or dynamic interactive magical effects baked in. Full-square image carefully composed with readable landmarks and relaxed central area. Scene 2: 萬身之城・三門把藍瓦街. Inviting softly sloping broad street descending between warm yellow-white masonry buildings with old cobalt-blue tile roofs, date-red wooden beams and frames, indigo wool cloth curtains, weathered stone paving. Clearly show differing real physical door handle types in distinct close readable places on several ordinary wood doors: long horizontal handle, round metal/pale ceramic ring and flat clasp. Side-on left foreground outdoor tea seating: two empty benches facing the same central wooden table from opposite directions, not both toward camera, at least one section wood and another local simple porcelain inset stone edge; a few same-size real cups with differing practical grip forms on display. Right foreground cozy old umbrella shop fixed bamboo hoop racks with different sizes of bamboo hoops and folded blue fabric, empty of people. In the distance a single broad spreading old leafy tree terminates the street view. Lived-in everyday craftsmanship, believable architecture and quiet hospitality. No floating clothing or furniture, no festival, no ghostly light, no legible signs; ordinary doors and structural support. Fixed architectural elements and unobtrusive grounded furniture only, no temporary specimens.

沒有局修或重製。


### bg-13-03｜老釉坡・白釉半棚

- 自檢初次→送審：B→B。
- 自檢實際判斷：青黛老岩窄白光、六只透明空瓶原物及自然折射、深藍石槽、淡釉圓台及實木空棚、右方暖色果林出口，均清楚成立。鴨釉扣固定於入口桌緣可辨，形貌較可愛而非非常醜，屬微小趣味差異，不妨礙場所辨識；瓶內細紋、滴液、試件未烘焙，符合前景分層。
- 獨立審查首次→最終：A→A。青黛裂岩窄光、木半棚、深藍槽、圓臺、無色瓶架、醜鴨固定扣及暖果林形成完整小尺度工坊；瓶內靈態白紋不固定，無生命樣件可另層，畫質佳。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:14:46.750Z／2026-12-25T05:17:33.438Z。平行工作時間不可加總。

**初次完整生成提示詞**

Use case: stylized-concept. Original game environmental background, native 1:1 square PNG, finely painted semi-realistic fantasy illustration, mature storybook environment concept art, convincing grounded natural materials and spatial perspective, luminous but soft natural light, tactile and painterly, warm honey and ochre earth, indigo-gray and chalky ivory local stone/ceramics, restrained blue accents. Beautiful world landscape, not a game UI. No people, NPCs, creatures, spectral silhouettes, ghost motifs, symbols, handwriting, typography, watermarks, borders. No movable props or dynamic interactive magical effects baked in. Full-square image carefully composed with readable landmarks and relaxed central area. Scene 3: 老釉坡・白釉半棚. Intimate waist-height view into a low half-open artisan shelter built snug against a tall slab of naturally split dark indigo-gray rock, not a cave temple or a lakeside view. One thin crack in the natural rock admits a narrow streak of white daylight. Low grounded wooden frame roof, wooden shelves clearly supporting five or six varied clear empty colorless glass bottles, with subtly bright glass edges from warm afternoon sunlight only (no liquid or glowing internal fine patterns), fixed deep-blue little stone troughs in a row and pale glazed round work platforms built into the bench, ordinary dark wooden support rack. At the entrance, an intentionally awkward small ugly duck-shaped ceramic clasp fastened as a permanent fitting on the wooden table edge, an amusing humble handmade detail not an interactive object. On the right, half-open shelter exit reveals slanting warmly sunlit fruit trees in an ochre grove, a visibly open wall. Light and warm/cool balance, elegant material study of ceramics and wood, modest local crafts workshop. No souls, trapped creatures, magic aura, animated drops, spirit samples, active test tracks, runes, modern lab equipment. No character, no bright fantasy technology. Clearly different viewing scale from other scenes.

沒有局修或重製。


## 獨立審查及院內／跨院辨識

# 13靈魂學院獨審
UTC：2026-12-25T05:18:00Z 至 2026-12-25T05:18:20Z。依原稿場景第二節、場景索引、06批與SOP逐張實看PNG，未取生成者評級依據。A／B／A全數通過，固定研習13-01。三景構圖以黃丘斜湖遠眺、藍瓦街道日常、岩下半開器作工棚形成遠中近不同尺度；共有藍白器材及暖色環境。跨院白架斷弧非醫學巨膜，亦非生態活席；三真門把與雙向座位不同於生態短側紋，半棚實體接件不同於心靈的念絮或怪談的空椅。

## 正式圖片尺寸、容量、轉檔參數及來源

|素材ID|原生尺寸|原PNG bytes|WebP bytes|WebP SHA-256|原PNG SHA-256|
|---|---|---:|---:|---|---|
|bg-13-01|1254×1254|3,225,704|530,894|`5f9f8dd4c4cb018ce293e26a093e7ff75848a4b55f94e1a0332ba0e57e26c1fe`|`a7fe87a357188164f46fadcc3173d852b6b8eab213868e199acaf10a4e0424df`|
|bg-13-02|1254×1254|3,531,949|595,218|`42760148d3ddfb0fbde77f7aa14d99c828fa6cf63c3dcf141f04ce3a92df1828`|`6c48b2a51709195a58dc5072b118a72b8383c801be6d7505f812e6f3e8863f06`|
|bg-13-03|1254×1254|2,939,770|432,360|`296ba489334a34cdd76ae5bdcfea86896f24edf96d783803d9cc7e5da81b341b`|`b6d385a136d9eefabfecf1398e16c940af7f61c479df7efcf489688686cad5d2`|

本院共1,558,472 bytes（原PNG 9,697,423 bytes，節省83.93%）。採Pillow 13.0.0 / libwebp 1.6.0 WebP有損Q90、method=6，原生1:1不裁切、縮放、調色、銳化；已逐景觀看轉檔全圖和原像素細節、確認無明顯劣化，格式、解碼、尺寸、容量、雜湊核對通過。超過500 KB仍保留Q90（參考範圍非硬上限），參數未變。來源OpenAI ImageGen，本院母圖未提交Git；截至本次固定來源提交 `a4424fc1bc7aa1511d1146e74c50e5bae213c039`。正式素材、配置及研習引用依主表與場景索引核對。

## 實際生產耗時

- 上列生成側時間為各圖實際記錄；本院生成及自檢、獨審與轉檔分時記錄見各節，交錯與等待不重複相加。
- 轉檔開始／完成（UTC）：2026-12-25T05:19:13.574382+00:00／2026-12-25T05:19:21.154804+00:00。單院最後提交及讀回耗時記於整批結案，取得遠端確認才清理本院暫存。
