# 13 靈魂學院｜三款造型美術規劃及生產紀錄

**第四批正式量產：13院三款6／6內部美術及技術驗收合格、正式匯入，ChatGPT外部A及使用者正式結案。** 封版名稱和核心設計不變。

來源：[唯一正式學院完整創作稿](../../../world/academies/13-靈魂學院/完整創作稿.md)；[造型共同規範](../README.md)、[配置索引](../outfit-index.json)、[玩家母體](../00/README.md)及[全校橫向研究](../../../research/art/全校120款造型橫向美術研究.md)。本文件管理本院三主題設計與生產，不重複共同規則或另建平行索引。預定圖不等於可用素材；正式可用資料以[素材主表](../../manifest.json)為準。

## 01｜一般造型

- 正式識別ID：`outfit-13-01`
- 正式名稱：三門客的布卷
- 一般／進階定位：一般收藏
- 核心設計概念：店裡替各種形身設計可連接部分的衣服，人類版則有三個大小不同的著裝入口，像陶器包裝的民俗服。
- 學院特色及世界觀關聯：萬身之城三門把、居民身外可觸部分與不同接面需求。
- 文化、文明及時代方向：形身共居的原創卷布衣，三段分體袖領以織環逐段接合。
- 整體服裝輪廓：交叉圓環領、方筒下衣
- 主要配色：棗紅、瓷藍、米陶白
- 材質及服裝結構：密麻布、軟織帶、陶環
- 男女共同辨識元素：三個領口大小不同但均固定在胸頸肩緣，各種織帶環不高出人體真關節。
- 男性完整造型設計：銀短髮配藍圓巾，寬紅方罩衣左袖大右袖小，白布領圓環及右肩開口向側邊扣接，半長白褲、紅麻足袋、藍軟鞋。
- 女性完整造型設計：長髮由肩後織環以細帶束；米陶白圓領織罩服及腰，另接棗紅寬袖、藍方筒寬褲至踝，白環口袖帶及紅布鞋。
- 髮型、頭飾、鞋靴及配件：陶環胸領與分體織袋
- 特殊奇幻元素：衣面展示不同入口但不增加玩家肢體。
- 母體辨識保護及生成注意事項：M3暖銀灰微粉中短髮、F3淡銀紫及腰長髮整理；灰藍眼、原五官膚色比例及人類年齡不變，面部完整。
- 與同院及跨院造型的差異化要求：密麻布與軟織帶、陶環形成圓環領、方罩衣及方筒腿口的旅客風格；02竹藤盤骨塑造誇張器皿奇服，03雙層柔紗曲線則是正式長宴裝。

- 本輪裁決及文字終驗：P1；來源 new-A-13-01；完整用分體織環與三種大小入口製成形身共居民俗，同一衣文化的男異袖／女寬袖方筒褲，不靠按鈕或扮鬼；與盤形節服13-02的圓體強調區隔，13-03保留透明錯位宴服的流動感；全校終驗 A：A A：三段分領袖織環對應多身共居，男不等袖女分接寬袖及方筒褲有共享構造。；B A：三個著裝入口及腕肩分體環口讓新文明日常裹衣可讀，保留真關節。；C A：三個接面、左右不同袖及方筒衣成可穿布卷，正常人體。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第四批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-13-01-male-front](01/male-front.webp)|B/B|A/A|1024×1536|277,550|`75e4eb8f403166a7b56237285f8d8c9c7b0f0da0e622bcb3e9d8de13f9349922`|
|女|[outfit-13-01-female-front](01/female-front.webp)|A/A|A/A|1024×1536|317,684|`92e0fd051295a798dd608b5d98ef47248c6f5ad29983ead160da40a76535b335`|

- Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側M3銀灰髮藍眼，藍圓巾、紅方罩衣左右不等袖、三大小圓環領與織帶結、白半長褲、紅足袋及藍軟鞋俱全，獨立雙手及衣口可信；深淺底輪廓清楚。帽頂α≥8僅2px，實體仍完整，非硬性退件。；獨審白色不同大小環口、紅方罩衣與左右異袖構造清楚；瓷藍頭巾、米陶短褲與紅足袋符合封版，M3比例及臉穩定。；原PNG 1,909,000 bytes、SHA-256 `865918c34ae05c16bea9c92d1572a2d3010d6a5e1c24b47d9348c2386a71962e`；alpha≥8邊距[249, 2, 161, 20]。住宅03,10（58%／50%／93%，可見高度729px、bounds=[479, 437, 775, 1166]、無越界）。
  - 實際生成提示詞：One production-quality front-view full-body transparent RGBA fantasy RPG player sprite. Identity directly from the attached official player base: retain exactly face shape, grey-blue eyes, skin tone, adult age 18–20 and same body proportions. Refined semi-realistic Japanese fantasy painterly style, finely credible fabrics, natural soft lighting. Replace only outfit and adjust hair/pose as specified. Clear natural two arms and two legs, hands anatomically correct and visible. Entire head/hair/hat, body, fabric, hands, feet and shoe soles fully within portrait canvas; transparent empty margin ideally 2% long side on every boundary. True transparent alpha background only, no ground shadow, floor, glow, text, watermark, props, spirit or floating body. One centered single actor, complete front-facing garment unobscured, natural slight weight shift, clean original native resolution.
