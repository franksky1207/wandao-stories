# 10 幻獸學院｜三款造型美術規劃及生產紀錄

**第三批正式量產：10院三款6／6內部美術及技術驗收合格、正式匯入，ChatGPT外部A及使用者正式結案。** 封版名稱和核心設計不變。

來源：[唯一正式學院完整創作稿](../../../world/academies/10-幻獸學院/完整創作稿.md)；[造型共同規範](../README.md)、[配置索引](../outfit-index.json)、[玩家母體](../00/README.md)及[全校橫向研究](../../../research/art/全校120款造型橫向美術研究.md)。本文件管理本院三主題設計與生產，不重複共同規則或另建平行索引。預定圖不等於可用素材；正式可用資料以[素材主表](../../manifest.json)為準。

## 01｜一般造型

- 正式識別ID：`outfit-10-01`
- 正式名稱：三跺腳旅客
- 一般／進階定位：一般，合居城的友善便裝
- 核心設計概念：以圓角剪裁及柔軟護邊傳達人獸相處
- 學院特色及世界觀關聯：早安三跺腳、圓弧磨背街
- 文化、文明及時代方向：蒙古草原牧民日用剪裁的現代轉譯
- 整體服裝輪廓：腰短下寬
- 主要配色：暖茶、天藍、乳白
- 材質及服裝結構：毛呢、皮革
- 男女共同辨識元素：圓角襟、弧形腰袋。毛呢肩片做短而圓潤的遠弧，馬靴不厚重，以深茶色鞋底和藍色襪帶呼應草原晨霧。
- 男性完整造型設計：男短髮露額、茶色貼頸短袍式上衣、乳白束腰及天藍寬褲、茶長靴
- 女性完整造型設計：女長髮低辮，天藍短襯衫、茶色彎襟背心與乳白中長裙褲、藍棕靴
- 髮型、頭飾、鞋靴及配件：圓木扣、扁平短哨裝飾
- 特殊奇幻元素：不帶伴獸、不增角尾
- 母體辨識保護及生成注意事項：男女維持人類骨相
- 與同院及跨院造型的差異化要求：茶藍毛呢短袍／彎襟背心、寬身褲裙配靴為合居城便裝；02粗毛線布鱗及肥鞋呈暖毯趣裝，03絲緞珠母薄鱗窄褶為收藏；非狩獵盔甲。

- 本輪裁決及文字終驗：P3；來源 current；全校裁決：可比較歷史替案或新發現，但若無實質淨增益則保留；不因單一分類判定缺陷。三組具體理由見下方，對應同院其餘重創方向形成差異；全校終驗 B：A B：男貼頸短袍束腰靴、女曲襟背心裙褲的牧民轉譯有形，但仍近舒適短裝，女地域衣構較弱。；B B：溫柔牧旅短袍及磨背圓袋配靴好穿，仍近現代轉譯；普通可留。；C B：圓襟與暖毛皮靴具友善氣質，仍短袍式上衣加褲/裙褲。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第三批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-10-01-male-front](01/male-front.webp)|A/A|A/A|1024×1536|233,536|`1e28aff55b3310a433dfcd7a368e3df3217d5f5318d7336118fbeb5e717ae215`|
|女|[outfit-10-01-female-front](01/female-front.webp)|A/A|B/B|1024×1536|255,402|`1ad2989b310ff7b07aaec2f55e1218b8ef3d7d6a42bd4275b08cdc8ff7193b57`|

- 正式Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側M3暖銀灰髮藍眼、茶色圓襟短袍、短圓肩片與木扣，乳白束腰、天藍寬褲茶靴均到位；腰袋短哨可讀；靠腰自然姿勢。深淺底輪廓清晰，頂部較窄但完整。；獨審圓肩貼頸茶短衣、白繫腰、青藍寬褲與藍帶皮靴有完整地域便裝輪廓；M3暖銀髮、眉眼、骨相可辨，右手搭包自然；鞋手無裁切。；原PNG 1,746,985 bytes、SHA-256 `4f9352ab3d070305684da8a98e8cf4c8e0ed5f74472d5f89b4247639e79e680d`；alpha≥8邊距[275, 13, 281, 20]。住宅03,10（58%／50%／93%，可見高度728px、bounds=[514, 438, 740, 1166]、無越界）。
  - 實際生成提示詞：Create one production-quality transparent full-body game character sprite, a single centered human actor. Directly use attached official player base as identity reference: exactly same face, jaw, eyes (grey-blue), skin, youthful adult age 18–20, body anatomy and height proportions, semi-realistic painterly Japanese fantasy avatar art with refined textiles and softly modeled natural lighting. Do not retain original outfit. Show front-facing whole-body standing view with natural slight posture variation; face clearly visible, hands naturally posed and anatomically complete, all fingers, hair, clothing, shoes and soles inside canvas with genuine clear alpha margin at all edges, ~2%. Preserve full original native portrait resolution; genuine transparent RGBA background only, no floor, shadow, scenery, glow, text or UI. No beast ears, tail, horns, claws, companions, weapons or extra objects. Avoid uniform look, overcomplication or hero armor. Render a polished and appealing outfit fitting the exact sealed design.
