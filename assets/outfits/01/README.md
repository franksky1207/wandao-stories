# 01 數學學院｜三款造型美術規劃及生產紀錄

**第七階段第一批：使用者2026-12-26 12:02:16授權。三款6／6完成內部美術及技術驗收、正式匯入；ChatGPT外部A及使用者正式接受全部3張B，2026-12-26 12:18:46正式結案，無須補修。** 封版三款名稱及核心設計不變。

來源：[唯一正式學院完整創作稿](../../../world/academies/01-數學學院/完整創作稿.md)；[造型共同規範](../README.md)、[配置索引](../outfit-index.json)、[玩家母體](../00/README.md)及[全校橫向研究](../../../research/art/全校120款造型橫向美術研究.md)。本文件管理本院三主題設計與生產，不重複共同規則或另建平行索引。預定圖不等於可用素材；正式可用資料以[素材主表](../../manifest.json)為準。

## 01｜一般造型

- 正式識別ID：`outfit-01-01`
- 正式名稱：兔王去遊行
- 一般／進階定位：一般・節慶旅行裝
- 核心設計概念：把遊行花車的色塊與裁形技術轉成可日常穿的節慶短裝，輪廓活潑而不似制服
- 學院特色及世界觀關聯：一§永不結束的大遊行與居民裁縫、空王廣場；空王兔子曾短暫加冕
- 文化、文明及時代方向：1920年代中歐巡迴表演團與運動休閒
- 整體服裝輪廓：短外套搭高腰束口下身，圓弧領與三角裁片交錯
- 主要配色：磚紅、象牙、孔雀藍，少量木色
- 材質及服裝結構：斜紋棉、霧面呢、木扣
- 男女共同辨識元素：兩側口袋的圓弧、斜接紅白裁片及一枚造型似蘿蔔的琺瑯扣
- 男性完整造型設計：M3短髮側梳，三色平頂小帽稍後戴，白襯衣、紅圓肩短夾克、藍高腰錐形長褲，白襪及厚底棕皮便鞋
- 女性完整造型設計：F3長髮束低辮，紅色半圓髮夾、藍心形領衫、白紅拼色燈籠短袖及厚布及膝褲裙，藍襪與紅棕帶扣鞋
- 髮型、頭飾、鞋靴及配件：雙方各一只花車輪形腰扣，小巧不遮手
- 特殊奇幻元素：衣料接縫的幾何圖樣視覺上彼此咬合，無相捕獲效果
- 母體辨識保護及生成注意事項：銀灰髮和銀紫長髮皆顯露，臉部不遮，原比例
- 與同院及跨院造型的差異化要求：以圓肩短夾克／燈籠袖及膝褲裙、紅白斜接棉呢色塊表現節慶旅行；02厚氈尖角拼形偏原野遠足，03絲毛藤骨透空長柱則屬結構禮服。

- 本輪裁決及文字終驗：P3；來源 current；全校裁決：可比較歷史替案或新發現，但若無實質淨增益則保留；不因單一分類判定缺陷。三組具體理由見下方，對應同院其餘重創方向形成差異；全校終驗 B：A A：男女圓肩夾克／燈籠袖褲裙完整且紅白斜裁呼應遊行，保留少數成熟復古休閒。；B B：男女圓肩短裝及花車撞色有節慶辨識，惟仍近復古套裝；可留一款活潑日常。；C B：花車車輪腰扣及斜裁紅白有趣，仍是男錐褲女褲裙的短衫日裝，收藏度弱於同院另外兩款。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 正式圖片及第一批生產紀錄

|版本|正式素材ID|正式路徑|初自檢|獨審首／終|尺寸|WebP bytes|WebP SHA-256|
|---|---|---|---|---|---|---:|---|
|男|`outfit-01-01-male-front`|[01/male-front.webp](01/male-front.webp)|B|B/B|1024×1536|222,398|`cddc4ce5b6e20b984508743afdbd1c24e5c40b5522a51a6638000b598e0a038a`|
|女|`outfit-01-01-female-front`|[01/female-front.webp](01/female-front.webp)|A|A/A|1024×1536|239,202|`b1f00757e138a8c11f83e04556bd79fafabeade4b65c423921dd6e4fbb8cd100`|

- 轉檔：原生1024×1536 RGBA PNG、Pillow 13.0.0 / libwebp 1.6.0，Q95、method6、alpha_quality100、exact=True、lossless=False；Alpha差異0像素、最大差0、原尺寸及可見bbox一致。
- male：獨審B，M3人物穩定、斜裁圓肩短衣與男女共蘿蔔／車輪扣；帽頂α≥128距頂5px，低alpha觸頂但實體完整，B可採。 原PNG 1,700,251 bytes、SHA-256 `8e1dbd9a420939946ea2eb0c6160258fe86ba4a129277210379d4448b96d4a39`；Alpha≥8邊距[273, 0, 281, 20]（左上右下）。四住宅各1張合成，58%／50%／93%，實際可見高度727px，bounds=[515, 439, 740, 1166]、無越界。
- female：獨審A，F3低辮、心領、紅白燈籠袖、及膝褲裙、藍襪紅棕鞋，與男版主題一致，手足完整。 原PNG 1,779,896 bytes、SHA-256 `3314eef0c8e2c41708d1ed42e6f3f54d58a48bfc13f6adcdfde847a35f0fe5a1`；Alpha≥8邊距[259, 17, 270, 17]（左上右下）。四住宅各1張合成，58%／50%／93%，實際可見高度727px，bounds=[507, 439, 747, 1166]、無越界。

#### 生成者原始自檢與完整提示詞

