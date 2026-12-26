# 04 空間學院｜三款造型美術規劃及生產紀錄

**第二批正式量產試驗：04院三款6／6內部美術及技術驗收合格、正式匯入，2026-12-26 12:36:32 ChatGPT外部A及使用者正式接受並結案。** 封版名稱和核心設計不變。

來源：[唯一正式學院完整創作稿](../../../world/academies/04-空間學院/完整創作稿.md)；[造型共同規範](../README.md)、[配置索引](../outfit-index.json)、[玩家母體](../00/README.md)及[全校橫向研究](../../../research/art/全校120款造型橫向美術研究.md)。本文件管理本院三主題設計與生產，不重複共同規則或另建平行索引。預定圖不等於可用素材；正式可用資料以[素材主表](../../manifest.json)為準。

## 01｜一般造型

- 正式識別ID：`outfit-04-01`
- 正式名稱：帶著季節旅行
- 一般／進階定位：一般收藏
- 核心設計概念：旅客一段穿過雪地又經過暖湖，穿著由幾段不同季節布幅共同拼成。
- 學院特色及世界觀關聯：三階石梯連接雪坡與山腳，暖湖棕櫚旁有終年積雪山地。
- 文化、文明及時代方向：山地旅商裹衣，厚毯與薄布重疊繫結，非現代背包製服。
- 整體服裝輪廓：不對稱厚毯包覆與露腿下裝
- 主要配色：藏青、赭橘、雪白、草綠
- 材質及服裝結構：粗毛布、條紋棉、麂皮
- 男女共同辨識元素：厚毯可見內側彩織山海條帶，採一肩折回長幅。
- 男性完整造型設計：短銀髮露出暖白羊毛額圈；藏青厚毯由左肩搭過胸，在右腰折角扣合，薄綠無袖長襯和赭短裹裙至膝，厚白小腿纏布、麂皮鞋。
- 女性完整造型設計：銀紫長髮一束垂後，赭色布頭巾；厚毯斜繞成罩肩及背部大幅，薄白長袖連身闊腿褲，右腿草綠粗毛護腿、左腿短襪，棕皮繫繩鞋。
- 髮型、頭飾、鞋靴及配件：小雙向旗針、腰側水壺
- 特殊奇幻元素：衣幅像兩季景色相接，無折路法力。
- 母體辨識保護及生成注意事項：M3暖銀灰微粉中短髮、F3淡銀紫及腰長髮整理；灰藍眼、原五官膚色比例及人類年齡不變，面部完整。
- 與同院及跨院造型的差異化要求：粗毛毯斜裹與厚毛護腿、麂皮鞋表現旅途中包覆；02輕彩棉竹骨特技戲服為輪領拱裙／泡褲，03則以雙面高級織布構成寬袖長旅衣。

- 本輪裁決及文字終驗：P2；來源 new-A-04-01；山地厚毯一側與薄衣實際疊穿，短裙/闊腿及異護腿，比同院03雙面長外衣短截且自然活動，不依賴大方口袋；全校終驗 A：A A：男厚毯一肩扣及裹裙、女厚毯罩肩闊褲單側護腿，兩季材質切換具旅行幻想。；B A：厚毯與薄布真正形成雙季穿法，男短裹裙女寬褲各有旅行文化和腳部。；C A：男裹裙厚毯及女連身闊褲單側厚護腿，以季節差而非印花辨識。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第二批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-04-01-male-front](01/male-front.webp)|A/A|A/A|1024×1536|305,834|`cf410a534a637d86b01bd132167113ca5a4589b0fcb58e6ab5eff8ea962014d8`|
|女|[outfit-04-01-female-front](01/female-front.webp)|A/A|A/A|1024×1536|314,534|`829fc34666fe95e5683795897d654460e0915d125c14ae6d3536fd9b66aac01c`|

- 正式Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側厚海軍藍毯斜披、山海織紋、卡其草綠薄衣和赭裙、白綁腿及皮鞋清楚，人物面容與M3近似、手足完整，深淺底無可見污染。上緣可見距離12px，雖窄於期望但頭帶完整。；獨審M3原臉及體形穩；山路厚毯斜裹、草綠長衣、赭裹裙、腿纏帶與水壺齊全，透明完整。；原PNG 2,009,411 bytes、SHA-256 `31e6055bf59d77aeb77ad6af596e6770bcda99f42f2dd9c7807cb1b4706b426a`；alpha≥8邊距[252, 12, 245, 17]。住宅03,10（58%／50%／93%，可見高度727px、bounds=[500, 439, 754, 1166]、無越界）。
  - 實際生成提示詞：Create ONE high-quality refined semi-realistic Japanese fantasy full-body front-view 2D game character sprite on actual transparent background, native alpha PNG, not a drawn checkerboard. Use the supplied exact canonical image as sole identity and art style reference, maintain exact facial anatomy, eyes grey-blue, skin tone, hair base color, youthful adult 18-20, body ratio and proportions, hands natural and empty. Replace clothing by the following complete concept. Entire silhouette from crown to soles, including hat, hair, garment, fingers, shoe tips, props and hem, must be enclosed in transparent safety margin all edges approximately 2.5% or more, without shrinking body excessively. No scenery, smoke, cast ground shadow, text, backdrop, watermark, logo, fantasy effect. Precisely designed fabric construction, fine seams, soft realistic light; keep identity and likeness exact, rendering detailed. Space academy '帶著季節旅行' general collector, mountain merchant travel dress in overlapping fabrics for two climates. Short warm silver-grey hair and face visible underneath soft warm white wool brow band. One dark navy thick rough wool broad blanket laid across chest from left shoulder, folded and securely fastened at RIGHT waist, one shoulder fold returning long width; inside visible multicolor woven mountain and sea stripe edging. Thin grass-green sleeveless long undershirt, ochre orange short wrap skirt to knee, thick white calf wraps, suede flat travel shoes. Small bidirectional flag-shaped pin and small water flask at waist. Fabric visibly heavy and warm vs thin cool; asymmetric cover, natural arms visible, mobile traveler, no modern backpack or armor. Navy, ochre orange, snow-white, green. Preserve actual M3 face visible, hairstyle color, total proportions.
