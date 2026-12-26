# 38 武術學院｜三款造型美術規劃及生產紀錄

**第六批正式量產：38院三款6／6內部美術及技術驗收合格、正式匯入，已獲ChatGPT外部A及使用者正式結案。** 封版名稱和核心設計不變。

來源：[唯一正式學院完整創作稿](../../../world/academies/38-武術學院/完整創作稿.md)；[造型共同規範](../README.md)、[配置索引](../outfit-index.json)、[玩家母體](../00/README.md)及[全校橫向研究](../../../research/art/全校120款造型橫向美術研究.md)。本文件管理本院三主題設計與生產，不重複共同規則或另建平行索引。預定圖不等於可用素材；正式可用資料以[素材主表](../../manifest.json)為準。

## 01｜一般造型

- 正式識別ID：`outfit-38-01`
- 正式名稱：借一步給我
- 一般／進階定位：一般・峽谷武者旅衣
- 核心設計概念：搭手城的日常搬運與修袖習俗，讓服裝有可實際活動的寬肩和短重裙，武者不是登山客也不是制服學徒。
- 學院特色及世界觀關聯：一萬把峽借手、靠扶面、搭手城居民修補衣袖、38D回勢結帶
- 文化、文明及時代方向：南亞古武者與原創峽谷衣制，寬布長帶環腰成多繞布結，膝間收布便於跨步，兩端袖帶交接到護腕
- 整體服裝輪廓：大肩袖、腰布成厚折、膝褲兩側放量
- 主要配色：土紅、茶黑、白麻、青綠
- 材質及服裝結構：麻、靛染棉、軟皮
- 男女共同辨識元素：掌形布扣以長帶實縫在兩手衣袖，腰布叠面對應連續借手
- 男性完整造型設計：男銀灰髮梳鬆，白色窄綠頭繩，茶黑泡袖交襟衣、土赭雙幅腰繞布，膝褲大褶、青綠纏小腿和棕繫革鞋
- 女性完整造型設計：女長髮高馬尾繫白繩垂背，土紅無袖交襟衣搭茶黑臂套和白長袖帶，青綠雙幅廣腿裹褲、腰繞白粗帶、低筒棕布靴
- 髮型、頭飾、鞋靴及配件：掌形刺布扣、短繩髮飾
- 特殊奇幻元素：袖帶無加力或連招效果
- 母體辨識保護及生成注意事項：M3暖銀灰微粉中短髮、F3淡銀紫及腰長髮，固定原五官灰藍瞳膚色人類骨相與身體比例，18–20歲觀感，全身自然正面。
- 與同院及跨院造型的差異化要求：較02斜紋棉短交襟、簡潔束腰的晨練衣有更大的肩袖、厚腰褶與裹腿布量；又不同03錘鐵厚札甲與厚方肩，為峽谷行步武者的柔布麻棉旅衣。

- 本輪裁決及文字終驗：P1；來源 new-A-38-01；以厚腰繞幅和連接臂帶構成峽谷借手的居民武者，胸臂及裙褲構造男女不同；非現代運動登山，也避免與38-03共用東亞札甲文明外形；全校終驗 A：A A：南亞武者多重腰纏布、寬布膝褶及袖帶真縫接，男女不同剪裁呼應借手。；B A：武者袖帶、腰裹及膝褲兩版完整而非登山工裝，借手文明實質穿法。；C A：南亞寬布繞腰及大膝褲、女臂套長袖帶，武術實際穿法。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第六批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-38-01-male-front](01/male-front.webp)|A/A|A/A|1024×1536|308,652|`81fbb3cc998ae2b46bb7321a4ae02fcf82be2e02855fb2de681da2ec0635465f`|
|女|[outfit-38-01-female-front](01/female-front.webp)|B/B|A/A|1024×1536|289,002|`35f51fb2b29078896f8eaf00c61e0c8c8c914ea7bbaaa34e1cac3177d6606f6d`|

- Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側M3原短暖銀髮與灰藍瞳，窄白綠頭繩、茶黑交襟泡袖及紅長繫袖帶、厚土赭雙幅腰繞布及米白膝褶褲、青綠纏腿棕鞋完整。左手腰邊自然，掌形軟護扣/雙側帶可見，雙底透明完整無殘影。；獨審茶黑泡袖交襟、土赭雙腰布、大褶膝褲、青綠纏腿與棕鞋，實縫袖帶與頭繩，M3扶腰活動感清楚。；原PNG 2,030,264 bytes、SHA-256 `f7cf9c4e999d3861dbaf7edfca0da8f95f0355f930acc176a630542610957869`；alpha≥8邊距[183, 12, 228, 16]。住宅03,10（58%／50%／93%，可見高度727px、bounds=[479, 439, 775, 1166]、無越界）。
  - 實際生成提示詞：One polished full body game avatar in a NEW OUTFIT directly reference attached locked character. Retain exactly same face, original gray-blue eyes, facial bone structure, skin tone and original hair base hue, 18–20 young adult, original 7–7.5-head proportions, refined semi-realistic Japanese fantasy illustration and lifelike material texture. Entire mostly front-facing natural standing, no fighting poses. TRUE transparent background, no solid background, no cast shadow, no aura, no UI/text, no weapons or objects held. Native portrait 1024x1536, with transparent margins at least 2% top/bottom, headwear, hair, feet, fingers and widest cloth visible. Anatomically accurate relaxed hands, body silhouette. South Asian ancient martial-inspired original canyon travelers' daily cloth attire, not armored combat outfit, not Japanese gi. M3 original warm silver grey short hair loosely arranged, narrow white head cord with green detail. Deep tea-black loose PUFF SLEEVE crossover tunic with large shoulders and draped generous sleeves, heavy doubled broad earthy rust-red waist cloth wrapping multiple times and tied with visible thick folds, broad loose pleated knee trousers, jade-green cloth wrapping lower calves, brown tied leather shoes. White linen and deep tea-black indigo cotton, earth red and green. Two long genuine sewn sleeve straps touching wrist guard and stitched palm-shaped cloth fastening, no hand symbols on armor, no glows. True wrapped belt construction and cloth volume. Easy poised stance with one forearm bent slightly and opposite empty hand down, no fighting stance.
