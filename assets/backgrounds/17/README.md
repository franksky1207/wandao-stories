# 17 心靈學院｜背景美術生產紀錄

**名稱承接：**正式配置及現行名稱見對應索引；下方生產當時的提示詞、舊名稱、原審與容量均為歷史紀錄，未重新生成或驗收。第六階段僅名稱及必要非核心圖文同步。

**完成狀態：3／3**（正式WebP已匯入；所屬批次ChatGPT外部A通過（既有美術證據不變））。本文件為院別生產紀錄，非平行配置或可用素材索引。

正式設定：[完整創作稿](../../../world/academies/17-心靈學院/完整創作稿.md)、[第06批代表場景研究](../../../research/全校橫向研究/06-代表場景研究.md)。正式名稱與研習指定以[scene-index.json](../scene-index.json)為準，可用素材以[manifest.json](../../manifest.json)為準；遵循[全校量產SOP](../README.md)。

## 三景正式配置（引用既有索引）

|順序|場景名稱|素材識別碼|正式路徑（相對儲存庫根目錄）|固定研習背景|
|---|---|---|---|---|
|01|懸浪港|`bg-17-01`|[`assets/backgrounds/17/17-01.webp`](17-01.webp)|否|
|02|半心露臺劇場|`bg-17-02`|[`assets/backgrounds/17/17-02.webp`](17-02.webp)|否|
|03|寂聲森林・聽花庭|`bg-17-03`|[`assets/backgrounds/17/17-03.webp`](17-03.webp)|是|

## 學院整體美術方向

依完整創作稿第一、二節（L7–143）、第06批代表場景研究17院條目及唯一場景索引，採用萬心浮城特有的紫藍暮天、珊瑚色岩島及銀白垂絲、琥珀光橋與精細暖色木石構造；不把念絮直接畫成讀心法術或固定情緒象徵。三景共通精緻半寫實奇幻插畫，保留地區生活感與不同尺度。01以赭石觀看堤岸及木碼頭襯深靛水面，遠中近三組輪廓分層、常態懸浪低於浮島，保留祭演增幅空間。02以暖紅銅金木色街區環繞半月舞台，舞台後開放天際可望見浮島；不畫演出與觀眾，中央空台可供後續故事。03以翠綠、銀灰、苔石、乳白自然光構成固定研習，溪畔銀花及林隙遠谷為自然識別，圓庭中心保持低刺激與開放，不畫當次研習活動。三景均不畫文字、UI、具名角色、活動物件或事件特效。原生完整方圖、OpenAI ImageGen 生產，逐景時間及驗收記於下方。

## 各景構圖、生成提示詞與品質驗收

依封版SOP，以各景固定層為準，生成者每張實際看圖自檢、修正重檢；三景自檢合格才交分離的獨立審查者，後者依原稿逐張看圖，不使用生成者評級作判定。

### bg-17-01｜懸浪港

- 自檢初次→送審：C→B。
- 自檢實際判斷：初生水脊過於像普通貼水浪，未明顯懸起，重要日常辨識輪廓須局修，初判C。重檢：三條遠中水脊已獨立成薄透懸弧且可辨低於浮島規模，近景潮紋、赭堤觀潮階、繫纜柱、泊台、浮島銀絲與執山旅店保留。遠景執山姿態為靜止遠觀，未綁定事件；懸浪左右曲線略趨同、懸起幅度偏小，但常態與祭演巨浪尺度區別清楚、不影響使用，B。
- 獨立審查首次→最終：A→A。遠細長懸浪、中二不同弧水脊、近潮階和赭紅堤、泊臺、繫柱、珊瑚浮島銀垂絲及執山旅店皆具辨識度。水脊高度遠低於浮島、無祭演水宮或人群船隻，暮色層次佳。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:18:26.125Z／2026-12-25T05:22:05.863Z。平行工作時間不可加總。

**初次完整生成提示詞**

Generate a single native square 1:1 PNG fantasy videogame background, full-bleed, polished semi-realistic hand-painted fantasy environment illustration. Wanxin floating city, Mind Academy, 心潮港・萬心潮庭: from a reddish ochre stone breakwater and descending viewing steps, an inland sea of deep indigo with unmistakable permanent gentle suspended ridges of real flowing water: exactly one slim long suspended water crest far away, two medium curved water ridges in different directions clearly visible midground, and a small gentle raised ripple by nearest steps. Distinguish from a tsunami, calm daily phenomenon, their heights clearly below nearby coral-colored floating rock islands. Islands float above water, with long fine silvery white filament roots hanging below like jellyfish tendrils; distant ordinary warm amber lanterns and subtle light bridges. Distant shore tiny lumber inn beside a colossal tree-backed stationary beast landmark, small enough not to dominate; wooden mooring platform, bollards, fixed viewing scaffold, small empty vendor area. Broad unobstructed aquatic view, water surfaces reflecting muted pale gold and teal, blue-violet twilight, atmospheric depth and grounded craft. Quiet everyday backdrop, not a spectacular festival, no gigantic water palace, no giant festival arches, no boats, people, NPCs, moving crowd or theatrical effects. No lettering, logo, frame, UI or watermark. Rich material detail but clear silhouette at mobile scale, professionally painted, balanced entirely within square.