- female：生成側厚毯與白寬褲、左右不對稱小腿層次、頭巾、水壺及雙向旗胸針配合主題；銀紫髮、灰藍眼和臉部一致，指尖完整，織紋與男性對應。上緣12px完整。；獨審F3臉、銀紫長髮穩；白連身衣、單腿草綠護帶、厚毯斜裹及水壺，和男版有共同面料語彙。；原PNG 2,104,294 bytes、SHA-256 `ffc54bcb307858c03912ef48d58e7ccd83bc69f45147208596cdcdd2ca5d987f`；alpha≥8邊距[181, 12, 279, 17]。住宅03,10（58%／50%／93%，可見高度728px、bounds=[491, 438, 763, 1166]、無越界）。
  - 實際生成提示詞：Create ONE high-quality refined semi-realistic Japanese fantasy full-body front-view 2D game character sprite on actual transparent background, native alpha PNG, not a drawn checkerboard. Use the supplied exact canonical image as sole identity and art style reference, maintain exact facial anatomy, eyes grey-blue, skin tone, hair base color, youthful adult 18-20, body ratio and proportions, hands natural and empty. Replace clothing by the following complete concept. Entire silhouette from crown to soles, including hat, hair, garment, fingers, shoe tips, props and hem, must be enclosed in transparent safety margin all edges approximately 2.5% or more, without shrinking body excessively. No scenery, smoke, cast ground shadow, text, backdrop, watermark, logo, fantasy effect. Precisely designed fabric construction, fine seams, soft realistic light; keep identity and likeness exact, rendering detailed. Space academy '帶著季節旅行' general collector, mountain merchant cloth layering. Original F3 pale silver lavender waist-length hair arranged in one trailing bundle behind with ochre-red cloth headscarf, entire face visible. Dark navy thick rough wool broad blanket wrapped diagonally as shoulder cape and broad backing, returning one-shoulder fold exposes woven multicolor mountain and sea stripe lining. Thin white long-sleeved full-length wide trouser jumpsuit, right leg grass green coarse wool shin guard, left short sock; brown leather lace tied travel shoes. Small bidirectional flag-shaped pin and water flask at waist, restrained not modern equipment. Clear contrasting seasonal thickness, asymmetry and distinct silhouette. Navy ochre snow-white grass green. Preserve actual F3 face, long hair base color, proportions.

## 02｜一般造型

- 正式識別ID：`outfit-04-02`
- 正式名稱：門外的另一場戲
- 一般／進階定位：一般・錯門特技戲服
- 核心設計概念：演員彷彿從鑲嵌畫的門廊走出來，兩種不同門口的劇衣以透空剪裁呈現故意荒謬。
- 學院特色及世界觀關聯：三§蕾卡專演錯誤登場；一§山海千頁、異口交通。
- 文化、文明及時代方向：古典巡迴木偶戲的鮮豔布面與細竹骨，將半圓裙架、輪領與布棚像舞台縮影固定於衣服。
- 整體服裝輪廓：男跳脫瘦長的倒梨型大褲及高窄門柱；女橫展拱頂織裙、兩肩低垂布翼。
- 主要配色：鸚鵡綠、番茄紅、奶油黃、墨藍
- 材質及服裝結構：彩棉、細竹骨、刺繡絨
- 男女共同辨識元素：兩種門布色及窗格縫紋，肩襟可見假門型缺口靠軟紗補足。
- 男性完整造型設計：紅綠雙尖帽留額髮、藍圓輪領、長白貼袖衫，前胸縫兩根紅絨門柱框住黃色胸布，繫腰後泡泡大褲於膝收口，彩菱長襪及鈴頭戲鞋。
- 女性完整造型設計：長髮於背繫金繩，拱形小絨冠；黃低領貼身衣配藍色垂翼臂袖，綠色拱頂支撐裙從腰伸至膝形成舞台棚，露紅色短褲管、條紋長襪、翹頭藍鞋。
- 髮型、頭飾、鞋靴及配件：門環袖扣、織布假鉸鏈。
- 特殊奇幻元素：全部戲棚及門柱衣用輕骨支撐，無真的跨門。
- 母體辨識保護及生成注意事項：頭臉髮瞳骨相照母體，長髮靠背。
- 與同院及跨院造型的差異化要求：彩棉細竹骨塑造輪領、門柱泡褲／拱頂舞臺裙，為錯門特技戲服；01斜裹粗毛毯是旅行穿著，03雙面羊毛長衣以柔軟開襟層次取勝。

- 本輪裁決及文字終驗：P1；來源 new-B-04-02；由局部錯扣升級成絨布門柱與完整舞台棚形，使用古典巡偶戲衣語彙且男大褲、女拱棚皆強烈；與01山海旅裝、03雙面長旅衣不同；全校終驗 A：A A：輪領、戲帽、鼓膝褲及拱棚裙的歷史戲衣有荒謬門戲氣質，前胸布門柱與竹骨不浮。；B A：兩種假門戲棚、輪領泡褲共同成木偶特技身份，支撐可指示且荒謬鮮活。；C A：木偶輪領、大褲、拱頂裙架、棋格襪共同構成錯門劇衣。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第二批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-04-02-male-front](02/male-front.webp)|C/B|B/B|1024×1536|334,808|`eebb132d0bbed5274097bba61d250107970ed72eebca9acd40ce08525e5e9784`|
|女|[outfit-04-02-female-front](02/female-front.webp)|B/B|B/B|1024×1536|327,628|`3f0ebb1a36771b8feba311dbb5b8e18da24e009b16211f495bd347317eff08db`|

