# 18 神話學院｜三款造型美術規劃及生產紀錄

**第四批正式量產：18院三款6／6內部美術及技術驗收合格、正式匯入，ChatGPT外部A及使用者正式結案。** 封版名稱和核心設計不變。

來源：[唯一正式學院完整創作稿](../../../world/academies/18-神話學院/完整創作稿.md)；[造型共同規範](../README.md)、[配置索引](../outfit-index.json)、[玩家母體](../00/README.md)及[全校橫向研究](../../../research/art/全校120款造型橫向美術研究.md)。本文件管理本院三主題設計與生產，不重複共同規則或另建平行索引。預定圖不等於可用素材；正式可用資料以[素材主表](../../manifest.json)為準。

## 01｜一般造型

- 正式識別ID：`outfit-18-01`
- 正式名稱：第五杯
- 一般／進階定位：一般收藏
- 核心設計概念：把巨碗神話縮成粗陶杯及器身紋樣，像古代神話國家的普通茶客。
- 學院特色及世界觀關聯：神喝剩的那條街、第五人的水和最後一步茶岸。
- 文化、文明及時代方向：古代尼羅河風的日常亞麻衣，折褶、飾領與短裙裳，非宗教神職。
- 整體服裝輪廓：挺立寬領、水平裙裳與赤足感涼鞋
- 主要配色：白麻、靛青、孔雀綠、赭棕
- 材質及服裝結構：高支亞麻、彩陶珠、皮繩
- 男女共同辨識元素：寬半圓彩陶珠領和粗陶杯刻紋帶，直幅衣下裳細褶。
- 男性完整造型設計：銀短髮後梳，薄白麻頭箍，白無袖肩衣、藍綠寬珠領、赭棕腰布，白麻細褶裙裳及膝，下襬小陶珠，白纏襪與青織底鞋。
- 女性完整造型設計：銀紫長髮雙束垂背，綠陶短梳飾；白長幅披裳於胸口中央打結，藍綠陶珠領、淡赭窄布腰，至踝白麻直褶，下著青皮帶底鞋。
- 髮型、頭飾、鞋靴及配件：杯形陶小珠手鏈
- 特殊奇幻元素：陶珠圖案講第五杯故事，無祝福效果。
- 母體辨識保護及生成注意事項：M3暖銀灰微粉中短髮、F3淡銀紫及腰長髮整理；灰藍眼、原五官膚色比例及人類年齡不變，面部完整。
- 與同院及跨院造型的差異化要求：高支亞麻白褶裳及藍綠陶珠寬領、繫帶底鞋呈古代茶侍日常；02呢緞短裝以超大方袋演出，03錘銅胸甲長披為英雄典藏。

- 本輪裁決及文字終驗：P2；來源 new-A-18-01；第五杯以可見古典亞麻褶、彩陶寬珠領與腳繫底統一整體文化，男女同裙裳工藝不同長度，茶侍生活意象現在更鮮明；與02馬戲短衣不同；全校終驗 A：A A：尼羅河直麻褶裙裳、寬陶珠領及繫帶鞋男女成古典茶客，不只古文明名稱。；B A：古尼羅河式麻裳彩陶寬領，完整兩性且穿出神話普通居民。；C A：尼羅河真亞麻細褶裙裳男版與女長披幅，寬珠領而非短夾克。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第四批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-18-01-male-front](01/male-front.webp)|A/A|A/A|1024×1536|257,128|`90ee9b2fb6b82bcdc861dbedc0608232638b81c0310178520513fc8c92eb768e`|
|女|[outfit-18-01-female-front](01/female-front.webp)|A/A|A/A|1024×1536|280,212|`ead28849d474f2fdbd7442173e8ee890f9ed243df9a4e08ae0c464614ad65fb9`|

- Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側M3灰銀短髮薄白頭箍、白無袖肩衣、藍綠陶珠寬領、赭棕腰布杯紋、膝長白細褶裳細珠襬、白纏襪及青織鞋皆具體可讀。自然一手微靠腰，另一手放鬆，臉手足完整，深淺底清楚。；獨審尼羅河式白無袖亞麻及膝細摺裙、藍綠寬陶珠領、赭色杯紋腰布及青鞋完整；M3暖銀髮與手足正常，搭腰布自然。；原PNG 1,793,452 bytes、SHA-256 `e4562a1a18fc7641e80e7016745258c8eb5b3f3b78f1e56fd9bbf1c36733f4b9`；alpha≥8邊距[275, 11, 287, 21]。住宅03,10（58%／50%／93%，可見高度727px、bounds=[515, 439, 738, 1166]、無越界）。
  - 實際生成提示詞：Create one refined semi-realistic Japanese fantasy full-body game character sprite, transparent background. Directly use attached official M3/F3 player base: identity lock exact same face, gray-blue eyes, skin tone, young adult 18-20, same anatomy, natural body height and ratios. Preserve natural painterly shading and rich textile detailing. Only change clothes, hair arrangement and natural pose as specified. Strictly one human actor front facing with visible face, complete naturally posed anatomically correct arms and hands, whole feet, full hair/hat and garment silhouette, leave genuine transparent margin ~2% all boundaries. Native portrait canvas, true RGBA alpha background, no halo, ground, floor, scene, shadow, lettering, extra objects, weapon, staff or character. No fancy magical effects. Make clothing genuinely different and beautiful from original outfit. Retain sleeve lengths, garment cut, textile material, palette as specified.
