# 08 光影學院｜三款造型美術規劃及生產紀錄

**第三批正式量產：08院三款6／6內部美術及技術驗收合格、正式匯入，ChatGPT外部A及使用者正式結案。** 封版名稱和核心設計不變。

來源：[唯一正式學院完整創作稿](../../../world/academies/08-光影學院/完整創作稿.md)；[造型共同規範](../README.md)、[配置索引](../outfit-index.json)、[玩家母體](../00/README.md)及[全校橫向研究](../../../research/art/全校120款造型橫向美術研究.md)。本文件管理本院三主題設計與生產，不重複共同規則或另建平行索引。預定圖不等於可用素材；正式可用資料以[素材主表](../../manifest.json)為準。

## 01｜一般造型

- 正式識別ID：`outfit-08-01`
- 正式名稱：把屋簷穿上
- 一般／進階定位：一般・遮光城居服
- 核心設計概念：背光城的行人把家中長簷穿在身上，寬簷與薄布擋住強光，仍能一眼認出玩家。
- 學院特色及世界觀關聯：一§背光城實體長簷與遮欄、黑席；居民在意房內遮光。
- 文化、文明及時代方向：近世東南亞炎熱海港編葉斗笠、寬布肩罩與紗內襯，造型採遮光層分開的穿法。
- 整體服裝輪廓：男扁圓大簷、寬肩披幅至腰；女斜尖寬帽、開孔披幅合腰成長卷裾。
- 主要配色：深棕、象牙、赭紅、竹青
- 材質及服裝結構：黑染草編、密棉、亞麻紗
- 男女共同辨識元素：雙層編簷白內面、黑外沿；衣身具有細長深色遮光挑布。
- 男性完整造型設計：髮絲露於吊繩平斗笠，額下無紗；米白長袖樸衣與一肩壓黑簷布，深棕橫腰帶，紅直長寬筒裙外包青腿袴，木底繩靴。
- 女性完整造型設計：長髮兩束後落，斜尖竹帽向後翻半面；米白挖肩薄長衫、黑編布領向雙臂開孔，腰纏赭色大長卷衣，織襪、棕皮平鞋。
- 髮型、頭飾、鞋靴及配件：黑白編形耳環與紅腰穗。
- 特殊奇幻元素：真布遮影，不額外抑光或治療。
- 母體辨識保護及生成注意事項：面部髮瞳膚原樣，頭身不被帽改。
- 與同院及跨院造型的差異化要求：黑染草編寬簷與密棉開孔披幅、長卷裾遮日，為城居服；02亮色緞面分光拼片為工藝奇裝，03黑白絨緞大曲面則屬夜宴。

- 本輪裁決及文字終驗：P2；來源 new-B-08-01；海港編葉遮日衣以雙層大簷、黑白厚薄遮光肩披組成明確風土，其直裙袴與長卷衣皆因穿衣法而異，不只是保陽帽。院內保有08-03黑白流線晚宴，02選彩窗弄臣便形成遮日民俗、彩光節服及精品吸反光三種文化；全校終驗 A：A A：草編斗笠雙層簷、挑布遮光、男寬筒裙女卷衣的熱港穿法，明確非一般防曬成衣。；B A：草編寬簷和披布層直接源自強光生活，男女不同帽形及鞋身完整。；C A：草編寬簷及整幅遮陽與卷裾，地域生活外觀具體。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第三批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-08-01-male-front](01/male-front.webp)|B/B|A/A|1024×1536|306,192|`d4537cb7c347eb5874dfd571d6e90b02f0ade34a91005b34e586094ce221bb96`|
|女|[outfit-08-01-female-front](01/female-front.webp)|B/B|A/A|1024×1536|308,536|`d0fe7af59239ace383abfb8c084949fe07b32672bf8e39d2691ce65de9200387`|

- 正式Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側M3灰藍瞳暖銀灰髮與臉骨，雙層扁圓編簷、黑染斜肩披幅、白亞麻長袖、赭紅直裙與青袴和木底繩靴俱全。深淺底无殘影、手鞋完整。高alpha距頂6px、帽頂完整，安全邊距偏小。；獨審M3五官、灰藍眼及暖銀灰短髮一致。黑白雙層編草帽與吊繩、米白衣單肩黑簷布、深腰帶、紅纏裙及青袴木繩靴均忠實；帽鞋完整且手自然，臉不受帽陰遮蔽。；原PNG 2,003,391 bytes、SHA-256 `b0072059111058259656ee4720f4725570958665c04bffdcdeb900716f4e0f66`；alpha≥8邊距[256, 4, 280, 13]。住宅03,10,16（58%／50%／93%，可見高度727px、bounds=[510, 439, 744, 1166]、無越界）。
  - 實際生成提示詞：Create one polished individual adult player avatar game outfit based directly on the attached locked reference image; preserve absolutely the same face (bone structure, nose lips eyebrow and eyes), gray-blue eyes, skin, original base hair hue, age 18–20, anatomy, body proportions, refined semi-realistic Japanese fantasy painting details and soft dimensional lighting. This is a change of outfit, NOT a new character or fashion illustration. Entire front-facing full-body standing on truly TRANSPARENT background, no scene, no ground shadow, no aura, no UI, no text. All headwear, fingers, shoes, hem, hair visible with at least 2% safe clear canvas margin all directions. Natural subtle relaxed pose and unoccupied hands, clear expression. Accurate hands and feet, no props. Avoid posing that hides outfit; precise textile craftsmanship. Use original portrait proportions 1024x1536. Warm silver-gray layered short hair visible beneath a broad flat circular double-layer woven palm-straw hat, black outer rim and pale ivory underside; thin chin-tie, face unobscured. Southeast Asian early-modern hot port town shade clothing: ivory linen long-sleeved plain shirt, one shoulder bearing a black dyed woven palm/cotton shade panel extending to the waist, broad deep brown horizontal waist sash. A rust red straight wide tubular wrap-skirt around teal bamboo-green leg trousers, wood-soled rope shoes; black-white woven small earrings and red waist tassel. Clear double-layer brim, separate shade layers, airy breathable cloth, no magical effects. Weight shifts gently to one leg, one elbow slightly bent.
