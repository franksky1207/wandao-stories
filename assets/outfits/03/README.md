# 03 時間學院｜三款造型美術規劃及生產紀錄

**第二批正式量產試驗：03院三款6／6內部美術及技術驗收合格、正式匯入，2026-12-26 12:36:32 ChatGPT外部A及使用者正式接受並結案。** 封版名稱和核心設計不變。

來源：[唯一正式學院完整創作稿](../../../world/academies/03-時間學院/完整創作稿.md)；[造型共同規範](../README.md)、[配置索引](../outfit-index.json)、[玩家母體](../00/README.md)及[全校橫向研究](../../../research/art/全校120款造型橫向美術研究.md)。本文件管理本院三主題設計與生產，不重複共同規則或另建平行索引。預定圖不等於可用素材；正式可用資料以[素材主表](../../manifest.json)為準。

## 01｜一般造型

- 正式識別ID：`outfit-03-01`
- 正式名稱：錯拍競跑衣
- 一般／進階定位：一般・遊藝民俗
- 核心設計概念：把遲到的動作變成衣服末端先長後短的兩種相位，像慢摔大賽選手
- 學院特色及世界觀關聯：錯拍節源於建城剪綵，慢摔大賽、慢霧躲避球
- 文化、文明及時代方向：中世紀民間節競：毛布活動褲襪與斜搭肩襟，以成對尾帶摺長短表示拍差
- 整體服裝輪廓：雙腿一鬆一收、上身腰止緊下身迴旋
- 主要配色：杏黃、石榴紅、鼠尾草、米棕
- 材質及服裝結構：彈性毛織、帆布、麻帶
- 男女共同辨識元素：同一套帶扣取兩不同位置，兩腿布量各異，腕帶錯位
- 男性完整造型設計：短髮後戴斜圓帽，交領米短身衣一側紅肩帶翻下成短尾，腰繫雙扣，左膝鼓褲襬右窄貼身褲襪，左右同色軟皮尖鞋
- 女性完整造型設計：長髮雙辮繞耳後，杏布髮帶垂不同長，米黃高領肩叉襟結於右臀，雙條紅束帶固定左右褲筒鼓度差，綠護膝斜縫及薄棕綁帶鞋
- 髮型、頭飾、鞋靴及配件：腰小旗兩枚不同下垂量，扣緊不動
- 特殊奇幻元素：圖樣重覆一短一長，無變速
- 母體辨識保護及生成注意事項：臉露原骨相、雙腿真實等長，髮色長度保留
- 與同院及跨院造型的差異化要求：以彈性毛織、帆布和左右鬆緊不等的褲襪表現競跑錯拍；02透明尼龍雨罩為出遊防雨，03漸染絲絨三層弧褶為工藝收藏。

- 本輪裁決及文字終驗：P2；來源 new-C-03-01；錯拍在整個腿部與肩襟的中世節慶競跑視覺，相比三色小丑長斗衣分流；保留03透明雨衣及季相高階漸染衣的獨立方向；全校終驗 A：A A：男女不等布量褲襪、腰尾帶實現錯拍競技，民間節裝差異可讀；真腿等長。；B A：男女腿量不等且固定旗尾，真正慢摔競裝，無需改真實肢體即有笑點。；C A：一鬆一收褲襪和錯拍束帶從衣體表達節典，不是貼圖。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第二批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-03-01-male-front](01/male-front.webp)|B/B|A/A|1024×1536|277,492|`0f34a2cd0ed0ab0c14e7046026f59e7796694798ae7577ce699e63a2a5329996`|
|女|[outfit-03-01-female-front](01/female-front.webp)|A/A|A/A|1024×1536|306,328|`0ad287e081fe0f8107f3d4fbb360593a0e7103775ed30f22172848d0018278b3`|

- 正式Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側M3銀髮骨相與自然立姿保持，肩襟紅色錯拍短尾、腰雙扣旗、雙腿一鬆一收很清楚。帽頂距畫布僅5px可見邊距，實際完整無裁切；尖鞋呈較圓的軟皮繫帶鞋，輕微視覺轉譯。；獨審M3臉與暖銀髮體態一致；雙色斜帽、米麻交領、紅織帶、雙扣與旗垂、鼠尾草緊褲與杏紅膝球褲明確異形同長肢體，手全且鞋完整。深淺底輪廓乾淨，頭帽留白偏窄但實體未裁。可用。；原PNG 1,894,819 bytes、SHA-256 `9e6cc1552be563716e48a445633a1d0ed2840e967bf043b6eb11eebf05441571`；alpha≥8邊距[265, 5, 270, 28]。住宅03,10（58%／50%／93%，可見高度729px、bounds=[508, 437, 745, 1166]、無越界）。
  - 實際生成提示詞：Create a NEW single full-body front-facing transparent RGBA portrait sprite for the fantasy academy RPG, directly referencing the precise attached LOCKED player mother image only. Preserve unmistakably the exact same person: face bone structure, feature placement, gray-blue eyes, base silver hair color, skin tone, 18–20 youthful adult appearance, natural realistic head/body proportions, natural relaxed expression, refined semi-realistic Japanese fantasy illustration paint, textile detail. Replace the entire outfit according to design, not face or body. Standing relaxed, empty anatomically complete hands visible, all head/hair/headgear, arms, both shoes and every cloth tip fully within canvas. Keep 3% long-edge transparent safety margin around topmost accessory and shoe soles, with side margins as needed, preserve normal height not disproportionately small. Portrait 2:3, true transparent alpha outside the person, no matte, fog, floor shadow, frame, text, logos, watermark, other objects or characters. Keep human leg length equal and ordinary. Design: 错拍競跑衣 asymmetrical medieval folk festival competition outfit, a humorous delayed-action runner's outfit. Apricot yellow, pomegranate red, sage, beige brown; elastic wool, canvas and hemp ties. Short warm-silver hair visible, slanted round cap worn back. Cross-collared beige short fitted upper garment, red diagonal shoulder sash folds down to a short tail. Two small belt buckles at intentionally offset positions, and two tiny fixed little flags of differing drop lengths. Left knee has a visibly broad puffed trouser leg to just below knee, right trouser leg narrow close-fitting hose; these are deliberately two different fabric volumes but both legs anatomically same length. Both shoes same-color soft brown pointed leather. Offset wrist bands. No floating effects; repeat short-long cloth geometry visibly.
