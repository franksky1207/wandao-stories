# 12 植物學院｜三款造型美術規劃及生產紀錄

**第四批正式量產：12院三款6／6內部美術及技術驗收合格、正式匯入，ChatGPT外部A及使用者正式結案。** 封版名稱和核心設計不變。

來源：[唯一正式學院完整創作稿](../../../world/academies/12-植物學院/完整創作稿.md)；[造型共同規範](../README.md)、[配置索引](../outfit-index.json)、[玩家母體](../00/README.md)及[全校橫向研究](../../../research/art/全校120款造型橫向美術研究.md)。本文件管理本院三主題設計與生產，不重複共同規則或另建平行索引。預定圖不等於可用素材；正式可用資料以[素材主表](../../manifest.json)為準。

## 01｜一般造型

- 正式識別ID：`outfit-12-01`
- 正式名稱：藤棚下的午市
- 一般／進階定位：一般・街巷好逛服
- 核心設計概念：千結天棚懸藤街靠韌藤絲生活，將繫結方式轉成一件有包裹感的逛街款
- 學院特色及世界觀關聯：一§懸藤谷、千結天棚及日常技藝；二§蝴蝶結市場
- 文化、文明及時代方向：19世紀爪哇便衣纏繫與當代設計
- 整體服裝輪廓：腰部斜纏衣、上下分色
- 主要配色：藤褐、淡菊黃、滴翠、米白
- 材質及服裝結構：棉蠟染、麻繩、木扣
- 男女共同辨識元素：主裝衣襟為兩股織帶穿小環的斜結，不是附滿葉子
- 男性完整造型設計：M3銀短髮自然，米色方領內衣、黃褐斜襟外衫系滴翠腰帶、深褐寬直七分褲、木色織帶鞋
- 女性完整造型設計：F3長髮背編三股、黃色布髮帶，米白短立領、滴翠纏腰上衣、褐黃蠟染長裹裙內有直裙、露茶色踝靴
- 髮型、頭飾、鞋靴及配件：織結腰飾與窄手環
- 特殊奇幻元素：普通麻繩與圖案，不是會伸長的藤
- 母體辨識保護及生成注意事項：維持髮眼色與人類比例
- 與同院及跨院造型的差異化要求：棉蠟染暖褐斜襟、滴翠腰纏配七分褲／長裹裙為午市街巷裝；02硬挺棉絨蛋形短裝屬花園玩趣，03手編絲麻密織下部呈倒栽典藏。

- 本輪裁決及文字終驗：P4；來源 current；全校裁決：保留真正可見的衣體特色與收藏用途，不能只為比例更換。三組具體理由見下方，對應同院其餘重創方向形成差異；全校終驗 A：A A：蠟染、穿環雙織帶和男女斜纏腰／長裹裙有爪哇衣工據，藤棚文化自然。；B A：斜纏藤結與爪哇蠟染裙褲整體有市集生活辨識，男女完整。；C A：雙股織帶穿環與蠟染長裹裙、寬七分褲，實際藤棚結衣工藝。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第四批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-12-01-male-front](01/male-front.webp)|A/A|A/A|1024×1536|283,344|`a12adc46a6545c17ce2685a631a6e6e64eade7d06c915bb520453a934e3bb3f6`|
|女|[outfit-12-01-female-front](01/female-front.webp)|A/A|A/A|1024×1536|302,986|`c47213a348d24008ac2521996741117ed555b8f22bb5ac61ca226425e2d35a5a`|

- Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側暖黃褐蠟染斜襟、雙織帶穿木環、翠腰帶及寬直七分褲均清晰，鞋履、手指及M3面容完整。深淺底無殘背景；有效頂12px偏窄但無裁切。；獨審米方領、黃褐斜襟與小環織帶、深褐七分褲及編鞋實質設計吻合，M3原輪廓保持，手足完整。；原PNG 1,857,614 bytes、SHA-256 `fe63bcb745df436a10aa7cac31ef9219f44b97b339b295ede79d9b28a70c0f60`；alpha≥8邊距[267, 12, 283, 23]。住宅03,10（58%／50%／93%，可見高度728px、bounds=[512, 438, 742, 1166]、無越界）。
  - 實際生成提示詞：Single premium refined semi-realistic Japanese fantasy RPG wardrobe character illustration. Use the attached OFFICIAL player identity as direct exact reference: preserve the same facial features, bone structure, gray-blue eyes, skin tone, warm silver-gray male / pale silver-lilac female hair, adult 18-20 look, height, natural 7–7.5-head proportions and character charm; completely replace initial clothes per outfit design below. Same refined rendering quality. Full body mostly frontal, subtly natural asymmetrical balance, empty relaxed anatomically correct hands visible, complete feet and silhouette. TRUE transparent background RGBA; no scene, floor, shadow, floating decoration or lettering. Leave 25-35 pixels transparent safety margin beyond hair/headgear and shoes on native 1024×1536 canvas. Maintain realistic textile crafting, attractive collectible design, neutral soft lighting.