- female：生成側F3雙束長髮後落與面容一致，斜尖草編帽、白挖肩長衫、黑色開孔領披、赭色卷衣、織襪與棕皮平鞋完整。帽尖距頂7px，無實際裁切；深淺底清楚。；獨審F3臉形、灰藍瞳、淡銀紫長髮後雙束清楚；斜尖草帽黑白編簷、挖肩薄衫、黑編披領、赭色長卷裾、織襪棕皮鞋完整。相較男版斜帽、開肩及卷裾更流動，材質與地區文化一致；尖帽距頂近，輪廓未切。；原PNG 2,013,352 bytes、SHA-256 `4796e7eea317f53395a5c7f878f3163ba28cfa35a541cc730909c0ccc5a1efb7`；alpha≥8邊距[270, 6, 281, 25]。住宅03,10,16（58%／50%／93%，可見高度727px、bounds=[512, 439, 741, 1166]、無越界）。
  - 實際生成提示詞：Create one polished individual adult player avatar game outfit based directly on the attached locked reference image; preserve absolutely the same face (bone structure, nose lips eyebrow and eyes), gray-blue eyes, skin, original base hair hue, age 18–20, anatomy, body proportions, refined semi-realistic Japanese fantasy painting details and soft dimensional lighting. This is a change of outfit, NOT a new character or fashion illustration. Entire front-facing full-body standing on truly TRANSPARENT background, no scene, no ground shadow, no aura, no UI, no text. All headwear, fingers, shoes, hem, hair visible with at least 2% safe clear canvas margin all directions. Natural subtle relaxed pose and unoccupied hands, clear expression. Accurate hands and feet, no props. Avoid posing that hides outfit; precise textile craftsmanship. Use original portrait proportions 1024x1536. F3 lavender-silver original long wavy hair arranged into two loose tied locks falling behind shoulders toward waist. Slanted peaked bamboo straw wide shade hat tilted back so entire face clearly lit; double-layer hat pale ivory underneath and dark black-dyed rim, no veil. Southeast Asian early-modern tropical harbor city wear: ivory thin linen open-shoulder long blouse, black woven collar/cape panel with clear open armholes, wrapped rust-red long wrap-skirt, visible patterned woven socks and brown flat leather shoes, black-white woven earrings and red sash tassel. Rich real woven straw and cotton; separate shade layers, no magic. Gentle stance with weight on one foot and relaxed asymmetric hands visibly clear of clothes.

## 02｜一般造型

- 正式識別ID：`outfit-08-02`
- 正式名稱：彩窗弄臣
- 一般／進階定位：一般・曲光工藝裝
- 核心設計概念：白螺回廊折回的彩光像不斷換角的玻璃，把彩鏡圖案做成全身工坊巡遊衣。
- 學院特色及世界觀關聯：二§白螺回廊多方向折光；一§薄材加工與隔光研究。
- 文化、文明及時代方向：中世紀彩窗工藝與旅行弄臣拼布，借玻璃鑲條的輪廓以布線框住透色片，避開硬玻璃掛身。
- 整體服裝輪廓：男V形連體彩片自肩收向膝，女泡肩與兩條展褶寬腿呈分光色帶。
- 主要配色：黑藍、鵝黃、葡萄紫、孔雀綠
- 材質及服裝結構：緞面拼布、燒箔紗、窄絨織帶
- 男女共同辨識元素：彩色布窗格用細黑織帶封閉，靜態變彩紗。
- 男性完整造型設計：灰髮梳外露、黑金雙色軟帽；立褶短領，合體無袖長胸衣配一對全彩緞袖，尖V胸腹延伸至雙膝長布片，下穿墨藍色長襪襪褲、黑色圓尖鞋。
- 女性完整造型設計：長髮雙辮至背及腰、彩窗弧梳；低圓領窄腰紫胸衣，鵝黃泡肩短袖內長青紫袖，寬大褶腿褲自臀向踝拼成黃綠窗形，黑鞋。
- 髮型、頭飾、鞋靴及配件：彩布腕環、兩色玻璃珠。
- 特殊奇幻元素：變彩紗由織面自然高光呈現，不反射技能。
- 母體辨識保護及生成注意事項：原臉瞳髮膚比例，手足清楚。
- 與同院及跨院造型的差異化要求：緞面全彩拼片構成男V形膝片／女泡肩展褶寬褲，呈曲光工藝；01黑草簷棉麻為遮日，03黑白高級絨緞呈連續柔曲夜宴面。

- 本輪裁決及文字終驗：P2；來源 new-B-08-02；以歷史彩窗和弄臣裁法創作有戲劇感、顏色極強的普通收藏，從頭到鞋均有穿著文化；比Q2更多明暗鑲條彩面、男尖V與女彩色大腿的剪影因光而生。08-01大帽遮光與08-03典雅黑白緞絨晚裝皆不重複，也避免全校鏡片腰框／長袍重複；全校終驗 A：A A：男長胸衣襪褲、女泡肩褶腿、同黑線彩窗實拼面積大，與04戲棚仍有造型機構差別。；B A：彩窗拼布V胸與泡肩寬褲全身可讀，弄臣工匠身份有特色。；C A：全身彩窗拼布，男性V胸長片和女泡肩展褶寬腿皆可辨。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第三批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-08-02-male-front](02/male-front.webp)|B/B|A/A|1024×1536|263,772|`a6ddf9f64068eb9c2bcb98fbdce05801ef8af9209023f6e105435eb8cda0b7e7`|
|女|[outfit-08-02-female-front](02/female-front.webp)|A/A|A/A|1024×1536|379,586|`97d68c02f3f367007e0934f937caca411da5db3aec153e523576ee9270602816`|

