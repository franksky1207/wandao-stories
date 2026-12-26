# 06 海洋學院｜三款造型美術規劃及生產紀錄

**第三批正式量產：06院三款6／6內部美術及技術驗收合格、正式匯入，ChatGPT外部A及使用者正式結案。** 封版名稱和核心設計不變。

來源：[唯一正式學院完整創作稿](../../../world/academies/06-海洋學院/完整創作稿.md)；[造型共同規範](../README.md)、[配置索引](../outfit-index.json)、[玩家母體](../00/README.md)及[全校橫向研究](../../../research/art/全校120款造型橫向美術研究.md)。本文件管理本院三主題設計與生產，不重複共同規則或另建平行索引。預定圖不等於可用素材；正式可用資料以[素材主表](../../manifest.json)為準。

## 01｜一般造型

- 正式識別ID：`outfit-06-01`
- 正式名稱：退潮古董旅裝
- 一般／進階定位：一般收藏
- 核心設計概念：今日走進海床明天回港，像穿著可翻到陸面或水面的古董探遊服。
- 學院特色及世界觀關聯：雙門長街、退海後的白色礁骨與鉑色蝦收藏餐盤。
- 文化、文明及時代方向：海陸商旅皮織護衣，粗細布固定疊織，腰以下無吸水落地袍。
- 整體服裝輪廓：長及膝盤領筒衣、寬低腿口
- 主要配色：珊瑚粉、海松綠、漂白亞麻
- 材質及服裝結構：油布、麻繩、磨砂陶
- 男女共同辨識元素：胸口交疊兩片大橢圓麻布襟，邊緣細密陶泡釦。
- 男性完整造型設計：短髮戴海綠貼耳翻邊帽；漂白長袖、珊瑚色及膝寬筒油衣前襟反摺露綠，兩側開縫、綠膝襪和高綁底皮草靴。
- 女性完整造型設計：長髮盤起下緣留粗辮，珊瑚布頭巾；海松翻襟長圍衣套白窄袖，短闊膝長銅綠褲、白裹腿、粉陶鞋扣高筒靴。
- 髮型、頭飾、鞋靴及配件：腰掛陶片標本盒、圓孔小匙墜
- 特殊奇幻元素：陶釉描摹海床色，無水下呼吸。
- 母體辨識保護及生成注意事項：M3暖銀灰微粉中短髮、F3淡銀紫及腰長髮整理；灰藍眼、原五官膚色比例及人類年齡不變，面部完整。
- 與同院及跨院造型的差異化要求：及膝筒形油衣、開縫寬口下身與高筒靴適於乾海床拾光；02麻布短衫裹裙褲為白旗節慶，03珠母箔密鋪魚腹長裝屬深海盛宴。

- 本輪裁決及文字終驗：P2；來源 new-A-06-01；乾海床長筒罩衣/寬口短闊褲及高靴切合潮行場合，加珊瑚粉海松綠大色面，與白旗纏裹節慶、深海盛裝都不同；全校終驗 A：A A：男女膝長翻襟油布筒衣及高綁靴、陶泡扣共享退海採集衣法，非普通戶外短衣。；B A：雙性海陸盤領油衣、翻襟及高筒靴有特定探潮職業感，陶扣不只是圖標。；C A：油衣反折橢圓襟及短寬腿、高綁靴，海陸外觀成組且不同白旗。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第三批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-06-01-male-front](01/male-front.webp)|B/B|B/B|1024×1536|301,340|`09eb6b4528ac2f93a9723ba293e892f288859d5f15a1e74d5ad4d61f495708ce`|
|女|[outfit-06-01-female-front](01/female-front.webp)|B/B|A/A|1024×1536|261,236|`78b14a46456f299ae7e7915316303aa84dbdf8271e50475abe392ca758205c9b`|

- 正式Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側身分及珊瑚油布、雙橢圓麻布襟陶泡扣、反摺綠內襯、綠襪皮靴、陶片包小匙均辨識；帽頂高alpha距邊6px低alpha觸邊，實際帽頂完整非裁切，深淺均無背景殘留；右手近腰合情境。；獨審暖銀灰微粉短髮、灰藍眼、鼻顎及年齡與M3相容，珊瑚及膝油衣、海綠翻襟帽、麻布交疊及陶釦、長靴、標本袋完整；一手近腰、重心微斜。帽頂近邊，alpha≥32仍距4px且實看輪廓完整；B輕微安全邊距。；原PNG 2,036,931 bytes、SHA-256 `53a8b6484d224710a1129070c460fbfe8a25d97da98fc1c8f71ba14c610994bb`；alpha≥8邊距[252, 0, 268, 21]。住宅03,10（58%／50%／93%，可見高度727px、bounds=[506, 439, 749, 1166]、無越界）。
  - 實際生成提示詞：Use case: identity-preserve. Produce one professional isolated transparent PNG character outfit sprite for WanDao Academy; directly reference supplied official base as identity/body/face/style anchor, not previous outfits. Refined semi-realistic Japanese fantasy illustration, controlled natural soft lighting, subtle painted texture, anatomically convincing. Full body frontal near-front stance (same proportional 7–7.5 head human young adult age 18–20), direct head and facial identity: gray-blue eyes, original skin, hair shade and face structure, easy recognition and relaxed gentle smile. No extra person, weapon, text, shadows, scene, aura or surrounding objects. Real alpha transparency, not painted background or checkerboard. All hair, headpiece, arms, hands, fingers, hem, shoes entirely visible with ample clear safe margins top/bottom and sides (at least 2% canvas long side), native full body portrait. Hands relaxed and physically plausible, clothes and facial features crisp. Change outfit and naturally chosen pose/hair only, do not change identity, do not copy base garment.
