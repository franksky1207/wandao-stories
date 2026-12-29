# 18 神話學院｜背景美術生產紀錄

**名稱承接：**正式配置及現行名稱見對應索引；下方生產當時的提示詞、舊名稱、原審與容量均為歷史紀錄，未重新生成或驗收。第六階段僅名稱及必要非核心圖文同步。

**完成狀態：3／3**（正式WebP已匯入；所屬批次ChatGPT外部A通過（既有美術證據不變））。本文件為院別生產紀錄，非平行配置或可用素材索引。

正式設定：[完整創作稿](../../../world/academies/18-神話學院/完整創作稿.md)、[第06批代表場景研究](../../../research/全校橫向研究/06-代表場景研究.md)。正式名稱與研習指定以[scene-index.json](../scene-index.json)為準，可用素材以[manifest.json](../../manifest.json)為準；遵循[全校量產SOP](../README.md)。

## 三景正式配置（引用既有索引）

|順序|場景名稱|素材識別碼|正式路徑（相對儲存庫根目錄）|固定研習背景|
|---|---|---|---|---|
|01|白冠草海|`bg-18-01`|[`assets/backgrounds/18/18-01.webp`](18-01.webp)|是|
|02|腳掌湖・最後一步茶岸|`bg-18-02`|[`assets/backgrounds/18/18-02.webp`](18-02.webp)|否|
|03|神喝剩的那條街|`bg-18-03`|[`assets/backgrounds/18/18-03.webp`](18-03.webp)|否|

## 學院整體美術方向

萬名野以「巨大古形的靜默，普通人的日常」為視覺主軸；以細緻半寫實奇幻插畫表現真實、風化的白石、深青土層與陰影、紅赭層岩、白銅乃至紅銅的生活器具，不用神殿、神像或現世神明填補未知。巨形以自然地貌方式穩定存在，普通生活建築低矮且接地，並讓日常尺度凸顯古形的不可思議。

- 白冠原・缺角望坪（固定研習）：近處缺齒大白石冠及銅金裂面，矮廳與觀形坪的可操作空間，遠冠群分立、奶白花序草海和大面積天空。晴日清朗、安靜，無需顯形仍可辨識。
- 腳掌湖・最後一步茶岸：結合較高取景角度的青色地面足形湖與紅赭垂直斷崖向上的古足印，低趾橋、岸欄與茶岸屋舍為尺度參照。午後光斜照、壯觀且未知，沒有巨人的肉身或下一腳。
- 巨碗坡・小匙街市：暖色落日、巨石碗曲線與青池、遠處白石斷匙，半環坡道上的矮白石屋、厚木門、紅銅雨遮與高空門樓形成巨物／小日子反差，街道近景保留操作空間。巨碗靜默，不進食，不證實與斷匙同源。

三景各自的主輪廓分別為冠、直足與凹碗，避免同一石壁換景。角色、可移動器件、布旗、顯形與短動勢另層；背景不產生神話真相，不作專用玩法圖，不預畫介面文字。原生1:1完整圖，橫直共用，維持各主輪廓及空間辨識。

依據：神話學院《完整創作稿》§一、§二（L138–163）及§三至七活動素材；《第06批代表場景研究》18:1–18:3；唯一場景配置索引18-01～03；全校背景量產SOP、《10-美術與音樂規格》、《11-介面設計規格》§二。採原生ImageGen生成及逐張實際視覺自檢，完整起止時間與生成修正紀錄另列。

## 各景構圖、生成提示詞與品質驗收

依封版SOP，以各景固定層為準，生成者每張實際看圖自檢、修正重檢；三景自檢合格才交分離的獨立審查者，後者依原稿逐張看圖，不使用生成者評級作判定。

### bg-18-01｜白冠草海

