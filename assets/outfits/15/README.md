# 15 記憶學院｜三款造型美術規劃及生產紀錄

**第四批正式量產：15院三款6／6內部美術及技術驗收合格、正式匯入，ChatGPT外部A及使用者正式結案。** 封版名稱和核心設計不變。

來源：[唯一正式學院完整創作稿](../../../world/academies/15-記憶學院/完整創作稿.md)；[造型共同規範](../README.md)、[配置索引](../outfit-index.json)、[玩家母體](../00/README.md)及[全校橫向研究](../../../research/art/全校120款造型橫向美術研究.md)。本文件管理本院三主題設計與生產，不重複共同規則或另建平行索引。預定圖不等於可用素材；正式可用資料以[素材主表](../../manifest.json)為準。

## 01｜一般造型

- 正式識別ID：`outfit-15-01`
- 正式名稱：少一角的貓
- 一般／進階定位：一般・記得貓手藝裝
- 核心設計概念：住民有時故意留下識殼缺角，衣服也縫成許多不完全的輪廓；有人像童年那隻不太準的貓。
- 學院特色及世界觀關聯：一§漏角師、熟家店、記得你記得的貓；六十窗塔保留錯認。
- 文化、文明及時代方向：原創漏角布藝，類似紙樣缺口覆縫、反面補布，衣緣少一塊但有內層確保正常穿著。
- 整體服裝輪廓：男大長方裾背帶袍有梯形缺角，女長袖寬袍圓角折疊、長布褲略缺。
- 主要配色：灰茶、磚橙、褪靛、米白
- 材質及服裝結構：舊棉襖布、斜紋麻、陶扣
- 男女共同辨識元素：一角沒有填滿的布補片、貓鼻形異版繡。
- 男性完整造型設計：灰銀髮露於雙缺角圓帽；米白窄立領，橙茶連肩背帶袍方形衣襬於右側少一角，裏層藍布補足，棕寬長袴、灰短靴。
- 女性完整造型設計：銀紫髮長辮繫三種大小不同陶珠，橙色寬頭帶；藍交領長袖罩衣，左肩大補布留缺口露白裏，垂布裙褲雙腿一邊半角縮短，橙襪、奶油織鞋。
- 髮型、頭飾、鞋靴及配件：貓輪廓不準的陶胸扣、缺角耳環。
- 特殊奇幻元素：不儲取記憶，缺角是實布。
- 母體辨識保護及生成注意事項：母體臉髮瞳膚身形固定。
- 與同院及跨院造型的差異化要求：舊棉襖與斜紋麻以缺角方袍、補層及縮角裙褲呈生活手藝；02亮紋緞與釉膜的多段錯窗垂幅是工藝旅行衣，03藍灰絲毛提花完整方體巨闊褲／鐘長裙為收藏。

- 本輪裁決及文字終驗：P1；來源 new-B-15-01；少一角的貓以補足缺角的衣片及帽形表現記憶不完整，又保留真實服裝的完整覆覆；橙藍棕與不齊梯角切口不同於02釉色圓容器衣、03整面藍織物；全校終驗 A：A A：負角衣裾內襯補足與女異肩、截角裙褲，模仿漏角識殼，差異不靠標籤。；B A：男女缺角補布及不準貓繡構成漏角職人工法，不以徽章替代。；C A：缺角留內墊及方裾背帶袍，女性褲腿缺角，工藝特徵可畫。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第四批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-15-01-male-front](01/male-front.webp)|A/A|A/A|1024×1536|277,224|`2ff1b16e3cc2270df768bf20eaab878463156ac3cbd091c14c2be026168041b3`|
|女|[outfit-15-01-female-front](01/female-front.webp)|A/A|A/A|1024×1536|272,308|`7e42b5142c962a3a27ef4fd461df9b92f74c676e1ddd55b964b5cd1f09430fe0`|

- Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側M3原臉、灰藍眼、暖銀灰短髮清晰；缺角帽、矩形橙灰茶背帶袍前掏梯形缺角，靛藍裏布補足，貓鼻補片、陶貓扣、寬棕褲灰靴，米白立領。輕叉腰變化，雙手足完整，帽頂6px留白窄但輪廓未裁。；獨審缺角圓帽、磚橙背帶袍、方裾缺角與褪靛裡布補足清楚，貓鼻補片和一手搭腰自然；M3身分及手足完整。；原PNG 1,955,340 bytes、SHA-256 `06a251a391f124c8e9ecb609c5d552f6f8b31232c1ec1dba920032d91cc17d2a`；alpha≥8邊距[223, 6, 284, 19]。住宅03,10（58%／50%／93%，可見高度727px、bounds=[503, 439, 752, 1166]、無越界）。
  - 實際生成提示詞：Use case: identity-preserve, character outfit art for a fantasy RPG. Reference image is the official sole player character, preserve exactly the same face identity, age 18-20, grey-blue eyes, skin tone, original proportions and refined painterly semi-realistic Japanese fantasy art style, same realistic fabric detailing and subtle warm-neutral light. Create an outfit replacement, not another person. Full body head-to-toe portrait on genuine RGBA transparent background with no opaque haze, floor, shadow, checkerboard, text, watermark, scenery, objects in hands. Natural neutral friendly expression and natural stance, both hands correctly articulated, footwear complete, generous uniform clear transparent edge margin at least 2% of long side on all sides, do not crop head, hair, soles or sleeves. Not an illustration of a clothing design on a mannequin. One person only. Adult male, warm silver-grey slightly pink short hair visible under circular grey-tea cap deliberately cut in two fabric corners with cloth lining behind. Outfit '少一角的貓': whimsical original memory craft workshop clothing. Warm brick-orange/tea-colored old cotton twill pinafore square rectangular wide shoulder straps over off-white narrow stand-collar shirt; large rectangular coat apron panel to knees with explicit trapezoidal corner missing at the wearer's right hem, BUT faded indigo underlayer bridges missing corner: intact complete clothing, not ripped. Crooked-cat-nose handstitched embroidery on imperfect one-corner-incomplete cloth patch, small ceramic crooked cat-outline clasp. Brown roomy ankle-length trousers, grey short boots. One forearm gently bent near hip, other relaxed, subtle naturally balanced stance. Do not add cat ears/tail. Main look distinct handcrafted asymmetrical geometric textile construction.