- female：生成側F3臉型及銀紫長髮固定，編辮、杏髮帶、左右不同褲筒布量、紅束帶與綠膝護片可讀，結構自然，深淺底完整。；獨審F3灰藍眼、原頷線與銀紫長髮保持，雙編髮與長短杏帶、斜覆米色衣片、石榴袖帶、異體量褲管與同長雙腿、鼠尾草雙膝補布與旗幟均清楚；自然手足、無裁切、暗淺底乾淨。男女同主題不同襟法且民俗織紋一致。；原PNG 1,995,954 bytes、SHA-256 `b1e48384cba1b637015fa3d6428f651d2c9a830f5bfac8564a16a102c2fa2cfb`；alpha≥8邊距[255, 17, 271, 19]。住宅03,10（58%／50%／93%，可見高度727px、bounds=[506, 439, 748, 1166]、無越界）。
  - 實際生成提示詞：Create a NEW single full-body front-facing transparent RGBA portrait sprite for the fantasy academy RPG, directly referencing the precise attached LOCKED player mother image only. Preserve unmistakably the exact same person: face bone structure, feature placement, gray-blue eyes, base silver hair color, skin tone, 18–20 youthful adult appearance, natural realistic head/body proportions, natural relaxed expression, refined semi-realistic Japanese fantasy illustration paint, textile detail. Replace the entire outfit according to design, not face or body. Standing relaxed, empty anatomically complete hands visible, all head/hair/headgear, arms, both shoes and every cloth tip fully within canvas. Keep 3% long-edge transparent safety margin around topmost accessory and shoe soles, with side margins as needed, preserve normal height not disproportionately small. Portrait 2:3, true transparent alpha outside the person, no matte, fog, floor shadow, frame, text, logos, watermark, other objects or characters. Keep human leg length equal and ordinary. Design: 错拍競跑衣 asymmetrical medieval folk festival competition outfit, a humorous delayed-action runner's outfit. Apricot yellow, pomegranate red, sage, beige brown; elastic wool, canvas and hemp ties. Silver-lavender long hair two soft braids running behind ears, maintain length; apricot textile headband with two tails of different length. Cream-yellow high-neck diagonal shoulder wrap fastening at right hip, fitted waist. Two red textile bands fix the two trouser legs into visibly different amounts of fabric, one fuller puff and one fitted hose, both actual legs anatomically equal length. Sage green knee guards stitched diagonally, thin brown lace-up soft shoes. Two offset buckles, offset wrist bands, two small fixed waist flags with different lengths. No magic effect.

## 02｜一般造型

- 正式識別ID：`outfit-03-02`
- 正式名稱：拖尾晴雨衣
- 一般／進階定位：一般：雨原出遊
- 核心設計概念：原稿雨絲拖曳的長短讓防雨衣有兩段截然不同落襬
- 學院特色及世界觀關聯：滯汐原懸雨崖、水鳥搬巢、摘雨珠
- 文化、文明及時代方向：當代荷蘭都市雨具
- 整體服裝輪廓：前短後長、透明罩層
- 主要配色：煙銀、湖青、亮橙
- 材質及服裝結構：霧面防水尼龍、透明薄聚酯
- 男女共同辨識元素：肩前長短各異的縱條雨絲
- 男性完整造型設計：銀髮留瀏海，翹簷帽配湖青短雨外衣、透明前短後長腰罩、灰直筒褲、橙棕短雨靴
- 女性完整造型設計：銀紫髮低束留長尾，透明小帽簷、煙銀連帽及膝雨裙，湖青腰帶、灰色短防雨內搭褲（及膝雨裙外不可見內衣）與拼橙長筒雨靴
- 髮型、頭飾、鞋靴及配件：兩枚玻璃雨珠耳飾與袖釦
- 特殊奇幻元素：透明薄片只是衣料而非真的滯雨
- 母體辨識保護及生成注意事項：帽退後、露完整五官和髮色
- 與同院及跨院造型的差異化要求：透明前短後長腰罩／連帽及膝雨裙和防水尼龍主導雨原遊服；01競跑褲襪靠左右不等鼓度，03典藏靠漸染絲絨的交疊弧褶。

- 本輪裁決及文字終驗：P4；來源 current；全校裁決：保留真正可見的衣體特色與收藏用途，不能只為比例更換。三組具體理由見下方，對應同院其餘重創方向形成差異；全校終驗 B：A B：透明層前短後長，雙版雨靴罩衣完整契合懸雨，但都市雨具與其他兩題透明布量需區隔。；B B：透明雨罩及兩式雨靴可繪但仍是城市雨具，延遲意涵偏前後襬；普通可留。；C B：透明前短後長罩與及膝雨裙可畫；雨珠偏常見，與差異欄所稱箱衣不符。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第二批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-03-02-male-front](02/male-front.webp)|B/B|B/B|1024×1536|279,382|`f88293e66d998abe41b758ee541c41ddf0bcb12674cce3319801cee6086b64c8`|
|女|[outfit-03-02-female-front](02/female-front.webp)|B/B|B/B|1024×1536|256,308|`24932cdad5f75aaba434a03f9bdf56b3b5d6117683875d05688a681d900bc7df`|