- 正式Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側戲偶帽、輪狀領、雙門柱胸身、鉸鏈、氣球褲、菱形襪、鈴靴均完整，面容與M3一致，但深底實際可見霧狀殘影，alpha污染分布全畫布，須局修。 局修後深淺底霧影消失，外區alpha最高1，人物輪廓完整及臉部與手足身份保持；服裝色彩略更鮮豔，整體合格。；獨審M3臉、紅綠鈴帽與藍輪領、門柱胸衣、竹構球褲、菱格襪及鈴鞋完整，帽頂安全邊距偏窄但無切失，可採B。；原PNG 2,055,205 bytes、SHA-256 `20407ded93461faf5d8bbbc85e9f6b9973460436e811ef37913d1c47531907ad`；alpha≥8邊距[254, 6, 277, 23]。住宅03,10,37,16（58%／50%／93%，可見高度727px、bounds=[508, 439, 747, 1166]、無越界）。
  - 實際生成提示詞：Create ONE high-quality refined semi-realistic Japanese fantasy full-body front-view 2D game character sprite on actual transparent background, native alpha PNG, not a drawn checkerboard. Use the supplied exact canonical image as sole identity and art style reference, maintain exact facial anatomy, eyes grey-blue, skin tone, hair base color, youthful adult 18-20, body ratio and proportions, hands natural and empty. Replace clothing by the following complete concept. Entire silhouette from crown to soles, including hat, hair, garment, fingers, shoe tips, props and hem, must be enclosed in transparent safety margin all edges approximately 2.5% or more, without shrinking body excessively. No scenery, smoke, cast ground shadow, text, backdrop, watermark, logo, fantasy effect. Precisely designed fabric construction, fine seams, soft realistic light; keep identity and likeness exact, rendering detailed. Space academy '門外的另一場戲' general whimsical classical itinerant wooden-puppet acrobat costume. Bright parrot green, tomato red, cream yellow, ink blue. Red-green two-point theatrical cloth cap with silver forehead hair visible; blue round wheel ruff collar, long close white sleeves. On chest literally TWO red velvet vertical soft doorposts framing creamy yellow chest cloth, sewn false hinge and window grille stitch; shoulder door-shaped notch backed by soft fine gauze, physically attached; waistband, exaggerated inverted pear balloon knee breeches, colorful diamond stockings, bell-tipped theatrical shoes. Fine bamboo stays supporting cloth forms, believable fabric. Hoop collar and balloon pants radically different from sleek street attire. No actual portal or floating prop. Door ring cuff buttons. Same exact male body and face under costume, no puppet/nonhuman deformation.
- female：生成側拱窗支架裙、紅短褲、條紋襪、藍垂袖、黃胸衣、門環袖扣完整，臉部仍為F3；帽頂接近上緣（alpha≥8約2px，實體≥128約5px），未裁切，建議後續留邊，並且確認住宅合成不因頭飾縮小人體。；獨審F3臉、藍翼袖、綠拱形劇棚裙、下層紅短褲、條紋襪與卷尖鞋充分呈現；帽頂邊距窄但無裁切，B可採。；原PNG 2,039,406 bytes、SHA-256 `584ba13d5ec49c19b3ecdcebce1b5cbb3015a62acc4bb34d13cb896e17c205c2`；alpha≥8邊距[199, 2, 223, 29]。住宅03,10,37,16（58%／50%／93%，可見高度728px、bounds=[481, 438, 773, 1166]、無越界）。
  - 實際生成提示詞：Create ONE high-quality refined semi-realistic Japanese fantasy full-body front-view 2D game character sprite on actual transparent background, native alpha PNG, not a drawn checkerboard. Use the supplied exact canonical image as sole identity and art style reference, maintain exact facial anatomy, eyes grey-blue, skin tone, hair base color, youthful adult 18-20, body ratio and proportions, hands natural and empty. Replace clothing by the following complete concept. Entire silhouette from crown to soles, including hat, hair, garment, fingers, shoe tips, props and hem, must be enclosed in transparent safety margin all edges approximately 2.5% or more, without shrinking body excessively. No scenery, smoke, cast ground shadow, text, backdrop, watermark, logo, fantasy effect. Precisely designed fabric construction, fine seams, soft realistic light; keep identity and likeness exact, rendering detailed. Space academy '門外的另一場戲' general whimsical classical itinerant wooden-puppet acrobat costume. Bright parrot green, tomato red, cream yellow, ink blue. Long pale silver-purple original hair tied back with slender gold cord, small arched plush cap, face visible. Yellow fitted low neck bodice, blue low drooping fabric-wing sleeves attached to shoulders, green arch top supported knee-length skirt expanding like stage awning with small fine bamboo stays, physical arch cut, reveals red short trousers at bottom. Striped long stockings, upturned blue shoes. Window grille stitching, two colors of curtain fabric, door-shaped notch at shoulder with soft gauze backing, door-ring cuff buttons and cloth faux hinges. Clearly actual historical theatrical garment, not floating props or actual portal, lively with carefully fitted front. Preserve core F3 face and body proportions underneath wide skirt.

## 03｜進階造型

