# 28 歷史學院｜三款造型美術規劃及生產紀錄

**第五批正式量產：28院三款6／6內部美術及技術驗收合格、正式匯入，已獲ChatGPT外部A及使用者正式結案。** 封版名稱和核心設計不變。

來源：[唯一正式學院完整創作稿](../../../world/academies/28-歷史學院/完整創作稿.md)；[造型共同規範](../README.md)、[配置索引](../outfit-index.json)、[玩家母體](../00/README.md)及[全校橫向研究](../../../research/art/全校120款造型橫向美術研究.md)。本文件管理本院三主題設計與生產，不重複共同規則或另建平行索引。預定圖不等於可用素材；正式可用資料以[素材主表](../../manifest.json)為準。

## 01｜一般造型

- 正式識別ID：`outfit-28-01`
- 正式名稱：石路托加
- 一般／進階定位：一般・古代旅裝
- 核心設計概念：在傾斜古路上觀光的遊人，以曾被踩磨的古地面色澤向昔日生活致意。
- 學院特色及世界觀關聯：§1曾經繁忙的隆起古路與半截鐘樓，非時間旅行。
- 文化、文明及時代方向：古羅馬民用衣制：矩形羊毛披圍，短袖束帶外袍，綁纏皮涼鞋。
- 整體服裝輪廓：單肩圍裹，重力垂褶，男膝長女踝長。
- 主要配色：米黃、赭紅、葡萄褐。
- 材質及服裝結構：羊毛、亞麻、銅皮扣。
- 男女共同辨識元素：厚布圍裹在兩個肩臂交界，不畫今昔年號。
- 男性完整造型設計：M3銀灰短髮後梳，細葡萄褐髮束環，米色膝長短袖丘尼卡束赭色細帶，赭紅矩形斗篷一肩打褶繫於左領，光腿深褐膝襪及多條皮繩涼鞋。
- 女性完整造型設計：F3銀紫雙長辮盤半圈露額，杏黃無袖長直裹衣以兩肩銅扣固定，胸下葡萄褐帶，赭紅矩形披肩縷疊在雙肘，白薄襪和交繩平底涼鞋。
- 髮型、頭飾、鞋靴及配件：一枚舊門拱形領扣，微塵色耳墜。
- 特殊奇幻元素：布料古道紋理皆刺繡；沒有復現歷史影像。
- 母體辨識保護及生成注意事項：原髮膚瞳臉及人體保持。
- 與同院及跨院造型的差異化要求：01採亞麻羊毛以單肩矩幅圍披、膝或踝長的古代旅衣配繩帶涼鞋；區別02舊洗牛仔接新帆布的城市就身直線輪廓與03絲絨緙錦、高冠大袖大裙的傳代儀服。

- 本輪裁決及文字終驗：P1；來源 new-B-28-01；古道客把歷史真正衣著復創結法轉為現代奇幻遊戲外觀；古代語彙靠矩形披肩與丘尼卡、繫帶鞋而非名字，與另兩歷史時段別；全校終驗 A：A A：羅馬丘尼卡、肩扣矩披及綁皮涼鞋，男女同古道民服，考古體驗非時間旅行。；B A：古羅馬披裹的一肩丘尼卡及女肩銅扣長裹配繫履，真有古道旅遊身份。；C A：丘尼卡裙裳、一肩矩披和女雙肩扣長裹衣，古代旅行可讀。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第五批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-28-01-male-front](01/male-front.webp)|A/A|A/A|1024×1536|274,526|`b1183bbfb34799e8ad95ba303c224b67c11f7dee46300860cc7b550eb86d3277`|
|女|[outfit-28-01-female-front](01/female-front.webp)|A/A|A/A|1024×1536|286,980|`14e0d000059ea25372e3aacc5c05882fcd346da4cba08ce984151c13d13e7da0`|

- Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側M3灰藍瞳及暖銀灰短髮、年齡比例穩定；米色短袖膝長丘尼卡、赭細腰帶、單肩赭紅矩形羊毛披裹及拱形領扣、深褐膝襪、多皮繩涼鞋，古代民用旅裝忠實。單手自然整理披巾，另手足清楚。髮束環低調，邊界完整真透明。；獨審米色膝長短袖丘尼卡、赭紅矩幅披衣一肩銅扣、褐襪及多皮繩涼鞋，M3扶肩布自然，古代旅服形貌忠實。；原PNG 1,875,493 bytes、SHA-256 `6142fd0e2fdf45f034826b8bd7502eea667650f12bb7ecbfa88e45718ec45771`；alpha≥8邊距[273, 12, 243, 28]。住宅03,10（58%／50%／93%，可見高度727px、bounds=[503, 439, 751, 1166]、無越界）。
  - 實際生成提示詞：Use case: identity-preserve, full body transparent character outfit art for a fantasy RPG. Reference image is the sole official character identity; preserve exactly the same face identity, age 18-20, grey-blue eyes, skin tone, original 7-7.5 head adult proportions and refined painterly semi-realistic Japanese fantasy art style, realistic textile detailing and subtle warm-neutral light. Create an outfit replacement, not another person. Full body head-to-toe portrait on genuine RGBA transparent background with no opaque haze, floor, shadow, checkerboard, text, watermark, scenery or objects in hands. Natural warm neutral expression and subtle varied natural stance, both hands anatomically correct, footwear complete, generous uniform transparent margin at least 2% of long side, no crop on head, hair, soles or clothing even with tall hat; use slightly more canvas breathing room but not distorted proportions. One person only. M3 warm silver grey/pink short hair swept naturally backward, slim grape-brown hairband. Outfit 石路托加: Ancient Roman CIVILIAN traveler NOT senator, armor, warrior or emperor. Realistic gravity-folded rectangular wool wrapped single shoulder cloak with rich ochre-red cloth gathered and secured at left collar with antique arch-shaped simple bronze leather clasp. Warm cream knee-length short sleeve linen tunica with fine russet waist belt; visibly bare legs between tunica and deep brown knee-high socks, multi strap tied brown leather flat sandals. Dusty warm beige, ochre red, grape brown. Tiny worn embroidery along cloak edge resembles old paving stone paths, but no lettering, historical images or magic. One hand gently securing draped cloak by shoulder or chest and other softly at side, natural slight shoulder turn. Keep fabric folds readable and all limbs in view.
