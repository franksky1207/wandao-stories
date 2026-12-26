# 21 鍊金學院｜三款造型美術規劃及生產紀錄

**第五批正式量產：21院三款6／6內部美術及技術驗收合格、正式匯入，已獲ChatGPT外部A及使用者正式結案。** 封版名稱和核心設計不變。

來源：[唯一正式學院完整創作稿](../../../world/academies/21-鍊金學院/完整創作稿.md)；[造型共同規範](../README.md)、[配置索引](../outfit-index.json)、[玩家母體](../00/README.md)及[全校橫向研究](../../../research/art/全校120款造型橫向美術研究.md)。本文件管理本院三主題設計與生產，不重複共同規則或另建平行索引。預定圖不等於可用素材；正式可用資料以[素材主表](../../manifest.json)為準。

## 01｜一般造型

- 正式識別ID：`outfit-21-01`
- 正式名稱：裂釉披衣
- 一般／進階定位：一般・奇物市集祭裝
- 核心設計概念：把蛻質岩商交換材料的驚喜穿成層層裂殼的遊人盛裝，像剛從陶器裡鑽出來。
- 學院特色及世界觀關聯：一§蛻質岩有胎、薄層谷剝殼、花布印黑斑。
- 文化、文明及時代方向：原創窯民文化，以軟布包覆身體，外縫燒成薄陶片，孔位用皮繩串接。
- 整體服裝輪廓：短圓肩向外展，腰束窄，下身寬量膝長，陶片不限制關節。
- 主要配色：乳白、赤陶、煤黑
- 材質及服裝結構：亞麻、釉陶、褐革
- 男女共同辨識元素：兩人皆有雙色裂紋陶珠護領、反面赤紅的薄陶片及不規則黑印。
- 男性完整造型設計：M3露鬢頭巾、赤陶珠短頸圈，白色圓幅背心縫五列裂片，肘袖棕色，紅褐皺布圍裙長及膝、短緊襯褲，厚底綁帶足袋鞋。
- 女性完整造型設計：F3長髮辮垂背，乳白扁陶花束在辮端，紅色包胸交繩衣、白大袖短披肩，雙層膝下鬱金香形裙內及踝窄褲，赤陶鞋扣配軟革短靴。
- 髮型、頭飾、鞋靴及配件：腰結掛一對迷你裂陶碗。
- 特殊奇幻元素：陶片及斑紋已固定，不變質。
- 母體辨識保護及生成注意事項：留原髮眼、臉與體形。
- 與同院及跨院造型的差異化要求：相較02低腰孔織度假衣與03三材連續圓繭盛裝，本款是短圓肩、束腰與膝間布量，亞麻上穿綴小釉陶片作市集祭服，外露陶片而不靠網孔或整身繭形。

- 本輪裁決及文字終驗：P1；來源 new-C-21-01；明確陶釉裂殼民俗工藝，不是一般近代連身採樣衣；圓肩釉片與21-02孔織、21-03三質圓繭的不同尺度/材質可讀。保釉片小而縫合，不像盔甲；全校終驗 A：A A：串裂陶片、男女圓肩背心／大袖披肩和赤白兩面裂片具窯民服理，和15-02柔布仿碗不同。；B A：裂片陶護領與兩種陶裹衣是窯民祭裝，柔底皮繩可支撐層陶片。；C A：裂陶列片、赤陶反面、皮繩及鬱金香內襯整身有剝殼特徵。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第五批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-21-01-male-front](01/male-front.webp)|B/B|B/B|1024×1536|289,824|`50b5a7f43e6a9327a824bf445b29ee90badb7dcb28633a1691e23637d90c86e9`|
|女|[outfit-21-01-female-front](01/female-front.webp)|A/A|A/A|1024×1536|267,456|`89bbf2463307fe798a72f45b5eacbb79adfe2fba875408c51af4dc0e539ac681`|

- Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側M3原臉、灰藍瞳暖銀髮及自然偏重心站姿，露鬢頭巾、赤白裂陶珠、白布圓肩與細小釉陶穿繩、多列黑印赤陶反面、紅褐膝圍裙短褲及足袋鞋全數可見。圍裙額外窯村印紋為非核心合理轉譯；高alpha頂9px底8px偏窄但實體皆完整，深淺底無殘影。；獨審白裂紋陶片背心、赤陶珠領、棕色肘袖與紅褐圍裙、短緊褲/足袋鞋完整；五列有局部短列、窄邊未裁切，M3保持。；原PNG 1,913,105 bytes、SHA-256 `866d16a39686c99685b47ef60a9a2f144af9348ead42db1d25af09eea6d89feb`；alpha≥8邊距[248, 8, 247, 5]。住宅03,10,37（58%／50%／93%，可見高度726px、bounds=[500, 440, 753, 1166]、無越界）。
  - 實際生成提示詞：Create a SINGLE polished individual adult player avatar game outfit based directly on attached locked reference image. Absolutely preserve same face, bone structure, nose lips brows, original gray-blue eyes, skin, original base hair hue, age 18–20, anatomy, 7–7.5-head proportions, refined semi-realistic Japanese fantasy painting details, soft dimensional lighting. Change only clothes and appropriate hair arrangement, NOT a new character. Full-body mostly front-facing natural standing on truly TRANSPARENT background, no scene, no ground shadow, no aura, no UI, no text. Entire hair/headwear, fingers, feet, clothing within frame with generous safe margin 2–3% top and bottom. Relaxed naturally distinct pose, empty hands, anatomical fingers. All clothes clearly visible. Native portrait 1024x1536. Festive fantasy kiln-worker city festival clothing, NOT armor. M3 warm silver short hair partially visible under wrapped rust-white linen headband with exposed hair at temples. Terracotta bead short collar with individually cracked two-tone glazed earthenware beads. White flax linen round shoulder vest decorated with FIVE rows of SMALL thin irregular ivory crackled porcelain chips stitched onto fabric with brown leather cords through punched holes, some red terracotta reverse edges visible, scattered irregular coal-black glaze stamps. Rounded outward shoulders, brown elbow-length sleeve fabric, narrow cinched waist, rust red-brown softly wrinkled knee-length apron wrap over dark short fitted breeches, chunky woven-tie thick-soled tabi split-toe shoes. Two miniature cracked pottery bowls hung near waist knot. Keep all joints soft and free, ceramic NOT large plates or metal armor, soft natural linen volume. Pose gentle proud expression, natural weight on right leg and other hand slightly out toward hip without touching clothes.