- female：生成側F3原臉瞳膚、淡銀紫長粗辮三陶珠及橙頭帶，左肩補片缺角露白內布、靛藍交領袍、缺角貓鼻貼及陶胸扣、裙褲一腿斜缺白裏襯、橙襪奶油織鞋。單掌伸出似手藝接待，手指腳鞋均完整，透明邊界無瑕疵。；獨審橙頭帶、三陶珠長辮、藍交領衣左肩缺口露白裡，裙褲一腿缺角補布與貓鼻繡保有童年記憶趣味；F3與掌勢自然。；原PNG 1,902,091 bytes、SHA-256 `5d4118a67cc74d7ffa592ffcde17bf36df73b4b1084e7c9410727a1faf296a17`；alpha≥8邊距[185, 14, 267, 23]。住宅03,10（58%／50%／93%，可見高度728px、bounds=[488, 438, 766, 1166]、無越界）。
  - 實際生成提示詞：Use case: identity-preserve, character outfit art for a fantasy RPG. Reference image is the official sole player character, preserve exactly the same face identity, age 18-20, grey-blue eyes, skin tone, original proportions and refined painterly semi-realistic Japanese fantasy art style, same realistic fabric detailing and subtle warm-neutral light. Create an outfit replacement, not another person. Full body head-to-toe portrait on genuine RGBA transparent background with no opaque haze, floor, shadow, checkerboard, text, watermark, scenery, objects in hands. Natural neutral friendly expression and natural stance, both hands correctly articulated, footwear complete, generous uniform clear transparent edge margin at least 2% of long side on all sides, do not crop head, hair, soles or sleeves. Not an illustration of a clothing design on a mannequin. One person only. Adult female, original pale silver lavender waist-length hair in a single substantial long braid with three uneven ceramic beads, broad brick-orange headband. Outfit '少一角的貓': whimsical original memory craft workshop clothing. Faded indigo crossed-collar wide long-sleeved old cotton ragged-cut apron robe, large visible shoulder patch on left shoulder with intentionally missing geometric corner and opaque white underlining; loose wide cloth culotte trousers, one leg hem intentionally cut back by half-corner diagonal and fully lined, visible orange socks cream woven shoes. Grey tea, brick orange, faded indigo and ivory. Crooked cat-outline ceramic chest clasp and notch earring, handstitched imperfect cat nose cloth patch with one corner missing. The missing corners are physically tailored fabric with underlayers, not missing limbs or torn fabric, never actual cat anatomy, no extraneous cat ears. Subtle knee shift, one hand softly extending outdoors, other at side.

## 02｜一般造型

- 正式識別ID：`outfit-15-02`
- 正式名稱：穿一身別人的窗
- 一般／進階定位：一般・窗影旅行
- 核心設計概念：六十窗塔不同印象拼成一塔，把記憶外形轉成穿著大小錯位的小窗衣
- 學院特色及世界觀關聯：六十窗塔、大集殼、家戶保留前任屋主記得的窗
- 文化、文明及時代方向：近世城鎮工藝：透明釉布與刺繡窗片沿衣服多面裁接，邊框以緞帶手縫
- 整體服裝輪廓：肩上直角一階、衣身多段不對稱長幅
- 主要配色：煙紫、蜜橙、銀灰、茶綠
- 材質及服裝結構：亮紋緞、柔釉膜、絨織
- 男女共同辨識元素：前胸兩片不同大小圓窗、袖口小方窗、背布有縱窗
- 男性完整造型設計：男短髮側戴銀灰無簷便帽，茶綠厚襯衣，煙紫小窗片罩衣沿右肩伸至膝，一側蜜橙緞襟摺，灰白短褲襪及茶綠軟靴
- 女性完整造型設計：女長髮後半盤餘尾下垂，蜜橙釉髮扣，茶綠高領袖衣前胸垂煙紫縱窗布，腰間三片錯窗緞幅接成裙褲兩腿，灰襪與煙紫圓頭靴
- 髮型、頭飾、鞋靴及配件：小六角窗吊耳、無手持物
- 特殊奇幻元素：釉膜反光像記得的窗，無投影能力
- 母體辨識保護及生成注意事項：眼髮聲明同母體，真全人比例
- 與同院及跨院造型的差異化要求：亮紋緞、柔釉膜和絨織組成直角階肩、男單側及膝窗片罩衣／女三片錯窗裙褲，屬工藝旅行裝；01舊棉麻缺角補形為裁衣日常，03絲毛提花以完整大方體及連續織紋呈收藏價值，不外掛窗格。