Three Stomps Traveler, general friendly herder city clothing, contemporary reinterpretation of Mongolian steppe herder everyday cutting. Warm tea-brown high-neck short robe-style wool upper garment ending at waist, distinctive rounded corner lapel and soft rounded short broad shoulder panels; milky ivory waist cinch, wide sky-blue trousers taper gently into sleek tea brown tall riding boots with deep tea soles and blue sock straps. Wool felt and soft leather, rounded curved belt pouch, circular wood buttons and small flat whistle accessory. Short layered warm silver-grey slightly pinkish hair brushed away from forehead. Gentle relaxed front stance with one hip relaxed and one hand resting lightly near rounded pouch, other down. The garment is warm practical friendly city travel wear, never hunting armor.
- female：生成側F3冷銀紫單低辮、灰藍瞳清楚；天藍短衫、茶彎襟背心、乳白中長裙褲、腰袋、藍棕靴到位，微曲單臂端莊自然，深淺底清楚未裁。；獨審茶彎襟背心、寬米裙褲與藍棕靴完整，F3面貌穩定，搭腰袋姿勢與男近似，低辮偏側垂但不影響採用。；原PNG 1,864,141 bytes、SHA-256 `a438a3e5f11ae75ff5cfa4b63b62d381925aae88319db728e6538e098b821c01`；alpha≥8邊距[246, 16, 271, 29]。住宅03,10（58%／50%／93%，可見高度727px、bounds=[503, 439, 751, 1166]、無越界）。
  - 實際生成提示詞：Create one production-quality transparent full-body game character sprite, a single centered human actor. Directly use attached official player base as identity reference: exactly same face, jaw, eyes (grey-blue), skin, youthful adult age 18–20, body anatomy and height proportions, semi-realistic painterly Japanese fantasy avatar art with refined textiles and softly modeled natural lighting. Do not retain original outfit. Show front-facing whole-body standing view with natural slight posture variation; face clearly visible, hands naturally posed and anatomically complete, all fingers, hair, clothing, shoes and soles inside canvas with genuine clear alpha margin at all edges, ~2%. Preserve full original native portrait resolution; genuine transparent RGBA background only, no floor, shadow, scenery, glow, text or UI. No beast ears, tail, horns, claws, companions, weapons or extra objects. Avoid uniform look, overcomplication or hero armor. Render a polished and appealing outfit fitting the exact sealed design.
Three Stomps Traveler, general friendly herder city clothing, contemporary reinterpretation of Mongolian steppe herder everyday cutting. Sky-blue short blouse, tea-brown curved-lapel wool vest with softened round shoulder contours ending at waist and rounding around a curved leather belt pouch; milky ivory generous mid-length divided culottes (distinct two skirt-pant legs), sky-blue/brown sleek riding boots with dark tea sole and blue strap. Wool felt and soft leather with rounded wooden buttons and one flat short whistle accessory. Keep F3 pale silver-lilac waist-long hair in low braid held mostly behind shoulder, face unobscured. One relaxed arm bent slightly near waist, other down, gentle front facing weight shift. Natural, warm and refined, not hunting armor.

## 02｜一般造型

- 正式識別ID：`outfit-10-02`
- 正式名稱：醜鱗暖毯會
- 一般／進階定位：一般收藏
- 核心設計概念：把不漂亮的自然脫鱗拼成毛絨動物般的大毯，像幻獸自己挑了荒謬配色。
- 學院特色及世界觀關聯：無殺蛻落、接鱗簷槽及居民人獸合居。
- 文化、文明及時代方向：交換小鱗的民間拼布披襖，鱗片仿製品壓在鉤織厚布上。
- 整體服裝輪廓：重心圓鈍、膝上肥寬身配肥鞋
- 主要配色：青蘋果、葡萄紫、橘紅、棕
- 材質及服裝結構：鉤織毛線、軟皮、布面仿鱗
- 男女共同辨識元素：各自挑的鱗色不配對，圓角大鱗覆在袖和背，縫出明顯暖毯底。
- 男性完整造型設計：短髮頭頂戴紫鉤花圓帽；棕色柔絨高領、大鱗覆橘綠雙袖，粗織長圍裙至膝外，紫寬燈籠褲及仿獸掌形厚皮鞋。
- 女性完整造型設計：長髮背後雙粗辮綁橘球；葡萄紫鉤織長背心覆綠棕鱗裙至大腿，橘紅大圓袖、棕短褲配紫膝襪及綠肥鞋。
- 髮型、頭飾、鞋靴及配件：布質短哨墜與可見拼鱗扣
- 特殊奇幻元素：沒有真獸耳、爪或尾。
- 母體辨識保護及生成注意事項：M3暖銀灰微粉中短髮、F3淡銀紫及腰長髮整理；灰藍眼、原五官膚色比例及人類年齡不變，面部完整。
- 與同院及跨院造型的差異化要求：紫橘綠鉤織、軟皮和布鱗構成圓鈍膝上暖毯及肥鞋；01毛呢短腰寬褲偏城居，03絲緞銀金珠母薄鱗修長而精密，不與本款毛織胖形及色彩混同。

