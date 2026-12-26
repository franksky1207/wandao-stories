# 02 天文學院｜三款造型美術規劃及生產紀錄

**第二批正式量產試驗：02院三款6／6內部美術及技術驗收合格、正式匯入，2026-12-26 12:36:32 ChatGPT外部A及使用者正式接受並結案。** 封版名稱和核心設計不變。

來源：[唯一正式學院完整創作稿](../../../world/academies/02-天文學院/完整創作稿.md)；[造型共同規範](../README.md)、[配置索引](../outfit-index.json)、[玩家母體](../00/README.md)及[全校橫向研究](../../../research/art/全校120款造型橫向美術研究.md)。本文件管理本院三主題設計與生產，不重複共同規則或另建平行索引。預定圖不等於可用素材；正式可用資料以[素材主表](../../manifest.json)為準。

## 01｜一般造型

- 正式識別ID：`outfit-02-01`
- 正式名稱：早餐觀月人
- 一般／進階定位：一般，天文城日常渡步
- 核心設計概念：早餐便服融入月色圓弧與錯身輪廓
- 學院特色及世界觀關聯：群月近地、破月與走過家門的天空
- 文化、文明及時代方向：1960年代北歐休閒針織
- 整體服裝輪廓：圓肩短襯
- 主要配色：奶白、湖藍、橘紅
- 材質及服裝結構：羊毛針織與絨布
- 男女共同辨識元素：半圓袋口、偏心扣。圓弧各只占一處衣片，不貼滿月亮貼紙。用半月扣搭略寬針織羅紋，鞋面也保留淡藍拼邊。
- 男性完整造型設計：銀髮自然，淺藍圓領開襟衫配白橘條衫、深藍燈芯絨直褲、橘襪及白帆布鞋
- 女性完整造型設計：長髮以奶白細髮帶低束，橘領白針織套衫、藍高腰A字裙、米襪及藍踝帶鞋
- 髮型、頭飾、鞋靴及配件：圓皮微型口袋、月面磨白扣
- 特殊奇幻元素：月相僅線織
- 母體辨識保護及生成注意事項：眼膚骨相固定，女髮尾露背
- 與同院及跨院造型的差異化要求：圓肩短針織衫、男直褲女A字裙是城市早餐散步穿著；02密織陶複材圓節艙衣為星地遠航，03絲絨銀箔大披裹衣為夜宴。

- 本輪裁決及文字終驗：P3；來源 current；P3保留罕見早餐生活用途，避免同院兩款均探旅；若全校終驗發現新的針織重疊再處理；全校終驗 B：A B：男女開襟針織直褲與A裙鞋襪俱足，月形扣袋有生活感但普通商場復古，僅適合作全校低量日常基準。；B B：圓肩針織與半月扣很安逸且雙性完整，月城關聯主要小處裝飾。；C B：半圓袋與偏心扣之外近一般北歐針織；完整但月城辨識弱。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第二批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-02-01-male-front](01/male-front.webp)|A/A|A/A|1024×1536|247,422|`fe69a8d3b96b80f2d3e2b4c0b151b32ced0f99dd09ec8a863f2f9449bc8a732f`|
|女|[outfit-02-01-female-front](01/female-front.webp)|B/B|B/B|1024×1536|250,960|`7f99693111e3039b317ba4173568068ea3bfe9c52e95fdd66cd0f0588d33728d`|

- 正式Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側M3辨識佳；湖藍針織、條紋橙白上衣、深色燈芯絨及橙襪白鞋均明確。全身輪廓完整，深淺底無顯著殘色。；獨審M3原微笑、灰藍瞳、暖銀灰髮、年齡和比例高度一致；湖藍圓肩粗針開襟、白橘條衫、深藍燈芯絨直褲、橘襪白帆布鞋及淡藍拼邊、圓袋和月織弧清楚，非文字或貼紙堆疊。手足完整，深淺底清潔；alpha≥8 bbox(274,12,741,1516)，頂部安全距離短於建議但無裁切。；原PNG 1,775,319 bytes、SHA-256 `397a5a67cbb64f70345f71855fef617c35a8066ce3b03c0a9c32178f03359d4b`；alpha≥8邊距[274, 12, 283, 20]。住宅03,10（58%／50%／93%，可見高度726px、bounds=[514, 440, 740, 1166]、無越界）。
  - 實際生成提示詞：Create a single full-body front-facing character costume portrait sprite for WanDao fantasy academy RPG, true transparent RGBA PNG. Input is the exact locked player reference, NOT concept art to imitate loosely: preserve the exact character face bone structure, features, grey-blue iris, complexion, base hair shade, age 18–20 and same natural 7–7.5 head body proportions; refined original semi-realistic Japanese fantasy illustration, same natural attractive smile and detailed believable material rendering. Replace complete outfit; only identity and physique remain, never copy original clothes. Natural comfortable front pose, hands empty and anatomically intact, both feet visible. Entire outfit, headgear, hair ends and shoes fully contained with 3% canvas height margin on all sides, including hat tip and soles (but avoid unnaturally small person). Real transparent alpha; no floor, background, vignette, haze, shadow, checkerboard, text, watermark, UI, base platform or extra figure. Male M3 warm silver-grey subtly pale pink layered medium-short hair, angular-soft jaw and original smile, straight brows, fair warm-neutral complexion and lean slightly athletic shape. Outfit '早餐觀月人': 1960s Nordic everyday knitted breakfast stroll, rounded shoulder short knit layers. Pale lake-blue round-neck open cardigan over ivory-orange striped top, matte dark blue straight corduroy trousers, vivid orange socks, white canvas shoes with pale blue edge. One round leather tiny pocket with curved half-circle opening and single offset moon-worn cream button, broad knit ribs and sheep wool tactile rendering; subtle moon arcs integrated into knitting, not scattered moon stickers, no celestial magic.