- female：生成側F3原灰藍瞳及淡銀紫長髮雙辮半冠、露額古代盤髮，杏黃直裹衣雙肩銅扣、葡萄褐胸下帶、赭紅矩披在雙肘實際縷疊、白薄襪及交繩平涼鞋、古道石紋刺繡完整。優美自然一手搭披巾、一手微垂，手足與真透明邊界完整，與男同文明。；獨審杏黃雙肩銅扣長裙、赭紅矩披雙肘、胸下細帶、半圈盤辮及皮繩涼鞋，臉與手足完整。；原PNG 1,981,216 bytes、SHA-256 `d423679b61147ad9fbb02fe806f298b09fb0cabe1f0432943d37ec5103d1e4ca`；alpha≥8邊距[264, 19, 227, 10]。住宅03,10（58%／50%／93%，可見高度728px、bounds=[498, 438, 756, 1166]、無越界）。
  - 實際生成提示詞：Use case: identity-preserve, full body transparent character outfit art for a fantasy RPG. Reference image is the sole official character identity; preserve exactly the same face identity, age 18-20, grey-blue eyes, skin tone, original 7-7.5 head adult proportions and refined painterly semi-realistic Japanese fantasy art style, realistic textile detailing and subtle warm-neutral light. Create an outfit replacement, not another person. Full body head-to-toe portrait on genuine RGBA transparent background with no opaque haze, floor, shadow, checkerboard, text, watermark, scenery or objects in hands. Natural warm neutral expression and subtle varied natural stance, both hands anatomically correct, footwear complete, generous uniform transparent margin at least 2% of long side, no crop on head, hair, soles or clothing even with tall hat; use slightly more canvas breathing room but not distorted proportions. One person only. F3 pale silver-lavender waist-length hair arranged TWO long braids wrapped into a half halo across top/back of head exposing forehead, remaining braid lengths flowing down back, historically Roman civic style: no side ponytail; face visible and original identity stable. Outfit 石路托加: ancient Roman ordinary traveler. Apricot yellow sleeveless ankle-length straight wrapped wool-linen dress fastened at BOTH shoulders with small copper circular clasps, high grape-brown ribbon belt under bust, ochre red rectangular shawl draped gravity folds at both elbows. Thin white stockings and tied multiple straps of brown leather flat sandals. Dust-tone earrings and old arch-shaped clasp. Show cloth wrapping seams, subtle road paving embroidery but no historical date, no time travel, no crown. One arm slightly relaxed bent under shawl; another softly outward, no complex gestures. Complete sandals and cloth ends.

## 02｜一般造型

- 正式識別ID：`outfit-28-02`
- 正式名稱：舊布開新門
- 一般／進階定位：一般，城市俐落套裝
- 核心設計概念：讓舊面與新面並存於袖身，不把人穿回過去
- 學院特色及世界觀關聯：千層街失業門廊、廢門改成浴池
- 文化、文明及時代方向：當代再生裁縫與舊布街頭
- 整體服裝輪廓：垂直正面線、長背心開襟
- 主要配色：舊靛、磚紅、現代米白
- 材質及服裝結構：舊洗牛仔、新棉帆布
- 男女共同辨識元素：袋框沿保留磨痕但新縫有整齊明線
- 男性完整造型設計：銀短髮露眉，無袖長襯衣至膝上、新白襯衫、舊靛長褲、磚鞋
- 女性完整造型設計：長髮半束，磚色短外衣、靛直筒長裙中段接奶白拱袋、白繫步鞋；保留一顆褪色舊鈕與新釦並置，裙身以新布補成合身直筒，不露破布邊。
- 髮型、頭飾、鞋靴及配件：小片舊扣再固定於新領
- 特殊奇幻元素：無偽造歷史證物
- 母體辨識保護及生成注意事項：臉髮完全原樣，無老化效果
- 與同院及跨院造型的差異化要求：不同01羊毛亞麻古代圍披旅裝與03多代華麗錦絨儀服，本款重點在舊洗牛仔和新棉帆布的平整接合、直身長背心或直筒裙及並置的新舊釦，呈俐落城市套裝。

