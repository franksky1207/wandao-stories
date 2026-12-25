# 10 幻獸學院｜背景美術生產紀錄

**完成狀態：3／3**（正式WebP已匯入；所屬批次ChatGPT外部A通過（既有美術證據不變））。本文件為院別生產紀錄，非平行配置或可用素材索引。

正式設定：[完整創作稿](../../../world/academies/10-幻獸學院/完整創作稿.md)、[第06批代表場景研究](../../../research/全校橫向研究/06-代表場景研究.md)。正式名稱與研習指定以[scene-index.json](../scene-index.json)為準，可用素材以[manifest.json](../../manifest.json)為準；遵循[全校量產SOP](../README.md)。

## 三景正式配置（引用既有索引）

|順序|場景名稱|素材識別碼|正式路徑（相對儲存庫根目錄）|固定研習背景|
|---|---|---|---|---|
|01|百息原・合拍草坪與地脈望台|`bg-10-01`|[`assets/backgrounds/10/10-01.webp`](10-01.webp)|是|
|02|百哨城・圓弧磨背長街|`bg-10-02`|[`assets/backgrounds/10/10-02.webp`](10-02.webp)|否|
|03|落鱗谷・銀金河磨背崖|`bg-10-03`|[`assets/backgrounds/10/10-03.webp`](10-03.webp)|否|

## 學院整體美術方向

# 10 幻獸學院背景生成側美術方向

- 基準：幻獸學院完整創作稿（第二章 BE1–BE3，L62–102；自然環境與建築 L25–34）、第06批代表場景研究 L146–148、318–322；正式場景索引；背景 SOP、美術與介面規格。
- 共通美術：精緻半寫實奇幻插畫，以暖砂蜂蜜金、奶油灰石、橡木、銅與自然苔綠／青綠為基本識別，光影溫暖而材質可信。以寬廣自然生態與圓潤合租建築呈現「與幻獸一起生活」而非把幻獸當作道具；人物、獸體與獨立動態效果均不固化。
- 10-01 固定研習背景：由微低視角望向低矮圓角木製地脈望台、暖砂丘陵、共步草海低谷與遠方合拍林。清空木台與近景操作區，呼吸草浪、草海動畫、背鰭及觀測器具另層處理。
- 10-02：沿自然彎曲的青石長街，由近景高低雙門及磨背柱望向地勢較高的圓弧街屋。單斜波浪銅簷與磨背磚具本院共生生活辨識度。
- 10-03：由谷底望向深遠峭壁、成列多孔風化岩柱及裸木靜態誘鱗架。以緩坡灰銀／暖金沙礫留作銀金反光帶的場地，不畫水河、鱗雨或薄荷泥。
- 工具：內建 image_gen，原生 1:1 PNG；三張初次生成平行送件，未修正、未重製。依完整母圖實際觀看逐一自檢，結果 A/B/A；B 項具理由，詳 self.json。非獨立審查。
- 生成時段（UTC）：2026-12-25T05:02:11.826Z～2026-12-25T05:04:11.385Z；母圖自檢及紀錄完成時間另記。
- 完成自檢紀錄時間（UTC）：2026-12-25T05:04:46Z

## 各景構圖、生成提示詞與品質驗收

依封版SOP，以各景固定層為準，生成者每張實際看圖自檢、修正重檢；三景自檢合格才交分離的獨立審查者，後者依原稿逐張看圖，不使用生成者評級作判定。

### bg-10-01｜百息原・合拍草坪與地脈望台

- 自檢初次→送審：A→A。
- 自檢實際判斷：A：實際觀看原生母圖。圓角低矮木望台與遠方合拍林、連綿暖砂草甸及低谷層次清楚；木台留空、無人物和幻獸、未固化草浪、霧氣、背鰭、盤子、黑板及吹動布條。草地與林帶自然，近景圓鈍石材細節與本院共生文化相容，沒有明顯生成瑕疵。
- 獨立審查首次→最終：A→A。連綿暖金草丘、左側低谷與遠端深綠林帶分明，低矮圓角木製望台結構及弧形欄杆、階梯接地合理，前景石路、鱗狀地表質感有生態暗示，保留空台可疊觀測器。研習所需固定景完整；呼吸、霧、波紋、背鰭露頭、器具與測風布條未固化，正符合另層安排；無人物或多餘文字。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:02:11.826Z／2026-12-25T05:02:39.256Z。平行工作時間不可加總。