- female：生成側F3原五官瞳膚銀紫髮一致，白繩高後馬尾、土紅無袖交襟、茶黑臂套白長繫袖帶及掌形扣、青綠廣裹褲、白粗帶多折與棕布低靴齊。衣袖帶及腰幅具南亞布制，非戰鬥姿勢；高alpha髮頂9px仍完整，深淺底清楚。；獨審土紅無袖交襟、茶黑臂套白帶、青綠廣腿裹褲與粗白腰帶、棕靴，F3高馬尾保身分。；原PNG 1,946,018 bytes、SHA-256 `8c3a08910a6d026c538c1f2432f31da3e737144bf30574367920defe8cfb8316`；alpha≥8邊距[245, 6, 279, 12]。住宅03,10（58%／50%／93%，可見高度728px、bounds=[507, 438, 747, 1166]、無越界）。
  - 實際生成提示詞：One polished full body game avatar in a NEW OUTFIT directly reference attached locked character. Retain exactly same face, original gray-blue eyes, facial bone structure, skin tone and original hair base hue, 18–20 young adult, original 7–7.5-head proportions, refined semi-realistic Japanese fantasy illustration and lifelike material texture. Entire mostly front-facing natural standing, no fighting poses. TRUE transparent background, no solid background, no cast shadow, no aura, no UI/text, no weapons or objects held. Native portrait 1024x1536, with transparent margins at least 2% top/bottom, headwear, hair, feet, fingers and widest cloth visible. Anatomically accurate relaxed hands, body silhouette. South Asian-inspired canyon traveler warrior everyday cloth attire, not an armored combat costume. F3 pale silver-lavender waist-length hair gathered into HIGH PONYTAIL (not braid) tied using narrow white cord, long tail running down back. Sleeveless earthy rust red crossover tunic, tea-black arm socks/sleeves and long white linen sleeve straps wrapping down to wrist; stitched palm-shaped cloth fasteners. Broad jade-green two wide wrapped trouser legs, layered thick white coarse cloth waist wrap, brown low soft cloth boots. White linen, indigenous soft leather and indigo cotton, shoulder/waist generous volume but same body. Casual stable standing with one foot loosely ahead and hands relaxed at differing heights, no martial pose. Full original face and ponytail, hands and ankle wraps fully visible.

## 02｜一般造型

- 正式識別ID：`outfit-38-02`
- 正式名稱：岩邊稽古服
- 一般／進階定位：一般・輕武術時裝
- 核心設計概念：將崖壁長欄和斜站生活轉成貼身布帶。腰束兩端短而對稱地固定，膝縫一側順斜襟角度；有武術意象但不替玩家加任何副武器或指定戰鬥姿勢。
- 學院特色及世界觀關聯：伸臂赤峽、搭手半步
- 文化、文明及時代方向：昭和初期日本武道練習便裝
- 整體服裝輪廓：交襟束腰
- 主要配色：深青、淺石灰、赤
- 材質及服裝結構：厚斜紋棉與受力處縫帶
- 男女共同辨識元素：短交襟與斜向膝壓紋
- 男性完整造型設計：銀短髮露額、深青短交襟練習衣、石灰窄長褲、赤束腰、軟底包足鞋
- 女性完整造型設計：長髮背束、石灰短交襟上衣、赤腰封、深青寬裙褲與青軟底鞋
- 髮型、頭飾、鞋靴及配件：小布腕帶
- 特殊奇幻元素：不新增攻擊或借力
- 母體辨識保護及生成注意事項：灰藍眼五官固定
- 與同院及跨院造型的差異化要求：01以麻棉大肩袖和厚腰褶為峽谷旅衣，03以錘鐵和粗皮厚方肩、完整腿甲為傳奇珍品；本款斜紋棉短交襟、赤束腰與軟底鞋呈俐落晨間練習時裝。