- 本輪裁決及文字終驗：P4；來源 current；全校裁決：保留真正可見的衣體特色與收藏用途，不能只為比例更換。三組具體理由見下方，對應同院其餘重創方向形成差異；全校終驗 B：A B：新舊丹寧與拱口袋、男女長背心直褲及短外衣直裙，普通城市穿著收藏尚可，但改造線索在正面太小。；B B：再生城市牛仔長背心與女拱兜裙仍日常，留作低階平衡即可。；C B：磨痕與新明線確切但男長背心女短外衣仍城市型，收藏差異小。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第五批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-28-02-male-front](02/male-front.webp)|A/A|B/B|1024×1536|243,620|`72b1d26bc20009ae56b4595a8a92c41047312f8cf0213618efbe840a01d96f7d`|
|女|[outfit-28-02-female-front](02/female-front.webp)|A/A|A/A|1024×1536|221,526|`1e7ddeb9080f55be4029f4ab24b9bd6e59784d330b5a18b748817b788ae60686`|

- Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側M3臉髮瞳與比例固定；舊洗牛仔及膝上無袖開襟長背心，新白襯衫、奶白再生帆布垂直拼接及明線、拱形磨痕袋框、新舊釦、舊靛直褲及磚紅皮鞋清楚。自然一手插袋與膝重心，另一手足完整；底色透明無殘。；獨審洗舊丹寧與奶白新帆布、拱袋、長襯衣白內襯及磚色鞋忠實，雖近現代日常且改造收藏亮點偏小，仍為合格新舊衣工。；原PNG 1,809,192 bytes、SHA-256 `bd254b0739829efe55a9f1ed96fe708f5facd1d752e540a6e06f0e51c0517c65`；alpha≥8邊距[263, 12, 287, 20]。住宅03,10（58%／50%／93%，可見高度726px、bounds=[512, 440, 742, 1166]、無越界）。
  - 實際生成提示詞：Use case: identity-preserve, full body transparent character outfit art for a fantasy RPG. Reference image is the sole official character identity; preserve exactly the same face identity, age 18-20, grey-blue eyes, skin tone, original 7-7.5 head adult proportions and refined painterly semi-realistic Japanese fantasy art style, realistic textile detailing and subtle warm-neutral light. Create an outfit replacement, not another person. Full body head-to-toe portrait on genuine RGBA transparent background with no opaque haze, floor, shadow, checkerboard, text, watermark, scenery or objects in hands. Natural warm neutral expression and subtle varied natural stance, both hands anatomically correct, footwear complete, generous uniform transparent margin at least 2% of long side, no crop on head, hair, soles or clothing even with tall hat; use slightly more canvas breathing room but not distorted proportions. One person only. M3 original warm silver grey hair with brows visible; hairstyle slightly casually organized. Outfit 舊布開新門: contemporary sustainable urban tailoring and recycled worn denim combined seamlessly with new cream canvas. Sleeveless faded indigo LONG straight open vest reaching above knees with visible reclaimed denim panels, worn fabric around arched pocket frames and crisp orderly light-coloured new visible seam joining fresh cloth, new white crisp long-sleeve shirt beneath, faded indigo straight trousers, muted brick-red city shoes. Old worn button placed by new button on collar. Clean vertical silhouette, not damaged or distressed hanging cloth; make contrast between old wash and new canvas visible at front, arches in pockets and seam repair, understated fashionable ordinary city wear. Natural weight shifted with one hand lightly resting along vest pocket, other hand relaxed visible, no objects.
- female：生成側F3原臉銀紫長髮後半束、灰藍瞳穩；磚紅短外衣、新舊並置釦、舊靛直筒長裙大奶白拱袋與新明線、白繫步鞋忠實，現代再裁整潔不破邊。自然前後交錯腳及單手微伸，兩手足完整，輪廓真透明。；獨審磚短衣、靛丹寧直裙大拱口奶白袋、新舊鈕與縫線工較醒目，白繫步鞋與自然微交叉站姿完整。；原PNG 1,700,732 bytes、SHA-256 `50f5bf03c1a35717a6a233ed5b5ca02748db2d7747b2271df1091860a0e92a57`；alpha≥8邊距[289, 17, 265, 12]。住宅03,10（58%／50%／93%，可見高度728px、bounds=[513, 438, 741, 1166]、無越界）。
  - 實際生成提示詞：Use case: identity-preserve, full body transparent character outfit art for a fantasy RPG. Reference image is the sole official character identity; preserve exactly the same face identity, age 18-20, grey-blue eyes, skin tone, original 7-7.5 head adult proportions and refined painterly semi-realistic Japanese fantasy art style, realistic textile detailing and subtle warm-neutral light. Create an outfit replacement, not another person. Full body head-to-toe portrait on genuine RGBA transparent background with no opaque haze, floor, shadow, checkerboard, text, watermark, scenery or objects in hands. Natural warm neutral expression and subtle varied natural stance, both hands anatomically correct, footwear complete, generous uniform transparent margin at least 2% of long side, no crop on head, hair, soles or clothing even with tall hat; use slightly more canvas breathing room but not distorted proportions. One person only. F3 pale silver-lilac waist long hair HALF-UP neatly gathered in a modern loose small half-up knot, remaining long hair primarily behind shoulders, not side braid. Outfit 舊布開新門: modern city sustainable tailoring. Brick-red short jacket with fine lines and old faded button adjacent to new polished one at front collar, neat visible seams, dark faded indigo straight long skirt reaching calves with cream-coloured large arch-shaped inset pocket at front/middle, carefully joined new cream canvas panel to fit straight skirt, smooth finished edges and clear contrast of faded old denim and new canvas. White modern lace-up walking shoes. Restrained urban practical chic, no ragged clothing or ornate fantasy. Natural one leg slightly ahead, one hand relaxed near hip avoiding pockets, other away slightly.