- female：生成側F3辨識佳，奶白頭帶、橙領、湖藍裙、鞋襪及月弧肩衣配對清楚。背後髮束實際較鬆散，非重大核心偏差；輪廓完整，深淺底良好。；獨審F3髮色、眼睛、骨相與體態相符；奶白髮帶、橘領白針織、湖藍高腰A裙、米襪及藍踝帶鞋、半圓袋和月面扣俱在。額外湖藍圓肩披片及較大單一月相織紋是非核心轉譯，與男性開襟羅紋工藝共通而不換頭；原案較小月弧略加重，列B。手足及整體透明邊清楚可用。；原PNG 1,771,719 bytes、SHA-256 `f3dcae9248e9ac162bc63a03e0307c331dae226b330a39dfd7ae6a62e1b24311`；alpha≥8邊距[268, 16, 285, 17]。住宅03,10（58%／50%／93%，可見高度727px、bounds=[513, 439, 742, 1166]、無越界）。
  - 實際生成提示詞：Create a single full-body front-facing character costume portrait sprite for WanDao fantasy academy RPG, true transparent RGBA PNG. Input is the exact locked player reference, NOT concept art to imitate loosely: preserve the exact character face bone structure, features, grey-blue iris, complexion, base hair shade, age 18–20 and same natural 7–7.5 head body proportions; refined original semi-realistic Japanese fantasy illustration, same natural attractive smile and detailed believable material rendering. Replace complete outfit; only identity and physique remain, never copy original clothes. Natural comfortable front pose, hands empty and anatomically intact, both feet visible. Entire outfit, headgear, hair ends and shoes fully contained with 3% canvas height margin on all sides, including hat tip and soles (but avoid unnaturally small person). Real transparent alpha; no floor, background, vignette, haze, shadow, checkerboard, text, watermark, UI, base platform or extra figure. Female F3 pale silver-lavender waist-length hair, original oval cheeks and narrow chin, grey-blue eyes, fair neutral complexion and slender youthful original silhouette. Outfit '早餐觀月人': 1960s Nordic everyday knitted breakfast stroll, rounded shoulder short knitted layering. Keep long hair gathered low by thin cream headband, tail visible behind. Ivory knitted pullover with orange collar, high-waisted lake-blue A-line skirt, cream socks and blue ankle-strap shoes with pale blue edge. A rounded leather miniature pocket with half-circle opening, one offset wan-moon cream button, broad knitted ribs, tactile wool and soft velvet; subtle moon arc knitted within a single panel, not stickers.

## 02｜一般造型

- 正式識別ID：`outfit-02-02`
- 正式名稱：出艙散步
- 一般／進階定位：一般收藏
- 核心設計概念：像從月面小站剛出艙踏上白岩谷的遠航者，科技外觀從包覆、接點到鞋完整。
- 學院特色及世界觀關聯：近行天體、碎月與倒星垂崖的星物研究。
- 文化、文明及時代方向：未來艙服：連續密封衣體、分段伸縮織節與可拆接口。
- 整體服裝輪廓：大腿與膝有圓節的厚質全覆身
- 主要配色：石墨、霜白、酸橙綠
- 材質及服裝結構：霧面彈性密織、銀陶複材、透明護面
- 男女共同辨識元素：背環扣住開面盔、胸前圓形假儀表、肘膝波紋織節。
- 男性完整造型設計：銀短髮從掀起式半罩盔露出；白脊背艙服有石墨胸腹橫節，粗手套、寬腿、橙綠膝盤、整體高筒分層艙靴。
- 女性完整造型設計：銀紫髮低辮收進分體頸後軟囊但髮尾可見；圓頰開面的白頭罩，石墨無腰縫艙衣配斜接白脊與圓肘，雙腿白護套、厚底方圓艙鞋。
- 髮型、頭飾、鞋靴及配件：固定短背囊、腕部假讀數
- 特殊奇幻元素：儀表純彩釉，不提供氧氣或護盾。
- 母體辨識保護及生成注意事項：M3暖銀灰微粉中短髮、F3淡銀紫及腰長髮整理；灰藍眼、原五官膚色比例及人類年齡不變，面部完整。
- 與同院及跨院造型的差異化要求：密織與銀陶的厚覆艙衣以開面頭罩、肘膝圓節、分層艙靴呈現近星遠航；01柔軟短針織晨裝、03銀箔絲絨長裹宴衣均無此全身艙體。

- 本輪裁決及文字終驗：P1；來源 new-A-02-02；具開面頭罩、白脊環節、膝護與分層艙靴的整體太空服，不靠單色格片；女男同樣科技感。與23柔膜球袖、24長斗渡衣不同，實圖後驗身份；全校終驗 A：A A：厚艙衣、掀起盔與開面罩、肘膝伸縮段及艙靴在兩版完整可視，星旅貼合且非實際供氧。；B A：男女兩式開面艙盔和可讀密封關節、厚艙靴組成可信科幻整身，普通也有探索欲。；C A：圓形膝節、掀盔、艙靴整身包覆，兩版正面露臉。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第二批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-02-02-male-front](02/male-front.webp)|B/B|B/B|1024×1536|299,256|`b78e55b3babf9d77dfe03da6e66d304abf9f1278b74116561c2764ddba805a58`|
|女|[outfit-02-02-female-front](02/female-front.webp)|B/B|B/B|1024×1536|246,360|`9652d21b881f85e8ab378b97e19921c8dca4e8cb59fd83ce23747e151035f829`|