Costume: Low-tide antique expedition clothing, ocean-land merchant traveler, exceptionally detailed artisanal coarse and fine fabric interwoven. Coral-pink knee-length cylindrical wide oilcloth outer coat, two substantial overlapping oval flax panels across chest, folded front edges reveal sea-pine green lining; tiny densely spaced matte ceramic bubble buttons along panel edges, side slits. Bleached linen long sleeves visible; sea-green close-fitting ear-cover fold brim traveling cap with recognizable warm pink-silver short bangs visible; knee-high green socks and high-lace soled leather fur boots, wide leg openings; waist hanging practical ceramic specimen pouch and small round-hole spoon charm. No trailing ground robe. Uneven relaxed weight on one leg, one hand lightly near pouch without hiding distinctive overlapping lapels.
- female：生成側F3灰藍眼銀紫髮臉及比例保留，珊瑚頭巾及粗側辮為盤髮近似轉譯，橢圓麻襟陶釦、長圍衣、銅綠闊褲、白裹腿與粉陶扣靴清楚，陶標本盒小匙保留；頭巾頂上距8px偏窄但完整，深淺底乾淨。；獨審F3灰藍瞳及淡銀紫髮與原臉一致，珊瑚布頭巾及粗編髮、海松翻襟、陶扣、膝下闊褲、裹腿鞋扣靴具海床探索辨識。頭巾完整，薄髮自然，手足可辨，男女反用主色而一致。；原PNG 1,837,840 bytes、SHA-256 `b91da77a68ec69bf60fc1958fb03843de0d83883974eaff001b927086f1ac396`；alpha≥8邊距[258, 8, 276, 19]。住宅03,10（58%／50%／93%，可見高度727px、bounds=[508, 439, 745, 1166]、無越界）。
  - 實際生成提示詞：Use case: identity-preserve. Produce one professional isolated transparent PNG character outfit sprite for WanDao Academy; directly reference supplied official base as identity/body/face/style anchor, not previous outfits. Refined semi-realistic Japanese fantasy illustration, controlled natural soft lighting, subtle painted texture, anatomically convincing. Full body frontal near-front stance (same proportional 7–7.5 head human young adult age 18–20), direct head and facial identity: gray-blue eyes, original skin, hair shade and face structure, easy recognition and relaxed gentle smile. No extra person, weapon, text, shadows, scene, aura or surrounding objects. Real alpha transparency, not painted background or checkerboard. All hair, headpiece, arms, hands, fingers, hem, shoes entirely visible with ample clear safe margins top/bottom and sides (at least 2% canvas long side), native full body portrait. Hands relaxed and physically plausible, clothes and facial features crisp. Change outfit and naturally chosen pose/hair only, do not change identity, do not copy base garment.
Costume: Low-tide antique expedition outfit. Her lavender-silver waist hair in elegant practical pinned updo with thick braid below the headwrap; coral cloth headscarf, framing clear face. Sea-pine-green turned-back lapel knee-length overcoat/long apron garment with bleached narrow long sleeves underneath and two overlapping broad oval flax lapels outlined with tiny matte ceramic bubble buttons; roomy short copper-green knee breeches; white calf wraps and high boots with pink ceramic buckles. Waist ceramic shard specimen pouch and small round-hole spoon pendant. Coral pink, sea green, bleached linen. Coarse oilcloth, flax weave, rope. Natural stance, slight hip weight shift, relaxed arms open gently away from broad lapels; no ground-length robe.

## 02｜一般造型

- 正式識別ID：`outfit-06-02`
- 正式名稱：白旗赴約
- 一般／進階定位：一般・地域節慶裝
- 核心設計概念：不是向人投降，而是走海之鄉的祖先向海升白旗的荒謬紀念
- 學院特色及世界觀關聯：一§向海投降的那一天與特色白旗風俗；二§翻山的海醜船節
- 文化、文明及時代方向：太平洋島嶼當代節慶纏裹服
- 整體服裝輪廓：單側上身織帶、圓襬裹衣
- 主要配色：純白、浪灰、珊瑚橘、墨藍
- 材質及服裝結構：麻布、棉織帶、貝釉
- 男女共同辨識元素：大片白布呈垂直旗褶，邊緣一段橘色斜紋
- 男性完整造型設計：M3露短髮、細海藍頭繩，白方領斜搭短衫配墨藍腰包布，橘色過膝短褲與棕色交帶涼鞋
- 女性完整造型設計：F3長髮高束背辮、貝白髮飾，白色交襟短上衣搭橘色寬腰及小腿長裹裙，露白襪與灰藍繫帶鞋
- 髮型、頭飾、鞋靴及配件：圓釉腰扣、短麻編項鏈，沒有旗桿
- 特殊奇幻元素：旗形布片固定，非海水操縱與節日開啟
- 母體辨識保護及生成注意事項：臉髮與18–20歲形態保持
- 與同院及跨院造型的差異化要求：麻布白短衫、橘裹裙／短褲及柔性織帶呈現輕快白旗節慶；01拾光師為及膝油衣高靴，03銀箔黑紗魚尾長裝是深海盛裝。

- 本輪裁決及文字終驗：P4；來源 current；全校裁決：保留真正可見的衣體特色與收藏用途，不能只為比例更換。三組具體理由見下方，對應同院其餘重創方向形成差異；全校終驗 B：A A：一肩白旗褶、男斜搭短衫腰布與女交襟裹裙共同體現向海投降，太平洋繫裹有結構支持。；B A：祖先向海升白旗的布裹服，白旗褶大而清楚，男女腰圍與鞋各有變化。；C B：白旗褶布有習俗依據，男短衫短褲仍常規且女單幅裹裙較強。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第三批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-06-02-male-front](02/male-front.webp)|A/A|A/A|1024×1536|257,064|`e6b23c2cd63d9a04fd16651d89e94599c7bec384c063eb835ab30d14f1708f29`|
|女|[outfit-06-02-female-front](02/female-front.webp)|B/B|A/A|1024×1536|251,744|`4bb372fab505a522db25aef1d61f2eca1825201b3a1b9465db957e35b0c96712`|