- 本輪裁決及文字終驗：P3；來源 old-C-38-02；真正武藝布衣結法與生活情境，降低20世紀普通運動衣集中；其餘38-01及03須另選不同文明的整身衣制，非把全院鎖日本；全校終驗 B：A B：昭和交襟短練衣束腰、女裙褲與男窄褲可視，目前與38-01交襟區別在狹身尺寸；差異欄早餐便服已舊。；B B：標準練習交襟束腰可作休閒，兩版有武道氣質；差異欄早餐便服已舊。；C B：昭和短交襟束腰及斜膝縫可辨武術，但院別印象普通，差異欄早餐便服錯誤。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第六批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-38-02-male-front](02/male-front.webp)|A/A|A/A|1024×1536|224,042|`c04756d3fcc7c3dd3b0f08c45fdf36db1714d24015a80f0e0d38bf6c3f340a03`|
|女|[outfit-38-02-female-front](02/female-front.webp)|B/B|A/A|1024×1536|220,360|`98775585e1c3e20dfb4f1b45e3c966f5d5ff08b668af5fd4481dfcb8d6f712d5`|

- Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側M3原暖銀灰髮、五官與瞳膚穩定。深青短交襟厚斜紋棉、赤束腰短端、淺灰窄褲一側斜膝壓紋、深青軟包足鞋與布腕帶清晰，單手叉腰為普通自然姿勢而非戰鬥。透明深淺底無異常，手足完整。；獨審深青短交襟、赤束腰、灰窄褲斜向膝縫及軟包鞋，拳術便服簡潔合理，手扶腰未遮核心。；原PNG 1,762,598 bytes、SHA-256 `6173b4aac54b4063b321f019f621eeabfccfbe779d13281da9aebb71c38ee3ec`；alpha≥8邊距[215, 12, 280, 27]。住宅03,10（58%／50%／93%，可見高度727px、bounds=[498, 439, 755, 1166]、無越界）。
  - 實際生成提示詞：One polished full body game avatar in a NEW OUTFIT directly reference attached locked character. Retain exactly same face, original gray-blue eyes, facial bone structure, skin tone and original hair base hue, 18–20 young adult, original 7–7.5-head proportions, refined semi-realistic Japanese fantasy illustration and lifelike material texture. Entire mostly front-facing natural standing, no fighting poses. TRUE transparent background, no solid background, no cast shadow, no aura, no UI/text, no weapons or objects held. Native portrait 1024x1536, with transparent margins at least 2% top/bottom, headwear, hair, feet, fingers and widest cloth visible. Anatomically accurate relaxed hands, body silhouette. Early Showa-period Japanese martial arts practice leisure attire. M3 warm silver-grey short hair loosely brushed exposing forehead, exact face. Deep teal short crossover practice gi jacket of thick diagonal twill cotton, relatively slim practical cut contrasting bulky outfit. Short symmetric red fabric belt ends tied neat. Light stone-gray slim straight trousers down to ankle, strong visible diagonal stitched reinforced line at one knee following crossover angle. Soft black or teal fabric enclosed foot shoes with flat flexible soles, small simple cloth wristband. No rank, emblems, weapons or martial pose; relaxed naturally one elbow bent near hip while other hangs, fingers visible. Excellent real fabric construction, crisp seams.
- female：生成側F3原面貌瞳膚及銀紫髮不變，封版背束髮轉為高盤髮的合理練習衣整理。石灰短交襟斜紋棉、赤束腰兩端近等長、深青分腿寬裙褲與斜膝縫、青軟底鞋、布腕帶，完整而無武器。高alpha髮頂9px但未切，深淺底和雙手腳正常。；獨審石灰短交襟、赤腰、青寬褲與青軟鞋，F3新盤髮不變臉，與男共享訓練衣但褲幅差異獨立。；原PNG 1,726,225 bytes、SHA-256 `c6a69bf5c008ef18a54a9586f917c75bf2be543639081ada9d19685b5f99a6f0`；alpha≥8邊距[230, 6, 276, 12]。住宅03,10（58%／50%／93%，可見高度728px、bounds=[503, 438, 751, 1166]、無越界）。
  - 實際生成提示詞：One polished full body game avatar in a NEW OUTFIT directly reference attached locked character. Retain exactly same face, original gray-blue eyes, facial bone structure, skin tone and original hair base hue, 18–20 young adult, original 7–7.5-head proportions, refined semi-realistic Japanese fantasy illustration and lifelike material texture. Entire mostly front-facing natural standing, no fighting poses. TRUE transparent background, no solid background, no cast shadow, no aura, no UI/text, no weapons or objects held. Native portrait 1024x1536, with transparent margins at least 2% top/bottom, headwear, hair, feet, fingers and widest cloth visible. Anatomically accurate relaxed hands, body silhouette. Early Showa Japanese martial arts practice leisure attire. F3 original pale silver-violet waist-length hair gathered entirely behind into comfortable HIGH BUN / rolled long-hair knot (full long length implied by thick updo, no short haircut) to support simple practice, free face. Short stone-gray crossover cotton twill jacket and short symmetric red sash ends secured neat, deep teal broad skirt-trousers (TWO distinct trouser legs with wide flowing fabric, not single skirt) with visible diagonal knee seam, deep teal soft flat enclosed shoes, small simple wrist cloth band. Unarmored crisp lightweight everyday martial attire. Pose gentle natural weight shift with relaxed asymmetrical empty hands, no fight pose, preserve silhouette fully.

