# 07 氣象學院｜NPC美術生產紀錄

**第三批院別正式完成2／2；已通過生成者自檢、獨立美術審查與透明WebP、三景實際合成驗收，待整批外部複核。**[NPC配置索引](../npc-index.json)是正式預定位置，[素材主表](../../manifest.json)才是實際可用素材；本紀錄不是平行索引。依[共同美術規格及正式SOP](../README.md)。

## 兩位正式核心NPC配置（依原稿順序）

|順序|正式姓名|素材ID|預定路徑（相對儲存庫根目錄）|原稿定位及研究鍵|
|---|---|---|---|---|
|01|夏無晴|`npc-07-01`|`assets/characters/07/07-01.webp`|[L245–254](../../../world/academies/07-氣象學院/完整創作稿.md#L245)；第07批 07:1|
|02|程啟風|`npc-07-02`|`assets/characters/07/07-02.webp`|[L255–264](../../../world/academies/07-氣象學院/完整創作稿.md#L255)；第07批 07:2|

文字權威：[本院完整創作稿](../../../world/academies/07-氣象學院/完整創作稿.md)、[第07批核心NPC研究](../../../research/全校橫向研究/07-核心NPC研究.md)（研究鍵 07:1、07:2），以及[本院既有背景美術紀錄](../../backgrounds/07/README.md)、[場景配置](../../backgrounds/scene-index.json)。來源固定提交 `a8c579ba27d6608e926c38ba58d780482710d452`。不得改名、換序或擅改原稿設定。

## 院別人物美術方向與差異

實看07-01七弧草坡金黃赭岩及空天、07-02天井長廊白牆紅瓦與木簷暖光、07-03黑石望亭深藍灰岩與銅框，人物採實用民間布料、霧色與冷暖土色調，不用天氣魔法或金藍皇家服。實看前10位正式WebP縮圖及最新overview：夏無晴與彭春福雖同屬市井餐飲/店務氣質，成熟女性短黑髮銀匙、深藍不對稱白雲袖和木勺、平實棕圍裙皆可區分05-01笑臉帽子赭紅格圍裙；程啟風雙短彎角長垂耳鬢毛、高瘦青灰褲橘短衣、雙銅扣長帶素描不與柯鈴羽耳、04布囊裔、02石膚或05岩膚相混。共同精緻半寫實日系奇幻。

## 真實生產與獨立美術審查

固定基準 bfc67dff87759bc45db8d5bc4e4f73f4667b8004；生成者：07院獨立生成單元；獨立審查者：獨立審查甲。同院兩位自檢通過後才交獨審；審查者未參與本院生成、先不讀自檢評級及提示詞。

### 夏無晴（npc-07-01）
- 實際生成：初生1、局修0、重製0；UTC 並行首圖UTC 2026-12-25T12:42:01.923Z → 2026-12-25T12:43:14.076Z；自檢完成UTC 2026-12-25T12:44:20.912Z。
- 原稿依據：world/academies/07-氣象學院/完整創作稿.md L245–254；world/academies/07-氣象學院/完整創作稿.md L245–254; 第07批核心NPC研究 07:1；正式人物24項/17步SOP；原生1024×1536 PNG RGBA，2002671 bytes，alpha 0–254、0像素=959230；alpha≥8 bbox=(143, 8, 826, 1529)，安全邊LTRB=[143, 8, 198, 7]，alpha>127 bbox=(144, 11, 825, 1528)；完整原生保留，無裁、補邊、縮放與去背。
- 實際生成及必要修正提示詞：Use case stylized-concept. Create one original professional full-body game character portrait sprite for a premium refined semi-realistic Japanese fantasy RPG, mature painterly character illustration with believable material texture, softly modeled natural volume, anime-inspired facial acting rather than live action photography or flat cartoon. Compatible with the game's grassland golden-ochre weather academy, terracotta roof stone town and dark rock shelter. This is a practical ordinary resident in an extraordinary fantasy place, not a glamorous adventurer, wizard, uniformed student or superhero. One figure, native portrait ratio, complete head to toes, beautiful silhouette and stance, visibly STOP BEFORE the image edge with about 2% of long edge clear transparent safety margin surrounding all hair, fingers, clothes, accessories and feet. True transparent RGBA background including inside open gaps, no floor, shadow, backdrop, smoke, checkerboard, aura, frame, stage, signage, lettering or watermark. 夏無晴, a human woman who visibly looks in her mid 40s, modestly sturdy adult body, practical experienced small noodles and bento restaurant proprietor, formerly a weather observer. Short BLACK hair sharply cropped into a neat practical chin-level bob with a swept short fringe, a SINGLE small silver hair clip SHAPED EXACTLY LIKE A MINIATURE SOUP SPOON, unmistakably a little oval spoon bowl connected to slender straight silver handle, fixed at her temple. Not a flower or generic clip. Dark deep navy blue loose practical cook's smock, one sleeve rolled up to her elbow, opposite sleeve unrolled and visibly decorated on outer forearm with one LARGE embroidered pure-white partly drifting cloud, half a cloud dissipating as simple trailing strands of white stitching; no other cloud symbols. Earth-colored waist apron tied low, dark muted practical loose trousers, low comfortable plain shoes. Modest work clothes with textile seams not armor, no gold trim. A mature recognizable face, tired kind eyes and determined slightly impatient direct smile, as if warmly telling a visitor to sit down and actually eat their noodles instead of discussing weather. Slightly tilted head and a compact confident stance, one hand holds an ordinary smooth wooden cooking ladle at her side with closed fist around the handle, the other at waist or naturally gesturing. Keep her facial age authentically middle-aged, short black hair and silver spoon clear, shoulder and sleeves sufficiently unobscured so the asymmetry and cloud are visible. The ladle is an everyday cooking tool, not oversize; no magic effects, no stove, no bowls, no other objects.
- 生成者自檢 B：四十多歲人類女性成熟臉、短黑髮、額角單枚銀色小湯匙夾、深藍罩衫一側捲袖另一側大型白雲紋與尾端飄散白線，木勺和圍裙自然；站姿直爽且待客有笑意，手腳及勺完整。全圖、深淺底、原像素髮邊、袖口、手、勺及足部已看，無底色殘影、假透明或結構瑕疵。輕微問題：白雲主形較完整、用向外散開的白色線段表現飄走半截，頂底安全邊較窄但主輪廓完整；依非硬門檻可採用。
- 獨立審查 B（UTC 2026-12-25T12:46:04.945564+00:00）：實看1024×1536原圖深淺底全身及原像素頭髮、銀匙髮夾、半飄白雲袖繡、雙手/木湯勺及鞋部。中年黑色俐落短髮、微皺眉帶直爽笑容，深藍罩衫一袖挽起，另一袖白雲帶散去風線，棕布廚房圍裙與木勺合理呈現現為麵館店主、不做氣象法師。手部握勺、叉腰五指可讀，鞋完整，無顯著白黑殘邊；alpha≥8框(143,8,826,1529)。與彭春福同屬餐飲，但年齡性別、髮夾、雲袖、色塊與姿態差異明顯；亦不同於黎飛、柯映璧。；限制／採用理由：上下僅8/7px有效輪廓邊距，實看鞋底與頭髮無截斷；面部偏寫實仍與第二批生活職人一致，採B、不需重製。暗色07-03實景另驗辨讀。
- 採用來源PNG 1024×1536、2,002,671 bytes、SHA-256 `df26a848bc247aea1ba4b6a8700d7402de134103d876dcc96130207f0deecd93`；alpha範圍[0, 254]，完全透明959,230像素、alpha≥8可見bbox [143, 8, 826, 1529]，安全邊距（左上右下）[143, 8, 198, 7] px；低alpha不等同瑕疵。
- 正式[WebP](07-01.webp) 277,772 bytes、SHA-256 `3b78d9fbc298b0e07212bb27a01f7d1e5e12b64c312ede05c03eaf0c298ccbc7`；與來源PNG尺寸與alpha逐像素完全相同（差異0、最大0），Q95、method=6、alpha_quality=100、exact=True、lossless=False；轉檔後實際看圖見以下。

### 程啟風（npc-07-02）
- 實際生成：初生1、局修0、重製0；UTC 並行首圖UTC 2026-12-25T12:42:01.923Z → 2026-12-25T12:42:38.567Z；自檢完成UTC 2026-12-25T12:44:20.912Z。
- 原稿依據：world/academies/07-氣象學院/完整創作稿.md L255–264；world/academies/07-氣象學院/完整創作稿.md L255–264; 第07批核心NPC研究 07:2；正式人物24項/17步SOP；原生1024×1536 PNG RGBA，1610384 bytes，alpha 0–254、0像素=1182396；alpha≥8 bbox=(267, 5, 719, 1525)，安全邊LTRB=[267, 5, 305, 11]，alpha>127 bbox=(267, 7, 718, 1524)；完整原生保留，無裁、補邊、縮放與去背。
- 實際生成及必要修正提示詞：Use case stylized-concept. Create one original professional full-body game character portrait sprite for a premium refined semi-realistic Japanese fantasy RPG, mature painterly character illustration with believable material texture, softly modeled natural volume, anime-inspired facial acting rather than live action photography or flat cartoon. Compatible with the game's grassland golden-ochre weather academy, terracotta roof stone town and dark rock shelter. This is a practical ordinary resident in an extraordinary fantasy place, not a glamorous adventurer, wizard, uniformed student or superhero. One figure, native portrait ratio, complete head to toes, beautiful silhouette and stance, visibly STOP BEFORE the image edge with about 2% of long edge clear transparent safety margin surrounding all hair, fingers, clothes, accessories and feet. True transparent RGBA background including inside open gaps, no floor, shadow, backdrop, smoke, checkerboard, aura, frame, stage, signage, lettering or watermark. 程啟風, an adult male long-eared goat-descended being (長耳山羊裔), tall very slim lanky elongated proportions, adult non-human goat people, not a human in animal cosplay and not a full quadruped goat. Distinct genuine pair of short charcoal gray-black goat horns curving backward from hairline, exactly TWO short horns (not giant ram curls), actual long floppy drooping goat ears on both sides hanging downward, gray-brown distinct sideburn fur emerging from cheeks and jaw, expressive gentle distinctive animal lineage face with slightly goat-like profile and warm eyes; no elf ears, no costume horns. Short orange jacket ending just at waist (very short, vivid ochre orange woven textile) over simple understated shirt, long muted slate blue-gray trousers for tall legs, sensible footwear. At neck a SINGLE loose long fabric scarf/band passing through EXACTLY TWO big round visible warm copper buckles, not necklace jewelry, draped long enough to plausibly catch a horn, one floppy goat ear visible from beneath scarf. He is an independent traveling weather portrait sketch artist and observer, not a mage or researcher with instruments. At waist side several long thin folded WHITE sketch sheets, narrow shape, worn fuzzy corners frayed from fingers, neatly tucked into belt or soft pouch. Small everyday weathered sketch satchel if needed, no oversized equipment. One hand holding a modest long-folded sketch paper and a short graphite pencil as if considering a scene, thoughtful proud subtle half smile toward viewer, other relaxed, tall lean elegant posture with one knee slightly bent. Make his silhouette distinctive as a lanky visibly goat-descended artistic person, with short horns, pendulous ears and long narrow limbs. Natural texture and warm expressive painterly artwork. Ensure both horns and ears, scarf ends, paper/equipment, hands, and both feet complete with generous safety margin, no magic, no brushes floating, no lightning.
- 生成者自檢 B：高瘦長耳山羊裔：一對後彎灰黑短角、雙耳長垂、灰褐鬢毛，短橘外套、青灰長褲、頸部穿兩枚大銅扣長布帶、腰側毛邊細長素描紙清楚。神態有自信又柔和；交叉步與完整雙腳，手取筆紙、畫袋符合工作身分。全圖、深淺底、原像素角與耳邊/紙毛/圍巾鬚/雙腳均已看，無底色殘影、假透明或必要部件裁切。輕微問題：頭頂角及足部留白偏窄，手同時捏紙與筆為靜態畫具姿勢，略顯不易但未見多餘指節；不影響採用。
- 獨立審查 B（UTC 2026-12-25T12:46:04.945564+00:00）：實看1024×1536原圖深淺底全身和原像素角/鬢毛/垂耳、持筆素描紙、腰側磨毛長紙、兩大銅扣及上下靴。成對向後彎灰黑短角、長垂耳、灰褐色鬢毛、極高瘦體形與短橘外套、青灰長褲、鬆圍布帶穿兩枚銅扣全部具體呈現；腰袋中白紙露毛邊，手中筆紙符合私人氣象肖像工作。表情自信沉著、不作氣候施法，雙腿交疊結構及鞋底清楚，透明邊細髮/流蘇細節保留；alpha≥8框(267,5,719,1525)。與01–05十位和夏無晴體形/種族/姿態/服色均足夠辨識。；限制／採用理由：上5及下11px偏窄，但無裁角/靴；一手同時持素描紙與筆的握法略顯拘束，紙上緣有指節支撐接點、非漂浮，閱讀不受影響；B可採。合成以高瘦體形維持合理相對身高，暗景再驗。
- 採用來源PNG 1024×1536、1,610,384 bytes、SHA-256 `901e3420d094ac009d6715f1949a392ba763ad593f95a1126ba46faa0a4e5648`；alpha範圍[0, 254]，完全透明1,182,396像素、alpha≥8可見bbox [267, 5, 719, 1525]，安全邊距（左上右下）[267, 5, 305, 11] px；低alpha不等同瑕疵。
- 正式[WebP](07-02.webp) 217,322 bytes、SHA-256 `637e4a2b855c12eea6b8e44332a015775a958996a0329d807992f526c8486caf`；與來源PNG尺寸與alpha逐像素完全相同（差異0、最大0），Q95、method=6、alpha_quality=100、exact=True、lossless=False；轉檔後實際看圖見以下。

## 透明及實際三景驗收

共用工具 Pillow 13.0.0／libwebp 1.6.0；使用正式Q95，不重做壓縮研究或工具。三景各兩位單人及雙人、非說話者85%共12畫面；預設或合理調整高度[0.55, 0.6]、腳底[0.93, 0.93]、雙人中心[0.29, 0.73]。技術驗收者逐景實看、深淺底及轉檔必要局部：Q95正式WebP與原PNG深淺底四格全圖及原像素細部實看通過：夏無晴銀匙髮夾、髮邊、白雲刺繡、捲袖指節與木勺輪廓；程啟風雙角長耳、鬢毛、圍巾鬚、紙張、繫扣與鞋履，細節清楚且無新增色邊、殘底或透明缺漏。兩圖原生1024×1536 RGBA alpha逐像素完全相同（0差），未裁/補邊。三景12個最終畫面逐景實見：07-01七弧草坡兩單人中央、雙人左右足部落在金草前景，背景草葉只在底圖所以沒有動態前景遮掩；高度與輪廓對空天、草地可辨、無互遮。07-02天井長廊初始預設單人及左雙人有腳底疊上石欄的問題，沒有用工具綠燈取代實看；僅用封版CLI重合成該景四張，單人中心70%，雙人中心61%/86%，足底96%，兩高度原55%/60%不變，實看鞋底全在右側可站石板廊道，欄牆、橋、井口仍可辨，兩人無互遮或越界，未重轉WebP。07-03黑石望亭兩單人中央與雙人左右落於亭內石板前景，桌與窄窗保留，腳底自然，無互遮。各景非說話者程啟風亮度85%仍可讀角耳、橘衣、紙和雙扣，主說話者可清楚區分。其餘07-01/03維持單人50%、雙人29%/73%、腳底93%；55%夏無晴、60%高瘦山羊裔程啟風保留身形差異；07-02單景調整已同步tech.json，屬素材驗收參考非正式介面定值。。

|景|配置|實際可見框|重疊可見像素|越界|
|---|---|---|---:|---|
|07-01|one|[[472, 476, 782, 1166]]|0|否|
|07-01|two|[[515, 414, 739, 1166]]|0|否|
|07-01|pair|[[209, 476, 519, 1166], [803, 414, 1027, 1166]]|0|否|
|07-01|dialogue|[[209, 476, 519, 1166], [803, 414, 1027, 1166]]|0|否|
|07-02|one|[[723, 514, 1033, 1204]]|0|否|
|07-02|two|[[766, 452, 990, 1204]]|0|否|
|07-02|pair|[[610, 514, 920, 1204], [966, 452, 1190, 1204]]|0|否|
|07-02|dialogue|[[610, 514, 920, 1204], [966, 452, 1190, 1204]]|0|否|
|07-03|one|[[472, 476, 782, 1166]]|0|否|
|07-03|two|[[515, 414, 739, 1166]]|0|否|
|07-03|pair|[[209, 476, 519, 1166], [803, 414, 1027, 1166]]|0|否|
|07-03|dialogue|[[209, 476, 519, 1166], [803, 414, 1027, 1166]]|0|否|

## 單院正式匯入與實際耗時

本院工作起始UTC 2026-12-25T12:41:14.279Z；自檢完 2026-12-25T12:44:20.912Z；獨立審查 2026-12-25T12:46:04.945564+00:00；正式轉檔及合成 2026-12-25T12:46:19.783326+00:00～2026-12-25T12:47:22.685291+00:00（15.44秒）；最後實看 2026-12-25T12:47:51.287624+00:00。內容封存 2026-12-25T12:48:09.384052+00:00，提交與遠端讀回耗時整批統整補記；不累加平行工時。

正式WebP2張合計495,094 bytes。主協調者集中提交及實際遠端讀回，不提交PNG、候選、合成與縮圖；待整批橫向辨識度及外部複核。