- 正式Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側M3真臉髮瞳膚色及體型穩定，細海藍頭繩、白方領斜搭短衫白旗大褶、橘斜織紋、墨藍腰包布圓釉釦、橘過膝短褲及交帶涼鞋清楚；上身單側織帶及腰部纏裹有文化辨識度，手足無明顯瑕疵、髮頂與鞋完整；深淺底無殘留。；獨審M3灰藍瞳、暖銀灰短髮、母體鼻眉及下顎穩定；海藍頭繩、方領白短衫與大片斜搭白旗褶/橘斜紋、墨藍腰布圓釉扣、過膝橘短褲及交帶涼鞋具太平洋節慶辨識。右手扶腰布、左垂，重心微異，裸趾自然完整。；原PNG 1,803,661 bytes、SHA-256 `031ecf36f18d60f1d8eda038450245de3a895dcf6ee43c7f574e246555dec60a`；alpha≥8邊距[241, 10, 292, 24]。住宅03,10（58%／50%／93%，可見高度726px、bounds=[508, 440, 747, 1166]、無越界）。
  - 實際生成提示詞：Use case: identity-preserve. Produce one professional isolated transparent PNG character outfit sprite for WanDao Academy; directly reference supplied official base as identity/body/face/style anchor, not previous outfits. Refined semi-realistic Japanese fantasy illustration, controlled natural soft lighting, subtle painted texture, anatomically convincing. Full body frontal near-front stance (same proportional 7–7.5 head human young adult age 18–20), direct head and facial identity: gray-blue eyes, original skin, hair shade and face structure, easy recognition and relaxed gentle smile. No extra person, weapon, text, shadows, scene, aura or surrounding objects. Real alpha transparency, not painted background or checkerboard. All hair, headpiece, arms, hands, fingers, hem, shoes entirely visible with ample clear safe margins top/bottom and sides (at least 2% canvas long side), native full body portrait. Hands relaxed and physically plausible, clothes and facial features crisp. Change outfit and naturally chosen pose/hair only, do not change identity, do not copy base garment.
Costume: Pacific island inspired contemporary white-flag celebration garment (a village holiday, culturally respectful imaginary craft). White square-necked diagonal overlap short linen shirt with a substantial white fabric section forming vertical flag pleats, edge segment diagonal coral-orange woven stripes, strong asymmetry one-shoulder textile band. Ink-blue waist pouch wrap, sunset coral-orange over-knee breeches, brown cross-strap sandals. Short silver-pink hair exposed, thin sea-blue headcord; round glazed waist buckle and short woven flax necklace. Clean crisp white, wave gray, coral orange, ink blue. No flagpole, no actual flag carried. Slightly turned shoulders and one elbow loosely bent left hand lightly touching waist cloth, other open at side, clothing remains fully visible.
- female：生成側貝飾高束長辮保留F3灰藍眼及銀紫髮，白交襟短衫與橘寬腰、墨藍圓襬小腿裹裙及垂直旗皺橘斜紋形成白旗風俗，白襪灰藍繫鞋完整，雙臂及重心自然微變；辮在側上而非全背，髮頂及鞋邊餘量3/14px低alpha、9/15px高alpha，實體未切、深淺底乾淨。；獨審F3灰藍眼、淡銀紫高束貝飾粗辮與母體臉一致，交襟白短衫接大片斜緣旗褶、橘寬腰圓釉扣、浪灰墨藍小腿長裹裙、白襪灰藍繫帶鞋；單側髮辮、衣襬及手臂微張自然。雖裹裙藍灰面積較橘大，配色仍合主題且旗褶完整，無背景殘留和實質裁切。；原PNG 1,803,703 bytes、SHA-256 `7cc30005ca0134f1e13212bf6234048ad2c9e9624e2498eb1e62f413d6380171`；alpha≥8邊距[218, 3, 284, 14]。住宅03,10（58%／50%／93%，可見高度728px、bounds=[502, 438, 752, 1166]、無越界）。
  - 實際生成提示詞：Use case: identity-preserve. Produce one professional isolated transparent PNG character outfit sprite for WanDao Academy; directly reference supplied official base as identity/body/face/style anchor, not previous outfits. Refined semi-realistic Japanese fantasy illustration, controlled natural soft lighting, subtle painted texture, anatomically convincing. Full body frontal near-front stance (same proportional 7–7.5 head human young adult age 18–20), direct head and facial identity: gray-blue eyes, original skin, hair shade and face structure, easy recognition and relaxed gentle smile. No extra person, weapon, text, shadows, scene, aura or surrounding objects. Real alpha transparency, not painted background or checkerboard. All hair, headpiece, arms, hands, fingers, hem, shoes entirely visible with ample clear safe margins top/bottom and sides (at least 2% canvas long side), native full body portrait. Hands relaxed and physically plausible, clothes and facial features crisp. Change outfit and naturally chosen pose/hair only, do not change identity, do not copy base garment.
Costume: Pacific-island inspired contemporary village festival wrap outfit. F3 lavender-silver long hair gathered high into back braid with shell-white hair jewelry, clear face. White cross-lapped short upper linen top, broad substantial white vertical flag-pleated cloth section with a diagonal orange weave motif at edge, coral-orange wide waist sash and calf-length round-hem wrap skirt; white socks and gray-blue lace-up shoes. Round glaze waist clasp and short woven hemp necklace. Palette pure white, wave gray, coral orange, ink blue. No flagpole or hand prop, avoid beachwear. Natural cheerful elegant slight shoulder turn and shifted weight, one hand relaxed open a little away from side, full front garment visible.

## 03｜進階造型