- 本輪裁決及文字終驗：P2；來源 new-C-15-02；第二次全校擇優：陶甕大圓袖改為不對稱多段窗幅，實際記憶屋主及六十窗塔工藝，和15-01缺角裁衣、15-03大雙色方幅區隔；全校終驗 B：A B：原大甕、碗袖群退出。新窗片衣男右肩至膝女錯窗三片裙褲確有多面裁接，和01缺角整幅及03無框織面可區別；但胸圓窗/袖方窗須呈真衣裁縫且可辨正面，不是裝飾框。近世標籤無明確年代剪裁，原創架空。；B A：圓窗方窗不等長衣片與前襟錯接，衣體不再甕形；兩性窗片都在正面、大袖及腰裙褲有實際縫接。；C A：窗片右肩直角單邊長幅及女性錯窗緞幅裙褲，原碗裾圓型已除；03窗題為六種整面方寬提花，這件則真正不同窗幅形，兩衣不等同。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第四批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-15-02-male-front](02/male-front.webp)|B/B|A/A|1024×1536|267,280|`fee92c69179ad765e0aab0a5b7958ef3eb2b247e35c1b9f9fe7df3d2bc081e48`|
|女|[outfit-15-02-female-front](02/female-front.webp)|A/A|A/A|1024×1536|242,094|`c95ef8297953be09b8ebe7d7b22a6933e2c65b76211617b1e97c4c81ab6560f6`|

- Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側原M3髮瞳臉與年齡一致，銀灰便帽、茶綠襯衣、右肩直角分階煙紫窗幅至膝與蜜橙緞襟、胸兩異大小圓窗、袖方窗及灰短褲茶綠軟靴均清楚。短襪不明顯且右肩三層較厚，仍屬布面裁片非硬窗框；B次要差異可採用。透明及完整手足輪廓通過。；獨審兩大小圓窗、腕窗及多段煙紫蜜橙釉片不對稱斜幅真實裁接，茶綠襯衣和短褲靴形成近世城鎮窗衣；M3清楚。；原PNG 1,854,859 bytes、SHA-256 `bde5ae56328840a401b3d3a57974deed1e41b8140e88f9a0df020518a400fb41`；alpha≥8邊距[257, 9, 287, 19]。住宅03,10,37（58%／50%／93%，可見高度727px、bounds=[511, 439, 743, 1166]、無越界）。
  - 實際生成提示詞：Use case: identity-preserve, character outfit art for a fantasy RPG. Reference image is the official sole player character, preserve exactly the same face identity, age 18-20, grey-blue eyes, skin tone, original proportions and refined painterly semi-realistic Japanese fantasy art style, same realistic fabric detailing and subtle warm-neutral light. Create an outfit replacement, not another person. Full body head-to-toe portrait on genuine RGBA transparent background with no opaque haze, floor, shadow, checkerboard, text, watermark, scenery, objects in hands. Natural neutral friendly expression and natural stance, both hands correctly articulated, footwear complete, generous uniform clear transparent edge margin at least 2% of long side on all sides, do not crop head, hair, soles or sleeves. Not an illustration of a clothing design on a mannequin. One person only. Adult male: original warm silver-grey short hair showing under a side-worn brimless silver grey cap. Outfit '穿一身別人的窗': near-era town window craft traveler with irregular right shoulder step and multiple offset asymmetrical panels. Tea-green thick woven blouse, smoke-purple glossy cloth panel cover garment on right shoulder reaching knee and honey-orange turned satin lapel on opposite side. Two different sized circular fabric inset window-like patches on FRONT CHEST actually sewn into garment, small square inset cloth window patches on cuffs. Flexible glaze cloth and satin band seams reflective like memories of windows; no stiff hung frames or projections, not a wizard robe. Silver-grey short trouser-hose and tea-green soft boots, hexagonal tiny window earring. Natural lightly shifting shoulders and feet, both hands visible.
- female：生成側原F3眉眼、臉及淡銀紫腰長髮自然，蜜橙釉髮扣、淡茶綠高領與煙紫縱窗布胸前大小圓窗、袖口小方窗，肩階與腰三片錯長垂幅裙褲清楚，灰襪煙紫圓靴。柔亮紋緞窗格為織面無獨立硬框；全身手足及真透明輪廓完整。；獨審胸圓窗、縱窗、袖小方窗及腰間不同窗片接合成雙褲腿，亮緞釉光與男性共同但輪廓自成；F3髮臉手足俱完整。；原PNG 1,765,219 bytes、SHA-256 `2b5733fa01518966d1ca637da039ac9927a6624e22f3e32c9dadf964df904578`；alpha≥8邊距[268, 18, 285, 18]。住宅03,10,37（58%／50%／93%，可見高度728px、bounds=[513, 438, 742, 1166]、無越界）。
  - 實際生成提示詞：Use case: identity-preserve, character outfit art for a fantasy RPG. Reference image is the official sole player character, preserve exactly the same face identity, age 18-20, grey-blue eyes, skin tone, original proportions and refined painterly semi-realistic Japanese fantasy art style, same realistic fabric detailing and subtle warm-neutral light. Create an outfit replacement, not another person. Full body head-to-toe portrait on genuine RGBA transparent background with no opaque haze, floor, shadow, checkerboard, text, watermark, scenery, objects in hands. Natural neutral friendly expression and natural stance, both hands correctly articulated, footwear complete, generous uniform clear transparent edge margin at least 2% of long side on all sides, do not crop head, hair, soles or sleeves. Not an illustration of a clothing design on a mannequin. One person only. Adult female pale silver-purple waist-length hair partly coiled at back, remaining tail falling down back, honey orange glazed hair clasp; outfit '穿一身別人的窗': independent same-theme craft traveler, high-collar tea-green sleeved blouse, vertical smoke-purple glossy window textile front; two unequal circle woven window patches stitched inside front chest with small square cloth inset windows at cuffs. At waist three separate offset satin panels cut and joined as culottes with two separate leg openings, irregular angular step at one shoulder. Smoke lavender, honey orange, silver grey, tea green. Flexible glazed textile shimmer and velvet edging, nothing hard suspended on body, no projection, no prop. Grey hose and smoke-purple round toe boots, tiny hexagonal window earrings. Natural graceful slight hip shift, one relaxed elbow tilted away from body. Avoid same clothing silhouette as dress/robe.