Myth academy 'Fifth Cup', standard collector outfit: ordinary ancient Nile-inspired tea guest, no god, priest, pharaoh or ceremonial king. M3 warm silver-gray short layered hair gently swept back under thin white linen headband. White sleeveless linen shoulder garment, a broad semicircular collar of fine cobalt indigo and peacock-green glazed pottery beads arranged in believable rows, reddish ochre brown linen waist wrap with small incised cup motif belt. White high-threadcount linen fine straight pleated knee-length traditional skirt-kilt, at hem tiny pottery beads. White wrapped cloth ankle socks and simple teal woven-soled shoes, one tiny cup ceramic bead bracelet. Show crisp historical linen pleats and vibrant pottery collar without golden ornaments. One relaxed arm bent slightly and other down, natural front facing, both legs and feet clear. Everyday elegant ancient tea guest.
- female：生成側F3冷銀紫雙束髮、綠陶梳、白麻胸結長幅及直褶踝裙、青靛寬陶珠領、赭布腰杯紋、青皮繫底鞋與手鏈皆清楚，古典尼羅茶客非宗教神職；深淺底及手足完整。；獨審白麻胸結長柱褶裳及藍綠彩珠領、赭色杯紋腰繫、青鞋，雙束長髮和陶短梳；F3可辨，與男同文化而長裳不同。；原PNG 1,893,128 bytes、SHA-256 `ca1df591ae1004fca442291c8f470b09f8a310e348d94c929c6b9a2e41483476`；alpha≥8邊距[251, 16, 281, 15]。住宅03,10（58%／50%／93%，可見高度727px、bounds=[508, 439, 746, 1166]、無越界）。
  - 實際生成提示詞：Create one refined semi-realistic Japanese fantasy full-body game character sprite, transparent background. Directly use attached official M3/F3 player base: identity lock exact same face, gray-blue eyes, skin tone, young adult 18-20, same anatomy, natural body height and ratios. Preserve natural painterly shading and rich textile detailing. Only change clothes, hair arrangement and natural pose as specified. Strictly one human actor front facing with visible face, complete naturally posed anatomically correct arms and hands, whole feet, full hair/hat and garment silhouette, leave genuine transparent margin ~2% all boundaries. Native portrait canvas, true RGBA alpha background, no halo, ground, floor, scene, shadow, lettering, extra objects, weapon, staff or character. No fancy magical effects. Make clothing genuinely different and beautiful from original outfit. Retain sleeve lengths, garment cut, textile material, palette as specified.
Myth academy 'Fifth Cup', standard collector outfit: ordinary ancient Nile-inspired tea guest, no priestess or goddess, modest and comfortable. F3 pale silver-lilac waist-long hair arranged into two tied sections flowing back over shoulder blades, tiny green pottery comb ornament. Refined opaque white long-width linen draped shoulder dress tied visibly at chest in a modest opaque linen knot, broad semicircular cobalt-indigo and peacock-green pottery bead collar, narrow soft pale ochre-brown fabric waist wrap with small incised cup motif. Straight fine white linen pleats down to ankles, simple teal leather strapped flat-soled shoes visibly covering sole, small cup ceramic bead bracelet. Fine vertical translucent appearance of linen fibers, actual dress remains fully opaque. Elegant ancient everyday clothing, not ceremonial gold gown. Natural slight weight shift, arms softly relaxed apart, clear face and full garment silhouette.

## 02｜一般造型

- 正式識別ID：`outfit-18-02`
- 正式名稱：小事變天大
- 一般／進階定位：一般・輕鬆誇張演出裝
- 核心設計概念：巨碗坡斷匙、居民把小事說成天大、扣扣多樣表演，做成誇言劇短衣
- 學院特色及世界觀關聯：一§巨碗斷匙、把小事講成天大的娛樂；二§神喝剩的那條街
- 文化、文明及時代方向：1910年代法國街頭馬戲與都市短衣
- 整體服裝輪廓：短上身袖口誇寬、下身單純窄長
- 主要配色：靛藍、青金、番茄紅、奶白
- 材質及服裝結構：細呢、織錦及厚緞
- 男女共同辨識元素：一個不對稱巨口袋與普通小扣形成誇張尺度反差
- 男性完整造型設計：M3短髮順梳、奶白窄帽後置，靛藍襯衣、番茄紅短背心單側超大青金方袋、奶白直褲與紅黑舞鞋
- 女性完整造型設計：F3長髮後束半馬尾、青金小髮環，奶白泡袖上衣、靛藍斜襟短背心及番茄紅不對稱過膝裙，青金襪與黑紅繫帶鞋；在女版正面腰襬保一塊特大的青金軟布方袋，與男的大袋同量感；縫於衣面且不遮手。
- 髮型、頭飾、鞋靴及配件：特大方袋但扁平、單枚小黃扣
- 特殊奇幻元素：衣幅誇張不創古形、無神話效果
- 母體辨識保護及生成注意事項：原五官髮眼完整，身體不放大
- 與同院及跨院造型的差異化要求：厚緞細呢短上衣／裙褲上的青金超大方袋與窄直下身形成演出比例反差；01白麻褶裳陶珠偏茶侍，03錘銅皮甲與長披風屬英雄典藏。