- 正式識別ID：`outfit-06-03`
- 正式名稱：黑燈海的銀魚王
- 一般／進階定位：進階・深海盛裝
- 核心設計概念：夜海暗如宇宙，衣服像大型魚群掠過黑水的銀色弧幕；昂貴不靠殼，而在絲薄層反射光。
- 學院特色及世界觀關聯：一§黑燈海與深水居民衣料暗處呈圖案；巨貝熄光、巨魚腹面銀鏡。
- 文化、文明及時代方向：原創深海王庭織造，薄膜片切成小羽片疊縫於針織網內，寬幅緞紗以珠結束形。
- 整體服裝輪廓：男上闊下魚尾剪裁但兩真腿外露，女下大波幅上窄，像巨銀腹。
- 主要配色：墨藍、魚銀、孔雀青、赤珊瑚
- 材質及服裝結構：薄珠母箔、鏡絲、黑紗、絲絨
- 男女共同辨識元素：數百柔軟銀羽片覆全身形成反向波紋，黑底夾絲紗層。
- 男性完整造型設計：露髮的黑銀半冠、青珊瑚耳墜；高立領黑緞貼身長衣，前胸密織銀片，雙臂寬柔弧袖，腰以下向兩側收成魚尾形外襬留中央褲腿，銀線長襪與黑銀長靴。
- 女性完整造型設計：長髮細辮綴幾粒紅珠、露頸銀紐領；青黑窄胸衣、銀箔全長密鋪裙從膝向外翻成巨大柔紗弧浪，兩腕流蘇垂至手旁，裙前開衩露赤珊瑚襪及青銀鞋。
- 髮型、頭飾、鞋靴及配件：黑珠短鏈、紅珊瑚戒，無頭側魚鰭。
- 特殊奇幻元素：銀片有固定反光，暗處可見亮繡不是真生物。
- 母體辨識保護及生成注意事項：M3/F3真臉髮瞳膚原形，無魚尾器官。
- 與同院及跨院造型的差異化要求：薄珠母箔與鏡絲密鋪男魚尾長衣／女巨幅裙浪，以銀腹剪影呈深海盛裝；01長筒油衣為拾光，02麻布短襟裹衣為白旗節慶。

- 本輪裁決及文字終驗：P2；來源 new-B-06-03；由螺殼貼腰改成完整水下王庭銀魚波浪外觀，珍珠材料及戲劇性視覺體量；不畫真魚身或自帶深海能力，與本院潮行衣、白旗節衣分流；全校終驗 A：A A：男女銀羽片全身波紋、魚尾外襬與銀腹波裙保留真腿，薄膜層織非局部腰骨，典藏有魅力。；B A：雙版黑水銀羽密紋和魚尾式布幅兼具異界王庭珍藏與完整人腿。；C A：密縫銀羽反波紋、男魚尾衣片女膝翻波浪裙，無真魚尾。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第三批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-06-03-male-front](03/male-front.webp)|A/A|A/A|1024×1536|380,664|`31419b13ba41815399f159a0d6b05d68c69c32135c3363c10e546655e518efd7`|
|女|[outfit-06-03-female-front](03/female-front.webp)|B/B|A/A|1082×1454|512,118|`b0009aa586aebcb0d394396aa1d9ddfd5624a0f8e049d83f63ba3bad33af4be9`|

- 正式Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側M3實臉微粉銀灰髮、灰藍眼與身形優良，黑銀半冠及珊瑚珠、黑緞立領、珠母銀羽密鋪反向波紋、弧袖及魚尾剪裁前開雙腿、銀線襪黑銀靴皆可見；材料反光非發光、無新增能力及魚尾器官，衣袖極具辨識度。冠頂低alpha距4px、高alpha15px實體完整未切，深淺底透明邊乾淨。；獨審M3暖銀灰短髮、藍灰瞳與鼻顎穩定，露髮黑銀小冠、立高領、遍覆柔軟銀羽反波紋及雙側弧袖、魚尾剪外襬露中央兩真腿、靴足完整；透紗尾翼似布而非生理魚鰭，銀羽同女版巨大波裙呼應，珍藏價值明確。；原PNG 2,194,496 bytes、SHA-256 `c6c96a1d2e9dcb07afc33b67d7e3f5cf0a3d1b0e52bd3089aaa4531aa2db35b6`；alpha≥8邊距[160, 4, 178, 22]。住宅03,10,37（58%／50%／93%，可見高度728px、bounds=[461, 438, 792, 1166]、無越界）。
  - 實際生成提示詞：Use case: identity-preserve. Produce one professional isolated transparent PNG character outfit sprite for WanDao Academy; directly reference supplied official base as identity/body/face/style anchor, not previous outfits. Refined semi-realistic Japanese fantasy illustration, controlled natural soft lighting, subtle painted texture, anatomically convincing. Full body frontal near-front stance (same proportional 7–7.5 head human young adult age 18–20), direct head and facial identity: gray-blue eyes, original skin, hair shade and face structure, easy recognition and relaxed gentle smile. No extra person, weapon, text, shadows, scene, aura or surrounding objects. Real alpha transparency, not painted background or checkerboard. All hair, headpiece, arms, hands, fingers, hem, shoes entirely visible with ample clear safe margins top/bottom and sides (at least 2% canvas long side), native full body portrait. Hands relaxed and physically plausible, clothes and facial features crisp. Change outfit and naturally chosen pose/hair only, do not change identity, do not copy base garment.
