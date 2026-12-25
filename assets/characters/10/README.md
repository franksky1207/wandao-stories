# 10 幻獸學院｜NPC美術生產紀錄

**第三批院別正式完成2／2；已通過生成者自檢、獨立美術審查與透明WebP、三景實際合成驗收，待整批外部複核。**[NPC配置索引](../npc-index.json)是正式預定位置，[素材主表](../../manifest.json)才是實際可用素材；本紀錄不是平行索引。依[共同美術規格及正式SOP](../README.md)。

## 兩位正式核心NPC配置（依原稿順序）

|順序|正式姓名|素材ID|預定路徑（相對儲存庫根目錄）|原稿定位及研究鍵|
|---|---|---|---|---|
|01|宋柏宏|`npc-10-01`|`assets/characters/10/10-01.webp`|[L107–114](../../../world/academies/10-幻獸學院/完整創作稿.md#L107)；第07批 10:1|
|02|阿茸|`npc-10-02`|`assets/characters/10/10-02.webp`|[L115–122](../../../world/academies/10-幻獸學院/完整創作稿.md#L115)；第07批 10:2|

文字權威：[本院完整創作稿](../../../world/academies/10-幻獸學院/完整創作稿.md)、[第07批核心NPC研究](../../../research/全校橫向研究/07-核心NPC研究.md)（研究鍵 10:1、10:2），以及[本院既有背景美術紀錄](../../backgrounds/10/README.md)、[場景配置](../../backgrounds/scene-index.json)。來源固定提交 `a8c579ba27d6608e926c38ba58d780482710d452`。不得改名、換序或擅改原稿設定。

## 院別人物美術方向與差異

實際閱讀完整原稿、正式17步SOP、NPC索引與07研究，實看暖金暖砂草坡、棕木銅瓦圓弧山城與淡灰多孔岩崖，以及01–05十人透明WebP縮圖。院別色材以洗白卡其、森綠、暖銅與木頭編繩呼應本院合租生態及兩職人自然勞動感。宋瘦高修繕師、累但善意普通人；阿茸深栗髮寬絨耳、俐落精實半側笑，區別既有羽耳長網及矮壯居民；不打造獵獸者、制服或強迫同人體形。

## 真實生產與獨立美術審查

固定基準 bfc67dff87759bc45db8d5bc4e4f73f4667b8004；生成者：10院獨立生成單元；獨立審查者：主協調者獨立審查乙（未參與10生成及未讀自檢、提示）。同院兩位自檢通過後才交獨審；審查者未參與本院生成、先不讀自檢評級及提示詞。

### 宋柏宏（npc-10-01）
- 實際生成：初生1、局修0、重製0；UTC UTC 2026-12-25T12:42:23.581Z 初生呼叫，2026-12-25T12:43:46.739Z 回傳，2026-12-25T12:45:17.978Z 自檢統整完成。純透明補邊非生成修正。。
- 原稿依據：world/academies/10-幻獸學院/完整創作稿.md L107–114；完整創作稿L107–114、07研究10:1、前10人及本院三景實際縮覽；原生1024×1536 RGBA，alpha>=8 bbox[263,9,718,1520]；候選1024×1568 RGBA bbox[263,25,718,1536]，安全邊LTRB[263,25,306,32]，alpha extrema 0–254。低alpha不清除。
- 實際生成及必要修正提示詞：Use case: stylized-concept; single FULL BODY RPG NPC game character sprite; genuine transparent background with native alpha, no scenery whatsoever. This is Song Bohong, a Taiwanese-flavored fantasy village gutter repairman and animal-condition chalkboard keeper in a gentle rural fantasy city of curved timber houses, copper gutters, grassy gold-green hills. Male human early thirties, noticeably tall skinny wiry frame, narrow shoulders, slightly stooped from crawling roofs, messy short dark chestnut hair, tired but kind sharp brown eyes, slightly sun-tanned ordinary working man, mildly weary wry half-smile as if about to sigh and mutter helpful words. NOT muscular, not heavy, not fashion model, not angry. Worn washed-pale khaki canvas multipocket work jacket (folded sleeve ends), practical weathered durable calf-length seven-tenths pants, simple worn slip-on work shoes, subtle warm straw and sage shades. Exactly TWO separate small wooden whistles on two thin cords around his neck, side by side visible, one with clearly visible round tooth dent at lower end; right trousers pocket bulges visibly with exactly two small smooth mint-green grinding stones peeking from its opening and a few short knotted beast-sinew cords tucked into it. A little white chalk dust on one hand back, tiny mint grass mud on other. One arm loosely at his side, one bent with fingers casually holding a small plain chalk stick without covering whistles; relaxed irregular stance, subtly stooped and facing player, friendly but practical. No animal companion or weapons. Actual nuanced rendered detailed materials, refined semi-realistic Japanese fantasy illustration, anime character identity blended with lively believable proportions, painterly light and realistic canvas fibres, human warm skin and soft warm light, not CGI/plastic, no heavy outlines. Isolated fully visible head to shoe soles with alpha, generous safe margin around all extremities 3–5% canvas (do not touch any border), preserve small fingers/pockets/hair and cords, portrait fit. No frame / text / watermark / background / cast ground shadow. Distinct wiry silhouette, understated fatigue, faded khaki, not identical to the plump comedic tavern storyteller or ore-skinned merchant.
- 生成者自檢 A：原尺寸深淺底全身圖及臉、雙手、雙木哨、右褲袋與雙腳原像素局部實看；人類瘦高、肩頸微駝、深褐亂翹短髮、洗白卡其多袋上衣與七分褲，疲憊而熱心微笑。兩支分開的木哨可數，右邊一支末端有圓弧缺口牙印；人物右褲袋兩塊薄荷灰綠磨石、兩段可辨繩尾；右手抬粉筆有白塵，左手背有薄荷草泥。雙手自然姿勢部分手指因屈伸遮擋；沒有可見多指、錯接與輪廓裁切。髮絲、袖口及手腳與背景透明邊緣乾淨；原生狹頂距，僅加純透明上下16px，內部RGBA逐像素完全一致，全幅深淺底再實看無問題。前10人稍像林阿川的日常褪衣職人類型，但宋瘦長、微笑、亮卡其七分褲、哨與右袋、無遲到胸字，明顯區別。
- 獨立審查 A（UTC 2026-12-25T12:45:57.892588+00:00）：L107–114：深褐亂短髮、瘦高微斜肩，洗白卡其工作服多口袋與七分褲；人物右側鼓口袋可見兩顆綠色磨石及繩，胸前恰兩木哨，其中右側哨尾圓缺口可辨，雙手有白粉與綠泥、持粉筆。自然略疲倦親切，非誇張英雄。1024×1568深淺底原像素全圖、手部、哨及足部實看，完整無異常肢體或底板，與01華麗角色及03、05壯實日常人物不同。三景暖砂、草坡、圓弧木石建築與卡其實用品相容。；限制／採用理由：alpha≥8可見bbox(263,25,718,1536)，上下25/32px，無裁切；笑容較溫和，仍符合懶散熱心腸，不需修改。
- 採用來源PNG 1024×1568、1,861,500 bytes、SHA-256 `90b7a49b7ac8cb892c36aa7f27d2bab5f044e8181e305f3e779c19645b616798`；alpha範圍[0, 254]，完全透明1,155,477像素、alpha≥8可見bbox [263, 25, 718, 1536]，安全邊距（左上右下）[263, 25, 306, 32] px；低alpha不等同瑕疵。
- 正式[WebP](10-01.webp) 277,600 bytes、SHA-256 `37ec64f752fff06eb01721ca91c9c36f904dc8e7c154c73c3fa9ea268eee041a`；與來源PNG尺寸與alpha逐像素完全相同（差異0、最大0），Q95、method=6、alpha_quality=100、exact=True、lossless=False；轉檔後實際看圖見以下。

### 阿茸（npc-10-02）
- 實際生成：初生1、局修0、重製0；UTC UTC 2026-12-25T12:42:23.582Z 初生呼叫，2026-12-25T12:43:06.825Z 回傳，2026-12-25T12:45:17.978Z 自檢統整完成。純透明補邊非生成修正。。
- 原稿依據：world/academies/10-幻獸學院/完整創作稿.md L115–122；完整創作稿L115–122、07研究10:2、前10人及本院三景實際縮覽；原生1024×1536 RGBA，alpha>=8 bbox[196,10,775,1526]；候選1024×1568 RGBA bbox[196,26,775,1542]，安全邊LTRB[196,26,249,26]，alpha extrema 0–254。低alpha不清除。
- 實際生成及必要修正提示詞：Use case: stylized-concept; original single FULL BODY RPG NPC game character sprite on genuine transparent background with native alpha. A-Rong, female plush-ear species (絨耳裔), late twenties, energetic sharp-eyed witty craftsperson responsible for humane beast-grooming scale-shedding setups in a green/gold quiet mountain valley; not a hunter or monster collector. Healthy compact athletic build, agile but adult, confident teasing asymmetrical smile, face and body turned gently three-quarter side toward viewer in practical stance, looking slightly off-center as a polite local custom. Distinctive tidy DARK CHESTNUT SHORT bob hair; exactly TWO subtle silver-white old-shed-scale hair clips side-by-side on the hair above forehead; EXACTLY TWO LARGE WIDE SOFT DOWNWARD-HANGING PALE BEIGE FURRY EARS attached on either side of top of skull, drooping naturally toward shoulders like broad soft folded animal ears, clearly furry, a little asymmetric, not pointed upright, not feathers, not horns, no additional ears, no tail. Deep forest-green windproof sleeveless vest, khaki short trousers, lightweight practical woven straw-fiber open sandals on both feet. At waist attach visibly ONE wooden grooming comb with clearly distinguishable teeth and ONE multi-hole wooden whistle with three small finger holes; left wrist has faded little paw-print knot cord; fingers of other hand naturally turn a small mint-green grass-mud block, not a jewel. Natural 5-finger hands, toes correct. Refined detailed semi-realistic Japanese fantasy character illustration, anime character identity with convincing fabric, soft fur and human skin textures, muted forest green alongside cream, straw and warm copper notes. No giant objects, no companion beast, no wand, no weapons, no fashionable armor, no school uniform. Wide soft dangling ears are essential nonhuman species identity and not merely human hairstyle. Fully visible from ear tips to woven sandals including all attached tools; generous actual transparent safe space 3–5% canvas on every side, portrait composition, no cropping, no background, no ground shadow, no text or watermark. Distinguish from earlier short dark-haired feather-eared slim time-academy character: this character has broad floppy plush ears, forest green vest, cropped dark chestnut hair and no long nets; mature compact frame in relaxed grounded pose.
- 生成者自檢 A：原尺寸深淺底全身、頭耳、雙手、木梳與多孔哨、左腕、足部原像素細節實看。兩枚銀白鱗片髮夾及兩片寬大淡米絨耳自然下垂，柔軟絨毛清楚、栗色短髮；深綠防風無袖背心、卡其短褲、編織涼鞋均齊備。左腕淡紅爪印繩結，腰掛木梳齒列與三孔木哨，右手握薄荷草泥，半側身調侃笑容、精實健美成人形態符合。雙手自然，兩腳涼鞋末端完整（朝前的一足五趾可數，側足自然遮擋），無錯接、可見裁切或背景殘留。原生上下安全邊細，僅加純透明各16px，內部RGBA逐像素相同，全幅深淺底再實看。與03柯鈴均是外勤女性，但絨耳非羽耳、深栗髮與深綠背心、木梳短哨、涼鞋及半側自信笑顯著不同，無網兜、砂罐。
- 獨立審查 A（UTC 2026-12-25T12:45:57.892588+00:00）：L115–122：深栗短髮可辨兩銀白鱗夾、成對寬大淡米垂絨耳；精實成年女，深綠防風背心、卡其短褲、編織涼鞋、腰掛木梳及具三孔木哨，左手腕爪印繩結，手中綠色薄荷草泥塊，半側腰手姿及調侃笑意。1024×1568深淺底原像素實看全身手鞋、絨耳細毛、物件完整；與03銀羽短耳、柯鈴雙網及04白肚整體布囊異形不相似；風格比08碗根稍偏動漫但同屬精緻半寫實、材質可信，無需強制華麗。；限制／採用理由：alpha≥8可見bbox(196,26,775,1542)，上下26px且原生毛緣完整；左腕爪印、鞋趾實看無明顯異常，待實際Q95、三景合成驗收。
- 採用來源PNG 1024×1568、1,880,121 bytes、SHA-256 `31b03a14db373f28ab7c81698504bfd598b4a6984cddc94ab9de94669dc9da86`；alpha範圍[0, 254]，完全透明1,137,490像素、alpha≥8可見bbox [196, 26, 775, 1542]，安全邊距（左上右下）[196, 26, 249, 26] px；低alpha不等同瑕疵。
- 正式[WebP](10-02.webp) 272,068 bytes、SHA-256 `c10631447548d4187d320eb94108fd9e8d205839795c03e06942d9704be35efb`；與來源PNG尺寸與alpha逐像素完全相同（差異0、最大0），Q95、method=6、alpha_quality=100、exact=True、lossless=False；轉檔後實際看圖見以下。

## 透明及實際三景驗收

共用工具 Pillow 13.0.0／libwebp 1.6.0；使用正式Q95，不重做壓縮研究或工具。三景各兩位單人及雙人、非說話者85%共12畫面；預設或合理調整高度[0.55, 0.55]、腳底[0.93, 0.93]、雙人中心[0.29, 0.73]。技術驗收者逐景實看、深淺底及轉檔必要局部：依正式CLI Q95轉檔，兩圖均實際WEBP RGBA 1024×1568，與已採用PNG原尺寸一致，alpha逐像素差異0、最大差0、可見bbox相同，宋277600 bytes、阿茸272068 bytes；原生安全邊均保留，低值alpha不清除。實看兩張原生尺寸PNG/Q95深色、淺色各兩欄整圖及臉、髮耳、手部、雙哨、薄荷磨石、獸筋繩、木梳、多孔哨、爪印繩、編織涼鞋必要細節，未見壓縮造成之邊緣白黑暈、輪廓、透明穿孔或必要細節丟失。三景各四畫面實看（共12最終畫面）：合拍草坪雙單人、雙人、宋說話；圓弧磨背長街同四排列；銀金河磨背崖同四排列。全部身高55%（實690/691px），單人中心50%、腳錨93%、非說話者85%；草坪雙人因宋初始站位與岩片重疊，宋中心改48%、阿茸79%；磨背崖雙人宋原踩在苔岩前景，改42%、阿茸73%；長街保持29/73。兩處均以正式工具重合成pair/dialogue並實看，未重編WebP。最終全部無越界，六雙人畫面bbox不重疊、可見遮罩重疊0像素。場景中草坡暖色、木石街與谷壁、兩人衣物及種族細節搭配自然，人物辨識及較暗角色可讀。以上為素材疊圖參考，不鎖介面。。

|景|配置|實際可見框|重疊可見像素|越界|
|---|---|---|---:|---|
|10-01|one|[[523, 476, 731, 1166]]|0|否|
|10-01|two|[[495, 475, 759, 1166]]|0|否|
|10-01|pair|[[498, 476, 706, 1166], [859, 475, 1123, 1166]]|0|否|
|10-01|dialogue|[[498, 476, 706, 1166], [859, 475, 1123, 1166]]|0|否|
|10-02|one|[[523, 476, 731, 1166]]|0|否|
|10-02|two|[[495, 475, 759, 1166]]|0|否|
|10-02|pair|[[260, 476, 468, 1166], [783, 475, 1047, 1166]]|0|否|
|10-02|dialogue|[[260, 476, 468, 1166], [783, 475, 1047, 1166]]|0|否|
|10-03|one|[[523, 476, 731, 1166]]|0|否|
|10-03|two|[[495, 475, 759, 1166]]|0|否|
|10-03|pair|[[423, 476, 631, 1166], [783, 475, 1047, 1166]]|0|否|
|10-03|dialogue|[[423, 476, 631, 1166], [783, 475, 1047, 1166]]|0|否|

## 單院正式匯入與實際耗時

本院工作起始UTC 2026-12-25T12:41:35Z；自檢完 2026-12-25T12:45:17.978Z；獨立審查 2026-12-25T12:45:57.892588+00:00；正式轉檔及合成 2026-12-25T12:46:10.844597+00:00～2026-12-25T12:46:25.824558+00:00（14.98秒）；最後實看 2026-12-25T12:48:09+00:00。內容封存 2026-12-25T12:48:40.826762+00:00，提交與遠端讀回耗時整批統整補記；不累加平行工時。

正式WebP2張合計549,668 bytes。主協調者集中提交及實際遠端讀回，不提交PNG、候選、合成與縮圖；待整批橫向辨識度及外部複核。