## 03｜進階造型

- 正式識別ID：`outfit-15-03`
- 正式名稱：每個人記得一塊藍
- 一般／進階定位：進階・六十窗留認提花衣
- 核心設計概念：六十個人記得的窗不一樣，便把不同的觸感留在同一匹珍貴布上：從霜白到釉藍，整衣六段不同織法自然相遇，最後一段保持未織紋的純色，但布本體完好。寬廣方肩方袖、厚闊長褲或及踝圓量長裙上像有逐漸磨亮的回憶，不外掛窗格、片殼或幾何框。
- 學院特色及世界觀關聯：一§六十窗塔與大集殼時代：真實塔架上各自不同的六十處窗形；缺口山鄉熟家店、漏角師保留缺口；識殼會真實磨耗但不使主人失憶。
- 文化、文明及時代方向：1930年代裝飾藝術的提花工藝結合現代寬袖、寬褲和方體剪裁；取織物語彙不是複刻歷史名稱。
- 整體服裝輪廓：上下完整的大方形寬袖短衣與巨大闊腿褲／寬鐘長裙，整面布從肩至鞋口主導。
- 主要配色：靛灰藍、霜白、淡紫灰、少量煙金。
- 材質及服裝結構：絲毛混紡提花、斜紋、珠母色經線、磨光棉緞、皮革。
- 男女共同辨識元素：六段織法連續出現在前胸、大袖、下身：珍珠斜紋、磨亮素緞、不規則短絨、淡灰密網、霜白浮線、最後一塊完整靛灰素布，接合縫低調，不畫六十窗框。
- 男性完整造型設計：M3暖銀灰中短髮微側梳，無帽；藍灰圓立領寬袖短罩衣，胸前霜白浮線從左至右變化，袖口至腕自然露雙手，淡灰錯層經線在高腰巨闊褲兩側連續出現，膝下留出一完整靛藍無紋面，白灰厚底方頭縫線皮鞋。
- 女性完整造型設計：F3淡銀紫長髮半束垂腰、霜白細布繩；藍灰寬方領七分袖短衣，六種織面從胸至袖相接，配高腰及踝的鐘形提花長裙，前面一側淡紫灰有珠母浮紋、另一留靛藍整個無紋色面；煙金與霜白色窄鞋面配包趾短靴。
- 髮型、頭飾、鞋靴及配件：只用素面袖扣、女髮繩、同織面鞋口，不掛記憶碎片、框或物件。
- 特殊奇幻元素：織紋彷彿各自磨亮的舊殼痕跡，不存取記憶、不讀心、更無物件投影。
- 母體辨識保護及生成注意事項：以M3/F3為唯一路徑保留原五官、骨相、灰藍瞳、銀灰與淡銀紫髮膚色和原比例；空手、髮維持女及腰長度、鞋底可見。
- 與同院及跨院造型的差異化要求：藍灰絲毛提花整幅六段織法、寬方短衣與巨闊褲／鐘長裙構成收藏；01舊棉麻缺角方袍及反面補布為生活手藝，02亮紋緞與釉膜多段不對稱錯窗幅為工藝旅裝。

- 本輪裁決及文字終驗：P4；來源 current；全校裁決：保留真正可見的衣體特色與收藏用途，不能只為比例更換。三組具體理由見下方，對應同院其餘重創方向形成差異；全校終驗 B：A A：方寬袖至巨闊褲／鐘長裙六種織面連續而不掛窗，保留高級工藝。差異欄引用舊賣冰短裝及青釉色塊日衣需修。；B B：六段不同織面及大型留白是優秀工藝，但真實1930寬衣為主、男女方上寬下同質；可留作工藝少數精品，差異欄01舊稿。；C A：方體寬袖、巨闊腿及鐘裙，六段織面連續且留白；差異欄仍寫賣冰短裝，需修。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第四批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-15-03-male-front](03/male-front.webp)|A/A|A/A|1024×1536|326,714|`a75862ce328233fec3722d474a661520d9c5ddb9afdde2fe1f5464b36b692a84`|
|女|[outfit-15-03-female-front](03/female-front.webp)|A/A|B/B|1024×1536|368,512|`39e0bb45df761861730ec6d89d61fe7a790abd1aaa9e80da1a58c07d1f25f08e`|

- Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側M3原臉髮色灰藍瞳與體態穩定，無帽方肩寬袖短衣及巨闊褲連續斜紋、霜白浮紋、素緞、紫絨與灰網織面、下段完整靛灰色面；方頭厚底鞋清楚，不掛框或記憶碎片。雙手足輪廓完整，與03女共工藝異剪裁。；獨審方肩大寬袖短衣與巨闊褲，亮緞、毛絨、斜紋、白浮線和純靛藍下段有實際不同質感連接；不依窗框或外掛物，M3身分明確，厚底鞋可見。；原PNG 2,191,460 bytes、SHA-256 `c75eb4f273ec0a6e7eec095a989e642683b67135de48a55e77f918dd601e6a3f`；alpha≥8邊距[190, 12, 206, 21]。住宅03,10,37（58%／50%／93%，可見高度727px、bounds=[475, 439, 779, 1166]、無越界）。
  - 實際生成提示詞：Use case: identity-preserve, character outfit art for a fantasy RPG. Reference image is the official sole player character, preserve exactly the same face identity, age 18-20, grey-blue eyes, skin tone, original proportions and refined painterly semi-realistic Japanese fantasy art style, same realistic fabric detailing and subtle warm-neutral light. Create an outfit replacement, not another person. Full body head-to-toe portrait on genuine RGBA transparent background with no opaque haze, floor, shadow, checkerboard, text, watermark, scenery, objects in hands. Natural neutral friendly expression and natural stance, both hands correctly articulated, footwear complete, generous uniform clear transparent edge margin at least 2% of long side on all sides, do not crop head, hair, soles or sleeves. Not an illustration of a clothing design on a mannequin. One person only. Adult male warm silver-grey slightly pink short hair swept sideways, NO hat. Outfit '每個人記得一塊藍': rare advanced woven cloth collectible, Art Deco 1930 textile craft meets fantastical giant tailored wide square sleeves on short top, high-waisted extremely wide trousers. Blue-grey round standing collar short square wide-sleeved pullover reaching hips; square shoulders. Large continuous textile zones from chest through wide wrists and massive trouser legs show six distinct weaving styles connected with subtle seams: pearly diagonal twill, polished plain satin, irregular short velvet, light grey closely woven mesh, frosty white raised yarn, a final LARGE intact solid undecorated indigo-grey zone from one knee downward. Cool indigo-grey, frost white, pale violet grey, only faint smoky gold. Show real weave textile contrast, not printed symbols, not windows, no rigid pieces, NO robe, absolutely no ornate decorative gold frames, no cape. White grey thick sole square toe stitched leather shoes. Calm undisguised face, graceful relaxed arms naturally extending slightly from square sleeves, open feet naturally placed.
- female：生成側淡銀紫半束長髮及原灰藍瞳臉輪廓一致，方領短衣、膨方袖與鐘裙、銀紫提花及整面靛灰素布具織藝差異；六種織法採相連實際織感而非刻意數格，鞋足手與原生透明輪廓完整。；獨審方領短衣／鐘形長裙、靛藍素面與霜白淡紫珠母提花對側，服料質感及身形良好；六段不同織法層次比男版少、整體較像傳統鐘形晚禮服，但核心衣面工藝與原稿結構仍成立。；原PNG 2,389,946 bytes、SHA-256 `0f55bd70aa84fe837823df76f6f4aff21895c47658bf1fbc17569d9213f17828`；alpha≥8邊距[118, 19, 138, 17]。住宅03,10,16,37（58%／50%／93%，可見高度727px、bounds=[441, 439, 813, 1166]、無越界）。
  - 實際生成提示詞：Use case: identity-preserve, character outfit art for a fantasy RPG. Reference image is the official sole player character, preserve exactly the same face identity, age 18-20, grey-blue eyes, skin tone, original proportions and refined painterly semi-realistic Japanese fantasy art style, same realistic fabric detailing and subtle warm-neutral light. Create an outfit replacement, not another person. Full body head-to-toe portrait on genuine RGBA transparent background with no opaque haze, floor, shadow, checkerboard, text, watermark, scenery, objects in hands. Natural neutral friendly expression and natural stance, both hands correctly articulated, footwear complete, generous uniform clear transparent edge margin at least 2% of long side on all sides, do not crop head, hair, soles or sleeves. Not an illustration of a clothing design on a mannequin. One person only. Adult female pale silver-purple waist-long hair half secured by small frost white cloth tie, remaining hair naturally hangs mostly behind. Outfit '每個人記得一塊藍': rare advanced woven textile collectible, Art Deco 1930 luxury jacquard meets modern tailoring. Blue-grey wide square-neck short top, voluminous square three-quarter sleeves, high waist very wide sculptural bell skirt descending to just above ankles; ACTUAL textile construction with six continuous contrasting woven surfaces across chest/sleeve/skirt including pearly diagonal twill, polished satin, irregular short velvet, light grey dense woven network, frosty white raised yarn, and one large intact plain solid indigo-grey area on one entire side of skirt contrasting the pale violet-grey pearl-raised woven other side. Real continuous textile zones not symbols, subtle seams, not geometric rigid frame or window, NO hanging memory pieces or objects, no light effects, no gold overload. Smoky gold and frost white slender-toed low ankle shoes, true complete feet visible. Elegant subtle weight shift and one forearm lightly angled, not touching dress aggressively.


## 生成者原始紀錄

# 15 記憶學院生成者紀錄
開始 2026-12-26T04:59:12.652Z；結束 2026-12-26T05:06:16.440936+00:00。6次初次獨立ImageGen請求直接參考正式M3/F3解碼PNG，最後393.54秒回傳。各圖原生1024×1536 RGBA；逐圖深淺底、臉手足細節與六圖並排實看。初自檢A5/B1，局修0、重製0、工具失敗0；最終A5/B1，待獨審。

## 01-male
A→A；89.92秒；M3原臉、灰藍眼、暖銀灰短髮清晰；缺角帽、矩形橙灰茶背帶袍前掏梯形缺角，靛藍裏布補足，貓鼻補片、陶貓扣、寬棕褲灰靴，米白立領。輕叉腰變化，雙手足完整，帽頂6px留白窄但輪廓未裁。