**修正或重製1（局部修正）**

理由：初生中遠水脊像普通貼水波浪，常態懸浮水脊辨識不足。

提示詞：Edit the provided square illustration of the Mind Academy 心潮港・萬心潮庭 only at the midground and distant water ridges. Preserve all architecture, perspective, coral floating islands, strings, warm lanterns, inn and tree-backed beast, foreground steps, dock, viewing scaffold, water lighting and color. The current three far/mid water ridges look like ordinary waves, but the setting's signature is ordinary-day magically SUSPENDED water ridges above the calm inland sea. Make the distant thin elongated ridge and exactly two mid-distance differently oriented curved ridges visibly gently hover a little above sea surface, with narrow visible clear gap under their central arcs and transparent watery surfaces, ends nearer water; gently raised elongated ribbons of flowing teal-indigo water, not giant arches or tsunami, substantially LOWER than islands. Keep the nearby water ripple by stair exactly as is. The three ridges' direction/length/scale should differ and the floating effect should be instantly recognizable without becoming festival event. Do not change any other details. Keep exact full square framing, hand-painted semi-realistic fantasy art, no text and no new figures.


### bg-17-02｜半心露臺劇場

- 自檢初次→送審：A→A。
- 自檢實際判斷：實際看圖：半月黃銅框、暗紅側幕、中央木台留空且後方露出暮天與珊瑚浮島銀絲，雙側扇形看台、奶白棕木商舖、陽台、牽引環均可辨，光色溫暖。近遠透視與階梯合理，無人群或固定劇目；可直接採用A。
- 獨立審查首次→最終：A→A。半月銅金框與暗紅絨幕、開敞幕後浮島、扇形看臺、空置木臺中央、牽引環及普通點心裁縫坊皆正確，未烙入當次念絮劇目，具可用空間。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:18:26.125Z／2026-12-25T05:22:05.863Z。平行工作時間不可加總。

**初次完整生成提示詞**

Generate one native square 1:1 PNG fantasy videogame background, full bleed, refined semi-realistic hand-painted fantasy environment illustration. Mind Academy's 半心街・半心劇場, an intimate OPEN AIR circular street theatre embedded in a lived-in floating-city neighborhood. View from street entry angled slightly to showcase broad CLEAN EMPTY WOOD STAGE at center, dramatic half-moon curved brass stage arch framing deep dark red velvet curtains drawn to its two sides, open at center. NO back wall behind stage; through wide OPEN back of stage one sees violet dusk sky and distant coral rock floating islands hanging long silver filaments, a few amber lanterns. Uneven ascending fanlike curved seating on both sides, with integrated town buildings: cream plaster, warm red and brass, timber balconies above and thought-creature care shop, tailor and sweet shop storefronts below with no legible lettering. A few empty benches, neutral fixed suspension rings above stage, restrained neutral drapes. Warm red, cream, brass gold, wood brown dominate, cool distant sky complementary. Seating and stage geometrically believable, colorful cozy street-life setting, not a palace or enclosed concert hall, no roof over open stage, do not fill central playing floor. No actors, NPC, audience, monsters, temporary scenery, specific performance, moving props, text, branding, interface or watermark. Complete square composition, finely crafted professional fantasy illustration.

沒有局修或重製。


### bg-17-03｜寂聲森林・聽花庭

- 自檢初次→送審：A→A。
- 自檢實際判斷：實際看圖：墨綠苔樹幹、銀葉、乳白透光，苔石圓地中央空曠，外緣矮桌坐墊、架與石頭、淺溪、銀花近景及遠谷皆可辨。圓庭相對外緣略低，溪邊地勢較低屬正常；固定研習亮度佳且無人物事件，可直接採用A。
- 獨立審查首次→最終：B→B。墨綠樹幹、銀葉、乳白柔光、苔石圓地、溪流與近花、念絲架及遠谷皆清楚。桌凳與架較有規律地環列，原稿更隨意散置；不影響常態研習與開放中央，可正式使用。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:18:26.125Z／2026-12-25T05:22:05.863Z。平行工作時間不可加總。

**初次完整生成提示詞**

Generate one native square 1:1 PNG videogame environment background, full-bleed polished semi-realistic hand-painted fantasy illustration. Mind Academy 寂聲森林・聽花庭, tranquil ancient open-air study garden inside a distinctive forest. Tall dark moss-green tree trunks and cascading silver leaves form soft enclosing forest; white milky daylight gently filters through open canopy. Middle ground: a spacious slightly sunken circular mossy stone clearing, readable whole circular shape with low natural stone edging, not ritual or magical runic diagram, no roof. Center open and unoccupied for study. Around outer rim irregular simple wooden tables, low seat cushions, a few polished sitting stones, subtle empty wooden racks for filament study. Nearby shallow quiet narrow creek curves past clearing; distinct silver-colored flowers with recognizable delicate petals foreground beside creek, softly luminous from natural light, no particle effects. Distant pale outline of quiet valley within tree gap. Color palette emerald greens, silver gray foliage, moss stone and soft warm-white natural light. Gentle open and luminous, quiet but not a shrine, believable forest geometry, lush silver-leaf canopy and recognizable flower forms; clear even when reduced on mobile. No figures, NPCs, animals, floating spell effects, elaborate magical mechanisms, text, UI, border or watermark. Native square complete framing.