- 正式Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側M3面容與灰髮瞳膚一致，黑金軟帽、立褶短領、彩窗尖V長片、全彩袖、墨藍下身及黑鞋。襪褲轉譯為較貼腿的長褲，黑鞋稍偏短靴；帽頂距9px但完整；深淺底和手足完整。；獨審M3銀灰原髮及灰藍眼俱在，黑金軟帽褶領、尖V彩窗拼接長胸衣至膝、全彩緞袖與墨藍襪褲黑鞋清楚；色面邊界及布高光可信，普通收藏亦精緻。站姿正面自然、兩手完整。；原PNG 1,791,991 bytes、SHA-256 `aa2ce04bd6f129edce4e92cc0cd67aced53ecf85fee4f3d5346d4eaf32bf3734`；alpha≥8邊距[230, 8, 245, 16]。住宅03,10（58%／50%／93%，可見高度728px、bounds=[494, 438, 759, 1166]、無越界）。
  - 實際生成提示詞：Create one polished individual adult player avatar game outfit based directly on the attached locked reference image; preserve absolutely the same face (bone structure, nose lips eyebrow and eyes), gray-blue eyes, skin, original base hair hue, age 18–20, anatomy, body proportions, refined semi-realistic Japanese fantasy painting details and soft dimensional lighting. This is a change of outfit, NOT a new character or fashion illustration. Entire front-facing full-body standing on truly TRANSPARENT background, no scene, no ground shadow, no aura, no UI, no text. All headwear, fingers, shoes, hem, hair visible with at least 2% safe clear canvas margin all directions. Natural subtle relaxed pose and unoccupied hands, clear expression. Accurate hands and feet, no props. Avoid posing that hides outfit; precise textile craftsmanship. Use original portrait proportions 1024x1536. Medieval stained-window artisan and travelling jester inspired costume, not clown makeup or gimmick. Original warm silver-grey hair combed outward visibly from black/gold two-tone soft cap, short pleated standing collar. Fitted sleeveless long bodice in jewel-toned satin patchwork bordered by narrow black woven velvet tape like stained glass leading into a sharp pointed V long cloth panel from chest/abdomen to knees, two full multicolored satin sleeves. Black-blue, goose yellow, grape violet, peacock green vivid segmented panes, each with fine dark woven edges; iridescent foil gauze natural sheen only, no real glass plates. Dark ink-blue fitted stocking trousers, black rounded-point shoes, color textile cuffs and two-tone small bead accents. One foot a little forward, relaxed arms slightly apart.
- female：生成側F3兩條長辮和彩窗弧梳保面貌，紫胸衣、鵝黃泡肩與青紫內袖、分離的展褶寬腿彩窗紋拼布與黑鞋清楚，手臂自然外展與其他五圖有差異，深淺底無殘影。；獨審F3灰藍眼、原骨相、銀紫雙辮及彩窗弧梳，女泡肩黃袖、青紫長袖、紫窄胸衣及大幅黃綠紫黑線彩窗拼褶寬褲，收踝黑鞋；左手自然側伸有服裝展示感。服裝真布片非玻璃掛件，鮮明工藝、輪廓及文化均具差異。；原PNG 2,207,128 bytes、SHA-256 `458ee0e0c371060408fbbeebd367203d12951878468b0d7aa98885b4fdfb4a92`；alpha≥8邊距[143, 16, 252, 15]。住宅03,10（58%／50%／93%，可見高度728px、bounds=[475, 438, 780, 1166]、無越界）。
  - 實際生成提示詞：Create one polished individual adult player avatar game outfit based directly on the attached locked reference image; preserve absolutely the same face (bone structure, nose lips eyebrow and eyes), gray-blue eyes, skin, original base hair hue, age 18–20, anatomy, body proportions, refined semi-realistic Japanese fantasy painting details and soft dimensional lighting. This is a change of outfit, NOT a new character or fashion illustration. Entire front-facing full-body standing on truly TRANSPARENT background, no scene, no ground shadow, no aura, no UI, no text. All headwear, fingers, shoes, hem, hair visible with at least 2% safe clear canvas margin all directions. Natural subtle relaxed pose and unoccupied hands, clear expression. Accurate hands and feet, no props. Avoid posing that hides outfit; precise textile craftsmanship. Use original portrait proportions 1024x1536. Medieval stained-window artisan/jester inspired costume, distinctive couture not clown. F3 silver-lavender waist-length hair arranged into two braids trailing behind to the waist, curved stained-window comb. Low round neckline fitted purple bodice, goose-yellow puffed short shoulders with long inner teal and violet sleeves; exceptionally wide pleated two-legged trousers, from hips to ankles as a mosaic of goose yellow and peacock green window motifs, black velvet woven tape outlining all satin patches. Black-blue, goose yellow, grape violet, peacock-green entire outfit. Black shoes visible, color cloth wristbands two-tone glass beads. Natural subtle shift in weight, one hand slightly outward to show puff sleeves and two separate trouser legs, no opaque scenery, no magical light, not a skirt or gown.

## 03｜進階造型