## 03｜進階造型

- 正式識別ID：`outfit-38-03`
- 正式名稱：赤峽百札甲
- 一般／進階定位：進階・傳奇武者
- 核心設計概念：把三個支點連續承力的意象化作真正依次疊接的護甲，像傳說武者站著而不是生長額外手臂。
- 學院特色及世界觀關聯：§1萬把峽應架岩、靠三點承托；§4四式重手、回勢結帶。
- 文化、文明及時代方向：東亞古代重裝與原創峽壁甲：厚札片縱列繫於皮底，肘膝用連接多段厚軟皮，肩上較大甲片向下連續。
- 整體服裝輪廓：低額開面冠盔、厚方肩、甲身和腿甲組成梯形整體。
- 主要配色：黝紫、赤泥、槍灰銀、玉青。
- 材質及服裝結構：錘鐵、粗皮、赤土染錦。
- 男女共同辨識元素：胸肩腿的甲片正反不同受力面，三層之間各有兩道貫通穿繩。
- 男性完整造型設計：M3開面冠低簷露暖灰鬢髮，赤泥厚衣下有深紫札胸甲、槍銀厚方肩到臂鎧，膝長四幅腿甲裙配玉青束腳褲、雙脛疊扣及銀黑短靴。
- 女性完整造型設計：F3銀紫高辮穿出開面冠後，赤泥窄高領底衣，黝紫札甲前後真正扣成全胸、玉青大圓肩及厚臂甲，腰下兩個完整長甲腿筒加赤泥內褲，露厚護膝與尖銀靴。
- 髮型、頭飾、鞋靴及配件：拇指處有細皮護套但手完整，無兵刃。
- 特殊奇幻元素：無承接加成、額外肢體。
- 母體辨識保護及生成注意事項：保持原母體髮眼臉膚比例，甲為外部。
- 與同院及跨院造型的差異化要求：不同01麻棉交襟厚腰折遠行衣、02斜紋棉短交襟輕練習衣，本款以開面冠盔、錘鐵札甲粗皮扣合胸身、厚肩臂甲和梯形長腿甲呈傳奇武者珍藏。

- 本輪裁決及文字終驗：P1；來源 new-B-38-03；選整體梯形厚札甲甲王，紫紅玉青色、實體方／圓肩與分段腿甲足以和37-03的青銅雙輪競技盔甲區隔；男四幅甲裙與女雙甲腿筒是真構造差異，而非只換顏色；全校終驗 B：A B：東亞重札甲三層貫繩、厚方肩腿甲筒俱足，但16-03亦東亞札甲；務必強調三點承架、16左右輕重而38對稱厚層。；B A：厚札甲三承力穿繩、全套肘膝腿筒及方肩東亞武者較其他鎧甲確有獨立形。；C A：東亞厚札甲肩、長甲腿筒穿繩，實質區別神話古銅甲與科機甲。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第六批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-38-03-male-front](03/male-front.webp)|B/B|B/B|1024×1536|370,450|`5fabde1b0dae319bfc9400296947b8bee070ff5f60548148b3bc152073c2879d`|
|女|[outfit-38-03-female-front](03/female-front.webp)|B/B|B/B|1024×1536|330,034|`4a91c6efee5e88983512feac2c5f4fcb9eb08eb24e166967f15e0f2f6af4f6e5`|

- Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側M3原面瞳膚髮露於低簷開面冠，赤泥厚底衣、深紫札甲胸身、槍銀厚方肩多段與臂鎧、三段受力層及雙穿繩、四幅獨立膝長甲裙、玉青束腳褲、雙脛扣銀黑靴、護拇指皮套與空手俱全。高alpha帽冠1px、足底3px，實看頂珠與完整鞋底均未切但邊距極窄，請獨審實圖確認；深淺底無殘影。；獨審開面低冠、深紫札胸、方肩多層槍灰鎧與四幅膝甲、青束褲、銀黑靴，鐵片穿繩受力清楚；冠頂1px、鞋底3px距邊仍完整（α≥128不觸邊），安全邊窄B。；原PNG 2,209,459 bytes、SHA-256 `279892349d09d31ceadbbc0089bb6b237ab2a8e6e0777293ac8d24fbb1ad4f39`；alpha≥8邊距[220, 1, 223, 1]。住宅03,10,16,37（58%／50%／93%，可見高度727px、bounds=[489, 439, 765, 1166]、無越界）。
  - 實際生成提示詞：One polished full body game avatar in a NEW OUTFIT directly reference attached locked character. Retain exactly same face, original gray-blue eyes, facial bone structure, skin tone and original hair base hue, 18–20 young adult, original 7–7.5-head proportions, refined semi-realistic Japanese fantasy illustration and lifelike material texture. Entire mostly front-facing natural standing, no fighting poses. TRUE transparent background, no solid background, no cast shadow, no aura, no UI/text, no weapons or objects held. Native portrait 1024x1536, with transparent margins at least 2% top/bottom, headwear, hair, feet, fingers and widest cloth visible. Anatomically accurate relaxed hands, body silhouette. Advanced collectible legendary East Asian historical heavyweight LAMELLAR ceremonial armor with canyon-engineering visual concept of THREE stacked and interlocking load-bearing layers, no weapons, no fighting pose. M3 warm silver hair visible at temples under compact LOW BRIM OPEN-FACED crowned helmet, no mask or visor hiding face. Thick reddish clay brocade underclothes, deep dusky purple rectangular overlapping lamellar metal rows over full chest attached to dark leather base through two visibly repeated cords in each of three successive rows. Large spear-silver square shoulders with sequential downward overlapping plates connected into heavy articulated arm guards, leather joints visible. Four genuinely separate knee-length plated skirt panels and jade green gathered trousers below, dual folded shin guards visibly strapped, black silver short boots. Strong symmetrical trapezoid silhouette, dark purple / reddish clay / gray silver / jade teal, hand hammered iron not shiny sci-fi metal. Small leather thumb guards leaving fingers and palms fully visible. Feet grounded, relaxed neutral full front pose, armor complete with full open helmet, shoes, no spear/sword or shield. No added body limbs, no damage or magical effects.