- 正式Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側M3辨識佳，開面頭盔、短背包、灰白太空衣、萊姆色關節盤與厚靴辨識充足；頭盔頂端距原圖邊緣約5px才出現實質alpha，最頂列僅極低alpha，實看帽頂曲線完整、未實質裁切，安全邊距偏窄。；獨審開面掀起盔保暖銀灰短髮及M3臉，短背囊、圓胸儀表、石墨胸腹橫節、粗手套及波紋肘膝圓盤、霜白銀陶厚艙靴、酸橙色拼點都成立。衣體科技性鮮明且仍同人。α≥8 bbox(253,0,760,1509)，α≥128 bbox(253,6,759,1508)：帽頂全形可見、低α觸頂但實體未裁切，留白偏窄列B；深淺底無殘底或重大手足異常，可用。；原PNG 2,050,764 bytes、SHA-256 `e9f9d0a9976cda2a0c5f53ece2a6384e8cd1d37392c7e56ae4cc9208f33493e0`；alpha≥8邊距[253, 0, 264, 27]。住宅03,10,37（58%／50%／93%，可見高度727px、bounds=[505, 439, 750, 1166]、無越界）。
  - 實際生成提示詞：Create a single full-body front-facing character costume portrait sprite for WanDao fantasy academy RPG, true transparent RGBA PNG. Input is the exact locked player reference, NOT concept art to imitate loosely: preserve the exact character face bone structure, features, grey-blue iris, complexion, base hair shade, age 18–20 and same natural 7–7.5 head body proportions; refined original semi-realistic Japanese fantasy illustration, same natural attractive smile and detailed believable material rendering. Replace complete outfit; only identity and physique remain, never copy original clothes. Natural comfortable front pose, hands empty and anatomically intact, both feet visible. Entire outfit, headgear, hair ends and shoes fully contained with 3% canvas height margin on all sides, including hat tip and soles (but avoid unnaturally small person). Real transparent alpha; no floor, background, vignette, haze, shadow, checkerboard, text, watermark, UI, base platform or extra figure. Male M3 warm silver-grey subtly pale pink layered medium-short hair, angular-soft jaw and original smile, straight brows, fair warm-neutral complexion and lean slightly athletic shape. Outfit '出艙散步': complete futuristic thick full-body spacesuit, integrated sealed garment structure of matte elastic dense woven cloth and silver ceramic composite, segmented telescopic round elbows, knees and thighs, graphite, frost-white and acid lime. Raised half visor helmet secured to recognizable back ring, open face unobscured and silver hair visible. Frost-white dorsal integrated suit with dark graphite segmented horizontal torso, chunky gloves, wide legs, orange-lime round knee discs, layered high-calf spacecraft boots. Round glazed decorative faux-gauge on chest, fixed small backpack integrated into back ring, decorative wrist markings no text, nonfunctional imagery, no glowing shields or oxygen equipment effect. Silhouette visibly thick technologically articulated, not generic armor.
- female：生成側F3辨識佳、灰白萊姆色服裝與斜胸結構、護具、厚靴表現均佳；後方髮尾偏鬆散且頭盔安全邊距較窄（實質alpha由第6列開始），帽頂曲線完整。；獨審F3原骨相、灰藍眼、銀紫髮和年齡相容，露面透明罩、偏石墨連身密織服、斜跨霜白結構與酸橙細點、圓胸表、厚肘膝與厚底艙靴構成獨立女性剪裁而非換頭男裝。手套清楚，深淺底輪廓完整；髮尾束法略偏鬆散而非原案嚴格袋裝，帽頂距畫布僅約4–7像素，兩處輕微不足不影響人物辨識和核心設計，可用。；原PNG 1,800,885 bytes、SHA-256 `458b547b081d39e6ccc47056c9a4644b43a898782434a78495460ed368233b01`；alpha≥8邊距[263, 4, 276, 47]。住宅03,10,37（58%／50%／93%，可見高度728px、bounds=[508, 438, 746, 1166]、無越界）。
  - 實際生成提示詞：Create a single full-body front-facing character costume portrait sprite for WanDao fantasy academy RPG, true transparent RGBA PNG. Input is the exact locked player reference, NOT concept art to imitate loosely: preserve the exact character face bone structure, features, grey-blue iris, complexion, base hair shade, age 18–20 and same natural 7–7.5 head body proportions; refined original semi-realistic Japanese fantasy illustration, same natural attractive smile and detailed believable material rendering. Replace complete outfit; only identity and physique remain, never copy original clothes. Natural comfortable front pose, hands empty and anatomically intact, both feet visible. Entire outfit, headgear, hair ends and shoes fully contained with 3% canvas height margin on all sides, including hat tip and soles (but avoid unnaturally small person). Real transparent alpha; no floor, background, vignette, haze, shadow, checkerboard, text, watermark, UI, base platform or extra figure. Female F3 pale silver-lavender waist-length hair, original oval cheeks and narrow chin, grey-blue eyes, fair neutral complexion and slender youthful original silhouette. Outfit '出艙散步': full futuristic thick sealed articulated suit of matte elastic dense weave and silver ceramic composite, segmented elbows/knees/thighs, graphite, frost-white and acid lime. Low braid placed inside soft two-part nape pouch but pale lavender hair tail visible. White rounded cheek open face hood attached to back ring, transparent raised visor, full unobstructed face. Dark graphite continuous waist-seamless bodysuit with diagonal white spine panel, rounded ribbed elbow, thigh/knee segments, both legs white protector shells, chunky squared-rounded layered space boots. Small integrated backpack, rounded chest decorative glazed false gauge and wrist readout marks no lettering, chunky gloves, no magic, nonfunctional ornament. Maintain body proportions beneath heavy suit; technology is full layered constructive silhouette, not generic knight armor.

## 03｜進階造型