沒有局修或重製。


## 獨立審查及院內／跨院辨識

# 17心靈學院獨審
UTC：2026-12-25T05:22:41Z 至 2026-12-25T05:23:03Z。依正式原稿第二節、scene-index、06批及SOP逐張實看，未讀生成者評級；A/A/B全數通過。唯一固定研習17-03。心潮港深靛水與珊瑚浮島、半心劇場暖紅銅金與日常住街、聽花庭銀綠苔石柔光分別為宏大海景、親密劇院及靜謐森林，差異明確，前兩場有共通浮城地標。17水脊在常態規模非06遷徙海體；劇場有半月框、念絮事件另層，別於14白簷木戲埕；森林為墨綠銀葉而非19白皮黑紫冠，亦非12活藤倒根巨構。

## 正式圖片尺寸、容量、轉檔參數及來源

|素材ID|原生尺寸|原PNG bytes|WebP bytes|WebP SHA-256|原PNG SHA-256|
|---|---|---:|---:|---|---|
|bg-17-01|1254×1254|2,664,432|387,372|`2bd494ca0a0a3e6f0e010cda5fd3840c19e17b033be9fec97a3fd8a90a50a276`|`0c364034cf8440fb9fbbc5c1552f2783ba5ab3b146d34b58b4201bc3f0b0b5e9`|
|bg-17-02|1254×1254|3,177,790|515,540|`52be0e720d0a06e4b6b015096369832f619b08e436cc4dea916582966bd096e4`|`9ede21dad5c17ed96684669698f57e0860a4ad44f99efb8cfc937f9e27956241`|
|bg-17-03|1254×1254|3,649,035|597,618|`b0d9e848f781f31c00a189ca0ffcfcf6c022e86d86fb6ecf6fb7540b9dd6fa75`|`101227b3d6e627532e2043c4126342166664bcc26f3afd0c90169eb8008fc368`|

本院共1,500,530 bytes（原PNG 9,491,257 bytes，節省84.19%）。採Pillow 13.0.0 / libwebp 1.6.0 WebP有損Q90、method=6，原生1:1不裁切、縮放、調色、銳化；已逐景觀看轉檔全圖和原像素細節、確認無明顯劣化，格式、解碼、尺寸、容量、雜湊核對通過。超過500 KB仍保留Q90（參考範圍非硬上限），參數未變。來源OpenAI ImageGen，本院母圖未提交Git；截至本次固定來源提交 `a4424fc1bc7aa1511d1146e74c50e5bae213c039`。正式素材、配置及研習引用依主表與場景索引核對。

## 實際生產耗時

- 上列生成側時間為各圖實際記錄；本院生成及自檢、獨審與轉檔分時記錄見各節，交錯與等待不重複相加。
- 轉檔開始／完成（UTC）：2026-12-25T05:24:13.531615+00:00／2026-12-25T05:24:19.972494+00:00。單院最後提交及讀回耗時記於整批結案，取得遠端確認才清理本院暫存。

## 第2階段環景衍生｜逐院自檢及獨立複核

承接已正式結案數學院全球球面方案，原三景完整不變。原生2:1、Q90 WebP，實際左右90°／上仰60°及組合角實看；原始方形及衍生獨立載入。

|正式場景|素材|生成次數|原生尺寸|bytes|內部美術|觀景複核|
|---|---|---:|---|---:|---|---|
|懸浪港|[17-01-pano.webp](17-01-pano.webp)|1|1774×887|380,582|B|粉花浮島白根、湖面藍色光紋、紫暮天、紅石階、木碼頭燈火均保留；左右岸與頂天空完整。B為頂天雲弧與角密度限制。|
|半心露臺劇場|[17-02-pano.webp](17-02-pano.webp)|1|1774×887|597,506|B|金花拱門紅幕、木舞臺、環形座席、暖色街屋與浮島天幕保留，左右座席與頂端藤架仰角連續；B為原構圖與角密度細差。|
|寂聲森林・聽花庭|[17-03-pano.webp](17-03-pano.webp)|1|1774×887|544,780|B|銀葉大樹、苔石圓形研習空間、木桌坐墊、清溪白花均保留，左右林徑溪流及頭頂銀葉連續；B為角密度限制與少量構圖偏移。|

本院3張採用，實際生圖3次（其中額外呼叫（含工具交付未落盤或必要美術補修）0），衍生容量1,522,868 bytes。2026-12-30 00:03 使用者實玩接受全校環景，A線正式結案；保留本院內部評級與原驗收證據。