Costume: Advanced collectible abyssal silver-fish court clothing: night ocean silver shoals, original underwater royal weaving craft, NOT conventional medieval cloak or layered long robe; hundreds of slender pliable pearl-mother foil feather-shaped silver tiles sewn in knit mesh forming reverse wave-scale iridescence across full body. Black-silver half crown leaving recognizable warm silver-pink hair exposed, peacock coral earrings, high stand collar close-fitting black silk long garment, chest densely tiled in soft fish-silver scales, broad supple curved sleeves like billowing underwater fins. Waist-down two sweeping sideways tapered fish-tail-cut textile hems frame both visible separate real human trouser legs; silver-thread long socks and black-silver long boots. No actual fish tail or gills; dark navy-black, fish silver, peacock teal, subtle red coral; black gauze and velvet layers only to support mesh weave, not generic capes. Short black pearl necklace and restrained red coral ring, no glowing effects. Natural confident court pose slight shoulder rotation, arms relaxed gently separated to reveal curved sleeves and cut.
- female：生成側深海銀腹裙從膝部向外展成柔紗弧浪，密織反向波紋銀羽片、墨青窄上衣、真雙腿赤珊瑚襪青銀鞋、雙腕流蘇均忠實；銀紫長髮細辮紅珠披背，姿勢自然外伸左手。高alpha左右安全邊僅6/7px而裙身完整，深淺底實看無殘留，原像素手腕細節亦清楚；需追加寬裙住宅驗收。；獨審F3淡銀紫長髮細辮紅珠、灰藍眼、原臉辨識非常強；青黑窄胸衣、全裙銀羽波紋、銀紗裙從膝翻大波浪、腕垂流蘇、紅襪開衩及青銀鞋，完全保留真人腿與深海王庭工藝；手臂微張有自然姿態，真透明紗可辨。裙寬1075px，安全邊距很窄但兩側輪廓完整未切，住宅須按人物實體高度看越界。；原PNG 2,032,895 bytes、SHA-256 `e741d1db42a4e5d69dadbc2e97958d56ae04aea48f8dfe16906e28783fd8f6b8`；alpha≥8邊距[2, 9, 5, 43]。住宅03,10,16,37（58%／50%／93%，可見高度727px、bounds=[348, 439, 907, 1166]、無越界）。
  - 實際生成提示詞：Use case: identity-preserve. Produce one professional isolated transparent PNG character outfit sprite for WanDao Academy; directly reference supplied official base as identity/body/face/style anchor, not previous outfits. Refined semi-realistic Japanese fantasy illustration, controlled natural soft lighting, subtle painted texture, anatomically convincing. Full body frontal near-front stance (same proportional 7–7.5 head human young adult age 18–20), direct head and facial identity: gray-blue eyes, original skin, hair shade and face structure, easy recognition and relaxed gentle smile. No extra person, weapon, text, shadows, scene, aura or surrounding objects. Real alpha transparency, not painted background or checkerboard. All hair, headpiece, arms, hands, fingers, hem, shoes entirely visible with ample clear safe margins top/bottom and sides (at least 2% canvas long side), native full body portrait. Hands relaxed and physically plausible, clothes and facial features crisp. Change outfit and naturally chosen pose/hair only, do not change identity, do not copy base garment.
Costume: Advanced collectible abyssal silver-fish royal court original fantasy weaving. F3 lavender-silver long hair refined slender braided sections with tiny red beads, back hair naturally flowing behind shoulders, face/neck clear. Bare neck with silver button collar/choker, peacock teal-black slim fitted bodice; pearl-mother thin metallic silk feather-shaped tiles densely stitched over entire floor-length skirt making interlocked reversed silver wave patterns across body, dark woven mesh and mirror thread. Skirt dramatically overturns outward from knees into vast soft gauze silver arc wave like huge gleaming silver fish belly; front opening clearly reveals red coral stockings and peacock-green silver shoes with both human feet in frame, not actual fish tail. Two wrists slim hanging silky tassels beside visible hands, black pearls necklace and small coral ring. Silver shards luminous by reflection only, no neon. No fish fins on head. Distinct original textile engineering, not a generic tiered ball gown or armor. Subtle elegant weight shift with one relaxed hand out slightly to show tassels and skirt structure. Add generous side and bottom transparent margin for wide arc silhouette.


## 生成者原始紀錄

# 06 海洋學院｜第七階段第三批生成側獨立紀錄

直接讀取正式06院封版README、正式母體00 README、共同SOP與母體圖；M3/F3各自解碼為PNG，六次獨立ImageGen直接參考，不串接造型。六獨立請求於同一工作單元同時發送，工具陸續返回；原圖逐張實看及深淺底雙視、髮／手足細節與Alpha範圍輔助檢查。

首發6次，A2/B4，C0/D0，局修0次，重製0次，工具失敗0次。起始六請求發出 2026-12-26T04:38:36.941Z，自檢完成 2026-12-26T04:43:24.173932+00:00，實際牆鐘非平行加總。

## 01 male

初／終自檢：B/B。身分及珊瑚油布、雙橢圓麻布襟陶泡扣、反摺綠內襯、綠襪皮靴、陶片包小匙均辨識；帽頂高alpha距邊6px低alpha觸邊，實際帽頂完整非裁切，深淺均無背景殘留；右手近腰合情境。

實際提示詞：Use case: identity-preserve. Produce one professional isolated transparent PNG character outfit sprite for WanDao Academy; directly reference supplied official base as identity/body/face/style anchor, not previous outfits. Refined semi-realistic Japanese fantasy illustration, controlled natural soft lighting, subtle painted texture, anatomically convincing. Full body frontal near-front stance (same proportional 7–7.5 head human young adult age 18–20), direct head and facial identity: gray-blue eyes, original skin, hair shade and face structure, easy recognition and relaxed gentle smile. No extra person, weapon, text, shadows, scene, aura or surrounding objects. Real alpha transparency, not painted background or checkerboard. All hair, headpiece, arms, hands, fingers, hem, shoes entirely visible with ample clear safe margins top/bottom and sides (at least 2% canvas long side), native full body portrait. Hands relaxed and physically plausible, clothes and facial features crisp. Change outfit and naturally chosen pose/hair only, do not change identity, do not copy base garment.
Costume: Low-tide antique expedition clothing, ocean-land merchant traveler, exceptionally detailed artisanal coarse and fine fabric interwoven. Coral-pink knee-length cylindrical wide oilcloth outer coat, two substantial overlapping oval flax panels across chest, folded front edges reveal sea-pine green lining; tiny densely spaced matte ceramic bubble buttons along panel edges, side slits. Bleached linen long sleeves visible; sea-green close-fitting ear-cover fold brim traveling cap with recognizable warm pink-silver short bangs visible; knee-high green socks and high-lace soled leather fur boots, wide leg openings; waist hanging practical ceramic specimen pouch and small round-hole spoon charm. No trailing ground robe. Uneven relaxed weight on one leg, one hand lightly near pouch without hiding distinctive overlapping lapels.