- 本輪裁決及文字終驗：P2；來源 new-A-10-02；保留幽默並發展成軟粗鉤織暖毯派對，而不是野獸裝或薄甲；男女皆有不同配色大鱗和厚軟鞋，像真的參加交換會。10-01草原輕旅衣及10-03銀金薄鱗織錦各保獨立材質與高低階辨識，亦增加全校少數可愛生活節服；全校終驗 A：A A：仿鱗鉤毯、肥鞋、男前圍裙鼓褲女大圓袖短鱗裙，交換醜鱗笑點比一般獸紋街服鮮明。；B A：男女不配色大鱗毛毯及肥鞋像荒謬獸友節，與銀金典藏明顯區隔。；C A：肥鞋圓身鉤織大鱗與故意不配對色，男女不同披襖塊面。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第三批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-10-02-male-front](02/male-front.webp)|B/B|A/A|1024×1536|398,648|`d749e93b5eb2215944b16083bc6ef32bd90010176e2f66788b0d14e571c1fbb1`|
|女|[outfit-10-02-female-front](02/female-front.webp)|A/A|A/A|1024×1536|352,372|`4fe91d55c3e354b2d9a0540ace54c54c8656622625e13b04dda6d4bb8d0c364d`|

- 正式Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側紫鉤花圓帽、棕高領、巨大圓形軟布鱗披襖及粗織圍裙、紫鼓褲、肥皮鞋俱全，配色／質感明顯趣裝。帽頂α≥8留白4px但紋路完整，非裁切；深淺底正常。；獨審粗鉤織橘綠紫布鱗、花帽、前圍裙、鼓褲與大鞋明確暖毯節裝，面容仍M3；獸掌鞋為服裝不變人種，手足完整。；原PNG 2,284,938 bytes、SHA-256 `512f2d5c71b32e55ed4ca7114de1467cf9c12b9137cb74f9a8187d4561433169`；alpha≥8邊距[166, 4, 172, 13]。住宅03,10,37（58%／50%／93%，可見高度727px、bounds=[463, 439, 791, 1166]、無越界）。
  - 實際生成提示詞：Create one production-quality transparent full-body game character sprite, a single centered human actor. Directly use attached official player base as identity reference: exactly same face, jaw, eyes (grey-blue), skin, youthful adult age 18–20, body anatomy and height proportions, semi-realistic painterly Japanese fantasy avatar art with refined textiles and softly modeled natural lighting. Do not retain original outfit. Show front-facing whole-body standing view with natural slight posture variation; face clearly visible, hands naturally posed and anatomically complete, all fingers, hair, clothing, shoes and soles inside canvas with genuine clear alpha margin at all edges, ~2%. Preserve full original native portrait resolution; genuine transparent RGBA background only, no floor, shadow, scenery, glow, text or UI. No beast ears, tail, horns, claws, companions, weapons or extra objects. Avoid uniform look, overcomplication or hero armor. Render a polished and appealing outfit fitting the exact sealed design.
Ugly Scale Warm Blanket Festival, deliberately humorous colorful soft chunky crochet folk patchwork jacket, bulky rounded silhouette above knee and oversized soft footwear. Purple crocheted round cap over visible warm silver grey slightly pinkish hair; brown plush soft high neck top; large rounded textured fake scale patches sewn over orange-red and apple-green voluminous sleeves; chunky woven long apron ending around knee, purple broad balloon trousers, chunky brown soft leather stylized animal-pad shape shoes (still human footwear, no paws). Make scales visibly soft rounded fabric pads for deliberately mismatched colors: grape purple, apple green, warm orange-red and brown. Thick warm crochet blanket substrate clearly seen, short cloth whistle pendant and visible patchwork scale closures. No literal animal features. One leg slightly advanced, elbow gently bent, joyful warm smile but preserve M3 face. Cute collectible absurd community festival garment, not armor.
- female：生成側F3雙粗低辮與橙球、葡萄紫鉤織背心、橘紅圓袖綠棕彩色大布鱗、棕短褲紫膝襪綠肥鞋完整，單手微抬展示自然且不遮衣；真透明深淺底良好，手足輪廓完整。；獨審雙辮橘球、橘圓袖、紫背心與多色鱗裙厚鞋一體，掌心向上自然，男女毛毯工藝一致且各自剪裁完整；F3可辨。；原PNG 2,123,573 bytes、SHA-256 `c57fbf6012a8caaa1d829e6bad4ad69c19fb01a99a19e01bc514e04e495da9f7`；alpha≥8邊距[183, 18, 94, 12]。住宅03,10,37（58%／50%／93%，可見高度727px、bounds=[446, 439, 807, 1166]、無越界）。
  - 實際生成提示詞：Create one production-quality transparent full-body game character sprite, a single centered human actor. Directly use attached official player base as identity reference: exactly same face, jaw, eyes (grey-blue), skin, youthful adult age 18–20, body anatomy and height proportions, semi-realistic painterly Japanese fantasy avatar art with refined textiles and softly modeled natural lighting. Do not retain original outfit. Show front-facing whole-body standing view with natural slight posture variation; face clearly visible, hands naturally posed and anatomically complete, all fingers, hair, clothing, shoes and soles inside canvas with genuine clear alpha margin at all edges, ~2%. Preserve full original native portrait resolution; genuine transparent RGBA background only, no floor, shadow, scenery, glow, text or UI. No beast ears, tail, horns, claws, companions, weapons or extra objects. Avoid uniform look, overcomplication or hero armor. Render a polished and appealing outfit fitting the exact sealed design.