- 正式識別ID：`outfit-04-03`
- 正式名稱：山海裡外的旅人
- 一般／進階定位：進階・異界雙面旅衣典藏
- 核心設計概念：走三段石梯就是另一個天地：用兩種厚薄和正反面都精緻的寬幅布套疊，讓人從遠看像穿著一片翻轉過的山海。腰不收成細柱，以前後錯長而左右對稱的實布寬面為主，視野所及皆為完整衣料。
- 學院特色及世界觀關聯：一§三階石梯、翻開天空的山海千頁：不同地表真正相接，展城人以摺路、拉間處理實有限空間；借兩面山景與日常遠行發想。
- 文化、文明及時代方向：地中海古典旅衣的包覆與中亞厚織外服之層套結構，結合現代雙面布工藝；幻想混成而非歷史服飾復刻。
- 整體服裝輪廓：寬肩自然落褶、雙側相等長度的外套、梯次開襟與寬腿；衣體有空間感，不靠硬片。
- 主要配色：深海孔雀綠、曬暖杏白、赭紅內緣、少量靛藍。
- 材質及服裝結構：羊毛雙面織布、軟垂絲斜紋、真皮鞋底。
- 男女共同辨識元素：同一連續山脊織紋沿外套前開口繞向內層，布表孔雀綠、裡面杏白；雙層袖口有明確真縫線而不飄空。
- 男性完整造型設計：M3暖銀灰中短髮自然偏分，無帽；杏白低領舖棉衫、孔雀綠過膝寬袖旅衣，兩前襟翻出杏白與赭紅，袖口在腕上止，直落靛青闊腿褲到踝，赭棕縫邊厚底包趾旅行靴。
- 女性完整造型設計：F3淡銀紫長髮鬆低辮垂至腰、細束留臉側；杏白方領內衣、雙排布扣孔雀緞至小腿的寬袖開襟外裳，兩前衽寬幅反面自然翻露，靛藍分襟寬裙褲留踝隙，赭棕橢圓頭短靴。
- 髮型、頭飾、鞋靴及配件：只留衣領兩側布結與縫合的小小赭紅布扣；無行李、手杖及大型首飾。
- 特殊奇幻元素：布幅內外反色呈山海千頁錯面感；不摺空間、不伸展容量。
- 母體辨識保護及生成注意事項：男女直接參照M3/F3、固定骨相和瞳膚髮色及比例；袖寬不延伸假肩，女髮實際垂背、不穿布，空手全身站姿、完整鞋底。
- 與同院及跨院造型的差異化要求：寬袖過膝開襟、對稱長幅及反面翻露的雙面羊毛絲斜紋形成收藏旅衣；01粗毛毯不對稱實穿包覆，02彩棉竹骨戲衣為泡褲與拱頂裙而非闊幅長衣。

- 本輪裁決及文字終驗：P4；來源 current；全校裁決：保留真正可見的衣體特色與收藏用途，不能只為比例更換。三組具體理由見下方，對應同院其餘重創方向形成差異；全校終驗 B：A B：雙面厚布寬長開襟與男女闊褲／裙褲完整高低價值可讀，但同院01同為厚布旅行；差異欄引用舊短機能服／燕尾須更新。；B B：雙面整幅厚織山海料有旅者氣質，男女均寬袖寬腿且相近，進階需要紋織確實出彩；差異欄01/02舊稱應校正。；C B：雙面寬開襟反色扎實，長旅衣較普通；差異欄仍描述舊短外套及燕尾。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第二批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-04-03-male-front](03/male-front.webp)|A/A|A/A|1024×1536|300,116|`92d5258991f9e0d4a89d78e99da90161c25803eb616e5e705518d001ccbecca0`|
|女|[outfit-04-03-female-front](03/female-front.webp)|B/B|A/A|1024×1536|317,932|`1e22a1dee4f4532258aae056ac1781ede5092e5391443fc1113962efc5c90b39`|

- 正式Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側孔雀青雙面織物反折、暖杏赭內面、連續山脈邊紋、寬袖與靛寬褲完整，材質與造型不依靠金飾；臉部與手足自然，和01不對稱短衣與02劇場骨架形成差異。；獨審M3臉穩；孔雀綠山海雙面翻襟及厚袖、杏白夾衣、靛青闊褲與棕靴，進階織工清楚且不浮誇。；原PNG 2,061,650 bytes、SHA-256 `098730397d438a1b5c73edbd561fa6a3e4fc923cf28f7adf2a6bc30d564f8d45`；alpha≥8邊距[191, 12, 217, 20]。住宅03,10（58%／50%／93%，可見高度726px、bounds=[478, 440, 776, 1166]、無越界）。
  - 實際生成提示詞：Create ONE high-quality refined semi-realistic Japanese fantasy full-body front-view 2D game character sprite on actual transparent background, native alpha PNG, not a drawn checkerboard. Use the supplied exact canonical image as sole identity and art style reference, maintain exact facial anatomy, eyes grey-blue, skin tone, hair base color, youthful adult 18-20, body ratio and proportions, hands natural and empty. Replace clothing by the following complete concept. Entire silhouette from crown to soles, including hat, hair, garment, fingers, shoe tips, props and hem, must be enclosed in transparent safety margin all edges approximately 2.5% or more, without shrinking body excessively. No scenery, smoke, cast ground shadow, text, backdrop, watermark, logo, fantasy effect. Precisely designed fabric construction, fine seams, soft realistic light; keep identity and likeness exact, rendering detailed. Space academy '山海裡外的旅人' advanced collectible dual-sided travel robe, broad symmetrical soft draped clothing, Mediterranean classical traveler wrap and Central Asian heavy weaving fused with modern double-face textile craft. Original M3 warm-silver-gray short natural side part, no hat. Apricot ivory low collar lightly quilted shirt. Deep sea peacock teal below-knee symmetrical wide-sleeved travel coat, relaxed broad shoulders not armor; two broad opening lapels naturally folded to show warm apricot and ochre red inside, double cuffs real seams end above wrist, continuous mountain ridge woven pattern along front openings wrapping into inner surface, broad indigo trousers straight down to ankles, burnt reddish-brown thick-soled covered-toe travel boots. Distinct reversible luxury wool double-face and draped twill silk textures, not rigid panels, not cinched waist, no huge jewelry; only collar fabric knot and small ochre cloth buttons, no baggage or staff. Airy broad soft full cloth folds and no magical effects.