- 自檢初次→送審：A→A。
- 自檢實際判斷：實際看整圖及局部：近冠岩體以巨大拱狀環緣入景，右上缺齒斷面有銅金細紋；遠方多座完整分立白冠和奶白草海、藍天與深青陰影清楚。白石矮廳、工作台、固定圓面及銅環架各自接地，鋪石空坪足供互動；未見人物、文字或顯形。近冠邊緣自然出框但缺齒與遠冠全貌可辨，沒有方向裁切。
- 獨立審查首次→最終：A→A。近景巨大白冠齒與明顯缺齒金色斷面形成框景，遠白冠群各自孤立、奶白花序草海、白石廳、長桌及環架承臺清楚；未固定神選或金形動態。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:18:34.504Z／2026-12-25T05:20:14.697Z。平行工作時間不可加總。

**初次完整生成提示詞**

Use case: stylized-concept. Create one native square 1:1 PNG game environmental background, complete square composition. Refined semi-realistic fantasy painting with painterly detail, natural atmospheric perspective, solid coherent geometry, believable weathered white limestone, dark teal earth, red ochre strata and warm copper, a lived-in place of human-scale ordinary crafts against inexplicable static monumental geology. No characters, people, NPCs, active magic, glowing moving effects, interface, lettering, signs with text, watermark, border, collage or alternate panels. No deity or temple architecture. Fixed environment only; loose props, movable figures, flags, weather and supernatural manifestations layered later. Scene 18-01, White Crown Plain, Missing-Tooth Observation Terrace. In foreground a recognizably enormous natural white stone open crown ring with one unmistakably broken/missing upright crown tooth, weathered copper-gold fine veins only on fracture face (mineral, not active glow). A restrained low white stone study hall on the left, low viewing terrace, elongated stone work surface, circular receiving stone platform, open white-bronze ring frame mounted fixed on terrace; ample usable flat foreground area. Composition from terrace across vast ivory-white flowering grass sea, multiple separately spaced white limestone crown-shaped natural outcrops of varying sizes in distant open meadow, clear gap between crowns; none glittering or animated; no stonehenge or ordinary ruins. Natural ring of rock with angular upward crown teeth, visibly shaped like a crown not circular colonnade. Large pale clear sky and clean deep teal shadows, bright restrained sunny daylight, serene and contemplative. Keep clear view of missing tooth and separate distant crowns, even at small screen size.

沒有局修或重製。


### bg-18-02｜腳掌湖・最後一步茶岸

- 自檢初次→送審：B→B。
- 自檢實際判斷：實際看整圖及局部：崖面向上五趾的深凹足印、地上深淺青湖腳掌與五個趾池均明確，山崖非巨人肉身，並無下一腳。茶桌、欄杆、羽形金釘圖示、船棚與曬衣處尺度可信，透視及地形接合合理。原稿兩道趾縫橋呈現數道，以及少量日常茶具、床單作靜態布景；均不阻擋可操作的獨立層或改變關鍵地貌，屬輕微差異。
- 獨立審查首次→最終：B→B。直立紅赭巨腳印與地面真腳掌青湖各自完整，五趾水池、岸欄茶臺、曬布、船棚與羽形金釘鋪面辨識鮮明。趾縫間橋的數量多於原稿兩道，屬局部正常交通布置差異，不影響雙足地標與故事用途。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:18:34.505Z／2026-12-25T05:21:22.583Z。平行工作時間不可加總。

**初次完整生成提示詞**