## 03｜進階造型

- 正式識別ID：`outfit-28-03`
- 正式名稱：代代相傳的禮服
- 一般／進階定位：進階・傳代儀服
- 核心設計概念：從千層街住宅使用過去的建物這個習慣，創作一件由多代禮服完整裁件重新縫合的珍衣。
- 學院特色及世界觀關聯：§1千層街城市堆疊、舊門變公廊、居民復錯品；§4斷代碑震。
- 文化、文明及時代方向：中古晚期到近世早期的多代衣匠：保留各代完整正面衣片，如金線織錦胸衣、刺繡袖、真百褶和厚絨主裙。
- 整體服裝輪廓：高冠、尖瓣胸領、華大袖與裙襬，呈三角寶塔式。
- 主要配色：煙藍、苔綠、暗紅、舊金。
- 材質及服裝結構：緙絲、絲絨、鳥羽紋刺繡。
- 男女共同辨識元素：多代工藝接縫可讀但整套各件有結構，不是地層色條。
- 男性完整造型設計：M3扁高冠織舊金邊，苔綠立領厚絨上衣、袖肩鼓泡由紅織錦垂至深藍窄袖，腰帶紅金繩，下身煙藍百褶大裙袍蓋過小腿，暗紅緊襪與尖頭系履。
- 女性完整造型設計：F3長髮盤高半塔後餘長辮，紅色高尖頭帽，低方領但內襯遮胸，苔綠高腰錦衣連巨大錐形厚絨長裙，深紅寬袖配煙藍縫入式窄袖、舊金刺繡鞋。
- 髮型、頭飾、鞋靴及配件：舊工藝胸針與分時代刺繡環，非真正歷史遺物。
- 特殊奇幻元素：無重演能力或時間改變。
- 母體辨識保護及生成注意事項：原臉髮眼膚及骨架固定。
- 與同院及跨院造型的差異化要求：01以矩幅羊毛亞麻披裹供古道行旅，02以洗舊牛仔和新帆布接成現代直身衣；本款以緙絲絲絨、鳥羽刺繡、高冠和大袖大襬的三角體量呈傳代儀服。

- 本輪裁決及文字終驗：P2；來源 new-B-28-03；歷史時間軸在完整中古晚期到近世禮制服形，不是再腰掛地層；和01羅馬民用袍、02再生舊布日裝跨度大；全校終驗 A：A A：鼓泡袖嵌窄袖、高帽與百褶男裙袍／高腰錐長裙有傳代衣工，古道與當代再造同院跨度佳。；B A：多代完整織錦拼接，塔式高冠、男女鼓袖巨裙及古鞋具有傳代華麗。；C A：尖瓣胸領、泡袖與多代獨立裁件、男女大裙袍，廓型古典寶塔。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第五批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-28-03-male-front](03/male-front.webp)|A/A|A/A|1024×1536|394,086|`820d6da01010f125fef0f70db07f15f075346ddb1c99aa627c0313f90731ddc0`|
|女|[outfit-28-03-female-front](03/female-front.webp)|A/A|A/A|1024×1536|494,222|`c4472bde16bea8874f0092cc6adc7dd8362d213fc0996a110868c626d623a021`|

- Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側M3原臉暖銀灰髮、灰藍瞳完整；扁高冠舊金花邊、苔綠立領厚絨及尖瓣胸肩、紅錦鼓泡袖嵌深藍窄袖、紅金編繩腰、煙藍真百褶大裙袍、暗紅襪和尖頭繫履。多代織錦裁件與羽紋可辨，非一組色條；寬裙頭冠絕未切邊，手與鞋完整。；獨審扁高冠、苔綠立領刺繡、紅織錦鼓泡袖接深藍窄袖、煙藍百褶大裙及紅襪尖鞋完整；多代工藝縫接非地層色條。；原PNG 2,262,456 bytes、SHA-256 `8ddd22536ef155d44195808cfedd7c498d6ac7ed193fe39c8c8d8af4f581871a`；alpha≥8邊距[146, 8, 176, 17]。住宅03,10,16,37（60%／50%／93%，可見高度752px、bounds=[452, 414, 802, 1166]、無越界）。
  - 實際生成提示詞：Use case: identity-preserve, full body transparent character outfit art for a fantasy RPG. Reference image is the sole official character identity; preserve exactly the same face identity, age 18-20, grey-blue eyes, skin tone, original 7-7.5 head adult proportions and refined painterly semi-realistic Japanese fantasy art style, realistic textile detailing and subtle warm-neutral light. Create an outfit replacement, not another person. Full body head-to-toe portrait on genuine RGBA transparent background with no opaque haze, floor, shadow, checkerboard, text, watermark, scenery or objects in hands. Natural warm neutral expression and subtle varied natural stance, both hands anatomically correct, footwear complete, generous uniform transparent margin at least 2% of long side, no crop on head, hair, soles or clothing even with tall hat; use slightly more canvas breathing room but not distorted proportions. One person only. M3 warm silver grey hair visible under a tall flattened medieval late-medieval ceremonial cap trimmed antique-gold weave; keep hat completely inside canvas generous clear margin. Advanced 代代相傳的禮服: heritage ceremonial attire pieced of inherited full tailored late medieval and early-modern Renaissance garment sections, luxurious rich materials. Moss green standing-collar thick velvet upper body with pointed petal collar, shoulders puffed dark red woven brocade hanging into fitted dark smoke-blue inner sleeves, red and old-gold braided waist cord. Below waist enormous triangular skirt-robe reaching lower calves, in smoky blue deep velvet with genuine full pleats and broad tapering heritage garment pieces, dark red tight hosiery and pointed tied shoes. Moss green, deep red, smoky blue, old gold. Rich gold thread tapestry, feather motif embroidery, historically distinct pieces joined by legible careful seams; not color stripe patchwork, not generic crown armor, no magic. Proud calm adult natural stance, slight balanced open elbows without hiding garments, shoes visible.