藤棚下的午市 (plant academy ordinary, relaxed marketplace outfit): 19th century Javanese everyday wrapping construction blended with original fantasy fashion, not leaf-print generic fantasy. Warm silver gray short hair natural. Oat-cream square-neck underlayer with golden rattan-yellow/brown diagonal wrap overshirt of wax-resist batik cotton, waist deep jade green woven tie. Main diagonal fastening is a pair of woven fabric straps passing through small physical wooden rings; show clear overlap, rope knots, small geometric batik motif. Dark brown wide straight cropped seven-tenths trousers, wood-tone woven strap shoes, narrow bangle and small woven knot waist accessory. Soft warm rattan, chrysanthemum yellow, jade and cream palette. A friendly gentle non-rigid front stance, one foot slightly forward.
- female：生成側米白立領、滴翠斜繫腰衣與穿雙木環雙織帶、褐黃蠟染裹裙及茶色踝靴忠實。F3長髮背編與黃色髮帶自然，微側重心與手臂美觀，輪廓完整。；獨審褐黃蠟染長裹裙及內直裙、滴翠上衣雙股環扣、黃色髮帶配後辮與茶色靴，與男共享繫結而剪裁獨立。；原PNG 1,910,601 bytes、SHA-256 `b42c9c1d1a9217222411a4789004248d9640b30a8e53b575bd77a68674ca3f17`；alpha≥8邊距[272, 15, 314, 20]。住宅03,10（58%／50%／93%，可見高度727px、bounds=[521, 439, 733, 1166]、無越界）。
  - 實際生成提示詞：Single premium refined semi-realistic Japanese fantasy RPG wardrobe character illustration. Use the attached OFFICIAL player identity as direct exact reference: preserve the same facial features, bone structure, gray-blue eyes, skin tone, warm silver-gray male / pale silver-lilac female hair, adult 18-20 look, height, natural 7–7.5-head proportions and character charm; completely replace initial clothes per outfit design below. Same refined rendering quality. Full body mostly frontal, subtly natural asymmetrical balance, empty relaxed anatomically correct hands visible, complete feet and silhouette. TRUE transparent background RGBA; no scene, floor, shadow, floating decoration or lettering. Leave 25-35 pixels transparent safety margin beyond hair/headgear and shoes on native 1024×1536 canvas. Maintain realistic textile crafting, attractive collectible design, neutral soft lighting.
藤棚下的午市 (plant academy ordinary collectible): Javanese 19th century daily wrap silhouette, market under vine canopy. Pale silver-lilac waist length hair braided into a single three-strand braid down the back, mustard yellow cloth headband, face uncovered. Cream short stand-collar layer; jade-green wrapped fitted waist top whose main diagonal closure is two woven textile straps threaded through small physical wooden rings. Golden brown wax-resist batik cotton long wrap skirt with visible overlapping straight skirt beneath, tea brown ankle boots. Woven knot waist adornment and narrow bracelet; no live plants or magical effects. Warm chrysanthemum brown, jade, ivory. Graceful relaxed weight shift, one forearm very slightly bent beside her waist without hiding the straps.

## 02｜一般造型

- 正式識別ID：`outfit-12-02`
- 正式名稱：爆莢的週末
- 一般／進階定位：一般，帶幽默的花園流行服
- 核心設計概念：倒栽原爆莢的籽粒及圓鼓形體成蓬袖和莢形袋
- 學院特色及世界觀關聯：倒栽原、爆莢坡及忌妒種莢
- 文化、文明及時代方向：1960年代歐洲花園派對
- 整體服裝輪廓：蛋形短裝
- 主要配色：芥黃、栗紅、草青
- 材質及服裝結構：棉絨、硬挺棉
- 男女共同辨識元素：鼓脹橢圓袋口、反向短褶。鼓形口袋由兩個弧瓣包接，口袋內襯露一截青色，鞋頭呼應莢的橢圓但不刻意做巨大。
- 男性完整造型設計：男暖銀短髮側分，芥黃蓬短袖、紅背心、青直身褲及奶油皮鞋
- 女性完整造型設計：女長髮半高擺，栗紅泡袖小立領、芥黃蛋形及膝裙、青襪及紅方頭鞋
- 髮型、頭飾、鞋靴及配件：一只莢形扣袋、草青髮箍
- 特殊奇幻元素：種莢固定裝飾非蔓毒種莢
- 母體辨識保護及生成注意事項：原人體比例不改
- 與同院及跨院造型的差異化要求：棉絨硬挺棉作芥黃蓬袖／蛋形及膝裙，強調花園休閒的短圓玩趣；01蠟染纏腰裹衣為街市，03絲麻長身上疏下密呈倒栽工藝。