- 正式Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側M3瀏海、臉部辨識保持，青色霧面短雨外套、透明拖尾腰罩、灰褲、橙棕靴具高度服裝差異。帽頂最低可見距邊0px、alpha≥128距3px，實看帽體弧形完整未截切；不為邊距重新生成。；獨審原M3臉／短髮辨識保留，透明小帽、湖青短防雨外套、橘色拉繩內襯、煙銀前短後長透明材質尾片、灰長褲及橘短雨靴完整。尾片有實際透明質感及前後長短差；帽頂α≥8觸畫布、α≥128距約3像素，頂弧仍可見但留白實在偏窄；手鞋均完整，不須僅因留白重抽。；原PNG 1,849,990 bytes、SHA-256 `4af853a916647a29fc21454da7147f7b3c31dbc2e59808d423c65475fbe1a760`；alpha≥8邊距[256, 0, 283, 20]。住宅03,10,37（58%／50%／93%，可見高度728px、bounds=[511, 438, 744, 1166]、無越界）。
  - 實際生成提示詞：Create a NEW single full-body front-facing transparent RGBA portrait sprite for the fantasy academy RPG, directly referencing the precise attached LOCKED player mother image only. Preserve unmistakably the exact same person: face bone structure, feature placement, gray-blue eyes, base silver hair color, skin tone, 18–20 youthful adult appearance, natural realistic head/body proportions, natural relaxed expression, refined semi-realistic Japanese fantasy illustration paint, textile detail. Replace the entire outfit according to design, not face or body. Standing relaxed, empty anatomically complete hands visible, all head/hair/headgear, arms, both shoes and every cloth tip fully within canvas. Keep 3% long-edge transparent safety margin around topmost accessory and shoe soles, with side margins as needed, preserve normal height not disproportionately small. Portrait 2:3, true transparent alpha outside the person, no matte, fog, floor shadow, frame, text, logos, watermark, other objects or characters. Keep human leg length equal and ordinary. Design: 拖尾晴雨衣 contemporary Dutch urban waterproof excursion garment, not a fantasy medieval coat. Smoky silver, lake teal, vivid orange. Silver-gray fringe remains visible beneath small upturned brim cap worn back. Lake teal short matte nylon rain jacket, a conspicuously thin clear polyester overskirt/waterproof waist guard, sharply shorter in front and hanging longer behind, transparent through material with visible rain-stripe seams of differing length down shoulders, silver tint. Gray straight trousers and orange-brown short rain boots. Two tiny glass raindrop details earrings and sleeve buttons. Clear fabric has no captured rain or magic; preserve garment shape and material, never expose underwear.
- female：生成側F3銀紫髮低束、容貌與身形一致，煙銀雨裙、青腰帶、橙雨靴及透明拖尾明確；前襬略高於及膝描述，但內搭僅露短防雨褲邊、非內衣，後襬接近及膝，符合核心前短後長設計。；獨審F3銀紫低束長髮、眼色、五官及年齡一致；煙銀連帽雨裙及前短後長透明尾片、湖青腰帶、橘色細條與高雨靴有自然穿著工藝，異於男性腰部獨立罩片。灰短褲略從透明前裙可辨，頭部小帽簷未呈現，衣色亦稍偏暖灰，均為非核心視覺微差；手足完整、透明邊乾淨，無重大問題。；原PNG 1,804,446 bytes、SHA-256 `5eea3f5712493f2f07830dda757f503fd6eedb37f91bdc444173046d380fd983`；alpha≥8邊距[259, 19, 279, 23]。住宅03,10,37（58%／50%／93%，可見高度727px、bounds=[508, 439, 746, 1166]、無越界）。
  - 實際生成提示詞：Create a NEW single full-body front-facing transparent RGBA portrait sprite for the fantasy academy RPG, directly referencing the precise attached LOCKED player mother image only. Preserve unmistakably the exact same person: face bone structure, feature placement, gray-blue eyes, base silver hair color, skin tone, 18–20 youthful adult appearance, natural realistic head/body proportions, natural relaxed expression, refined semi-realistic Japanese fantasy illustration paint, textile detail. Replace the entire outfit according to design, not face or body. Standing relaxed, empty anatomically complete hands visible, all head/hair/headgear, arms, both shoes and every cloth tip fully within canvas. Keep 3% long-edge transparent safety margin around topmost accessory and shoe soles, with side margins as needed, preserve normal height not disproportionately small. Portrait 2:3, true transparent alpha outside the person, no matte, fog, floor shadow, frame, text, logos, watermark, other objects or characters. Keep human leg length equal and ordinary. Design: 拖尾晴雨衣 contemporary Dutch urban waterproof outing garment, not fantasy medieval. Smoky silver, lake teal, vivid orange; matte nylon and transparent polyester. Silver-lavender long hair tied low with a long tail, face uncovered. Tiny transparent visor brim with hood worn back; smoky silver hooded knee-length rain dress with clear polyester outer hem shorter in front, extended rear hem; lake teal belt and discreet grey waterproof modest inner shorts, no underwear exposed. Orange patchwork knee-high waterproof boots. Shoulder rain-stripe seams of different lengths, tiny pair of glass raindrop earrings and sleeve buttons. Clearly realistic translucent fabric over modest opaque material. No actual falling rain or magic effects.

## 03｜進階造型

- 正式識別ID：`outfit-03-03`
- 正式名稱：餘暉三疊
- 一般／進階定位：進階・單體工藝收藏
- 核心設計概念：以半熟坡同樹多季及未定砂留下舊輪廓的現象，製成一套由三組清晰輪廓漸錯的服裝
- 學院特色及世界觀關聯：一§半熟坡與沉刻谷砂形滯留；定相砂生產故事背景
- 文化、文明及時代方向：韓國傳統摺衣與當代高階褶藝
- 整體服裝輪廓：垂直長衣，側面三段交疊弧褶像步伐殘影
- 主要配色：琥珀、胭脂、茶褐、霜白
- 材質及服裝結構：漸染絲絨、雙層雪紡、毛紗
- 男女共同辨識元素：三組同方向的長布片由右腰往左側延伸，每組顏色與長度不同，內層固定
- 男性完整造型設計：M3順短髮無帽，霜白短交領衫與三層錯拍左襬長衣罩片，茶褐長窄褲，琥珀皮靴
- 女性完整造型設計：F3銀紫長髮整束背後，胭脂小髮梳，白細領與琥珀腰線、漸層錯弧長裙、短內層至踝，咖色鞋
- 髮型、頭飾、鞋靴及配件：一枚半熟果形襟釦，沒有指針或齒輪
- 特殊奇幻元素：三層靜態殘影意象，非時間分身、緩速
- 母體辨識保護及生成注意事項：母體五官瞳髮全守，裙襬不遮全鞋
- 與同院及跨院造型的差異化要求：漸染絲絨和雙層雪紡構成長衣三疊弧褶，收藏價值在褶距與染層；01是彈性競跑褲襪，02是透明防水罩層，無此長褶工藝。