## 01 female

初／終自檢：B/B。F3灰藍眼銀紫髮臉及比例保留，珊瑚頭巾及粗側辮為盤髮近似轉譯，橢圓麻襟陶釦、長圍衣、銅綠闊褲、白裹腿與粉陶扣靴清楚，陶標本盒小匙保留；頭巾頂上距8px偏窄但完整，深淺底乾淨。

實際提示詞：Use case: identity-preserve. Produce one professional isolated transparent PNG character outfit sprite for WanDao Academy; directly reference supplied official base as identity/body/face/style anchor, not previous outfits. Refined semi-realistic Japanese fantasy illustration, controlled natural soft lighting, subtle painted texture, anatomically convincing. Full body frontal near-front stance (same proportional 7–7.5 head human young adult age 18–20), direct head and facial identity: gray-blue eyes, original skin, hair shade and face structure, easy recognition and relaxed gentle smile. No extra person, weapon, text, shadows, scene, aura or surrounding objects. Real alpha transparency, not painted background or checkerboard. All hair, headpiece, arms, hands, fingers, hem, shoes entirely visible with ample clear safe margins top/bottom and sides (at least 2% canvas long side), native full body portrait. Hands relaxed and physically plausible, clothes and facial features crisp. Change outfit and naturally chosen pose/hair only, do not change identity, do not copy base garment.
Costume: Low-tide antique expedition outfit. Her lavender-silver waist hair in elegant practical pinned updo with thick braid below the headwrap; coral cloth headscarf, framing clear face. Sea-pine-green turned-back lapel knee-length overcoat/long apron garment with bleached narrow long sleeves underneath and two overlapping broad oval flax lapels outlined with tiny matte ceramic bubble buttons; roomy short copper-green knee breeches; white calf wraps and high boots with pink ceramic buckles. Waist ceramic shard specimen pouch and small round-hole spoon pendant. Coral pink, sea green, bleached linen. Coarse oilcloth, flax weave, rope. Natural stance, slight hip weight shift, relaxed arms open gently away from broad lapels; no ground-length robe.

## 02 male

初／終自檢：A/A。M3真臉髮瞳膚色及體型穩定，細海藍頭繩、白方領斜搭短衫白旗大褶、橘斜織紋、墨藍腰包布圓釉釦、橘過膝短褲及交帶涼鞋清楚；上身單側織帶及腰部纏裹有文化辨識度，手足無明顯瑕疵、髮頂與鞋完整；深淺底無殘留。

實際提示詞：Use case: identity-preserve. Produce one professional isolated transparent PNG character outfit sprite for WanDao Academy; directly reference supplied official base as identity/body/face/style anchor, not previous outfits. Refined semi-realistic Japanese fantasy illustration, controlled natural soft lighting, subtle painted texture, anatomically convincing. Full body frontal near-front stance (same proportional 7–7.5 head human young adult age 18–20), direct head and facial identity: gray-blue eyes, original skin, hair shade and face structure, easy recognition and relaxed gentle smile. No extra person, weapon, text, shadows, scene, aura or surrounding objects. Real alpha transparency, not painted background or checkerboard. All hair, headpiece, arms, hands, fingers, hem, shoes entirely visible with ample clear safe margins top/bottom and sides (at least 2% canvas long side), native full body portrait. Hands relaxed and physically plausible, clothes and facial features crisp. Change outfit and naturally chosen pose/hair only, do not change identity, do not copy base garment.
Costume: Pacific island inspired contemporary white-flag celebration garment (a village holiday, culturally respectful imaginary craft). White square-necked diagonal overlap short linen shirt with a substantial white fabric section forming vertical flag pleats, edge segment diagonal coral-orange woven stripes, strong asymmetry one-shoulder textile band. Ink-blue waist pouch wrap, sunset coral-orange over-knee breeches, brown cross-strap sandals. Short silver-pink hair exposed, thin sea-blue headcord; round glazed waist buckle and short woven flax necklace. Clean crisp white, wave gray, coral orange, ink blue. No flagpole, no actual flag carried. Slightly turned shoulders and one elbow loosely bent left hand lightly touching waist cloth, other open at side, clothing remains fully visible.

## 02 female

初／終自檢：B/B。貝飾高束長辮保留F3灰藍眼及銀紫髮，白交襟短衫與橘寬腰、墨藍圓襬小腿裹裙及垂直旗皺橘斜紋形成白旗風俗，白襪灰藍繫鞋完整，雙臂及重心自然微變；辮在側上而非全背，髮頂及鞋邊餘量3/14px低alpha、9/15px高alpha，實體未切、深淺底乾淨。

實際提示詞：Use case: identity-preserve. Produce one professional isolated transparent PNG character outfit sprite for WanDao Academy; directly reference supplied official base as identity/body/face/style anchor, not previous outfits. Refined semi-realistic Japanese fantasy illustration, controlled natural soft lighting, subtle painted texture, anatomically convincing. Full body frontal near-front stance (same proportional 7–7.5 head human young adult age 18–20), direct head and facial identity: gray-blue eyes, original skin, hair shade and face structure, easy recognition and relaxed gentle smile. No extra person, weapon, text, shadows, scene, aura or surrounding objects. Real alpha transparency, not painted background or checkerboard. All hair, headpiece, arms, hands, fingers, hem, shoes entirely visible with ample clear safe margins top/bottom and sides (at least 2% canvas long side), native full body portrait. Hands relaxed and physically plausible, clothes and facial features crisp. Change outfit and naturally chosen pose/hair only, do not change identity, do not copy base garment.
Costume: Pacific-island inspired contemporary village festival wrap outfit. F3 lavender-silver long hair gathered high into back braid with shell-white hair jewelry, clear face. White cross-lapped short upper linen top, broad substantial white vertical flag-pleated cloth section with a diagonal orange weave motif at edge, coral-orange wide waist sash and calf-length round-hem wrap skirt; white socks and gray-blue lace-up shoes. Round glaze waist clasp and short woven hemp necklace. Palette pure white, wave gray, coral orange, ink blue. No flagpole or hand prop, avoid beachwear. Natural cheerful elegant slight shoulder turn and shifted weight, one hand relaxed open a little away from side, full front garment visible.