- 本輪裁決及文字終驗：P3；來源 current；保留可愛蛋形花園情境，與藤棚纏繫、倒栽長根稜織三款均可辨識；全校終驗 B：A B：蛋形短裙與男泡袖，莢型袋主趣但男下身仍普通直褲，保少量花園復古；與14-01大袋、17-01鼓身有量級差。；B B：泡袖和蛋形袋裙好玩仍近真實1960花園裝，普通可留；差異欄採絲舊稱。；C B：莢袋與蛋裙、泡袖可愛，但男只是蓬袖背心直褲，與醜雲等圓袖日裝結構近；差異欄過時。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第四批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-12-02-male-front](02/male-front.webp)|A/A|A/A|1024×1536|229,008|`f381095b512fea72b8270ed922232f0bc136b1c61ca84f9ab484722a6fa2d5d9`|
|女|[outfit-12-02-female-front](02/female-front.webp)|A/A|A/A|1024×1536|237,838|`dd0b9a9d3c8ba056efedac6aa129ba85eb877869d23c74557b11b798488ade84`|

- Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側芥黃蓬短袖、栗紅棉絨背心、青直身褲及奶油鞋完全符合；莢形口袋兩瓣綠襯與反向短褶明確，M3面容不變，重心與手臂自然差異，深淺底手足完整。；獨審芥黃蓬袖、紅背心、橢圓莢袋綠襯、青直褲與奶油鞋，人物重心自然，真正俐落日常服。；原PNG 1,746,668 bytes、SHA-256 `7c19c75cdfe40989973431d71899c33163f34fe9dd7550f2078d6d97cafe759b`；alpha≥8邊距[232, 12, 283, 28]。住宅03,10（58%／50%／93%，可見高度727px、bounds=[503, 439, 751, 1166]、無越界）。
  - 實際生成提示詞：Single premium refined semi-realistic Japanese fantasy RPG wardrobe character illustration. Use the attached OFFICIAL player identity as direct exact reference: preserve the same facial features, bone structure, gray-blue eyes, skin tone, warm silver-gray male / pale silver-lilac female hair, adult 18-20 look, height, natural 7–7.5-head proportions and character charm; completely replace initial clothes per outfit design below. Same refined rendering quality. Full body mostly frontal, subtly natural asymmetrical balance, empty relaxed anatomically correct hands visible, complete feet and silhouette. TRUE transparent background RGBA; no scene, floor, shadow, floating decoration or lettering. Leave 25-35 pixels transparent safety margin beyond hair/headgear and shoes on native 1024×1536 canvas. Maintain realistic textile crafting, attractive collectible design, neutral soft lighting.
爆莢的週末 (plant academy playful ordinary collectible): 1960s European garden-party weekend fashion, deliberately short rounded silhouette, not formal suit or long robe. Warm silver grey hair side-parted. Mustard-yellow stiff cotton short puff sleeves under textured chestnut-red vest, grass-green straight trousers, cream leather shoes with softly oval toes. One swollen oval seedpod clasp pocket on the garment, its pocket opening physically made of two overlapping curved petals with a small glimpse of green lining; subtle reverse short pleats. Textured cotton velvet and structured cotton. Charming relaxed front pose with asymmetric foot placement and one naturally bent arm, both hands visible, no props.
- female：生成側栗紅泡袖、芥黃蛋形硬挺膝裙、草青襪與髮箍、雙弧莢形袋和綠襯均可辨；高半束髮與微屈膝姿勢自然，手足與F3五官完整。；獨審栗紅泡袖與芥黃蛋裙，兩瓣莢袋與青襯、青襪紅鞋，F3高半束髮及錯步保核心身分，配對清楚。；原PNG 1,768,941 bytes、SHA-256 `cfd0ff1c75f9233010430a656a3d82c0591208b54aae7b3e31f61f2296dd69b6`；alpha≥8邊距[256, 13, 271, 31]。住宅03,10（58%／50%／93%，可見高度727px、bounds=[506, 439, 749, 1166]、無越界）。
  - 實際生成提示詞：Single premium refined semi-realistic Japanese fantasy RPG wardrobe character illustration. Use the attached OFFICIAL player identity as direct exact reference: preserve the same facial features, bone structure, gray-blue eyes, skin tone, warm silver-gray male / pale silver-lilac female hair, adult 18-20 look, height, natural 7–7.5-head proportions and character charm; completely replace initial clothes per outfit design below. Same refined rendering quality. Full body mostly frontal, subtly natural asymmetrical balance, empty relaxed anatomically correct hands visible, complete feet and silhouette. TRUE transparent background RGBA; no scene, floor, shadow, floating decoration or lettering. Leave 25-35 pixels transparent safety margin beyond hair/headgear and shoes on native 1024×1536 canvas. Maintain realistic textile crafting, attractive collectible design, neutral soft lighting.
爆莢的週末 (plant academy playful ordinary collectible): 1960s European garden-party weekend fashion, short rounded silhouette, cute but adult. Pale silver-lilac long hair arranged in a half-up high ponytail with green Alice headband, full length visible behind shoulders. Chestnut-red short puff sleeves and small stand collar top, mustard-yellow sculptural egg-shaped knee-length skirt with subtle reversed short pleats, grass-green stockings, red softly square-toed shoes. One distinct swollen oval seedpod clasp pocket attached to garment, opening physically constructed from two curved petals, hint of green lining. Firm cotton and velvet texture. Natural jaunty gentle stance, modest one-knee bend, relaxed empty hands.