實際提示詞：
Use case: identity-preserve, character outfit art for a fantasy RPG. Reference image is the official sole player character, preserve exactly the same face identity, age 18-20, grey-blue eyes, skin tone, original proportions and refined painterly semi-realistic Japanese fantasy art style, same realistic fabric detailing and subtle warm-neutral light. Create an outfit replacement, not another person. Full body head-to-toe portrait on genuine RGBA transparent background with no opaque haze, floor, shadow, checkerboard, text, watermark, scenery, objects in hands. Natural neutral friendly expression and natural stance, both hands correctly articulated, footwear complete, generous uniform clear transparent edge margin at least 2% of long side on all sides, do not crop head, hair, soles or sleeves. Not an illustration of a clothing design on a mannequin. One person only. Adult male, warm silver-grey slightly pink short hair visible under circular grey-tea cap deliberately cut in two fabric corners with cloth lining behind. Outfit '少一角的貓': whimsical original memory craft workshop clothing. Warm brick-orange/tea-colored old cotton twill pinafore square rectangular wide shoulder straps over off-white narrow stand-collar shirt; large rectangular coat apron panel to knees with explicit trapezoidal corner missing at the wearer's right hem, BUT faded indigo underlayer bridges missing corner: intact complete clothing, not ripped. Crooked-cat-nose handstitched embroidery on imperfect one-corner-incomplete cloth patch, small ceramic crooked cat-outline clasp. Brown roomy ankle-length trousers, grey short boots. One forearm gently bent near hip, other relaxed, subtle naturally balanced stance. Do not add cat ears/tail. Main look distinct handcrafted asymmetrical geometric textile construction.

## 01-female
A→A；393.54秒；F3原臉瞳膚、淡銀紫長粗辮三陶珠及橙頭帶，左肩補片缺角露白內布、靛藍交領袍、缺角貓鼻貼及陶胸扣、裙褲一腿斜缺白裏襯、橙襪奶油織鞋。單掌伸出似手藝接待，手指腳鞋均完整，透明邊界無瑕疵。

實際提示詞：
Use case: identity-preserve, character outfit art for a fantasy RPG. Reference image is the official sole player character, preserve exactly the same face identity, age 18-20, grey-blue eyes, skin tone, original proportions and refined painterly semi-realistic Japanese fantasy art style, same realistic fabric detailing and subtle warm-neutral light. Create an outfit replacement, not another person. Full body head-to-toe portrait on genuine RGBA transparent background with no opaque haze, floor, shadow, checkerboard, text, watermark, scenery, objects in hands. Natural neutral friendly expression and natural stance, both hands correctly articulated, footwear complete, generous uniform clear transparent edge margin at least 2% of long side on all sides, do not crop head, hair, soles or sleeves. Not an illustration of a clothing design on a mannequin. One person only. Adult female, original pale silver lavender waist-length hair in a single substantial long braid with three uneven ceramic beads, broad brick-orange headband. Outfit '少一角的貓': whimsical original memory craft workshop clothing. Faded indigo crossed-collar wide long-sleeved old cotton ragged-cut apron robe, large visible shoulder patch on left shoulder with intentionally missing geometric corner and opaque white underlining; loose wide cloth culotte trousers, one leg hem intentionally cut back by half-corner diagonal and fully lined, visible orange socks cream woven shoes. Grey tea, brick orange, faded indigo and ivory. Crooked cat-outline ceramic chest clasp and notch earring, handstitched imperfect cat nose cloth patch with one corner missing. The missing corners are physically tailored fabric with underlayers, not missing limbs or torn fabric, never actual cat anatomy, no extraneous cat ears. Subtle knee shift, one hand softly extending outdoors, other at side.

## 02-male
B→B；182.58秒；原M3髮瞳臉與年齡一致，銀灰便帽、茶綠襯衣、右肩直角分階煙紫窗幅至膝與蜜橙緞襟、胸兩異大小圓窗、袖方窗及灰短褲茶綠軟靴均清楚。短襪不明顯且右肩三層較厚，仍屬布面裁片非硬窗框；B次要差異可採用。透明及完整手足輪廓通過。

實際提示詞：
Use case: identity-preserve, character outfit art for a fantasy RPG. Reference image is the official sole player character, preserve exactly the same face identity, age 18-20, grey-blue eyes, skin tone, original proportions and refined painterly semi-realistic Japanese fantasy art style, same realistic fabric detailing and subtle warm-neutral light. Create an outfit replacement, not another person. Full body head-to-toe portrait on genuine RGBA transparent background with no opaque haze, floor, shadow, checkerboard, text, watermark, scenery, objects in hands. Natural neutral friendly expression and natural stance, both hands correctly articulated, footwear complete, generous uniform clear transparent edge margin at least 2% of long side on all sides, do not crop head, hair, soles or sleeves. Not an illustration of a clothing design on a mannequin. One person only. Adult male: original warm silver-grey short hair showing under a side-worn brimless silver grey cap. Outfit '穿一身別人的窗': near-era town window craft traveler with irregular right shoulder step and multiple offset asymmetrical panels. Tea-green thick woven blouse, smoke-purple glossy cloth panel cover garment on right shoulder reaching knee and honey-orange turned satin lapel on opposite side. Two different sized circular fabric inset window-like patches on FRONT CHEST actually sewn into garment, small square inset cloth window patches on cuffs. Flexible glaze cloth and satin band seams reflective like memories of windows; no stiff hung frames or projections, not a wizard robe. Silver-grey short trouser-hose and tea-green soft boots, hexagonal tiny window earring. Natural lightly shifting shoulders and feet, both hands visible.

## 02-female
A→A；287.13秒；原F3眉眼、臉及淡銀紫腰長髮自然，蜜橙釉髮扣、淡茶綠高領與煙紫縱窗布胸前大小圓窗、袖口小方窗，肩階與腰三片錯長垂幅裙褲清楚，灰襪煙紫圓靴。柔亮紋緞窗格為織面無獨立硬框；全身手足及真透明輪廓完整。