Ugly Scale Warm Blanket Festival, deliberately humorous colorful soft chunky crochet folk patchwork jacket, bulky rounded silhouette above knee and oversized soft footwear. F3 waist-long pale silver-lilac hair arranged in two thick low braids behind shoulders, orange pom-pom hair ties; grape-purple long crocheted vest over green/brown soft fabric scale patchwork thigh-length skirt, huge rounded orange-red sleeves; brown short pants visible; purple knee socks with apple-green chunky soft shoes. Rounded oversized patchwork textile scales in playful nonmatching grape purple, apple green, warm orange-red and brown. Clearly thick crochet blanket textile, small cloth whistle pendant and visible patchwork closure. No animal anatomy. Slightly playful natural front-facing posture, gentle elbow lifted outward with empty hand to showcase rounded sleeve, other relaxed, face clearly visible. Charming and wearable festival look, not armor.

## 03｜進階造型

- 正式識別ID：`outfit-10-03`
- 正式名稱：銀金蛻紋
- 一般／進階定位：進階：珍藏工藝
- 核心設計概念：自然落鱗的銀金河變成極薄柔性鱗片衣面，尊重無殺蛻落
- 學院特色及世界觀關聯：落鱗谷銀金河、金色鱗雨及自然脫落條件
- 文化、文明及時代方向：拜占庭式織錦與原創珠母工藝
- 整體服裝輪廓：側重薄鱗垂簾、窄下擺
- 主要配色：銀白、暗琥珀、灰青
- 材質及服裝結構：絲緞、仿鱗珠母薄片
- 男女共同辨識元素：細小半透明銀鱗由腰漸轉琥珀，非全身重甲
- 男性完整造型設計：銀灰髮後梳，灰青高領無臂甲外衣，雙肩至錦腰有銀鱗細短垂片，黑青長褲、銀線短靴
- 女性完整造型設計：銀紫髮半盤保髮尾，灰青細領衫、銀金連綴高腰窄褶裙，素長袖及琥珀色低跟鞋
- 髮型、頭飾、鞋靴及配件：灰青絲帶、銀鱗形耳環
- 特殊奇幻元素：衣片可仿自然脫鱗、不具防護能力
- 母體辨識保護及生成注意事項：人類皮膚和原臉完整
- 與同院及跨院造型的差異化要求：絲緞及銀金珠母薄片構成肩至腰的單向垂鱗／窄褶裙，工藝重於獸皮甲；01毛呢短袍為便裝，02鉤織粗布鱗圓胖暖毯為趣裝。

- 本輪裁決及文字終驗：P4；來源 current；全校裁決：保留真正可見的衣體特色與收藏用途，不能只為比例更換。三組具體理由見下方，對應同院其餘重創方向形成差異；全校終驗 B：A B：雙版灰青內衣銀鱗垂綴、男肩腰女高腰裙，拜占庭織錦不足證成古典衣制，且06-03銀羽波衣更完整，建議差異深化。；B A：自然蛻材珍珠薄片銀琥珀長垂構成跨性珍貴工藝，造型雖簡潔不需追加重甲。；C B：細鱗由銀轉琥珀，但男高領衣長褲女窄褶裙之差異主要材質，需追蹤片衣群。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第三批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-10-03-male-front](03/male-front.webp)|A/A|A/A|1024×1536|225,374|`324e22867e9e645002625363be82f11485e538430ed32f85d4854a7640c47aa6`|
|女|[outfit-10-03-female-front](03/female-front.webp)|B/B|B/B|1024×1536|278,854|`3cb5ed6960439bb18157b36eba404b3e90f329a452fb7541e6fe40e56d92fac7`|