**初次完整生成提示詞**

Create ONE complete native-resolution square 1:1 game environment background, premium stylized fantasy painterly semi-realism, believable wood, grasses, rounded stone and subtle scale-like textures, sophisticated natural cinematic daylight and layered depth, no border. WanDao Academy 10 fantasy beast academy 百息原・合拍草坪與地脈望台. An immense gentle warm-sand grassland called Hundred-Breath Plain, soft low rolling domes of pale golden sand mixed with warm grass in subtle silvery mineral grain, layered long grassy hills rolling away toward the distant deep moss-green fringe of Harmony Forest. On the upper near hill, an unmistakable low open ROUND-CORNERED WOODEN observation platform built into the slope, rounded deck, rounded timber edges and steps, low wooden rails only where useful, horizontal spacious deck and no building/roof or tall tower, completely bare for future interactive equipment. Oblique viewpoint from slight downhill, near platform frames right and wide gently undulating warm grassland spreads to the left and beyond, a distinct broad low basin of long grass in midground connected to distant hills; airy expansive soft sunlight, moss greens, honey beige, pale gold, earth warm browns, muted teal-green forest depths. Cohesive warm inviting natural fantasy ecology, richly painted and readable with delicate but believable ground textures. All terrain is static, do NOT draw a visible beast under the plain, no animal body parts, fins, tails, nests, animal faces, silhouettes, people, NPCs, pets, birds, insects, grass motion rings, moving mist, wind ribbons, particles, water ripple dishes, observation instruments, blackboards, signs, flag cloth, equipment, or items: these will be placed as independent layers later. No manmade construction except the low wooden viewing platform. No text, lettering, watermark, UI, glowing magic or portals. This scene is the academy's everyday study background, peaceful and playable, fully square composition.

沒有局修或重製。


### bg-10-02｜百哨城・圓弧磨背長街

- 自檢初次→送審：B→B。
- 自檢實際判斷：B：實際觀看原生母圖。圓弧街屋、同向彎曲單斜屋頂、銅製接鱗簷槽、石板街與固定磨背磚／多面磨背柱同時可辨識，門旁有明顯小拱門；小門的視覺比例略大於設定十公分（圖內無尺寸尺度），但仍清楚呈現人獸雙門的核心形制，整體不影響背景正式使用。未放人物、幻獸、移動鱗片、腳印特效、香霧與文字，不為輕微比例問題重製。
- 獨立審查首次→最終：B→B。無尖角的圓弧街屋、單斜波浪屋頂、銅製接鱗簷槽、石板巷道及大門旁貼地小門皆清楚。街側多角磨背柱具有玉石和粗黑材質，惟鬃刷、刮痕細節不鮮明，縮小後較像普通石柱；小門相對巨門的比例略大於原文十公分設定，但大小門的合租辨識強，核心固定建築及使用目的未受影響。無鱗雨、足印光效、獸群或人物，屬可用的非關鍵美術簡化。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:02:11.827Z／2026-12-25T05:04:11.385Z。平行工作時間不可加總。

**初次完整生成提示詞**