- 本輪裁決及文字終驗：P4；來源 current；全校裁決：保留真正可見的衣體特色與收藏用途，不能只為比例更換。三組具體理由見下方，對應同院其餘重創方向形成差異；全校終驗 B：A B：男交領與三片單側長衣女錯弧裙共享三層實染，時間殘影有因；韓式摺衣主要為男上衣，仍近高訂斜側。；B B：雙版長褶染層及三段殘影清晰，技藝珍貴但男長褲、女長側裙的同向腰弧仍重複。；C B：側腰三段弧褶確有時間殘影，卻依舊男窄褲女長裙，三帶外片重複風險。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第二批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-03-03-male-front](03/male-front.webp)|A/A|A/A|1024×1536|274,844|`c945f1c7008f99193687e4a73467802448294b0007e25485a5a9f34b00e0b7e6`|
|女|[outfit-03-03-female-front](03/female-front.webp)|A/A|A/A|1024×1536|329,726|`9a126b3b1695a11df3ec39c64fb4a54f7ab9f088d7b8a5bf0a2f9a25fe2c560e`|

- 正式Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側M3臉與銀髮辨識度穩定，琥珀胭脂茶褐霜白交領長片、三層同向錯弧、雙紗與絲絨對比明確，收藏工藝可讀，完整皮靴。；獨審M3原髮臉眼、身形及自然站姿保留；霜白交領短袖襯、琥珀胭脂雙色絲絨繡工、右腰果形扣牽引三層錯位薄紗弧擺、茶褲及秋色靴完整。衣紋垂勢自然，薄紗無誤作殘影分身或魔法光暈，手足清楚、無重大透明瑕疵。；原PNG 1,880,305 bytes、SHA-256 `ffcaaf5e1a40648ea4e0118773589097c4ee37102aee326261a7fb6f6b3e6421`；alpha≥8邊距[273, 11, 283, 21]。住宅03,10（58%／50%／93%，可見高度726px、bounds=[514, 440, 740, 1166]、無越界）。
  - 實際生成提示詞：Create a NEW single full-body front-facing transparent RGBA portrait sprite for the fantasy academy RPG, directly referencing the precise attached LOCKED player mother image only. Preserve unmistakably the exact same person: face bone structure, feature placement, gray-blue eyes, base silver hair color, skin tone, 18–20 youthful adult appearance, natural realistic head/body proportions, natural relaxed expression, refined semi-realistic Japanese fantasy illustration paint, textile detail. Replace the entire outfit according to design, not face or body. Standing relaxed, empty anatomically complete hands visible, all head/hair/headgear, arms, both shoes and every cloth tip fully within canvas. Keep 3% long-edge transparent safety margin around topmost accessory and shoe soles, with side margins as needed, preserve normal height not disproportionately small. Portrait 2:3, true transparent alpha outside the person, no matte, fog, floor shadow, frame, text, logos, watermark, other objects or characters. Keep human leg length equal and ordinary. Design: 餘暉三疊, advanced collectible Korean traditional folded wrap garment combined with contemporary couture pleating. Amber, rouge, tea-brown, frost white; ombré silk velvet, layered chiffon, wool yarn. Warm silver short hair tidy without hat. Frost-white short wrap-collar shirt, three FIXED layered long curving pleated panels sweeping from the right waist to the left side, in same direction but three visible different lengths and gradated colors, each rich amber, rouge, tea brown, like a static echo of step. Tea-brown long slim trousers visible and amber leather boots. One subtle half-ripe fruit shaped clasp. No clock gears, no hands, no floating mystical echoes or duplication; the layers are actual materially attached draped textile craftsmanship. Elegant prestige collectible, silhouette distinct from other two.
- female：生成側F3核心五官、瞳色、銀紫長髮、自然身形維持；三疊錯弧裙、琥珀腰線、霜白細領、半熟果釦精緻且完整，裙下咖色靴露出，深淺底無明顯殘色。；獨審F3五官／眼色／長銀紫髮完整保留，淡赭紅絨短褂、霜白交領、果形扣及琥珀高腰帶，三段杏、胭脂、茶漸層大弧薄紗疊裙，內霜白及踝裙與咖啡靴可辨，形成合理同主題高階工藝。裙幅及雙手都完整，未見角色漂移或異常透明殘邊。；原PNG 2,108,571 bytes、SHA-256 `9598c7ca2079eb51607a9cc76018afdeccbb525c67e4e2017de4a5a050bd5f36`；alpha≥8邊距[202, 16, 266, 18]。住宅03,10（58%／50%／93%，可見高度728px、bounds=[492, 438, 762, 1166]、無越界）。
  - 實際生成提示詞：Create a NEW single full-body front-facing transparent RGBA portrait sprite for the fantasy academy RPG, directly referencing the precise attached LOCKED player mother image only. Preserve unmistakably the exact same person: face bone structure, feature placement, gray-blue eyes, base silver hair color, skin tone, 18–20 youthful adult appearance, natural realistic head/body proportions, natural relaxed expression, refined semi-realistic Japanese fantasy illustration paint, textile detail. Replace the entire outfit according to design, not face or body. Standing relaxed, empty anatomically complete hands visible, all head/hair/headgear, arms, both shoes and every cloth tip fully within canvas. Keep 3% long-edge transparent safety margin around topmost accessory and shoe soles, with side margins as needed, preserve normal height not disproportionately small. Portrait 2:3, true transparent alpha outside the person, no matte, fog, floor shadow, frame, text, logos, watermark, other objects or characters. Keep human leg length equal and ordinary. Design: 餘暉三疊, advanced collectible Korean traditional folded garment combined with contemporary couture pleating. Amber, rouge, tea-brown, frost white; ombré silk velvet, layered chiffon, wool yarn. Long silver-lavender hair beautifully gathered behind, still visibly long, one tiny rouge hair comb. Frost-white slender collar and amber high waist. Three FIXED sweeping arc-shaped pleated long skirt layers flowing from right waist toward left, each visibly different length, color and opacity; graded amber to rouge to tea-brown, sculptural drapery like static step echoes. Fixed ankle-length inner layer, both coffee-colored shoes visible. Subtle half-ripe fruit clasp. No clock gears, animated effect, time clones, or floating pieces. Premium craft collectible; preserve recognizably F3 and natural consistent body.


