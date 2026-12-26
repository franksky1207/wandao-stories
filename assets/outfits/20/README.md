# 20 機械學院｜三款造型美術規劃及生產紀錄

**第四批正式量產：20院三款6／6內部美術及技術驗收合格、正式匯入，ChatGPT外部A及使用者正式結案。** 封版名稱和核心設計不變。

來源：[唯一正式學院完整創作稿](../../../world/academies/20-機械學院/完整創作稿.md)；[造型共同規範](../README.md)、[配置索引](../outfit-index.json)、[玩家母體](../00/README.md)及[全校橫向研究](../../../research/art/全校120款造型橫向美術研究.md)。本文件管理本院三主題設計與生產，不重複共同規則或另建平行索引。預定圖不等於可用素材；正式可用資料以[素材主表](../../manifest.json)為準。

## 01｜一般造型

- 正式識別ID：`outfit-20-01`
- 正式名稱：齒輪家事服
- 一般／進階定位：一般・機械居民奇服
- 核心設計概念：百幕機城家務機械有家人綽號，衣物呈現家庭工具形狀而不是藍領制服
- 學院特色及世界觀關聯：走物巷、老清掃器叫爸、祖母揉麵機改搖床
- 文化、文明及時代方向：早期機巧文明：皮甲護袖、亞麻圍身與布製機件形袖包，收束以金屬皮帶扣
- 整體服裝輪廓：胸厚、腰側圓包、肘下壓短
- 主要配色：胭脂棕、米灰、琺瑯綠
- 材質及服裝結構：黃銅、皮革、亞麻布
- 男女共同辨識元素：胸前布褶像齒輪袋，肩襟雙橢圓銅扣；不裸露危險機件
- 男性完整造型設計：男短髮戴琺瑯小平帽，米麻立領衣上皮革護胸，棕褐圍裙從腰繞雙腿形成過膝布筒、綠牛皮護袖，粗皮平靴
- 女性完整造型設計：女長髮背辮固定小銅夾，琺瑯綠麻領襟長袖衣套棕色整身薄皮圍護，腰雙圓布包收至膝，米白護腿及銅扣棕靴
- 髮型、頭飾、鞋靴及配件：耳旁銅匙造型片，腰皮袋可見縫線
- 特殊奇幻元素：器物輪廓而已，不是機械操作工具
- 母體辨識保護及生成注意事項：保M3/F3人類臉形髮長與眼
- 與同院及跨院造型的差異化要求：黃銅配皮革亞麻、護胸圍裙及圓腰包構成家務操作衣；02錦布誇張橢圓腿筒是競演，03陶複甲合金分節全機裝是收藏。

- 本輪裁決及文字終驗：P1；來源 new-C-20-01；齒輪家事服的皮革與麻布圍身、古早齒輪形布囊及皮帶扣讓早期機巧生活從衣制直觀可見，男女同皮圍護及囊體各異。20-02的車輪布戲衣更歡樂、20-03的白銀機甲以真正高階外殼量感取勝，因此01不搶高階機甲；全校終驗 A：A A：黃銅扣皮甲護袖與男腿筒圍裙女整身薄皮護衣形成早期機巧家務工匠，不是現代工裝。；B A：皮護胸、齒輪袋、圍身筒及銅綠衣具奇機居民工藝，兩性皆不只是工裝。；C A：覆皮胸及圍護布筒/圓包整身家務工具，非藍領制服。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第四批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-20-01-male-front](01/male-front.webp)|A/A|A/A|1024×1536|279,378|`28c020efccdbef47d9e7595bb120860ece0eb0665a3dbea4e2a734dd38593aa2`|
|女|[outfit-20-01-female-front](01/female-front.webp)|A/A|A/A|1024×1536|256,120|`bf0c5ec97f26ec07a63b01016346366832ad42477099332f6491d724f0f151df`|

- Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側M3臉髮灰藍瞳與年齡體態保持；琺瑯綠小平帽、米麻立領、棕皮護胸雙橢圓銅扣與柔布齒輪袋、雙腿過膝布筒式長圍裙、綠皮護袖、粗皮平靴。齒輪半形布縫是家務工藝、無機件。原生透明輪廓和手足完整。；獨審琺瑯綠帽、米麻立領衣加棕皮護胸、齒輪胸袋和銅扣、圍身過膝布筒及綠護腕、粗皮靴，機巧家事衣不是戰甲，M3保持。（獨審B於用量中斷前實看初審，後續僅院內配對確認，沿用原判。）；原PNG 1,958,662 bytes、SHA-256 `e4eb06d0c7e37f5f2c526446307fd29cd6fb50eafb7e3370b48b92e85ae695bc`；alpha≥8邊距[270, 9, 285, 15]。住宅03,10（58%／50%／93%，可見高度728px、bounds=[514, 438, 740, 1166]、無越界）。
  - 實際生成提示詞：Use case: identity-preserve, full body transparent character outfit art for a fantasy RPG. Reference image is the sole official character identity; preserve exactly the same face identity, age 18-20, grey-blue eyes, skin tone, original 7-7.5 head adult proportions and refined painterly semi-realistic Japanese fantasy art style, same realistic textile detailing and subtle warm-neutral light. Create an outfit replacement, not another person. Full body head-to-toe portrait on genuine RGBA transparent background with no opaque haze, floor, shadow, checkerboard, text, watermark, scenery, objects in hands. Natural warm neutral expression and subtle varied natural stance, both hands anatomically correct, footwear complete, generous uniform clear transparent edge margin 2% of long side on all sides, do not crop head, hair, soles or sleeves. Show complete adult body. One character only. Male protagonist warm silver-grey pink short hair, little flat enamel-green cap revealing face. Costume '齒輪家事服' whimsical early mechanical domestic-town life, NOT industrial modern uniform or armor. Ivory grey linen stand collar shirt, thick russet brown leather chest bib with soft pleated fabric gear-shaped pockets, two oval brass clasps. Brown wrap apron creates a true over-knee cloth tubular enclosing silhouette around both legs, must walk normally, understated utilitarian construction with hip rounded pockets. Green leather short forearm guards, rough brown flat boots, small brass spoon-shaped earring, stitched belt pouch. Green enamel, rouge brown, ivory grey, brass, rough linen leather. Subtle relaxed stance one arm loosely held away without tool. The household tool shapes are just tailoring, no exposed machine parts. No hand props.