Souls academy general collector outfit 'Three Doors Guest's Cloth Roll', a fictional folk garment for a city of differently shaped beings. Original design features three different-sized cloth entrances integrated at chest/neck/shoulder edges, visible overlapping white circular textile collar loops with small ceramic rings, and separable sleeve pieces connected by woven fabric ties. Warm silver-gray slightly pink short hair exposed under blue circular headscarf. Wide jujube-red square-cut dense linen pullover with very visibly asymmetric sleeve construction: wearer's left large square drape sleeve, right smaller sleeve attached at side of shoulder by woven loop opening. Rice white half-long breeches (below knee), red linen foot wraps, porcelain-blue soft shoes. One small divided woven cloth pouch attached at hip. Show rounded textile ring openings that are functional garment seams, never add extra limb openings within flesh or extra limbs. Matte linen, soft woven ties, pottery loops; folk guest dress, not armor, no priest robe. Natural front posture with larger sleeve held a little away from body, other arm relaxed.
- female：生成側F3五官、冷銀紫後束長髮辨識穩定，米陶白圓領罩服及胸肩陶環、棗紅獨立寬袖、白袖環、藍方筒寬褲、紅布鞋與織袋均可讀；深淺底手足、輪廓完整、無明顯背景殘留。；獨審圓領、肩環、胸環與袖口呈多種入口，棗紅分體寬袖、藍方筒褲與紅布鞋完整；F3長髮、臉和人體自然。；原PNG 2,127,871 bytes、SHA-256 `2f59a149f8d2e80b3baaafdfdca409f879f9e67e7eec4392dd6b2ead47fdee85`；alpha≥8邊距[172, 14, 230, 14]。住宅03,10（58%／50%／93%，可見高度726px、bounds=[477, 440, 777, 1166]、無越界）。
  - 實際生成提示詞：One production-quality front-view full-body transparent RGBA fantasy RPG player sprite. Identity directly from the attached official player base: retain exactly face shape, grey-blue eyes, skin tone, adult age 18–20 and same body proportions. Refined semi-realistic Japanese fantasy painterly style, finely credible fabrics, natural soft lighting. Replace only outfit and adjust hair/pose as specified. Clear natural two arms and two legs, hands anatomically correct and visible. Entire head/hair/hat, body, fabric, hands, feet and shoe soles fully within portrait canvas; transparent empty margin ideally 2% long side on every boundary. True transparent alpha background only, no ground shadow, floor, glow, text, watermark, props, spirit or floating body. One centered single actor, complete front-facing garment unobscured, natural slight weight shift, clean original native resolution.
Souls academy general collector outfit 'Three Doors Guest's Cloth Roll', fictional folk wearable cloth roll for a city of differently shaped beings. F3 long silver-lilac hair arranged behind shoulders and secured by a woven loop with fine ties, face visible. Rice-pottery ivory round-collar woven overlay top to waist, clearly integrated red jujube wide modular sleeves attached at shoulders with pale ring-mouth fabric bands, three differently sized garment entrance/collar rings integrated at neck/chest/shoulder, modest ceramic collar ring. Porcelain-blue square tube wide-leg ankle length trousers, white circular sleeve cuffs, simple red cloth shoes with wrapped linen edge. Small divided cloth pouch. Broad square-cut folk garment, visible textile roll layers and ring closures, NOT generic robe, modern blouse/suit or ceremonial armor. Dense linen, soft woven fabric ties, small ceramic ring hardware. Keep correct human anatomy. Natural stance with one forearm slightly relaxed away from torso to reveal modular sleeve joins.

## 02｜一般造型

- 正式識別ID：`outfit-13-02`
- 正式名稱：今朝我穿盤子
- 一般／進階定位：一般・穿身會奇服
- 核心設計概念：萬身城有人穿一片盤子，讓常規衣料竟像茶具組裝成可愛戲服，並不需要扮幽靈。
- 學院特色及世界觀關聯：一§穿身會真人以竹盤當裙、疏身客掛旗；鴨帽流行。
- 文化、文明及時代方向：原創萬身城市集的藤盤編掛與軟陶釉塗料，布衣用柔性藤條收成盤邊，固定全身。
- 整體服裝輪廓：男杯柄形寬臂、身體盆弧；女竹盤寬裙、上肢窄圓形。
- 主要配色：雛黃、粉藍、青釉、米白
- 材質及服裝結構：竹藤、薄棉、軟陶樹脂
- 男女共同辨識元素：圓釉盤邊、細孔竹編及像鴨子般滑稽的小嘴結。
- 男性完整造型設計：戴向後翹的黃色鴨嘴布帽，髮額露出；粉藍立領內衣，青釉布背心用藤編外緣形成矮盤碗，袖子環彎像杯柄，米白短袴、黃襪及青圓鞋。
- 女性完整造型設計：長髮低辮靠背綁鴨嘴黃結，青釉圓小帽；米白圓領長袖衫，粉藍罩衣胸腹絎圓，藤盤裙骨橫開至膝上，內藏青布短袴與黃襪、米白翹鞋。
- 髮型、頭飾、鞋靴及配件：假陶片耳墜及黃圓纓。
- 特殊奇幻元素：無靈體換身，盤架編牢不漂。
- 母體辨識保護及生成注意事項：人類雙臂雙足及原臉髮瞳膚。
- 與同院及跨院造型的差異化要求：竹藤、棉與軟陶圓沿使男杯柄袖／女盤骨橫裙具穿身會趣味；01麻布圓環領方筒是居民衣，03無硬環的雙層絲紗柔曲宴裝重在完整織面。

