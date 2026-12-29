# 01 數學學院｜背景美術生產紀錄

**名稱承接：**正式配置及現行名稱見對應索引；下方生產當時的提示詞、舊名稱、原審與容量均為歷史紀錄，未重新生成或驗收。第六階段僅名稱及必要非核心圖文同步。

**完成狀態：3／3**（正式WebP已匯入；保留既有實際驗收紀錄）。本文件為院別生產紀錄，非平行配置或可用素材索引。

正式設定：[完整創作稿](../../../world/academies/01-數學學院/完整創作稿.md)、[第06批代表場景研究](../../../research/全校橫向研究/06-代表場景研究.md)。正式名稱與研習指定以[scene-index.json](../scene-index.json)為準，可用素材以[manifest.json](../../manifest.json)為準；遵循[全校量產SOP](../README.md)。

## 三景正式配置（引用既有索引）

|順序|場景名稱|素材識別碼|正式路徑（相對儲存庫根目錄）|固定研習背景|
|---|---|---|---|---|
|01|空王廣場|`bg-01-01`|[`assets/backgrounds/01/01-01.webp`](01-01.webp)|否|
|02|立證萬物館|`bg-01-02`|[`assets/backgrounds/01/01-02.webp`](01-02.webp)|是|
|03|白結草海|`bg-01-03`|[`assets/backgrounds/01/01-03.webp`](01-03.webp)|否|

## 學院整體美術方向
原試作半寫實奇幻插畫，象牙白、暖金、皇家藍；精緻手繪材質與自然光影。城市公共廣場、室內高穹頂、戶外地貌各有辨識。原始試作是當時方向；本次整理不追溯新的審查制度。

## 各場景構圖、驗收與生成紀錄

早期制度：曾實際逐張觀看選定三母圖、六裁切及比較圖，檢查原稿地標、無人背景、材質光影與明顯瑕疵；正式匯入再看全圖、原像素細節及解碼。**未採ABCD評級、未有獨立美術審查，不補造等級。** 歷史裁切試驗與現行完整1:1無強制裁切規格分開。

### bg-01-01｜空王廣場
- 構圖及必要固定元素：雙白釘各有紅寶石、環陸海景、象牙白石、金色幾何、皇家藍屋頂、空王座及十二尊金像（末尊背身）；公共廣場與遊行。
- 獨立層：花車、攤位、餐桌、表演道具、遊戲器具、彩帶、煙火另層。
- 實際自檢、修正及結果：第1輪紅寶石靠上且裁切失去地標，重製較遠構圖；第2輪金像抽象，第3輪局修後仍只有11尊，第4輪加入缺少一尊，最終完整方圖可辨兩釘、空王座與十二尊金像。直式裁切不能數完整，舊裁切方案已退役。
- 初生／局修／重製：1／2／1；正式Q90匯入通過。

**原實際生成提示詞（歷史、含當時方向裁切要求，不作現行裁切規格）**

#### 萬象大廣場・第2輪

```text
Create square 1:1 high-resolution stylized semi-realistic fantasy game background, premium painterly realistic materials, airy ivory white and golden geometric marble with royal blue roofs. Grand Plaza of the Myriad Forms, mathematical fantasy world. IMPORTANT CROPPING DESIGN: camera farther back, all key landmarks MUST fit inside the CENTRAL 55% by 55% square, so a centered 16:9 or 9:16 crop includes them entirely. This means the top 22% is mostly empty blue sky/soft clouds, the bottom 22% quiet spacious marble foreground, left/right 22% architecture naturally extending. In the inner central region build an asymmetric public plaza scene: on a modest fixed plinth an empty throne flanked by twelve nonliving small golden architectural statues, one statue turned away, distinct but not dominating; behind it and beyond blue roofs, a spectacular distant sea with EXACTLY TWO colossal white pegs, each with large red gemstone top visibly well below the top edge (approximately y=26% of full square), green ring-shaped habitable continental arcs threaded through both pegs extending sideways to frame the entire sky, below peg tops. The throne and all statues sit above y=70% of full square; the central marble public plaza extends broadly beneath them. No gigantic pillars cropped at top; set landmark pair far enough back to show their tops and plaza together within central 55% of image height. Gentle diagonal view from one side, not centralized symmetric, add airy colonnades and vegetation in near corners and white/gold carved walls. Do NOT draw actual people, living creatures, movable parade floats, vendors, props, title/text/UI or watermark, and do not make collage. Calm late-afternoon golden lighting, sophisticated game concept art. The key visual challenge is a naturally composed square that also crops into horizontal and vertical views without losing BOTH gems or the throne plaza.
```