- female：生成側F3原五官灰藍瞳、銀紫長辮和髮扣保留；琺瑯綠交領長袖、棕皮整身圍護、齒狀邊及胸褶、雙橢圓銅扣與腰雙圓布包、米白護腿，銅扣棕靴。自然重心前後腳、一手近腰，完整四肢及透明邊。；獨審F3面容、銀紫背辮銅夾、綠麻領襟、棕皮整身圍護和胸前齒圓布褶、雙黃銅扣均清楚，兩袋及綁腿皮靴符合日常機巧工藝；袋口兩種型式不損概念。深淺底、手足與髮絲輪廓完整。 另獨審B觀點：偏一般工匠圍裙、胸輪褶較男性低調，仍合格；主判A，因胸前齒圓輪廓、黃銅雙扣及完整圍護已充分表現家事服。；原PNG 1,813,555 bytes、SHA-256 `01740196fd18512417751733413c002ffa4f10d728b8f842bc63ad168b2b98d1`；alpha≥8邊距[257, 20, 285, 19]。住宅03,10（58%／50%／93%，可見高度728px、bounds=[510, 438, 745, 1166]、無越界）。
  - 實際生成提示詞：Use case: identity-preserve, full body transparent character outfit art for a fantasy RPG. Reference image is the sole official character identity; preserve exactly the same face identity, age 18-20, grey-blue eyes, skin tone, original 7-7.5 head adult proportions and refined painterly semi-realistic Japanese fantasy art style, same realistic textile detailing and subtle warm-neutral light. Create an outfit replacement, not another person. Full body head-to-toe portrait on genuine RGBA transparent background with no opaque haze, floor, shadow, checkerboard, text, watermark, scenery, objects in hands. Natural warm neutral expression and subtle varied natural stance, both hands anatomically correct, footwear complete, generous uniform clear transparent edge margin 2% of long side on all sides, do not crop head, hair, soles or sleeves. Show complete adult body. One character only. Female protagonist pale silver-lavender waist length hair styled in a long braid falling behind her shoulder, fastened with little brass clip. Costume '齒輪家事服' whimsical early mechanical town household clothing. Green enamel-toned linen crossover collar long sleeve shirt under a full-body thin russet-brown leather protective apron wrap falling to knees, two clearly visible different rounded soft cloth waist pockets like household gear pouches, waist taper, chest pleats like gear-shaped bags, two oval brass clasps by shoulder seams. Ivory leg wraps, brown brass-buckled short boots, small brass spoon-shaped ear charm, stitched pouch. Soft pleated and stitched early-town craft, no real machine parts, not modern work uniform, not combat armor. A warm natural front stance, one foot slightly forward and one forearm softly bent.

## 02｜一般造型

- 正式識別ID：`outfit-20-02`
- 正式名稱：不動大賽冠軍
- 一般／進階定位：一般・荒謬競演
- 核心設計概念：把不會動的稀有自行車轉為故意笨重的古早騎乘慶典奇服，不是自行車運動裝
- 學院特色及世界觀關聯：不會動的自行車最稀有、百幕山物件合演
- 文化、文明及時代方向：工業遊藝文明：多層車輪織帶穿在寬布筒身上，無機械零件外露，舊馬戲競賽衣以布包輪紋為主
- 整體服裝輪廓：腰以下兩隻大橢圓腿筒，肩上窄小衣
- 主要配色：明黃、墨藍、磚紅、白
- 材質及服裝結構：斜紋錦布、軟皮、厚布帶
- 男女共同辨識元素：膝邊織車輪幅線、斜繫輪紋帶，靴底印鏈紋
- 男性完整造型設計：男短髮後戴明黃圓帽，藍白立領條襟衫，磚紅腰帶連兩條黃藍大橢圓布腿筒到膝下，深藍長襪、黑皮翹尖鞋
- 女性完整造型設計：女長髮高辮從帽後垂，紅白斜戴便帽，明黃無袖高領主衣下縫兩隻深藍輪紋大布腿罩，白細長內袖、紅長襪和厚底藍紅鞋
- 髮型、頭飾、鞋靴及配件：肩布章一個不動輪，無真輪或輔助移動件
- 特殊奇幻元素：輪廓笨重是喜劇視覺，不提供代步機能
- 母體辨識保護及生成注意事項：正常人四肢眼臉與母體髮
- 與同院及跨院造型的差異化要求：斜紋錦布、厚帶形成窄上身和雙巨橢圓膝筒的競演輪廓；01皮革亞麻圍衣為家務，03陶複合金厚肩分節甲為全身機裝。

- 本輪裁決及文字終驗：P1；來源 new-C-20-02；不動大賽冠軍以兩個真正可穿的橢圓布筒及織輻模仿競賽輪，冠帽、短襟和雙輪腿形成遊藝節的整體剪影，與01棕皮家務圍裝和03完整關節甲區分最大；全校終驗 A：A A：男女雙橢圓腿筒、輪紋幅線、斜繫帶與不動輪章幽默整身，保真腳可繪。；B A：雙輪橢圓腿筒及不同騎乘帽鞋，使不動大賽完整造型而非小車章。；C A：兩大橢圓輪腿筒為最大輪廓且男女皆有，不動車競演鮮明。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第四批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-20-02-male-front](02/male-front.webp)|A/A|A/A|1024×1536|345,434|`6527c04a4809f4ecbad434c9ef39f290f99dc716729b25dbf6ab0540de7797c7`|
|女|[outfit-20-02-female-front](02/female-front.webp)|A/A|A/A|1024×1536|369,834|`6a94830fec987af87025b2c74d9292b85b1de75fd4b352b475950cf27377ce0c`|

- Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側M3原臉銀暖髮藍灰瞳穩定；明黃圓帽、藍白條襟、磚紅腰帶、輪紋斜帶與布章、兩獨立巨橢圓黃藍腿筒及織車輻、深藍襪與黑翹尖鞋鏈紋清楚，真布沒有機械代步構件。安全邊距帽頂窄但完整無切，人體腳鞋雙手和透明邊緣通過。；獨審黃藍大橢圓布腿筒和輪紋織帶、條襟衣黃帽磚紅腰帶與翹鞋鏈紋，布製輪廓幽默無真機械；M3身份、足尖完整。（獨審B於用量中斷前實看初審，後續僅院內配對確認，沿用原判。）；原PNG 2,081,861 bytes、SHA-256 `92c8e9e7dc8c949b303b17f5c51a86088e170b81eccf5078c7ac7a3138968e3d`；alpha≥8邊距[245, 2, 251, 24]。住宅03,10,37（58%／50%／93%，可見高度728px、bounds=[500, 438, 754, 1166]、無越界）。
  - 實際生成提示詞：Use case: identity-preserve, full body transparent character outfit art for a fantasy RPG. Reference image is the sole official character identity; preserve exactly the same face identity, age 18-20, grey-blue eyes, skin tone, original 7-7.5 head adult proportions and refined painterly semi-realistic Japanese fantasy art style, same realistic textile detailing and subtle warm-neutral light. Create an outfit replacement, not another person. Full body head-to-toe portrait on genuine RGBA transparent background with no opaque haze, floor, shadow, checkerboard, text, watermark, scenery, objects in hands. Natural warm neutral expression and subtle varied natural stance, both hands anatomically correct, footwear complete, generous uniform clear transparent edge margin 2% of long side on all sides, do not crop head, hair, soles or sleeves. Show complete adult body. One character only. Male, original warm silver-grey pink short hair, bright golden yellow round festival cap worn back. Outfit '不動大賽冠軍', a deliberately absurd old-time industrial era amusement contest outfit celebrating a bicycle that cannot move. This is a humorous fantasy circus/riding costume with NO actual wheels or mechanical apparatus. Narrow small blue and white vertical striped standing-collar top with brick-red waistband and diagonal woven wheel-pattern straps. Primary silhouette: below waist TWO HUGE DISTINCT oval pill-shaped fabric leg tubes, yellow and navy-blue twill brocade, each around an individual leg, inflated oval around upper thigh to just below knee like padded fabric rolling wheel silhouette, visibly soft textile with quilted woven radial spoke markings around each knee, not real wheels or tire shapes. Dark blue long socks, black curled pointed leather shoes with chain pattern sole, small stationary wheel textile badge at shoulder. Easy natural stance, legs slightly apart so both enormous oval cloth trouser legs readable and full outline visible, no props, bright yellow/navy/brick red/white palette.
- female：生成側F3原臉髮瞳膚及成人比例，紅白斜帽高長辮、明黃無袖高領配白細袖、雙巨深藍軟布腿筒各有黃輪輻織紋與窄腰輪紋斜帶、紅襪厚底藍紅鞋。兩真腿清楚、無實際機械輪，手腳完整，微張手臂自然不遮服裝，帽頂窄但無裁切。；獨審F3高辮、紅白斜帽、明黃高領配白內袖、兩個真正立體橢圓布腿罩及織輪幅線、輪紋斜帶、紅襪與藍紅厚底鞋忠實，幽默而非真機械。手足及帽頂實體完整；有效頂5px、底11px需特殊實景確認。；原PNG 2,214,363 bytes、SHA-256 `123e7679f597c5b3993afbfe70ef2d30d72267259c8b16cbcf14dc89a3eeb5f8`；alpha≥8邊距[171, 5, 199, 11]。住宅03,10,16,37（58%／50%／93%，可見高度729px、bounds=[470, 437, 783, 1166]、無越界）。
  - 實際生成提示詞：Use case: identity-preserve, full body transparent character outfit art for a fantasy RPG. Reference image is the sole official character identity; preserve exactly the same face identity, age 18-20, grey-blue eyes, skin tone, original 7-7.5 head adult proportions and refined painterly semi-realistic Japanese fantasy art style, same realistic textile detailing and subtle warm-neutral light. Create an outfit replacement, not another person. Full body head-to-toe portrait on genuine RGBA transparent background with no opaque haze, floor, shadow, checkerboard, text, watermark, scenery, objects in hands. Natural warm neutral expression and subtle varied natural stance, both hands anatomically correct, footwear complete, generous uniform clear transparent edge margin 2% of long side on all sides, do not crop head, hair, soles or sleeves. Show complete adult body. One character only. Female, pale silver-purple waist-length hair high ponytail in long braid behind tilted red-white small old-fashioned soft cap. Outfit '不動大賽冠軍', deliberately absurd old-time industrial amusement festival dress. Narrow fitted vivid yellow sleeveless high-neck top over white narrow long sleeves, stitched to TWO huge separate oval padded blue cloth leg coverings (one per leg) under the waist, creating unmistakably large elongated oval wheel-like silhouette reaching below knees, with stitched gold and blue radial spoke patterns on each knee, not round skirts, no physical wheel parts, both human legs visible separately. Brick-red long stockings and thick sole blue-red leather shoes, tiny stationary wheel embroidered shoulder badge and diagonal wheel pattern fabric straps. Old circus twill brocade and heavy fabric tape, soft gathered seams. Cheery adult quiet expression, graceful slight outward foot/arms placement so the two massive cloth trouser lobes fully visible. No actual machine parts or props.

## 03｜進階造型

- 正式識別ID：`outfit-20-03`
- 正式名稱：托起第二個太陽
- 一般／進階定位：進階・大型機裝典藏
- 核心設計概念：借六臂抬燈和巨機掌托湖之壯景，設計為巨大文明的成人全身機甲而非多一件飛行衣
- 學院特色及世界觀關聯：雙日谷、巨人捧著一座湖、六臂抬日與機械巨人
- 文化、文明及時代方向：未來巨構文明：裝飾式外骨甲沿人體關節排列，甲片後有布襯支架，聯鎖鎖扣可見
- 整體服裝輪廓：兩肩厚寬，四肢分節、胸腹外擴
- 主要配色：乳白、銀灰、金杏、深藍
- 材質及服裝結構：陶製複合甲、拉絲合金、織膜
- 男女共同辨識元素：胸面圓盤由六道細支杆形雕紋托起，腿臂甲覆仿機械指節
- 男性完整造型設計：男露銀灰髮和臉的開面銀盔，頸肩乳白外骨甲，胸圓杏金日盤與深藍腹節甲，厚肩臂手甲，整件護腰及銀白腿甲、分節厚底靴
- 女性完整造型設計：女銀紫長髮束低辮從盔背露，額冠小雙日圓，圓盤胸甲以斜式金條入肩、腰腹合金箍連續，臂甲及窄腿白甲分層嵌藍布，銀杏踝靴
- 髮型、頭飾、鞋靴及配件：兩腕各有固定機械指節紋小甲片
- 特殊奇幻元素：日盤被動珠光，無能源、外骨驅動或力量
- 母體辨識保護及生成注意事項：開面保持灰藍瞳、原髮臉膚與骨架，人類
- 與同院及跨院造型的差異化要求：陶製複合甲、合金及金日胸盤構成厚肩寬胸、四肢分節的完整典藏機裝；01皮革亞麻圍護為家務，02錦布圓腿筒以競演趣味取勝。