- female：生成側F3的銀紫低辮、方領、雙行扣、寬袖、雙面反折織紋、寬褲裙與棕鞋均辨識清楚。生成多加低圓軟帽，屬不遮臉的小配件，與主體服裝無衝突；上緣11px完整。；獨審F3臉與低銀紫辮穩；草原帽、孔雀綠雙面厚織袍、雙結扣、靛青分腿褲與棕靴完整，與01輪廓不同。；原PNG 2,110,629 bytes、SHA-256 `54b480da9ed7e3408acd4485b72f38706b8a46bf8cc2e01bee5870818aadcb57`；alpha≥8邊距[197, 11, 221, 18]。住宅03,10（58%／50%／93%，可見高度727px、bounds=[481, 439, 774, 1166]、無越界）。
  - 實際生成提示詞：Create ONE high-quality refined semi-realistic Japanese fantasy full-body front-view 2D game character sprite on actual transparent background, native alpha PNG, not a drawn checkerboard. Use the supplied exact canonical image as sole identity and art style reference, maintain exact facial anatomy, eyes grey-blue, skin tone, hair base color, youthful adult 18-20, body ratio and proportions, hands natural and empty. Replace clothing by the following complete concept. Entire silhouette from crown to soles, including hat, hair, garment, fingers, shoe tips, props and hem, must be enclosed in transparent safety margin all edges approximately 2.5% or more, without shrinking body excessively. No scenery, smoke, cast ground shadow, text, backdrop, watermark, logo, fantasy effect. Precisely designed fabric construction, fine seams, soft realistic light; keep identity and likeness exact, rendering detailed. Space academy '山海裡外的旅人' advanced collectible dual-sided travel robe, broad symmetrical soft draped cloth, Mediterranean classical traveler wrap and Central Asian heavy weaving plus modern double-face textile craft. F3 pale silver-purple long hair in relaxed loose low braid to waist, small facial wisps. Apricot white square neck inner, peacock-teal fine satin-like double wool outer open-front coat down to lower calves, two rows fabric buttons and wide sleeves ending above wrists, front broad reversibly folded panels reveal warm apricot and ochre reddish inside, continuous mountain-ridge woven pattern along openings wrapping into the lining, distinct visible true seams at double cuffs, deep indigo blue split-front wide culotte skirt-trousers with ankle gap and ochre brown oval-toe ankle boots. Broad symmetrical relaxed full cloth form and soft draped folds, NOT rigid panels or cinched waist. Collar knots and small reddish fabric fasteners only, no large accessories, no props, no effect. Preserve original facial features, grey-blue eyes, pale skin, genuine natural proportions.


## 生成者原始紀錄

# 04空間學院候選生成及自檢

- 生成請求發起：2026-12-26T04:20:51.640Z，六張平行呼叫全部回傳258.011秒，局部修正獨立36.037秒。
- 本輪自檢結束：約2026-12-26T04:27:31.397Z；牆鐘含實際看圖、自檢、補修。
- 初次6張，局部修正1張，整圖重製0，工具失敗0。
- 自檢初次：A3/B2/C1/D0；最終：A3/B3/C0/D0。
- 逐張直接使用正式母體WebP無損解碼PNG，未採用其他候選造型作母圖，局部修正同時提供M3正式母體及初始候選；未改寫repo中正式素材。
- 六張原生1024×1536 RGBA，實際看圖並於深淺底、臉部、手部、鞋靴及輪廓比對。未執行正式轉檔或獨審。

## 01-male
初次回傳：87.66秒；初次／最終：A/A。
厚海軍藍毯斜披、山海織紋、卡其草綠薄衣和赭裙、白綁腿及皮鞋清楚，人物面容與M3近似、手足完整，深淺底無可見污染。上緣可見距離12px，雖窄於期望但頭帶完整。

提示詞：

Create ONE high-quality refined semi-realistic Japanese fantasy full-body front-view 2D game character sprite on actual transparent background, native alpha PNG, not a drawn checkerboard. Use the supplied exact canonical image as sole identity and art style reference, maintain exact facial anatomy, eyes grey-blue, skin tone, hair base color, youthful adult 18-20, body ratio and proportions, hands natural and empty. Replace clothing by the following complete concept. Entire silhouette from crown to soles, including hat, hair, garment, fingers, shoe tips, props and hem, must be enclosed in transparent safety margin all edges approximately 2.5% or more, without shrinking body excessively. No scenery, smoke, cast ground shadow, text, backdrop, watermark, logo, fantasy effect. Precisely designed fabric construction, fine seams, soft realistic light; keep identity and likeness exact, rendering detailed. Space academy '帶著季節旅行' general collector, mountain merchant travel dress in overlapping fabrics for two climates. Short warm silver-grey hair and face visible underneath soft warm white wool brow band. One dark navy thick rough wool broad blanket laid across chest from left shoulder, folded and securely fastened at RIGHT waist, one shoulder fold returning long width; inside visible multicolor woven mountain and sea stripe edging. Thin grass-green sleeveless long undershirt, ochre orange short wrap skirt to knee, thick white calf wraps, suede flat travel shoes. Small bidirectional flag-shaped pin and small water flask at waist. Fabric visibly heavy and warm vs thin cool; asymmetric cover, natural arms visible, mobile traveler, no modern backpack or armor. Navy, ochre orange, snow-white, green. Preserve actual M3 face visible, hairstyle color, total proportions.


## 01-female
初次回傳：47.01秒；初次／最終：A/A。
厚毯與白寬褲、左右不對稱小腿層次、頭巾、水壺及雙向旗胸針配合主題；銀紫髮、灰藍眼和臉部一致，指尖完整，織紋與男性對應。上緣12px完整。

提示詞：

Create ONE high-quality refined semi-realistic Japanese fantasy full-body front-view 2D game character sprite on actual transparent background, native alpha PNG, not a drawn checkerboard. Use the supplied exact canonical image as sole identity and art style reference, maintain exact facial anatomy, eyes grey-blue, skin tone, hair base color, youthful adult 18-20, body ratio and proportions, hands natural and empty. Replace clothing by the following complete concept. Entire silhouette from crown to soles, including hat, hair, garment, fingers, shoe tips, props and hem, must be enclosed in transparent safety margin all edges approximately 2.5% or more, without shrinking body excessively. No scenery, smoke, cast ground shadow, text, backdrop, watermark, logo, fantasy effect. Precisely designed fabric construction, fine seams, soft realistic light; keep identity and likeness exact, rendering detailed. Space academy '帶著季節旅行' general collector, mountain merchant cloth layering. Original F3 pale silver lavender waist-length hair arranged in one trailing bundle behind with ochre-red cloth headscarf, entire face visible. Dark navy thick rough wool broad blanket wrapped diagonally as shoulder cape and broad backing, returning one-shoulder fold exposes woven multicolor mountain and sea stripe lining. Thin white long-sleeved full-length wide trouser jumpsuit, right leg grass green coarse wool shin guard, left short sock; brown leather lace tied travel shoes. Small bidirectional flag-shaped pin and water flask at waist, restrained not modern equipment. Clear contrasting seasonal thickness, asymmetry and distinct silhouette. Navy ochre snow-white grass green. Preserve actual F3 face, long hair base color, proportions.