## 生成者原始紀錄

# 03 時間學院｜生成側原始生產紀錄

- 開始六個平行ImageGen請求：2026-12-26T04:20:35.540Z（UTC）
- 生成側自檢及紀錄完成：2026-12-26T04:26:08.040196+00:00（UTC）
- 6個獨立生成請求、6次成功、0局修、0整圖重製、0工具失敗；原圖均直接參考對應封版母體WebP之無損像素解碼PNG，沒有串接其他換裝。
- 同批工具請求耗時包含等待，並行耗時不得相加。
- 自檢實際觀看每一張深、淺底整圖及臉部衣著局部；下述評級只屬生成者自檢，獨立審查另行執行。

## 01-male｜首次及最後自檢 B/B
- M3銀髮骨相與自然立姿保持，肩襟紅色錯拍短尾、腰雙扣旗、雙腿一鬆一收很清楚。帽頂距畫布僅5px可見邊距，實際完整無裁切；尖鞋呈較圓的軟皮繫帶鞋，輕微視覺轉譯。
- 首次請求實際耗時（含排隊）：256.901秒。
- 原生PNG：1,894,819 bytes，1024×1536，RGBA；alpha (0, 254)，alpha≥8 bbox=(265, 5, 754, 1508)，alpha≥128 bbox=(267, 7, 753, 1507)。
- 原圖 SHA-256：`9e6cc1552be563716e48a445633a1d0ed2840e967bf043b6eb11eebf05441571`。
- 原始輸出來源：`/workspace/scratch/8b2e2125c72e/generated_images/exec-696a0b22-b15a-4ed7-bf11-2fdca4e1efab.png`。

實際提示詞：

~~~text
Create a NEW single full-body front-facing transparent RGBA portrait sprite for the fantasy academy RPG, directly referencing the precise attached LOCKED player mother image only. Preserve unmistakably the exact same person: face bone structure, feature placement, gray-blue eyes, base silver hair color, skin tone, 18–20 youthful adult appearance, natural realistic head/body proportions, natural relaxed expression, refined semi-realistic Japanese fantasy illustration paint, textile detail. Replace the entire outfit according to design, not face or body. Standing relaxed, empty anatomically complete hands visible, all head/hair/headgear, arms, both shoes and every cloth tip fully within canvas. Keep 3% long-edge transparent safety margin around topmost accessory and shoe soles, with side margins as needed, preserve normal height not disproportionately small. Portrait 2:3, true transparent alpha outside the person, no matte, fog, floor shadow, frame, text, logos, watermark, other objects or characters. Keep human leg length equal and ordinary. Design: 错拍競跑衣 asymmetrical medieval folk festival competition outfit, a humorous delayed-action runner's outfit. Apricot yellow, pomegranate red, sage, beige brown; elastic wool, canvas and hemp ties. Short warm-silver hair visible, slanted round cap worn back. Cross-collared beige short fitted upper garment, red diagonal shoulder sash folds down to a short tail. Two small belt buckles at intentionally offset positions, and two tiny fixed little flags of differing drop lengths. Left knee has a visibly broad puffed trouser leg to just below knee, right trouser leg narrow close-fitting hose; these are deliberately two different fabric volumes but both legs anatomically same length. Both shoes same-color soft brown pointed leather. Offset wrist bands. No floating effects; repeat short-long cloth geometry visibly.
~~~

## 01-female｜首次及最後自檢 A/A
- F3臉型及銀紫長髮固定，編辮、杏髮帶、左右不同褲筒布量、紅束帶與綠膝護片可讀，結構自然，深淺底完整。
- 首次請求實際耗時（含排隊）：166.217秒。
- 原生PNG：1,995,954 bytes，1024×1536，RGBA；alpha (0, 254)，alpha≥8 bbox=(255, 17, 753, 1517)，alpha≥128 bbox=(256, 18, 752, 1515)。
- 原圖 SHA-256：`b1e48384cba1b637015fa3d6428f651d2c9a830f5bfac8564a16a102c2fa2cfb`。
- 原始輸出來源：`/workspace/scratch/8b2e2125c72e/generated_images/exec-d5f059c5-4e74-494b-aeaf-ef1611f0f5a1.png`。

實際提示詞：

~~~text
Create a NEW single full-body front-facing transparent RGBA portrait sprite for the fantasy academy RPG, directly referencing the precise attached LOCKED player mother image only. Preserve unmistakably the exact same person: face bone structure, feature placement, gray-blue eyes, base silver hair color, skin tone, 18–20 youthful adult appearance, natural realistic head/body proportions, natural relaxed expression, refined semi-realistic Japanese fantasy illustration paint, textile detail. Replace the entire outfit according to design, not face or body. Standing relaxed, empty anatomically complete hands visible, all head/hair/headgear, arms, both shoes and every cloth tip fully within canvas. Keep 3% long-edge transparent safety margin around topmost accessory and shoe soles, with side margins as needed, preserve normal height not disproportionately small. Portrait 2:3, true transparent alpha outside the person, no matte, fog, floor shadow, frame, text, logos, watermark, other objects or characters. Keep human leg length equal and ordinary. Design: 错拍競跑衣 asymmetrical medieval folk festival competition outfit, a humorous delayed-action runner's outfit. Apricot yellow, pomegranate red, sage, beige brown; elastic wool, canvas and hemp ties. Silver-lavender long hair two soft braids running behind ears, maintain length; apricot textile headband with two tails of different length. Cream-yellow high-neck diagonal shoulder wrap fastening at right hip, fitted waist. Two red textile bands fix the two trouser legs into visibly different amounts of fabric, one fuller puff and one fitted hose, both actual legs anatomically equal length. Sage green knee guards stitched diagonally, thin brown lace-up soft shoes. Two offset buckles, offset wrist bands, two small fixed waist flags with different lengths. No magic effect.
~~~