- 正式識別ID：`outfit-02-03`
- 正式名稱：披一身月亮
- 一般／進階定位：進階・群月夜禮
- 核心設計概念：整身如古夜空中的月亮列隊，坐窗邊飲宴也有巨月掠影的華麗感。
- 學院特色及世界觀關聯：一§碎月大缺口、燕尾月、亮月多重樹影；雙桌街家家觀月。
- 文化、文明及時代方向：古代西亞褶裹服及金屬薄箔織錦：一整塊天幕布旋繞身體，以細繩及肩針疊起近月弧。
- 整體服裝輪廓：男高帽闊披、長布裹身呈斜螺旋，女兩段弧布附垂珠至踝圓裙形成滿月。
- 主要配色：靛黑、檀紫、冰銀、碎琥珀
- 材質及服裝結構：絲絨、真絲褶布、銀箔片、青金玻璃
- 男女共同辨識元素：多個不等大銀月由壓箔及珠繡分佈全衣、同底深夜紋、弧折閃銀。
- 男性完整造型設計：額上雙月細紋高圓帽留髮，肩針固定紫黑闊披與胸前缺月金屬箔；銀褶束腰長圍衣至踝，裏配直幅靛色麻下衣，銀色布襪、尖頭軟靴。
- 女性完整造型設計：銀紫長髮挽單束長辮垂背，九顆大小不同月石髮梳；銀薄絲袒領內衣、深紫半臂貼襯，披幅從胸斜繞兩圈成及踝大圓襬，邊緣串灰銀珠；綁踝銀鞋。
- 髮型、頭飾、鞋靴及配件：月形耳墜、雙層細珠項圈、玻璃戒。
- 特殊奇幻元素：箔片靜態反射，月不浮空。
- 母體辨識保護及生成注意事項：面部露出，基準髮瞳膚與身體。
- 與同院及跨院造型的差異化要求：男高帽闊披斜裹、女弧幅銀珠圓襬，以絲絨銀箔表現群月夜宴；非01短針織散步裝，亦非02圓節複材艙服的升級。

- 本輪裁決及文字終驗：P2；來源 new-B-02-03；九月古代宴典由整套褶裹服、珠石髮梳及箔織工藝建立高價宮廷幻想，而非月弧側殼，和早餐日衣、太空服形成巨大年代/用途差；全校終驗 A：A A：男肩針長圍衣女斜旋褶圓襬共銀箔月群，借古代西亞裹服的整體結構而非只戴月飾。；B A：九月異徑箔布及圓弧披裹、男螺旋女圓月均有古夜宮廷珍藏氣息。；C A：旋繞長幅與九顆月石弧珠，男肩針女雙圈披幅有夜禮份量。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第二批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-02-03-male-front](03/male-front.webp)|A/A|A/A|1024×1536|319,922|`f28257f4f586f31553f753fae692b68c943c9fd4d5d54cb77dfc59d0d01ee927`|
|女|[outfit-02-03-female-front](03/female-front.webp)|A/A|A/A|1024×1536|362,676|`e1677ac5e49cab28a3bae6951d9cf5eaa04323f500dd73d12b24a4c2308b8460`|

- 正式Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側M3辨識佳；圓柱帽、月相銀紋、斜肩披衣、腰帶、深紫裙袍及銀鞋襪等形成完整異域服裝，帽頂窄但完整，無明顯裁切或殘色。；獨審M3臉骨、眼色、髮色、微笑及成年人比例穩定；雙月高帽、冰銀月箔、青金頸石、深靛紫斜垂絲絨和肌理、銀絲腰 Wrap、暗色內長衣及尖鞋符合三層式裹褶。雙手完整、無舞台特效，深淺底無明顯殘色，帽頂安全距離偏短但全輪廓完整。此款男女性古西亞月裹工藝一致但各自剪裁。；原PNG 2,039,997 bytes、SHA-256 `dbf7ebb9eb01c0b23618a1adee070d88ffcec7269e99dabac8dae12c1e571356`；alpha≥8邊距[272, 8, 286, 23]。住宅03,10,37（58%／50%／93%，可見高度727px、bounds=[514, 439, 740, 1166]、無越界）。
  - 實際生成提示詞：Create a single full-body front-facing character costume portrait sprite for WanDao fantasy academy RPG, true transparent RGBA PNG. Input is the exact locked player reference, NOT concept art to imitate loosely: preserve the exact character face bone structure, features, grey-blue iris, complexion, base hair shade, age 18–20 and same natural 7–7.5 head body proportions; refined original semi-realistic Japanese fantasy illustration, same natural attractive smile and detailed believable material rendering. Replace complete outfit; only identity and physique remain, never copy original clothes. Natural comfortable front pose, hands empty and anatomically intact, both feet visible. Entire outfit, headgear, hair ends and shoes fully contained with 3% canvas height margin on all sides, including hat tip and soles (but avoid unnaturally small person). Real transparent alpha; no floor, background, vignette, haze, shadow, checkerboard, text, watermark, UI, base platform or extra figure. Male M3 warm silver-grey subtly pale pink layered medium-short hair, angular-soft jaw and original smile, straight brows, fair warm-neutral complexion and lean slightly athletic shape. Advanced '披一身月亮' ceremonial multi-moon feast clothing, ancient West Asian pleated wrap garment, splendid dark indigo-black and sandalwood purple velvet, ice silver foil and tiny amber, silk folds, lapis glass. Tall cylindrical cap with delicate double moon trim, enough full clearance above the hat, original silver fringe visible. Broad dark purple-black drape fixed by shoulder pin, cutout crescent silver foil motif at chest, diagonal spiral wrapped long fabric to ankle, silver pleated waist, straight indigo linen inner lower garment, silver cloth socks and soft pointed boots. Unequal-size static silver moon discs distributed deliberately as pressed foil and pearl embroidery along curving fold lines, layered fine pearl collar, moon earring, glass ring. Luxury from structural wrapped full-length drape and believable ancient textile technique, not floating moons, sashes or overly ornate fantasy armor.