One complete native square 1:1 illustration, premium stylized fantasy semi-realistic game environment, refined painterly surface texture and convincing perspective. WanDao Academy 10 fantasy beast academy 百哨城・圓弧磨背長街, a wonderfully hospitable warm hillside town adapted for sharing homes with creatures, without showing any inhabitants. Near eye-level view down a long gently curved blue-grey stone-paved shopping street, framed by truly ROUND CURVED WALL CORNERS on ALL visible houses (not sharp right-angle building corners), warm cream sandstone/clay plaster and golden brown timber with softly curved door and window frames, inset rough dark hardwood and rough-textured scratching bricks arranged as fixed bands at waist height on the wall. Roofs unmistakably asymmetric single slope wave-like sliding roofs, one side low, all curved edges with weathered copper collecting eaves troughs following the slope into attached downspouts; no falling scales. At near left a grand two-storey rounded arched house entrance and visibly distinct very small ten-centimeter arched crawling belly-door directly beside it at ground level, both empty. A few fixed octagonal smooth carved outdoor rubbing pillars integrated in broad street edge with visible basalt/brush-like textured pads and warm jade surfaces; no markings, no utensils and no movable equipment. Broad walkable central cobblestone foreground, gently sloped street and terraced rounded houses receding, rounded vent apertures and small low open yards rather than walls. Warm amber daylight, subtle bronze roof accents, creamy earthy tones with muted turquoise-green patina and moss accents, distinctly cozy organically curved co-living architecture rather than ordinary medieval or academic palace. Rich game illustration quality, no characters, people, beasts, birds, moths, silhouette, text, posters, signs, watermarks, UI, basket containers, floating glowing pawprints, scales, fragrance fog or temporary objects. Architectural fixed roof, gutter, walls, doors, pavers and attached static fixtures only. Spacious enough for independent objects later. Not a fantastical machine; no magic runes or fantasy portal.

沒有局修或重製。


### bg-10-03｜落鱗谷・銀金河磨背崖

- 自檢初次→送審：A→A。
- 自檢實際判斷：A：實際觀看原生母圖。兩側深谷峭壁、布滿孔洞的淺灰風化磨背岩柱、谷底緩坡及竹木靜態誘鱗架完整可見；谷底銀白與淺金礫砂為靜態自然地形，無實際水河、金屬河或鱗雨粒子，銀金反光帶留待獨立層。無薄荷泥、竹篩堆鱗等變化物件，無人物或獸。谷地景深良好，無明顯AI結構錯誤。
- 獨立審查首次→最終：A→A。雙側高峭壁、成列多孔風化磨背岩柱、緩坡谷底和竹木誘鱗木框完整，孔隙自然且有深度，支架立足清楚，遠景大氣透視有層次。谷底呈淡銀、金砂色而非普通河水，保留可疊銀金鱗帶反光的地面；金鱗雨、薄荷草泥塗層及竹篩鱗量另層，不應要求底圖固化。無人物、活獸或獵殺暗示。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:02:11.827Z／2026-12-25T05:03:11.635Z。平行工作時間不可加總。

**初次完整生成提示詞**

One full native resolution square 1:1 fantasy game landscape, premium stylized fantasy semi-realistic hand-painted illustration, exquisite natural detail and scale perspective, WanDao academy 10 fantasy beast academy 落鱗谷・銀金河磨背崖. A quiet deep natural valley where creatures naturally shed scales, no animals actually present. Tall slate-beige / warm pale-gray enclosing canyon cliffs visible on both sides and in distance; dozens of STRIKING ERODED PALE GREY STONE COLUMNS riddled with visible fine naturally rounded holes and porous texture (pockmarked smooth rounded rubbing rock surfaces, broad sturdy shapes reaching toward the sky), grouped at near and middle ground beneath cliffs without fantasy buildings. The broad softly sloping valley floor forms a gently winding, clearly visible lighter pale-silvery gravel and amber-tinted mineral sand channel where future fallen-scale reflection effects will be layered; this must be ordinary static light natural sediment, not actual liquid metal, water river, not glowing gold or loose scales. Along one side beside porous columns place several simple static bamboo-and-wood luring scaffold FRAMES, bare fixed timber framework with sparse structural crossbars, feet stable on the ground; no buckets, brushes, sieves, trays or hanging objects. Composition at the foot of the valley looking along a broad gradual winding slope toward spacious canyon distance, textured porous pillars clearly distinguish this place from grassland and town; light shafts from open sky give gentle warm diffuse daylight, no visible particle rays, subdued warm gold/cream-grey/mineral green hints, moss at bases, natural cliff shading. Peaceful inviting precise game concept art, believable weathered sandstone with a touch of muted copper and moss, high craftsmanship. No gold scales falling, no glitter particles, no active silver-gold river reflection, no mint mud coating (will be another layer), no water ripples, no beasts, no people, no wings, no creature bones, no scaffolds containing equipment or trays, no text, no interface, no watermark, no magic runes, no exploration props. Keep physically grounded landscape, quietly abundant ecology and a large open valley foreground for later actors.