## 03 male

初／終自檢：A/A。M3實臉微粉銀灰髮、灰藍眼與身形優良，黑銀半冠及珊瑚珠、黑緞立領、珠母銀羽密鋪反向波紋、弧袖及魚尾剪裁前開雙腿、銀線襪黑銀靴皆可見；材料反光非發光、無新增能力及魚尾器官，衣袖極具辨識度。冠頂低alpha距4px、高alpha15px實體完整未切，深淺底透明邊乾淨。

實際提示詞：Use case: identity-preserve. Produce one professional isolated transparent PNG character outfit sprite for WanDao Academy; directly reference supplied official base as identity/body/face/style anchor, not previous outfits. Refined semi-realistic Japanese fantasy illustration, controlled natural soft lighting, subtle painted texture, anatomically convincing. Full body frontal near-front stance (same proportional 7–7.5 head human young adult age 18–20), direct head and facial identity: gray-blue eyes, original skin, hair shade and face structure, easy recognition and relaxed gentle smile. No extra person, weapon, text, shadows, scene, aura or surrounding objects. Real alpha transparency, not painted background or checkerboard. All hair, headpiece, arms, hands, fingers, hem, shoes entirely visible with ample clear safe margins top/bottom and sides (at least 2% canvas long side), native full body portrait. Hands relaxed and physically plausible, clothes and facial features crisp. Change outfit and naturally chosen pose/hair only, do not change identity, do not copy base garment.
Costume: Advanced collectible abyssal silver-fish court clothing: night ocean silver shoals, original underwater royal weaving craft, NOT conventional medieval cloak or layered long robe; hundreds of slender pliable pearl-mother foil feather-shaped silver tiles sewn in knit mesh forming reverse wave-scale iridescence across full body. Black-silver half crown leaving recognizable warm silver-pink hair exposed, peacock coral earrings, high stand collar close-fitting black silk long garment, chest densely tiled in soft fish-silver scales, broad supple curved sleeves like billowing underwater fins. Waist-down two sweeping sideways tapered fish-tail-cut textile hems frame both visible separate real human trouser legs; silver-thread long socks and black-silver long boots. No actual fish tail or gills; dark navy-black, fish silver, peacock teal, subtle red coral; black gauze and velvet layers only to support mesh weave, not generic capes. Short black pearl necklace and restrained red coral ring, no glowing effects. Natural confident court pose slight shoulder rotation, arms relaxed gently separated to reveal curved sleeves and cut.

## 03 female

初／終自檢：B/B。深海銀腹裙從膝部向外展成柔紗弧浪，密織反向波紋銀羽片、墨青窄上衣、真雙腿赤珊瑚襪青銀鞋、雙腕流蘇均忠實；銀紫長髮細辮紅珠披背，姿勢自然外伸左手。高alpha左右安全邊僅6/7px而裙身完整，深淺底實看無殘留，原像素手腕細節亦清楚；需追加寬裙住宅驗收。

實際提示詞：Use case: identity-preserve. Produce one professional isolated transparent PNG character outfit sprite for WanDao Academy; directly reference supplied official base as identity/body/face/style anchor, not previous outfits. Refined semi-realistic Japanese fantasy illustration, controlled natural soft lighting, subtle painted texture, anatomically convincing. Full body frontal near-front stance (same proportional 7–7.5 head human young adult age 18–20), direct head and facial identity: gray-blue eyes, original skin, hair shade and face structure, easy recognition and relaxed gentle smile. No extra person, weapon, text, shadows, scene, aura or surrounding objects. Real alpha transparency, not painted background or checkerboard. All hair, headpiece, arms, hands, fingers, hem, shoes entirely visible with ample clear safe margins top/bottom and sides (at least 2% canvas long side), native full body portrait. Hands relaxed and physically plausible, clothes and facial features crisp. Change outfit and naturally chosen pose/hair only, do not change identity, do not copy base garment.
Costume: Advanced collectible abyssal silver-fish royal court original fantasy weaving. F3 lavender-silver long hair refined slender braided sections with tiny red beads, back hair naturally flowing behind shoulders, face/neck clear. Bare neck with silver button collar/choker, peacock teal-black slim fitted bodice; pearl-mother thin metallic silk feather-shaped tiles densely stitched over entire floor-length skirt making interlocked reversed silver wave patterns across body, dark woven mesh and mirror thread. Skirt dramatically overturns outward from knees into vast soft gauze silver arc wave like huge gleaming silver fish belly; front opening clearly reveals red coral stockings and peacock-green silver shoes with both human feet in frame, not actual fish tail. Two wrists slim hanging silky tassels beside visible hands, black pearls necklace and small coral ring. Silver shards luminous by reflection only, no neon. No fish fins on head. Distinct original textile engineering, not a generic tiered ball gown or armor. Subtle elegant weight shift with one relaxed hand out slightly to show tassels and skirt structure. Add generous side and bottom transparent margin for wide arc silhouette.


## 獨立美術審查紀錄

# 06院獨立實圖審查
審查者 /root/batch3_review_a（未參與生成、未讀生成側自評）。實際逐張原生PNG於深淺底全圖及必要臉/手/足細節、與正式M3/F3及代表NPC 01-01、06-02、08-02比對；六張封存比較並以封版README逐項核對。