## 03｜進階造型

- 正式識別ID：`outfit-12-03`
- 正式名稱：倒栽天棚
- 一般／進階定位：進階，利用上下翻轉打破植物服裝模板
- 核心設計概念：根在上、樹冠在下的立體地景轉譯成向上繩幅與下層深綠織簇
- 學院特色及世界觀關聯：懸根天蓋、倒栽原、千結天棚
- 文化、文明及時代方向：原創纖維藝術高訂
- 整體服裝輪廓：上細懸下密展
- 主要配色：霧白、暗松、銅褐
- 材質及服裝結構：手編絲麻、織錦
- 男女共同辨識元素：根狀線束由肩吊到腰，腰至膝逐密。白線束從兩肩落下並縫合暗綠腰線，深色裙末端做密集短毛線刺織，像顛倒的樹冠。
- 男性完整造型設計：M3原暖銀灰微粉中短髮向後整、暗松長直襟衣下襬至膝、霧白線束肩襯、銅褐細帶束腰；根線固定終於腰線，暗長褲外側有密集短織簇，與女上疏下密同等，棕靴完整可見。
- 女性完整造型設計：女長髮垂背成一粗辮，霧白交纏短背襟、深綠膝下密織裙與銅褐直筒鞋；霧白根狀絲束沿肩襟縫接止於腰線，膝下密織裙由固定短織簇呈下密，根線及織簇皆附衣不懸浮；織量與男版相當。
- 髮型、頭飾、鞋靴及配件：編織寬環、細枝形髮梳
- 特殊奇幻元素：無真根長出身體
- 母體辨識保護及生成注意事項：長髮與臉保持原貌，肩束附衣
- 與同院及跨院造型的差異化要求：手編絲麻織錦以上疏下密根線、膝下密集短織簇呈倒栽剪影而非花袍；01暖色纏結蠟染是午市，02蓬袖蛋形短棉衣是花園流行。

- 本輪裁決及文字終驗：P4；來源 current；全校裁決：保留真正可見的衣體特色與收藏用途，不能只為比例更換。三組具體理由見下方，對應同院其餘重創方向形成差異；全校終驗 B：A A：根線由肩固定至腰、下厚密織簇，男女同上下顛倒的倒栽原，原創織衣可辨。；B A：上疏下密的倒根冠及男褲腿織簇、女密裙確有超越植物印花收藏效果。；C B：上白疏根至下密織簇有倒植特徵，但男直衣長褲與女膝裙，且女性根束起訖不明，需具體同構。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第四批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-12-03-male-front](03/male-front.webp)|C/A|A/A|1024×1536|291,450|`8bdc9c479d32735e6c5e249cc71c456d5ce95177fe10f49e01b81ee06c546d68`|
|女|[outfit-12-03-female-front](03/female-front.webp)|A/A|A/A|1024×1536|282,852|`31bd65ed7b36760579d9f3aa4da12cb2155dd41e948fac82f66e29a5044533b4`|

- Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側首次根狀白線越過腰帶，違反封版肩到腰終點；局部修正後白線全部止腰，保留上下疏密對比、肩根線與褲腿深綠織簇，人物身份、手足及衣體完整。深淺底無殘留。；獨審霧白根線自肩固定終於腰、暗松直襟衣及膝，下綠密織簇與褲側同材，棕靴清楚；構造非實生長或漂浮。；原PNG 1,936,261 bytes、SHA-256 `381903cb14f27cd42b721ca7e7c88ec0fa0a5724809e37b6b30ae914bdd55ae7`；alpha≥8邊距[269, 11, 277, 19]。住宅03,10,37（58%／50%／93%，可見高度727px、bounds=[511, 439, 742, 1166]、無越界）。
  - 實際生成提示詞：Single premium refined semi-realistic Japanese fantasy RPG wardrobe character illustration. Use the attached OFFICIAL player identity as direct exact reference: preserve the same facial features, bone structure, gray-blue eyes, skin tone, warm silver-gray male / pale silver-lilac female hair, adult 18-20 look, height, natural 7–7.5-head proportions and character charm; completely replace initial clothes per outfit design below. Same refined rendering quality. Full body mostly frontal, subtly natural asymmetrical balance, empty relaxed anatomically correct hands visible, complete feet and silhouette. TRUE transparent background RGBA; no scene, floor, shadow, floating decoration or lettering. Leave 25-35 pixels transparent safety margin beyond hair/headgear and shoes on native 1024×1536 canvas. Maintain realistic textile crafting, attractive collectible design, neutral soft lighting.