- female：生成側F3辨識佳；冷銀髮編束、月珠冠、斜身層疊紫銀衣袍和裙襬、銀鞋皆清楚，深色底服裝輪廓仍可辨。；獨審F3灰藍眼、原顴頷與柔和微笑穩定，銀紫長髮單束垂背可見。九顆大小月石頭冠、月耳飾、細珠項圈、青金玻璃戒、靛紫絲絨及銀箔月相、胸斜繞兩層及踝圓裙、銀珠邊與綁踝銀鞋均明確；實際布幅工藝構成夜宴收藏價值。手足全，深淺底未見背景殘留；α≥8 bbox(187,9,811,1520)，冠與鞋實體完整。；原PNG 2,170,892 bytes、SHA-256 `2217ec867a31a0e290887c2e5286804a296a89b166c54c405da15b7f8678719c`；alpha≥8邊距[187, 9, 213, 16]。住宅03,10,37（58%／50%／93%，可見高度728px、bounds=[477, 438, 777, 1166]、無越界）。
  - 實際生成提示詞：Create a single full-body front-facing character costume portrait sprite for WanDao fantasy academy RPG, true transparent RGBA PNG. Input is the exact locked player reference, NOT concept art to imitate loosely: preserve the exact character face bone structure, features, grey-blue iris, complexion, base hair shade, age 18–20 and same natural 7–7.5 head body proportions; refined original semi-realistic Japanese fantasy illustration, same natural attractive smile and detailed believable material rendering. Replace complete outfit; only identity and physique remain, never copy original clothes. Natural comfortable front pose, hands empty and anatomically intact, both feet visible. Entire outfit, headgear, hair ends and shoes fully contained with 3% canvas height margin on all sides, including hat tip and soles (but avoid unnaturally small person). Real transparent alpha; no floor, background, vignette, haze, shadow, checkerboard, text, watermark, UI, base platform or extra figure. Female F3 pale silver-lavender waist-length hair, original oval cheeks and narrow chin, grey-blue eyes, fair neutral complexion and slender youthful original silhouette. Advanced '披一身月亮' ancient West Asian multi-moon night-feast draped gown: silver-lavender hair gathered into single long braid down back, hair comb with nine moon stones of subtly varied sizes; dark indigo-black, sandalwood purple velvet, ice silver foil, tiny shards of amber and lapis glass. Silver fine silk modest wide-neck inner garment, fitted dark purple half-sleeve inner bodice. Two curved lengths of velvet/silk drape diagonally across chest, wrap twice and fall in ankle-length broad circular full-moon skirt, edges with grey-silver pearl beads, crescent and unequal silver moon discs rendered by hammered foil and pearl embroidery across deep night textile, arc folds glitter subtly. Layered pearl choker, crescent earrings, glass ring, silver ankle-tied shoes visible in full. Structure from ancient wrapped cloth, no modern western ballgown corset, no floating moons, no magic. Full breadth fits transparent canvas.


## 生成者原始紀錄

# 02天文學院第二批生成自檢紀錄

生成工作開始 2026-12-26T12:20:29+08:00；本輪整體自檢結束 2026-12-26T12:27:05+08:00。六圖並行調用，個別工具秒數不得相加為牆鐘時間。
直接參考正式00兩張WebP逐張無損解碼PNG。原生1024×1536透明PNG，未轉檔、裁切、補邊。6初次生成，0局修、0重製、0工具失敗。ABCD初次及最終自評均A3/B3/C0/D0。深淺底全部實際觀看；02男性帽頂額外原像素局部檢查，極低alpha非實質裁切。

## 01-male
自評A→A；工具回應耗時80.463秒。M3辨識佳；湖藍針織、條紋橙白上衣、深色燈芯絨及橙襪白鞋均明確。全身輪廓完整，深淺底無顯著殘色。

實際提示詞：

Create a single full-body front-facing character costume portrait sprite for WanDao fantasy academy RPG, true transparent RGBA PNG. Input is the exact locked player reference, NOT concept art to imitate loosely: preserve the exact character face bone structure, features, grey-blue iris, complexion, base hair shade, age 18–20 and same natural 7–7.5 head body proportions; refined original semi-realistic Japanese fantasy illustration, same natural attractive smile and detailed believable material rendering. Replace complete outfit; only identity and physique remain, never copy original clothes. Natural comfortable front pose, hands empty and anatomically intact, both feet visible. Entire outfit, headgear, hair ends and shoes fully contained with 3% canvas height margin on all sides, including hat tip and soles (but avoid unnaturally small person). Real transparent alpha; no floor, background, vignette, haze, shadow, checkerboard, text, watermark, UI, base platform or extra figure. Male M3 warm silver-grey subtly pale pink layered medium-short hair, angular-soft jaw and original smile, straight brows, fair warm-neutral complexion and lean slightly athletic shape. Outfit '早餐觀月人': 1960s Nordic everyday knitted breakfast stroll, rounded shoulder short knit layers. Pale lake-blue round-neck open cardigan over ivory-orange striped top, matte dark blue straight corduroy trousers, vivid orange socks, white canvas shoes with pale blue edge. One round leather tiny pocket with curved half-circle opening and single offset moon-worn cream button, broad knit ribs and sheep wool tactile rendering; subtle moon arcs integrated into knitting, not scattered moon stickers, no celestial magic.

## 01-female
自評B→B；工具回應耗時303.782秒。F3辨識佳，奶白頭帶、橙領、湖藍裙、鞋襪及月弧肩衣配對清楚。背後髮束實際較鬆散，非重大核心偏差；輪廓完整，深淺底良好。

實際提示詞：