- 2026-12-26，獨立生成單元（非獨審者）。參考正式封版 M3/F3 `assets/outfits/00/male-front.webp`（SHA-256 be85e86777bbc5347957e2fc9d22201e9924d0d615e9e309ecca044598a3355d）及 `assets/outfits/00/female-front.webp`（SHA-256 348b4245de1c4e18a8707ef6e1e7d82a2193c53fb1d24148efad56302cc41f33）；Pillow 無損解碼成原生 1024×1536 RGBA PNG作直接圖像參考。兩張先實看母體，並各自用同一代ImageGen真透明請求平行生成。未串接其他造型。
- 初次生成2、局部修正0、重製0、工具失敗0。兩請求並發回傳女性37.767秒、男性74.252秒；本組生成請求牆鐘74.252秒（不是相加）。生成後各實看全圖及深淺底，核對alpha範圍／bbox，兩份候選可送獨審。
- 男初自檢B：三色平帽、可見暖銀灰髮、灰藍眼與原顎線、白襯衣紅圓肩夾克、斜接象牙裁片、弧口袋、蘿蔔扣、輪腰扣、高腰錐褲、白襪與厚底棕便鞋均落實；自然雙手與鞋完整。帽頂畫布留白較窄，alpha≥8 bbox偶達y=0（極低alpha，首行最大9），alpha≥128實質輪廓y=5起，深淺底皆無實質裁切、不需補邊重抽；此為B的個別輕微不足。
- 女初自檢A：灰藍眼、淡銀紫長髮低辮以及原笑容、骨相辨識良好，紅半圓髮夾、藍心形領、紅白燈籠袖、厚布及膝褲裙、弧袋、輪腰扣與蘿蔔扣、藍襪紅棕扣鞋完整。雙手空手自然，髮尾完整，無明顯浮色或背景殘留。額外短外衣輪廓整合心形領及燈籠袖，畫面視覺一致，仍保服裝概念。
- 男女同款配色、斜接幾何裁片、弧口袋、蘿蔔釦及車輪扣明確相容；各有完整剪裁。兩張高精緻度半寫實畫風一致。
- 原圖資訊：男 1024×1536 RGBA、1,700,251 bytes、SHA-256 `8e1dbd9a420939946ea2eb0c6160258fe86ba4a129277210379d4448b96d4a39`、alpha 0..254、≥8 bbox(273,0,743,1516)、≥128 bbox(274,5,742,1515)。女 1024×1536 RGBA、1,779,896 bytes、SHA-256 `3314eef0c8e2c41708d1ed42e6f3f54d58a48bfc13f6adcdfde847a35f0fe5a1`、alpha 0..254、≥8 bbox(259,17,754,1519)、≥128 bbox(260,18,753,1518)。
- 待主協調者安排真正獨立審查、橫向及住宅疊圖驗收；本組未轉檔或寫正式repo。
##### 男實際提示詞
Create a new single full-body front-facing transparent RGBA character costume sprite for a high-quality fantasy academy RPG. Input reference is the exact locked player character; use ONLY this image for identity, face shape, feature placement, eye color, skin, base hair color, body and head proportions, age, facial charm, original refined Japanese semi-realistic fantasy paint and detailed textile rendering. Preserve unmistakable same person. Replace complete outfit according to the following spec, not a new character. Natural relaxed upright stance, hands empty and anatomically complete visible, both shoes entirely visible, slight margin around hair/headgear, shoulders, sleeves, feet and hands, no clipping. True transparent surrounding background and spaces between limbs, no halo, floor shadow, watermark, text, base platform or other props, high quality edges. No extra character. This is a premium desirable but regular festive traveling outfit, inspired by 1920s Central-European itinerant troupe sportswear and the academy’s endless parade of geometrical parade floats. Brick-red, ivory, peacock blue, tiny hints of wood brown, tailored matte twill cotton and wool; use red-white diagonal interlocking triangular color-block seam panels, shared curved side pocket details, one small radish-shaped enamel clasp and small parade-float-wheel belt buckle; no printed numbers, no rabbit ears, magic effects or literal dragon/props. For the male: warm pale silver-gray subtly pink short side-swept hair still clearly visible beneath a tricolor flat-top cap worn slightly back; white shirt, brick-red round-shouldered short structured jacket with curved side pockets and diagonal ivory tailoring panels, peacock-blue high-waisted tapered long trousers, white socks, thick-soled brown leather loafers. Preserve the male reference original softly angular jaw, straight brows, grey-blue eyes, same calm friendly smile, warm fair skin and youthful balanced athletic lean male proportions.
##### 女實際提示詞
Create a new single full-body front-facing transparent RGBA character costume sprite for a high-quality fantasy academy RPG. Input reference is the exact locked player character; use ONLY this image for identity, face shape, feature placement, eye color, skin, base hair color, body and head proportions, age, facial charm, original refined Japanese semi-realistic fantasy paint and detailed textile rendering. Preserve unmistakable same person. Replace complete outfit according to the following spec, not a new character. Natural relaxed upright stance, hands empty and anatomically complete visible, both shoes entirely visible, slight margin around hair/headgear, shoulders, sleeves, feet and hands, no clipping. True transparent surrounding background and spaces between limbs, no halo, floor shadow, watermark, text, base platform or other props, high quality edges. No extra character. This is a premium desirable but regular festive traveling outfit, inspired by 1920s Central-European itinerant troupe sportswear and the academy’s endless parade of geometrical parade floats. Brick-red, ivory, peacock blue, tiny hints of wood brown, tailored matte twill cotton and wool; use red-white diagonal interlocking triangular color-block seam panels, shared curved side pocket details, one small radish-shaped enamel clasp and small parade-float-wheel belt buckle; no printed numbers, no rabbit ears, magic effects or literal dragon/props. For the female: pale silver-lavender waist-length hair tied in a single low braid naturally over the back/side so it is visibly long, red semicircular hair clip; peacock-blue sweetheart-neck blouse with modest neckline, red-and-ivory patchwork short puff lantern sleeves, tailored thick cloth high-waisted knee-length culottes unmistakably split wide trouser legs rather than just a skirt, blue socks, red-brown buckled shoes. Curved side pockets, red-white diagonal seam panels, small radish enamel clasp and float wheel belt buckle. Preserve the female reference original oval cheekbones/slender jaw, gentle subtle smile, grey-blue eyes, neutral fair skin and same naturally slender youthful proportions.

## 02｜一般造型