- female：生成側F3原臉瞳髮膚穩定，銀紫半盤高髮與長辮、紅色尖高冠、低方領內襯、苔綠尖瓣織錦胸、高腰煙藍巨大錐絨裙、暗紅華大袖嵌煙藍窄袖，古金鳥羽刺繡與舊工藝胸針、刺繡鞋忠實。高冠距頂5px但完整，裙足及袖全輪廓無裁切；寬裙與高冠須按實人體比例增住宅驗收。；獨審紅高尖頭帽、方領厚絨苔綠胸衣、深紅鼓袖與藍窄袖、錐形煙藍大裙及鳥紋；帽頂留7px、尖鞋完整，母體可辨。；原PNG 2,611,147 bytes、SHA-256 `e2850c02a7540fa105e7fec7e21da0aa40294344a7fe7a21c54d6de701cde2ff`；alpha≥8邊距[54, 5, 87, 12]。住宅03,10,16,37（66%／50%／93%，可見高度829px、bounds=[387, 337, 868, 1166]、無越界）。
  - 實際生成提示詞：Use case: identity-preserve, full body transparent character outfit art for a fantasy RPG. Reference image is the sole official character identity; preserve exactly the same face identity, age 18-20, grey-blue eyes, skin tone, original 7-7.5 head adult proportions and refined painterly semi-realistic Japanese fantasy art style, realistic textile detailing and subtle warm-neutral light. Create an outfit replacement, not another person. Full body head-to-toe portrait on genuine RGBA transparent background with no opaque haze, floor, shadow, checkerboard, text, watermark, scenery or objects in hands. Natural warm neutral expression and subtle varied natural stance, both hands anatomically correct, footwear complete, generous uniform transparent margin at least 2% of long side, no crop on head, hair, soles or clothing even with tall hat; use slightly more canvas breathing room but not distorted proportions. One person only. F3 original pale silver-purple waist-length hair arranged in a HIGH piled half-tower coil, remaining one long braid falls behind shoulders. Red tall peaked ceremonial medieval hennin-like cloth hat, complete height with visible safety margin, face and forehead open. Advanced 代代相傳的禮服: late medieval/early Renaissance heritage ceremonial garment assembled from multiple generations' complete clothing sections. Low square neckline modest covered by ivory inner inset, moss-green high-waisted tapestry brocade fitted upper panel joins immense long conical thick smoke-blue velvet skirt to just above footwear. Dark red voluminous dramatic wide sleeves with sewn-in smoke-blue fitted under-sleeves, pointed petal bodice details. Old gold feather embroidery shoes, inherited brooch and different-era embroidered bands. Rich specific tapestry silk, velvet, bird feather embroidery, dark red accents and antique gold, moss green and smoke blue dominate. Real entire structured cone silhouette and high hat, not merely layered stripes, oversized sleeves or generic fantasy dress. Subtle gentle weight shift, one forearm slightly flexed to reveal cuffs, hands complete, floor and skirt edges never cropped.


## 生成者原始紀錄

# 28 歷史學院生成者紀錄
開始 2026-12-26T05:41:21.421Z；結束 2026-12-26T05:50:36.063482+00:00。6個獨立ImageGen請求直接參考封版M3/F3解碼PNG，最後520.97秒回傳。六張原生1024×1536 RGBA，逐張深淺底與臉手足細節、六圖並排實看。初自檢A6、局修0、重製0、工具失敗0；終自評A6，待獨審。

## 01-male
A→A；46.70秒；M3灰藍瞳及暖銀灰短髮、年齡比例穩定；米色短袖膝長丘尼卡、赭細腰帶、單肩赭紅矩形羊毛披裹及拱形領扣、深褐膝襪、多皮繩涼鞋，古代民用旅裝忠實。單手自然整理披巾，另手足清楚。髮束環低調，邊界完整真透明。