實際提示詞：
Use case: identity-preserve, character outfit art for a fantasy RPG. Reference image is the official sole player character, preserve exactly the same face identity, age 18-20, grey-blue eyes, skin tone, original proportions and refined painterly semi-realistic Japanese fantasy art style, same realistic fabric detailing and subtle warm-neutral light. Create an outfit replacement, not another person. Full body head-to-toe portrait on genuine RGBA transparent background with no opaque haze, floor, shadow, checkerboard, text, watermark, scenery, objects in hands. Natural neutral friendly expression and natural stance, both hands correctly articulated, footwear complete, generous uniform clear transparent edge margin at least 2% of long side on all sides, do not crop head, hair, soles or sleeves. Not an illustration of a clothing design on a mannequin. One person only. Adult female pale silver-purple waist-length hair partly coiled at back, remaining tail falling down back, honey orange glazed hair clasp; outfit '穿一身別人的窗': independent same-theme craft traveler, high-collar tea-green sleeved blouse, vertical smoke-purple glossy window textile front; two unequal circle woven window patches stitched inside front chest with small square cloth inset windows at cuffs. At waist three separate offset satin panels cut and joined as culottes with two separate leg openings, irregular angular step at one shoulder. Smoke lavender, honey orange, silver grey, tea green. Flexible glazed textile shimmer and velvet edging, nothing hard suspended on body, no projection, no prop. Grey hose and smoke-purple round toe boots, tiny hexagonal window earrings. Natural graceful slight hip shift, one relaxed elbow tilted away from body. Avoid same clothing silhouette as dress/robe.

## 03-male
A→A；135.19秒；M3原臉髮色灰藍瞳與體態穩定，無帽方肩寬袖短衣及巨闊褲連續斜紋、霜白浮紋、素緞、紫絨與灰網織面、下段完整靛灰色面；方頭厚底鞋清楚，不掛框或記憶碎片。雙手足輪廓完整，與03女共工藝異剪裁。

實際提示詞：
Use case: identity-preserve, character outfit art for a fantasy RPG. Reference image is the official sole player character, preserve exactly the same face identity, age 18-20, grey-blue eyes, skin tone, original proportions and refined painterly semi-realistic Japanese fantasy art style, same realistic fabric detailing and subtle warm-neutral light. Create an outfit replacement, not another person. Full body head-to-toe portrait on genuine RGBA transparent background with no opaque haze, floor, shadow, checkerboard, text, watermark, scenery, objects in hands. Natural neutral friendly expression and natural stance, both hands correctly articulated, footwear complete, generous uniform clear transparent edge margin at least 2% of long side on all sides, do not crop head, hair, soles or sleeves. Not an illustration of a clothing design on a mannequin. One person only. Adult male warm silver-grey slightly pink short hair swept sideways, NO hat. Outfit '每個人記得一塊藍': rare advanced woven cloth collectible, Art Deco 1930 textile craft meets fantastical giant tailored wide square sleeves on short top, high-waisted extremely wide trousers. Blue-grey round standing collar short square wide-sleeved pullover reaching hips; square shoulders. Large continuous textile zones from chest through wide wrists and massive trouser legs show six distinct weaving styles connected with subtle seams: pearly diagonal twill, polished plain satin, irregular short velvet, light grey closely woven mesh, frosty white raised yarn, a final LARGE intact solid undecorated indigo-grey zone from one knee downward. Cool indigo-grey, frost white, pale violet grey, only faint smoky gold. Show real weave textile contrast, not printed symbols, not windows, no rigid pieces, NO robe, absolutely no ornate decorative gold frames, no cape. White grey thick sole square toe stitched leather shoes. Calm undisguised face, graceful relaxed arms naturally extending slightly from square sleeves, open feet naturally placed.

## 03-female
A→A；45.50秒；淡銀紫半束長髮及原灰藍瞳臉輪廓一致，方領短衣、膨方袖與鐘裙、銀紫提花及整面靛灰素布具織藝差異；六種織法採相連實際織感而非刻意數格，鞋足手與原生透明輪廓完整。

實際提示詞：
Use case: identity-preserve, character outfit art for a fantasy RPG. Reference image is the official sole player character, preserve exactly the same face identity, age 18-20, grey-blue eyes, skin tone, original proportions and refined painterly semi-realistic Japanese fantasy art style, same realistic fabric detailing and subtle warm-neutral light. Create an outfit replacement, not another person. Full body head-to-toe portrait on genuine RGBA transparent background with no opaque haze, floor, shadow, checkerboard, text, watermark, scenery, objects in hands. Natural neutral friendly expression and natural stance, both hands correctly articulated, footwear complete, generous uniform clear transparent edge margin at least 2% of long side on all sides, do not crop head, hair, soles or sleeves. Not an illustration of a clothing design on a mannequin. One person only. Adult female pale silver-purple waist-long hair half secured by small frost white cloth tie, remaining hair naturally hangs mostly behind. Outfit '每個人記得一塊藍': rare advanced woven textile collectible, Art Deco 1930 luxury jacquard meets modern tailoring. Blue-grey wide square-neck short top, voluminous square three-quarter sleeves, high waist very wide sculptural bell skirt descending to just above ankles; ACTUAL textile construction with six continuous contrasting woven surfaces across chest/sleeve/skirt including pearly diagonal twill, polished satin, irregular short velvet, light grey dense woven network, frosty white raised yarn, and one large intact plain solid indigo-grey area on one entire side of skirt contrasting the pale violet-grey pearl-raised woven other side. Real continuous textile zones not symbols, subtle seams, not geometric rigid frame or window, NO hanging memory pieces or objects, no light effects, no gold overload. Smoky gold and frost white slender-toed low ankle shoes, true complete feet visible. Elegant subtle weight shift and one forearm lightly angled, not touching dress aggressively.