- 正式識別ID：`outfit-08-03`
- 正式名稱：白晝落在黑絨上
- 一般／進階定位：進階・雙光澤夜間燕宴裝
- 核心設計概念：不是讓身體像一道光扇，而是同一件衣服上的絨面吸光和亮緞反射，讓極暗與亮白並列。從白晝到黑席以大片柔曲色面作漸變，兩版像由真正精品裁縫完成的一對宴服，照明正常亦見材質差別。
- 學院特色及世界觀關聯：一§千尺薄晝的金白光扇與相鄰斜面，背光城長簷、白螺洞有限餘光、黑席與地方採光生活。
- 文化、文明及時代方向：1930年代流線晚裝與黑白絨緞禮服工藝，男性含晚宴西裝、女性斜裁連衣裙，無王權。
- 整體服裝輪廓：男雙排平直短上衣、弧線斜接寬褲；女柔軟斜裁長裙與有形落肩長袖，寬度出自主裙本身。
- 主要配色：純黑、銀白、冷煙灰，局部柔琥珀細線。
- 材質及服裝結構：高密黑天鵝絨、銀白厚緞、磨砂絲綢、真皮鞋。
- 男女共同辨識元素：一條寬弧形緞面從胸中央斜跨至身側再回到下身另一邊；不跳接成腰部貼片，黑面消光、白面有自然柔亮，布縫藏於黑白交界。
- 男性完整造型設計：M3暖銀灰中短髮露額，偏分整髮；純黑翻領絨面短燕宴衣，胸至左袖下半段轉成銀緞闊弧，再沿兩條正面褲縫落入煙灰寬直長褲的銀白弧面；黑絨腰線無金屬，黑漆皮圓頭禮鞋襯白緞鞋舌。
- 女性完整造型設計：F3淡銀紫原長髮背後低束至腰、兩側耳前微捲；黑絨V領長袖斜裁衣整體垂至腳踝上，銀白緞從胸向下流至寬鬆裙襬，形成完整水滴曲線；黑絨小袖口分明，銀白中低跟包趾鞋有黑皮鞋面收口。
- 髮型、頭飾、鞋靴及配件：男黑緞小領巾與女小銀絲髮帶，不外加光源、鏡片或手持物。
- 特殊奇幻元素：黑／白織物各自真實反射環境光，不發光、不製造掛影、不改變光路。
- 母體辨識保護及生成注意事項：以M3/F3保留八項身分基本辨識，固定自然體形和長髮長度；原手腳清晰，正面站姿、空手，不使用誇張裙拖。
- 與同院及跨院造型的差異化要求：高密黑絨銀白緞作連續弧面短燕宴衣／水滴斜裁長裙；與01黑草寬簷棉麻遮日服、02彩窗拼緞展褶工藝裝分離，亦別於30法律直線規則構圖。

- 本輪裁決及文字終驗：P4；來源 current；全校裁決：保留真正可見的衣體特色與收藏用途，不能只為比例更換。三組具體理由見下方，對應同院其餘重創方向形成差異；全校終驗 B：A A：男女連續黑絨白緞胸至下身曲弧，吸反光有實料證據，成熟禮衣可保少數；差異欄01/02舊短衫圍衣需更新。；B B：絨緞黑白連面很優雅、可留少數純宴衣；男晚宴衣女斜裁裙仍真實1930晚裝；01/02差異舊述修正。；C A：整條曲面跨男褲縫與女斜裁裙，使暗絨銀緞為版型而非邊飾；差異欄須同步更新。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第三批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-08-03-male-front](03/male-front.webp)|A/A|A/A|1024×1536|174,992|`b232e837b86ad5c7db4f4e648c11878853f1fd6b131d96773545284a6fd58cf9`|
|女|[outfit-08-03-female-front](03/female-front.webp)|A/A|A/A|1024×1536|194,218|`e97639028c377814254e5cf56420c34d947d3124731f49fde2837850ea84b54d`|

- 正式Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側M3長相穩定，保短燕宴衣、黑絨銀緞大曲面、直寬褲沿雙縫長弧及白鞋舌黑漆皮鞋，材料明暗分明，沒有長袍化；深淺底無殘影。；獨審M3銀灰短髮與灰藍眼、下顎辨識穩定；黑絨短晚宴衣、銀緞弧面跨胸肩延入煙灰寬直褲、漆皮禮鞋與黑領巾明確，暗消光與銀緞光澤對比清楚；優雅收藏服不靠長袍及金飾堆疊，完整自然站姿手足。；原PNG 1,557,678 bytes、SHA-256 `96480f63a2c3d06562775056c798e1e222cfc49cfabe730dc56e0f35bf77091c`；alpha≥8邊距[267, 12, 282, 17]。住宅03,10（58%／50%／93%，可見高度727px、bounds=[513, 439, 742, 1166]、無越界）。
  - 實際生成提示詞：Create one polished individual adult player avatar game outfit based directly on the attached locked reference image; preserve absolutely the same face (bone structure, nose lips eyebrow and eyes), gray-blue eyes, skin, original base hair hue, age 18–20, anatomy, body proportions, refined semi-realistic Japanese fantasy painting details and soft dimensional lighting. This is a change of outfit, NOT a new character or fashion illustration. Entire front-facing full-body standing on truly TRANSPARENT background, no scene, no ground shadow, no aura, no UI, no text. All headwear, fingers, shoes, hem, hair visible with at least 2% safe clear canvas margin all directions. Natural subtle relaxed pose and unoccupied hands, clear expression. Accurate hands and feet, no props. Avoid posing that hides outfit; precise textile craftsmanship. Use original portrait proportions 1024x1536. Advanced collectible 1930s streamline evening tuxedo tailoring, no fantasy armor, no long robe, no cape or added gold decorations. Original warm silver-grey medium short hair slightly side-parted and neat, forehead visible. Pure black high-density matte velvet lapel SHORT dinner jacket, chest flowing in one broad unbroken curving sweep of satin silver-white down lower half of LEFT sleeve and continuing visually across two front trouser seams into silver white curved panels of cool smoky gray wide straight trousers. A seamless curvilinear tailoring composition from chest to lower body; not random patch accents. Black velvet waist no metallic buckle, tiny black satin neck scarf, rounded black patent dress shoes with white satin tongues. Luxury matte velvet absorbing light and glossy ivory satin reflect diffuse normal illumination, refined very subtle amber stitch. Hands relaxed empty, sophisticated natural stance; face and silhouette clearly complete.