實際提示詞：
Use case: identity-preserve, full body transparent character outfit art for a fantasy RPG. Reference image is the sole official character identity; preserve exactly the same face identity, age 18-20, grey-blue eyes, skin tone, original 7-7.5 head adult proportions and refined painterly semi-realistic Japanese fantasy art style, realistic textile detailing and subtle warm-neutral light. Create an outfit replacement, not another person. Full body head-to-toe portrait on genuine RGBA transparent background with no opaque haze, floor, shadow, checkerboard, text, watermark, scenery or objects in hands. Natural warm neutral expression and subtle varied natural stance, both hands anatomically correct, footwear complete, generous uniform transparent margin at least 2% of long side, no crop on head, hair, soles or clothing even with tall hat; use slightly more canvas breathing room but not distorted proportions. One person only. M3 warm silver grey/pink short hair swept naturally backward, slim grape-brown hairband. Outfit 石路托加: Ancient Roman CIVILIAN traveler NOT senator, armor, warrior or emperor. Realistic gravity-folded rectangular wool wrapped single shoulder cloak with rich ochre-red cloth gathered and secured at left collar with antique arch-shaped simple bronze leather clasp. Warm cream knee-length short sleeve linen tunica with fine russet waist belt; visibly bare legs between tunica and deep brown knee-high socks, multi strap tied brown leather flat sandals. Dusty warm beige, ochre red, grape brown. Tiny worn embroidery along cloak edge resembles old paving stone paths, but no lettering, historical images or magic. One hand gently securing draped cloak by shoulder or chest and other softly at side, natural slight shoulder turn. Keep fabric folds readable and all limbs in view.

## 01-female
A→A；416.44秒；F3原灰藍瞳及淡銀紫長髮雙辮半冠、露額古代盤髮，杏黃直裹衣雙肩銅扣、葡萄褐胸下帶、赭紅矩披在雙肘實際縷疊、白薄襪及交繩平涼鞋、古道石紋刺繡完整。優美自然一手搭披巾、一手微垂，手足與真透明邊界完整，與男同文明。

實際提示詞：
Use case: identity-preserve, full body transparent character outfit art for a fantasy RPG. Reference image is the sole official character identity; preserve exactly the same face identity, age 18-20, grey-blue eyes, skin tone, original 7-7.5 head adult proportions and refined painterly semi-realistic Japanese fantasy art style, realistic textile detailing and subtle warm-neutral light. Create an outfit replacement, not another person. Full body head-to-toe portrait on genuine RGBA transparent background with no opaque haze, floor, shadow, checkerboard, text, watermark, scenery or objects in hands. Natural warm neutral expression and subtle varied natural stance, both hands anatomically correct, footwear complete, generous uniform transparent margin at least 2% of long side, no crop on head, hair, soles or clothing even with tall hat; use slightly more canvas breathing room but not distorted proportions. One person only. F3 pale silver-lavender waist-length hair arranged TWO long braids wrapped into a half halo across top/back of head exposing forehead, remaining braid lengths flowing down back, historically Roman civic style: no side ponytail; face visible and original identity stable. Outfit 石路托加: ancient Roman ordinary traveler. Apricot yellow sleeveless ankle-length straight wrapped wool-linen dress fastened at BOTH shoulders with small copper circular clasps, high grape-brown ribbon belt under bust, ochre red rectangular shawl draped gravity folds at both elbows. Thin white stockings and tied multiple straps of brown leather flat sandals. Dust-tone earrings and old arch-shaped clasp. Show cloth wrapping seams, subtle road paving embroidery but no historical date, no time travel, no crown. One arm slightly relaxed bent under shawl; another softly outward, no complex gestures. Complete sandals and cloth ends.

## 02-male
A→A；95.02秒；M3臉髮瞳與比例固定；舊洗牛仔及膝上無袖開襟長背心，新白襯衫、奶白再生帆布垂直拼接及明線、拱形磨痕袋框、新舊釦、舊靛直褲及磚紅皮鞋清楚。自然一手插袋與膝重心，另一手足完整；底色透明無殘。

實際提示詞：
Use case: identity-preserve, full body transparent character outfit art for a fantasy RPG. Reference image is the sole official character identity; preserve exactly the same face identity, age 18-20, grey-blue eyes, skin tone, original 7-7.5 head adult proportions and refined painterly semi-realistic Japanese fantasy art style, realistic textile detailing and subtle warm-neutral light. Create an outfit replacement, not another person. Full body head-to-toe portrait on genuine RGBA transparent background with no opaque haze, floor, shadow, checkerboard, text, watermark, scenery or objects in hands. Natural warm neutral expression and subtle varied natural stance, both hands anatomically correct, footwear complete, generous uniform transparent margin at least 2% of long side, no crop on head, hair, soles or clothing even with tall hat; use slightly more canvas breathing room but not distorted proportions. One person only. M3 original warm silver grey hair with brows visible; hairstyle slightly casually organized. Outfit 舊布開新門: contemporary sustainable urban tailoring and recycled worn denim combined seamlessly with new cream canvas. Sleeveless faded indigo LONG straight open vest reaching above knees with visible reclaimed denim panels, worn fabric around arched pocket frames and crisp orderly light-coloured new visible seam joining fresh cloth, new white crisp long-sleeve shirt beneath, faded indigo straight trousers, muted brick-red city shoes. Old worn button placed by new button on collar. Clean vertical silhouette, not damaged or distressed hanging cloth; make contrast between old wash and new canvas visible at front, arches in pockets and seam repair, understated fashionable ordinary city wear. Natural weight shifted with one hand lightly resting along vest pocket, other hand relaxed visible, no objects.