Create a single full-body front-facing character costume portrait sprite for WanDao fantasy academy RPG, true transparent RGBA PNG. Input is the exact locked player reference, NOT concept art to imitate loosely: preserve the exact character face bone structure, features, grey-blue iris, complexion, base hair shade, age 18–20 and same natural 7–7.5 head body proportions; refined original semi-realistic Japanese fantasy illustration, same natural attractive smile and detailed believable material rendering. Replace complete outfit; only identity and physique remain, never copy original clothes. Natural comfortable front pose, hands empty and anatomically intact, both feet visible. Entire outfit, headgear, hair ends and shoes fully contained with 3% canvas height margin on all sides, including hat tip and soles (but avoid unnaturally small person). Real transparent alpha; no floor, background, vignette, haze, shadow, checkerboard, text, watermark, UI, base platform or extra figure. Female F3 pale silver-lavender waist-length hair, original oval cheeks and narrow chin, grey-blue eyes, fair neutral complexion and slender youthful original silhouette. Outfit '早餐觀月人': 1960s Nordic everyday knitted breakfast stroll, rounded shoulder short knitted layering. Keep long hair gathered low by thin cream headband, tail visible behind. Ivory knitted pullover with orange collar, high-waisted lake-blue A-line skirt, cream socks and blue ankle-strap shoes with pale blue edge. A rounded leather miniature pocket with half-circle opening, one offset wan-moon cream button, broad knitted ribs, tactile wool and soft velvet; subtle moon arc knitted within a single panel, not stickers.

## 02-male
自評B→B；工具回應耗時129.410秒。M3辨識佳，開面頭盔、短背包、灰白太空衣、萊姆色關節盤與厚靴辨識充足；頭盔頂端距原圖邊緣約5px才出現實質alpha，最頂列僅極低alpha，實看帽頂曲線完整、未實質裁切，安全邊距偏窄。

實際提示詞：

Create a single full-body front-facing character costume portrait sprite for WanDao fantasy academy RPG, true transparent RGBA PNG. Input is the exact locked player reference, NOT concept art to imitate loosely: preserve the exact character face bone structure, features, grey-blue iris, complexion, base hair shade, age 18–20 and same natural 7–7.5 head body proportions; refined original semi-realistic Japanese fantasy illustration, same natural attractive smile and detailed believable material rendering. Replace complete outfit; only identity and physique remain, never copy original clothes. Natural comfortable front pose, hands empty and anatomically intact, both feet visible. Entire outfit, headgear, hair ends and shoes fully contained with 3% canvas height margin on all sides, including hat tip and soles (but avoid unnaturally small person). Real transparent alpha; no floor, background, vignette, haze, shadow, checkerboard, text, watermark, UI, base platform or extra figure. Male M3 warm silver-grey subtly pale pink layered medium-short hair, angular-soft jaw and original smile, straight brows, fair warm-neutral complexion and lean slightly athletic shape. Outfit '出艙散步': complete futuristic thick full-body spacesuit, integrated sealed garment structure of matte elastic dense woven cloth and silver ceramic composite, segmented telescopic round elbows, knees and thighs, graphite, frost-white and acid lime. Raised half visor helmet secured to recognizable back ring, open face unobscured and silver hair visible. Frost-white dorsal integrated suit with dark graphite segmented horizontal torso, chunky gloves, wide legs, orange-lime round knee discs, layered high-calf spacecraft boots. Round glazed decorative faux-gauge on chest, fixed small backpack integrated into back ring, decorative wrist markings no text, nonfunctional imagery, no glowing shields or oxygen equipment effect. Silhouette visibly thick technologically articulated, not generic armor.

## 02-female
自評B→B；工具回應耗時265.122秒。F3辨識佳、灰白萊姆色服裝與斜胸結構、護具、厚靴表現均佳；後方髮尾偏鬆散且頭盔安全邊距較窄（實質alpha由第6列開始），帽頂曲線完整。

實際提示詞：

Create a single full-body front-facing character costume portrait sprite for WanDao fantasy academy RPG, true transparent RGBA PNG. Input is the exact locked player reference, NOT concept art to imitate loosely: preserve the exact character face bone structure, features, grey-blue iris, complexion, base hair shade, age 18–20 and same natural 7–7.5 head body proportions; refined original semi-realistic Japanese fantasy illustration, same natural attractive smile and detailed believable material rendering. Replace complete outfit; only identity and physique remain, never copy original clothes. Natural comfortable front pose, hands empty and anatomically intact, both feet visible. Entire outfit, headgear, hair ends and shoes fully contained with 3% canvas height margin on all sides, including hat tip and soles (but avoid unnaturally small person). Real transparent alpha; no floor, background, vignette, haze, shadow, checkerboard, text, watermark, UI, base platform or extra figure. Female F3 pale silver-lavender waist-length hair, original oval cheeks and narrow chin, grey-blue eyes, fair neutral complexion and slender youthful original silhouette. Outfit '出艙散步': full futuristic thick sealed articulated suit of matte elastic dense weave and silver ceramic composite, segmented elbows/knees/thighs, graphite, frost-white and acid lime. Low braid placed inside soft two-part nape pouch but pale lavender hair tail visible. White rounded cheek open face hood attached to back ring, transparent raised visor, full unobstructed face. Dark graphite continuous waist-seamless bodysuit with diagonal white spine panel, rounded ribbed elbow, thigh/knee segments, both legs white protector shells, chunky squared-rounded layered space boots. Small integrated backpack, rounded chest decorative glazed false gauge and wrist readout marks no lettering, chunky gloves, no magic, nonfunctional ornament. Maintain body proportions beneath heavy suit; technology is full layered constructive silhouette, not generic knight armor.

## 03-male
自評A→A；工具回應耗時214.256秒。M3辨識佳；圓柱帽、月相銀紋、斜肩披衣、腰帶、深紫裙袍及銀鞋襪等形成完整異域服裝，帽頂窄但完整，無明顯裁切或殘色。

實際提示詞：