- 本輪裁決及文字終驗：P2；來源 new-B-13-02；將地方穿身會荒謬幽默做成真正家用品衣著，杯、盤、鴨帽都由布與藤邊形成，非雨罩或幽靈。男女不同物件外形但同一日用文化；13-01分體方筒接袖與13-03流體宴裝不重複，全校需要這種具有玩心的普通收藏，即使不如冒險衣實用；全校終驗 A：A A：盤碗藤骨、杯柄袖和竹盤裙及鴨嘴固定飾對應穿身俗，實體戲服不改四肢；杯柄需為真袖而非離身環。；B A：男女各自杯柄袖及竹盤裙的強烈喜劇，真盤編牢、手腳可見。；C A：杯柄圓袖與盤邊藤裙對應穿盤習俗，真人保持四肢。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第四批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-13-02-male-front](02/male-front.webp)|B/B|A/A|1024×1536|303,408|`37472f59b16078af4891294f9ea003a12cae695fa2278eb33072e7a24725dbee`|
|女|[outfit-13-02-female-front](02/female-front.webp)|B/B|A/A|1024×1536|278,212|`739279b204897b4c22f67a06838ea54518d8baa22151300623394d1a66d843db`|

- Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側M3銀灰髮、鴨嘴黃帽、粉藍立領、青釉藤圍邊圓盤形背心、米白短袴黃襪青圓鞋清晰，杯柄以實袖上固定的外弧縫邊呈現而非浮空物；姿勢一手靠腰。帽頂低α觸邊但實體未裁，深淺底無明顯霧殘；袖外把手略偏裝飾性，仍明確表達共同盤杯趣裝。；獨審杯柄式外側袖形、藤編盤邊及軟釉盤碗衣體明確固定，手臂正常；黃鴨嘴帽與青圓鞋具喜劇性，手搭腰；M3完整。；原PNG 1,992,631 bytes、SHA-256 `b8c2531bb809d3a6f1ee1b8cfb71707263ec3c14e0f2496c5307c4fca5bf5138`；alpha≥8邊距[183, 0, 181, 27]。住宅03,10,37（58%／50%／93%，可見高度727px、bounds=[468, 439, 786, 1166]、無越界）。
  - 實際生成提示詞：One production-quality front-view full-body transparent RGBA fantasy RPG player sprite. Identity directly from the attached official player base: retain exactly face shape, grey-blue eyes, skin tone, adult age 18–20 and same body proportions. Refined semi-realistic Japanese fantasy painterly style, finely credible fabrics, natural soft lighting. Replace only outfit and adjust hair/pose as specified. Clear natural two arms and two legs, hands anatomically correct and visible. Entire head/hair/hat, body, fabric, hands, feet and shoe soles fully within portrait canvas; transparent empty margin ideally 2% long side on every boundary. True transparent alpha background only, no ground shadow, floor, glow, text, watermark, props, spirit or floating body. One centered single actor, complete front-facing garment unobscured, natural slight weight shift, clean original native resolution.
Souls academy general collector outfit 'Today I'm Wearing a Plate', absurd adorable handcrafted tea-set festival garment. M3 warm silver-grey pinkish hair visibly at forehead under a yellow fabric duck-bill cap whose tiny soft duck bill flicks backward. Powder-blue high collar inner shirt, celadon cloth vest curved like a squat shallow dish-bowl with firm woven bamboo/rattan round rim attached at garment waist and upper edges, curved C-handle sleeves like teacup handles but visibly solid wearable sleeves with human arms still inside and hands fully visible. Offwhite short breeches below knee, duck-yellow socks, celadon rounded soft shoes. Thin cotton, visible fine tiny woven bamboo holes, soft ceramic resin paint color with warm ivory and celadon, tiny yellow duck-beak bow. Fake ceramic stud and yellow round tassel. Fun exquisite craft, human face not animal or mascot. No detached handles, no literal hard ceramic bowl floating. The silhouette clearly resembles a squat tea bowl and curved sleeve arms. A jaunty yet natural front stance with one bent arm to show handle sleeve, one relaxed.
- female：生成側F3臉髮穩定、低辮鴨結、青釉帽、粉藍絎圓衣及明顯水平藤編盤裙、青短褲黃襪米白翹鞋皆到位，雙手伸開而完整、盤架固定不漂。頂部低α觸界但帽頂小圓釉珠實體可辨完整，需獨審再確認；深淺底清楚。；獨審藤盤裙骨橫向外展且有腰腹固定點，黃結青釉帽、短袴與翹鞋忠實；雙手自然外放，F3長辮與人物辨識清楚。；原PNG 1,862,547 bytes、SHA-256 `852c3531a43500423c552871822bd43a94613202f657435fce8f926ffed3e6ed`；alpha≥8邊距[117, 0, 120, 36]。住宅03,10,16,37（58%／50%／93%，可見高度727px、bounds=[437, 439, 818, 1166]、無越界）。
  - 實際生成提示詞：One production-quality front-view full-body transparent RGBA fantasy RPG player sprite. Identity directly from the attached official player base: retain exactly face shape, grey-blue eyes, skin tone, adult age 18–20 and same body proportions. Refined semi-realistic Japanese fantasy painterly style, finely credible fabrics, natural soft lighting. Replace only outfit and adjust hair/pose as specified. Clear natural two arms and two legs, hands anatomically correct and visible. Entire head/hair/hat, body, fabric, hands, feet and shoe soles fully within portrait canvas; transparent empty margin ideally 2% long side on every boundary. True transparent alpha background only, no ground shadow, floor, glow, text, watermark, props, spirit or floating body. One centered single actor, complete front-facing garment unobscured, natural slight weight shift, clean original native resolution.