- female：生成側F3臉、灰藍瞳、淡銀紫高辮由低簷開面冠後出，赤泥高領底衣、黝紫札甲全胸三道橫帶／縫繩，玉青大圓肩層札、厚臂甲、兩完整獨立甲腿筒及厚護膝、尖銀靴，皮拇指護套清楚，無武器。低alpha髮緣觸頂，高alpha頂2px；實體髮絲頂端輪廓閉合未切，安全距很窄，請獨審確認；雙底透明及手足完整。；獨審高辮開面冠、黝紫扣合札胸與玉青圓肩、雙腿分離甲筒和赤泥內褲，膝與尖銀靴完整；冠頂2px距邊且未切，B安全邊。；原PNG 2,031,257 bytes、SHA-256 `bec57dd28977a8e2c94adbe1fc94d742c5142f74b9d610342e5c0253e6956862`；alpha≥8邊距[250, 0, 260, 11]。住宅03,10,16,37（58%／50%／93%，可見高度727px、bounds=[505, 439, 750, 1166]、無越界）。
  - 實際生成提示詞：One polished full body game avatar in a NEW OUTFIT directly reference attached locked character. Retain exactly same face, original gray-blue eyes, facial bone structure, skin tone and original hair base hue, 18–20 young adult, original 7–7.5-head proportions, refined semi-realistic Japanese fantasy illustration and lifelike material texture. Entire mostly front-facing natural standing, no fighting poses. TRUE transparent background, no solid background, no cast shadow, no aura, no UI/text, no weapons or objects held. Native portrait 1024x1536, with transparent margins at least 2% top/bottom, headwear, hair, feet, fingers and widest cloth visible. Anatomically accurate relaxed hands, body silhouette. Advanced collectible legendary East Asian historical heavyweight LAMELLAR ceremonial armor; no weapons or fight pose. Exact F3 pale silver-violet long hair arranged as HIGH BRAID emerging directly behind LOW BRIM OPEN-FACED crowned helmet (face fully exposed), braid falls behind shoulders to waist. Thick reddish clay narrow high-collar underclothes. Dark dusky purple overlapping rectangular lamellar plates forming genuinely buckled front and back whole fitted chest cuirass, repeated two-through-cord horizontal seam rows in THREE load-bearing layers, hammered iron leather backed. Jade-green substantial ROUND shoulders with sequential downward layered plates and heavy armored upper arms, articulated leather elbow joints. LOWER BODY: TWO genuinely separate full-length armored leg tubes like long armored trousers (not skirt, not four hip curtains), armor integrates over visible reddish clay inner trousers, thick layered knee protection, strapped shin plates and pointed silver armored boots. Symmetric strong trapezoid overall silhouette but preserved original human body. Red clay, deep purple, gray silver and jade teal, no shiny sci-fi technology, no shields or weapons, empty hands anatomically clear with slim leather thumb loop. Natural formal stance with one foot slightly ahead and arms visible apart. Fully visible helmet, braid and both boots.


## 生成者原始紀錄

# 38武術學院第六批生成者實際紀錄

六個獨立ImageGen請求同時送出，直接參考各性別正式母體無損解碼PNG，實看母體。六張候選原圖及深淺底皆逐一實看，原生1024×1536 RGBA，未調色、裁切或轉檔。初生A2/B4、終A2/B4，局修0、重製0、工具失敗0。開始2026-12-26T06:10:10.662Z，自檢完成2026-12-26T06:17:42.024728+00:00；各圖工具回傳時間如下。

01南亞峽谷旅衣厚腰幅、繫袖帶與膝褶裹腿；02昭和練習短交襟赤帶與斜膝縫，03東亞厚札甲三層繫繩、男方肩四幅腿甲女玉青圓肩雙甲腿筒。全院未添加兵器及戰鬥姿勢，01女高後馬尾、02女高盤髮、03女開面冠高後辮，均承接封版髮型允許的合理整理。01/02男單手腰邊，03自然儀典正面。03男女頂邊、03男鞋底偏窄但實看完整，應請獨審補看。