## 02-male
初次回傳：163.75秒；初次／最終：C/B。
戲偶帽、輪狀領、雙門柱胸身、鉸鏈、氣球褲、菱形襪、鈴靴均完整，面容與M3一致，但深底實際可見霧狀殘影，alpha污染分布全畫布，須局修。 局修後深淺底霧影消失，外區alpha最高1，人物輪廓完整及臉部與手足身份保持；服裝色彩略更鮮豔，整體合格。

提示詞：

Create ONE high-quality refined semi-realistic Japanese fantasy full-body front-view 2D game character sprite on actual transparent background, native alpha PNG, not a drawn checkerboard. Use the supplied exact canonical image as sole identity and art style reference, maintain exact facial anatomy, eyes grey-blue, skin tone, hair base color, youthful adult 18-20, body ratio and proportions, hands natural and empty. Replace clothing by the following complete concept. Entire silhouette from crown to soles, including hat, hair, garment, fingers, shoe tips, props and hem, must be enclosed in transparent safety margin all edges approximately 2.5% or more, without shrinking body excessively. No scenery, smoke, cast ground shadow, text, backdrop, watermark, logo, fantasy effect. Precisely designed fabric construction, fine seams, soft realistic light; keep identity and likeness exact, rendering detailed. Space academy '門外的另一場戲' general whimsical classical itinerant wooden-puppet acrobat costume. Bright parrot green, tomato red, cream yellow, ink blue. Red-green two-point theatrical cloth cap with silver forehead hair visible; blue round wheel ruff collar, long close white sleeves. On chest literally TWO red velvet vertical soft doorposts framing creamy yellow chest cloth, sewn false hinge and window grille stitch; shoulder door-shaped notch backed by soft fine gauze, physically attached; waistband, exaggerated inverted pear balloon knee breeches, colorful diamond stockings, bell-tipped theatrical shoes. Fine bamboo stays supporting cloth forms, believable fabric. Hoop collar and balloon pants radically different from sleek street attire. No actual portal or floating prop. Door ring cuff buttons. Same exact male body and face under costume, no puppet/nonhuman deformation.

局修提示詞（36.037秒）：

Precisely repair alpha transparency only in this existing complete game sprite. Keep every visible pixel of the character including costume, likeness, fingers, jester hat and shoes as unchanged as possible; second image is canonical identity reference. Remove all grey mist and background speckling from transparent space outside silhouette, preserving soft hair edge antialiasing. The visible character is entirely complete and must remain at original full-body scale and composition. Transparent alpha background, no drawn checkerboard, no shadows, no atmospheric haze. Preserve authentic vibrant two-point green-red jester hat, wheel collar, red green balloons, jeweled cuffs, heraldic sleeves, stockings, bells. Do not add or remove accessories or alter pose or identity. Provide transparent native full-body PNG with complete margin.


## 02-female
初次回傳：258秒；初次／最終：B/B。
拱窗支架裙、紅短褲、條紋襪、藍垂袖、黃胸衣、門環袖扣完整，臉部仍為F3；帽頂接近上緣（alpha≥8約2px，實體≥128約5px），未裁切，建議後續留邊，並且確認住宅合成不因頭飾縮小人體。

提示詞：

Create ONE high-quality refined semi-realistic Japanese fantasy full-body front-view 2D game character sprite on actual transparent background, native alpha PNG, not a drawn checkerboard. Use the supplied exact canonical image as sole identity and art style reference, maintain exact facial anatomy, eyes grey-blue, skin tone, hair base color, youthful adult 18-20, body ratio and proportions, hands natural and empty. Replace clothing by the following complete concept. Entire silhouette from crown to soles, including hat, hair, garment, fingers, shoe tips, props and hem, must be enclosed in transparent safety margin all edges approximately 2.5% or more, without shrinking body excessively. No scenery, smoke, cast ground shadow, text, backdrop, watermark, logo, fantasy effect. Precisely designed fabric construction, fine seams, soft realistic light; keep identity and likeness exact, rendering detailed. Space academy '門外的另一場戲' general whimsical classical itinerant wooden-puppet acrobat costume. Bright parrot green, tomato red, cream yellow, ink blue. Long pale silver-purple original hair tied back with slender gold cord, small arched plush cap, face visible. Yellow fitted low neck bodice, blue low drooping fabric-wing sleeves attached to shoulders, green arch top supported knee-length skirt expanding like stage awning with small fine bamboo stays, physical arch cut, reveals red short trousers at bottom. Striped long stockings, upturned blue shoes. Window grille stitching, two colors of curtain fabric, door-shaped notch at shoulder with soft gauze backing, door-ring cuff buttons and cloth faux hinges. Clearly actual historical theatrical garment, not floating props or actual portal, lively with carefully fitted front. Preserve core F3 face and body proportions underneath wide skirt.


## 03-male
初次回傳：126.02秒；初次／最終：A/A。
孔雀青雙面織物反折、暖杏赭內面、連續山脈邊紋、寬袖與靛寬褲完整，材質與造型不依靠金飾；臉部與手足自然，和01不對稱短衣與02劇場骨架形成差異。

提示詞：