Souls academy general collector outfit 'Today I'm Wearing a Plate', absurd adorable handcrafted tea-set festival garment. F3 long silver-lilac hair in low braid tucked behind, yellow duck-bill knot at braid, small round celadon cap. Ivory round neck fitted long sleeves, light powder-blue quilted overlay on torso in rounded soft bowl shapes, show a truly wide rigid shallow horizontal bamboo platter-shaped skirt frame extending around hips above knees like a real plate, attached securely and wearable, with pale celadon-glazed soft edge and visible woven rattan/ bamboo fine holes. The lower part is not a bell skirt: distinctly a shallow circular flat bamboo dish encircling hips. Under platter visibly celadon opaque short breeches, yellow socks and offwhite upturned-toe shoes. Tiny faux ceramic earrings and yellow round tassel. Warm baby yellow, powder blue, glazed celadon and cream. Human face, correct anatomy, no animal parts or floating items. Cheerful relaxed front stance, hands slightly away to display actual disc construction, one foot gently turned.

## 03｜進階造型

- 正式識別ID：`outfit-13-03`
- 正式名稱：不必穿得像人
- 一般／進階定位：進階・穿身會無形宴服
- 核心設計概念：從穿身會自由選擇衣著的玩心出發：一件不透明深色基底，外面覆有輕薄透紗，在膚色與身體輪廓均完整的前提下，布料上的顏色像兩件衣服彼此錯開又相合。整體可穿且正式，荒謬處是衣服好像替另一個身形也保留了位置。
- 學院特色及世界觀關聯：一§萬身之城的疏身生命及其獨立身分；§今天我想穿一片盤子出門、穿身會自由衣飾與晚餐，老釉坡薄岩。
- 文化、文明及時代方向：1920年代寬鬆宴會連身衣與當代透明疊染成衣，借流動絲紗而不模仿鬼魂或祭服。
- 整體服裝輪廓：雙重柔料的長褲連身宴裝／踝長寬襬連衣裙，手臂及足部自然；無腰環、不刻意收成窄腰。
- 主要配色：暗李紫、霧靛青、青瓷白；少量橘紅。
- 材質及服裝結構：厚縐絲、不透明棉絲裡布、雙層雪紡及低澤繡絲。
- 男女共同辨識元素：透明度只在深靛色實織物上的兩道大幅罩染，李紫與橘紅柔曲色塊位置有半個身形差，像兩位客人的衣服打了聲招呼；織料不離衣體。
- 男性完整造型設計：M3暖銀灰中短髮自然側梳、露耳；無帽，霧靛青斜領長袖連身褲裝，李紫不透明裡布與兩道透紗同縫於領肩褲縫，主色染到袖肘和褲腿正面，微收踝但明顯寬腿，冷灰絨面鞋、白色小滾邊。
- 女性完整造型設計：F3淡銀紫及腰髮以兩枚青白細夾輕束後垂，低圓領李紫不透明長洋裝，寬袖口兩色紗貼覆完整袖管，霧青瓷白的大柔曲線由領到裙襬收束為兩道同心色暈，鞋踝清楚露出，橘紅細縫面綴的靛青低跟包趾鞋。
- 髮型、頭飾、鞋靴及配件：橘色小衣扣與青瓷色髮夾；無盤、骨架、大型帽、吊牌及隨身道具。
- 特殊奇幻元素：半透只限實體服料，沒有消失的身體、魂魄、幽靈或漂浮人物。
- 母體辨識保護及生成注意事項：固定M3/F3母體臉、瞳、膚、髮、年齡與比例、原有人體完整，雙手空手放鬆與足底完整；女髮整理至背後，紗不遮臉。
- 與同院及跨院造型的差異化要求：厚縐絲、不透明裡布與雙層雪紡形成連身寬腿褲／踝長柔曲裙的正式色暈宴裝；01麻布圓環領方筒偏日常，02竹藤盤骨及杯柄袖是器皿奇服，不沿用硬質腰盤。

- 本輪裁決及文字終驗：P4；來源 current；全校裁決：保留真正可見的衣體特色與收藏用途，不能只為比例更換。三組具體理由見下方，對應同院其餘重創方向形成差異；全校終驗 B：A B：男女深色實底與錯位紗色暈覆全身支持另一身形座位，個別高級但同院02盤衣已改，差異欄稱雨罩失效。；B B：雙形錯暈有想像但實體廓型靠1920晚裝；此類可少量保留，差異欄02老傘套完全舊版。；C A：不透明底兩層色暈覆全身，男闊腿連體宴裝非通常西裝；差異舊02傘套需修。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第四批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-13-03-male-front](03/male-front.webp)|A/A|A/A|1024×1536|227,352|`3e95a6c57853ba188576f1faf591f54c32280ed4112b5f4ccad5defb6bb8512f`|
|女|[outfit-13-03-female-front](03/female-front.webp)|A/A|A/A|1024×1536|270,316|`2fd4d35142418dbb2c094cbad27c23aeff50d53eb44a6f6ff039239b12fb7202`|

- Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側M3原五官銀灰短髮，深靛李紫斜領一體寬腿收踝宴裝，青白橘紅異向覆紗色暈連肩袖及褲腿，無腰環、非長袍和幽靈；冷灰鞋白滾邊，雙手及透明輪廓清楚。；獨審寬腿連身衣不透明李紫基底，橘紅青白雙重曲色紗貼覆袖腿如錯身，無漂浮假肢或框架；M3身分保持、手足完整。；原PNG 1,751,911 bytes、SHA-256 `2d31135a3a6c9e000582a63cf29ed2b8399470772cfb3d4890f85b718019fe30`；alpha≥8邊距[230, 12, 252, 14]。住宅03,10,37（58%／50%／93%，可見高度729px、bounds=[496, 437, 758, 1166]、無越界）。
  - 實際生成提示詞：One production-quality front-view full-body transparent RGBA fantasy RPG player sprite. Identity directly from the attached official player base: retain exactly face shape, grey-blue eyes, skin tone, adult age 18–20 and same body proportions. Refined semi-realistic Japanese fantasy painterly style, finely credible fabrics, natural soft lighting. Replace only outfit and adjust hair/pose as specified. Clear natural two arms and two legs, hands anatomically correct and visible. Entire head/hair/hat, body, fabric, hands, feet and shoe soles fully within portrait canvas; transparent empty margin ideally 2% long side on every boundary. True transparent alpha background only, no ground shadow, floor, glow, text, watermark, props, spirit or floating body. One centered single actor, complete front-facing garment unobscured, natural slight weight shift, clean original native resolution.