- 本輪裁決及文字終驗：P3；來源 current；將神話的史詩/古典價值改由另兩款新競案承擔，保留不同玩家趣味的巨袋馬戲；全校終驗 B：A B：雙版誇口袋補足共享量感，短背心／長褲或不對稱裙仍近馬戲街裝，非三皆稀有；03差異引用舊石刻長直。；B B：巨袋確具笑點且雙版同等，但短馬戲衣主骨架保守；03差異欄舊石刻典藏須改。；C B：大方袋確實雙性共享，但1910短背心男直褲女裙常見、僅單袋放大，舊03石刻長直稱謂需修。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第四批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-18-02-male-front](02/male-front.webp)|B/B|A/A|1024×1536|256,264|`9e0065ca1bc166c98a83ed72814622b755deabd8afff0f7192d0542d7261b724`|
|女|[outfit-18-02-female-front](02/female-front.webp)|B/B|A/A|1024×1536|297,030|`dece820e2f5b501b0b2a1d1a4b5e0a0e9bb56b33375730a2fe08021911b113c4`|

- Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側重置後僅補缺圖，M3五官暖銀髮、奶白窄帽、靛藍衣番茄紅短背心、巨大青金單側方袋、奶白直褲黑紅舞鞋及單小黃扣皆可讀；單手自然指袋、另一手放鬆，指手完整、深淺底乾淨。帽頂α≥8距3px、未實質裁切，B可採。；獨審巨大青金方袋確實縫於番茄紅短背心、黃小扣形成誇張對比，靛藍寬袖、奶白直褲及紅黑舞鞋符合1910街戲，手指袋姿態自然且M3骨相、全身輪廓完整。；原PNG 1,798,327 bytes、SHA-256 `939bba81a65cbc2f303dc03e7b634e8a121b5da415eb9f38f26d8f1c9eefddf2`；alpha≥8邊距[195, 3, 218, 21]。住宅03,10（58%／50%／93%，可見高度727px、bounds=[479, 439, 774, 1166]、無越界）。
  - 實際生成提示詞：Create one refined semi-realistic Japanese fantasy full-body game character sprite, transparent background. Directly use attached official M3/F3 player base: identity lock exact same face, gray-blue eyes, skin tone, young adult 18-20, same anatomy, natural body height and ratios. Preserve natural painterly shading and rich textile detailing. Only change clothes, hair arrangement and natural pose as specified. Strictly one human actor front facing with visible face, complete naturally posed anatomically correct arms and hands, whole feet, full hair/hat and garment silhouette, leave genuine transparent margin ~2% all boundaries. Native portrait canvas, true RGBA alpha background, no halo, ground, floor, scene, shadow, lettering, extra objects, weapon, staff or character. No fancy magical effects. Make clothing genuinely different and beautiful from original outfit. Retain sleeve lengths, garment cut, textile material, palette as specified.
Myth academy 'A Tiny Thing Becomes Huge', standard collector playful exaggerated performance outfit inspired by 1910s French street circus and urban short clothing. M3 short warm silver-gray hair neatly swept, tiny cream narrow low brim hat set back, face clear. Indigo-blue shirt with slightly exaggerated wide cuffs under scarlet tomato-red short-cut wool and thick satin brocade vest, one unmistakably oversized flat asymmetrical square teal-gold cloth patch pocket at one side of torso, extending from waist across most of one side (not tiny pockets, not a bag, not handheld; sewn into front on one side), juxtaposed with one tiny yellow button. Cream straight narrow long trousers, red-black lace dance shoes. Refined fabric and light humorous visual disproportion between one disproportionately huge square pocket and normal human body. Natural playful standing pose with one hand out of pocket pointing gently toward it or relaxed away, other empty and naturally down; no clown makeup, no additional props.
- female：生成側F3冷銀紫高半馬尾、奶白泡袖、靛藍斜襟短背心、紅不對稱過膝裙、巨大青金平面方袋、青襪黑紅鞋清楚，左臂自然伸開不遮衣。帽髮上緣α≥8僅7px，完整未裁；深淺底正常，屬可採B。；獨審奶白泡袖、靛斜背心、番茄紅不對稱裙與同量感巨大青金方袋縫在衣上、不遮手，具誇言劇馬戲生活趣味；高半馬尾和手部姿態自然。；原PNG 1,959,159 bytes、SHA-256 `b9fe348339117eea71299ac8d6cb548eb1d97debf553f4ea37985b2dee2d5077`；alpha≥8邊距[154, 7, 260, 10]。住宅03,10（58%／50%／93%，可見高度727px、bounds=[481, 439, 773, 1166]、無越界）。
  - 實際生成提示詞：Create one refined semi-realistic Japanese fantasy full-body game character sprite, transparent background. Directly use attached official M3/F3 player base: identity lock exact same face, gray-blue eyes, skin tone, young adult 18-20, same anatomy, natural body height and ratios. Preserve natural painterly shading and rich textile detailing. Only change clothes, hair arrangement and natural pose as specified. Strictly one human actor front facing with visible face, complete naturally posed anatomically correct arms and hands, whole feet, full hair/hat and garment silhouette, leave genuine transparent margin ~2% all boundaries. Native portrait canvas, true RGBA alpha background, no halo, ground, floor, scene, shadow, lettering, extra objects, weapon, staff or character. No fancy magical effects. Make clothing genuinely different and beautiful from original outfit. Retain sleeve lengths, garment cut, textile material, palette as specified.