- female：生成側F3灰藍眼原面容、淡銀紫稍高束後辮與末端瓷花，紅交繩包胸衣、白短披肩圓袖、乳白裂釉赤背小陶片黑印及陶珠護領、雙層鬱金香裙與窄褲、赤陶扣軟革靴及腰掛雙碗完整。自然別於母體的一足前站與左手外展，手腳完整，深淺底無殘留。；獨審乳白裂釉陶肩袖、赤陶珠領、紅交繩胸衣和雙層鬱金香裙內窄褲；高束後長辮末端陶花及自然側展手，F3完整。；原PNG 1,853,516 bytes、SHA-256 `d7adf7160d0e09d4fe8ba60eb863a0bc27efb674bc8e8a91e9b6ef076b002195`；alpha≥8邊距[190, 13, 286, 18]。住宅03,10,37（58%／50%／93%，可見高度727px、bounds=[494, 439, 759, 1166]、無越界）。
  - 實際生成提示詞：Create a SINGLE polished individual adult player avatar game outfit based directly on attached locked reference image. Absolutely preserve same face, bone structure, nose lips brows, original gray-blue eyes, skin, original base hair hue, age 18–20, anatomy, 7–7.5-head proportions, refined semi-realistic Japanese fantasy painting details, soft dimensional lighting. Change only clothes and appropriate hair arrangement, NOT a new character. Full-body mostly front-facing natural standing on truly TRANSPARENT background, no scene, no ground shadow, no aura, no UI, no text. Entire hair/headwear, fingers, feet, clothing within frame with generous safe margin 2–3% top and bottom. Relaxed naturally distinct pose, empty hands, anatomical fingers. All clothes clearly visible. Native portrait 1024x1536. F3 original pale silver-lavender waist-length long hair neatly formed into an elegant moderately high tied braid down BACK, with a grouping of small ivory ceramic flower pieces on the braid tail visible to one side at hip, not on forehead. Fantasy kiln city festival outfit. Red linen crossed laced bodice with integrated double-color crackled terracotta bead collar, ivory short broad puff-sleeved round shoulder shawl incorporating small thin irregular white crackle-glazed earthenware shards each actually sewn to cloth with dark leather cords through holes, coal-black irregular glaze stamps, red terracotta chip reverse edges. Waist narrow, two-layer tulip-shaped knee-below skirt full in body and tapered hem, with opaque narrow ankle-length trousers underneath, soft brown leather short boots with terracotta shoe clasps, tiny pair of cracked clay bowls at waist knot. No armor; joints free with flexible linen. Elegant natural stance with one foot forward and one empty arm slightly outward, show body and all clothes. Face and same original hair color fully clear.

## 02｜一般造型

- 正式識別ID：`outfit-21-02`
- 正式名稱：泡石拾光
- 一般／進階定位：一般・岸畔遊憩裝
- 核心設計概念：不規則蜂巢孔的透氣外層包覆實色衣身，像靠岸看晶洞的遊客
- 學院特色及世界觀關聯：白孔斜岸有白、淡紫與深褐固態泡石和自然圓孔
- 文化、文明及時代方向：現代義大利海岸度假編織
- 整體服裝輪廓：疏密網孔、低腰寬鬆
- 主要配色：淡紫、煙水藍、深褐
- 材質及服裝結構：手編棉繩、細麻、樹脂
- 男女共同辨識元素：洞口沿漸深、明確不露身體
- 男性完整造型設計：短髮自然，淡藍無領襯衫、褐色孔織背心、奶白鬆褲、褐皮編帶涼鞋
- 女性完整造型設計：側編長辮垂背，淡紫棉麻船領上衣、白孔織短圓裙罩深褐長裙、綁帶平鞋
- 髮型、頭飾、鞋靴及配件：夾耳小圈、扁圓腰包
- 特殊奇幻元素：孔內暗面為布底，不會析晶
- 母體辨識保護及生成注意事項：無帽遮髮、保持原肢體
- 與同院及跨院造型的差異化要求：01是釉陶串片的束腰短肩祭衣，03為絨、緞、漆感軟絲連續成形的圓繭珍藏；本款以透孔棉繩編織、低腰寬鬆褲裙及平涼鞋呈岸畔休閒。