## 01-male

- 自評 A/A；回傳 2026-12-26T06:11:48.105Z；實際看圖時間 2026-12-26T06:12:05.213Z
- M3原短暖銀髮與灰藍瞳，窄白綠頭繩、茶黑交襟泡袖及紅長繫袖帶、厚土赭雙幅腰繞布及米白膝褶褲、青綠纏腿棕鞋完整。左手腰邊自然，掌形軟護扣/雙側帶可見，雙底透明完整無殘影。
- 實際提示詞：

One polished full body game avatar in a NEW OUTFIT directly reference attached locked character. Retain exactly same face, original gray-blue eyes, facial bone structure, skin tone and original hair base hue, 18–20 young adult, original 7–7.5-head proportions, refined semi-realistic Japanese fantasy illustration and lifelike material texture. Entire mostly front-facing natural standing, no fighting poses. TRUE transparent background, no solid background, no cast shadow, no aura, no UI/text, no weapons or objects held. Native portrait 1024x1536, with transparent margins at least 2% top/bottom, headwear, hair, feet, fingers and widest cloth visible. Anatomically accurate relaxed hands, body silhouette. South Asian ancient martial-inspired original canyon travelers' daily cloth attire, not armored combat outfit, not Japanese gi. M3 original warm silver grey short hair loosely arranged, narrow white head cord with green detail. Deep tea-black loose PUFF SLEEVE crossover tunic with large shoulders and draped generous sleeves, heavy doubled broad earthy rust-red waist cloth wrapping multiple times and tied with visible thick folds, broad loose pleated knee trousers, jade-green cloth wrapping lower calves, brown tied leather shoes. White linen and deep tea-black indigo cotton, earth red and green. Two long genuine sewn sleeve straps touching wrist guard and stitched palm-shaped cloth fastening, no hand symbols on armor, no glows. True wrapped belt construction and cloth volume. Easy poised stance with one forearm bent slightly and opposite empty hand down, no fighting stance.

## 01-female

- 自評 B/B；回傳 2026-12-26T06:11:01.152Z；實際看圖時間 2026-12-26T06:11:21.527Z
- F3原五官瞳膚銀紫髮一致，白繩高後馬尾、土紅無袖交襟、茶黑臂套白長繫袖帶及掌形扣、青綠廣裹褲、白粗帶多折與棕布低靴齊。衣袖帶及腰幅具南亞布制，非戰鬥姿勢；高alpha髮頂9px仍完整，深淺底清楚。
- 實際提示詞：

One polished full body game avatar in a NEW OUTFIT directly reference attached locked character. Retain exactly same face, original gray-blue eyes, facial bone structure, skin tone and original hair base hue, 18–20 young adult, original 7–7.5-head proportions, refined semi-realistic Japanese fantasy illustration and lifelike material texture. Entire mostly front-facing natural standing, no fighting poses. TRUE transparent background, no solid background, no cast shadow, no aura, no UI/text, no weapons or objects held. Native portrait 1024x1536, with transparent margins at least 2% top/bottom, headwear, hair, feet, fingers and widest cloth visible. Anatomically accurate relaxed hands, body silhouette. South Asian-inspired canyon traveler warrior everyday cloth attire, not an armored combat costume. F3 pale silver-lavender waist-length hair gathered into HIGH PONYTAIL (not braid) tied using narrow white cord, long tail running down back. Sleeveless earthy rust red crossover tunic, tea-black arm socks/sleeves and long white linen sleeve straps wrapping down to wrist; stitched palm-shaped cloth fasteners. Broad jade-green two wide wrapped trouser legs, layered thick white coarse cloth waist wrap, brown low soft cloth boots. White linen, indigenous soft leather and indigo cotton, shoulder/waist generous volume but same body. Casual stable standing with one foot loosely ahead and hands relaxed at differing heights, no martial pose. Full original face and ponytail, hands and ankle wraps fully visible.

## 02-male

- 自評 A/A；回傳 2026-12-26T06:15:13.137Z；實際看圖時間 2026-12-26T06:15:31.611Z
- M3原暖銀灰髮、五官與瞳膚穩定。深青短交襟厚斜紋棉、赤束腰短端、淺灰窄褲一側斜膝壓紋、深青軟包足鞋與布腕帶清晰，單手叉腰為普通自然姿勢而非戰鬥。透明深淺底無異常，手足完整。
- 實際提示詞：