Myth academy 'A Tiny Thing Becomes Huge', standard collector playful exaggerated performance outfit inspired by 1910s French street circus urban short clothing. F3 pale silver-lilac waist-long hair half ponytail tied back with small teal-gold hair ring. Cream puff sleeve blouse, short indigo diagonal closure fine wool vest, tomato-red asymmetrical below-knee skirt, visually dominant single giant flat teal-gold square cloth patch pocket sewn onto skirt's front at waist and hem, intentionally oversized, comparable visual size to male giant patch pocket, fully visible and not covering hands. Only one small yellow button on clothes accent. Teal-gold stockings and black-red laced dance shoes. Thick satin/brocade & fine wool. No circus props, no makeup. Fun expressive yet delicate clothing; naturally relaxed front stance with slight playful shoulder turn, one arm naturally bent away, not hiding pocket, other loose at side.

## 03｜進階造型

- 正式識別ID：`outfit-18-03`
- 正式名稱：無名者的冠衣
- 一般／進階定位：進階・古形傳奇
- 核心設計概念：取石壁無名金線英雄而不是現任王，給玩家一套值得扮演的神話古英雄完整冠甲
- 學院特色及世界觀關聯：石壁金線人形、無王冠禮、神勢只是古形短暫動作
- 文化、文明及時代方向：古代史詩：皮革底襯、錘銅胸甲、布甲垂帶、開面冠盔與古典繫帶護脛
- 整體服裝輪廓：胸闊腿短甲片、背垂長披
- 主要配色：暖青石、古銅金、絳紫
- 材質及服裝結構：錘銅、軟革、紫羊呢
- 男女共同辨識元素：完整鑄甲曲線金線人物的手勢弧刻，無幅外骨
- 男性完整造型設計：男短髮配缺角開面冠，青石肋甲線錘銅胸盤、高肩皮甲、紫羊呢後披與膝前八條垂甲，銅護脛配深皮帶靴
- 女性完整造型設計：女長髮後束長辮，缺角銅額冠，紫內衣配雙肩金青石胸甲、手臂護甲全覆，細重疊皮片束腰以下過膝兩道甲幅，銅護脛青靴
- 髮型、頭飾、鞋靴及配件：銅圓耳飾、腰扣刻末步古形
- 特殊奇幻元素：反光金弧刻似英雄，不召喚不發招
- 母體辨識保護及生成注意事項：母體臉目髮與自然骨相
- 與同院及跨院造型的差異化要求：錘銅胸甲、皮甲垂片及紫羊呢長披構成古形英雄鎧；01亞麻白褶衣為茶侍生活，02呢緞短衣超大軟布方袋為誇張演出。

- 本輪裁決及文字終驗：P2；來源 new-C-18-03；無名者的冠衣將無名金色英雄留為可穿的史詩幻想，兩人同用曲形錘銅與開面缺角冠，膝甲各自構造、青石紫披有比傳統銅綠陶紅更奇幻的調性；相對16-03左右分途甲，本案為完整對稱銅胸盤、古典披風和垂甲，與18-01白麻居民衣及02巨口袋短戲衣有明顯階位差；全校終驗 A：A A：錘銅胸盤、垂甲帶、開面冠和綁護脛構成地中海式英雄甲，與07白陶中世及16札甲分明。；B A：無名金光史詩英雄的肋甲雙肩冠靴，兩性有可辨真正扮演幻想。；C A：錘銅肋胸甲與膝前垂甲、披肩和護脛完整，古形史詩非片裙。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第四批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-18-03-male-front](03/male-front.webp)|B/B|A/A|1024×1536|334,080|`f0ea65db9b7a982919d9bc4414c09c6bea7f120532a5d712cc6f47c8bcc3b17e`|
|女|[outfit-18-03-female-front](03/female-front.webp)|A/A|A/A|1024×1536|272,188|`d3aaafff4fefb69842c05f0ac7e5434f1a55a55be9b9ea425d0ac25eba3d583c`|

- Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側M3原五官、開面缺角冠及銅耳飾，古銅青石錘胸盤金刻弧、高肩皮甲、絳紫羊呢後披及膝前垂甲、綁銅護脛靴具史詩英雄構造。冠尖觸畫布，原像素頂行α≥128僅2點，裁切線無平段且尖形收束可辨，邊距風險需獨審確認；深淺底無背景殘留。；獨審缺角開面銅冠、錘銅胸甲弧形英雄刻紋、層肩、紫後披與垂甲、護脛皮靴完整，稀有英雄冠甲與M3身份相容。；原PNG 2,161,311 bytes、SHA-256 `4139b0639afee49fecedee904b417a49e15124f097e2fe7dda7c363a63e02090`；alpha≥8邊距[164, 0, 183, 19]。住宅03,10,16,37（58%／50%／93%，可見高度727px、bounds=[465, 439, 789, 1166]、無越界）。
  - 實際生成提示詞：Create one refined semi-realistic Japanese fantasy full-body game character sprite, transparent background. Directly use attached official M3/F3 player base: identity lock exact same face, gray-blue eyes, skin tone, young adult 18-20, same anatomy, natural body height and ratios. Preserve natural painterly shading and rich textile detailing. Only change clothes, hair arrangement and natural pose as specified. Strictly one human actor front facing with visible face, complete naturally posed anatomically correct arms and hands, whole feet, full hair/hat and garment silhouette, leave genuine transparent margin ~2% all boundaries. Native portrait canvas, true RGBA alpha background, no halo, ground, floor, scene, shadow, lettering, extra objects, weapon, staff or character. No fancy magical effects. Make clothing genuinely different and beautiful from original outfit. Retain sleeve lengths, garment cut, textile material, palette as specified.
Myth academy 'Crown-Clothes of the Nameless One', advanced collector ancient epic hero armor, not a king or god. M3 short warm silver gray hair under an ancient open-face crown helmet with one intentionally notched/broken tip, face fully visible, bronze round earrings. True complete symmetrical rounded hammered bronze cuirass breastplate with warm blue-green stone-toned ribs and carved elegant old-gold arcs suggesting the gestures of a nameless wall figure, fine relief not modern futuristic. High leather shoulder armor, rich crimson-purple wool long cloak hanging behind, eight separately visible hanging leather/bronze pteruges strips at front ending just above knees, deep belt-shod boots with bronze strapped classical greaves. Ancient Mediterranean epic armor; blue-green weathered stone / warm bronze gold / deep purple palette. Credible actual hard protective breastplate, not textile robe, no sword or other weapons, not giant exoskeleton, no glow. Natural strong front display, slight stance offset, hands empty, armor fully readable and noble human face.
- female：生成側F3冷銀紫長辮、銅開面缺角額冠，紫內衣和錘銅青石完整胸盤肩甲、長袖全覆手臂護甲、雙道過膝甲幅與銅脛青靴俱全，具有實體英雄構造而非大袍；深淺底輪廓與自然雙手、臉足無裁。；獨審青石錘銅冠甲、雙肩臂甲、絳紫底衣與腰下兩幅過膝甲片及護脛青靴完整，F3長辮臉眼不漂移，與男版共同英雄甲材質且獨立剪裁；雙底無瑕。；原PNG 1,837,563 bytes、SHA-256 `df7aab9c149157677d94cecb15f9bf58c330756170cc49c40e91988c30987cc3`；alpha≥8邊距[264, 11, 288, 16]。住宅03,10,37（58%／50%／93%，可見高度728px、bounds=[513, 438, 741, 1166]、無越界）。
  - 實際生成提示詞：Create one refined semi-realistic Japanese fantasy full-body game character sprite, transparent background. Directly use attached official M3/F3 player base: identity lock exact same face, gray-blue eyes, skin tone, young adult 18-20, same anatomy, natural body height and ratios. Preserve natural painterly shading and rich textile detailing. Only change clothes, hair arrangement and natural pose as specified. Strictly one human actor front facing with visible face, complete naturally posed anatomically correct arms and hands, whole feet, full hair/hat and garment silhouette, leave genuine transparent margin ~2% all boundaries. Native portrait canvas, true RGBA alpha background, no halo, ground, floor, scene, shadow, lettering, extra objects, weapon, staff or character. No fancy magical effects. Make clothing genuinely different and beautiful from original outfit. Retain sleeve lengths, garment cut, textile material, palette as specified.
Myth academy 'Crown-Clothes of the Nameless One', advanced collector ancient epic hero armor, not queen or deity. F3 long pale silver-lilac hair secured in waist-long braided hair flowing behind, face fully visible under ancient bronze forehead open crown with one deliberately notched/broken tip, bronze circular earrings. Opaque deep crimson-purple undergarment, full hammered bronze/blue-green stone curving fitted torso breastplate extending over both shoulders and fully arm-covering segmented ancient leather/bronze arm armor. Waist shaped by layered narrow overlapping leather plates into two overlapping knee-past armor panels; fitted clothing complete underneath, ancient bronze strapped greaves with teal boots. Ancient sculptural rounded breastplate decorated subtly in golden incised gesture arcs not magical glow; no long robe or fantasy princess dress; credible layered protective armor, blue-green weathered stone, warm bronze-gold and crimson purple undercloth. No weapon or huge additional cloak, no exposed midriff or impractical armor. Hands empty, natural front stance with slight weight shift, leg anatomy unaltered, arm armor and whole boots clear.


## 生成者原始紀錄

# 18 神話學院生成自檢：已完成續作

六個獨立ImageGen請求一次提交，開始 2026-12-26T05:05:05.100Z，原中斷 2026-12-26T05:10:11.736930+00:00；02男首次429限額。使用者重置後只補缺02男，續作 2026-12-26T05:12:08.174Z 至 2026-12-26T05:13:04.146543+00:00。成功首生6、工具失敗1，0局修、0重製；A3/B3。六圖1024×1536透明PNG，原5合格圖未重生。正式M3/F3直接無損參考。