Souls academy advanced collector outfit 'No Need to Dress Like a Person', shapeless guest banquet ensemble inspired by loose 1920s jumpsuit and contemporary transparent overlay dyeing. Authentic soft physically sewn silk garment: slate mist-indigo diagonal neckline long-sleeved wide-legged one-piece evening jumpsuit, rich dark plum opaque crepe and cotton silk lining that completely covers body. Above opaque base, two sewn-in translucent chiffon layers at neckline/shoulder/sleeve/trouser seam, broad curving offset dyed panel shapes of plum-purple and a little orange-red with pale porcelain celadon, as though two offset silhouettes on one flowing fabric garment. The overlapping gradients/organic shapes are visibly different from ordinary patterned cloth and offset by half a body, but material attached to body and opaque base remains. Broad legs taper gently at ankles, grey suede shoes with small white piping. No belt, no rigid hoops or armor, no robes, no jacket over pants, no external or ghostlike vapor, transparent only within textile over opaque body, clean outer alpha. M3 hair swept gently sideways exposing ears, no hat, simple orange small garment closure. Comfortable sophisticated natural stance with hands relaxed down and offset, distinct high-grade craftsmanship rather than ornamental excess.
- female：生成側F3銀紫長髮兩側青白細夾、李紫低圓領不透明踝長寬襬洋裝、霧靛與青白橘紅錯位大色暈紗覆實袖及裙面，柔料宴服構造忠實，不作幽靈、硬腰盤或甲衣；雙手清楚、鞋踝可見，深淺底透明邊正常。；獨審李紫長裙、低圓領寬袖自然，兩道透紗曲色覆實體內衣而非透人，半束長髮與青白細花夾靛青鞋符合核心；F3清楚且收藏價值強。；原PNG 1,932,624 bytes、SHA-256 `e150402c37c33b5044311193f0723c73604c1094186fb809db4af453c381eb69`；alpha≥8邊距[187, 19, 218, 17]。住宅03,10,37（58%／50%／93%，可見高度727px、bounds=[476, 439, 777, 1166]、無越界）。
  - 實際生成提示詞：One production-quality front-view full-body transparent RGBA fantasy RPG player sprite. Identity directly from the attached official player base: retain exactly face shape, grey-blue eyes, skin tone, adult age 18–20 and same body proportions. Refined semi-realistic Japanese fantasy painterly style, finely credible fabrics, natural soft lighting. Replace only outfit and adjust hair/pose as specified. Clear natural two arms and two legs, hands anatomically correct and visible. Entire head/hair/hat, body, fabric, hands, feet and shoe soles fully within portrait canvas; transparent empty margin ideally 2% long side on every boundary. True transparent alpha background only, no ground shadow, floor, glow, text, watermark, props, spirit or floating body. One centered single actor, complete front-facing garment unobscured, natural slight weight shift, clean original native resolution.
Souls academy advanced collector outfit 'No Need to Dress Like a Person', shapeless guest banquet ensemble inspired by 1920s loose eveningwear and contemporary layered sheer dyeing. F3 pale silver-lilac waist-long hair lightly secured behind with two tiny pale celadon-white hair clips; full face visible, no hat. Deep opaque plum ankle-length continuous loose dress with low rounded neckline, authentic wide sleeves and broad skirt flowing without cinched waist. Two broad curving semi-transparent silk chiffon sheath layers sewn onto complete opaque plum/indigo thick crepe base, mist indigo and pale porcelain-celadon white sweep from neckline to hem into two large offset concentric dye halos and a narrow orange-red accent, like two overlapping guest garments. Keep layers as sewn physical textile against opaque body, no spirit, no floating fabric and no body transparency. Clear ankles and closed toe indigo low heels with orange red tiny seam details. No hoop, large hard accessories, belt, costume armor, separate outer cloak. Sophisticated flowing 1920's fantasy banquet silhouette. Gentle natural frontal stance with hands relaxed and slight weight shift; hands and footwear complete.


## 生成者原始紀錄

# 13 靈魂學院生成自檢

母體：正式M3/F3透明WebP無損解碼直接參照，六張分開同時送內建ImageGen。2026-12-26T04:58:58.140Z 至 2026-12-26T05:04:18.194711+00:00；6首生、0局修、0重製、0失敗；A3/B3。均1024×1536透明PNG，實看深淺底、母體與衣裝。帽頂狹窄皆實看，非實體裁切。

## 01 male

返回 2026-12-26T04:59:51.066Z，首／終自評 B/B：M3銀灰髮藍眼，藍圓巾、紅方罩衣左右不等袖、三大小圓環領與織帶結、白半長褲、紅足袋及藍軟鞋俱全，獨立雙手及衣口可信；深淺底輪廓清楚。帽頂α≥8僅2px，實體仍完整，非硬性退件。