- female：生成側F3低束及腰髮與銀髮帶、黑絨V領有形袖與銀白亮緞完整水滴曲面，鞋、手皆完整，無拖曳。1930年代斜裁禮衣與男女共同連續黑白曲面清楚。；獨審F3原灰藍眼、淡銀紫髮及窄頷保持，低束髮與銀髮帶不遮正面；黑絨V領長袖、銀白緞連續水滴曲面、銀黑中低跟包趾鞋精緻，男短燕宴衣與女斜裁裙同吸反光工藝卻截然不同衣體；手足、邊界完整，沒有光效或裝飾堆砌。；原PNG 1,625,053 bytes、SHA-256 `5e5d9385504b0a37b9b6f976b99b89d0e71063ee184585b51687d4ac12cc7abc`；alpha≥8邊距[244, 19, 248, 11]。住宅03,10（58%／50%／93%，可見高度727px、bounds=[498, 439, 755, 1166]、無越界）。
  - 實際生成提示詞：Create one polished individual adult player avatar game outfit based directly on the attached locked reference image; preserve absolutely the same face (bone structure, nose lips eyebrow and eyes), gray-blue eyes, skin, original base hair hue, age 18–20, anatomy, body proportions, refined semi-realistic Japanese fantasy painting details and soft dimensional lighting. This is a change of outfit, NOT a new character or fashion illustration. Entire front-facing full-body standing on truly TRANSPARENT background, no scene, no ground shadow, no aura, no UI, no text. All headwear, fingers, shoes, hem, hair visible with at least 2% safe clear canvas margin all directions. Natural subtle relaxed pose and unoccupied hands, clear expression. Accurate hands and feet, no props. Avoid posing that hides outfit; precise textile craftsmanship. Use original portrait proportions 1024x1536. Advanced collectible distinctive 1930s streamline evening dress, same F3 with original waist-length silver-lavender wavy hair in a low loose tie behind, two little ear-side curls and delicate silver-thread hair ribbon. Black dense matte velvet V neck long-sleeved bias-cut ankle length dress with elegant shaped drooping shoulder, broad FLOWING continuous sweep of silver-white satin from chest down across front waist and down to ample skirt hem in a smooth unbroken teardrop curvilinear line. Real continuous tailoring joined at black/white seams, not trim, no costume armor, no decorative gold, no cape, no glowing. Pure black velvet stays matte, silver-white thick satin naturally lustrous, cool smoky grey at folds, small dark velvet cuffs. Low-mid heel enclosed silver-white shoes with black leather topline visible below ankle hem. Stand naturally in a calm elegant asymmetrical stance, face front, one knee gently relaxed, arms away from silhouette so luxurious black-white tailoring and full shoes clearly seen. No exaggerated trailing hem.


## 生成者原始紀錄

# 08光影學院第三批生成者實際紀錄

- 開始 2026-12-26T04:38:45.649Z，六個獨立內建ImageGen請求同時發出；實際回傳時間見逐圖。全部自檢完成 2026-12-26T04:43:55.025Z。工具回傳原生 1024×1536 RGBA PNG，未編碼、修圖或裁切正式候選。
- 直接參考各自正式母體透明WebP無損解碼PNG，實際看原母體及封版院別設計。六圖原圖深淺底逐一實看（手足臉部、輪廓）；A3/B3，局修0、重製0、失敗0。
- 01同主題雙層編簷與卷裾、02色窗工藝與雙性別異形剪裁、03高密絨緞連曲面的短晚宴衣／斜裁裙，保留高反差；女髮由雙束、雙辮、低束區分。站姿仍多自然正面，02女外展手臂明顯自然變化。01兩頂帽與02男帽頂安全邊距偏小但實體完整，建議獨立審查與住宅疊圖重點確認。

## 01-male

- 工具回傳：2026-12-26T04:39:28.912Z
- 初／終自評：B/B；修正：無
- M3灰藍瞳暖銀灰髮與臉骨，雙層扁圓編簷、黑染斜肩披幅、白亞麻長袖、赭紅直裙與青袴和木底繩靴俱全。深淺底无殘影、手鞋完整。高alpha距頂6px、帽頂完整，安全邊距偏小。
- 實際提示詞：

Create one polished individual adult player avatar game outfit based directly on the attached locked reference image; preserve absolutely the same face (bone structure, nose lips eyebrow and eyes), gray-blue eyes, skin, original base hair hue, age 18–20, anatomy, body proportions, refined semi-realistic Japanese fantasy painting details and soft dimensional lighting. This is a change of outfit, NOT a new character or fashion illustration. Entire front-facing full-body standing on truly TRANSPARENT background, no scene, no ground shadow, no aura, no UI, no text. All headwear, fingers, shoes, hem, hair visible with at least 2% safe clear canvas margin all directions. Natural subtle relaxed pose and unoccupied hands, clear expression. Accurate hands and feet, no props. Avoid posing that hides outfit; precise textile craftsmanship. Use original portrait proportions 1024x1536. Warm silver-gray layered short hair visible beneath a broad flat circular double-layer woven palm-straw hat, black outer rim and pale ivory underside; thin chin-tie, face unobscured. Southeast Asian early-modern hot port town shade clothing: ivory linen long-sleeved plain shirt, one shoulder bearing a black dyed woven palm/cotton shade panel extending to the waist, broad deep brown horizontal waist sash. A rust red straight wide tubular wrap-skirt around teal bamboo-green leg trousers, wood-soled rope shoes; black-white woven small earrings and red waist tassel. Clear double-layer brim, separate shade layers, airy breathable cloth, no magical effects. Weight shifts gently to one leg, one elbow slightly bent.