Create ONE high-quality refined semi-realistic Japanese fantasy full-body front-view 2D game character sprite on actual transparent background, native alpha PNG, not a drawn checkerboard. Use the supplied exact canonical image as sole identity and art style reference, maintain exact facial anatomy, eyes grey-blue, skin tone, hair base color, youthful adult 18-20, body ratio and proportions, hands natural and empty. Replace clothing by the following complete concept. Entire silhouette from crown to soles, including hat, hair, garment, fingers, shoe tips, props and hem, must be enclosed in transparent safety margin all edges approximately 2.5% or more, without shrinking body excessively. No scenery, smoke, cast ground shadow, text, backdrop, watermark, logo, fantasy effect. Precisely designed fabric construction, fine seams, soft realistic light; keep identity and likeness exact, rendering detailed. Space academy '山海裡外的旅人' advanced collectible dual-sided travel robe, broad symmetrical soft draped clothing, Mediterranean classical traveler wrap and Central Asian heavy weaving fused with modern double-face textile craft. Original M3 warm-silver-gray short natural side part, no hat. Apricot ivory low collar lightly quilted shirt. Deep sea peacock teal below-knee symmetrical wide-sleeved travel coat, relaxed broad shoulders not armor; two broad opening lapels naturally folded to show warm apricot and ochre red inside, double cuffs real seams end above wrist, continuous mountain ridge woven pattern along front openings wrapping into inner surface, broad indigo trousers straight down to ankles, burnt reddish-brown thick-soled covered-toe travel boots. Distinct reversible luxury wool double-face and draped twill silk textures, not rigid panels, not cinched waist, no huge jewelry; only collar fabric knot and small ochre cloth buttons, no baggage or staff. Airy broad soft full cloth folds and no magical effects.


## 03-female
初次回傳：208.99秒；初次／最終：B/B。
F3的銀紫低辮、方領、雙行扣、寬袖、雙面反折織紋、寬褲裙與棕鞋均辨識清楚。生成多加低圓軟帽，屬不遮臉的小配件，與主體服裝無衝突；上緣11px完整。

提示詞：

Create ONE high-quality refined semi-realistic Japanese fantasy full-body front-view 2D game character sprite on actual transparent background, native alpha PNG, not a drawn checkerboard. Use the supplied exact canonical image as sole identity and art style reference, maintain exact facial anatomy, eyes grey-blue, skin tone, hair base color, youthful adult 18-20, body ratio and proportions, hands natural and empty. Replace clothing by the following complete concept. Entire silhouette from crown to soles, including hat, hair, garment, fingers, shoe tips, props and hem, must be enclosed in transparent safety margin all edges approximately 2.5% or more, without shrinking body excessively. No scenery, smoke, cast ground shadow, text, backdrop, watermark, logo, fantasy effect. Precisely designed fabric construction, fine seams, soft realistic light; keep identity and likeness exact, rendering detailed. Space academy '山海裡外的旅人' advanced collectible dual-sided travel robe, broad symmetrical soft draped cloth, Mediterranean classical traveler wrap and Central Asian heavy weaving plus modern double-face textile craft. F3 pale silver-purple long hair in relaxed loose low braid to waist, small facial wisps. Apricot white square neck inner, peacock-teal fine satin-like double wool outer open-front coat down to lower calves, two rows fabric buttons and wide sleeves ending above wrists, front broad reversibly folded panels reveal warm apricot and ochre reddish inside, continuous mountain-ridge woven pattern along openings wrapping into the lining, distinct visible true seams at double cuffs, deep indigo blue split-front wide culotte skirt-trousers with ankle gap and ochre brown oval-toe ankle boots. Broad symmetrical relaxed full cloth form and soft draped folds, NOT rigid panels or cinched waist. Collar knots and small reddish fabric fasteners only, no large accessories, no props, no effect. Preserve original facial features, grey-blue eyes, pale skin, genuine natural proportions.


## 獨立美術審查紀錄

# 04空間學院獨立美術審查
獨立審查工作單元 B：未參與生成、自檢，未閱讀生成者自評；12:20前後讀封版服裝、共同規格，實看M3/F3及代表NPC，12:26起逐張獨立實看正式候選、深淺底和放大臉，12:27完成六圖總覽。首次獨審以各圖自檢合格後送審的版本為準，未預先審生成者自檢淘汰的初稿。住宅合成由其他工作單元另行驗收。
04-01男 A/A：M3灰藍眼、銀暖髮、眉頷及比例穩。毛額帶、深藍厚毯斜裹左肩至右腰、草綠薄無袖長衣、赭橘及膝裹裙、白小腿纏帶、麂皮鞋與腰掛水壺完整，紋樣在厚毯內沿使圖相容，手足和透明輪廓完整；厚薄衣服層次真實且旅途語彙鮮明。1024×1536 RGBA，α≥8 bbox(252,12,779,1519)。
04-01女 A/A：F3灰藍瞳及銀紫長髮落於背側，原臉穩。赭頭巾、深藍非對稱厚毯外搭、白長袖連身闊褲（一腿紮起）、單側草綠護腿和短襪、棕鞋、小別針、水壺，與男版共厚毯和山路織紋卻不同穿法，服裝結構有層次；完整手足髮絲與透明邊緣。1024×1536 RGBA，α≥8 bbox(181,12,745,1519)。
04-02女 B/B：F3臉、銀紫髮與瞳色、長肢比例穩；棗紅深藍布帽、金線繩帶、黃胸衣、藍色翼袖、支撐結構包覆綠色拱形棚裙、金色拱窗和紅布簾縫合、內紅短褲、條紋長襪、藍卷尖鞋構成獨特遊藝劇棚衣，非普通小丑換色。帽頂安全邊距極窄，但原圖上方仍有透明區與完整帽尖弧面，無裁切；可採B並於實景驗收特別核對帽頂。1024×1536 RGBA，α≥8 bbox(199,2,801,1507)，≥128頂5。
04-03男 A/A：M3無帽銀暖髮、灰藍瞳、骨相身形維持。孔雀綠長衣大袖與杏白／赭紅反翻雙層襬及前襟，山／海織紋沿衣襬與袖口一致，杏白低領夾衣、靛青闊褲與厚棕靴，布層雙面翻轉概念明確而不靠金飾。手足完整、深淺底無明顯殘留。1024×1536 RGBA，α≥8 bbox(191,12,807,1516)。
04-03女 A/A：F3灰藍瞳及銀紫側低髮辮，原本眉眼、骨相、比例穩；孔雀綠至小腿大袖衣、杏白方領、雙排結扣、寬外翻前襟、赭紅／杏厚織內裡、靛青分腿裙褲和棕短靴。增添同色帽屬許可造型微調，不遮臉；辨識清楚，長衣工藝與男女共同雙面翻織，與01斜毯旅裝不同。手足輪廓完整，深淺底無殘留。1024×1536 RGBA，α≥8 bbox(197,11,803,1518)。
04-02男 B/B：M3銀暖髮及灰藍瞳、原骨相清楚，紅綠雙尖鈴帽、深藍立褶輪領、白袖與紅絨門柱、金黃色拱形門、門框肩甲、膝長球狀竹構褲、菱格襪及鈴尖鞋完整。門框有實際門鉸細節和服裝縫合結構，而非魔法道具。帽頂安全邊距偏窄但雙尖、頂弧完整，無切失，不須重製；手足透明輪廓清楚。1024×1536 RGBA，α≥8 bbox(254,6,747,1513)，≥128頂7。B可採，住宅合成須特別看帽頂。
橫向：男性母體＋三款與女性母體＋三款全部實看；06圖保持同一角色臉部、眼、基礎髮色及身體比例，同款男女旅毯／劇棚門框／雙面翻織長衣辨識共通、剪裁各自完整。01非對稱草綠赭色與深藍斜裹毯、02多色門窗劇棚衣（男球褲，女支撐棚裙）、03對稱孔雀綠雙面山海織長衣，三款輪廓、色調、用途明顯不同。02雖裝飾華麗，03以厚重織工和雙層翻布呈現另一種高階收藏價值，並未一律依堆疊飾件定階。與NPC半寫實精緻材質相容。首次及最終獨審 A4/B2/C0/D0，兩B皆02帽頂安全邊距較窄、實圖完整，沒有必要修正。