## 01 male

狀態 self-pass；A/A：M3灰銀短髮薄白頭箍、白無袖肩衣、藍綠陶珠寬領、赭棕腰布杯紋、膝長白細褶裳細珠襬、白纏襪及青織鞋皆具體可讀。自然一手微靠腰，另一手放鬆，臉手足完整，深淺底清楚。

實際提示詞：Create one refined semi-realistic Japanese fantasy full-body game character sprite, transparent background. Directly use attached official M3/F3 player base: identity lock exact same face, gray-blue eyes, skin tone, young adult 18-20, same anatomy, natural body height and ratios. Preserve natural painterly shading and rich textile detailing. Only change clothes, hair arrangement and natural pose as specified. Strictly one human actor front facing with visible face, complete naturally posed anatomically correct arms and hands, whole feet, full hair/hat and garment silhouette, leave genuine transparent margin ~2% all boundaries. Native portrait canvas, true RGBA alpha background, no halo, ground, floor, scene, shadow, lettering, extra objects, weapon, staff or character. No fancy magical effects. Make clothing genuinely different and beautiful from original outfit. Retain sleeve lengths, garment cut, textile material, palette as specified.
Myth academy 'Fifth Cup', standard collector outfit: ordinary ancient Nile-inspired tea guest, no god, priest, pharaoh or ceremonial king. M3 warm silver-gray short layered hair gently swept back under thin white linen headband. White sleeveless linen shoulder garment, a broad semicircular collar of fine cobalt indigo and peacock-green glazed pottery beads arranged in believable rows, reddish ochre brown linen waist wrap with small incised cup motif belt. White high-threadcount linen fine straight pleated knee-length traditional skirt-kilt, at hem tiny pottery beads. White wrapped cloth ankle socks and simple teal woven-soled shoes, one tiny cup ceramic bead bracelet. Show crisp historical linen pleats and vibrant pottery collar without golden ornaments. One relaxed arm bent slightly and other down, natural front facing, both legs and feet clear. Everyday elegant ancient tea guest.



## 01 female

狀態 self-pass；A/A：F3冷銀紫雙束髮、綠陶梳、白麻胸結長幅及直褶踝裙、青靛寬陶珠領、赭布腰杯紋、青皮繫底鞋與手鏈皆清楚，古典尼羅茶客非宗教神職；深淺底及手足完整。

實際提示詞：Create one refined semi-realistic Japanese fantasy full-body game character sprite, transparent background. Directly use attached official M3/F3 player base: identity lock exact same face, gray-blue eyes, skin tone, young adult 18-20, same anatomy, natural body height and ratios. Preserve natural painterly shading and rich textile detailing. Only change clothes, hair arrangement and natural pose as specified. Strictly one human actor front facing with visible face, complete naturally posed anatomically correct arms and hands, whole feet, full hair/hat and garment silhouette, leave genuine transparent margin ~2% all boundaries. Native portrait canvas, true RGBA alpha background, no halo, ground, floor, scene, shadow, lettering, extra objects, weapon, staff or character. No fancy magical effects. Make clothing genuinely different and beautiful from original outfit. Retain sleeve lengths, garment cut, textile material, palette as specified.
Myth academy 'Fifth Cup', standard collector outfit: ordinary ancient Nile-inspired tea guest, no priestess or goddess, modest and comfortable. F3 pale silver-lilac waist-long hair arranged into two tied sections flowing back over shoulder blades, tiny green pottery comb ornament. Refined opaque white long-width linen draped shoulder dress tied visibly at chest in a modest opaque linen knot, broad semicircular cobalt-indigo and peacock-green pottery bead collar, narrow soft pale ochre-brown fabric waist wrap with small incised cup motif. Straight fine white linen pleats down to ankles, simple teal leather strapped flat-soled shoes visibly covering sole, small cup ceramic bead bracelet. Fine vertical translucent appearance of linen fibers, actual dress remains fully opaque. Elegant ancient everyday clothing, not ceremonial gold gown. Natural slight weight shift, arms softly relaxed apart, clear face and full garment silhouette.



## 02 male

狀態 self-pass；B/B：重置後僅補缺圖，M3五官暖銀髮、奶白窄帽、靛藍衣番茄紅短背心、巨大青金單側方袋、奶白直褲黑紅舞鞋及單小黃扣皆可讀；單手自然指袋、另一手放鬆，指手完整、深淺底乾淨。帽頂α≥8距3px、未實質裁切，B可採。