- 本輪裁決及文字終驗：P3；來源 current；全校裁決：可比較歷史替案或新發現，但若無實質淨增益則保留；不因單一分類判定缺陷。三組具體理由見下方，對應同院其餘重創方向形成差異；全校終驗 B：A B：男女粗細孔織背心及裙罩完整，白孔岸有實料；雖普通海岸度假仍可作少量休憩；差異欄01舊連身工衣需校。；B B：透底孔網的度假裝好看但只是現代假日穿搭，普通可留；差異欄01採樣帆布舊稱。；C B：孔織背心短罩裙有白孔岸特色，剩餘剪裁一般；舊01連身衣描述需修。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第五批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-21-02-male-front](02/male-front.webp)|A/A|A/A|1024×1536|253,500|`e2b858e977180b45a3b74211115f7c78d1afb915773874532ba1c88c97855a24`|
|女|[outfit-21-02-female-front](02/female-front.webp)|A/A|A/A|1024×1536|286,978|`fd22b75fd7d81857449606eb084e15b258003e15e9a8f29977c5e478f91495e8`|

- Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側M3面容暖銀髮灰藍瞳、體形自然。無領淡煙藍麻衫、深褐棉繩疏密孔網背心正覆不露肉、奶白寬褲、褐皮編帶涼鞋、扁圓腰包；扣型微立領為合理視覺差。深淺底透明清晰，裸腳趾及雙手完整。；獨審淡藍無領、褐色不規則孔織背心覆實衣、奶白鬆褲與褐皮涼鞋，孔內布底清楚，M3比例穩定。；原PNG 1,823,226 bytes、SHA-256 `5978f6a85f6d256e32b5c9df74ea3849db264234afb21ac5efe4777a8145d21e`；alpha≥8邊距[259, 11, 280, 19]。住宅03,10（58%／50%／93%，可見高度727px、bounds=[510, 439, 744, 1166]、無越界）。
  - 實際生成提示詞：Create a SINGLE polished individual adult player avatar game outfit based directly on attached locked reference image. Absolutely preserve same face, bone structure, nose lips brows, original gray-blue eyes, skin, original base hair hue, age 18–20, anatomy, 7–7.5-head proportions, refined semi-realistic Japanese fantasy painting details, soft dimensional lighting. Change only clothes and appropriate hair arrangement, NOT a new character. Full-body mostly front-facing natural standing on truly TRANSPARENT background, no scene, no ground shadow, no aura, no UI, no text. Entire hair/headwear, fingers, feet, clothing within frame with generous safe margin 2–3% top and bottom. Relaxed naturally distinct pose, empty hands, anatomical fingers. All clothes clearly visible. Native portrait 1024x1536. Contemporary Italian coast resort-inspired breezy knit outfit. M3 original silver-gray naturally layered hair and original gray-blue eyes. Smoky pale blue collarless light linen shirt, over it dark cocoa-brown loose low-waisted sleeveless vest woven from hand-knotted cotton cord, visible irregular open honeycomb holes of varying diameters with darkened edges over fully opaque blue underlayer (no exposed torso). Milky ivory loose linen wide trousers, dark brown braided leather strap sandals. Tiny hoop ear clip and flat rounded hip pouch with small muted lilac accents. Airy sophisticated leisure craftsmanship, no crystals, no magic. Easy relaxed stance, one arm slightly bent elbow, free fingers clear.
- female：生成側F3原臉、淡銀紫髮側編入後落長辮、船領寬鬆淡紫編織衣，白短孔織罩裙與褐色實底長裙完整，圓腰包與綁帶平鞋清楚。深淺底透明、裸足腳趾可讀且完整。夾耳小圈不醒目但非核心。；獨審淡紫船領棉麻上衣與白短圓孔織罩覆深褐長裙、綁帶鞋及後辮，布邊、手足完整，與男共享不規則孔織工藝。；原PNG 1,963,119 bytes、SHA-256 `169d6a4f2faf233dd149a39d91fb90ff24974989f3db6d2fa3233b940b0b6470`；alpha≥8邊距[234, 18, 280, 13]。住宅03,10（58%／50%／93%，可見高度727px、bounds=[503, 439, 750, 1166]、無越界）。
  - 實際生成提示詞：Create a SINGLE polished individual adult player avatar game outfit based directly on attached locked reference image. Absolutely preserve same face, bone structure, nose lips brows, original gray-blue eyes, skin, original base hair hue, age 18–20, anatomy, 7–7.5-head proportions, refined semi-realistic Japanese fantasy painting details, soft dimensional lighting. Change only clothes and appropriate hair arrangement, NOT a new character. Full-body mostly front-facing natural standing on truly TRANSPARENT background, no scene, no ground shadow, no aura, no UI, no text. Entire hair/headwear, fingers, feet, clothing within frame with generous safe margin 2–3% top and bottom. Relaxed naturally distinct pose, empty hands, anatomical fingers. All clothes clearly visible. Native portrait 1024x1536. F3 original pale silver-lavender waist-length hair arranged as a distinctive SIDE braided hairline/crown feeding into a long single braid falling mainly down BACK, face unobscured, no hat. Contemporary Italian coastal resort hand-knitted airy vacation outfit. Muted lilac boat-neck cotton-linen top, white open irregular honeycomb cotton-cord woven short circular overskirt over an opaque deep cocoa-brown long skirt, holes in outer white net vary in density, each hole with darker shade where appropriate, not transparent body. Full visible long dark brown skirt under the white open-knit overskirt, simple wrap-tie flat sandals, delicate ear clip and flat round waist pouch. Low and relaxed silhouette. Gentle shift in body weight onto one foot, fingers relaxed and empty, subtle shoulders naturally rotated. Quiet refined coastal knit texture.