實際提示詞：One production-quality front-view full-body transparent RGBA fantasy RPG player sprite. Identity directly from the attached official player base: retain exactly face shape, grey-blue eyes, skin tone, adult age 18–20 and same body proportions. Refined semi-realistic Japanese fantasy painterly style, finely credible fabrics, natural soft lighting. Replace only outfit and adjust hair/pose as specified. Clear natural two arms and two legs, hands anatomically correct and visible. Entire head/hair/hat, body, fabric, hands, feet and shoe soles fully within portrait canvas; transparent empty margin ideally 2% long side on every boundary. True transparent alpha background only, no ground shadow, floor, glow, text, watermark, props, spirit or floating body. One centered single actor, complete front-facing garment unobscured, natural slight weight shift, clean original native resolution.
Souls academy general collector outfit 'Three Doors Guest's Cloth Roll', a fictional folk garment for a city of differently shaped beings. Original design features three different-sized cloth entrances integrated at chest/neck/shoulder edges, visible overlapping white circular textile collar loops with small ceramic rings, and separable sleeve pieces connected by woven fabric ties. Warm silver-gray slightly pink short hair exposed under blue circular headscarf. Wide jujube-red square-cut dense linen pullover with very visibly asymmetric sleeve construction: wearer's left large square drape sleeve, right smaller sleeve attached at side of shoulder by woven loop opening. Rice white half-long breeches (below knee), red linen foot wraps, porcelain-blue soft shoes. One small divided woven cloth pouch attached at hip. Show rounded textile ring openings that are functional garment seams, never add extra limb openings within flesh or extra limbs. Matte linen, soft woven ties, pottery loops; folk guest dress, not armor, no priest robe. Natural front posture with larger sleeve held a little away from body, other arm relaxed.



## 01 female

返回 2026-12-26T05:01:32.524Z，首／終自評 A/A：F3五官、冷銀紫後束長髮辨識穩定，米陶白圓領罩服及胸肩陶環、棗紅獨立寬袖、白袖環、藍方筒寬褲、紅布鞋與織袋均可讀；深淺底手足、輪廓完整、無明顯背景殘留。

實際提示詞：One production-quality front-view full-body transparent RGBA fantasy RPG player sprite. Identity directly from the attached official player base: retain exactly face shape, grey-blue eyes, skin tone, adult age 18–20 and same body proportions. Refined semi-realistic Japanese fantasy painterly style, finely credible fabrics, natural soft lighting. Replace only outfit and adjust hair/pose as specified. Clear natural two arms and two legs, hands anatomically correct and visible. Entire head/hair/hat, body, fabric, hands, feet and shoe soles fully within portrait canvas; transparent empty margin ideally 2% long side on every boundary. True transparent alpha background only, no ground shadow, floor, glow, text, watermark, props, spirit or floating body. One centered single actor, complete front-facing garment unobscured, natural slight weight shift, clean original native resolution.
Souls academy general collector outfit 'Three Doors Guest's Cloth Roll', fictional folk wearable cloth roll for a city of differently shaped beings. F3 long silver-lilac hair arranged behind shoulders and secured by a woven loop with fine ties, face visible. Rice-pottery ivory round-collar woven overlay top to waist, clearly integrated red jujube wide modular sleeves attached at shoulders with pale ring-mouth fabric bands, three differently sized garment entrance/collar rings integrated at neck/chest/shoulder, modest ceramic collar ring. Porcelain-blue square tube wide-leg ankle length trousers, white circular sleeve cuffs, simple red cloth shoes with wrapped linen edge. Small divided cloth pouch. Broad square-cut folk garment, visible textile roll layers and ring closures, NOT generic robe, modern blouse/suit or ceremonial armor. Dense linen, soft woven fabric ties, small ceramic ring hardware. Keep correct human anatomy. Natural stance with one forearm slightly relaxed away from torso to reveal modular sleeve joins.



## 02 male

返回 2026-12-26T05:02:25.375Z，首／終自評 B/B：M3銀灰髮、鴨嘴黃帽、粉藍立領、青釉藤圍邊圓盤形背心、米白短袴黃襪青圓鞋清晰，杯柄以實袖上固定的外弧縫邊呈現而非浮空物；姿勢一手靠腰。帽頂低α觸邊但實體未裁，深淺底無明顯霧殘；袖外把手略偏裝飾性，仍明確表達共同盤杯趣裝。

實際提示詞：One production-quality front-view full-body transparent RGBA fantasy RPG player sprite. Identity directly from the attached official player base: retain exactly face shape, grey-blue eyes, skin tone, adult age 18–20 and same body proportions. Refined semi-realistic Japanese fantasy painterly style, finely credible fabrics, natural soft lighting. Replace only outfit and adjust hair/pose as specified. Clear natural two arms and two legs, hands anatomically correct and visible. Entire head/hair/hat, body, fabric, hands, feet and shoe soles fully within portrait canvas; transparent empty margin ideally 2% long side on every boundary. True transparent alpha background only, no ground shadow, floor, glow, text, watermark, props, spirit or floating body. One centered single actor, complete front-facing garment unobscured, natural slight weight shift, clean original native resolution.
Souls academy general collector outfit 'Today I'm Wearing a Plate', absurd adorable handcrafted tea-set festival garment. M3 warm silver-grey pinkish hair visibly at forehead under a yellow fabric duck-bill cap whose tiny soft duck bill flicks backward. Powder-blue high collar inner shirt, celadon cloth vest curved like a squat shallow dish-bowl with firm woven bamboo/rattan round rim attached at garment waist and upper edges, curved C-handle sleeves like teacup handles but visibly solid wearable sleeves with human arms still inside and hands fully visible. Offwhite short breeches below knee, duck-yellow socks, celadon rounded soft shoes. Thin cotton, visible fine tiny woven bamboo holes, soft ceramic resin paint color with warm ivory and celadon, tiny yellow duck-beak bow. Fake ceramic stud and yellow round tassel. Fun exquisite craft, human face not animal or mascot. No detached handles, no literal hard ceramic bowl floating. The silhouette clearly resembles a squat tea bowl and curved sleeve arms. A jaunty yet natural front stance with one bent arm to show handle sleeve, one relaxed.