- 正式識別ID：`outfit-01-02`
- 正式名稱：拆龍遠足隊
- 一般／進階定位：一般・原野遊戲裝
- 核心設計概念：穿著像一條拆開又拼好的木片龍，能自在步行，也像旅行者帶著自己的遊戲走進原野。
- 學院特色及世界觀關聯：一§自然奇觀的白結草海、巨大白結；娛樂「拆龍」以彩木片拼裝怪物。
- 文化、文明及時代方向：幻想草原遊牧者的搓氈、搭片與包靴工法，長衣以寬布條縫成菱角，無扣帶硬框。
- 整體服裝輪廓：男上尖肩下雙尖垂襬，女裙身袋狀內收、臂外展角，像兩種不同拼法。
- 主要配色：朱砂、草金、石藍、乳白
- 材質及服裝結構：厚羊氈、鏤縫棉麻、漆木
- 男女共同辨識元素：不規則多角繡片以色塊連續至帽鞋，白色縫口留鬆散小結。
- 男性完整造型設計：灰銀髮戴開額尖角氈帽，白小立領，雙角短披衣跨肩；青藍菱形長襟至膝，兩側開縫露黃束膝褲；硃紅織襪、白角護踝翹頭鞋。
- 女性完整造型設計：長髮雙辮繞耳後落背，六角平帽；乳白低圓領、赭紅寬袖緊袖腕，拼菱袋裙從胸落及小腿，兩側縫袋呈龍腹，藍襪、黃氈尖鞋。
- 髮型、頭飾、鞋靴及配件：木片耳墜與白結胸針。
- 特殊奇幻元素：龍僅衣料拼形，無活相、捕相。
- 母體辨識保護及生成注意事項：原M3/F3五官髮瞳膚色與人體比例。
- 與同院及跨院造型的差異化要求：以厚羊氈、尖角披衣／袋狀菱拼裙及鬆白縫結呈現原野遊戲裝；01是圓肩短棉呢遊行服，03為絲毛藤骨透空禮衣。

- 本輪裁決及文字終驗：P2；來源 new-B-01-02；原野拆龍趣味融入氈衣及包靴工法，和01-01中歐花車及03構成禮衣不同區域、材料、用途；不給真活相；全校終驗 A：A A：男菱形膝襟束膝褲、女袋裙雙辮與拼氈尖鞋共同將拆龍木片化為整衣，非換色街裝。；B A：男女尖披菱袋裙像兩種木龍拼法，色片與尖鞋連續，完整且有購買趣味。；C A：厚氈菱角長衣、女袋裙及尖角鞋構成可畫的拼龍童話。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 正式圖片及第一批生產紀錄

|版本|正式素材ID|正式路徑|初自檢|獨審首／終|尺寸|WebP bytes|WebP SHA-256|
|---|---|---|---|---|---|---:|---|
|男|`outfit-01-02-male-front`|[02/male-front.webp](02/male-front.webp)|B|A/A|1024×1536|353,008|`bb0925fd3896baea95f417e9ca13e6fa88cc739da5ad3f2dfb1724192f4445ea`|
|女|`outfit-01-02-female-front`|[02/female-front.webp](02/female-front.webp)|B|B/B|1024×1536|340,458|`7105373fd2681e5487338bfb2bb4c2d852f9f23a881771ff7cf9f7514b1c0e77`|

- 轉檔：原生1024×1536 RGBA PNG、Pillow 13.0.0 / libwebp 1.6.0，Q95、method6、alpha_quality100、exact=True、lossless=False；Alpha差異0像素、最大差0、原尺寸及可見bbox一致。
- male：獨審A，M3穩定，尖氈帽、尖肩披、厚氈菱拼長襟、白結、束膝褲翹鞋，帽體完整。 原PNG 2,097,150 bytes、SHA-256 `ec2c3445daf1e3b8f0dc64f4f961c0235bec13aca99044b80cdf4a953ebf96c1`；Alpha≥8邊距[256, 5, 278, 35]（左上右下）。四住宅各1張合成，58%／50%／93%，實際可見高度727px，bounds=[508, 439, 747, 1166]、無越界。
- female：獨審B，F3雙辮、六角帽、拼菱袋裙及白結；帽頂α≥128距頂3px，低alpha觸頂但無實裁切，細繩結略密；B可採。 原PNG 2,107,057 bytes、SHA-256 `0e12d48e972cb60d28a367fd82c3526ed95568420f6cfd47227abf6c74fe0ee2`；Alpha≥8邊距[241, 0, 270, 12]（左上右下）。四住宅各1張合成，58%／50%／93%，實際可見高度728px，bounds=[505, 438, 749, 1166]、無越界。

#### 生成者原始自檢與完整提示詞