倒栽天棚 (plant academy ADVANCED collectible): original fibre-art couture inspired by an upside-down landscape, ROOTS ABOVE, CANOPY BELOW. NOT generic plant robe, no actual vegetation growing from skin. Warm silver gray pink-tinged short hair combed back. Dark pine green straight-front long garment to knee, fog-white spaced root-like silk-and-hemp cords falling from BOTH shoulders, stitched into garment and ending exactly at the copper-brown narrow waist belt; root threads truly attached, not floating. From waist toward knee textile density increases; the outer sides of dark pine straight trousers are covered in increasingly dense short dark green handwoven tuft clusters, giving inverted canopy silhouette mostly at lower garment. Brown ankle boots entirely visible, woven broad wrist rings. Expert tactile silk hemp and brocade craftsmanship with clear upper sparse / lower dense contrast, exquisite collectible beauty without gold or magic. Tall relaxed stance, hands away from textile, all feet intact.
- female：生成側霧白交纏短背襟、雙肩根狀絲束接腰、下密松綠織簇膝下裙及銅褐直筒靴明確；絲麻質感精緻，根線沒有越過腰、織簇非真葉。F3粗辮、細枝髮梳、臉與手足完整。；獨審霧白交纏背襟、根狀束於腰線止，深綠裙尾密織簇、銅褐直筒鞋，衣體結構與男配合且F3穩定。；原PNG 1,894,036 bytes、SHA-256 `848f992a64cebc1da8a713d27cd7fc36ea06aa953c7f358ca4121c240525552c`；alpha≥8邊距[251, 22, 275, 17]。住宅03,10,37（58%／50%／93%，可見高度727px、bounds=[506, 439, 748, 1166]、無越界）。
  - 實際生成提示詞：Single premium refined semi-realistic Japanese fantasy RPG wardrobe character illustration. Use the attached OFFICIAL player identity as direct exact reference: preserve the same facial features, bone structure, gray-blue eyes, skin tone, warm silver-gray male / pale silver-lilac female hair, adult 18-20 look, height, natural 7–7.5-head proportions and character charm; completely replace initial clothes per outfit design below. Same refined rendering quality. Full body mostly frontal, subtly natural asymmetrical balance, empty relaxed anatomically correct hands visible, complete feet and silhouette. TRUE transparent background RGBA; no scene, floor, shadow, floating decoration or lettering. Leave 25-35 pixels transparent safety margin beyond hair/headgear and shoes on native 1024×1536 canvas. Maintain realistic textile crafting, attractive collectible design, neutral soft lighting.
倒栽天棚 (plant academy ADVANCED collectible): original fibre-art couture, upside-down landscape ROOTS ABOVE, CANOPY BELOW, physically engineered textile garment, not leafy robes. Pale silver-lilac waist-length hair gathered into a thick braid down her back with fine twig-shaped comb. Fog-white interwoven cropped wrap bodice; spaced white root-like silk/hemp cord strands begin at BOTH shoulders, each attached to bodice and stitched down to dark green waistline, fully terminating there. Dark pine green skirt below knee with increasingly dense handwoven short tufted green yarn clusters towards lower skirt, like inverted tree canopy, genuine tactile deep brocade not botanical leaves. Copper-brown straight tall boots visible, woven broad wrist rings. Matching quantity of upper root cords and lower dark green woven tufts as male concept. No floating roots or live growth. Graceful natural front posture with one foot slightly advanced, full silhouette.


## 生成者原始紀錄

# 12 植物學院生成者紀錄
開始 2026-12-26T04:58:40.804Z；結束 2026-12-26T05:03:35.628947+00:00。同時送出6條初次獨立ImageGen請求、最後275.074秒回傳。每件直接參考封版M3/F3解碼PNG，原生1024×1536 RGBA，實圖深淺底、面部、全身與手足自檢。初評A5/C1，局修1、重製0、失敗0；終自評A6，待獨審。

## 01-male
A→A；35.05秒回傳；暖黃褐蠟染斜襟、雙織帶穿木環、翠腰帶及寬直七分褲均清晰，鞋履、手指及M3面容完整。深淺底無殘背景；有效頂12px偏窄但無裁切。

實際提示詞：
Single premium refined semi-realistic Japanese fantasy RPG wardrobe character illustration. Use the attached OFFICIAL player identity as direct exact reference: preserve the same facial features, bone structure, gray-blue eyes, skin tone, warm silver-gray male / pale silver-lilac female hair, adult 18-20 look, height, natural 7–7.5-head proportions and character charm; completely replace initial clothes per outfit design below. Same refined rendering quality. Full body mostly frontal, subtly natural asymmetrical balance, empty relaxed anatomically correct hands visible, complete feet and silhouette. TRUE transparent background RGBA; no scene, floor, shadow, floating decoration or lettering. Leave 25-35 pixels transparent safety margin beyond hair/headgear and shoes on native 1024×1536 canvas. Maintain realistic textile crafting, attractive collectible design, neutral soft lighting.
藤棚下的午市 (plant academy ordinary, relaxed marketplace outfit): 19th century Javanese everyday wrapping construction blended with original fantasy fashion, not leaf-print generic fantasy. Warm silver gray short hair natural. Oat-cream square-neck underlayer with golden rattan-yellow/brown diagonal wrap overshirt of wax-resist batik cotton, waist deep jade green woven tie. Main diagonal fastening is a pair of woven fabric straps passing through small physical wooden rings; show clear overlap, rope knots, small geometric batik motif. Dark brown wide straight cropped seven-tenths trousers, wood-tone woven strap shoes, narrow bangle and small woven knot waist accessory. Soft warm rattan, chrysanthemum yellow, jade and cream palette. A friendly gentle non-rigid front stance, one foot slightly forward.