## 02-female
A→A；197.68秒；F3原臉銀紫長髮後半束、灰藍瞳穩；磚紅短外衣、新舊並置釦、舊靛直筒長裙大奶白拱袋與新明線、白繫步鞋忠實，現代再裁整潔不破邊。自然前後交錯腳及單手微伸，兩手足完整，輪廓真透明。

實際提示詞：
Use case: identity-preserve, full body transparent character outfit art for a fantasy RPG. Reference image is the sole official character identity; preserve exactly the same face identity, age 18-20, grey-blue eyes, skin tone, original 7-7.5 head adult proportions and refined painterly semi-realistic Japanese fantasy art style, realistic textile detailing and subtle warm-neutral light. Create an outfit replacement, not another person. Full body head-to-toe portrait on genuine RGBA transparent background with no opaque haze, floor, shadow, checkerboard, text, watermark, scenery or objects in hands. Natural warm neutral expression and subtle varied natural stance, both hands anatomically correct, footwear complete, generous uniform transparent margin at least 2% of long side, no crop on head, hair, soles or clothing even with tall hat; use slightly more canvas breathing room but not distorted proportions. One person only. F3 pale silver-lilac waist long hair HALF-UP neatly gathered in a modern loose small half-up knot, remaining long hair primarily behind shoulders, not side braid. Outfit 舊布開新門: modern city sustainable tailoring. Brick-red short jacket with fine lines and old faded button adjacent to new polished one at front collar, neat visible seams, dark faded indigo straight long skirt reaching calves with cream-coloured large arch-shaped inset pocket at front/middle, carefully joined new cream canvas panel to fit straight skirt, smooth finished edges and clear contrast of faded old denim and new canvas. White modern lace-up walking shoes. Restrained urban practical chic, no ragged clothing or ornate fantasy. Natural one leg slightly ahead, one hand relaxed near hip avoiding pockets, other away slightly.

## 03-male
A→A；520.97秒；M3原臉暖銀灰髮、灰藍瞳完整；扁高冠舊金花邊、苔綠立領厚絨及尖瓣胸肩、紅錦鼓泡袖嵌深藍窄袖、紅金編繩腰、煙藍真百褶大裙袍、暗紅襪和尖頭繫履。多代織錦裁件與羽紋可辨，非一組色條；寬裙頭冠絕未切邊，手與鞋完整。

實際提示詞：
Use case: identity-preserve, full body transparent character outfit art for a fantasy RPG. Reference image is the sole official character identity; preserve exactly the same face identity, age 18-20, grey-blue eyes, skin tone, original 7-7.5 head adult proportions and refined painterly semi-realistic Japanese fantasy art style, realistic textile detailing and subtle warm-neutral light. Create an outfit replacement, not another person. Full body head-to-toe portrait on genuine RGBA transparent background with no opaque haze, floor, shadow, checkerboard, text, watermark, scenery or objects in hands. Natural warm neutral expression and subtle varied natural stance, both hands anatomically correct, footwear complete, generous uniform transparent margin at least 2% of long side, no crop on head, hair, soles or clothing even with tall hat; use slightly more canvas breathing room but not distorted proportions. One person only. M3 warm silver grey hair visible under a tall flattened medieval late-medieval ceremonial cap trimmed antique-gold weave; keep hat completely inside canvas generous clear margin. Advanced 代代相傳的禮服: heritage ceremonial attire pieced of inherited full tailored late medieval and early-modern Renaissance garment sections, luxurious rich materials. Moss green standing-collar thick velvet upper body with pointed petal collar, shoulders puffed dark red woven brocade hanging into fitted dark smoke-blue inner sleeves, red and old-gold braided waist cord. Below waist enormous triangular skirt-robe reaching lower calves, in smoky blue deep velvet with genuine full pleats and broad tapering heritage garment pieces, dark red tight hosiery and pointed tied shoes. Moss green, deep red, smoky blue, old gold. Rich gold thread tapestry, feather motif embroidery, historically distinct pieces joined by legible careful seams; not color stripe patchwork, not generic crown armor, no magic. Proud calm adult natural stance, slight balanced open elbows without hiding garments, shoes visible.

## 03-female
A→A；315.54秒；F3原臉瞳髮膚穩定，銀紫半盤高髮與長辮、紅色尖高冠、低方領內襯、苔綠尖瓣織錦胸、高腰煙藍巨大錐絨裙、暗紅華大袖嵌煙藍窄袖，古金鳥羽刺繡與舊工藝胸針、刺繡鞋忠實。高冠距頂5px但完整，裙足及袖全輪廓無裁切；寬裙與高冠須按實人體比例增住宅驗收。