實際提示詞：Create one refined semi-realistic Japanese fantasy full-body game character sprite, transparent background. Directly use attached official M3/F3 player base: identity lock exact same face, gray-blue eyes, skin tone, young adult 18-20, same anatomy, natural body height and ratios. Preserve natural painterly shading and rich textile detailing. Only change clothes, hair arrangement and natural pose as specified. Strictly one human actor front facing with visible face, complete naturally posed anatomically correct arms and hands, whole feet, full hair/hat and garment silhouette, leave genuine transparent margin ~2% all boundaries. Native portrait canvas, true RGBA alpha background, no halo, ground, floor, scene, shadow, lettering, extra objects, weapon, staff or character. No fancy magical effects. Make clothing genuinely different and beautiful from original outfit. Retain sleeve lengths, garment cut, textile material, palette as specified.
Myth academy 'A Tiny Thing Becomes Huge', standard collector playful exaggerated performance outfit inspired by 1910s French street circus and urban short clothing. M3 short warm silver-gray hair neatly swept, tiny cream narrow low brim hat set back, face clear. Indigo-blue shirt with slightly exaggerated wide cuffs under scarlet tomato-red short-cut wool and thick satin brocade vest, one unmistakably oversized flat asymmetrical square teal-gold cloth patch pocket at one side of torso, extending from waist across most of one side (not tiny pockets, not a bag, not handheld; sewn into front on one side), juxtaposed with one tiny yellow button. Cream straight narrow long trousers, red-black lace dance shoes. Refined fabric and light humorous visual disproportion between one disproportionately huge square pocket and normal human body. Natural playful standing pose with one hand out of pocket pointing gently toward it or relaxed away, other empty and naturally down; no clown makeup, no additional props.



## 02 female

狀態 self-pass；B/B：F3冷銀紫高半馬尾、奶白泡袖、靛藍斜襟短背心、紅不對稱過膝裙、巨大青金平面方袋、青襪黑紅鞋清楚，左臂自然伸開不遮衣。帽髮上緣α≥8僅7px，完整未裁；深淺底正常，屬可採B。

實際提示詞：Create one refined semi-realistic Japanese fantasy full-body game character sprite, transparent background. Directly use attached official M3/F3 player base: identity lock exact same face, gray-blue eyes, skin tone, young adult 18-20, same anatomy, natural body height and ratios. Preserve natural painterly shading and rich textile detailing. Only change clothes, hair arrangement and natural pose as specified. Strictly one human actor front facing with visible face, complete naturally posed anatomically correct arms and hands, whole feet, full hair/hat and garment silhouette, leave genuine transparent margin ~2% all boundaries. Native portrait canvas, true RGBA alpha background, no halo, ground, floor, scene, shadow, lettering, extra objects, weapon, staff or character. No fancy magical effects. Make clothing genuinely different and beautiful from original outfit. Retain sleeve lengths, garment cut, textile material, palette as specified.
Myth academy 'A Tiny Thing Becomes Huge', standard collector playful exaggerated performance outfit inspired by 1910s French street circus urban short clothing. F3 pale silver-lilac waist-long hair half ponytail tied back with small teal-gold hair ring. Cream puff sleeve blouse, short indigo diagonal closure fine wool vest, tomato-red asymmetrical below-knee skirt, visually dominant single giant flat teal-gold square cloth patch pocket sewn onto skirt's front at waist and hem, intentionally oversized, comparable visual size to male giant patch pocket, fully visible and not covering hands. Only one small yellow button on clothes accent. Teal-gold stockings and black-red laced dance shoes. Thick satin/brocade & fine wool. No circus props, no makeup. Fun expressive yet delicate clothing; naturally relaxed front stance with slight playful shoulder turn, one arm naturally bent away, not hiding pocket, other loose at side.



## 03 male

狀態 self-pass；B/B：M3原五官、開面缺角冠及銅耳飾，古銅青石錘胸盤金刻弧、高肩皮甲、絳紫羊呢後披及膝前垂甲、綁銅護脛靴具史詩英雄構造。冠尖觸畫布，原像素頂行α≥128僅2點，裁切線無平段且尖形收束可辨，邊距風險需獨審確認；深淺底無背景殘留。

實際提示詞：Create one refined semi-realistic Japanese fantasy full-body game character sprite, transparent background. Directly use attached official M3/F3 player base: identity lock exact same face, gray-blue eyes, skin tone, young adult 18-20, same anatomy, natural body height and ratios. Preserve natural painterly shading and rich textile detailing. Only change clothes, hair arrangement and natural pose as specified. Strictly one human actor front facing with visible face, complete naturally posed anatomically correct arms and hands, whole feet, full hair/hat and garment silhouette, leave genuine transparent margin ~2% all boundaries. Native portrait canvas, true RGBA alpha background, no halo, ground, floor, scene, shadow, lettering, extra objects, weapon, staff or character. No fancy magical effects. Make clothing genuinely different and beautiful from original outfit. Retain sleeve lengths, garment cut, textile material, palette as specified.
Myth academy 'Crown-Clothes of the Nameless One', advanced collector ancient epic hero armor, not a king or god. M3 short warm silver gray hair under an ancient open-face crown helmet with one intentionally notched/broken tip, face fully visible, bronze round earrings. True complete symmetrical rounded hammered bronze cuirass breastplate with warm blue-green stone-toned ribs and carved elegant old-gold arcs suggesting the gestures of a nameless wall figure, fine relief not modern futuristic. High leather shoulder armor, rich crimson-purple wool long cloak hanging behind, eight separately visible hanging leather/bronze pteruges strips at front ending just above knees, deep belt-shod boots with bronze strapped classical greaves. Ancient Mediterranean epic armor; blue-green weathered stone / warm bronze gold / deep purple palette. Credible actual hard protective breastplate, not textile robe, no sword or other weapons, not giant exoskeleton, no glow. Natural strong front display, slight stance offset, hands empty, armor fully readable and noble human face.