## 01-female
A→A；275.074秒回傳；米白立領、滴翠斜繫腰衣與穿雙木環雙織帶、褐黃蠟染裹裙及茶色踝靴忠實。F3長髮背編與黃色髮帶自然，微側重心與手臂美觀，輪廓完整。

實際提示詞：
Single premium refined semi-realistic Japanese fantasy RPG wardrobe character illustration. Use the attached OFFICIAL player identity as direct exact reference: preserve the same facial features, bone structure, gray-blue eyes, skin tone, warm silver-gray male / pale silver-lilac female hair, adult 18-20 look, height, natural 7–7.5-head proportions and character charm; completely replace initial clothes per outfit design below. Same refined rendering quality. Full body mostly frontal, subtly natural asymmetrical balance, empty relaxed anatomically correct hands visible, complete feet and silhouette. TRUE transparent background RGBA; no scene, floor, shadow, floating decoration or lettering. Leave 25-35 pixels transparent safety margin beyond hair/headgear and shoes on native 1024×1536 canvas. Maintain realistic textile crafting, attractive collectible design, neutral soft lighting.
藤棚下的午市 (plant academy ordinary collectible): Javanese 19th century daily wrap silhouette, market under vine canopy. Pale silver-lilac waist length hair braided into a single three-strand braid down the back, mustard yellow cloth headband, face uncovered. Cream short stand-collar layer; jade-green wrapped fitted waist top whose main diagonal closure is two woven textile straps threaded through small physical wooden rings. Golden brown wax-resist batik cotton long wrap skirt with visible overlapping straight skirt beneath, tea brown ankle boots. Woven knot waist adornment and narrow bracelet; no live plants or magical effects. Warm chrysanthemum brown, jade, ivory. Graceful relaxed weight shift, one forearm very slightly bent beside her waist without hiding the straps.

## 02-male
A→A；122.644秒回傳；芥黃蓬短袖、栗紅棉絨背心、青直身褲及奶油鞋完全符合；莢形口袋兩瓣綠襯與反向短褶明確，M3面容不變，重心與手臂自然差異，深淺底手足完整。

實際提示詞：
Single premium refined semi-realistic Japanese fantasy RPG wardrobe character illustration. Use the attached OFFICIAL player identity as direct exact reference: preserve the same facial features, bone structure, gray-blue eyes, skin tone, warm silver-gray male / pale silver-lilac female hair, adult 18-20 look, height, natural 7–7.5-head proportions and character charm; completely replace initial clothes per outfit design below. Same refined rendering quality. Full body mostly frontal, subtly natural asymmetrical balance, empty relaxed anatomically correct hands visible, complete feet and silhouette. TRUE transparent background RGBA; no scene, floor, shadow, floating decoration or lettering. Leave 25-35 pixels transparent safety margin beyond hair/headgear and shoes on native 1024×1536 canvas. Maintain realistic textile crafting, attractive collectible design, neutral soft lighting.
爆莢的週末 (plant academy playful ordinary collectible): 1960s European garden-party weekend fashion, deliberately short rounded silhouette, not formal suit or long robe. Warm silver grey hair side-parted. Mustard-yellow stiff cotton short puff sleeves under textured chestnut-red vest, grass-green straight trousers, cream leather shoes with softly oval toes. One swollen oval seedpod clasp pocket on the garment, its pocket opening physically made of two overlapping curved petals with a small glimpse of green lining; subtle reverse short pleats. Textured cotton velvet and structured cotton. Charming relaxed front pose with asymmetric foot placement and one naturally bent arm, both hands visible, no props.

## 02-female
A→A；77.966秒回傳；栗紅泡袖、芥黃蛋形硬挺膝裙、草青襪與髮箍、雙弧莢形袋和綠襯均可辨；高半束髮與微屈膝姿勢自然，手足與F3五官完整。

實際提示詞：
Single premium refined semi-realistic Japanese fantasy RPG wardrobe character illustration. Use the attached OFFICIAL player identity as direct exact reference: preserve the same facial features, bone structure, gray-blue eyes, skin tone, warm silver-gray male / pale silver-lilac female hair, adult 18-20 look, height, natural 7–7.5-head proportions and character charm; completely replace initial clothes per outfit design below. Same refined rendering quality. Full body mostly frontal, subtly natural asymmetrical balance, empty relaxed anatomically correct hands visible, complete feet and silhouette. TRUE transparent background RGBA; no scene, floor, shadow, floating decoration or lettering. Leave 25-35 pixels transparent safety margin beyond hair/headgear and shoes on native 1024×1536 canvas. Maintain realistic textile crafting, attractive collectible design, neutral soft lighting.
爆莢的週末 (plant academy playful ordinary collectible): 1960s European garden-party weekend fashion, short rounded silhouette, cute but adult. Pale silver-lilac long hair arranged in a half-up high ponytail with green Alice headband, full length visible behind shoulders. Chestnut-red short puff sleeves and small stand collar top, mustard-yellow sculptural egg-shaped knee-length skirt with subtle reversed short pleats, grass-green stockings, red softly square-toed shoes. One distinct swollen oval seedpod clasp pocket attached to garment, opening physically constructed from two curved petals, hint of green lining. Firm cotton and velvet texture. Natural jaunty gentle stance, modest one-knee bend, relaxed empty hands.