## 02 female

返回 2026-12-26T05:00:38.036Z，首／終自評 B/B：F3臉髮穩定、低辮鴨結、青釉帽、粉藍絎圓衣及明顯水平藤編盤裙、青短褲黃襪米白翹鞋皆到位，雙手伸開而完整、盤架固定不漂。頂部低α觸界但帽頂小圓釉珠實體可辨完整，需獨審再確認；深淺底清楚。

實際提示詞：One production-quality front-view full-body transparent RGBA fantasy RPG player sprite. Identity directly from the attached official player base: retain exactly face shape, grey-blue eyes, skin tone, adult age 18–20 and same body proportions. Refined semi-realistic Japanese fantasy painterly style, finely credible fabrics, natural soft lighting. Replace only outfit and adjust hair/pose as specified. Clear natural two arms and two legs, hands anatomically correct and visible. Entire head/hair/hat, body, fabric, hands, feet and shoe soles fully within portrait canvas; transparent empty margin ideally 2% long side on every boundary. True transparent alpha background only, no ground shadow, floor, glow, text, watermark, props, spirit or floating body. One centered single actor, complete front-facing garment unobscured, natural slight weight shift, clean original native resolution.
Souls academy general collector outfit 'Today I'm Wearing a Plate', absurd adorable handcrafted tea-set festival garment. F3 long silver-lilac hair in low braid tucked behind, yellow duck-bill knot at braid, small round celadon cap. Ivory round neck fitted long sleeves, light powder-blue quilted overlay on torso in rounded soft bowl shapes, show a truly wide rigid shallow horizontal bamboo platter-shaped skirt frame extending around hips above knees like a real plate, attached securely and wearable, with pale celadon-glazed soft edge and visible woven rattan/ bamboo fine holes. The lower part is not a bell skirt: distinctly a shallow circular flat bamboo dish encircling hips. Under platter visibly celadon opaque short breeches, yellow socks and offwhite upturned-toe shoes. Tiny faux ceramic earrings and yellow round tassel. Warm baby yellow, powder blue, glazed celadon and cream. Human face, correct anatomy, no animal parts or floating items. Cheerful relaxed front stance, hands slightly away to display actual disc construction, one foot gently turned.



## 03 male

返回 2026-12-26T05:04:01.663Z，首／終自評 A/A：M3原五官銀灰短髮，深靛李紫斜領一體寬腿收踝宴裝，青白橘紅異向覆紗色暈連肩袖及褲腿，無腰環、非長袍和幽靈；冷灰鞋白滾邊，雙手及透明輪廓清楚。

實際提示詞：One production-quality front-view full-body transparent RGBA fantasy RPG player sprite. Identity directly from the attached official player base: retain exactly face shape, grey-blue eyes, skin tone, adult age 18–20 and same body proportions. Refined semi-realistic Japanese fantasy painterly style, finely credible fabrics, natural soft lighting. Replace only outfit and adjust hair/pose as specified. Clear natural two arms and two legs, hands anatomically correct and visible. Entire head/hair/hat, body, fabric, hands, feet and shoe soles fully within portrait canvas; transparent empty margin ideally 2% long side on every boundary. True transparent alpha background only, no ground shadow, floor, glow, text, watermark, props, spirit or floating body. One centered single actor, complete front-facing garment unobscured, natural slight weight shift, clean original native resolution.
Souls academy advanced collector outfit 'No Need to Dress Like a Person', shapeless guest banquet ensemble inspired by loose 1920s jumpsuit and contemporary transparent overlay dyeing. Authentic soft physically sewn silk garment: slate mist-indigo diagonal neckline long-sleeved wide-legged one-piece evening jumpsuit, rich dark plum opaque crepe and cotton silk lining that completely covers body. Above opaque base, two sewn-in translucent chiffon layers at neckline/shoulder/sleeve/trouser seam, broad curving offset dyed panel shapes of plum-purple and a little orange-red with pale porcelain celadon, as though two offset silhouettes on one flowing fabric garment. The overlapping gradients/organic shapes are visibly different from ordinary patterned cloth and offset by half a body, but material attached to body and opaque base remains. Broad legs taper gently at ankles, grey suede shoes with small white piping. No belt, no rigid hoops or armor, no robes, no jacket over pants, no external or ghostlike vapor, transparent only within textile over opaque body, clean outer alpha. M3 hair swept gently sideways exposing ears, no hat, simple orange small garment closure. Comfortable sophisticated natural stance with hands relaxed down and offset, distinct high-grade craftsmanship rather than ornamental excess.



## 03 female

返回 2026-12-26T05:03:13.657Z，首／終自評 A/A：F3銀紫長髮兩側青白細夾、李紫低圓領不透明踝長寬襬洋裝、霧靛與青白橘紅錯位大色暈紗覆實袖及裙面，柔料宴服構造忠實，不作幽靈、硬腰盤或甲衣；雙手清楚、鞋踝可見，深淺底透明邊正常。