- 本單元直接以已封版 00/male-front.webp（M3 SHA-256 be85e86777bbc5347957e2fc9d22201e9924d0d615e9e309ecca044598a3355d）及 00/female-front.webp（F3 SHA-256 348b4245de1c4e18a8707ef6e1e7d82a2193c53fb1d24148efad56302cc41f33）為參考；兩圖無損解碼PNG直接各自輸入ImageGen，不串接，不改像素。
- 兩個內建 ImageGen 請求同時發出；男87秒、女46秒分別回傳；實際生成及自檢至  2026-12-26T04:05:55.011Z，從兩次請求同時發出 2026-12-26T04:03:42.315Z 算起 133 秒（牆鐘，不累加兩性回傳秒數，不包含後續獨審與匯入）。初次生成2、局修0、整圖重製0、工具失敗0。
- 男：自檢 B，保留暖銀灰短髮、灰藍瞳、原M3眉眼下頷與清峻微笑、自然原比例；雙尖肩披、長角襟、草金束膝褲、紅襪、角護踝翹頭鞋、木片耳墜與白色結飾均呈現。龍作漆木拼形概念的氈面平貼，而非活物；長襟有中央尖片與兩側尖片，不改核心輪廓。帽頂接近畫布但高於0列，α≥8 bbox [256,5,746,1501]，實看尖帽未裁；頭飾與服裝細節稍密、上邊距窄，B可送獨審。
- 女：自檢 B，保留F3淡銀紫髮、灰藍瞳、微笑及臉型，雙辮由耳後垂背、髮色可辨。六角帽、低圓領、赭紅收腕寬袖、下窄袋裙、龍腹縫袋、藍襪、金色氈尖鞋，男女同羊氈棉麻拼片、白鬆結、色塊與木扣工藝。腰間另有小菱形貼片及外袋裝飾為細節轉譯。帽最上方alpha≥8到第0列、alpha最大18，前3列alpha均<128，實看頂部輪廓完整，非帽頂裁切；但安全邊距明顯窄，B送獨審。若獨審判不可接受須另修正，不擅自加補邊。
- 實看原圖全身、深淺底各一，仔細看頭帽、兩手、雙腳及裙外輪廓；無明顯截斷、肢體錯誤、畫面文字或浮水印；兩張真RGBA 1024×1536、Alpha 0～254。男圖 2,097,150 bytes、SHA-256 ec2c3445daf1e3b8f0dc64f4f961c0235bec13aca99044b80cdf4a953ebf96c1；女圖 2,107,057 bytes、SHA-256 0e12d48e972cb60d28a367fd82c3526ed95568420f6cfd47227abf6c74fe0ee2。
- 初次自檢 A0/B2/C0/D0。生成單元未做獨立審查、正式轉檔、住宅合成或提交。兩圖母體對應保持、同題一男一女，待主協調者獨審。
##### 男實際提示詞
Identity-preserving wardrobe swap for a finished fantasy RPG player character sprite. Use the supplied official player WebP (losslessly decoded to PNG) as sole identity reference. Preserve exact facial bone structure and facial features, gray-blue eyes, the reference hairstyle color, skin tone, age 18–20, head/body proportions, natural attractive expression, refined semi-realistic Japanese fantasy illustration rendering, and a standing front-facing pose; hands empty relaxed, both hands and feet intact, full head-to-shoe silhouette with generous edge margins. Transparent PNG with real alpha, no background, no checkerboard drawn, no shadow cast on the ground, no haze, no frame or lettering. Do NOT copy the old outfit. Design name '拆龍遠足隊': whimsical fantasy grassland nomad craft, felt-cut dragon puzzle game; layered bold angular lozenges and puzzle joints, visible loose ivory-white textile seam knots, red/ochre gold/stone blue/cream contrasted, rich textured thick matte wool felt, openwork sewn cotton-linen, lacquered wooden patches, not modern ready-to-wear or military armor. Dragon exists only as a constructed textile shape, not creature, magic or floating pieces. MALE: silver gray hair visible under open-forehead angular pointed felt hat; white short standing collar; a short double-pointed shoulder cape fitted to the shoulders; angular deep stone-blue diamond-shaped long front garment to the knees with side slits revealing ochre knee-cinched trousers; vermilion woven socks and turned-up shoes with white angular ankle guards. Small lacquered wooden pendant earring and an ivory-white knot brooch. Two pointed hanging hems, thick felt geometry, coherent angular embroidery patches connecting hat to shoes. He must clearly look like the exact input male, retain reference face and natural height, shoulder width and limb lengths. Make a premium collectible wearable costume for an enthusiastic traveler, distinct from the base outfit. Preserve expressive cloth craftsmanship and believable seams.

##### 女實際提示詞
Identity-preserving wardrobe swap for a finished fantasy RPG player character sprite. Use the supplied official player WebP (losslessly decoded to PNG) as sole identity reference. Preserve exact facial bone structure and facial features, gray-blue eyes, the reference hairstyle color, skin tone, age 18–20, head/body proportions, natural attractive expression, refined semi-realistic Japanese fantasy illustration rendering, and a standing front-facing pose; hands empty relaxed, both hands and feet intact, full head-to-shoe silhouette with generous edge margins. Transparent PNG with real alpha, no background, no checkerboard drawn, no shadow cast on the ground, no haze, no frame or lettering. Do NOT copy the old outfit. Design name '拆龍遠足隊': whimsical fantasy grassland nomad craft, felt-cut dragon puzzle game; layered bold angular lozenges and puzzle joints, visible loose ivory-white textile seam knots, red/ochre gold/stone blue/cream contrasted, rich textured thick matte wool felt, openwork sewn cotton-linen, lacquered wooden patches, not modern ready-to-wear or military armor. Dragon exists only as a constructed textile shape, not creature, magic or floating pieces. FEMALE: silver-lavender waist-length hair arranged into two braids behind the ears draping down the back, preserve her same face and hair's original length; flat hexagonal felt hat, low round neckline in ivory, ochre-vermilion wide sleeves narrowing at wrist, a diamond-patched sack-like dress narrowing inward from bust to lower calf, angular arms silhouette; each side stitched pocket suggests the dragon's belly. Deep blue socks and golden-ochre pointed felt shoes. Lacquered wood chip earrings and white knot brooch. Genuine tailored nomadic thick felt design rather than a modern dress, bold angular color joins, loose white seam knots and contiguous patchwork linking hat to shoes. She must unmistakably be the reference player F3, same face and gentle expression, natural mature height and body proportions. Premium collectible, elegant whimsical hiking wear.


## 03｜進階造型

- 正式識別ID：`outfit-01-03`
- 正式名稱：不可能的晚宴
- 一般／進階定位：進階・結構裁縫典藏
- 核心設計概念：把立證宮的懸橋與反例木扣化為穿得上的空心結構；一件巧妙承力的禮衣本身就是奇觀
- 學院特色及世界觀關聯：一§立證萬物館反例木扣與彩色玻璃骨架；百洞王冠失敗展
- 文化、文明及時代方向：1920年代構成主義與未來派立體裁縫
- 整體服裝輪廓：單一高腰長柱形，兩側弧形硬邊掏空形成視覺轉折
- 主要配色：象牙白、鈷藍、珊瑚紅、石墨
- 材質及服裝結構：絲毛混紡、輕硬藤骨、彩釉纖維
- 男女共同辨識元素：胸腹兩段斜接骨線之間有透空三角窗但內層不裸露；一枚可見木扣固定交點
- 男性完整造型設計：M3利落旁分，窄項圈、白色斜肩雙層禮服背心、硬邊腰燈籠片、墨藍流線長褲、白底鈷藍尖頭鞋
- 女性完整造型設計：F3後盤長髮並留長束，軟白方領、紅藍弧形腰裙框、內層直筒長裙至腳踝，露出藍釉中跟鞋
- 髮型、頭飾、鞋靴及配件：木扣作唯一突出飾件，男女分別置胸腰
- 特殊奇幻元素：空心骨框確實連在腰與肩，不漂浮，無證明效果
- 母體辨識保護及生成注意事項：保留灰藍眼及原頷、腿長；前臉無遮擋
- 與同院及跨院造型的差異化要求：高腰長柱上的硬邊透空骨線、絲毛和彩釉呈現晚宴收藏；不沿用01棉呢短裝的遊行色塊，也不同02厚氈尖角袋形遠足服。