|主題|性別|初審|終審|觀察|
|---|---|---|---|---|
|01|female|A|A|F3灰藍瞳及淡銀紫髮與原臉一致，珊瑚布頭巾及粗編髮、海松翻襟、陶扣、膝下闊褲、裹腿鞋扣靴具海床探索辨識。頭巾完整，薄髮自然，手足可辨，男女反用主色而一致。|
|01|male|B|B|暖銀灰微粉短髮、灰藍眼、鼻顎及年齡與M3相容，珊瑚及膝油衣、海綠翻襟帽、麻布交疊及陶釦、長靴、標本袋完整；一手近腰、重心微斜。帽頂近邊，alpha≥32仍距4px且實看輪廓完整；B輕微安全邊距。|
|02|female|A|A|F3灰藍眼、淡銀紫高束貝飾粗辮與母體臉一致，交襟白短衫接大片斜緣旗褶、橘寬腰圓釉扣、浪灰墨藍小腿長裹裙、白襪灰藍繫帶鞋；單側髮辮、衣襬及手臂微張自然。雖裹裙藍灰面積較橘大，配色仍合主題且旗褶完整，無背景殘留和實質裁切。|
|02|male|A|A|M3灰藍瞳、暖銀灰短髮、母體鼻眉及下顎穩定；海藍頭繩、方領白短衫與大片斜搭白旗褶/橘斜紋、墨藍腰布圓釉扣、過膝橘短褲及交帶涼鞋具太平洋節慶辨識。右手扶腰布、左垂，重心微異，裸趾自然完整。|
|03|female|A|A|F3淡銀紫長髮細辮紅珠、灰藍眼、原臉辨識非常強；青黑窄胸衣、全裙銀羽波紋、銀紗裙從膝翻大波浪、腕垂流蘇、紅襪開衩及青銀鞋，完全保留真人腿與深海王庭工藝；手臂微張有自然姿態，真透明紗可辨。裙寬1075px，安全邊距很窄但兩側輪廓完整未切，住宅須按人物實體高度看越界。|
|03|male|A|A|M3暖銀灰短髮、藍灰瞳與鼻顎穩定，露髮黑銀小冠、立高領、遍覆柔軟銀羽反波紋及雙側弧袖、魚尾剪外襬露中央兩真腿、靴足完整；透紗尾翼似布而非生理魚鰭，銀羽同女版巨大波裙呼應，珍藏價值明確。|

三組男女以翻襟陶泡扣、白旗斜緣褶、深海銀羽波紋為共通元素，男褲靴或魚尾剪短外襬、女闊膝褲/裹裙/大幅波裙各具剪裁。一般旅裝油布皮織、節慶白麻與高階密鋪珠母銀紗差異鮮明；進階男不是一般袍服，女寬裙基於特殊魚腹構造。女性布巾粗辮/貝飾高束辮/放髮細辮有整理差異，仍多側垂；男03直站，01/02一手近腰，女03單手微牽流蘇伸展，比母體略自然變化，無誇張遮衣。06-03女超寬裙按人體高度作住宅追加測試。
六圖均同意正式採用；無C/D或需補修。實景合成由主協調者另驗。
## 住宅合成與正式技術驗收

主協調者實看03淺宅、10深宅全部12圖與16（03女）、37（03男女）3張追加；女03寬銀紗波浪裙在戶外暖光及玻璃宅深藍下清楚，腳底自然且裙擺未越界，男03銀黑魚片外輪廓在深宅仍清楚。01／02白橙、橄欖與珊瑚服輪廓不混底。六圖深淺底PNG/WebP逐對實看，無可見殘色、邊緣斷裂或新增壓縮瑕疵。技術表Alpha完全相同；15張合成全通過（離線非實機）。


## 院別統計

首生6、局修0、重製0、工具失敗0；初次自檢A2/B4/C0/D0、最終自檢A2/B4/C0/D0；獨立初審A5/B1/C0/D0、終審A5/B1/C0/D0。初次生成合格率100.00%。原PNG 11,709,526 bytes，WebP 1,964,166 bytes；12張基本住宅合成加3張追加，共15。生成單元實際起止2026-12-26T04:38:36.941Z～2026-12-26T04:43:24.173932+00:00，其餘時間見上述原始紀錄與整批統整。平行工作不加總為牆鐘。六張合格正式匯入；ChatGPT外部A、使用者2026-12-26 12:56:53正式接受、不補修。


### 方案B造型改善｜06-01-female

- 候選：OpenAI ImageGen，獨立於原圖及母體直接參考。
- 新舊獨立判斷：B，保留原圖。新辮僅稍微後移並延長，依舊是單側粗辮輪廓，頭巾下未讀出環形編髮且未真正解除相似群；衣服與母體仍優良但指定改善無明確淨增益，保留原圖。
- 生成紀錄：{"id": "06-01-female", "prompt": "Precise localized edit of first reference, existing WanDao School 退潮古董旅裝 outfit sprite. Second image F3 canonical identity reference only, not clothing. Change HAIRSTYLE ONLY: retain original coral cloth headscarf unchanged, including print, volume and draped tie. Arrange the same long silver-lavender hair into a visibly rounded low loop braid under/behind the headscarf beside the rear nape, with the remaining thick braid draping at back and a visible long tail on rear side, not over chest, not cutting off length. Keep front hair wisps and F3 beautiful original face, no headscarf thickening, no new ornaments. Absolutely protect exact sea green overlapping oval lapels, white sleeves, pottery buttons, coral sash, waist pouch, spoon, green trousers, leg wraps, pink buckle boots, existing color, material, pose and hands and silhouette; no redesign. Original nuanced painterly 2D full body realistic fantasy game sprite, sharp natural details, 1024x1536 portrait native output. Genuine transparent RGBA background, no backdrop or haze, no shadows or crop; full head to toe. No text.", "start": "2026-12-26T10:38:31.568Z", "end": "2026-12-26T10:39:28.287Z", "calls": 1, "initial": 1, "repairs": 0, "regeneration": 0, "failures": 0, "self_review": "B候選：巾下後頸低環盤辮結構與長粗辮確實存在，辮移至後側露胸襟；珊瑚巾、陶扣、標本盒及腰匙、服裝保持，臉微銳、色彩稍較飽和，長尾略偏單側，請獨審判斷多樣性淨增益。"}