## 03-male
C→A；174.879秒回傳；首次根狀白線越過腰帶，違反封版肩到腰終點；局部修正後白線全部止腰，保留上下疏密對比、肩根線與褲腿深綠織簇，人物身份、手足及衣體完整。深淺底無殘留。

實際提示詞：
Single premium refined semi-realistic Japanese fantasy RPG wardrobe character illustration. Use the attached OFFICIAL player identity as direct exact reference: preserve the same facial features, bone structure, gray-blue eyes, skin tone, warm silver-gray male / pale silver-lilac female hair, adult 18-20 look, height, natural 7–7.5-head proportions and character charm; completely replace initial clothes per outfit design below. Same refined rendering quality. Full body mostly frontal, subtly natural asymmetrical balance, empty relaxed anatomically correct hands visible, complete feet and silhouette. TRUE transparent background RGBA; no scene, floor, shadow, floating decoration or lettering. Leave 25-35 pixels transparent safety margin beyond hair/headgear and shoes on native 1024×1536 canvas. Maintain realistic textile crafting, attractive collectible design, neutral soft lighting.
倒栽天棚 (plant academy ADVANCED collectible): original fibre-art couture inspired by an upside-down landscape, ROOTS ABOVE, CANOPY BELOW. NOT generic plant robe, no actual vegetation growing from skin. Warm silver gray pink-tinged short hair combed back. Dark pine green straight-front long garment to knee, fog-white spaced root-like silk-and-hemp cords falling from BOTH shoulders, stitched into garment and ending exactly at the copper-brown narrow waist belt; root threads truly attached, not floating. From waist toward knee textile density increases; the outer sides of dark pine straight trousers are covered in increasingly dense short dark green handwoven tuft clusters, giving inverted canopy silhouette mostly at lower garment. Brown ankle boots entirely visible, woven broad wrist rings. Expert tactile silk hemp and brocade craftsmanship with clear upper sparse / lower dense contrast, exquisite collectible beauty without gold or magic. Tall relaxed stance, hands away from textile, all feet intact.

局部修正回傳39.841秒，提示詞：
Edit the first supplied outfit sprite, use second official player identity only to preserve the exact male identity. Keep the existing face, body proportions, silver hair, hands, boots, garment colors, knee-length dark green straight-front coat, trousers, cuffs and entire silhouette. Correct JUST the fibre art: every fog-white root-shaped shoulder cord must terminate exactly at the copper-brown waist belt, its end tucked or stitched into that waistline. REMOVE the white dangling root strands visible below the belt; no white root thread crosses the waistline down the skirt. Below belt show dark pine handwoven textile tuft clusters that gradually increase density toward knee, same on outside trouser legs. They are embroidered yarn tufts, not actual plant growth or leaves. Refine fabric detail and preserve all other artwork. Full figure with real transparent background, all margins, anatomically correct hands, feet and hair intact. No scene or shadow.

## 03-female
A→A；224.097秒回傳；霧白交纏短背襟、雙肩根狀絲束接腰、下密松綠織簇膝下裙及銅褐直筒靴明確；絲麻質感精緻，根線沒有越過腰、織簇非真葉。F3粗辮、細枝髮梳、臉與手足完整。

實際提示詞：
Single premium refined semi-realistic Japanese fantasy RPG wardrobe character illustration. Use the attached OFFICIAL player identity as direct exact reference: preserve the same facial features, bone structure, gray-blue eyes, skin tone, warm silver-gray male / pale silver-lilac female hair, adult 18-20 look, height, natural 7–7.5-head proportions and character charm; completely replace initial clothes per outfit design below. Same refined rendering quality. Full body mostly frontal, subtly natural asymmetrical balance, empty relaxed anatomically correct hands visible, complete feet and silhouette. TRUE transparent background RGBA; no scene, floor, shadow, floating decoration or lettering. Leave 25-35 pixels transparent safety margin beyond hair/headgear and shoes on native 1024×1536 canvas. Maintain realistic textile crafting, attractive collectible design, neutral soft lighting.
倒栽天棚 (plant academy ADVANCED collectible): original fibre-art couture, upside-down landscape ROOTS ABOVE, CANOPY BELOW, physically engineered textile garment, not leafy robes. Pale silver-lilac waist-length hair gathered into a thick braid down her back with fine twig-shaped comb. Fog-white interwoven cropped wrap bodice; spaced white root-like silk/hemp cord strands begin at BOTH shoulders, each attached to bodice and stitched down to dark green waistline, fully terminating there. Dark pine green skirt below knee with increasingly dense handwoven short tufted green yarn clusters towards lower skirt, like inverted tree canopy, genuine tactile deep brocade not botanical leaves. Copper-brown straight tall boots visible, woven broad wrist rings. Matching quantity of upper root cords and lower dark green woven tufts as male concept. No floating roots or live growth. Graceful natural front posture with one foot slightly advanced, full silhouette.