## 住宅合成與正式技術驗收

主協調者實看6張原PNG/正式WebP深淺底前後對照、03／10各六張、16及37追加02男女門廊戲服，合計16張。02男首生透明霧殘經生成側局部修正，最後深淺底及四宅均不見異常殘底、帽體及鈴頭鞋完整；02女寬拱裙與布翼袖在16暖夕陽及37冷景完整，頭飾邊距偏窄B仍實體完整。01包覆厚毯在淺深住宅仍見斜繞及兩腿，03海山反裡寬衣前襟與闊腿有明確重力及足端。58%／50%／93%未造成顯著人體比例偏移，無越界、不需額外縮小，16張通過。正式WebP視覺無重大差異、Alpha逐像素零差異、格式尺寸、容量與SHA確認；不是實機驗證。


## 院別統計

首生6、局修1、重製0、工具失敗0；初次自檢A3/B2/C1/D0、最終自檢A3/B3/C0/D0；獨立初審A4/B2/C0/D0、終審A4/B2/C0/D0。初次生成合格率83.33%。原PNG 12,380,595 bytes，WebP 1,900,852 bytes；12張基本住宅合成加4張追加，共16。生成單元實際起止2026-12-26T04:20:51.640Z～2026-12-26T04:27:31.397Z，其餘時間見上述原始紀錄與整批統整。平行工作不加總為牆鐘。六張當時合格正式匯入；其後第二批已外部A及使用者正式結案，第七階段最終亦正式結案。

**正式結案：** 第二批2026-12-26 12:36:32外部A通過，使用者接受全部8張B，本院原6張無需補修，圖片及技術資料不變。


### 方案B造型改善｜04-02-female

- 候選：OpenAI ImageGen，獨立於原圖及母體直接參考。
- 新舊獨立判斷：A，採用新圖。金繩雙低長尾由雙肩後落、對稱舞台式輪廓清晰，原帽、服裝拱窗、袖翼與鞋靴不變，沒有幼態化，母體辨識及臉部保真。
- 生成紀錄：{"id": "04-02-female", "tool": "OpenAI ImageGen", "start": "2026-12-26T10:38:26.125Z", "end": "2026-12-26T10:41:35.159Z", "prompt": "Use case: identity-preserve edit for a finished fantasy game character asset. Image 1 is the ORIGINAL approved edit target and design authority; image 2 is the official character base solely for face, eye color, hair color, identity and anatomy. Retain original high-quality semi-realistic painted 2D RPG style and same facial identity, expression, age, body proportion, hands and feet, full straight-on pose. Match original palette, fabric detail, light, costume silhouette, non-target parts and exact full-height framing with some transparent margin. Do not copy base clothing, no redesign. True transparent RGBA background including gaps, no checkerboard, glow, backdrop, shadow ground, labels or watermark. Native portrait 2:3, full head-to-toe, uncropped.\nOnly hairstyle: keep existing small arched red-blue velvet cap with gold tassel unchanged; divide lavender-grey hair into two long low unbraided ponytails behind shoulders with narrow existing gold cords; both sides discreetly visible outside or behind the wing sleeves, stage-like balanced silhouette. Preserve face, yoke, shoulder wings, exact ornate door canopy skirt, gold details, striped stockings and shoes; no added crown, no bulky childish ponytails.", "inputRefs": ["04-02-female/old.png", "female-base.png"], "initial": 1, "local_edit": 0, "regeneration": 0, "tool_failure": 0, "calls": 1, "self_grade": "A", "self_review": "雙低背尾及金繩清楚，原帽、袖、裙門架及襪鞋保持。"}
- 正式技術：[1024, 1536]，327006 bytes，SHA256 4b8f7437f9c87d7b6fbd4dec7af6021699d5ffe8c0b3c0765ffb7a206cedc973；Alpha逐像素一致，實看深淺底與住宅通過。