- 正式Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側M3原臉、銀灰短髮，灰青高領緞面、精細銀至琥珀短柔鱗垂至腰、窄褲短靴；進階表現工藝而非長袍／重甲，深淺底無明顯殘影。；獨審薄珠母銀鱗自肩到腰轉琥珀，單向垂片不同02厚鉤織，灰青高領織錦非重甲，M3髮梳略蓬但精緻，完整身形。；原PNG 1,686,887 bytes、SHA-256 `69b8a6d0227f2f2d89c14e003e401d6d35cf7e38d63835148ad3411f70123f33`；alpha≥8邊距[271, 12, 283, 21]。住宅03,10（58%／50%／93%，可見高度727px、bounds=[513, 439, 740, 1166]、無越界）。
  - 實際生成提示詞：Create one production-quality transparent full-body game character sprite, a single centered human actor. Directly use attached official player base as identity reference: exactly same face, jaw, eyes (grey-blue), skin, youthful adult age 18–20, body anatomy and height proportions, semi-realistic painterly Japanese fantasy avatar art with refined textiles and softly modeled natural lighting. Do not retain original outfit. Show front-facing whole-body standing view with natural slight posture variation; face clearly visible, hands naturally posed and anatomically complete, all fingers, hair, clothing, shoes and soles inside canvas with genuine clear alpha margin at all edges, ~2%. Preserve full original native portrait resolution; genuine transparent RGBA background only, no floor, shadow, scenery, glow, text or UI. No beast ears, tail, horns, claws, companions, weapons or extra objects. Avoid uniform look, overcomplication or hero armor. Render a polished and appealing outfit fitting the exact sealed design.
Silver-Gold Shedding Pattern, advanced Byzantine-inspired brocade and original mother-of-pearl craft, a truly narrow compact silhouette NOT a robe or multilayer cape. Hair swept back in warm silver-grey slightly pinkish layered short hairstyle, preserving face. Slate-grey celadon fitted high collar structured outer tunic with bare fabric sleeves, no arm armor. Shoulders to brocade waist feature exquisitely fine, thin, flexible overlapping silver mother-of-pearl scales arranged in short downward hanging delicate fringe panels terminating at waist, tiny silver translucent scale tiles gradually warming to dark amber near waist. Gray blue silk satin underneath, dark blue-black fitted long trousers, ankle boots with fine silver thread embroidery. Subtle grey-celadon silk ribbon, single silver scale-shaped earring. Not rigid armor, no gold overload, no long robe, no giant plates, no cape; fine lustrous artisanal details establish collection value. Calm dignified front standing, one foot resting slightly turned, hands relaxed offset.
- female：生成側F3銀紫半綁長髮及灰青絲帶、細立領緞質袖、銀金珠母薄片高腰褶裙和琥珀低跟鞋清晰；裙略外展但非大禮袍，工藝核心明確；頂部近8px但完整，透明深淺底無明顯缺陷。；獨審灰青織錦領衫與銀至琥珀連綴高腰褶裙有珠母薄鱗工藝，F3半綁髮和微移重心自然；較接近正式時裝，袖料偏華麗但與原設計相符。；原PNG 1,830,045 bytes、SHA-256 `a4dfd424b837198aafb6965220a4fab796dc57a4b0ca2b89ed16b61486c1adc7`；alpha≥8邊距[273, 8, 282, 13]。住宅03,10（58%／50%／93%，可見高度727px、bounds=[515, 439, 740, 1166]、無越界）。
  - 實際生成提示詞：Create one production-quality transparent full-body game character sprite, a single centered human actor. Directly use attached official player base as identity reference: exactly same face, jaw, eyes (grey-blue), skin, youthful adult age 18–20, body anatomy and height proportions, semi-realistic painterly Japanese fantasy avatar art with refined textiles and softly modeled natural lighting. Do not retain original outfit. Show front-facing whole-body standing view with natural slight posture variation; face clearly visible, hands naturally posed and anatomically complete, all fingers, hair, clothing, shoes and soles inside canvas with genuine clear alpha margin at all edges, ~2%. Preserve full original native portrait resolution; genuine transparent RGBA background only, no floor, shadow, scenery, glow, text or UI. No beast ears, tail, horns, claws, companions, weapons or extra objects. Avoid uniform look, overcomplication or hero armor. Render a polished and appealing outfit fitting the exact sealed design.
Silver-Gold Shedding Pattern, advanced Byzantine-inspired brocade and original mother-of-pearl craft. F3 silver-lilac hair in elegant half-updo preserving long trailing hair behind, soft grey-celadon silk ribbon, small silver scale-shaped earrings. Slender close-fitting grey-celadon fine high-neck silk satin blouse, plain long sleeves contrasting high-waisted narrow pleated skirt constructed from tiny fine overlapping semitranslucent silver-white mother-of-pearl scales graduating to dark amber along the lower pleats, flexible connected delicate tile construction (not heavy armor). Precise delicate brocade woven details, narrow graceful silhouette; amber-colored low-heeled shoes visible. No cape, no long robe, no large extra layers. Sophisticated shimmering craftsmanship with subdued visual charm rather than gold ornament excess. Soft front stance with weight on one leg, one hand relaxed just away from skirt, other near hip without covering actual scale surface; keep facial features visible.


## 生成者原始紀錄

# 10 幻獸學院生成者自檢紀錄

實際生成窗口：2026-12-26T04:39:00.978Z 至 2026-12-26T04:43:40.818Z（ISO UTC）；開始時同時提交六個獨立ImageGen請求，返圖先後 02女、01男、02男、01女、03女、03男。6首生、0局修、0重製、0工具失敗，A4/B2；透明原生PNG 1024×1536。
母體：每張均直接參照正式M3或F3 WebP無損解碼RGBA PNG，非串接換裝。正面自然站姿、女性單低辮／雙粗辮／半綁；03珠母鱗片工藝以肩腰短垂、窄褶裙呈現，非長袍。逐張看深淺底並對比母體、核對輪廓。

