# 33 美術學院｜NPC美術生產紀錄

**第六批院別正式完成2／2；已通過生成者自檢、獨立美術審查與透明WebP、三景實際合成驗收，待整批外部複核。**[NPC配置索引](../npc-index.json)是正式預定位置，[素材主表](../../manifest.json)才是實際可用素材；本紀錄不是平行索引。依[共同美術規格及正式SOP](../README.md)。

## 兩位正式核心NPC配置（依原稿順序）

|順序|正式姓名|素材ID|預定路徑（相對儲存庫根目錄）|原稿定位及研究鍵|
|---|---|---|---|---|
|01|謝大白|`npc-33-01`|`assets/characters/33/33-01.webp`|[L128–135](../../../world/academies/33-美術學院/完整創作稿.md#L128)；第07批 33:1|
|02|蘇釉|`npc-33-02`|`assets/characters/33/33-02.webp`|[L136–143](../../../world/academies/33-美術學院/完整創作稿.md#L136)；第07批 33:2|

文字權威：[本院完整創作稿](../../../world/academies/33-美術學院/完整創作稿.md)、[第07批核心NPC研究](../../../research/全校橫向研究/07-核心NPC研究.md)（研究鍵 33:1、33:2），以及[本院既有背景美術紀錄](../../backgrounds/33/README.md)、[場景配置](../../backgrounds/scene-index.json)。來源固定提交 `a8c579ba27d6608e926c38ba58d780482710d452`。不得改名、換序或擅改原稿設定。

## 院別人物美術方向與差異

實看本院素地原空框與白坪、掛框鎮彩門面和未上色牆、厚塗岩階黃赭藍與黑鏡灘三景，人物採灰白褪色帆布與有限三原礦粉色漬，對應現實工作而非華麗畫家。前60人三組正式縮圖實看：大白長灰白濺漆圍裙、雙刮刀粉撲及左臉斑、瘦駝疲態，區別08高碗根深黑圍裙、05紅格廚師、22杏色圍裙；蘇釉白瓷釉裂、琉璃彩絲及礦粉瓶，區別01分離瓷片裔、05灰岩膚、30木質非人形角色。兩人日常工匠、鬆弛冷幽默與乾刷色材關係，不新增戰效或人物能力。

## 真實生產與獨立美術審查

固定基準 f4dc6a3dc4648ee0a58a4307d7621143661bde06；生成者：33院獨立生成單元；獨立審查者：獨立審查乙（主協調者，未參與本院生成及未讀自檢評級）。同院兩位自檢通過後才交獨審；審查者未參與本院生成、先不讀自檢評級及提示詞。

### 謝大白（npc-33-01）
- 實際生成：初生1、局修0、重製0；UTC 首圖 2026-12-25T13:43:01.342Z 至 2026-12-25T13:44:26.161Z；最終候選自檢 2026-12-25T13:45:08.008597+00:00。
- 原稿依據：world/academies/33-美術學院/完整創作稿.md L128–135；固定原稿a8c579ba27d6608e926c38ba58d780482710d452，完整創作稿L128–135、第07研究33:1 L184、L783–789及本院三景、前60縮圖。 原生真透明RGBA (1024, 1536)，alpha≥8 bbox (235, 8, 789, 1535)，原生上下窄邊距，補透明至 (1024, 1596)，有效像素完整不變。
- 實際生成及必要修正提示詞：Native transparent isolated full-length NPC game sprite, truly clear RGBA background, no floor shadow, no scenery, no UI or labels, no border. Entire figure, complete feet and accessories with at least 2% long side clear safety margins. Polished detailed semi-realistic Japanese fantasy character art, recognizable anime features combined with mature human expressions, subtle painterly tactile fabric and natural grounded dimensional soft illumination, no chibi, no plastic CGI. WanDao Academy Art region where unfinished pale paper lands and thick ultramarine, vermilion and gamboge pigment strata are real materials. Everyday civilian, not a fighter, no magical aura. Xie Da Bai, human man early thirties, tall skinny slightly stooped workman from street maintenance and paint-delivery. Narrow face, tired half amused deadpan small smile, messy cropped straight black hair brushed sideways, faint scruffy stubble. Crucially a distinct square pale patch on his anatomical LEFT cheek (image right), two shades lighter than normal skin, sharp but natural on skin because he fell asleep against a color-stripping stone; NOT a bandaid, not makeup over the whole face, no equivalent patch on opposite cheek. Faded mottled gray-white canvas work apron over desaturated faded ochre-gray casual shirt, dark grey-blue long work trousers with dried uneven paint mud and dabs of real ultramarine, gamboge, rust red mostly on cuffs, battered cloth shoes. Two identifiable ordinary metal wall paint scrapers clipped to shoulder strap on chest, along with one large soft round off-white powder puff secured to strap; physical attachment visible. Fingernails show tiny dried ultramarine and gamboge paint residue. Casual slightly slouched pose with weight shifted, one hand thumb hooked at apron pocket, other arm relaxed with palm partly facing away, tired streetwise gaze at player. No palette or painter easel, no excessive clutter, no full-face white paint. 
- 生成者自檢 B：實看深淺底全身及原像素頭臉、雙金屬刮刀、粉撲、手指、衣著及鞋：高瘦略駝，疲倦半笑、三十初街頭工裝；左臉（畫面右）確有白兩階方塊區，其中略斑駁像乾漆，但與皮膚無明顯外部貼片突起及貼帶，保留明確設定；兩把不同尺寸實鐵刮刀由肩帶金屬圈固定，大圓粉撲具布帶，指甲群青藤黃漆皮可見，灰白斑駁帆布與褲腳彩泥完整。原生右鞋底靠近畫布底但鞋底形狀完整，透明安全邊補足。暗淺底無明顯殘邊，姿勢合理；白斑略帶漆粉質地、圍裙顏色略偏米色屬輕微，無需改。
- 獨立審查 B（UTC 2026-12-25T13:45:56.279Z）：實際觀看原像素深淺底及三景；灰白退色帆布圍裙、褲腳廢彩泥、兩鐵刮刀與大粉撲、指縫群青藤黃、左頰淺斑、高瘦微駝與懶散工人神態完整。輪廓鞋底無截斷，和前批商販及華麗藝術家區隔。；限制／採用理由：左頰色斑略長方而非嚴格正方，仍清晰為淺色幾何斑，不影響辨識；可採用。
- 採用來源PNG 1024×1596、2,019,089 bytes、SHA-256 `b5eb3f38d0bf6f5ace27f4ec6c1e521c700e81357da73b03168d565cb0cdae09`；alpha範圍[0, 254]，完全透明1,118,912像素、alpha≥8可見bbox [235, 38, 789, 1565]，安全邊距（左上右下）[235, 38, 235, 31] px；低alpha不等同瑕疵。
- 正式[WebP](33-01.webp) 338,102 bytes、SHA-256 `0fafa18d5bbdcda72d5980065e01b7e98843c851fd745eb272d07e14349b4e95`；與來源PNG尺寸與alpha逐像素完全相同（差異0、最大0），Q95、method=6、alpha_quality=100、exact=True、lossless=False；轉檔後實際看圖見以下。

### 蘇釉（npc-33-02）
- 實際生成：初生1、局修0、重製0；UTC 首圖 2026-12-25T13:43:01.343Z 至 2026-12-25T13:43:44.939Z；最終候選自檢 2026-12-25T13:45:08.711137+00:00。
- 原稿依據：world/academies/33-美術學院/完整創作稿.md L136–143；固定原稿a8c579ba27d6608e926c38ba58d780482710d452，完整創作稿L136–143、第07研究33:2 L185、L790–796及三景、前60人縮圖。 原生真透明RGBA (1024, 1536)，alpha≥8 bbox (244, 7, 750, 1531)，原生上下窄邊距，補透明至 (1024, 1596)，有效像素完整不變。
- 實際生成及必要修正提示詞：Native transparent isolated full-length NPC game sprite, truly clear RGBA background, no floor shadow, no scenery, no UI or labels, no border. Entire figure, complete feet and accessories with at least 2% long side clear safety margins. Polished detailed semi-realistic Japanese fantasy character art, recognizable anime features combined with mature human expressions, subtle painterly tactile fabric and natural grounded dimensional soft illumination, no chibi, no plastic CGI. WanDao Academy Art region where unfinished pale paper lands and thick ultramarine, vermilion and gamboge pigment strata are real materials. Everyday civilian, not a fighter, no magical aura. Su You, adult female ceramic-skin Glaze-porcelain kin, late twenties appearance, actual living humanoid with continuous fine white porcelain skin on face, neck, fingers and exposed arms/legs, pearl white subtle baked ceramic sheen, NOT human flesh, not a doll or robotic ball joints. Fine deliberate subtle ice-crackle glaze veining at elbow wrists, knees and visible finger joints, subtle ultramarine or russet glaze only at outer eye corners and fingertips. Hair composed of many fine translucent glassy silklike strands, elegant medium bob with some swept-back wisps, soft clear pale opaline iridescent colors of pale lavender, honey and aqua shifting across strands through translucency, no glowing magical aura, hair should unmistakably look like translucent vitreous hair rather than white human hair or solid crystal helmet. Calm dry almost expressionless confident eyes, quiet cold humor, no smile. Loose ivory-beige sleeveless linen overshirt that hangs over muted stone-grey culottes, practical flat cloth sandals, understated fit for grinding pigment and gathering debris. Waist belt with many securely attached small clear glass vials of mineral powders (subdued ultramarine, gamboge, rust, white pigment) individually distinguishable, physical cork stoppers, no glow; anatomical RIGHT hand (image left) lightly holds small smooth black obsidian glass scraping blade, short noncombat rounded triangle scraper clearly held in fingers like a tool, left hand naturally down. Stand slightly three-quarter but look at player, quiet uncluttered silhouette. No ornate porcelain dress, no hair ornaments, no wing, no spirit powers, no disembodied floating pieces. Preserve white porcelain as body, distinguish from stone or metallic species. Full figure.
- 生成者自檢 A：實看深淺底與原像素：非人類白瓷皮有細膚釉光，肘、腕、膝處冰裂紋；淡薄赭眼尾與群青/赭紅指端；髮為帶淺青紫金色的琉璃絲細線、多處髮圈真透明空隙，反射折光非發光；米白寬鬆無袖亞麻裳，腰間一排塞不同礦粉小玻璃瓶，右手（畫面左）以指握黑曜刮片，冷面從容。全手腳完整，鞋及布料邊界無殘色，真透明細髮及罐間隙自然。人物與本院紅黃藍礦色及白地對照顯著，與01分離瓷偶和05岩膚完全不同。
- 獨立審查 A（UTC 2026-12-25T13:45:56.279Z）：素白細瓷、關節冰裂、眼尾指尖少量釉色、半透明彩光琉璃絲短髮、米白無袖罩衫、腰間多色粉瓶與右手黑曜片完整；非百面先生分離瓷關節而是連續瓷膚，獨特。實看深淺及原像素輪廓完整、玻璃髮絲與瓶身無明顯瑕疵，日系半寫實基調一致。；限制／採用理由：無影響採用問題。
- 採用來源PNG 1024×1596、1,842,067 bytes、SHA-256 `06e71ccc287f6337b83b1f38c497c0ae1e904cdab370c767fb80cb22c0bbdc2d`；alpha範圍[0, 254]，完全透明1,169,207像素、alpha≥8可見bbox [244, 37, 750, 1561]，安全邊距（左上右下）[244, 37, 274, 35] px；低alpha不等同瑕疵。
- 正式[WebP](33-02.webp) 267,480 bytes、SHA-256 `89014263c536ee4f0864ab1af843310c6a38b41f1177563dced3f39db4a727e5`；與來源PNG尺寸與alpha逐像素完全相同（差異0、最大0），Q95、method=6、alpha_quality=100、exact=True、lossless=False；轉檔後實際看圖見以下。

## 透明及實際三景驗收

共用工具 Pillow 13.0.0／libwebp 1.6.0；使用正式Q95，不重做壓縮研究或工具。三景各兩位單人及雙人、非說話者85%共12畫面；預設或合理調整高度[0.56, 0.55]、腳底[0.93, 0.93]、雙人中心[0.29, 0.73]。技術驗收者逐景實看、深淺底及轉檔必要局部：主協調者逐張實看三景12最終畫面、深淺4格PNG/WebP比較，淺色瓷膚及琉璃髮絲、礦粉玻璃瓶和刮刀邊緣完整，alpha同一；第一景白坪前乾地、第二景石板街，第三景原預設會落在墨灘水面，改單人左側岩岸、雙人沿岸階級縮至.39/.42並調腳底與水平位置，復看立足在岩面，無互遮或越界；暗化可辨。。

|景|配置|實際可見框|重疊可見像素|越界|
|---|---|---|---:|---|
|33-01|one|[[500, 463, 755, 1166]]|0|否|
|33-01|two|[[512, 476, 742, 1166]]|0|否|
|33-01|pair|[[236, 463, 491, 1166], [800, 476, 1030, 1166]]|0|否|
|33-01|dialogue|[[236, 463, 491, 1166], [800, 476, 1030, 1166]]|0|否|
|33-02|one|[[500, 463, 755, 1166]]|0|否|
|33-02|two|[[512, 476, 742, 1166]]|0|否|
|33-02|pair|[[236, 463, 491, 1166], [800, 476, 1030, 1166]]|0|否|
|33-02|dialogue|[[236, 463, 491, 1166], [800, 476, 1030, 1166]]|0|否|
|33-03|one|[[207, 590, 421, 1179]]|0|否|
|33-03|two|[[216, 589, 412, 1179]]|0|否|
|33-03|pair|[[99, 614, 277, 1104], [414, 689, 589, 1216]]|0|否|
|33-03|dialogue|[[99, 614, 277, 1104], [414, 689, 589, 1216]]|0|否|

## 單院正式匯入與實際耗時

本院工作起始UTC 2026-12-25T13:42:20Z；自檢完 2026-12-25T13:45:08.711161+00:00；獨立審查 2026-12-25T13:45:56.279Z；正式轉檔及合成 2026-12-25T13:45:56.477522+00:00～2026-12-25T13:46:10.483080+00:00（14.01秒）；最後實看 2026-12-25T13:47:33.829Z。內容封存 2026-12-25T13:48:53.390819+00:00，提交與遠端讀回耗時整批統整補記；不累加平行工時。

正式WebP2張合計605,582 bytes。主協調者集中提交及實際遠端讀回，不提交PNG、候選、合成與縮圖；待整批橫向辨識度及外部複核。