- 本輪裁決及文字終驗：P4；來源 current；全校裁決：保留真正可見的衣體特色與收藏用途，不能只為比例更換。三組具體理由見下方，對應同院其餘重創方向形成差異；全校終驗 B：A B：男骨腰燈籠片女弧框直裙配木扣，負空間支持立證，個別成立但仍是高訂腰架舊語彙。；B B：雙方透窗腰肩實接有結構價值，但男偏窄褲背心、女腰框正撞舊高訂樣板。；C A：硬骨跨腰肩保內襯，男燈籠腰片女弧框裙共空心結構。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 正式圖片及第一批生產紀錄

|版本|正式素材ID|正式路徑|初自檢|獨審首／終|尺寸|WebP bytes|WebP SHA-256|
|---|---|---|---|---|---|---:|---|
|男|`outfit-01-03-male-front`|[03/male-front.webp](03/male-front.webp)|B|B/B|1024×1536|216,096|`8169f0daf0190b5d8835b3ec98803e150652fe1ece1c32f1228b2890ddfe19ba`|
|女|`outfit-01-03-female-front`|[03/female-front.webp](03/female-front.webp)|A|A/A|1024×1536|309,062|`5591966e8ba5a23126b46fbabd15fe673210ea3a4075e9dea1efbae628108acf`|

- 轉檔：原生1024×1536 RGBA PNG、Pillow 13.0.0 / libwebp 1.6.0，Q95、method6、alpha_quality100、exact=True、lossless=False；Alpha差異0像素、最大差0、原尺寸及可見bbox一致。
- male：獨審B，M3穩定，斜肩禮衣、實接肩腰硬骨與木扣、腰片墨藍褲；腰骨架透空較低調、捲袖稍近初始母體，仍具收藏特色，B可採。 原PNG 1,695,898 bytes、SHA-256 `abb689455f4ca8cf230dcc2b64f7b9587b7fc3931156727ca1fcfdeb4b36197d`；Alpha≥8邊距[273, 10, 283, 18]（左上右下）。四住宅各1張合成，58%／50%／93%，實際可見高度727px，bounds=[514, 439, 740, 1166]、無越界。
- female：獨審A，F3後盤加長束、方領、紅藍實接弧框、透窗與不裸露內層直裙、木扣和中跟鞋；完整高級結構。 原PNG 2,004,527 bytes、SHA-256 `6e80c6eb91a7ad8c7dc5bb3c7d1a2f803074fe8869a086d3e3cac2334c708503`；Alpha≥8邊距[266, 12, 283, 10]（左上右下）。四住宅各1張合成，58%／50%／93%，實際可見高度727px，bounds=[513, 439, 741, 1166]、無越界。

#### 生成者原始自檢與完整提示詞