實際提示詞：
Use case: identity-preserve, full body transparent character outfit art for a fantasy RPG. Reference image is the sole official character identity; preserve exactly the same face identity, age 18-20, grey-blue eyes, skin tone, original 7-7.5 head adult proportions and refined painterly semi-realistic Japanese fantasy art style, realistic textile detailing and subtle warm-neutral light. Create an outfit replacement, not another person. Full body head-to-toe portrait on genuine RGBA transparent background with no opaque haze, floor, shadow, checkerboard, text, watermark, scenery or objects in hands. Natural warm neutral expression and subtle varied natural stance, both hands anatomically correct, footwear complete, generous uniform transparent margin at least 2% of long side, no crop on head, hair, soles or clothing even with tall hat; use slightly more canvas breathing room but not distorted proportions. One person only. F3 original pale silver-purple waist-length hair arranged in a HIGH piled half-tower coil, remaining one long braid falls behind shoulders. Red tall peaked ceremonial medieval hennin-like cloth hat, complete height with visible safety margin, face and forehead open. Advanced 代代相傳的禮服: late medieval/early Renaissance heritage ceremonial garment assembled from multiple generations' complete clothing sections. Low square neckline modest covered by ivory inner inset, moss-green high-waisted tapestry brocade fitted upper panel joins immense long conical thick smoke-blue velvet skirt to just above footwear. Dark red voluminous dramatic wide sleeves with sewn-in smoke-blue fitted under-sleeves, pointed petal bodice details. Old gold feather embroidery shoes, inherited brooch and different-era embroidered bands. Rich specific tapestry silk, velvet, bird feather embroidery, dark red accents and antique gold, moss green and smoke blue dominate. Real entire structured cone silhouette and high hat, not merely layered stripes, oversized sleeves or generic fantasy dress. Subtle gentle weight shift, one forearm slightly flexed to reveal cuffs, hands complete, floor and skirt edges never cropped.

## 院內實圖比較
01古羅馬旅裝矩形羊毛披圍，02再生城市牛仔/帆布直身開襟，03中古至近世多代寶塔儀服高帽大錦絨裙；三款跨時代材質剪裁且同院文化成立。男女共享01矩幅褶、02拱袋新舊釦、03多代錦絨鳥羽高冠，而男膝長丘尼卡／女雙肩長裹、男長背心直褲／女磚短衣直筒裙、男百褶裙袍／女高冠巨大錐裙皆獨立剪裁。女性01高編半冠與後披、02半束自然後髮、03高冠半盤餘辮；01男女一手扶披巾不同姿勢、02男插袋女前後腳、03整體自然端莊站立。03女冠距邊5px未切，人體相對畫布較小須實際人體比例而非整圖外框縮放，03男女高冠寬襬均建議追加住宅。

## 獨立美術審查紀錄

獨審者B非生成者，實看正式設計、母體及六原PNG雙底、全院配對。初終A5/B1。從羅馬旅衣、近現代再生丹寧到中古多代絲絨儀服，文明/材料/時代與剪裁有跨度，03男女共享緙錦鳥紋大裙但男高領扁冠女高尖帽方領，輪廓價值相當。高冠須依實際人體尺度而非全圖外框縮小。
- 01 male: A，米色膝長短袖丘尼卡、赭紅矩幅披衣一肩銅扣、褐襪及多皮繩涼鞋，M3扶肩布自然，古代旅服形貌忠實。
- 01 female: A，杏黃雙肩銅扣長裙、赭紅矩披雙肘、胸下細帶、半圈盤辮及皮繩涼鞋，臉與手足完整。
- 02 male: B，洗舊丹寧與奶白新帆布、拱袋、長襯衣白內襯及磚色鞋忠實，雖近現代日常且改造收藏亮點偏小，仍為合格新舊衣工。
- 02 female: A，磚短衣、靛丹寧直裙大拱口奶白袋、新舊鈕與縫線工較醒目，白繫步鞋與自然微交叉站姿完整。
- 03 male: A，扁高冠、苔綠立領刺繡、紅織錦鼓泡袖接深藍窄袖、煙藍百褶大裙及紅襪尖鞋完整；多代工藝縫接非地層色條。
- 03 female: A，紅高尖頭帽、方領厚絨苔綠胸衣、深紅鼓袖與藍窄袖、錐形煙藍大裙及鳥紋；帽頂留7px、尖鞋完整，母體可辨。
## 住宅合成與正式技術驗收

主協調者實看03/10十二張及16/37追加03男女四張。03男扁冠、女高尖帽使原圖可見總高包含頭飾，按實際人體比例將整圖顯示高度由一般58%調為男60%、女66%，維持置中50%及腳底93%，避免為帽高讓人體縮小；冷暖宅看頭部與前兩造型人身尺度相當，冠尖、寬裙及鞋底皆完整無越界。六PNG/Q95雙底無新增殘色或壓縮瑕疵、Alpha逐像素一致。16張皆通過；非實機，不更改原圖解析度。


## 院別統計

首生6、局修0、重製0、工具失敗0；初次自檢A6/B0/C0/D0、最終自檢A6/B0/C0/D0；獨立初審A5/B1/C0/D0、終審A5/B1/C0/D0。原PNG 12,240,236 bytes，WebP 1,914,960 bytes；12張基本住宅合成加4張追加，共16。生成單元實際起止2026-12-26T05:41:21.421Z～2026-12-26T05:50:36.063482+00:00，其餘時間見上述原始紀錄及整批統整。平行工作不加總為牆鐘。六張合格正式匯入；ChatGPT外部A、使用者14:01:59正式接受並結案（B保留）。