沒有局修或重製。


## 獨立審查及院內／跨院辨識

# 10 幻獸學院｜獨立美術審查

- 實際獨立審查UTC起訖：2026-12-25T05:05:05Z ～ 2026-12-25T05:05:43Z。
- 依全校正式SOP、美術及介面規格、唯一場景索引、橫向第06批與本院完整創作稿／先前README，逐張實際觀看原PNG，未讀生成側自檢或美術方向檔。
- 10-01 A、10-02 B、10-03 A；三景均可採用，無C/D需修正。
- 院內差異：開放明亮草甸與木台、封閉尺度較小的圓弧山城、深長多孔岩柱谷地，三景提供不同主要輪廓與觀看尺度。共同暖金、淡赭、草綠、青銅及自然木石材質，筆觸與透視一致，符合精緻半寫實奇幻插畫。三景均無人物、水印、介面或多餘文字。
- 跨院辨識：參照04、05此前正式背景README的方向與視覺描述，10院不是04異向地表或05巨大承重岩肋／倒扣石殼；即使同為自然岩石題材，10-03孔洞磨背柱與成列竹木架的生態供給辨識清楚；10-02圓角建築、大小門及接鱗簷槽不是05山腹承重市街的辨識。未重新驗收其他院成品。
- 10-01維持唯一固定研習，全部獨立效果及物件可後續分層；10-02小門尺度與磨背柱局部材質有輕微簡化，不影響正式使用；10-03銀金河反光帶、鱗雨等留給另層。

## 正式圖片尺寸、容量、轉檔參數及來源

|素材ID|原生尺寸|原PNG bytes|WebP bytes|WebP SHA-256|原PNG SHA-256|
|---|---|---:|---:|---|---|
|bg-10-01|1254×1254|3,016,370|445,732|`ddf799727156c499ef8c6fc8e02f49461b4b7261e9c2fceaa328654606b02a7f`|`ccc3c93e3fb48d29731fbd3edbfb09e643a5e67eaee61d72fa89db849ccee574`|
|bg-10-02|1254×1254|3,364,810|557,392|`4c0968bceb5c9de3663116a1e54de1a5c4289c3432dad60e6738547c7fa8d7bc`|`c7d17e56f4262dad51e3d83eda63c0f8362743aa0a97a1d07a0904c801fdbfc2`|
|bg-10-03|1254×1254|3,859,839|649,154|`c49ad3c6041f3c5f1a4efdb96f6e850c43c575d02123ac9f4eb1c64fbc37bf1d`|`9efbb44b557b2970a91b64fa49a2e24d6ae3d30dd19dd92d9d206867fd9fc44a`|

本院共1,652,278 bytes（原PNG 10,241,019 bytes，節省83.87%）。採Pillow 13.0.0 / libwebp 1.6.0 WebP有損Q90、method=6，原生1:1不裁切、縮放、調色、銳化；已逐景觀看轉檔全圖和原像素細節、確認無明顯劣化，格式、解碼、尺寸、容量、雜湊核對通過。超過500 KB仍保留Q90（參考範圍非硬上限），參數未變。來源OpenAI ImageGen，本院母圖未提交Git；截至本次固定來源提交 `a4ecc559dc059e7815cdfe436b1e9a79fcdd6211`。正式素材、配置及研習引用依主表與場景索引核對。

## 實際生產耗時

- 上列生成側時間為各圖實際記錄；本院生成及自檢、獨審與轉檔分時記錄見各節，交錯與等待不重複相加。
- 轉檔開始／完成（UTC）：2026-12-25T05:06:08.681587+00:00／2026-12-25T05:06:15.178195+00:00。單院最後提交及讀回耗時記於整批結案，取得遠端確認才清理本院暫存。