Use case: stylized-concept. Create one native square 1:1 PNG game environmental background, complete square composition. Refined semi-realistic fantasy painting with painterly detail, natural atmospheric perspective, solid coherent geometry, believable weathered white limestone, dark teal earth, red ochre strata and warm copper, a lived-in place of human-scale ordinary crafts against inexplicable static monumental geology. No characters, people, NPCs, active magic, glowing moving effects, interface, lettering, signs with text, watermark, border, collage or alternate panels. No deity or temple architecture. Fixed environment only; loose props, movable figures, flags, weather and supernatural manifestations layered later. Scene 18-02, Footstep Lake, Last Step Tea Shore. View from a slightly raised terrace with low stone guardrail and fixed tea tables aligned toward a soaring red-ochre layered cliff. In the cliff face ONE gigantic unmistakable INWARD recessed human bare footprint, vertically oriented with heel down, five toes facing sky, realistic sculpted geological indentation in actual vertical cliff, not a painted symbol or statue. On ground below it a true emerald-teal lake shaped like a giant footprint, seen from sufficient elevated oblique angle to clearly perceive a large continuous sole/heel body and five distinct water-filled toe lobes, separated by narrow headlands; paired low modest footbridges spanning narrow gaps by toes. Distant boat sheds and clothesline fixtures, quiet tea shore architecture, a pair of tiny plain shopfronts with feather-shaped and golden nail pictorial emblems only. Fixed stone tabletops facing cliff, modest foothill dwellings for scale. Far sky above cliff EMPTY with no new footprint, giant, or hero. Late-afternoon soft amber edge highlights, varying water depth and muted teal lake color, a grand mysterious vertical silhouette and quiet ordinary tea shore. Ensure physically plausible geography, coherent stairs and rails, no floating buildings, no disconnected water shapes. Cliff footprint and ground footprint distinctly legible simultaneously.

沒有局修或重製。


### bg-18-03｜神喝剩的那條街

- 自檢初次→送審：A→A。
- 自檢實際判斷：實際看整圖及局部：巨碗白石厚弧緣、凹陷青池與赭岩層理清楚，遠方分離白石匙頭與斷柄正對；半環坡道白石屋、紅銅雨遮、厚木門、高空門與小入口尺度對照成立。固定櫃台和盆碗不擋路、空街前景可承載近景操作，未見人物、可讀文字、活岩或固化神勢；暖色夕光一致。
- 獨立審查首次→最終：A→A。暖赭岩層托出的巨大弧碗與青池、遠白石斷匙、近半環坡道小白屋與紅銅雨遮、普通小碗器具尺度對照出色，沒有活岩進食或神祇具象。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:18:34.505Z／2026-12-25T05:19:42.924Z。平行工作時間不可加總。

**初次完整生成提示詞**

Use case: stylized-concept. Create one native square 1:1 PNG game environmental background, complete square composition. Refined semi-realistic fantasy painting with painterly detail, natural atmospheric perspective, solid coherent geometry, believable weathered white limestone, dark teal earth, red ochre strata and warm copper, a lived-in place of human-scale ordinary crafts against inexplicable static monumental geology. No characters, people, NPCs, active magic, glowing moving effects, interface, lettering, signs with text, watermark, border, collage or alternate panels. No deity or temple architecture. Fixed environment only; loose props, movable figures, flags, weather and supernatural manifestations layered later. Scene 18-03, Giant Bowl Slope, Small Spoon Market. Human-scale pedestrian street on half-ring sloping path from foreground on both sides among low white stone shops with red copper awnings, thick dark wood doors, small windows, one conspicuously tall EMPTY doorway with tiny actual human entry beside it, fixed stall counters, modest bowl-shaped canopy frames and wooden display shelving, uncrowded open path. View opens onto the gigantic STATIC natural stone bowl contour embedded between warm red ochre cliffs: curving raised rim tilted up slightly, readable concave interior with teal water pool at bottom, vast stone mass contrasted with modest shops, not a cup with handle, not a mouth or living rock. At distance beyond bowl, unmistakable white rock ridge shaped like a broken spoon, snapped shaft separated from its shallow spoon-shaped end, a geological formation not a real spoon monument. A believable winding semi-ring market lane and ordinary dwellings on slope, no temple. Warm late sunset golden amber light on white limestone and copper, lively cozy market without people or moving objects, coherent street perspective and readable distant bowl and broken spoon. No text.

沒有局修或重製。


## 獨立審查及院內／跨院辨識

# 18神話學院獨審
UTC：2026-12-25T05:22:14Z 至 2026-12-25T05:22:34Z。依正式原稿第二節、scene-index、06研究及SOP逐張實看PNG獨審，不讀生成者評級。A/B/A三景皆通過，固定研習18-01。白石缺冠、垂直足印及足湖、凹石碗及斷匙三種巨形共同採自然岩質、白赭青及小尺度生活構成，輪廓及角度分明。18-01石冠缺齒及白銅環架不等於15白缺環、無傳送功能；18-02石壁足印不等於證實古形英雄；18-03巨碗無生命及味覺，與36美食活岩不同。