實際提示詞：One production-quality front-view full-body transparent RGBA fantasy RPG player sprite. Identity directly from the attached official player base: retain exactly face shape, grey-blue eyes, skin tone, adult age 18–20 and same body proportions. Refined semi-realistic Japanese fantasy painterly style, finely credible fabrics, natural soft lighting. Replace only outfit and adjust hair/pose as specified. Clear natural two arms and two legs, hands anatomically correct and visible. Entire head/hair/hat, body, fabric, hands, feet and shoe soles fully within portrait canvas; transparent empty margin ideally 2% long side on every boundary. True transparent alpha background only, no ground shadow, floor, glow, text, watermark, props, spirit or floating body. One centered single actor, complete front-facing garment unobscured, natural slight weight shift, clean original native resolution.
Souls academy advanced collector outfit 'No Need to Dress Like a Person', shapeless guest banquet ensemble inspired by 1920s loose eveningwear and contemporary layered sheer dyeing. F3 pale silver-lilac waist-long hair lightly secured behind with two tiny pale celadon-white hair clips; full face visible, no hat. Deep opaque plum ankle-length continuous loose dress with low rounded neckline, authentic wide sleeves and broad skirt flowing without cinched waist. Two broad curving semi-transparent silk chiffon sheath layers sewn onto complete opaque plum/indigo thick crepe base, mist indigo and pale porcelain-celadon white sweep from neckline to hem into two large offset concentric dye halos and a narrow orange-red accent, like two overlapping guest garments. Keep layers as sewn physical textile against opaque body, no spirit, no floating fabric and no body transparency. Clear ankles and closed toe indigo low heels with orange red tiny seam details. No hoop, large hard accessories, belt, costume armor, separate outer cloak. Sophisticated flowing 1920's fantasy banquet silhouette. Gentle natural frontal stance with hands relaxed and slight weight shift; hands and footwear complete.


## 獨立美術審查紀錄

獨立審查者B未參與生成且不讀自評，實看母體/代表NPC/封版設計/SOP、各張深淺底及必要原圖。共居三入口麻布、藤竹盤碗戲裝、雙層錯身疊染三衣體顯著區隔，男女同工藝而異輪廓；進階非外掛框或假肢，疊料在實體基衣上。首/終A6。
- 01 male: A，白色不同大小環口、紅方罩衣與左右異袖構造清楚；瓷藍頭巾、米陶短褲與紅足袋符合封版，M3比例及臉穩定。
- 01 female: A，圓領、肩環、胸環與袖口呈多種入口，棗紅分體寬袖、藍方筒褲與紅布鞋完整；F3長髮、臉和人體自然。
- 02 male: A，杯柄式外側袖形、藤編盤邊及軟釉盤碗衣體明確固定，手臂正常；黃鴨嘴帽與青圓鞋具喜劇性，手搭腰；M3完整。
- 02 female: A，藤盤裙骨橫向外展且有腰腹固定點，黃結青釉帽、短袴與翹鞋忠實；雙手自然外放，F3長辮與人物辨識清楚。
- 03 male: A，寬腿連身衣不透明李紫基底，橘紅青白雙重曲色紗貼覆袖腿如錯身，無漂浮假肢或框架；M3身分保持、手足完整。
- 03 female: A，李紫長裙、低圓領寬袖自然，兩道透紗曲色覆實體內衣而非透人，半束長髮與青白細花夾靛青鞋符合核心；F3清楚且收藏價值強。
## 住宅合成與正式技術驗收

主協調者實看03／10共12圖及16號02女、37號02和03男女5張追加。02女橫盤藤裙在暖光與玻璃宅完全展示，鞋與人體比例自然；男杯柄外構件與手臂分離清楚，03紗層衣面色差在深淺背景均可辨。六組原PNG與Q95雙底實看無新增殘色、異常光暈或外緣斷裂；Alpha逐像素完全一致。17張全部合格，非實機。


## 院別統計

首生6、局修0、重製0、工具失敗0；初次自檢A3/B3/C0/D0、最終自檢A3/B3/C0/D0；獨立初審A6/B0/C0/D0、終審A6/B0/C0/D0。原PNG 11,576,584 bytes，WebP 1,674,522 bytes；12張基本住宅合成加5張追加，共17。生成單元實際起止2026-12-26T04:58:58.140Z～2026-12-26T05:04:18.194711+00:00，其餘時間見上述原始紀錄及整批統整。平行工作不加總為牆鐘。六張合格正式匯入；ChatGPT外部A、使用者2026-12-26 13:31:07正式接受、不補修。


### 方案B造型改善｜13-01-female

- 候選：OpenAI ImageGen，獨立於原圖及母體直接參考。
- 新舊獨立判斷：B，保留原圖。新圖正面頸肩更清晰但長髮仍沿右後側落，未見可讀的中央織環後尾結構，紅織環被放大並外張得近似耳環；實質髮型差異與預期不足，保留原圖。
- 生成紀錄：{"prompt": "Localized hairstyle edit of first image (approved sprite); second is F3 identity reference ONLY. Preserve EXACT face, silver lavender color, age, grey-blue eyes, proportions, pose, hand anatomy, red folded wide sleeves, round cream woven vest, ceramic circular collar and chest ring, ring on each shoulder, knots with tassels, hip pouch, blue ankle-length wide pants and red shoes, same fabric colors and textures. ONLY change long hair: keep both original red woven loop ornaments beside ears, collect long hair through a small soft woven loop behind the nape and make a single low center rear long tail falling down to waist behind shoulders. Let a restrained long tail edge be visible beyond body so length established; clear the ring on each shoulder and upper chest. Not metal tiara, no added crown or new accessories, no cuts, no new clothes. True RGBA transparency, no shadows or colored background, keep native portrait aspect 2:3, full figure head to foot, same styling and rendering.", "start": "2026-12-26T10:40:31.200Z", "end": "2026-12-26T10:41:18.342Z", "calls": 1, "initial": 1, "local_repairs": 0, "regenerations": 0, "tool_failures": 0, "self_review": "實看：兩鬢紅織環完整保留，頸後銀髮收窄，肩環清楚；長髮仍由右後袖邊露出，中央織環收束多被頸領遮住。衣服、包、鞋及比例保留，衣料紋理略有重繪。是否明確勝出需獨審。"}