## 01-female

- 工具回傳：2026-12-26T04:40:13.295Z
- 初／終自評：B/B；修正：無
- F3雙束長髮後落與面容一致，斜尖草編帽、白挖肩長衫、黑色開孔領披、赭色卷衣、織襪與棕皮平鞋完整。帽尖距頂7px，無實際裁切；深淺底清楚。
- 實際提示詞：

Create one polished individual adult player avatar game outfit based directly on the attached locked reference image; preserve absolutely the same face (bone structure, nose lips eyebrow and eyes), gray-blue eyes, skin, original base hair hue, age 18–20, anatomy, body proportions, refined semi-realistic Japanese fantasy painting details and soft dimensional lighting. This is a change of outfit, NOT a new character or fashion illustration. Entire front-facing full-body standing on truly TRANSPARENT background, no scene, no ground shadow, no aura, no UI, no text. All headwear, fingers, shoes, hem, hair visible with at least 2% safe clear canvas margin all directions. Natural subtle relaxed pose and unoccupied hands, clear expression. Accurate hands and feet, no props. Avoid posing that hides outfit; precise textile craftsmanship. Use original portrait proportions 1024x1536. F3 lavender-silver original long wavy hair arranged into two loose tied locks falling behind shoulders toward waist. Slanted peaked bamboo straw wide shade hat tilted back so entire face clearly lit; double-layer hat pale ivory underneath and dark black-dyed rim, no veil. Southeast Asian early-modern tropical harbor city wear: ivory thin linen open-shoulder long blouse, black woven collar/cape panel with clear open armholes, wrapped rust-red long wrap-skirt, visible patterned woven socks and brown flat leather shoes, black-white woven earrings and red sash tassel. Rich real woven straw and cotton; separate shade layers, no magic. Gentle stance with weight on one foot and relaxed asymmetric hands visibly clear of clothes.

## 02-male

- 工具回傳：2026-12-26T04:43:15.618Z
- 初／終自評：B/B；修正：無
- M3面容與灰髮瞳膚一致，黑金軟帽、立褶短領、彩窗尖V長片、全彩袖、墨藍下身及黑鞋。襪褲轉譯為較貼腿的長褲，黑鞋稍偏短靴；帽頂距9px但完整；深淺底和手足完整。
- 實際提示詞：

Create one polished individual adult player avatar game outfit based directly on the attached locked reference image; preserve absolutely the same face (bone structure, nose lips eyebrow and eyes), gray-blue eyes, skin, original base hair hue, age 18–20, anatomy, body proportions, refined semi-realistic Japanese fantasy painting details and soft dimensional lighting. This is a change of outfit, NOT a new character or fashion illustration. Entire front-facing full-body standing on truly TRANSPARENT background, no scene, no ground shadow, no aura, no UI, no text. All headwear, fingers, shoes, hem, hair visible with at least 2% safe clear canvas margin all directions. Natural subtle relaxed pose and unoccupied hands, clear expression. Accurate hands and feet, no props. Avoid posing that hides outfit; precise textile craftsmanship. Use original portrait proportions 1024x1536. Medieval stained-window artisan and travelling jester inspired costume, not clown makeup or gimmick. Original warm silver-grey hair combed outward visibly from black/gold two-tone soft cap, short pleated standing collar. Fitted sleeveless long bodice in jewel-toned satin patchwork bordered by narrow black woven velvet tape like stained glass leading into a sharp pointed V long cloth panel from chest/abdomen to knees, two full multicolored satin sleeves. Black-blue, goose yellow, grape violet, peacock green vivid segmented panes, each with fine dark woven edges; iridescent foil gauze natural sheen only, no real glass plates. Dark ink-blue fitted stocking trousers, black rounded-point shoes, color textile cuffs and two-tone small bead accents. One foot a little forward, relaxed arms slightly apart.

## 02-female

- 工具回傳：2026-12-26T04:42:27.213Z
- 初／終自評：A/A；修正：無
- F3兩條長辮和彩窗弧梳保面貌，紫胸衣、鵝黃泡肩與青紫內袖、分離的展褶寬腿彩窗紋拼布與黑鞋清楚，手臂自然外展與其他五圖有差異，深淺底無殘影。
- 實際提示詞：