## 01 male
初次／最終：A/A。M3暖銀灰髮藍眼、茶色圓襟短袍、短圓肩片與木扣，乳白束腰、天藍寬褲茶靴均到位；腰袋短哨可讀；靠腰自然姿勢。深淺底輪廓清晰，頂部較窄但完整。
提示詞：Create one production-quality transparent full-body game character sprite, a single centered human actor. Directly use attached official player base as identity reference: exactly same face, jaw, eyes (grey-blue), skin, youthful adult age 18–20, body anatomy and height proportions, semi-realistic painterly Japanese fantasy avatar art with refined textiles and softly modeled natural lighting. Do not retain original outfit. Show front-facing whole-body standing view with natural slight posture variation; face clearly visible, hands naturally posed and anatomically complete, all fingers, hair, clothing, shoes and soles inside canvas with genuine clear alpha margin at all edges, ~2%. Preserve full original native portrait resolution; genuine transparent RGBA background only, no floor, shadow, scenery, glow, text or UI. No beast ears, tail, horns, claws, companions, weapons or extra objects. Avoid uniform look, overcomplication or hero armor. Render a polished and appealing outfit fitting the exact sealed design.
Three Stomps Traveler, general friendly herder city clothing, contemporary reinterpretation of Mongolian steppe herder everyday cutting. Warm tea-brown high-neck short robe-style wool upper garment ending at waist, distinctive rounded corner lapel and soft rounded short broad shoulder panels; milky ivory waist cinch, wide sky-blue trousers taper gently into sleek tea brown tall riding boots with deep tea soles and blue sock straps. Wool felt and soft leather, rounded curved belt pouch, circular wood buttons and small flat whistle accessory. Short layered warm silver-grey slightly pinkish hair brushed away from forehead. Gentle relaxed front stance with one hip relaxed and one hand resting lightly near rounded pouch, other down. The garment is warm practical friendly city travel wear, never hunting armor.

## 01 female
初次／最終：A/A。F3冷銀紫單低辮、灰藍瞳清楚；天藍短衫、茶彎襟背心、乳白中長裙褲、腰袋、藍棕靴到位，微曲單臂端莊自然，深淺底清楚未裁。
提示詞：Create one production-quality transparent full-body game character sprite, a single centered human actor. Directly use attached official player base as identity reference: exactly same face, jaw, eyes (grey-blue), skin, youthful adult age 18–20, body anatomy and height proportions, semi-realistic painterly Japanese fantasy avatar art with refined textiles and softly modeled natural lighting. Do not retain original outfit. Show front-facing whole-body standing view with natural slight posture variation; face clearly visible, hands naturally posed and anatomically complete, all fingers, hair, clothing, shoes and soles inside canvas with genuine clear alpha margin at all edges, ~2%. Preserve full original native portrait resolution; genuine transparent RGBA background only, no floor, shadow, scenery, glow, text or UI. No beast ears, tail, horns, claws, companions, weapons or extra objects. Avoid uniform look, overcomplication or hero armor. Render a polished and appealing outfit fitting the exact sealed design.
Three Stomps Traveler, general friendly herder city clothing, contemporary reinterpretation of Mongolian steppe herder everyday cutting. Sky-blue short blouse, tea-brown curved-lapel wool vest with softened round shoulder contours ending at waist and rounding around a curved leather belt pouch; milky ivory generous mid-length divided culottes (distinct two skirt-pant legs), sky-blue/brown sleek riding boots with dark tea sole and blue strap. Wool felt and soft leather with rounded wooden buttons and one flat short whistle accessory. Keep F3 pale silver-lilac waist-long hair in low braid held mostly behind shoulder, face unobscured. One relaxed arm bent slightly near waist, other down, gentle front facing weight shift. Natural, warm and refined, not hunting armor.

## 02 male
初次／最終：B/B。紫鉤花圓帽、棕高領、巨大圓形軟布鱗披襖及粗織圍裙、紫鼓褲、肥皮鞋俱全，配色／質感明顯趣裝。帽頂α≥8留白4px但紋路完整，非裁切；深淺底正常。
提示詞：Create one production-quality transparent full-body game character sprite, a single centered human actor. Directly use attached official player base as identity reference: exactly same face, jaw, eyes (grey-blue), skin, youthful adult age 18–20, body anatomy and height proportions, semi-realistic painterly Japanese fantasy avatar art with refined textiles and softly modeled natural lighting. Do not retain original outfit. Show front-facing whole-body standing view with natural slight posture variation; face clearly visible, hands naturally posed and anatomically complete, all fingers, hair, clothing, shoes and soles inside canvas with genuine clear alpha margin at all edges, ~2%. Preserve full original native portrait resolution; genuine transparent RGBA background only, no floor, shadow, scenery, glow, text or UI. No beast ears, tail, horns, claws, companions, weapons or extra objects. Avoid uniform look, overcomplication or hero armor. Render a polished and appealing outfit fitting the exact sealed design.
Ugly Scale Warm Blanket Festival, deliberately humorous colorful soft chunky crochet folk patchwork jacket, bulky rounded silhouette above knee and oversized soft footwear. Purple crocheted round cap over visible warm silver grey slightly pinkish hair; brown plush soft high neck top; large rounded textured fake scale patches sewn over orange-red and apple-green voluminous sleeves; chunky woven long apron ending around knee, purple broad balloon trousers, chunky brown soft leather stylized animal-pad shape shoes (still human footwear, no paws). Make scales visibly soft rounded fabric pads for deliberately mismatched colors: grape purple, apple green, warm orange-red and brown. Thick warm crochet blanket substrate clearly seen, short cloth whistle pendant and visible patchwork scale closures. No literal animal features. One leg slightly advanced, elbow gently bent, joyful warm smile but preserve M3 face. Cute collectible absurd community festival garment, not armor.