- 本輪裁決及文字終驗：P1；來源 new-C-20-03；托起第二個太陽以乳白巨構、描述中的六支機械臂托日與指節分節將本院宏景轉為完整人體比例外骨甲；男女同系列不同腰臂比例且臉髮開露，與01棕麻皮家務、02彩輪節慶布服有真正高階重型珍藏差別。不宣稱外骨骼實際機能；全校終驗 A：A A：胸日盤、肢節甲、鎖扣和掀面身分露出男女完整，巨構機城外骨甲與艙服及古甲區分。；B A：全身巨構關節外骨甲及六支日盤兩性均齊，真正機甲收藏。；C A：完整外骨甲覆部位與胸日盤、白銀節甲靴，未來場景專屬。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第四批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-20-03-male-front](03/male-front.webp)|A/A|A/A|1024×1536|319,476|`07beb8608c995c0d9c6160dd95baca6a6a33f4d35e149f2e1e5169e203b81d4d`|
|女|[outfit-20-03-female-front](03/female-front.webp)|A/A|B/B|1024×1536|269,756|`271d49190fa939a8eefaa14f214abbae958282fda8aafd83fa29aea40680b692`|

- Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側M3原臉、灰藍眼、暖銀灰髮開面銀盔內完整，寬厚陶複合方肩、杏金胸面日盤及六支杆紋、深藍分節腹甲、全身臂手腕指節/腰腿甲與厚底機甲靴清楚。完整四肢，非古典長袍或 medieval 甲衣，無能源或特效；臉手足不裁切。；獨審開面銀盔保留M3面容及暖銀短髮，乳白陶複甲厚肩、胸金杏日盤清楚六杆、深藍腹節、全身真實分節及指節護甲、銀白厚靴均忠實，機甲結構與一般衣差異鮮明。實看手甲原像素具完整關節，無裁切；頂有效7px留白略窄但完整。；原PNG 2,040,110 bytes、SHA-256 `dfa281c7ddd1f3359717a933d1e1af65fd986f17d974a3c36be89141083db214`；alpha≥8邊距[216, 7, 250, 17]。住宅03,10,37（58%／50%／93%，可見高度730px、bounds=[493, 436, 762, 1166]、無越界）。
  - 實際生成提示詞：Use case: identity-preserve, full body transparent character outfit art for a fantasy RPG. Reference image is the sole official character identity; preserve exactly the same face identity, age 18-20, grey-blue eyes, skin tone, original 7-7.5 head adult proportions and refined painterly semi-realistic Japanese fantasy art style, same realistic textile detailing and subtle warm-neutral light. Create an outfit replacement, not another person. Full body head-to-toe portrait on genuine RGBA transparent background with no opaque haze, floor, shadow, checkerboard, text, watermark, scenery, objects in hands. Natural warm neutral expression and subtle varied natural stance, both hands anatomically correct, footwear complete, generous uniform clear transparent edge margin 2% of long side on all sides, do not crop head, hair, soles or sleeves. Show complete adult body. One character only. Male, warm silver-gray-pink short hair and original face visible in open-front silver helmet. Advanced costume '托起第二個太陽', giant futuristic megastructure civilization collectible full-body MECHA exoshell outfit; high-tech mechanical joint design but still the SAME human body (only two arms / two legs). Substantial milk-white ceramic composite large squared shoulder shells and segmented forearm, wrist knuckle motif articulated gauntlets, full chest gold-apricot circular solar disc held by six engraved slender support-rod-like ribs (decorative, non-functional), navy articulated abdominal segments, full waist armor, silver white segmented thighs/shins and thick articulated boots. Brushed alloy silver, ivory ceramic, apricot gold, deep navy woven backing visible between plates, realistic latches and overlapping structure. All human facial features clearly seen through open helmet, no cybernetic face, no visible machinery power, no weapon, no luminous power effects, no cape or robe. Original posture with slight proud broad stance and complete empty armored hands. Robust sleek future ceramic architecture not medieval plate armor.
- female：生成側F3原臉與瞳膚、銀紫長髮背側保留，雙日額冠不遮額，杏金胸圓盤支杆紋、乳白厚肩與分節臂甲、合金箍腰腹、藍織膜、窄腿白分層甲及銀杏踝靴清楚；真兩臂兩腿，無披風長袍、無實際動力光效。手甲五指足履完整，輪廓真透明。；獨審F3面容與銀紫長髮保持、雙日額冠、白陶複甲寬肩、金杏圓胸盤放射支杆、深藍布嵌節甲、腰腹箍、完整分節手靴均具巨構文明辨識，非加飾飛行衣；低辮脈絡從正面較不明顯，但髮長與身份未失。實看深淺底、臉與指節，無切斷或明顯形體瑕疵。 另獨審B評A：日盤六杆、機械構造及07白陶甲有差異；主判B僅因低辮正面不明顯，不需重修。；原PNG 1,807,177 bytes、SHA-256 `47ea62cedb73a93ade9b50e354569f7f03746cc36fb2a1b5d76744d5376b601e`；alpha≥8邊距[256, 16, 281, 21]。住宅03,10,37（58%／50%／93%，可見高度727px、bounds=[508, 439, 745, 1166]、無越界）。
  - 實際生成提示詞：Use case: identity-preserve, full body transparent character outfit art for a fantasy RPG. Reference image is the sole official character identity; preserve exactly the same face identity, age 18-20, grey-blue eyes, skin tone, original 7-7.5 head adult proportions and refined painterly semi-realistic Japanese fantasy art style, same realistic textile detailing and subtle warm-neutral light. Create an outfit replacement, not another person. Full body head-to-toe portrait on genuine RGBA transparent background with no opaque haze, floor, shadow, checkerboard, text, watermark, scenery, objects in hands. Natural warm neutral expression and subtle varied natural stance, both hands anatomically correct, footwear complete, generous uniform clear transparent edge margin 2% of long side on all sides, do not crop head, hair, soles or sleeves. Show complete adult body. One character only. Female, pale silver lavender waist-long hair low braided emerging behind open-face small silver helmet/crown with two small disk forms at forehead without covering eyebrows or face. Advanced costume '托起第二個太陽': full body futuristic megastructure-civilization decorative exoshell mecha suit preserving actual human body and proportions. Warm golden apricot circular chest solar disc with six slender engraved supports, diagonal gold rib structure into thick milk-white shoulder shells; segmented brushed silver alloy waist and navy abdominal inlay, segmented forearm shells and small machine-joint motif bracers, tapered layered porcelain-white thigh/shin armor with navy woven panels between, silver apricot ankle armoured boots. True full limbs with articulated natural joints, premium ivory ceramic composite, brushed metal and dark textile backing. Not medieval knight armor, no swords, no cape, no miniskirt/robe, no exposed body parts aside from face, complete feet and hands without objects. Original grey-blue eyes, hair/face bone structure; calm dignified slightly shifting weight stance, both hands visible. No luminous energy, active functions or extra limbs.