## 02-male｜首次及最後自檢 B/B
- M3瀏海、臉部辨識保持，青色霧面短雨外套、透明拖尾腰罩、灰褲、橙棕靴具高度服裝差異。帽頂最低可見距邊0px、alpha≥128距3px，實看帽體弧形完整未截切；不為邊距重新生成。
- 首次請求實際耗時（含排隊）：120.872秒。
- 原生PNG：1,849,990 bytes，1024×1536，RGBA；alpha (0, 254)，alpha≥8 bbox=(256, 0, 741, 1516)，alpha≥128 bbox=(257, 3, 740, 1516)。
- 原圖 SHA-256：`4af853a916647a29fc21454da7147f7b3c31dbc2e59808d423c65475fbe1a760`。
- 原始輸出來源：`/workspace/scratch/8b2e2125c72e/generated_images/exec-5f205576-78e8-4d36-8ab8-2293742f7c94.png`。

實際提示詞：

~~~text
Create a NEW single full-body front-facing transparent RGBA portrait sprite for the fantasy academy RPG, directly referencing the precise attached LOCKED player mother image only. Preserve unmistakably the exact same person: face bone structure, feature placement, gray-blue eyes, base silver hair color, skin tone, 18–20 youthful adult appearance, natural realistic head/body proportions, natural relaxed expression, refined semi-realistic Japanese fantasy illustration paint, textile detail. Replace the entire outfit according to design, not face or body. Standing relaxed, empty anatomically complete hands visible, all head/hair/headgear, arms, both shoes and every cloth tip fully within canvas. Keep 3% long-edge transparent safety margin around topmost accessory and shoe soles, with side margins as needed, preserve normal height not disproportionately small. Portrait 2:3, true transparent alpha outside the person, no matte, fog, floor shadow, frame, text, logos, watermark, other objects or characters. Keep human leg length equal and ordinary. Design: 拖尾晴雨衣 contemporary Dutch urban waterproof excursion garment, not a fantasy medieval coat. Smoky silver, lake teal, vivid orange. Silver-gray fringe remains visible beneath small upturned brim cap worn back. Lake teal short matte nylon rain jacket, a conspicuously thin clear polyester overskirt/waterproof waist guard, sharply shorter in front and hanging longer behind, transparent through material with visible rain-stripe seams of differing length down shoulders, silver tint. Gray straight trousers and orange-brown short rain boots. Two tiny glass raindrop details earrings and sleeve buttons. Clear fabric has no captured rain or magic; preserve garment shape and material, never expose underwear.
~~~

## 02-female｜首次及最後自檢 B/B
- F3銀紫髮低束、容貌與身形一致，煙銀雨裙、青腰帶、橙雨靴及透明拖尾明確；前襬略高於及膝描述，但內搭僅露短防雨褲邊、非內衣，後襬接近及膝，符合核心前短後長設計。
- 首次請求實際耗時（含排隊）：48.457秒。
- 原生PNG：1,804,446 bytes，1024×1536，RGBA；alpha (0, 254)，alpha≥8 bbox=(259, 19, 745, 1513)，alpha≥128 bbox=(259, 22, 745, 1512)。
- 原圖 SHA-256：`5eea3f5712493f2f07830dda757f503fd6eedb37f91bdc444173046d380fd983`。
- 原始輸出來源：`/workspace/scratch/8b2e2125c72e/generated_images/exec-ba0683a1-2248-4009-b878-7091d1f5d3ae.png`。

實際提示詞：

~~~text
Create a NEW single full-body front-facing transparent RGBA portrait sprite for the fantasy academy RPG, directly referencing the precise attached LOCKED player mother image only. Preserve unmistakably the exact same person: face bone structure, feature placement, gray-blue eyes, base silver hair color, skin tone, 18–20 youthful adult appearance, natural realistic head/body proportions, natural relaxed expression, refined semi-realistic Japanese fantasy illustration paint, textile detail. Replace the entire outfit according to design, not face or body. Standing relaxed, empty anatomically complete hands visible, all head/hair/headgear, arms, both shoes and every cloth tip fully within canvas. Keep 3% long-edge transparent safety margin around topmost accessory and shoe soles, with side margins as needed, preserve normal height not disproportionately small. Portrait 2:3, true transparent alpha outside the person, no matte, fog, floor shadow, frame, text, logos, watermark, other objects or characters. Keep human leg length equal and ordinary. Design: 拖尾晴雨衣 contemporary Dutch urban waterproof outing garment, not fantasy medieval. Smoky silver, lake teal, vivid orange; matte nylon and transparent polyester. Silver-lavender long hair tied low with a long tail, face uncovered. Tiny transparent visor brim with hood worn back; smoky silver hooded knee-length rain dress with clear polyester outer hem shorter in front, extended rear hem; lake teal belt and discreet grey waterproof modest inner shorts, no underwear exposed. Orange patchwork knee-high waterproof boots. Shoulder rain-stripe seams of different lengths, tiny pair of glass raindrop earrings and sleeve buttons. Clearly realistic translucent fabric over modest opaque material. No actual falling rain or magic effects.
~~~

## 03-male｜首次及最後自檢 A/A
- M3臉與銀髮辨識度穩定，琥珀胭脂茶褐霜白交領長片、三層同向錯弧、雙紗與絲絨對比明確，收藏工藝可讀，完整皮靴。
- 首次請求實際耗時（含排隊）：83.757秒。
- 原生PNG：1,880,305 bytes，1024×1536，RGBA；alpha (0, 254)，alpha≥8 bbox=(273, 11, 741, 1515)，alpha≥128 bbox=(274, 14, 740, 1514)。
- 原圖 SHA-256：`ffcaaf5e1a40648ea4e0118773589097c4ee37102aee326261a7fb6f6b3e6421`。
- 原始輸出來源：`/workspace/scratch/8b2e2125c72e/generated_images/exec-dbddb9ef-dfe4-4885-b342-67c70bc4d55c.png`。