## 六圖生成側比較
01漏角粗棉與不對稱補布、02窗釉緞工藝與分階垂幅、03大純色面及珍貴絲毛提花六織面；互異衣體剪裁及材質，不依賴共同長袍與硬框。01男叉腰、女一手微伸，02/03多直立，合情境。01女三陶珠側辮，02後整理長髮釉扣，03半束覆後，保持F3髮色長度。03女寬鐘裙需由技術驗收者加測代表住宅。

## 獨立美術審查紀錄

獨審者B實看M3/F3、NPC、封版設計/SOP、六張深淺底及15-03男女和02女細節、全院overview；01缺角粗布俏皮、02多窗釉布、03大幅織面有明顯收藏差異。01男女搭腰與掌勢變化，02、03髮姿較集中但仍自然，03男女母體與相同織物語言足夠。首終A5/B1。
- 01 male: A，缺角圓帽、磚橙背帶袍、方裾缺角與褪靛裡布補足清楚，貓鼻補片和一手搭腰自然；M3身分及手足完整。
- 01 female: A，橙頭帶、三陶珠長辮、藍交領衣左肩缺口露白裡，裙褲一腿缺角補布與貓鼻繡保有童年記憶趣味；F3與掌勢自然。
- 02 male: A，兩大小圓窗、腕窗及多段煙紫蜜橙釉片不對稱斜幅真實裁接，茶綠襯衣和短褲靴形成近世城鎮窗衣；M3清楚。
- 02 female: A，胸圓窗、縱窗、袖小方窗及腰間不同窗片接合成雙褲腿，亮緞釉光與男性共同但輪廓自成；F3髮臉手足俱完整。
- 03 male: A，方肩大寬袖短衣與巨闊褲，亮緞、毛絨、斜紋、白浮線和純靛藍下段有實際不同質感連接；不依窗框或外掛物，M3身分明確，厚底鞋可見。
- 03 female: B，方領短衣／鐘形長裙、靛藍素面與霜白淡紫珠母提花對側，服料質感及身形良好；六段不同織法層次比男版少、整體較像傳統鐘形晚禮服，但核心衣面工藝與原稿結構仍成立。
## 住宅合成與正式技術驗收

主協調者實看03/10十二圖、37追加02與03男女、16追加03女共五圖；多窗釉衣在海色底仍呈不同漸色，03女鐘裙及男闊褲比例與完整鞋底穩定，01缺角裡布非真破損、無背景殘留。實看六組原PNG/WebP深淺比較無新增可見瑕疵，Alpha逐像素等同。17最終合成通過，非實機。


## 院別統計

首生6、局修0、重製0、工具失敗0；初次自檢A5/B1/C0/D0、最終自檢A5/B1/C0/D0；獨立初審A5/B1/C0/D0、終審A5/B1/C0/D0。原PNG 12,058,915 bytes，WebP 1,754,132 bytes；12張基本住宅合成加5張追加，共17。生成單元實際起止2026-12-26T04:59:12.652Z～2026-12-26T05:06:16.440936+00:00，其餘時間見上述原始紀錄及整批統整。平行工作不加總為牆鐘。六張合格正式匯入；ChatGPT外部A、使用者2026-12-26 13:31:07正式接受、不補修。


### 方案B造型改善｜15-02-female

- 候選：OpenAI ImageGen，獨立於原圖及母體直接參考。
- 新舊獨立判斷：B，採用新圖。新圖後半束與長直背尾從衣後顯露，階梯肩線與窗型紋完整；正面半盤髮結較不顯眼但造型差異仍成立，臉部與衣服無實質退化。
- 生成紀錄：{"prompt": "Localized hair-only edit first image, approved original game sprite; second is F3 identity reference only. Keep original silver-lavender color, same face, grey-blue eyes, swept bangs and gold amber oval clip exactly in its original side position. Create a defined compact rear half-up twist: smooth the upper side hair toward back of head and gather into a flat visible oval knot at rear nape; remaining long waist-length hair hangs as a straight flowing tail behind shoulders, narrow hair silhouette and a thin visible long back tail. Distinct half-up styling, not ponytail, don't move hairclip, don't add jewelry or cover shoulders or face. Preserve absolutely all existing outfit: gold-framed twin circular chest windows and embroidery, window cuffs, sage green sleeve, violet step shoulder, layered window-pattern purple gold and silver skirt trousers, grey stockings and lace-up boots, exact same pose, proportions and figure. Same quality and native framing full body. True RGBA transparent empty background, no gradient, backdrop, ground, aura, shadow, checkerboard or text.", "start": "2026-12-26T10:41:30.853Z", "end": "2026-12-26T10:42:13.851Z", "calls": 1, "initial": 1, "local_repairs": 0, "regenerations": 0, "tool_failures": 0, "self_review": "實看：髮扣未移，兩肩露出完整窗衣，後髮狹直垂背，半收髮扁盤在後腦可見有限。衣服雙圓窗、階肩、異色裙褲與鞋保留完整，原五官、體態及手指正常。"}
- 正式技術：[1024, 1536]，245854 bytes，SHA256 f9a65d18da97f688d97ec605d7012e352ce16671e09abcd1328622bcde0fac73；Alpha逐像素一致，實看深淺底與住宅通過。