## 生成者原始紀錄

# 20 機械學院生成者紀錄
開始 2026-12-26T05:07:05.382Z；第一次工具額度中斷 2026-12-26T05:09:08.838546+00:00；使用者重置後接續 2026-12-26T13:12:19+08:00；結束 2026-12-26T05:15:59.667502+00:00。初次送6個請求，2張成功、4次429工具失敗；原成功兩張不重做。接續只補01女、02女及03男女四張，各直接參考封版M3/F3解碼PNG；最後193.73秒回傳。六張原生1024×1536 RGBA逐張深淺底實看及臉手足細節、六圖並排。初自檢A6，局修0、重製0、工具失敗4（沒有生成圖，不列圖評級）；終自評A6，待獨審。

## 01-male
A→A；95.37秒；M3臉髮灰藍瞳與年齡體態保持；琺瑯綠小平帽、米麻立領、棕皮護胸雙橢圓銅扣與柔布齒輪袋、雙腿過膝布筒式長圍裙、綠皮護袖、粗皮平靴。齒輪半形布縫是家務工藝、無機件。原生透明輪廓和手足完整。

實際提示詞：
Use case: identity-preserve, full body transparent character outfit art for a fantasy RPG. Reference image is the sole official character identity; preserve exactly the same face identity, age 18-20, grey-blue eyes, skin tone, original 7-7.5 head adult proportions and refined painterly semi-realistic Japanese fantasy art style, same realistic textile detailing and subtle warm-neutral light. Create an outfit replacement, not another person. Full body head-to-toe portrait on genuine RGBA transparent background with no opaque haze, floor, shadow, checkerboard, text, watermark, scenery, objects in hands. Natural warm neutral expression and subtle varied natural stance, both hands anatomically correct, footwear complete, generous uniform clear transparent edge margin 2% of long side on all sides, do not crop head, hair, soles or sleeves. Show complete adult body. One character only. Male protagonist warm silver-grey pink short hair, little flat enamel-green cap revealing face. Costume '齒輪家事服' whimsical early mechanical domestic-town life, NOT industrial modern uniform or armor. Ivory grey linen stand collar shirt, thick russet brown leather chest bib with soft pleated fabric gear-shaped pockets, two oval brass clasps. Brown wrap apron creates a true over-knee cloth tubular enclosing silhouette around both legs, must walk normally, understated utilitarian construction with hip rounded pockets. Green leather short forearm guards, rough brown flat boots, small brass spoon-shaped earring, stitched belt pouch. Green enamel, rouge brown, ivory grey, brass, rough linen leather. Subtle relaxed stance one arm loosely held away without tool. The household tool shapes are just tailoring, no exposed machine parts. No hand props.

## 01-female
A→A；46.53秒；F3原五官灰藍瞳、銀紫長辮和髮扣保留；琺瑯綠交領長袖、棕皮整身圍護、齒狀邊及胸褶、雙橢圓銅扣與腰雙圓布包、米白護腿，銅扣棕靴。自然重心前後腳、一手近腰，完整四肢及透明邊。

實際提示詞：
Use case: identity-preserve, full body transparent character outfit art for a fantasy RPG. Reference image is the sole official character identity; preserve exactly the same face identity, age 18-20, grey-blue eyes, skin tone, original 7-7.5 head adult proportions and refined painterly semi-realistic Japanese fantasy art style, same realistic textile detailing and subtle warm-neutral light. Create an outfit replacement, not another person. Full body head-to-toe portrait on genuine RGBA transparent background with no opaque haze, floor, shadow, checkerboard, text, watermark, scenery, objects in hands. Natural warm neutral expression and subtle varied natural stance, both hands anatomically correct, footwear complete, generous uniform clear transparent edge margin 2% of long side on all sides, do not crop head, hair, soles or sleeves. Show complete adult body. One character only. Female protagonist pale silver-lavender waist length hair styled in a long braid falling behind her shoulder, fastened with little brass clip. Costume '齒輪家事服' whimsical early mechanical town household clothing. Green enamel-toned linen crossover collar long sleeve shirt under a full-body thin russet-brown leather protective apron wrap falling to knees, two clearly visible different rounded soft cloth waist pockets like household gear pouches, waist taper, chest pleats like gear-shaped bags, two oval brass clasps by shoulder seams. Ivory leg wraps, brown brass-buckled short boots, small brass spoon-shaped ear charm, stitched pouch. Soft pleated and stitched early-town craft, no real machine parts, not modern work uniform, not combat armor. A warm natural front stance, one foot slightly forward and one forearm softly bent.

## 02-male
A→A；50.35秒；M3原臉銀暖髮藍灰瞳穩定；明黃圓帽、藍白條襟、磚紅腰帶、輪紋斜帶與布章、兩獨立巨橢圓黃藍腿筒及織車輻、深藍襪與黑翹尖鞋鏈紋清楚，真布沒有機械代步構件。安全邊距帽頂窄但完整無切，人體腳鞋雙手和透明邊緣通過。