## 02 female
初次／最終：A/A。F3雙粗低辮與橙球、葡萄紫鉤織背心、橘紅圓袖綠棕彩色大布鱗、棕短褲紫膝襪綠肥鞋完整，單手微抬展示自然且不遮衣；真透明深淺底良好，手足輪廓完整。
提示詞：Create one production-quality transparent full-body game character sprite, a single centered human actor. Directly use attached official player base as identity reference: exactly same face, jaw, eyes (grey-blue), skin, youthful adult age 18–20, body anatomy and height proportions, semi-realistic painterly Japanese fantasy avatar art with refined textiles and softly modeled natural lighting. Do not retain original outfit. Show front-facing whole-body standing view with natural slight posture variation; face clearly visible, hands naturally posed and anatomically complete, all fingers, hair, clothing, shoes and soles inside canvas with genuine clear alpha margin at all edges, ~2%. Preserve full original native portrait resolution; genuine transparent RGBA background only, no floor, shadow, scenery, glow, text or UI. No beast ears, tail, horns, claws, companions, weapons or extra objects. Avoid uniform look, overcomplication or hero armor. Render a polished and appealing outfit fitting the exact sealed design.
Ugly Scale Warm Blanket Festival, deliberately humorous colorful soft chunky crochet folk patchwork jacket, bulky rounded silhouette above knee and oversized soft footwear. F3 waist-long pale silver-lilac hair arranged in two thick low braids behind shoulders, orange pom-pom hair ties; grape-purple long crocheted vest over green/brown soft fabric scale patchwork thigh-length skirt, huge rounded orange-red sleeves; brown short pants visible; purple knee socks with apple-green chunky soft shoes. Rounded oversized patchwork textile scales in playful nonmatching grape purple, apple green, warm orange-red and brown. Clearly thick crochet blanket textile, small cloth whistle pendant and visible patchwork closure. No animal anatomy. Slightly playful natural front-facing posture, gentle elbow lifted outward with empty hand to showcase rounded sleeve, other relaxed, face clearly visible. Charming and wearable festival look, not armor.

## 03 male
初次／最終：A/A。M3原臉、銀灰短髮，灰青高領緞面、精細銀至琥珀短柔鱗垂至腰、窄褲短靴；進階表現工藝而非長袍／重甲，深淺底無明顯殘影。
提示詞：Create one production-quality transparent full-body game character sprite, a single centered human actor. Directly use attached official player base as identity reference: exactly same face, jaw, eyes (grey-blue), skin, youthful adult age 18–20, body anatomy and height proportions, semi-realistic painterly Japanese fantasy avatar art with refined textiles and softly modeled natural lighting. Do not retain original outfit. Show front-facing whole-body standing view with natural slight posture variation; face clearly visible, hands naturally posed and anatomically complete, all fingers, hair, clothing, shoes and soles inside canvas with genuine clear alpha margin at all edges, ~2%. Preserve full original native portrait resolution; genuine transparent RGBA background only, no floor, shadow, scenery, glow, text or UI. No beast ears, tail, horns, claws, companions, weapons or extra objects. Avoid uniform look, overcomplication or hero armor. Render a polished and appealing outfit fitting the exact sealed design.
Silver-Gold Shedding Pattern, advanced Byzantine-inspired brocade and original mother-of-pearl craft, a truly narrow compact silhouette NOT a robe or multilayer cape. Hair swept back in warm silver-grey slightly pinkish layered short hairstyle, preserving face. Slate-grey celadon fitted high collar structured outer tunic with bare fabric sleeves, no arm armor. Shoulders to brocade waist feature exquisitely fine, thin, flexible overlapping silver mother-of-pearl scales arranged in short downward hanging delicate fringe panels terminating at waist, tiny silver translucent scale tiles gradually warming to dark amber near waist. Gray blue silk satin underneath, dark blue-black fitted long trousers, ankle boots with fine silver thread embroidery. Subtle grey-celadon silk ribbon, single silver scale-shaped earring. Not rigid armor, no gold overload, no long robe, no giant plates, no cape; fine lustrous artisanal details establish collection value. Calm dignified front standing, one foot resting slightly turned, hands relaxed offset.