Create one polished individual adult player avatar game outfit based directly on the attached locked reference image; preserve absolutely the same face (bone structure, nose lips eyebrow and eyes), gray-blue eyes, skin, original base hair hue, age 18–20, anatomy, body proportions, refined semi-realistic Japanese fantasy painting details and soft dimensional lighting. This is a change of outfit, NOT a new character or fashion illustration. Entire front-facing full-body standing on truly TRANSPARENT background, no scene, no ground shadow, no aura, no UI, no text. All headwear, fingers, shoes, hem, hair visible with at least 2% safe clear canvas margin all directions. Natural subtle relaxed pose and unoccupied hands, clear expression. Accurate hands and feet, no props. Avoid posing that hides outfit; precise textile craftsmanship. Use original portrait proportions 1024x1536. Medieval stained-window artisan/jester inspired costume, distinctive couture not clown. F3 silver-lavender waist-length hair arranged into two braids trailing behind to the waist, curved stained-window comb. Low round neckline fitted purple bodice, goose-yellow puffed short shoulders with long inner teal and violet sleeves; exceptionally wide pleated two-legged trousers, from hips to ankles as a mosaic of goose yellow and peacock green window motifs, black velvet woven tape outlining all satin patches. Black-blue, goose yellow, grape violet, peacock-green entire outfit. Black shoes visible, color cloth wristbands two-tone glass beads. Natural subtle shift in weight, one hand slightly outward to show puff sleeves and two separate trouser legs, no opaque scenery, no magical light, not a skirt or gown.

## 03-male

- 工具回傳：2026-12-26T04:40:54.859Z
- 初／終自評：A/A；修正：無
- M3長相穩定，保短燕宴衣、黑絨銀緞大曲面、直寬褲沿雙縫長弧及白鞋舌黑漆皮鞋，材料明暗分明，沒有長袍化；深淺底無殘影。
- 實際提示詞：

Create one polished individual adult player avatar game outfit based directly on the attached locked reference image; preserve absolutely the same face (bone structure, nose lips eyebrow and eyes), gray-blue eyes, skin, original base hair hue, age 18–20, anatomy, body proportions, refined semi-realistic Japanese fantasy painting details and soft dimensional lighting. This is a change of outfit, NOT a new character or fashion illustration. Entire front-facing full-body standing on truly TRANSPARENT background, no scene, no ground shadow, no aura, no UI, no text. All headwear, fingers, shoes, hem, hair visible with at least 2% safe clear canvas margin all directions. Natural subtle relaxed pose and unoccupied hands, clear expression. Accurate hands and feet, no props. Avoid posing that hides outfit; precise textile craftsmanship. Use original portrait proportions 1024x1536. Advanced collectible 1930s streamline evening tuxedo tailoring, no fantasy armor, no long robe, no cape or added gold decorations. Original warm silver-grey medium short hair slightly side-parted and neat, forehead visible. Pure black high-density matte velvet lapel SHORT dinner jacket, chest flowing in one broad unbroken curving sweep of satin silver-white down lower half of LEFT sleeve and continuing visually across two front trouser seams into silver white curved panels of cool smoky gray wide straight trousers. A seamless curvilinear tailoring composition from chest to lower body; not random patch accents. Black velvet waist no metallic buckle, tiny black satin neck scarf, rounded black patent dress shoes with white satin tongues. Luxury matte velvet absorbing light and glossy ivory satin reflect diffuse normal illumination, refined very subtle amber stitch. Hands relaxed empty, sophisticated natural stance; face and silhouette clearly complete.

## 03-female

- 工具回傳：2026-12-26T04:41:38.174Z
- 初／終自評：A/A；修正：無
- F3低束及腰髮與銀髮帶、黑絨V領有形袖與銀白亮緞完整水滴曲面，鞋、手皆完整，無拖曳。1930年代斜裁禮衣與男女共同連續黑白曲面清楚。
- 實際提示詞：

Create one polished individual adult player avatar game outfit based directly on the attached locked reference image; preserve absolutely the same face (bone structure, nose lips eyebrow and eyes), gray-blue eyes, skin, original base hair hue, age 18–20, anatomy, body proportions, refined semi-realistic Japanese fantasy painting details and soft dimensional lighting. This is a change of outfit, NOT a new character or fashion illustration. Entire front-facing full-body standing on truly TRANSPARENT background, no scene, no ground shadow, no aura, no UI, no text. All headwear, fingers, shoes, hem, hair visible with at least 2% safe clear canvas margin all directions. Natural subtle relaxed pose and unoccupied hands, clear expression. Accurate hands and feet, no props. Avoid posing that hides outfit; precise textile craftsmanship. Use original portrait proportions 1024x1536. Advanced collectible distinctive 1930s streamline evening dress, same F3 with original waist-length silver-lavender wavy hair in a low loose tie behind, two little ear-side curls and delicate silver-thread hair ribbon. Black dense matte velvet V neck long-sleeved bias-cut ankle length dress with elegant shaped drooping shoulder, broad FLOWING continuous sweep of silver-white satin from chest down across front waist and down to ample skirt hem in a smooth unbroken teardrop curvilinear line. Real continuous tailoring joined at black/white seams, not trim, no costume armor, no decorative gold, no cape, no glowing. Pure black velvet stays matte, silver-white thick satin naturally lustrous, cool smoky grey at folds, small dark velvet cuffs. Low-mid heel enclosed silver-white shoes with black leather topline visible below ankle hem. Stand naturally in a calm elegant asymmetrical stance, face front, one knee gently relaxed, arms away from silhouette so luxurious black-white tailoring and full shoes clearly seen. No exaggerated trailing hem.


## 獨立美術審查紀錄

# 08院獨立實圖審查
審查者 /root/batch3_review_a（未參與生成、未讀生成側自評）。實際逐張原生PNG於深淺底全圖及必要臉/手/足細節、與正式M3/F3及代表NPC 01-01、06-02、08-02比對；六張封存比較並以封版README逐項核對。