實際提示詞：
Use case: identity-preserve, full body transparent character outfit art for a fantasy RPG. Reference image is the sole official character identity; preserve exactly the same face identity, age 18-20, grey-blue eyes, skin tone, original 7-7.5 head adult proportions and refined painterly semi-realistic Japanese fantasy art style, same realistic textile detailing and subtle warm-neutral light. Create an outfit replacement, not another person. Full body head-to-toe portrait on genuine RGBA transparent background with no opaque haze, floor, shadow, checkerboard, text, watermark, scenery, objects in hands. Natural warm neutral expression and subtle varied natural stance, both hands anatomically correct, footwear complete, generous uniform clear transparent edge margin 2% of long side on all sides, do not crop head, hair, soles or sleeves. Show complete adult body. One character only. Male, original warm silver-grey pink short hair, bright golden yellow round festival cap worn back. Outfit '不動大賽冠軍', a deliberately absurd old-time industrial era amusement contest outfit celebrating a bicycle that cannot move. This is a humorous fantasy circus/riding costume with NO actual wheels or mechanical apparatus. Narrow small blue and white vertical striped standing-collar top with brick-red waistband and diagonal woven wheel-pattern straps. Primary silhouette: below waist TWO HUGE DISTINCT oval pill-shaped fabric leg tubes, yellow and navy-blue twill brocade, each around an individual leg, inflated oval around upper thigh to just below knee like padded fabric rolling wheel silhouette, visibly soft textile with quilted woven radial spoke markings around each knee, not real wheels or tire shapes. Dark blue long socks, black curled pointed leather shoes with chain pattern sole, small stationary wheel textile badge at shoulder. Easy natural stance, legs slightly apart so both enormous oval cloth trouser legs readable and full outline visible, no props, bright yellow/navy/brick red/white palette.

## 02-female
A→A；193.73秒；F3原臉髮瞳膚及成人比例，紅白斜帽高長辮、明黃無袖高領配白細袖、雙巨深藍軟布腿筒各有黃輪輻織紋與窄腰輪紋斜帶、紅襪厚底藍紅鞋。兩真腿清楚、無實際機械輪，手腳完整，微張手臂自然不遮服裝，帽頂窄但無裁切。

實際提示詞：
Use case: identity-preserve, full body transparent character outfit art for a fantasy RPG. Reference image is the sole official character identity; preserve exactly the same face identity, age 18-20, grey-blue eyes, skin tone, original 7-7.5 head adult proportions and refined painterly semi-realistic Japanese fantasy art style, same realistic textile detailing and subtle warm-neutral light. Create an outfit replacement, not another person. Full body head-to-toe portrait on genuine RGBA transparent background with no opaque haze, floor, shadow, checkerboard, text, watermark, scenery, objects in hands. Natural warm neutral expression and subtle varied natural stance, both hands anatomically correct, footwear complete, generous uniform clear transparent edge margin 2% of long side on all sides, do not crop head, hair, soles or sleeves. Show complete adult body. One character only. Female, pale silver-purple waist-length hair high ponytail in long braid behind tilted red-white small old-fashioned soft cap. Outfit '不動大賽冠軍', deliberately absurd old-time industrial amusement festival dress. Narrow fitted vivid yellow sleeveless high-neck top over white narrow long sleeves, stitched to TWO huge separate oval padded blue cloth leg coverings (one per leg) under the waist, creating unmistakably large elongated oval wheel-like silhouette reaching below knees, with stitched gold and blue radial spoke patterns on each knee, not round skirts, no physical wheel parts, both human legs visible separately. Brick-red long stockings and thick sole blue-red leather shoes, tiny stationary wheel embroidered shoulder badge and diagonal wheel pattern fabric straps. Old circus twill brocade and heavy fabric tape, soft gathered seams. Cheery adult quiet expression, graceful slight outward foot/arms placement so the two massive cloth trouser lobes fully visible. No actual machine parts or props.

## 03-male
A→A；144.70秒；M3原臉、灰藍眼、暖銀灰髮開面銀盔內完整，寬厚陶複合方肩、杏金胸面日盤及六支杆紋、深藍分節腹甲、全身臂手腕指節/腰腿甲與厚底機甲靴清楚。完整四肢，非古典長袍或 medieval 甲衣，無能源或特效；臉手足不裁切。

實際提示詞：
Use case: identity-preserve, full body transparent character outfit art for a fantasy RPG. Reference image is the sole official character identity; preserve exactly the same face identity, age 18-20, grey-blue eyes, skin tone, original 7-7.5 head adult proportions and refined painterly semi-realistic Japanese fantasy art style, same realistic textile detailing and subtle warm-neutral light. Create an outfit replacement, not another person. Full body head-to-toe portrait on genuine RGBA transparent background with no opaque haze, floor, shadow, checkerboard, text, watermark, scenery, objects in hands. Natural warm neutral expression and subtle varied natural stance, both hands anatomically correct, footwear complete, generous uniform clear transparent edge margin 2% of long side on all sides, do not crop head, hair, soles or sleeves. Show complete adult body. One character only. Male, warm silver-gray-pink short hair and original face visible in open-front silver helmet. Advanced costume '托起第二個太陽', giant futuristic megastructure civilization collectible full-body MECHA exoshell outfit; high-tech mechanical joint design but still the SAME human body (only two arms / two legs). Substantial milk-white ceramic composite large squared shoulder shells and segmented forearm, wrist knuckle motif articulated gauntlets, full chest gold-apricot circular solar disc held by six engraved slender support-rod-like ribs (decorative, non-functional), navy articulated abdominal segments, full waist armor, silver white segmented thighs/shins and thick articulated boots. Brushed alloy silver, ivory ceramic, apricot gold, deep navy woven backing visible between plates, realistic latches and overlapping structure. All human facial features clearly seen through open helmet, no cybernetic face, no visible machinery power, no weapon, no luminous power effects, no cape or robe. Original posture with slight proud broad stance and complete empty armored hands. Robust sleek future ceramic architecture not medieval plate armor.