## 03｜進階造型

- 正式識別ID：`outfit-21-03`
- 正式名稱：三質已成
- 一般／進階定位：進階・坐胎工藝珍藏
- 核心設計概念：把已收束的新質地做成整件連續衣面，不將試件掛在人體一旁。光滑琥珀緞、微凸紫灰絨及細緻漆感軟織三區從肩一路相鄰至下襬，如同一顆看得到不同胎面的成熟果實；在織紋近處看出縫製及工藝，遠看是一整件優雅的圓形衣裝。
- 學院特色及世界觀關聯：一§喚質、分相及坐胎為有限實料的穩定新質地；二§山地第二副身體與白孔斜岸；故事《這個地方不要改》。
- 文化、文明及時代方向：1950年代雕塑式繭身時裝與當代異世界高級表面工藝，衣體圓潤但不腫。
- 整體服裝輪廓：柔弧肩、圓身大襬從腰腹漸向下收；整件衣的空氣量在胸、袖和近膝，鞋腳俐落，沒有一側硬殼。
- 主要配色：暖琥珀、李紫灰、深柿紅、微量奶白，不用原黑色貼身底配亮片。
- 材質及服裝結構：短絨提花、密織琥珀絲緞、微亮塗層軟絲，輕盈棉襯固定縫位。
- 男女共同辨識元素：雙襟共用連續三質弧縫從雙肩接到兩臂至近腰，下半身由光滑暖琥珀過渡到柿紅軟漆織面；三區是相鄰實縫，非掛殼及模擬液體。
- 男性完整造型設計：M3銀灰髮鬆側梳、露耳，奶白窄領，整件暗李紫圓肩及大腿中段繭身大衣，隱釦外襟柔和合攏，肩袖短絨連身漸轉成腹部琥珀緞面，襬緣深柿漆感面；內搭紫褐弧形打褶寬褲、奶茶色短筒圓頭皮鞋，腕口乾淨收束。
- 女性完整造型設計：F3銀紫髮以琥珀細絲繩整成偏側長辮後垂；奶白圓弧小領、李灰絨肩連接三分之二圓袖、琥珀緞微寬腰身整幅延至深柿紅收襬繭形裙，衣襬在小腿上段收攏而兩腳清楚分立；淡紫襪、奶白漆皮短筒圓頭鞋。
- 髮型、頭飾、鞋靴及配件：一枚細小李紫絨面包釦，髮繩之外不加容器、試管、防護帽或掛件。
- 特殊奇幻元素：顯示相變終止後的穩定表面美感，不讓衣物反應、結晶、生物化或主動放氣。
- 母體辨識保護及生成注意事項：原M3/F3眼色、髮色、體型清楚，肩袖體積屬衣而非身體；臉不遮、雙手可伸出、不過度蓬圓，女髮織辮仍及腰。
- 與同院及跨院造型的差異化要求：不同01亞麻短肩祭衣外串釉陶片，也不同02可見網孔的度假衣；本款絨肩、琥珀緞腹、漆感絲襬共同構成連續弧形繭身，於胸袖及膝上集聚布量，是坐胎工藝盛裝。

- 本輪裁決及文字終驗：P4；來源 current；全校裁決：保留真正可見的衣體特色與收藏用途，不能只為比例更換。三組具體理由見下方，對應同院其餘重創方向形成差異；全校終驗 B：A B：三質連弧繭衣以男女同圓肩收襬成品質地，個別高級但跨院鼓量群擁擠；差異欄舊01工裝。；B A：三質坐胎完整繭衣、男女輪廓及漆緞絨材清楚，與普通孔網有本質不同；差異欄01修正。；C A：短絨、緞、漆面連續弧縫為真質地，圓繭整身非外片；差異舊01須修，與15-02同類但三質撞色。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第五批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-21-03-male-front](03/male-front.webp)|A/A|A/A|1024×1536|220,988|`db0248e53b9bfe1bf8110876c19611cc6d7358a5ec7cd2fa3f732e748320b0ba`|
|女|[outfit-21-03-female-front](03/female-front.webp)|A/A|A/A|1024×1536|213,484|`66c3b6ef5c17b6ebaa3ffa5e5f842646149a9f1186a62e91f98bf6d60f88d073`|

- Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側M3暖銀灰髮原臉灰藍瞳，奶白窄領、李紫灰提花絨肩至袖、琥珀緞腹與柿紅柔漆感繭收襬由大弧拼縫實接，隱釦、紫褐弧褶褲及奶茶鞋明確。連續三質為衣體，沒有掛殼或金屬配件，與女版材質連弧配對高，透明與手足完整。；獨審暗李紫絨肩、暖琥珀緞、深柿柔漆織三區相鄰弧縫構成短繭衣，紫褐弧褶寬褲、短鞋，面目與姿態保持。；原PNG 1,722,623 bytes、SHA-256 `3a162ed78d925e54c3c240d353dea14d928b7f315b6a731a5924c66ec92dee74`；alpha≥8邊距[263, 11, 284, 25]。住宅03,10,37（58%／50%／93%，可見高度727px、bounds=[511, 439, 742, 1166]、無越界）。
  - 實際生成提示詞：Create a SINGLE polished individual adult player avatar game outfit based directly on attached locked reference image. Absolutely preserve same face, bone structure, nose lips brows, original gray-blue eyes, skin, original base hair hue, age 18–20, anatomy, 7–7.5-head proportions, refined semi-realistic Japanese fantasy painting details, soft dimensional lighting. Change only clothes and appropriate hair arrangement, NOT a new character. Full-body mostly front-facing natural standing on truly TRANSPARENT background, no scene, no ground shadow, no aura, no UI, no text. Entire hair/headwear, fingers, feet, clothing within frame with generous safe margin 2–3% top and bottom. Relaxed naturally distinct pose, empty hands, anatomical fingers. All clothes clearly visible. Native portrait 1024x1536. Advanced collectible luxury 1950s sculptural COCOON coat with original alien textile surface alchemy. M3 warm silver-grey hair lightly side-combed, exposed ears. Narrow cream collar. Actual elegant rounded shoulder plum-gray short velvet coat widening softly around chest, sleeves and torso then gathering around mid-thigh, NOT obese or padded theatrical, hidden gently closing placket. Three seamlessly adjacent material regions visibly formed by flowing curved seam from shoulder and sleeves: matte slightly raised dark plum-gray velvet jacquard upper region turns into warm smooth amber satin across belly, continues into deep persimmon-red subtly lacquer-sheen supple silk hem. A SINGLE coherent round tailored cocoon coat, no appliqué hard shells, jewelry, vessels, tubes or crystals. Purple-brown curved-pleat wide trouser, milk-tea round-toe ankle leather shoes, clean tapered cuffs. Delicately visible tiny plum velvet covered clasp. Refined poised stance naturally slightly angled shoulders, arms clear of coat. Rich sophisticated textile couture, no glowing or reaction.
- female：生成側F3臉髮瞳體形穩定，琥珀絲繩側後編長辮。奶白圓弧領、紫灰絨肩與圓袖、琥珀緞斜弧貼接、深柿紅柔漆感收襬繭裙（實際偏膝下至小腿上段），淡紫絲襪奶白圓頭鞋。三種連續不同質地非掛片，原生透明清楚，手足無裁切。；獨審李紫絨肩、琥珀緞微寬腰和柿紅漆感收襬繭裙連續工藝，淡紫襪奶白鞋及琥珀側後長辮；男女同三質概念而各自剪裁。；原PNG 1,671,161 bytes、SHA-256 `562e1c8ba7915e1a2491f611fbdc5d1117e15e5a666558ed185d841113406111`；alpha≥8邊距[270, 18, 284, 23]。住宅03,10,37（58%／50%／93%，可見高度728px、bounds=[513, 438, 742, 1166]、無越界）。
  - 實際生成提示詞：Create a SINGLE polished individual adult player avatar game outfit based directly on attached locked reference image. Absolutely preserve same face, bone structure, nose lips brows, original gray-blue eyes, skin, original base hair hue, age 18–20, anatomy, 7–7.5-head proportions, refined semi-realistic Japanese fantasy painting details, soft dimensional lighting. Change only clothes and appropriate hair arrangement, NOT a new character. Full-body mostly front-facing natural standing on truly TRANSPARENT background, no scene, no ground shadow, no aura, no UI, no text. Entire hair/headwear, fingers, feet, clothing within frame with generous safe margin 2–3% top and bottom. Relaxed naturally distinct pose, empty hands, anatomical fingers. All clothes clearly visible. Native portrait 1024x1536. Advanced collectible 1950s sculptural cocoon couture in fantasy alchemy sophisticated 3-material crafting. F3 pale silver-violet long hair arranged as a partial side braid and long rear braid tied with thin warm amber silk cord, original waist length and original face. SMALL creamy round collar. Three-dimensional graceful round plum-gray velvet jacquard shoulders connected to two-thirds length rounded sleeves, transitioning smoothly through broad amber satin waist/body down to deep persimmon-red subtly lacquer-sheen supple silk cocoon skirt gathered inward at upper calf; both shoes and lower legs separated visible. A SINGLE continuous garment with three CURVING adjacent seams, silk surface amber center contrasted with matte raised plum-velvet and lustrous persimmon lower edge; round not bulbous costume, no hard shell or side accessory, no metal, tube, jewelry or decorative burden. Pale lilac stockings, creamy rounded patent leather ankle shoes, tiny plum velvet covered button. Natural artistic elegance, asymmetrical graceful stand one knee relaxed and hands gently clear of rounded silhouette. No magic, no glowing.


## 生成者原始紀錄

# 21鍊金學院第五批生成者實際紀錄

六個獨立ImageGen請求同時送出，直接參考各性別正式母體無損解碼PNG，實看母體。六張候選原圖及深淺底皆逐一實看，原生1024×1536 RGBA，未調色、裁切或轉檔。初生A5/B1，終A5/B1，局修0，重製0，工具失敗0。開始2026-12-26T05:34:28.462Z，自檢完成2026-12-26T05:41:16.648444+00:00；各圖工具回傳時間如下。