## 03 female
初次／最終：B/B。F3銀紫半綁長髮及灰青絲帶、細立領緞質袖、銀金珠母薄片高腰褶裙和琥珀低跟鞋清晰；裙略外展但非大禮袍，工藝核心明確；頂部近8px但完整，透明深淺底無明顯缺陷。
提示詞：Create one production-quality transparent full-body game character sprite, a single centered human actor. Directly use attached official player base as identity reference: exactly same face, jaw, eyes (grey-blue), skin, youthful adult age 18–20, body anatomy and height proportions, semi-realistic painterly Japanese fantasy avatar art with refined textiles and softly modeled natural lighting. Do not retain original outfit. Show front-facing whole-body standing view with natural slight posture variation; face clearly visible, hands naturally posed and anatomically complete, all fingers, hair, clothing, shoes and soles inside canvas with genuine clear alpha margin at all edges, ~2%. Preserve full original native portrait resolution; genuine transparent RGBA background only, no floor, shadow, scenery, glow, text or UI. No beast ears, tail, horns, claws, companions, weapons or extra objects. Avoid uniform look, overcomplication or hero armor. Render a polished and appealing outfit fitting the exact sealed design.
Silver-Gold Shedding Pattern, advanced Byzantine-inspired brocade and original mother-of-pearl craft. F3 silver-lilac hair in elegant half-updo preserving long trailing hair behind, soft grey-celadon silk ribbon, small silver scale-shaped earrings. Slender close-fitting grey-celadon fine high-neck silk satin blouse, plain long sleeves contrasting high-waisted narrow pleated skirt constructed from tiny fine overlapping semitranslucent silver-white mother-of-pearl scales graduating to dark amber along the lower pleats, flexible connected delicate tile construction (not heavy armor). Precise delicate brocade woven details, narrow graceful silhouette; amber-colored low-heeled shoes visible. No cape, no long robe, no large extra layers. Sophisticated shimmering craftsmanship with subdued visual charm rather than gold ornament excess. Soft front stance with weight on one leg, one hand relaxed just away from skirt, other near hip without covering actual scale surface; keep facial features visible.


## 獨立美術審查紀錄

獨立審查者B（未參與10院生成，未先讀生成自評），實看兩母體、洛芙及百面先生、封版設計與SOP、六張雙底及原圖必要細節、六圖與身分及住宅比較。初次/終審A4/B2/C0/D0。茶藍圓襟短腰、彩布鱗膨圓、銀金珠母薄鱗窄擺三種不同剪裁及工藝；03非長袍/斜疊/重甲，02女雙粗辮及展示掌、03女半綁髮微移重心、01雙手搭腰袋仍合理。
- 01 male: A，圓肩貼頸茶短衣、白繫腰、青藍寬褲與藍帶皮靴有完整地域便裝輪廓；M3暖銀髮、眉眼、骨相可辨，右手搭包自然；鞋手無裁切。
- 01 female: B，茶彎襟背心、寬米裙褲與藍棕靴完整，F3面貌穩定，搭腰袋姿勢與男近似，低辮偏側垂但不影響採用。
- 02 male: A，粗鉤織橘綠紫布鱗、花帽、前圍裙、鼓褲與大鞋明確暖毯節裝，面容仍M3；獸掌鞋為服裝不變人種，手足完整。
- 02 female: A，雙辮橘球、橘圓袖、紫背心與多色鱗裙厚鞋一體，掌心向上自然，男女毛毯工藝一致且各自剪裁完整；F3可辨。
- 03 male: A，薄珠母銀鱗自肩到腰轉琥珀，單向垂片不同02厚鉤織，灰青高領織錦非重甲，M3髮梳略蓬但精緻，完整身形。
- 03 female: B，灰青織錦領衫與銀至琥珀連綴高腰褶裙有珠母薄鱗工藝，F3半綁髮和微移重心自然；較接近正式時裝，袖料偏華麗但與原設計相符。
## 住宅合成與正式技術驗收

主協調者及未參與生成的獨審者實看03、10基本12圖，37追加02男女2圖；02厚鉤織、膨圓鞋尚能保持人體比例，鞋履及手部完整，色片與玻璃宅分離明確。01腰袋、03銀金鱗細節在淺深背景均可讀；PNG與WebP六組深淺底實看輪廓無新增壓縮瑕疵，Alpha逐像素一致。14張通過（離線非實機）。


## 院別統計

首生6、局修0、重製0、工具失敗0；初次自檢A4/B2/C0/D0、最終自檢A4/B2/C0/D0；獨立初審A4/B2/C0/D0、終審A4/B2/C0/D0。初次生成合格率100.00%。原PNG 11,536,569 bytes，WebP 1,744,186 bytes；12張基本住宅合成加2張追加，共14。生成單元實際起止2026-12-26T04:39:00.978Z～2026-12-26T04:43:40.818Z，其餘時間見上述原始紀錄與整批統整。平行工作不加總為牆鐘。六張合格正式匯入；ChatGPT外部A、使用者2026-12-26 12:56:53正式接受、不補修。