## 03-female
A→A；98.13秒；F3原臉與瞳膚、銀紫長髮背側保留，雙日額冠不遮額，杏金胸圓盤支杆紋、乳白厚肩與分節臂甲、合金箍腰腹、藍織膜、窄腿白分層甲及銀杏踝靴清楚；真兩臂兩腿，無披風長袍、無實際動力光效。手甲五指足履完整，輪廓真透明。

實際提示詞：
Use case: identity-preserve, full body transparent character outfit art for a fantasy RPG. Reference image is the sole official character identity; preserve exactly the same face identity, age 18-20, grey-blue eyes, skin tone, original 7-7.5 head adult proportions and refined painterly semi-realistic Japanese fantasy art style, same realistic textile detailing and subtle warm-neutral light. Create an outfit replacement, not another person. Full body head-to-toe portrait on genuine RGBA transparent background with no opaque haze, floor, shadow, checkerboard, text, watermark, scenery, objects in hands. Natural warm neutral expression and subtle varied natural stance, both hands anatomically correct, footwear complete, generous uniform clear transparent edge margin 2% of long side on all sides, do not crop head, hair, soles or sleeves. Show complete adult body. One character only. Female, pale silver lavender waist-long hair low braided emerging behind open-face small silver helmet/crown with two small disk forms at forehead without covering eyebrows or face. Advanced costume '托起第二個太陽': full body futuristic megastructure-civilization decorative exoshell mecha suit preserving actual human body and proportions. Warm golden apricot circular chest solar disc with six slender engraved supports, diagonal gold rib structure into thick milk-white shoulder shells; segmented brushed silver alloy waist and navy abdominal inlay, segmented forearm shells and small machine-joint motif bracers, tapered layered porcelain-white thigh/shin armor with navy woven panels between, silver apricot ankle armoured boots. True full limbs with articulated natural joints, premium ivory ceramic composite, brushed metal and dark textile backing. Not medieval knight armor, no swords, no cape, no miniskirt/robe, no exposed body parts aside from face, complete feet and hands without objects. Original grey-blue eyes, hair/face bone structure; calm dignified slightly shifting weight stance, both hands visible. No luminous energy, active functions or extra limbs.

## 六圖生成側實際比較
01兩性棕皮麻布家事圍護的齒輪造型軟袋、過膝包圍與米白護腿；02男女明黃墨藍橢圓布腿筒、輪輻織帶（非真車輪）和帽鞋差異；03男厚方肩分節全身機裝與女雙日額冠、細腿白複甲/腰合金，兩性胸杏金日盤與六支杆紋共辨識。三款生活、節慶、珍藏清楚互異，高階完整外骨甲非長袍或技術機能。女性01與02側辮依帽及布袋位置變化，03低辮多置肩後；01女輕移足重心扶腰，02女雙手微張避大橢圓布腿筒，其餘正面自然站姿。02男女布腿筒、03男甲肩和頭盔具特殊輪廓，住宅應按實人體高度加測。

## 獨立美術審查紀錄

獨立美術審查：保留獨審B先前01男／02男有效原判A/A，新審查者未參與20院生成且未讀生成者自評，實看追加01女、02女、03男女（深淺底、局部細節）、封版M3/F3及完整20院設計，再實際並排全六圖和男女母體。首終A5/B1/C0/D0，無必要修正。01棕皮綠麻家事護衣重衣料與齒輪褶，02兩個大橢圓輪紋布腿筒、窄衫、彩帶帽及翹鞋／厚鞋形成喜劇節慶剪影，03乳白銀甲厚肩、日盤及完整分節手腿甲為媒材與體量均不同的高階珍藏。男女配對的輪廓與文化明確，各有剪裁；F3長髮自然整理至背／側、M3帽盔仍保面部與髮，與封版母體均可辨。前兩套正常生活、遊藝趣味與進階機裝顯著區隔，無C/D。特殊追加：02男女巨輪布腿罩寬體、鞋端與帽頂，03男女厚寬肩甲、頭飾與厚底靴需實景檢查。
- 01 male: A→A，琺瑯綠帽、米麻立領衣加棕皮護胸、齒輪胸袋和銅扣、圍身過膝布筒及綠護腕、粗皮靴，機巧家事衣不是戰甲，M3保持。（獨審B於用量中斷前實看初審，後續僅院內配對確認，沿用原判。）
- 01 female: A→A，F3面容、銀紫背辮銅夾、綠麻領襟、棕皮整身圍護和胸前齒圓布褶、雙黃銅扣均清楚，兩袋及綁腿皮靴符合日常機巧工藝；袋口兩種型式不損概念。深淺底、手足與髮絲輪廓完整。 另獨審B觀點：偏一般工匠圍裙、胸輪褶較男性低調，仍合格；主判A，因胸前齒圓輪廓、黃銅雙扣及完整圍護已充分表現家事服。
- 02 male: A→A，黃藍大橢圓布腿筒和輪紋織帶、條襟衣黃帽磚紅腰帶與翹鞋鏈紋，布製輪廓幽默無真機械；M3身份、足尖完整。（獨審B於用量中斷前實看初審，後續僅院內配對確認，沿用原判。）
- 02 female: A→A，F3高辮、紅白斜帽、明黃高領配白內袖、兩個真正立體橢圓布腿罩及織輪幅線、輪紋斜帶、紅襪與藍紅厚底鞋忠實，幽默而非真機械。手足及帽頂實體完整；有效頂5px、底11px需特殊實景確認。
- 03 male: A→A，開面銀盔保留M3面容及暖銀短髮，乳白陶複甲厚肩、胸金杏日盤清楚六杆、深藍腹節、全身真實分節及指節護甲、銀白厚靴均忠實，機甲結構與一般衣差異鮮明。實看手甲原像素具完整關節，無裁切；頂有效7px留白略窄但完整。
- 03 female: B→B，F3面容與銀紫長髮保持、雙日額冠、白陶複甲寬肩、金杏圓胸盤放射支杆、深藍布嵌節甲、腰腹箍、完整分節手靴均具巨構文明辨識，非加飾飛行衣；低辮脈絡從正面較不明顯，但髮長與身份未失。實看深淺底、臉與指節，無切斷或明顯形體瑕疵。 另獨審B評A：日盤六杆、機械構造及07白陶甲有差異；主判B僅因低辮正面不明顯，不需重修。