#### 萬象大廣場・第3輪（以第2輪母圖為參考修正）

```text
undefined
```

#### 萬象大廣場・第4輪（採用，以第3輪母圖為參考修正）

```text
Make a single extremely localized edit to this EXACT existing square image of a fantasy plaza. Keep the entire scene, view, two pegs, red gemstones, continents, empty throne, all existing golden statues, all geometry and lighting exactly as is. There are FIVE gold statues on the left of the throne and SIX on the right in this image. Add ONE additional small gilded humanoid statue on a matching pedestal in the space immediately to the LEFT of the throne, between the winged golden statue and the throne's left architectural support. It may be a slender inanimate sculpture facing the throne. Do not remove, obscure, replace or merge the existing five left-hand statues. The result must visibly show six distinct golden humanoid statues on the left and six on the right; the last rightmost one retains its back toward the throne. No people or other new objects. Nothing else changes.
```

### bg-01-02｜立證萬物館
- 構圖及必要固定元素：彩玻璃穹頂、懸浮金環、透明柱、拱橋、空展示臺；金龍為靜態雕飾試呈，不宣告造物真實外形。唯一固定研習。
- 獨立層：規晶、猜想箱、王冠、圓規、木偶、反例收藏、凝結、光線折轉與造物變形另層。
- 實際自檢、修正及結果：首圖保留；舊橫直裁切均可見核心，直式部分外環與遠左樓梯出畫；明亮室內實機研習文字可讀性仍需驗證。
- 初生／局修／重製：1／0／0；正式Q90匯入通過。

**原實際生成提示詞（歷史、含當時方向裁切要求，不作現行裁切規格）**

#### 萬象立證宮・第1輪（採用）

```text
Square 1:1 master environment background, highest native resolution supported. Stylized Fantasy, semi-realistic painterly premium 2D game environment concept artwork, lush but readable hand-painted believable materials and atmospheric perspective, natural cinematic lighting, subtle texture, sophisticated ivory, warm gold and royal/cobalt blue design vocabulary. Not photoreal, not anime line art, no cartoon outlines. No humans, no NPCs, no living animals, no UI, no lettering, no watermarks, no titles. A single fully coherent scene, not a collage. Compose with important landmarks clustered in middle cross-shaped region so both a centered or slightly offset 16:9 horizontal and 9:16 vertical crop from the SAME square are excellent; outer areas are natural extensions, meaningful foreground, middle-distance and far distance. Asymmetric visual balance, avoid perfectly centered symmetry. Clear quiet bottom foreground for later UI overlay. No detachable gameplay props, moving vehicles, stands, tables, tools or active magical VFX baked into the environment.
SCENE 01:2 萬象立證宮 (Palace of Proof), fixed study background, indoor exhibition and public proof hall, not classroom or library. Vast luminous interior with a soaring ornate ivory and royal-blue ribbed dome, suspended golden architectural rings, transparent crystal columns that genuinely read as glass, staggered arched suspended bridges and luminous architectural staircases, fixed empty display plinths. In the middle distance a gold dragon motif rendered as a permanently mounted architectural sculptural relief with luminous translucent portions, not a living dragon or moving independent exhibit; avoid active proof particles. Emphasize spectacular colored stained glass, elegant slender metal frames, gold-trimmed ivory stone, subtle prismatic reflected light, cozy peaceful scholarly wonder with spacious uncluttered floor and clear layered depth. Oblique view, curved passage and stair framing one side; main dome ring cluster and arched bridge remain recognizable in both crops. Do not draw crowns, dice, crystals on shelves, puppet exhibits, tools or movable game objects. Calm daylight with soft warm golden accents, not overwhelming brightness.
```

### bg-01-03｜白結草海
- 構圖及必要固定元素：紅三角岩、金菱形草地、藍色多邊湖、剝殼花瓣山、巨大白結；戶外探索競賽與奇幻生命場景。
- 獨立層：野生相、大數獸、玩具、競賽器具、局部地形變化與生命聚散另層。
- 實際自檢、修正及結果：第1輪白結太高、湖太低，重製將白結、湖、山群集中以改善當時裁切；完整正方形可呈現地貌。湖岸透視為藝術呈現非精確平面圖。
- 初生／局修／重製：1／0／1；正式Q90匯入通過。