實際提示詞：

~~~text
Create a NEW single full-body front-facing transparent RGBA portrait sprite for the fantasy academy RPG, directly referencing the precise attached LOCKED player mother image only. Preserve unmistakably the exact same person: face bone structure, feature placement, gray-blue eyes, base silver hair color, skin tone, 18–20 youthful adult appearance, natural realistic head/body proportions, natural relaxed expression, refined semi-realistic Japanese fantasy illustration paint, textile detail. Replace the entire outfit according to design, not face or body. Standing relaxed, empty anatomically complete hands visible, all head/hair/headgear, arms, both shoes and every cloth tip fully within canvas. Keep 3% long-edge transparent safety margin around topmost accessory and shoe soles, with side margins as needed, preserve normal height not disproportionately small. Portrait 2:3, true transparent alpha outside the person, no matte, fog, floor shadow, frame, text, logos, watermark, other objects or characters. Keep human leg length equal and ordinary. Design: 餘暉三疊, advanced collectible Korean traditional folded wrap garment combined with contemporary couture pleating. Amber, rouge, tea-brown, frost white; ombré silk velvet, layered chiffon, wool yarn. Warm silver short hair tidy without hat. Frost-white short wrap-collar shirt, three FIXED layered long curving pleated panels sweeping from the right waist to the left side, in same direction but three visible different lengths and gradated colors, each rich amber, rouge, tea brown, like a static echo of step. Tea-brown long slim trousers visible and amber leather boots. One subtle half-ripe fruit shaped clasp. No clock gears, no hands, no floating mystical echoes or duplication; the layers are actual materially attached draped textile craftsmanship. Elegant prestige collectible, silhouette distinct from other two.
~~~

## 03-female｜首次及最後自檢 A/A
- F3核心五官、瞳色、銀紫長髮、自然身形維持；三疊錯弧裙、琥珀腰線、霜白細領、半熟果釦精緻且完整，裙下咖色靴露出，深淺底無明顯殘色。
- 首次請求實際耗時（含排隊）：216.055秒。
- 原生PNG：2,108,571 bytes，1024×1536，RGBA；alpha (0, 254)，alpha≥8 bbox=(202, 16, 758, 1518)，alpha≥128 bbox=(203, 17, 758, 1518)。
- 原圖 SHA-256：`9598c7ca2079eb51607a9cc76018afdeccbb525c67e4e2017de4a5a050bd5f36`。
- 原始輸出來源：`/workspace/scratch/8b2e2125c72e/generated_images/exec-8b3b6383-1031-4c6d-b1c2-484ea38a8217.png`。

實際提示詞：

~~~text
Create a NEW single full-body front-facing transparent RGBA portrait sprite for the fantasy academy RPG, directly referencing the precise attached LOCKED player mother image only. Preserve unmistakably the exact same person: face bone structure, feature placement, gray-blue eyes, base silver hair color, skin tone, 18–20 youthful adult appearance, natural realistic head/body proportions, natural relaxed expression, refined semi-realistic Japanese fantasy illustration paint, textile detail. Replace the entire outfit according to design, not face or body. Standing relaxed, empty anatomically complete hands visible, all head/hair/headgear, arms, both shoes and every cloth tip fully within canvas. Keep 3% long-edge transparent safety margin around topmost accessory and shoe soles, with side margins as needed, preserve normal height not disproportionately small. Portrait 2:3, true transparent alpha outside the person, no matte, fog, floor shadow, frame, text, logos, watermark, other objects or characters. Keep human leg length equal and ordinary. Design: 餘暉三疊, advanced collectible Korean traditional folded garment combined with contemporary couture pleating. Amber, rouge, tea-brown, frost white; ombré silk velvet, layered chiffon, wool yarn. Long silver-lavender hair beautifully gathered behind, still visibly long, one tiny rouge hair comb. Frost-white slender collar and amber high waist. Three FIXED sweeping arc-shaped pleated long skirt layers flowing from right waist toward left, each visibly different length, color and opacity; graded amber to rouge to tea-brown, sculptural drapery like static step echoes. Fixed ankle-length inner layer, both coffee-colored shoes visible. Subtle half-ripe fruit clasp. No clock gears, animated effect, time clones, or floating pieces. Premium craft collectible; preserve recognizably F3 and natural consistent body.
~~~

## 獨立美術審查紀錄

## 03 獨立美術審查（獨立單元 batch2_review_a）

未參與生成、不讀生成者自評。事前讀取封版之兩院README、共同規範、母體紀錄，實看M3/F3及01-01、18-01、25-02、32-01代表NPC。現行候選來源逐張實際看原PNG的深淺底、全身與母體局部臉部對照、手足、透明邊；另建立六圖院內比較（同母體及男女主題）。

準備約12:20起；各張實際審查時間見表，完成：12:27:11 (UTC+8)。本階段兩院審查穿插，不能加總為整批牆鐘耗時。