## 獨立美術審查紀錄

主協調者（未參與12院生成）獨立美術審查：實看M3/F3原圖、01院代表NPC、封版設計、六張PNG淺深底與面容衣料細節；在未讀生成自評分數時以實圖判斷。初次及最終A6/B0/C0/D0。藤棚繫結、莢形袋泡袖及倒栽根束三款不同輪廓；男女各有剪裁，03根狀絲束止腰與下密簇是衣物結構，未過度簡化。女髮帶後束/高半綁/側束長髮有自然變化。
- 01 male: A，米方領、黃褐斜襟與小環織帶、深褐七分褲及編鞋實質設計吻合，M3原輪廓保持，手足完整。
- 01 female: A，褐黃蠟染長裹裙及內直裙、滴翠上衣雙股環扣、黃色髮帶配後辮與茶色靴，與男共享繫結而剪裁獨立。
- 02 male: A，芥黃蓬袖、紅背心、橢圓莢袋綠襯、青直褲與奶油鞋，人物重心自然，真正俐落日常服。
- 02 female: A，栗紅泡袖與芥黃蛋裙，兩瓣莢袋與青襯、青襪紅鞋，F3高半束髮及錯步保核心身分，配對清楚。
- 03 male: A，霧白根線自肩固定終於腰、暗松直襟衣及膝，下綠密織簇與褲側同材，棕靴清楚；構造非實生長或漂浮。
- 03 female: A，霧白交纏背襟、根狀束於腰線止，深綠裙尾密織簇、銅褐直筒鞋，衣體結構與男配合且F3穩定。
## 住宅合成與正式技術驗收

主協調者實看六張PNG/WebP深淺底逐對、03與10基本12圖及37追加03男女2圖；綠密織簇與白根線在海藍底仍分清、根線止腰，兩性鞋履與比例自然。藤結與莢袋色彩在深淺底分離，人物全身無越界；轉檔未見新增輪廓瑕疵，Alpha逐像素相同。14張合成全部合格；非實機。03男局修在技驗前完成，無重跑其他圖。


## 院別統計

首生6、局修1、重製0、工具失敗0；初次自檢A5/B0/C1/D0、最終自檢A6/B0/C0/D0；獨立初審A6/B0/C0/D0、終審A6/B0/C0/D0。原PNG 11,114,121 bytes，WebP 1,627,478 bytes；12張基本住宅合成加2張追加，共14。生成單元實際起止2026-12-26T04:58:40.804Z～2026-12-26T05:03:35.628947+00:00，其餘時間見上述原始紀錄及整批統整。平行工作不加總為牆鐘。六張合格正式匯入；ChatGPT外部A、使用者2026-12-26 13:31:07正式接受、不補修。


### 方案B造型改善｜12-02-male

- 候選：OpenAI ImageGen，獨立於原圖及母體直接參考。
- 新舊獨立判斷：B，保留原圖。新圖下襬右左弧瓣及單莢袋幾乎原樣，仍僅一側莢形口袋、對側是普通斜紋，不足把兩弧瓣接袋表達出來；差異不足，不強制替換。
- 生成紀錄：{"prompt": "Localized edit the FIRST image, the approved original male game sprite; the SECOND image is sealed M3 identity reference only. Preserve original full figure, exact face, grey-blue eyes, youthful adult features, silver hair warmth, posture, body proportions, shoes, hands, neckline, mustard puff sleeves, mustard shirt, deep burgundy waistcoat, grass-green straight trousers, cream leather shoes. Retain every original clothing color and texture, fine semi-realistic fantasy art. ONLY improve the lower hem and pea-pod-like pocket: the existing burgundy vest lower two rounded edges are gently curved and slightly expanded, the existing seed-pod pocket on the right hip is made of two genuine curved overlapping fabric petals with stitched seams and inside grass-green lining clearly visible within the slit (not an accessory), preserving its button. Do not add more pockets or ornament, don't turn into a coat, don't make exaggerated shape. Same native portrait aspect, full head-to-toe sprite, pure true RGBA transparent surrounding, no floor, vignette, glow, gradient, checkerboard, text or backdrop.", "start": "2026-12-26T10:39:32.192Z", "end": "2026-12-26T10:40:17.569Z", "calls": 1, "initial": 1, "local_repairs": 0, "regenerations": 0, "tool_failures": 0, "self_review": "實看：背心下緣略展圓弧、右莢形袋雙瓣開口青襯更清楚；錐形綠褲、奶油鞋及芥黃蓬袖保留。M3臉及全身輪廓相近，衣褲紋理有些重新描繪，無明顯肢體缺陷。"}