One polished full body game avatar in a NEW OUTFIT directly reference attached locked character. Retain exactly same face, original gray-blue eyes, facial bone structure, skin tone and original hair base hue, 18–20 young adult, original 7–7.5-head proportions, refined semi-realistic Japanese fantasy illustration and lifelike material texture. Entire mostly front-facing natural standing, no fighting poses. TRUE transparent background, no solid background, no cast shadow, no aura, no UI/text, no weapons or objects held. Native portrait 1024x1536, with transparent margins at least 2% top/bottom, headwear, hair, feet, fingers and widest cloth visible. Anatomically accurate relaxed hands, body silhouette. Early Showa-period Japanese martial arts practice leisure attire. M3 warm silver-grey short hair loosely brushed exposing forehead, exact face. Deep teal short crossover practice gi jacket of thick diagonal twill cotton, relatively slim practical cut contrasting bulky outfit. Short symmetric red fabric belt ends tied neat. Light stone-gray slim straight trousers down to ankle, strong visible diagonal stitched reinforced line at one knee following crossover angle. Soft black or teal fabric enclosed foot shoes with flat flexible soles, small simple cloth wristband. No rank, emblems, weapons or martial pose; relaxed naturally one elbow bent near hip while other hangs, fingers visible. Excellent real fabric construction, crisp seams.

## 02-female

- 自評 B/B；回傳 2026-12-26T06:14:31.072Z；實際看圖時間 2026-12-26T06:14:54.013Z
- F3原面貌瞳膚及銀紫髮不變，封版背束髮轉為高盤髮的合理練習衣整理。石灰短交襟斜紋棉、赤束腰兩端近等長、深青分腿寬裙褲與斜膝縫、青軟底鞋、布腕帶，完整而無武器。高alpha髮頂9px但未切，深淺底和雙手腳正常。
- 實際提示詞：

One polished full body game avatar in a NEW OUTFIT directly reference attached locked character. Retain exactly same face, original gray-blue eyes, facial bone structure, skin tone and original hair base hue, 18–20 young adult, original 7–7.5-head proportions, refined semi-realistic Japanese fantasy illustration and lifelike material texture. Entire mostly front-facing natural standing, no fighting poses. TRUE transparent background, no solid background, no cast shadow, no aura, no UI/text, no weapons or objects held. Native portrait 1024x1536, with transparent margins at least 2% top/bottom, headwear, hair, feet, fingers and widest cloth visible. Anatomically accurate relaxed hands, body silhouette. Early Showa Japanese martial arts practice leisure attire. F3 original pale silver-violet waist-length hair gathered entirely behind into comfortable HIGH BUN / rolled long-hair knot (full long length implied by thick updo, no short haircut) to support simple practice, free face. Short stone-gray crossover cotton twill jacket and short symmetric red sash ends secured neat, deep teal broad skirt-trousers (TWO distinct trouser legs with wide flowing fabric, not single skirt) with visible diagonal knee seam, deep teal soft flat enclosed shoes, small simple wrist cloth band. Unarmored crisp lightweight everyday martial attire. Pose gentle natural weight shift with relaxed asymmetrical empty hands, no fight pose, preserve silhouette fully.

## 03-male

- 自評 B/B；回傳 2026-12-26T06:17:11.171Z；實際看圖時間 2026-12-26T06:17:41.780Z
- M3原面瞳膚髮露於低簷開面冠，赤泥厚底衣、深紫札甲胸身、槍銀厚方肩多段與臂鎧、三段受力層及雙穿繩、四幅獨立膝長甲裙、玉青束腳褲、雙脛扣銀黑靴、護拇指皮套與空手俱全。高alpha帽冠1px、足底3px，實看頂珠與完整鞋底均未切但邊距極窄，請獨審實圖確認；深淺底無殘影。
- 實際提示詞：

One polished full body game avatar in a NEW OUTFIT directly reference attached locked character. Retain exactly same face, original gray-blue eyes, facial bone structure, skin tone and original hair base hue, 18–20 young adult, original 7–7.5-head proportions, refined semi-realistic Japanese fantasy illustration and lifelike material texture. Entire mostly front-facing natural standing, no fighting poses. TRUE transparent background, no solid background, no cast shadow, no aura, no UI/text, no weapons or objects held. Native portrait 1024x1536, with transparent margins at least 2% top/bottom, headwear, hair, feet, fingers and widest cloth visible. Anatomically accurate relaxed hands, body silhouette. Advanced collectible legendary East Asian historical heavyweight LAMELLAR ceremonial armor with canyon-engineering visual concept of THREE stacked and interlocking load-bearing layers, no weapons, no fighting pose. M3 warm silver hair visible at temples under compact LOW BRIM OPEN-FACED crowned helmet, no mask or visor hiding face. Thick reddish clay brocade underclothes, deep dusky purple rectangular overlapping lamellar metal rows over full chest attached to dark leather base through two visibly repeated cords in each of three successive rows. Large spear-silver square shoulders with sequential downward overlapping plates connected into heavy articulated arm guards, leather joints visible. Four genuinely separate knee-length plated skirt panels and jade green gathered trousers below, dual folded shin guards visibly strapped, black silver short boots. Strong symmetrical trapezoid silhouette, dark purple / reddish clay / gray silver / jade teal, hand hammered iron not shiny sci-fi metal. Small leather thumb guards leaving fingers and palms fully visible. Feet grounded, relaxed neutral full front pose, armor complete with full open helmet, shoes, no spear/sword or shield. No added body limbs, no damage or magical effects.

## 03-female