Create a single full-body front-facing character costume portrait sprite for WanDao fantasy academy RPG, true transparent RGBA PNG. Input is the exact locked player reference, NOT concept art to imitate loosely: preserve the exact character face bone structure, features, grey-blue iris, complexion, base hair shade, age 18–20 and same natural 7–7.5 head body proportions; refined original semi-realistic Japanese fantasy illustration, same natural attractive smile and detailed believable material rendering. Replace complete outfit; only identity and physique remain, never copy original clothes. Natural comfortable front pose, hands empty and anatomically intact, both feet visible. Entire outfit, headgear, hair ends and shoes fully contained with 3% canvas height margin on all sides, including hat tip and soles (but avoid unnaturally small person). Real transparent alpha; no floor, background, vignette, haze, shadow, checkerboard, text, watermark, UI, base platform or extra figure. Male M3 warm silver-grey subtly pale pink layered medium-short hair, angular-soft jaw and original smile, straight brows, fair warm-neutral complexion and lean slightly athletic shape. Advanced '披一身月亮' ceremonial multi-moon feast clothing, ancient West Asian pleated wrap garment, splendid dark indigo-black and sandalwood purple velvet, ice silver foil and tiny amber, silk folds, lapis glass. Tall cylindrical cap with delicate double moon trim, enough full clearance above the hat, original silver fringe visible. Broad dark purple-black drape fixed by shoulder pin, cutout crescent silver foil motif at chest, diagonal spiral wrapped long fabric to ankle, silver pleated waist, straight indigo linen inner lower garment, silver cloth socks and soft pointed boots. Unequal-size static silver moon discs distributed deliberately as pressed foil and pearl embroidery along curving fold lines, layered fine pearl collar, moon earring, glass ring. Luxury from structural wrapped full-length drape and believable ancient textile technique, not floating moons, sashes or overly ornate fantasy armor.

## 03-female
自評A→A；工具回應耗時172.055秒。F3辨識佳；冷銀髮編束、月珠冠、斜身層疊紫銀衣袍和裙襬、銀鞋皆清楚，深色底服裝輪廓仍可辨。

實際提示詞：

Create a single full-body front-facing character costume portrait sprite for WanDao fantasy academy RPG, true transparent RGBA PNG. Input is the exact locked player reference, NOT concept art to imitate loosely: preserve the exact character face bone structure, features, grey-blue iris, complexion, base hair shade, age 18–20 and same natural 7–7.5 head body proportions; refined original semi-realistic Japanese fantasy illustration, same natural attractive smile and detailed believable material rendering. Replace complete outfit; only identity and physique remain, never copy original clothes. Natural comfortable front pose, hands empty and anatomically intact, both feet visible. Entire outfit, headgear, hair ends and shoes fully contained with 3% canvas height margin on all sides, including hat tip and soles (but avoid unnaturally small person). Real transparent alpha; no floor, background, vignette, haze, shadow, checkerboard, text, watermark, UI, base platform or extra figure. Female F3 pale silver-lavender waist-length hair, original oval cheeks and narrow chin, grey-blue eyes, fair neutral complexion and slender youthful original silhouette. Advanced '披一身月亮' ancient West Asian multi-moon night-feast draped gown: silver-lavender hair gathered into single long braid down back, hair comb with nine moon stones of subtly varied sizes; dark indigo-black, sandalwood purple velvet, ice silver foil, tiny shards of amber and lapis glass. Silver fine silk modest wide-neck inner garment, fitted dark purple half-sleeve inner bodice. Two curved lengths of velvet/silk drape diagonally across chest, wrap twice and fall in ankle-length broad circular full-moon skirt, edges with grey-silver pearl beads, crescent and unequal silver moon discs rendered by hammered foil and pearl embroidery across deep night textile, arc folds glitter subtly. Layered pearl choker, crescent earrings, glass ring, silver ankle-tied shoes visible in full. Structure from ancient wrapped cloth, no modern western ballgown corset, no floating moons, no magic. Full breadth fits transparent canvas.

## 獨立美術審查紀錄

## 02 獨立美術審查（獨立單元 batch2_review_a）

未參與生成、不讀生成者自評。事前讀取封版之兩院README、共同規範、母體紀錄，實看M3/F3及01-01、18-01、25-02、32-01代表NPC。現行候選來源逐張實際看原PNG的深淺底、全身與母體局部臉部對照、手足、透明邊；另建立六圖院內比較（同母體及男女主題）。

準備約12:20起；各張實際審查時間見表，完成：12:27:11 (UTC+8)。本階段兩院審查穿插，不能加總為整批牆鐘耗時。

|造型|性別|首次|最終|觀看紀錄時間|具體理由|
|---|---|---|---|---|---|
|01|male|A|A|12:22:12|M3原微笑、灰藍瞳、暖銀灰髮、年齡和比例高度一致；湖藍圓肩粗針開襟、白橘條衫、深藍燈芯絨直褲、橘襪白帆布鞋及淡藍拼邊、圓袋和月織弧清楚，非文字或貼紙堆疊。手足完整，深淺底清潔；alpha≥8 bbox(274,12,741,1516)，頂部安全距離短於建議但無裁切。|
|01|female|B|B|12:26:46|F3髮色、眼睛、骨相與體態相符；奶白髮帶、橘領白針織、湖藍高腰A裙、米襪及藍踝帶鞋、半圓袋和月面扣俱在。額外湖藍圓肩披片及較大單一月相織紋是非核心轉譯，與男性開襟羅紋工藝共通而不換頭；原案較小月弧略加重，列B。手足及整體透明邊清楚可用。|
|02|male|B|B|12:23:04|開面掀起盔保暖銀灰短髮及M3臉，短背囊、圓胸儀表、石墨胸腹橫節、粗手套及波紋肘膝圓盤、霜白銀陶厚艙靴、酸橙色拼點都成立。衣體科技性鮮明且仍同人。α≥8 bbox(253,0,760,1509)，α≥128 bbox(253,6,759,1508)：帽頂全形可見、低α觸頂但實體未裁切，留白偏窄列B；深淺底無殘底或重大手足異常，可用。|
|02|female|B|B|12:25:27|F3原骨相、灰藍眼、銀紫髮和年齡相容，露面透明罩、偏石墨連身密織服、斜跨霜白結構與酸橙細點、圓胸表、厚肘膝與厚底艙靴構成獨立女性剪裁而非換頭男裝。手套清楚，深淺底輪廓完整；髮尾束法略偏鬆散而非原案嚴格袋裝，帽頂距畫布僅約4–7像素，兩處輕微不足不影響人物辨識和核心設計，可用。|
|03|male|A|A|12:25:18|M3臉骨、眼色、髮色、微笑及成年人比例穩定；雙月高帽、冰銀月箔、青金頸石、深靛紫斜垂絲絨和肌理、銀絲腰 Wrap、暗色內長衣及尖鞋符合三層式裹褶。雙手完整、無舞台特效，深淺底無明顯殘色，帽頂安全距離偏短但全輪廓完整。此款男女性古西亞月裹工藝一致但各自剪裁。|
|03|female|A|A|12:23:46|F3灰藍眼、原顴頷與柔和微笑穩定，銀紫長髮單束垂背可見。九顆大小月石頭冠、月耳飾、細珠項圈、青金玻璃戒、靛紫絲絨及銀箔月相、胸斜繞兩層及踝圓裙、銀珠邊與綁踝銀鞋均明確；實際布幅工藝構成夜宴收藏價值。手足全，深淺底未見背景殘留；α≥8 bbox(187,9,811,1520)，冠與鞋實體完整。|