|主題|性別|初審|終審|觀察|
|---|---|---|---|---|
|01|female|A|A|F3臉形、灰藍瞳、淡銀紫長髮後雙束清楚；斜尖草帽黑白編簷、挖肩薄衫、黑編披領、赭色長卷裾、織襪棕皮鞋完整。相較男版斜帽、開肩及卷裾更流動，材質與地區文化一致；尖帽距頂近，輪廓未切。|
|01|male|A|A|M3五官、灰藍眼及暖銀灰短髮一致。黑白雙層編草帽與吊繩、米白衣單肩黑簷布、深腰帶、紅纏裙及青袴木繩靴均忠實；帽鞋完整且手自然，臉不受帽陰遮蔽。|
|02|female|A|A|F3灰藍眼、原骨相、銀紫雙辮及彩窗弧梳，女泡肩黃袖、青紫長袖、紫窄胸衣及大幅黃綠紫黑線彩窗拼褶寬褲，收踝黑鞋；左手自然側伸有服裝展示感。服裝真布片非玻璃掛件，鮮明工藝、輪廓及文化均具差異。|
|02|male|A|A|M3銀灰原髮及灰藍眼俱在，黑金軟帽褶領、尖V彩窗拼接長胸衣至膝、全彩緞袖與墨藍襪褲黑鞋清楚；色面邊界及布高光可信，普通收藏亦精緻。站姿正面自然、兩手完整。|
|03|female|A|A|F3原灰藍眼、淡銀紫髮及窄頷保持，低束髮與銀髮帶不遮正面；黑絨V領長袖、銀白緞連續水滴曲面、銀黑中低跟包趾鞋精緻，男短燕宴衣與女斜裁裙同吸反光工藝卻截然不同衣體；手足、邊界完整，沒有光效或裝飾堆砌。|
|03|male|A|A|M3銀灰短髮與灰藍眼、下顎辨識穩定；黑絨短晚宴衣、銀緞弧面跨胸肩延入煙灰寬直褲、漆皮禮鞋與黑領巾明確，暗消光與銀緞光澤對比清楚；優雅收藏服不靠長袍及金飾堆疊，完整自然站姿手足。|

黑草編寬簷棉麻與纏裹裙袴、黃紫青彩窗緞拼弄臣、黑白吸反光弧線絨緞晚宴三款材質文化用途完全不同。男女帽型/裙褲、彩窗尖V身/泡肩寬褲、短燕宴衣寬褲/斜裁長裙均同題獨立。男女原臉、瞳髮與體態一致；01女後雙束，02女雙辮，03女低束髮不遮衣面。多數人正立，02女左臂自然微伸，其他雙手鬆垂符合展示；03男短衣寬褲與女流線黑白裙不依賴共同長袍模板。
六圖均同意正式採用；無C/D或需補修。實景合成由主協調者另驗。
## 住宅合成與正式技術驗收

主協調者實看03淺宅、10深宅12張與16暖院01男女追加2張，寬屋簷帽完整，帽沿與背景分離，彩窗服的菱形色片與黑白晚宴衣在深淺兩宅均辨識，鞋底錨點自然且無越界。六圖原PNG／WebP深淺底對照可見服裝細節與輪廓一致，無異常光暈或背景殘留；Alpha逐像素一致。14張合成全通過（離線非實機）。


## 院別統計

首生6、局修0、重製0、工具失敗0；初次自檢A3/B3/C0/D0、最終自檢A3/B3/C0/D0；獨立初審A6/B0/C0/D0、終審A6/B0/C0/D0。初次生成合格率100.00%。原PNG 11,198,593 bytes，WebP 1,627,296 bytes；12張基本住宅合成加2張追加，共14。生成單元實際起止2026-12-26T04:38:45.649Z～2026-12-26T04:43:55.025Z，其餘時間見上述原始紀錄與整批統整。平行工作不加總為牆鐘。六張合格正式匯入；ChatGPT外部A、使用者2026-12-26 12:56:53正式接受、不補修。


### 方案B造型改善｜08-03-female

- 候選：OpenAI ImageGen，獨立於原圖及母體直接參考。
- 新舊獨立判斷：A，採用新圖。西式低捲髮髻清晰可辨且後方有長垂卷尾，原側浪覆肩改善；保留銀S、黑絨袖、鞋及F3面貌比例。
- 生成紀錄：{"id": "08-03-female", "prompt": "Localized hairstyle edit, 白晝落在黑絨上. Style original long silver lavender hair into precisely recognizable western vintage low horizontal twisted chignon/low rolled coil at the rear nape, with a thin long gently curving tail emerging behind and visible beyond shoulder at back; preserve original small silver hair ribbon (refasten on low twist) and original soft front wisps. Do NOT make short hair, don't add ornaments. Preserve outfit completely: two black velvet sleeves and the silver S-shaped satin continuous sweeping stripe across black floor-length bias dress, shoes, original material reflections, all costume silhouette and elegant proportions exactly as first picture. First image is exact original edit target; second canonical player identity reference ONLY, do not copy its clothes. Retain full identity, face, age, lithesome proportions, hands, stance, footwear, complete original costume colors and original material detail outside specified edits. Full head-to-toe centered 2D semi-realistic hand-painted fantasy game sprite, same 2:3 1024x1536 native portrait, true transparent RGBA, no scenery, shadow, border, glow, cropped parts, text or additional props.", "start": "2026-12-26T10:39:36.023Z", "end": "2026-12-26T10:40:30.393Z", "calls": 1, "initial": 1, "repairs": 0, "regeneration": 0, "failures": 0, "self_review": "A候選：後枕低捲髻清楚可見，銀絲帶保留且後長尾與自然前髮留存，頸肩清爽；黑絨V領袖、連續銀緞S水滴曲線與鞋保持。F3臉略更明亮但輪廓一致，手足完整。"}
- 正式技術：[1024, 1536]，177876 bytes，SHA256 9c7448a49970ba61b720b93a18fe795958e162fe2fa5dabb0393c1b5c806616c；Alpha逐像素一致，實看深淺底與住宅通過。