## 正式圖片尺寸、容量、轉檔參數及來源

|素材ID|原生尺寸|原PNG bytes|WebP bytes|WebP SHA-256|原PNG SHA-256|
|---|---|---:|---:|---|---|
|bg-18-01|1254×1254|3,086,684|457,904|`d185749980b33a773fe742873a5107cf22f81f8f2f1e7637133d78a223ce7420`|`34c44d7bd288b7ab6dbea16030a7028cd2b517c228332ac3e7690c2f34aa3470`|
|bg-18-02|1254×1254|3,555,679|604,252|`220e4bdca1a8b9beb8180fb5be9fbe6c1f03ff2f535bc21ea092b8d15d4ad1d5`|`6207efc207d070a14f0d94a9e1d6498e0fe872a5fac4c890cb7b194d3f3ed270`|
|bg-18-03|1254×1254|3,279,712|551,506|`efc337906f89812e383df80b56a5eb9a8eb42dfc5c863bd2f8b3eff790ba5236`|`c814734017d9a97dca06082391c33352df2135bffef2d38eb278fc9f2029e41a`|

本院共1,613,662 bytes（原PNG 9,922,075 bytes，節省83.74%）。採Pillow 13.0.0 / libwebp 1.6.0 WebP有損Q90、method=6，原生1:1不裁切、縮放、調色、銳化；已逐景觀看轉檔全圖和原像素細節、確認無明顯劣化，格式、解碼、尺寸、容量、雜湊核對通過。超過500 KB仍保留Q90（參考範圍非硬上限），參數未變。來源OpenAI ImageGen，本院母圖未提交Git；截至本次固定來源提交 `a4424fc1bc7aa1511d1146e74c50e5bae213c039`。正式素材、配置及研習引用依主表與場景索引核對。

## 實際生產耗時

- 上列生成側時間為各圖實際記錄；本院生成及自檢、獨審與轉檔分時記錄見各節，交錯與等待不重複相加。
- 轉檔開始／完成（UTC）：2026-12-25T05:22:53.685793+00:00／2026-12-25T05:23:00.529551+00:00。單院最後提交及讀回耗時記於整批結案，取得遠端確認才清理本院暫存。

## 第2階段環景衍生｜逐院自檢及獨立複核

承接已正式結案數學院全球球面方案，原三景完整不變。原生2:1、Q90 WebP，實際左右90°／上仰60°及組合角實看；原始方形及衍生獨立載入。

|正式場景|素材|生成次數|原生尺寸|bytes|內部美術|觀景複核|
|---|---|---:|---|---:|---|---|
|白冠草海|[18-01-pano.webp](18-01-pano.webp)|1|1774×887|428,578|B|巨齒白冠岩拱、遠方白冠丘、銅金環臺與石室完整，左右白岩斜坡、石徑與高天仰視連續；B為角密度限制。|
|腳掌湖・最後一步茶岸|[18-02-pano.webp](18-02-pano.webp)|1|1774×887|436,620|B|巨人足跡、足型綠湖與五趾池、紅白層岩、石桌田舍保留，側向村屋及崖壁天空無缺。B為地標比例與細節些微變更。|
|神喝剩的那條街|[18-03-pano.webp](18-03-pano.webp)|1|1774×887|564,736|B|巨匙狀遠岩、碗形白岩坑湖、銅紅遮簷與石巷、夕陽完整保留；相連的側巷屋舍及天空無缺。B為角密度與少量構圖偏移。|

本院3張採用，實際生圖3次（其中額外呼叫（含工具交付未落盤或必要美術補修）0），衍生容量1,429,934 bytes。2026-12-30 00:03 使用者實玩接受全校環景，A線正式結案；保留本院內部評級與原驗收證據。