**原實際生成提示詞（歷史、含當時方向裁切要求，不作現行裁切規格）**

#### 萬形原野・第2輪（採用）

```text
Square 1:1 high native resolution premium stylized fantasy game illustration, semi-realistic painterly atmospheric landscape, same ivory/gold/royal-blue geometric fantasy civilization design language, no humans, animals, text, UI or watermark. SCENE 01:3 萬形原野. Make a panoramic LANDSCAPE INSIDE A SQUARE: the most distinctive things fit centrally within the middle 55% of image height and width, do not position them at the upper edge or extreme sides. In the sky at about 33% image height and 46% width is a single magnificent large but not overwhelming white solid interlaced three-dimensional knot, clearly a woven ivory knot not a cloud, full loop visible with generous blue sky ABOVE. Below it the distant Wildflower Mountains are layered geological petal-like peeling stone shells at y=44%, with an asymmetrical line of mountains. A vivid deep blue visibly five-sided lake nestled in valley near center at y=59%, whole shoreline above y=72%; ochre red triangular shards of volcanic rock and golden diamond-shaped grassy fields extend beyond. In lower outer area natural amber grasses and a curving walking trail lead into the valley, no low-poly board, no movable game objects, no wild entities or magical effects. Airy blue sky, believable geological textures, warm golden sunlight, painterly rich details, compelling spatial depth. Keep knot, mountain shells AND entire angular lake in the central shared crop, but naturally compose with off-center focal placement, side peaks and foreground as extensions. The white knot must NOT touch the top edge; keep its upper edge near y=24%, NOT y=0. No added fantasy structures or landmarks.
```

> 廣場第3輪提示詞原始紀錄只有 `undefined`，保留缺漏，不補造；首輪未採用完整提示詞及其他歷史試驗見固定Git來源。

## 壓縮品質比較（當時實測）
|場景|原 PNG（bytes）|Q80（bytes／節省）|Q85（bytes／節省）|Q90（bytes／節省）|
|---|---:|---:|---:|---:|
|萬象大廣場|2,326,539|194,552／91.64%|240,810／89.65%|309,830／86.68%|
|萬象立證宮|2,969,329|298,074／89.96%|362,600／87.79%|460,208／84.50%|
|萬形原野|3,114,930|312,024／89.98%|384,224／87.67%|490,662／84.25%|
|合計|8,410,798|804,650／90.43%|987,634／88.26%|1,260,700／85.01%|

Q90選定理由：Q80細線、紋理略軟，Q85改善，Q90細節保留較佳且無明顯劣化；三張均在參考容量。

## 正式圖片尺寸、容量、轉檔規格及來源

|素材ID|尺寸|正式WebP bytes|SHA-256|原PNG bytes／SHA-256|
|---|---|---:|---|---|
|bg-01-01|1254×1254|309,830|`99b0947190ec86a648778bc2aef5dd7dd0cd8105efa2b054fa1bcfa6538ab9a9`|2,326,539／`df2e9ca403e4b03f5c0342a1a62083ee42e6400339fc4573bedd3d5cf9658a4b`|
|bg-01-02|1254×1254|460,208|`de4ad6af5b85e752e9a683fb0706686b15d7d77308bee1b50dfd935251a464db`|2,969,329／`11891953752003487ef6cc7d515072290a52d47cf72abdb9867d6e9cabf11745`|
|bg-01-03|1254×1254|490,662|`eaecd9ba56bad291b1c533b10b9f8e8fcc6d0e85cbf4fca28ca72c7afc6834a4`|3,114,930／`f656cefa94b862b13e623ee99c9ce5aca29b840ed58d014e160f20fe2a4e11bc`|

轉檔：Pillow 13.0.0／libwebp 1.6.0，WebP有損Q90、method=6，保持原生1:1，無裁切、縮放、調色或銳化。原PNG非現行素材；經全圖與原像素比較、格式／解碼、容量雜湊、主表與索引及研習引用核對後正式匯入。
本院正式三景總容量 1,260,700 bytes。