### 院內橫向/男女配對

早餐一般款為北歐針織日常輪廓，露面艙衣一般款為全身科技關節構造，進階是月相西亞裹疊衣、深紫絲絨銀箔工藝。三款用途、文明、輪廓、材料辨識清楚，非換色。女性早餐披片及男開襟不同；艙衣白面積男女差異，均留母體髮臉；女裙冠與男高帽裹衣互補。進階收藏吸引力由披裹剪裁銀箔、月相工藝與夜色文物感呈現，不靠過量金飾。三位男、三位女均保留原母體年齡、銀灰／銀紫髮、眼與自然人體比例。

首次與最終評級A3／B3／C0／D0；無必要局修、重製。B為具體可接受輕微不足，無需追求全A而變更合格作品。住宅實景及正式WebP技術驗收由其他獨立工作單元承接，不在此宣稱完成。

## 住宅合成與正式技術驗收

主協調者實看6張原PNG/正式WebP深淺底前後對照、03／10各六張、37追加02男女艙服及03男女長禮衣，共16張全數通過。03淺底白艙服仍有深色胸腹節及輪廓辨識；10暗磚牆深紫禮衣及鈴珠細節可辨；37冷景確認頭盔、手套及艙靴、繞身月飾禮衣與腳底不裁。帽頂留白較窄屬獨審B，實體完整；58%可見高、中央50%、腳底93%未造成明顯人體比例偏移，無越界、不需調整。原生PNG及正式WebP的實際視覺畫質、Alpha零差異、格式尺寸、容量雜湊均合格，非實機驗證。


## 院別統計

首生6、局修0、重製0、工具失敗0；初次自檢A3/B3/C0/D0、最終自檢A3/B3/C0/D0；獨立初審A3/B3/C0/D0、終審A3/B3/C0/D0。初次生成合格率100.00%。原PNG 11,609,576 bytes，WebP 1,726,596 bytes；12張基本住宅合成加4張追加，共16。生成單元實際起止2026-12-26T12:20:29+08:00～2026-12-26T12:27:05+08:00，其餘時間見上述原始紀錄與整批統整。平行工作不加總為牆鐘。六張當時合格正式匯入；其後第二批已外部A及使用者正式結案，第七階段最終亦正式結案。

**正式結案：** 第二批2026-12-26 12:36:32外部A通過，使用者接受全部8張B，本院原6張無需補修，圖片及技術資料不變。


### 方案B造型改善｜02-02-female

- 候選：OpenAI ImageGen，獨立於原圖及母體直接參考。
- 新舊獨立判斷：B，採用新圖。髮從原鬆散側長浪變成細低編尾，沿背囊後外側露出，不穿頭罩；頭罩、頸環、胸斜脊、護甲、靴手保真，臉辨識良好。背囊遮蔽低編根，正視仍可讀後束，差異實質。
- 生成紀錄：{"id": "02-02-female", "tool": "OpenAI ImageGen", "start": "2026-12-26T10:38:26.125Z", "end": "2026-12-26T10:40:13.968Z", "prompt": "Use case: identity-preserve edit for a finished fantasy game character asset. Image 1 is the ORIGINAL approved edit target and design authority; image 2 is the official character base solely for face, eye color, hair color, identity and anatomy. Retain original high-quality semi-realistic painted 2D RPG style and same facial identity, expression, age, body proportion, hands and feet, full straight-on pose. Match original palette, fabric detail, light, costume silhouette, non-target parts and exact full-height framing with some transparent margin. Do not copy base clothing, no redesign. True transparent RGBA background including gaps, no checkerboard, glow, backdrop, shadow ground, labels or watermark. Native portrait 2:3, full head-to-toe, uncropped.\nOnly change hairstyle: sweep silver lavender long hair into a neat low braid routed to existing soft neck pouch behind the collar, a fine long braided tail visible behind one arm. Keep raised transparent visor, helmet opening, neck ring shoulder capsules and existing short backpack exactly, chest white diagonal stripe, elbow bellows, suit, boots. No giant added backpack, hair must not cross the visor or armor.", "inputRefs": ["02-02-female/old.png", "female-base.png"], "initial": 1, "local_edit": 0, "regeneration": 0, "tool_failure": 0, "calls": 1, "self_grade": "B", "self_review": "後頸低辮從右肩後出，仍側顯，艙服完整。"}
- 正式技術：[1024, 1536]，249788 bytes，SHA256 832357348dba6c6bcfb67ab092e91fd5e0ac21bbba920166fa3bcc41406e0a52；Alpha逐像素一致，實看深淺底與住宅通過。