## 03 female

狀態 self-pass；A/A：F3冷銀紫長辮、銅開面缺角額冠，紫內衣和錘銅青石完整胸盤肩甲、長袖全覆手臂護甲、雙道過膝甲幅與銅脛青靴俱全，具有實體英雄構造而非大袍；深淺底輪廓與自然雙手、臉足無裁。

實際提示詞：Create one refined semi-realistic Japanese fantasy full-body game character sprite, transparent background. Directly use attached official M3/F3 player base: identity lock exact same face, gray-blue eyes, skin tone, young adult 18-20, same anatomy, natural body height and ratios. Preserve natural painterly shading and rich textile detailing. Only change clothes, hair arrangement and natural pose as specified. Strictly one human actor front facing with visible face, complete naturally posed anatomically correct arms and hands, whole feet, full hair/hat and garment silhouette, leave genuine transparent margin ~2% all boundaries. Native portrait canvas, true RGBA alpha background, no halo, ground, floor, scene, shadow, lettering, extra objects, weapon, staff or character. No fancy magical effects. Make clothing genuinely different and beautiful from original outfit. Retain sleeve lengths, garment cut, textile material, palette as specified.
Myth academy 'Crown-Clothes of the Nameless One', advanced collector ancient epic hero armor, not queen or deity. F3 long pale silver-lilac hair secured in waist-long braided hair flowing behind, face fully visible under ancient bronze forehead open crown with one deliberately notched/broken tip, bronze circular earrings. Opaque deep crimson-purple undergarment, full hammered bronze/blue-green stone curving fitted torso breastplate extending over both shoulders and fully arm-covering segmented ancient leather/bronze arm armor. Waist shaped by layered narrow overlapping leather plates into two overlapping knee-past armor panels; fitted clothing complete underneath, ancient bronze strapped greaves with teal boots. Ancient sculptural rounded breastplate decorated subtly in golden incised gesture arcs not magical glow; no long robe or fantasy princess dress; credible layered protective armor, blue-green weathered stone, warm bronze-gold and crimson purple undercloth. No weapon or huge additional cloak, no exposed midriff or impractical armor. Hands empty, natural front stance with slight weight shift, leg anatomy unaltered, arm armor and whole boots clear.


## 獨立美術審查紀錄

獨審者B未參與生成：初次5張在使用量中斷前已逐圖實看評級，重置後僅追加02男並實看整院男女配對；初終A6。白麻彩陶珠領尼羅河古裝、紅青誇言劇短衣、錘銅英雄冠甲三種獨特輪廓與文明用途，男女02巨大袋共同、03垂甲與女性雙片臂甲獨立、01日常麻裳長短差；髮型指袋姿態具變化。
- 01 male: A，尼羅河式白無袖亞麻及膝細摺裙、藍綠寬陶珠領、赭色杯紋腰布及青鞋完整；M3暖銀髮與手足正常，搭腰布自然。
- 01 female: A，白麻胸結長柱褶裳及藍綠彩珠領、赭色杯紋腰繫、青鞋，雙束長髮和陶短梳；F3可辨，與男同文化而長裳不同。
- 02 female: A，奶白泡袖、靛斜背心、番茄紅不對稱裙與同量感巨大青金方袋縫在衣上、不遮手，具誇言劇馬戲生活趣味；高半馬尾和手部姿態自然。
- 03 male: A，缺角開面銅冠、錘銅胸甲弧形英雄刻紋、層肩、紫後披與垂甲、護脛皮靴完整，稀有英雄冠甲與M3身份相容。
- 03 female: A，青石錘銅冠甲、雙肩臂甲、絳紫底衣與腰下兩幅過膝甲片及護脛青靴完整，F3長辮臉眼不漂移，與男版共同英雄甲材質且獨立剪裁；雙底無瑕。
- 02 male: A，巨大青金方袋確實縫於番茄紅短背心、黃小扣形成誇張對比，靛藍寬袖、奶白直褲及紅黑舞鞋符合1910街戲，手指袋姿態自然且M3骨相、全身輪廓完整。
## 住宅合成與正式技術驗收

主協調者實看03/10的12張及16暖宅03男、37海玻璃宅03男女3張追加：甲片／寬披風與冠飾不遮完整身體，銅金與青石在不同光照保持辨識，日常白麻褶裳及誇言大袋比例合理。六組PNG/WebP深淺底無新增邊緣問題，Alpha逐像素完全相同；15最終合成全部合格，非實機。重置後只補02男，5張原候選保留。


## 院別統計

首生6、局修0、重製0、工具失敗1；初次自檢A3/B3/C0/D0、最終自檢A3/B3/C0/D0；獨立初審A6/B0/C0/D0、終審A6/B0/C0/D0。原PNG 11,442,940 bytes，WebP 1,696,902 bytes；12張基本住宅合成加3張追加，共15。生成單元實際起止2026-12-26T05:05:05.100Z～2026-12-26T05:13:04.146543+00:00，其餘時間見上述原始紀錄及整批統整。平行工作不加總為牆鐘。六張合格正式匯入；ChatGPT外部A、使用者2026-12-26 13:31:07正式接受、不補修。