開始讀檔／準備基準參考 12:03:27 臺灣；男女各一次內建 imagegen 並行提出（回傳女 40.502 秒，男 90.779 秒，工具排隊等時間含於回傳，不相加）；首發2、局修0、整圖重製0、工具失敗0。初次自檢 A1 B1 C0 D0（男B、女A），無必要生成側修正。下列僅生成側自檢，不代替獨審。
每件直接用對應封版 WebP 無損解碼 RGBA PNG 參考（僅格式解碼，像素及 alpha 不變）：assets/outfits/00/male-front.webp / female-front.webp，未串接其他換裝圖。實看兩母體原圖，以及候選深底(#161924)與淺底(#F4F0E4)原生尺寸。男、女皆1024×1536 RGBA；max alpha 254（與原母體歷史相同非瑕疵）；原生 PNG 不調色、不裁切、不縮放、不補邊。
- 男（B）：維持 M3 暖銀灰偏微粉髮、灰藍眼、原頷線／微笑／體態；完整正面手足及鞋、無裁切或異常殘留。窄項圈、 ivory 斜接雙層禮服、珊瑚紅鈷藍骨線、內層布料襯底的三角窗、胸木扣、墨藍長褲與白底鈷藍禮鞋可辨。硬邊腰片轉譯成稍長斜尖燈籠衣片而非短弧腰燈籠片，仍保留有骨架、負空間、與肩腰實接的核心結構；小幅視覺轉譯，非重製必要。可見 bbox alpha>=8 [273,10,741,1518]，頂10、底18px，實看完整無裁切。
- 女（A）：F3 原淡銀紫、灰藍瞳及柔和微笑，後側盤髮加長束，完整手足、鞋；方領軟白、紅藍弧形藤骨與結紮、三角骨線下內襯、腰木扣、石墨／象牙直柱內裙、藍釉中跟鞋清楚，結構框延伸到裙踝形成負空間；貼身穿著仍保留女性柔和身形；無發光及漂浮構件。可見 bbox alpha>=8 [266,12,741,1526]，頂12、底10px，完整。
- 男女同題：紅藍弧骨、白與石墨／墨藍布料、木扣與負空間三角結構共享，男斜裁硬腰片、女直裙弧框各自完整；共同高階收藏感可辨。原臉、髮膚瞳與年齡比例不漂移；透明背景深、淺實看乾淨。
實際落盤 UTC 資料及原 PNG SHA256／容量：
```
abb689455f4ca8cf230dcc2b64f7b9587b7fc3931156727ca1fcfdeb4b36197d  male.png
6e80c6eb91a7ad8c7dc5bb3c7d1a2f803074fe8869a086d3e3cac2334c708503  female.png
1695898 male.png
2004527 female.png
3700425 total
2026-12-26T04:05:55.784463779Z
```
##### 男實際完整提示詞
Edit the provided official player reference image as a new collectible outfit sprite for a fantasy academy RPG. This is the EXACT SAME person; preserve their facial structure, eye shape, iris grey-blue color, natural smile, warm-neutral pale complexion, age 18–20 adult, body proportions and leg length; preserve the highly detailed hand-painted refined semi-realistic Japanese fantasy RPG rendering, realistic textile grain, soft neutral studio light and clean natural anatomy from the input. Full body facing directly forward, standing naturally with empty relaxed hands down and clear feet; full hair and both shoes entirely visible with 2–3 percent transparent clearance on all four sides. No text, watermark, object, floor shadow, halo, background scenery. TRUE TRANSPARENT alpha background. Native vertical portrait aspect. The outfit theme is "Impossible Banquet", an extraordinary 1920s Constructivist and Futurist three-dimensional architectural couture collector costume inspired by suspended bridges and stained-glass frame engineering, NOT generic modern eveningwear. Single high-waisted elongated column silhouette, hard curved ribs creating actual open negative-space triangular windows between two diagonal bone-lines at chest and belly, but modest fully covered fabric inner layer behind the window. Lightweight rigid rattan skeleton with colored enamel fibers, visibly and believably attached at shoulders and waist, not floating. Fine silk-wool textures and impeccably tailored fabric. Key palette ivory, cobalt blue, coral red, graphite. One visibly natural carved WOODEN clasp holding the diagonal structural intersection as the only striking ornament; elegant wearable sculpture, avoid excessive decoration, metallic filigree, glow, gold, weapons, capes, armor. Structural negative space should be visible and not represented merely by prints or holes in the body. Male M3 is the exact young man in the reference. Same warm silver-grey subtly pinkish hair color, now neatly side-parted, same broad-to-narrow jaw, grey-blue eyes and slender lightly athletic body. Narrow collar, ivory asymmetric double-layer formal sleeveless waistcoat over a fully covering clean ivory fitted inner shirt, visible red/cobalt lacquered diagonal rattan ribs linked at chest/waist with an actual triangular open framework, small sculptural curved hard-edged lantern-like waist panels, ink navy streamlined long trousers, white-soled cobalt pointed dress shoes. Wooden clasp at chest. The theme should have spectacular elegant constructed silhouette while retaining sophisticated game sprite character appeal.
##### 女實際完整提示詞
Edit the provided official player reference image as a new collectible outfit sprite for a fantasy academy RPG. This is the EXACT SAME person; preserve their facial structure, eye shape, iris grey-blue color, natural smile, warm-neutral pale complexion, age 18–20 adult, body proportions and leg length; preserve the highly detailed hand-painted refined semi-realistic Japanese fantasy RPG rendering, realistic textile grain, soft neutral studio light and clean natural anatomy from the input. Full body facing directly forward, standing naturally with empty relaxed hands down and clear feet; full hair and both shoes entirely visible with 2–3 percent transparent clearance on all four sides. No text, watermark, object, floor shadow, halo, background scenery. TRUE TRANSPARENT alpha background. Native vertical portrait aspect. The outfit theme is "Impossible Banquet", an extraordinary 1920s Constructivist and Futurist three-dimensional architectural couture collector costume inspired by suspended bridges and stained-glass frame engineering, NOT generic modern eveningwear. Single high-waisted elongated column silhouette, hard curved ribs creating actual open negative-space triangular windows between two diagonal bone-lines at chest and belly, but modest fully covered fabric inner layer behind the window. Lightweight rigid rattan skeleton with colored enamel fibers, visibly and believably attached at shoulders and waist, not floating. Fine silk-wool textures and impeccably tailored fabric. Key palette ivory, cobalt blue, coral red, graphite. One visibly natural carved WOODEN clasp holding the diagonal structural intersection as the only striking ornament; elegant wearable sculpture, avoid excessive decoration, metallic filigree, glow, gold, weapons, capes, armor. Structural negative space should be visible and not represented merely by prints or holes in the body. Female F3 is the exact young woman in the reference. Same pale silver-lavender long hair, grey-blue eyes, delicate oval cheekbones and tapered jaw, consistent body. Hair is gracefully arranged in an updo at back with long loose silver-lavender locks down the back on one side; face unobscured. Soft ivory square-neck top, sophisticated coral-red and cobalt-blue curved structural waist skirt frame worn over the fully covered ivory/graphite ankle-length straight column skirt. Show upper diagonal bones attached to shoulder and waist, visibly separated open triangular negative-space window over modest fabric, lacquered ribs attached into hinged waist frame. Wooden clasp at waist. Blue enamel medium-heeled shoes clearly visible beneath ankle-length hem. Keep arms relaxed and clear of skirt frame, hands anatomically natural, a wearable stunning collector evening outfit.



## 首批獨立美術及橫向實際驗收


- 12:03:53前完成共同規格、母體封版、數學院三款設計讀取及M3/F3、代表NPC實圖準備（NPC 01-01、18-01、25-02、32-01）；12:04:53前第一張圖進入審視；12:05:50前01、02兩組評級送主協調者；03最後回傳後12:06:33已實看完整六張同尺度橫向比較。以上為實際此工作單元的時鐘，不相加其他單元。
- 獨立性：不生成任何候選，不讀生成者record.md或自評；以封版正式資料及實際candidate PNG逐張原圖、深淺底、母體臉部／全身並排及Alpha的實際像素證據裁決。未使用落選母體或歷史換裝測試圖；不以加權總分抵銷必要缺陷。僅獨審，正式技術轉檔及住宅疊圖由主協調者另驗。

|正式ID|首次|最終|人物辨識、服裝、配對與透明輪廓依據|
|---|---|---|---|
|outfit-01-01-male-front|B|B|暖銀灰微粉中短髮、灰藍眼、清峻微笑、下頷及肩腿比例接近M3；三色平頂帽、紅白斜裁圓肩短夾克、圓弧袋口、藍高腰錐褲、白襪、棕厚底鞋、蘿蔔別針及車輪腰扣均實際可辨，與女版配對充分。帽頂實體alpha≥128距頂約5px，最高頂邊α9，極細半透明散點觸頂但不透明帽體完整；安全留白偏窄列B，深淺底沒有可見裁切或異常殘底。|
|outfit-01-01-female-front|A|A|F3灰藍瞳、原窄頷、自然微笑、銀紫長髮變為低辮繞背；半圓髮夾、紅白拼色燈籠袖及及膝褲裙、藍心領、圓袋、藍襪紅棕扣鞋清楚，蘿蔔與車輪精巧對應男版。完整手足，深淺底輪廓清潔。|
|outfit-01-02-male-front|A|A|M3原眉眼、銀灰髮與比例穩定；尖角氈帽、尖披肩，厚氈青藍菱形長襟、中央拼龍圖、白鬆結、漆木耳飾、黃束膝褲、硃紅襪及翹頭鞋，具原野遊戲裝的穿衣工藝。實體帽頂alpha≥128距頂6px，頂邊最高α3，完整無裁切，實看深淺底無可辨殘底。|
|outfit-01-02-female-front|B|B|F3骨相、灰藍眼與銀紫雙辮合理；六角平帽、乳白低圓領、赭紅與草金寬袖、拼菱袋裙兩側龍腹形縫袋、木片耳墜、白結胸針、藍襪黃尖鞋，與男版厚氈色片及拼龍形相容但不是改性別。帽頂實體alpha≥128距頂3px，頂邊最高α18；極低半透明觸頂、透明邊距偏窄，實看帽體完整，無須加邊或重新生成。白繩結細節略密但不構成違背原裝，符合遊戲裝收藏趣味。|
|outfit-01-03-male-front|B|B|銀灰髮、灰藍眼、原頷和手腿身形穩定；白斜肩複層禮衣、窄領、紅藍硬骨交接、木扣、兩側硬邊腰片及墨藍長褲、白底鈷藍鞋，空心骨線覆於內襯且實際連接肩腰。較女版腰裙框，男版骨架只及腰胯、兩側視覺透空低調，部分上袖近母體的捲袖，進階典藏醒目程度略弱，故B；仍有實質懸橋式結構、非單加飾件、沒有核心服裝錯誤。|
|outfit-01-03-female-front|A|A|F3銀紫長髮盤編頂部並留背後長束，灰藍瞳、原顴頷及比例無換臉或變齡；軟白方領、紅藍實接的弧形腰裙框與交叉三角結構，在長柱直裙外有實質透空而內層不裸露；木扣單一主要飾件與鈷藍中跟鞋細緻、完整。進階結構收藏特殊，深淺底可辨開窗、連接與輪廓。|

首次 A3／B3／C0／D0；最後 A3／B3／C0／D0；皆可採用，不提出必要局修或重製。B為可接受輕微不足，並非未檢查。各候選原生1024x1536 RGBA，alpha 0～254，衣料及人物真透明區正常。參考bbox≥8：01男(273,0,743,1516)，01女(259,17,754,1519)，02男(256,5,746,1501)，02女(241,0,754,1524)，03男(273,10,741,1518)，03女(266,12,741,1526)。≥8觸邊只是輔助警示，經實圖及更高Alpha閾值確認非實體裁切。不得為使bbox漂亮而任意補邊或裁切。

### 六圖橫向
- 三男性與M3原生圖一同比較，眉、鼻唇角、下頷、銀灰暖色髮與灰藍瞳、肩腿及成熟度穩定；帽飾造成實體天際高度差，不應被誤解為人物本體長高。三女性與F3分別同一面相、銀紫髮與灰藍瞳，低辮、雙辮、後盤加長束是設計差異，而非換臉。
- 01為1920中歐花車巡演休閒：圓肩／燈籠短袖、紅白斜接裁片，顯著短裝，男女由一致的車輪扣、蘿蔔針及圓袋統合。
- 02為幻想草原拼氈遊戲服：尖片披肩、袋形裙、菱拼厚氈、白結、漆木和尖頭鞋，相對01類型、結構、材質完全不同。02圖樣更繁密並不能直接等同進階品；03更高階靠骨架裁縫與穿著空間。
- 03為構成主義的懸橋式柱形禮衣：白紅藍硬邊、承力骨架、透空三角窗、單一木扣與絲毛內層構成特殊收藏價值，不靠金飾、發光或套版增飾。女版立體弧框特別鮮明，男版框片相對低調的風險如表列B；整體服裝造型仍顯著異於01與02，男女主題一致。
- 代表NPC亦為半寫實日系奇幻，有皮、布、工藝細節、自然明暗；六張的光影、布紋及五官描繪同一美術語言，衣裝文化差異合理，不要求主角模仿NPC動作或體態。沒有見到重大手足錯誤、背景殘留、浮水印或介面文字。
- 採用結論：六張候選全部可正式技術驗證；不因三張B而增加無必要生成。全校其餘39院未開工，不能推論240張全數成立。住宅疊圖與Q95原生技術驗收另記。

## 四住宅及透明技術實際見證

24張（6款×4宅）均以正式Q95 WebP使用現有npc_art.py離線合成，背景尺寸1254×1254、角色可見高度58%（727～728px）、中央50%、腳底93%（1166px），無越界。逐一實看每宅六圖；帽高造成的視覺差極小，臉部與腳底、人體肩腿高度視覺穩定，無須另調；03女雖裙框長、02女袋裙寬但完整落地，不因外輪廓縮小身體。03摺紙白舍亮室內的象牙衣較接近牆色，仍可辨骨架及外型；10夜市樓上紅磚背景與紅衣對比略弱但象牙和藍色區隔清楚；16院宅官方現名「瓦海上的黃昏」（使用者指令「瓦海小頂居」同16 ID），暖戶外有明暗對比；37海心玻璃宅冷藍海景中紅白衣及鈷藍骨框仍清晰。未強改光照、背景或圖檔；不是實機驗證。

每張實看原PNG與WebP的深色/淺色雙列原像素對照及縮圖，無可見異常色邊、不必要背景、裁切、浮水印、人體重大問題。部分低alpha散點觸頂且最大alpha254，依深淺底與α≥128實體判讀而非自動修整；1.5～2%安全邊距仍作提示，不因只差數字擅自補邊或重製。正式圖六張Alpha逐像素差異全0。第一批同時驗證帽飾與長骨框展示，不足以證明特大跨院披風或其他視角；後續仍逐院檢查。

## 本批統計與證據

- 初次ImageGen 6、局部修正0、整圖重製0、工具失敗0；生成者首自檢A2／B4／C0／D0；獨立首與終審A3／B3／C0／D0。六張首生全部採用，不為全A重製。
- 6／240張、3／120款、1／40院；普通2款4張、進階1款2張。PNG合計11,384,779 bytes；正式WebP新增1,680,224 bytes，節省85.24%；全部正式圖248張、101,289,414 bytes。原242張99,609,190 bytes及M3/F3 SHA-256完全不變。
- 12:02:16接令；12:03:53前獨審完成準備；三獨立生成單元平行、全部六張送審約12:05:55；12:06:33六圖橫向實看，12:07:13獨立報告落盤。六圖轉檔、深淺底輸出及24宅合成CLI工作牆鐘28.31秒（與獨審末段交錯，不另加算整批）；後續主協調者實看全部見證。其他細項時間依各單元實際紀錄，最終提交/讀回另以完成回報記錄。
- 私人Library證據包 `WanDao-outfit-batch01-evidence.zip`，35,183,458 bytes，SHA-256 `5739d464cdf16045a03862619d51ebb9be877f6b9093efe9ebedcf5cdc0fa0b4`；66檔ZIP通過CRC檢查，含原始PNG、正式WebP、兩張正式母體參考、生成提示詞與自檢/獨審、深淺底、24實景原尺寸JPEG見證及橫向比較。非正式組合素材，未提交Git。
- 依首批實證建立[造型量產SOP](../README.md)，第一批一次集中正式匯入及統整提交；ChatGPT外部A及使用者已正式結案，既有6張不重製或重驗；第二批另案授權。

**正式結案裁決：** 2026-12-26 12:18:46外部A、使用者接受3張B；6張初生100%合格，A3／B3／C0／D0、24張住宅合成通過，新增1,680,224 bytes。原正式圖及技術紀錄不變。


### 方案B造型改善｜01-03-male

- 候選：OpenAI ImageGen，獨立於原圖及母體直接參考。
- 新舊獨立判斷：A，採用新圖。新圖保留M3面貌、色帶、木扣、長柱高腰及鞋褲，腰側骨有立體厚度，紅藍骨交叉的三角格真正呈背景（另以鮮粉底實看）；沒有改成女版框裙，手足完整，明確淨增益。
- 生成紀錄：{"id": "01-03-male", "tool": "OpenAI ImageGen", "start": "2026-12-26T10:38:30Z", "end": "2026-12-26T10:39:10Z", "timestamp_note": "approx observed; script exact timestamps retained and updated when generation cell returns", "prompt": "Use case: identity-preserve edit for a finished fantasy game character asset. Image 1 is the ORIGINAL approved edit target and design authority; image 2 is the official character base solely for face, eye color, hair color, identity and anatomy. Retain original high-quality semi-realistic painted 2D RPG style and same facial identity, expression, age, body proportion, hands and feet, full straight-on pose. Match original palette, fabric detail, light, costume silhouette, non-target parts and exact full-height framing with some transparent margin. Do not copy base clothing, no redesign. True transparent RGBA background including gaps, no checkerboard, glow, backdrop, shadow ground, labels or watermark. Native portrait 2:3, full head-to-toe, uncropped.\nChange only waist-side lantern panels: replace opaque triangular inserts on lateral hip-to-mid-thigh extensions with true open negative-space triangles bounded by solid curved, thick ivory cane/rattan bones with coral red and cobalt blue sides, realistically attached waist and side. Some triangular openings must have actual alpha zero background visible outside the trouser silhouette, NOT dark paint or fabric inserts. Preserve long column masculine structure, waist height, ivory silk-wool diagonal vest, shoulder and chest bone lines, wood clasp, navy pants, blue shoes; do not copy a skirt.", "initial": 1, "local_edit": 0, "regeneration": 0, "tool_failure": 0, "calls": 1, "self_grade": "A", "self_review": "側腰透空三角弧骨清楚，真透明負空間；原服裝核心與完整人體保留，待獨審。"}
- 正式技術：[1024, 1536]，220908 bytes，SHA256 29c98a4fefe69b482cfc55602ab29da5a80bd13ecc377591ca1caf5aa821684f；Alpha逐像素一致，實看深淺底與住宅通過。


### 方案B造型改善｜01-03-female

- 候選：OpenAI ImageGen，獨立於原圖及母體直接參考。
- 新舊獨立判斷：A，採用新圖。低位交叉雙小環盤束、後面留長捲尾，方領和紅藍交框不再被長側髮遮，F3面貌比例和核心衣裝及骨框完整，與男版更新後仍同語彙。
- 生成紀錄：{"id": "01-03-female", "tool": "OpenAI ImageGen", "start": "2026-12-26T10:38:26.125Z", "end": "2026-12-26T10:40:54.335Z", "prompt": "Use case: identity-preserve edit for a finished fantasy game character asset. Image 1 is the ORIGINAL approved edit target and design authority; image 2 is the official character base solely for face, eye color, hair color, identity and anatomy. Retain original high-quality semi-realistic painted 2D RPG style and same facial identity, expression, age, body proportion, hands and feet, full straight-on pose. Match original palette, fabric detail, light, costume silhouette, non-target parts and exact full-height framing with some transparent margin. Do not copy base clothing, no redesign. True transparent RGBA background including gaps, no checkerboard, glow, backdrop, shadow ground, labels or watermark. Native portrait 2:3, full head-to-toe, uncropped.\nOnly change hairstyle to elegant two low interlaced oval loops of silver-lavender hair visibly tied together at nape, with a long tail descending behind her back, a small visible portion of waist-length tail peeking beside upper arm. Clearly distinguish low double loop coil from ordinary side-swept hair. Do not use hair as an architectural frame. Preserve square neckline, red/blue crossing hard frame, old straps, wood buckle, straight skirt, heels.", "inputRefs": ["01-03-female/old.png", "female-base.png"], "initial": 1, "local_edit": 0, "regeneration": 0, "tool_failure": 0, "calls": 1, "self_grade": "A", "self_review": "低雙環盤髮明確，背尾可見，原框架、方領、長裙保持。"}
- 正式技術：[1024, 1536]，284646 bytes，SHA256 29be04ca5b49d4d37b9c5819f2cfb44ce16e4c07a19b522bc85a6f961c86def5；Alpha逐像素一致，實看深淺底與住宅通過。