01陶釉縫片窯民祭服／膝裙褲；02不規則棉麻孔網覆實布海岸休憩；03三質絨、緞、漆感絲連續弧縫構成圓繭衣體。封版三款女皆指定後編辮，透過01稍高束後辮、02髮線側編入低後辮、03鬆側低辮琥珀繩形成自然差異；01女及男站姿手部適度不同，02男微重心，03自然正面。01男頂底安全邊距略窄但實體完整。

## 01-male

- 自評 B/B；回傳 2026-12-26T05:38:00.894Z；實際看圖時間 2026-12-26T05:38:16.059Z
- M3原臉、灰藍瞳暖銀髮及自然偏重心站姿，露鬢頭巾、赤白裂陶珠、白布圓肩與細小釉陶穿繩、多列黑印赤陶反面、紅褐膝圍裙短褲及足袋鞋全數可見。圍裙額外窯村印紋為非核心合理轉譯；高alpha頂9px底8px偏窄但實體皆完整，深淺底無殘影。
- 實際提示詞：

Create a SINGLE polished individual adult player avatar game outfit based directly on attached locked reference image. Absolutely preserve same face, bone structure, nose lips brows, original gray-blue eyes, skin, original base hair hue, age 18–20, anatomy, 7–7.5-head proportions, refined semi-realistic Japanese fantasy painting details, soft dimensional lighting. Change only clothes and appropriate hair arrangement, NOT a new character. Full-body mostly front-facing natural standing on truly TRANSPARENT background, no scene, no ground shadow, no aura, no UI, no text. Entire hair/headwear, fingers, feet, clothing within frame with generous safe margin 2–3% top and bottom. Relaxed naturally distinct pose, empty hands, anatomical fingers. All clothes clearly visible. Native portrait 1024x1536. Festive fantasy kiln-worker city festival clothing, NOT armor. M3 warm silver short hair partially visible under wrapped rust-white linen headband with exposed hair at temples. Terracotta bead short collar with individually cracked two-tone glazed earthenware beads. White flax linen round shoulder vest decorated with FIVE rows of SMALL thin irregular ivory crackled porcelain chips stitched onto fabric with brown leather cords through punched holes, some red terracotta reverse edges visible, scattered irregular coal-black glaze stamps. Rounded outward shoulders, brown elbow-length sleeve fabric, narrow cinched waist, rust red-brown softly wrinkled knee-length apron wrap over dark short fitted breeches, chunky woven-tie thick-soled tabi split-toe shoes. Two miniature cracked pottery bowls hung near waist knot. Keep all joints soft and free, ceramic NOT large plates or metal armor, soft natural linen volume. Pose gentle proud expression, natural weight on right leg and other hand slightly out toward hip without touching clothes.

## 01-female

- 自評 A/A；回傳 2026-12-26T05:40:54.756Z；實際看圖時間 2026-12-26T05:41:16.489Z
- F3灰藍眼原面容、淡銀紫稍高束後辮與末端瓷花，紅交繩包胸衣、白短披肩圓袖、乳白裂釉赤背小陶片黑印及陶珠護領、雙層鬱金香裙與窄褲、赤陶扣軟革靴及腰掛雙碗完整。自然別於母體的一足前站與左手外展，手腳完整，深淺底無殘留。
- 實際提示詞：

Create a SINGLE polished individual adult player avatar game outfit based directly on attached locked reference image. Absolutely preserve same face, bone structure, nose lips brows, original gray-blue eyes, skin, original base hair hue, age 18–20, anatomy, 7–7.5-head proportions, refined semi-realistic Japanese fantasy painting details, soft dimensional lighting. Change only clothes and appropriate hair arrangement, NOT a new character. Full-body mostly front-facing natural standing on truly TRANSPARENT background, no scene, no ground shadow, no aura, no UI, no text. Entire hair/headwear, fingers, feet, clothing within frame with generous safe margin 2–3% top and bottom. Relaxed naturally distinct pose, empty hands, anatomical fingers. All clothes clearly visible. Native portrait 1024x1536. F3 original pale silver-lavender waist-length long hair neatly formed into an elegant moderately high tied braid down BACK, with a grouping of small ivory ceramic flower pieces on the braid tail visible to one side at hip, not on forehead. Fantasy kiln city festival outfit. Red linen crossed laced bodice with integrated double-color crackled terracotta bead collar, ivory short broad puff-sleeved round shoulder shawl incorporating small thin irregular white crackle-glazed earthenware shards each actually sewn to cloth with dark leather cords through holes, coal-black irregular glaze stamps, red terracotta chip reverse edges. Waist narrow, two-layer tulip-shaped knee-below skirt full in body and tapered hem, with opaque narrow ankle-length trousers underneath, soft brown leather short boots with terracotta shoe clasps, tiny pair of cracked clay bowls at waist knot. No armor; joints free with flexible linen. Elegant natural stance with one foot forward and one empty arm slightly outward, show body and all clothes. Face and same original hair color fully clear.

## 02-male

- 自評 A/A；回傳 2026-12-26T05:39:03.151Z；實際看圖時間 2026-12-26T05:39:19.610Z
- M3面容暖銀髮灰藍瞳、體形自然。無領淡煙藍麻衫、深褐棉繩疏密孔網背心正覆不露肉、奶白寬褲、褐皮編帶涼鞋、扁圓腰包；扣型微立領為合理視覺差。深淺底透明清晰，裸腳趾及雙手完整。
- 實際提示詞：