|造型|性別|首次|最終|觀看紀錄時間|具體理由|
|---|---|---|---|---|---|
|01|male|A|A|12:25:42|M3臉與暖銀髮體態一致；雙色斜帽、米麻交領、紅織帶、雙扣與旗垂、鼠尾草緊褲與杏紅膝球褲明確異形同長肢體，手全且鞋完整。深淺底輪廓乾淨，頭帽留白偏窄但實體未裁。可用。|
|01|female|A|A|12:25:49|F3灰藍眼、原頷線與銀紫長髮保持，雙編髮與長短杏帶、斜覆米色衣片、石榴袖帶、異體量褲管與同長雙腿、鼠尾草雙膝補布與旗幟均清楚；自然手足、無裁切、暗淺底乾淨。男女同主題不同襟法且民俗織紋一致。|
|02|male|B|B|12:25:58|原M3臉／短髮辨識保留，透明小帽、湖青短防雨外套、橘色拉繩內襯、煙銀前短後長透明材質尾片、灰長褲及橘短雨靴完整。尾片有實際透明質感及前後長短差；帽頂α≥8觸畫布、α≥128距約3像素，頂弧仍可見但留白實在偏窄；手鞋均完整，不須僅因留白重抽。|
|02|female|B|B|12:26:07|F3銀紫低束長髮、眼色、五官及年齡一致；煙銀連帽雨裙及前短後長透明尾片、湖青腰帶、橘色細條與高雨靴有自然穿著工藝，異於男性腰部獨立罩片。灰短褲略從透明前裙可辨，頭部小帽簷未呈現，衣色亦稍偏暖灰，均為非核心視覺微差；手足完整、透明邊乾淨，無重大問題。|
|03|male|A|A|12:26:15|M3原髮臉眼、身形及自然站姿保留；霜白交領短袖襯、琥珀胭脂雙色絲絨繡工、右腰果形扣牽引三層錯位薄紗弧擺、茶褲及秋色靴完整。衣紋垂勢自然，薄紗無誤作殘影分身或魔法光暈，手足清楚、無重大透明瑕疵。|
|03|female|A|A|12:26:24|F3五官／眼色／長銀紫髮完整保留，淡赭紅絨短褂、霜白交領、果形扣及琥珀高腰帶，三段杏、胭脂、茶漸層大弧薄紗疊裙，內霜白及踝裙與咖啡靴可辨，形成合理同主題高階工藝。裙幅及雙手都完整，未見角色漂移或異常透明殘邊。|

### 院內橫向/男女配對

競跑款異寬同長雙腿剪裁，短帽和旗幟民俗織造；晴雨現代機能款有透明長後尾與橘／青色亮點；餘暉進階為三色分層斜弧薄紗＋交領絨布、果扣，高階工藝而非雨尾重複。男女競跑各自異形剪裁，雨裝為男短衣獨立腰罩與女束腰連雨裙，餘暉為男三層單側腰披配褲與女連續及踝裙。六圖與母體並排確認五官／年齡／身形未漂移；三主題文化、時代、材料、剪裁有實質差別。進階的暖漸層和優雅垂勢比兩個一般款更像收藏主題。首次六圖與最終PNG逐檔cmp完全相同。

首次與最終評級A4／B2／C0／D0；無必要局修、重製。B為具體可接受輕微不足，無需追求全A而變更合格作品。住宅實景及正式WebP技術驗收由其他獨立工作單元承接，不在此宣稱完成。

## 住宅合成與正式技術驗收

主協調者實看6張原PNG/正式WebP深淺底前後對照、03／10各六張、37追加02男女半透明雨罩，共14張通過。錯拍左右不同褲腿、餘暉層疊衣及雨罩在亮室內及暗暖夜底均可辨，37海宅冷灰地板上透明下襬邊緣和橘靴清楚，無異常殘留或遮蓋；03男帽與雨衣罩式剪裁實際不影響臉、人體比例與足端，無越界、不需調整58%／50%／93%。原生PNG與正式WebP的視覺、Alpha零差異、格式尺寸、容量雜湊均合格，非實機驗證。


## 院別統計

首生6、局修0、重製0、工具失敗0；初次自檢A3/B3/C0/D0、最終自檢A3/B3/C0/D0；獨立初審A4/B2/C0/D0、終審A4/B2/C0/D0。初次生成合格率100.00%。原PNG 11,534,085 bytes，WebP 1,724,080 bytes；12張基本住宅合成加2張追加，共14。生成單元實際起止2026-12-26T04:20:35.540Z～2026-12-26T04:26:08.040196+00:00，其餘時間見上述原始紀錄與整批統整。平行工作不加總為牆鐘。六張合格正式匯入；等待外部複核及使用者裁決。

**正式結案：** 第二批2026-12-26 12:36:32外部A通過，使用者接受全部8張B，本院原6張無需補修，圖片及技術資料不變。


### 方案B造型改善｜03-02-female

- 候選：OpenAI ImageGen，獨立於原圖及母體直接參考。
- 新舊獨立判斷：A，採用新圖。低背束明確，雨衣帽口、頸肩及右上透明外罩不再被長髮遮，衣型、青腰帶、橙靴及透料均保持，F3面貌穩定；淨增益。正式採用仍需合成確認腿旁/後襬透料。
- 生成紀錄：{"id": "03-02-female", "tool": "OpenAI ImageGen", "start": "2026-12-26T10:38:30Z", "end": "2026-12-26T10:39:58Z", "timestamp_note": "approx observed; script exact timestamps retained and updated when generation cell returns", "prompt": "Use case: identity-preserve edit for a finished fantasy game character asset. Image 1 is the ORIGINAL approved edit target and design authority; image 2 is the official character base solely for face, eye color, hair color, identity and anatomy. Retain original high-quality semi-realistic painted 2D RPG style and same facial identity, expression, age, body proportion, hands and feet, full straight-on pose. Match original palette, fabric detail, light, costume silhouette, non-target parts and exact full-height framing with some transparent margin. Do not copy base clothing, no redesign. True transparent RGBA background including gaps, no checkerboard, glow, backdrop, shadow ground, labels or watermark. Native portrait 2:3, full head-to-toe, uncropped.\nChange hairstyle only: make a clearly rear-centred long low ponytail tied at nape, long hair behind back with subtle visible lower tail along side of waist, not a mass flung over one shoulder. Preserve existing lowered transparent hood mouth and rim fully visible, orange drawstrings and boots, teal belt and all translucent coat construction. Maintain actual translucent raincoat material and correct alpha, not opaque silver fabric.", "initial": 1, "local_edit": 0, "regeneration": 0, "tool_failure": 0, "calls": 1, "self_grade": "A", "self_review": "低背馬尾令透明帽口外緣可讀，原雨衣與靴保持。"}
- 正式技術：[1024, 1536]，249122 bytes，SHA256 db7e716b5135d88d780e4ece5989a5cf4b952788eb74aa613b21204ec5968e27；Alpha逐像素一致，實看深淺底與住宅通過。