- 自評 B/B；回傳 2026-12-26T06:13:44.383Z；實際看圖時間 2026-12-26T06:14:07.206Z
- F3臉、灰藍瞳、淡銀紫高辮由低簷開面冠後出，赤泥高領底衣、黝紫札甲全胸三道橫帶／縫繩，玉青大圓肩層札、厚臂甲、兩完整獨立甲腿筒及厚護膝、尖銀靴，皮拇指護套清楚，無武器。低alpha髮緣觸頂，高alpha頂2px；實體髮絲頂端輪廓閉合未切，安全距很窄，請獨審確認；雙底透明及手足完整。
- 實際提示詞：

One polished full body game avatar in a NEW OUTFIT directly reference attached locked character. Retain exactly same face, original gray-blue eyes, facial bone structure, skin tone and original hair base hue, 18–20 young adult, original 7–7.5-head proportions, refined semi-realistic Japanese fantasy illustration and lifelike material texture. Entire mostly front-facing natural standing, no fighting poses. TRUE transparent background, no solid background, no cast shadow, no aura, no UI/text, no weapons or objects held. Native portrait 1024x1536, with transparent margins at least 2% top/bottom, headwear, hair, feet, fingers and widest cloth visible. Anatomically accurate relaxed hands, body silhouette. Advanced collectible legendary East Asian historical heavyweight LAMELLAR ceremonial armor; no weapons or fight pose. Exact F3 pale silver-violet long hair arranged as HIGH BRAID emerging directly behind LOW BRIM OPEN-FACED crowned helmet (face fully exposed), braid falls behind shoulders to waist. Thick reddish clay narrow high-collar underclothes. Dark dusky purple overlapping rectangular lamellar plates forming genuinely buckled front and back whole fitted chest cuirass, repeated two-through-cord horizontal seam rows in THREE load-bearing layers, hammered iron leather backed. Jade-green substantial ROUND shoulders with sequential downward layered plates and heavy armored upper arms, articulated leather elbow joints. LOWER BODY: TWO genuinely separate full-length armored leg tubes like long armored trousers (not skirt, not four hip curtains), armor integrates over visible reddish clay inner trousers, thick layered knee protection, strapped shin plates and pointed silver armored boots. Symmetric strong trapezoid overall silhouette but preserved original human body. Red clay, deep purple, gray silver and jade teal, no shiny sci-fi technology, no shields or weapons, empty hands anatomically clear with slim leather thumb loop. Natural formal stance with one foot slightly ahead and arms visible apart. Fully visible helmet, braid and both boots.

## 獨立美術審查紀錄

獨立審查者B未參與38院生成，14:18:03～14:18:29實看封版、雙底與母體比較，未讀自評。

- 01 male A：茶黑泡袖交襟、土赭雙腰布、大褶膝褲、青綠纏腿與棕鞋，實縫袖帶與頭繩，M3扶腰活動感清楚。
- 01 female A：土紅無袖交襟、茶黑臂套白帶、青綠廣腿裹褲與粗白腰帶、棕靴，F3高馬尾保身分。
- 02 male A：深青短交襟、赤束腰、灰窄褲斜向膝縫及軟包鞋，拳術便服簡潔合理，手扶腰未遮核心。
- 02 female A：石灰短交襟、赤腰、青寬褲與青軟鞋，F3新盤髮不變臉，與男共享訓練衣但褲幅差異獨立。
- 03 male B：開面低冠、深紫札胸、方肩多層槍灰鎧與四幅膝甲、青束褲、銀黑靴，鐵片穿繩受力清楚；冠頂1px、鞋底3px距邊仍完整（α≥128不觸邊），安全邊窄B。
- 03 female B：高辮開面冠、黝紫扣合札胸與玉青圓肩、雙腿分離甲筒和赤泥內褲，膝與尖銀靴完整；冠頂2px距邊且未切，B安全邊。

03男圖腿間y75%α1、80–95%α0；女圖y67–95%中心間隙均α0，雙底無殘底，兩張冠頂與底列α≥128均0，無C。院內01生活寬肩活動衣、02俐落練習衣、03重札甲結構清楚，第三款男方肩裙甲/女圓肩雙腿甲並列，價值相當。
## 住宅合成與正式技術驗收

獨審B原圖，主協調者實看03/10及03兩版16/37，生活衣及稽古服比例、開面冠、雙腿甲筒、膝髁關節及鞋底完整；硬甲與透明腿間在暖/冷背景實際可讀，無越界，六組PNG-WebP雙底實看畫質一致，Alpha逐像素一致，58%/50%/93%，16合成全過，重跑0，非實機。

## 院別統計

首生6、局修0、重製0、工具失敗0；初次自檢A2/B4/C0/D0、最終自檢A2/B4/C0/D0；獨立初審A4/B2/C0/D0、終審A4/B2/C0/D0。原PNG 11,705,821 bytes，WebP 1,742,540 bytes；12張基本住宅合成加4張追加，共16。生成單元實際起止2026-12-26T06:10:10.662Z～2026-12-26T06:17:42.024728+00:00，其餘時間見上述原始紀錄及整批統整。平行工作不加總為牆鐘。六張合格正式匯入；ChatGPT外部A、使用者14:28:33正式接受並結案（B保留）。