Create a SINGLE polished individual adult player avatar game outfit based directly on attached locked reference image. Absolutely preserve same face, bone structure, nose lips brows, original gray-blue eyes, skin, original base hair hue, age 18–20, anatomy, 7–7.5-head proportions, refined semi-realistic Japanese fantasy painting details, soft dimensional lighting. Change only clothes and appropriate hair arrangement, NOT a new character. Full-body mostly front-facing natural standing on truly TRANSPARENT background, no scene, no ground shadow, no aura, no UI, no text. Entire hair/headwear, fingers, feet, clothing within frame with generous safe margin 2–3% top and bottom. Relaxed naturally distinct pose, empty hands, anatomical fingers. All clothes clearly visible. Native portrait 1024x1536. Contemporary Italian coast resort-inspired breezy knit outfit. M3 original silver-gray naturally layered hair and original gray-blue eyes. Smoky pale blue collarless light linen shirt, over it dark cocoa-brown loose low-waisted sleeveless vest woven from hand-knotted cotton cord, visible irregular open honeycomb holes of varying diameters with darkened edges over fully opaque blue underlayer (no exposed torso). Milky ivory loose linen wide trousers, dark brown braided leather strap sandals. Tiny hoop ear clip and flat rounded hip pouch with small muted lilac accents. Airy sophisticated leisure craftsmanship, no crystals, no magic. Easy relaxed stance, one arm slightly bent elbow, free fingers clear.

## 02-female

- 自評 A/A；回傳 2026-12-26T05:35:20.900Z；實際看圖時間 2026-12-26T05:35:36.301Z
- F3原臉、淡銀紫髮側編入後落長辮、船領寬鬆淡紫編織衣，白短孔織罩裙與褐色實底長裙完整，圓腰包與綁帶平鞋清楚。深淺底透明、裸足腳趾可讀且完整。夾耳小圈不醒目但非核心。
- 實際提示詞：

Create a SINGLE polished individual adult player avatar game outfit based directly on attached locked reference image. Absolutely preserve same face, bone structure, nose lips brows, original gray-blue eyes, skin, original base hair hue, age 18–20, anatomy, 7–7.5-head proportions, refined semi-realistic Japanese fantasy painting details, soft dimensional lighting. Change only clothes and appropriate hair arrangement, NOT a new character. Full-body mostly front-facing natural standing on truly TRANSPARENT background, no scene, no ground shadow, no aura, no UI, no text. Entire hair/headwear, fingers, feet, clothing within frame with generous safe margin 2–3% top and bottom. Relaxed naturally distinct pose, empty hands, anatomical fingers. All clothes clearly visible. Native portrait 1024x1536. F3 original pale silver-lavender waist-length hair arranged as a distinctive SIDE braided hairline/crown feeding into a long single braid falling mainly down BACK, face unobscured, no hat. Contemporary Italian coastal resort hand-knitted airy vacation outfit. Muted lilac boat-neck cotton-linen top, white open irregular honeycomb cotton-cord woven short circular overskirt over an opaque deep cocoa-brown long skirt, holes in outer white net vary in density, each hole with darker shade where appropriate, not transparent body. Full visible long dark brown skirt under the white open-knit overskirt, simple wrap-tie flat sandals, delicate ear clip and flat round waist pouch. Low and relaxed silhouette. Gentle shift in body weight onto one foot, fingers relaxed and empty, subtle shoulders naturally rotated. Quiet refined coastal knit texture.

## 03-male

- 自評 A/A；回傳 2026-12-26T05:39:48.369Z；實際看圖時間 2026-12-26T05:40:03.342Z
- M3暖銀灰髮原臉灰藍瞳，奶白窄領、李紫灰提花絨肩至袖、琥珀緞腹與柿紅柔漆感繭收襬由大弧拼縫實接，隱釦、紫褐弧褶褲及奶茶鞋明確。連續三質為衣體，沒有掛殼或金屬配件，與女版材質連弧配對高，透明與手足完整。
- 實際提示詞：

Create a SINGLE polished individual adult player avatar game outfit based directly on attached locked reference image. Absolutely preserve same face, bone structure, nose lips brows, original gray-blue eyes, skin, original base hair hue, age 18–20, anatomy, 7–7.5-head proportions, refined semi-realistic Japanese fantasy painting details, soft dimensional lighting. Change only clothes and appropriate hair arrangement, NOT a new character. Full-body mostly front-facing natural standing on truly TRANSPARENT background, no scene, no ground shadow, no aura, no UI, no text. Entire hair/headwear, fingers, feet, clothing within frame with generous safe margin 2–3% top and bottom. Relaxed naturally distinct pose, empty hands, anatomical fingers. All clothes clearly visible. Native portrait 1024x1536. Advanced collectible luxury 1950s sculptural COCOON coat with original alien textile surface alchemy. M3 warm silver-grey hair lightly side-combed, exposed ears. Narrow cream collar. Actual elegant rounded shoulder plum-gray short velvet coat widening softly around chest, sleeves and torso then gathering around mid-thigh, NOT obese or padded theatrical, hidden gently closing placket. Three seamlessly adjacent material regions visibly formed by flowing curved seam from shoulder and sleeves: matte slightly raised dark plum-gray velvet jacquard upper region turns into warm smooth amber satin across belly, continues into deep persimmon-red subtly lacquer-sheen supple silk hem. A SINGLE coherent round tailored cocoon coat, no appliqué hard shells, jewelry, vessels, tubes or crystals. Purple-brown curved-pleat wide trouser, milk-tea round-toe ankle leather shoes, clean tapered cuffs. Delicately visible tiny plum velvet covered clasp. Refined poised stance naturally slightly angled shoulders, arms clear of coat. Rich sophisticated textile couture, no glowing or reaction.