## 住宅合成與正式技術驗收

主協調者實看03淺宅與10深宅12圖、16追加02女、37追加02與03男女共5圖。02布輪兩腿分開、厚鞋與原人體比例自然，03寬肩全機甲、開面盔及日盤六杆衣面完整，不因外框縮身，白陶甲與深藍關節在各底仍清楚。無越界或裁切；六組原PNG/Q95深淺底實看無新增殘色/壓縮問題，Alpha逐像素相同。17最終合成全部合格，非實機。用量重置僅補四缺項，原兩張不重生。


## 院別統計

首生6、局修0、重製0、工具失敗4；初次自檢A6/B0/C0/D0、最終自檢A6/B0/C0/D0；獨立初審A5/B1/C0/D0、終審A5/B1/C0/D0。原PNG 11,915,728 bytes，WebP 1,839,998 bytes；12張基本住宅合成加5張追加，共17。生成單元實際起止2026-12-26T05:07:05.382Z～2026-12-26T05:15:59.667502+00:00，其餘時間見上述原始紀錄及整批統整。平行工作不加總為牆鐘。六張合格正式匯入；ChatGPT外部A、使用者2026-12-26 13:31:07正式接受、不補修。


### 方案B造型改善｜20-01-female

- 候選：OpenAI ImageGen，獨立於原圖及母體直接參考。
- 新舊獨立判斷：B，保留原圖。新版辮尾更長但仍由側頸垂落，低掛環並未明確形成，銅箍位置變動，不能形成所需背束差異；原圖已合格。
- 生成紀錄：{"id": "20-01-female", "tool": "OpenAI ImageGen", "worker": "redo_gen4", "prompt": "Edit the first supplied image, the ORIGINAL official outfit full-body sprite. Second image is the corresponding official identity reference only, NOT a clothing reference. Preserve the exact person, original face structure, eye color gray-blue, silver hair color, age 18–20, stature and natural proportions, refined detailed semi-realistic Japanese fantasy illustration, neutral light, original full-body stance and silhouette, costume construction and ornamentation, hands, feet, rendering style, and exact color palette. 1024×1536 native portrait full body, complete silhouette with generous transparent safety margin, genuine RGBA transparent background, no halo, floor shadow, writing, props or extraneous objects. LOCAL HAIR EDIT ONLY. Keep original workshop green crossover blouse, brown pleated leather apron, brass shoulder discs, waist bow, two fabric pouches, boots and exact hand pose. Original lilac silver long side braid becomes a practical low-hanging folded braid loop at the nape, secured by the EXISTING small brass/copper braid clip, plus long dangling braided tail remaining visibly behind shoulders and beyond waist from the side, preserving actual hair length. Visually readable folded loop with distinct braid interlacing near nape, not two buns or high braid or simply side braid on shoulder. Preserve original face framing and teardrop earrings. Do not change apron, pocket embroidery or pose.", "start": "2026-12-26T10:38:58.911Z", "end": "2026-12-26T10:42:02.637Z", "initial": 1, "local": 0, "regeneration": 0, "failures": 0, "calls": 1, "self_review": "B: 髮辮已移至肩背後、小銅扣靠近頸部，尾仍長且手勢與圍裙保留，但低掛環未確實形成、正面仍見粗側辮，不足以確認預期多樣性。交由獨立新舊擇優，不強制替換。", "size": [1024, 1536], "mode": "RGBA", "alpha_range": [0, 254]}


### 方案B造型改善｜20-03-female

- 候選：OpenAI ImageGen，獨立於原圖及母體直接參考。
- 新舊獨立判斷：A，採用新圖。兩股貼頭髮束導入背後長尾，頸部與肩甲清楚分離，保金色太陽盤、銀髮飾與原甲輪廓及F3面貌，具明確差異。
- 生成紀錄：{"id": "20-03-female", "tool": "OpenAI ImageGen", "worker": "redo_gen4", "prompt": "Edit the first supplied image, the ORIGINAL official outfit full-body sprite. Second image is the corresponding official identity reference only, NOT a clothing reference. Preserve the exact person, original face structure, eye color gray-blue, silver hair color, age 18–20, stature and natural proportions, refined detailed semi-realistic Japanese fantasy illustration, neutral light, original full-body stance and silhouette, costume construction and ornamentation, hands, feet, rendering style, and exact color palette. 1024×1536 native portrait full body, complete silhouette with generous transparent safety margin, genuine RGBA transparent background, no halo, floor shadow, writing, props or extraneous objects. LOCAL HAIR EDIT ONLY. Keep the exact original silver winged mechanical circlet with twin gold circles, ivory & silver angular shoulder plates, central gold medallion with crossing straps, navy fine mesh bodysuit, all gauntlets and boots unchanged. Hair: silver-lilac, two slim tight sections swept from temples along rear scalp under original circlet, meeting at back into smooth long pony-tail or combined two-section long tail, hanging visibly down behind armor past waist, potentially slightly offset to back side, no side front loose waves, no braid loop/bun. Keep recognizable original face and fringe, accurate real silver hair routing behind shoulder armor, never through armor. No extra technology or hairpiece. Exact original armor geometry & color are protected.", "start": "2026-12-26T10:38:58.911Z", "end": "2026-12-26T10:43:26.629Z", "initial": 1, "local": 0, "regeneration": 0, "failures": 0, "calls": 1, "self_review": "A/B: 兩側貼頭細束後匯成平整長尾、後側保留長髮，頭飾胸圓及整身甲片自然，臉部仍F3，未把頭髮穿過甲片。可送獨審。", "size": [1024, 1536], "mode": "RGBA", "alpha_range": [0, 254]}
- 正式技術：[1024, 1536]，252242 bytes，SHA256 98d900ccdc0806812f5f09ce911300630792dc9cfbaee0abb5ff5a6bf897baf7；Alpha逐像素一致，實看深淺底與住宅通過。

## 戰鬥造型（2026-12-26 23:38:44）

第一階段外部A級與使用者正式採用方案A同院同性三格驗收後六張Q95原候選，原樣放在01、02、03既有款式目錄 male-battle.webp、female-battle.webp；正式正面立繪及名稱、外觀規則保持不變。詳[戰鬥配置索引](../../battle/battle-index.json)；20院列為試作已完成，四批量產不再重製。