## 實際生產耗時及 Git 來源
- 2026-12-25 原試作10:41:44～完成提交讀回合計9分21秒，原始紀錄至內容封存8分43秒；正式轉檔與匯入12:10:39～12:15:52，5分13秒。沒有可靠逐圖工時，不補造。
- [早期試作原稿](https://github.com/franksky1207/wandao-stories/blob/bdd425b396189b639db0f87c44508035f7db7bc1/assets/art-trials/01-math-scenes/README.md)、[原始提示詞](https://github.com/franksky1207/wandao-stories/blob/bdd425b396189b639db0f87c44508035f7db7bc1/assets/art-trials/01-math-scenes/prompts.md)、[試作提交](https://github.com/franksky1207/wandao-stories/commit/89a93d527474521c7962434912abfca0f0843668)、[正式匯入提交](https://github.com/franksky1207/wandao-stories/commit/67776a341c2cb5b2b0fa9e12bbce040171da8483)；PNG保留於歷史而非現行。
- 本次僅分流及整理原紀錄，不重新驗收或生成／轉檔，不改正式圖片。

## 環景化第1階段第一輪局部試作（2026-12-29，已退役）

**歷史**：使用者後於22:39裁決實際左右90°、仰視60°硬門檻，以下1536×1024的低角衍生已被替換，舊檔由Git追溯；原1254方圖一直完整保留。

使用者新增原圖衍生且保留原圖的裁決。上述3張正式背景及舊生產紀錄完全不變；只新增下列一對一原生1536×1024 WebP Q90／method6 衍生圖。關聯與投影幾何在[scene-index](../scene-index.json)各場景 `panorama` 欄位、實體登記於[manifest](../../manifest.json)，不另外建平行索引。素材角度為名義映射，非原畫真實光學測量；初始構圖相似、非逐像素相同，原圖模式獨立保留。

|原景|環景衍生|實際生圖次數|採用容量|中立中心矩形|
|---|---|---:|---:|---|
|空王廣場|[01-01-pano.webp](01-01-pano.webp)|2|456,788 B|368,200,800,800|
|立證萬物館|[01-02-pano.webp](01-02-pano.webp)|1|541,314 B|380,184,840,840|
|白結草海|[01-03-pano.webp](01-03-pano.webp)|2|463,026 B|368,168,800,800|

共5次ImageGen／採用3張，合計1,461,128 bytes；空王廣場第一次比較仰視及側向餘量不足，另原像素硬接有可見接縫，不採；白結草海第一張上方20px幾乎不能仰視，第二次位置引導擇優；立證萬物館首生。三景均保持原景核心辨識、藍白金美術及學院間區別，無其他院生圖。完整[研究、視覺比較及驗收](../../../research/panorama/stage1/README.md)。待外部複核及使用者實玩裁決。

## 環景第1階段硬角補修（2026-12-29 22:39起）

採用真正全球等距球面一體視圖。新 ImageGen **4次，採用3張**（第一景測試單次可導出 1774×887 原生2:1全球圖，因中央配準與天空極點擇優補1；館、草海各1次）。試過原方圖高解析patch，但出現柱及花壇/地坪鬼影，淘汰，不在觀景中切換圖；保留原圖獨立精確模式。未以重複及放大製造可轉角，亦未被固定1536×1024限制。

|場景|原衍生路徑（直接替換低角檔）|新生圖|原生|容量B|名義方形視FOV|前向方位（球面校準）|
|---|---|---:|---|---:|---:|---|
|空王廣場|01-01-pano.webp|2|1774×887|467448|96°|-2°/+2°|
|立證萬物館|01-02-pano.webp|1|1774×887|510232|112°|-8°/-4°|
|白結草海|01-03-pano.webp|1|1774×887|467142|112°|+6°/0°|

三張新衍生合計1,444,822 bytes；原120景不修改。本次三景均真相機從中立左右各可90°及仰視60°，素材全覆蓋360×180°與每景固定視FOV分列，非僅標示角度。生圖工具牆鐘首景34.2s+47.2s，另兩景並行共97.8s（不加總為整體執行時間）。純球面原生角密度在桌機比原1254方圖柔，試玩素材B，需用實際品質裁決，不宣告可量產；不進行數位拉伸冒稱高畫質。詳[硬角研究及獨審](../../../research/panorama/stage1/hard-angle-review.md)。