## 03-female

- 自評 A/A；回傳 2026-12-26T05:36:10.601Z；實際看圖時間 2026-12-26T05:36:25.949Z
- F3臉髮瞳體形穩定，琥珀絲繩側後編長辮。奶白圓弧領、紫灰絨肩與圓袖、琥珀緞斜弧貼接、深柿紅柔漆感收襬繭裙（實際偏膝下至小腿上段），淡紫絲襪奶白圓頭鞋。三種連續不同質地非掛片，原生透明清楚，手足無裁切。
- 實際提示詞：

Create a SINGLE polished individual adult player avatar game outfit based directly on attached locked reference image. Absolutely preserve same face, bone structure, nose lips brows, original gray-blue eyes, skin, original base hair hue, age 18–20, anatomy, 7–7.5-head proportions, refined semi-realistic Japanese fantasy painting details, soft dimensional lighting. Change only clothes and appropriate hair arrangement, NOT a new character. Full-body mostly front-facing natural standing on truly TRANSPARENT background, no scene, no ground shadow, no aura, no UI, no text. Entire hair/headwear, fingers, feet, clothing within frame with generous safe margin 2–3% top and bottom. Relaxed naturally distinct pose, empty hands, anatomical fingers. All clothes clearly visible. Native portrait 1024x1536. Advanced collectible 1950s sculptural cocoon couture in fantasy alchemy sophisticated 3-material crafting. F3 pale silver-violet long hair arranged as a partial side braid and long rear braid tied with thin warm amber silk cord, original waist length and original face. SMALL creamy round collar. Three-dimensional graceful round plum-gray velvet jacquard shoulders connected to two-thirds length rounded sleeves, transitioning smoothly through broad amber satin waist/body down to deep persimmon-red subtly lacquer-sheen supple silk cocoon skirt gathered inward at upper calf; both shoes and lower legs separated visible. A SINGLE continuous garment with three CURVING adjacent seams, silk surface amber center contrasted with matte raised plum-velvet and lustrous persimmon lower edge; round not bulbous costume, no hard shell or side accessory, no metal, tube, jewelry or decorative burden. Pale lilac stockings, creamy rounded patent leather ankle shoes, tiny plum velvet covered button. Natural artistic elegance, asymmetrical graceful stand one knee relaxed and hands gently clear of rounded silhouette. No magic, no glowing.

## 獨立美術審查紀錄

主協調者非生成者，實看兩母體、NPC、設計與六張原PNG深淺底。首終A5/B1；陶片疊殼、布底孔織、連續三質繭衣三款截然不同。三款女髮原稿均辮髮，按原稿高束後辮、側編入後辮及側後辮，非強制改盤，保F3識別。
- 01 male: B，白裂紋陶片背心、赤陶珠領、棕色肘袖與紅褐圍裙、短緊褲/足袋鞋完整；五列有局部短列、窄邊未裁切，M3保持。
- 01 female: A，乳白裂釉陶肩袖、赤陶珠領、紅交繩胸衣和雙層鬱金香裙內窄褲；高束後長辮末端陶花及自然側展手，F3完整。
- 02 male: A，淡藍無領、褐色不規則孔織背心覆實衣、奶白鬆褲與褐皮涼鞋，孔內布底清楚，M3比例穩定。
- 02 female: A，淡紫船領棉麻上衣與白短圓孔織罩覆深褐長裙、綁帶鞋及後辮，布邊、手足完整，與男共享不規則孔織工藝。
- 03 male: A，暗李紫絨肩、暖琥珀緞、深柿柔漆織三區相鄰弧縫構成短繭衣，紫褐弧褶寬褲、短鞋，面目與姿態保持。
- 03 female: A，李紫絨肩、琥珀緞微寬腰和柿紅漆感收襬繭裙連續工藝，淡紫襪奶白鞋及琥珀側後長辮；男女同三質概念而各自剪裁。
## 住宅合成與正式技術驗收

主協調者實看03/10十二圖、37追加01與03男女四圖；裂陶片及珠領能在冷色背景辨識，連續三質繭衣及收襬保持原人體比例與腳底，大孔織衣覆實色布底不露皮膚。六組PNG/WebP深淺底對照無新增瑕疵，Alpha一致，16最終合成全通過，非實機。


## 院別統計

首生6、局修0、重製0、工具失敗0；初次自檢A5/B1/C0/D0、最終自檢A5/B1/C0/D0；獨立初審A5/B1/C0/D0、終審A5/B1/C0/D0。原PNG 10,946,750 bytes，WebP 1,532,230 bytes；12張基本住宅合成加4張追加，共16。生成單元實際起止2026-12-26T05:34:28.462Z～2026-12-26T05:41:16.648444+00:00，其餘時間見上述原始紀錄及整批統整。平行工作不加總為牆鐘。六張合格正式匯入；ChatGPT外部A、使用者14:01:59正式接受並結案（B保留）。
