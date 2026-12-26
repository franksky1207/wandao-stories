# 17 心靈學院｜三款造型美術規劃及生產紀錄

**第四批正式量產：17院三款6／6內部美術及技術驗收合格、正式匯入，ChatGPT外部A及使用者正式結案。** 封版名稱和核心設計不變。

來源：[唯一正式學院完整創作稿](../../../world/academies/17-心靈學院/完整創作稿.md)；[造型共同規範](../README.md)、[配置索引](../outfit-index.json)、[玩家母體](../00/README.md)及[全校橫向研究](../../../research/art/全校120款造型橫向美術研究.md)。本文件管理本院三主題設計與生產，不重複共同規則或另建平行索引。預定圖不等於可用素材；正式可用資料以[素材主表](../../manifest.json)為準。

## 01｜一般造型

- 正式識別ID：`outfit-17-01`
- 正式名稱：念獸替班日
- 一般／進階定位：一般・滑稽心境戲
- 核心設計概念：把想逃班的念頭做成舞台衣身的圓滾獸肚，像替班師傅來演戲
- 學院特色及世界觀關聯：上班獸麵包師、半心露臺劇場、念頭裁縫
- 文化、文明及時代方向：原創心境劇場：衣身內填絨墊、腋間垂鬆袖，身前鼓狀布兜縫入
- 整體服裝輪廓：圓鼓胴體、鬆袖、窄腳
- 主要配色：鵝黃、葡萄藍、粉杏
- 材質及服裝結構：軟絨、粗斜棉、細麻
- 男女共同辨識元素：胸腹前鼓紋像胖念獸，一條長布套固定肚形
- 男性完整造型設計：男短髮戴葡萄藍小圓帽，粉杏圓領內袖、鵝黃鼓身衣覆胸至臀，兩肘藍麻垂袋袖，腰下鬆過膝褲襪、杏圓鞋
- 女性完整造型設計：女長髮背束辮露尾，杏色短軟帽、藍肩圓領長衣外鵝黃圓肚衣包至腿根，粉杏飛燕袖，下身兩腿像小燈籠、藍布軟履
- 髮型、頭飾、鞋靴及配件：肩上縫一小麵包布塊，不手持
- 特殊奇幻元素：裝填衣料像念獸，沒有真生命
- 母體辨識保護及生成注意事項：原臉、眼髮與四肢，人形不改
- 與同院及跨院造型的差異化要求：鵝黃軟絨鼓身、鬆袋袖與小燈籠褲襪表現滑稽心境戲；02精紡羊毛直身針織偏安靜散步，03提花錦與薄紗長波裾為祭典。

- 本輪裁決及文字終驗：P1；來源 new-C-17-01；念獸替班日的胖肚兜和肘側垂袋讓人像念獸演員而保持五官人體，男女以不同腿褲同一整身軟形辨認；與02安靜聽花針織長衣、03絲錦盛宴有明顯體量和場合差；全校終驗 A：A A：男垂袋袖女飛燕袖共同絨肚圓鼓，替班念獸笑點明确不改人身；要守外墊不改比例。；B A：胸腹鼓獸和鬆垂袖袋整體成替班喜劇，雙版足部正常。；C A：填絨胖念獸及鬆袖窄腳，舞台童話，不改人體。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第四批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-17-01-male-front](01/male-front.webp)|B/B|A/A|1024×1536|338,794|`3e0a77b1c1c4b4273584024c8489809f2aaf82d6df16fbd3b750454acd857c2a`|
|女|[outfit-17-01-female-front](01/female-front.webp)|B/B|A/A|1024×1536|327,064|`8f5b801cc195133976a977fb9fc2c59bb37c1f66f668aa6fa6de370b1efc36e7`|

- Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側M3暖銀髮灰藍眼及臉骨、四肢仍正常比例；軟絨鵝黃大型鼓肚衣與固定布帶、葡萄藍兩肘袋袖、杏粉內袖、鬆過膝褲襪、圓鞋、肩麵包縫片齊全。右手空手攤掌自然喜劇，手指清楚。帽頂高alpha距8px仍完整，安全距略小，需獨審確認；深淺底清楚。；獨審鵝黃厚填料鼓肚、葡萄藍垂袋袖、杏圓鞋、自然展掌，像念獸戲衣而非改變身體，M3可辨。；原PNG 2,124,314 bytes、SHA-256 `cb95bd8daa259d5d230837e986967b7c93452e2b892be5d4b28b84780de1454a`；alpha≥8邊距[139, 7, 114, 26]。住宅03,10,37（58%／50%／93%，可見高度728px、bounds=[441, 438, 814, 1166]、無越界）。
  - 實際生成提示詞：Create one polished individual adult player avatar game outfit based directly on attached locked reference image; absolutely preserve the same face, bone structure, nose lips brows, original gray-blue eyes, skin, original base hair hue, young adult age 18–20, anatomy, 7–7.5 head body proportions, refined semi-realistic Japanese fantasy painting details and soft dimensional lighting. Outfit change, NOT a new character. Full-body mostly front-facing standing on truly TRANSPARENT background, no scene, no ground shadow, no aura, no UI, no text. All accessories, fingers, feet, clothing, headwear, hair visible with safe margins (minimum 2% top and bottom). Naturally posed, empty hands, accurate digits, face bright and clearly the same person. Native vertical 1024x1536. Whimsical fantasy theater costume of a pretend plump thought-creature bakery substitute, but human player body remains exactly unchanged underneath clothing. Warm silver-gray layered short hair visible under small round grape-blue soft beret. Apricot pink roundneck inner shirt sleeves. A very rounded, inflated goose-yellow plush padded torso costume, covering chest down to hip, unmistakably a soft round belly built from textile padding and sewn stuffed pouch, one long cloth sleeve shaped band holding belly shape; curved embroidered rounded creature-belly motif but no eyes or face on torso. Two grape-blue linen hanging pouch sleeves at elbows. Loose knee-below rounded breeches, visible hosiery and apricot round soft shoes, tiny sewn bread-shaped fabric patch on one shoulder. Not live animals or animal transformation: slender limbs and human face unchanged. Express mild playful stance, one bent forearm gently away from padded belly, one foot offset. Goose yellow grape-blue apricot dominant colors, soft pile, cotton and linen, compelling funny fantasy stagewear.
- female：生成側F3原臉長辮、軟杏帽、藍領內衣、鵝黃鼓身填絨至腿根、粉杏飛燕垂袖、雙分離燈籠褲、藍布履與麵包肩片均清晰。帽頂高alpha距7px偏小仍完整，深淺底無背景殘影，雙手腳完整。；獨審鵝黃軟鼓身、杏粉飛燕袖、雙腿燈籠褲及藍軟履，F3低束長辮完整；男女共同舞台喜劇語彙。；原PNG 2,182,240 bytes、SHA-256 `943786034ec120dc2eaec6c5064aaf23be9601d6ad944253a3043c2f1037bfec`；alpha≥8邊距[144, 7, 199, 26]。住宅03,10,37（58%／50%／93%，可見高度727px、bounds=[462, 439, 791, 1166]、無越界）。
  - 實際生成提示詞：Create one polished individual adult player avatar game outfit based directly on attached locked reference image; absolutely preserve the same face, bone structure, nose lips brows, original gray-blue eyes, skin, original base hair hue, young adult age 18–20, anatomy, 7–7.5 head body proportions, refined semi-realistic Japanese fantasy painting details and soft dimensional lighting. Outfit change, NOT a new character. Full-body mostly front-facing standing on truly TRANSPARENT background, no scene, no ground shadow, no aura, no UI, no text. All accessories, fingers, feet, clothing, headwear, hair visible with safe margins (minimum 2% top and bottom). Naturally posed, empty hands, accurate digits, face bright and clearly the same person. Native vertical 1024x1536. Whimsical original fantasy theatrical thought-creature substitute padded textile costume; same F3 slender adult human proportions. Original pale silver-lavender long hair tied into long braid down back with tail visible, small apricot soft round cap. Blue round-neck long under-tunic with goose-yellow large rounded plush PAUNCH OUTER costume cupping torso to upper thigh, thick soft textile padding clearly distinct from human body; a long cloth band holds curved belly-shape stitching, no literal animal face. Apricot-pink flowing swallow-shaped sleeves, TWO separate lantern-shaped balloon pants legs that narrow at ankles, grape-blue soft cloth shoes. Little stuffed bread patch sewn onto shoulder, empty hands. No live animals, no transformation, preserve slender limbs, full human face. Warm playful charmingly unusual padded stagewear with natural stance, one foot loosely turned and elbow slightly bent, not a dress.

## 02｜一般造型

- 正式識別ID：`outfit-17-02`
- 正式名稱：聽花散步
- 一般／進階定位：一般・寂聲休憩服
- 核心設計概念：寂聲森林的聽花庭安靜可坐，利用少裝飾和整齊細線表示內在注意而非冥想宗教制服
- 學院特色及世界觀關聯：一§寂聲森林與清醒當下注意；二§聽花庭
- 文化、文明及時代方向：當代北歐簡約生活衣
- 整體服裝輪廓：長針織背心，腰線輕收、直身下裝
- 主要配色：銀灰、藍綠、杏白、深莓
- 材質及服裝結構：精紡羊毛、柔棉、微絨
- 男女共同辨識元素：單根銀白線從肩至腰停在一個小花形斷點
- 男性完整造型設計：M3短銀髮自然，杏白窄領袖衣、銀灰中長背心露藍綠襟線，深藍綠長褲與淡茶鞋
- 女性完整造型設計：F3長髮後鬆辮低繫，銀小髮針、杏白圓領內衫、藍綠短袖針織長衣裙含銀線，中長襪及深莓低靴
- 髮型、頭飾、鞋靴及配件：一枚小花結腰扣，無鏡或針
- 特殊奇幻元素：花線不會聽念或讀心，材料不依心緒改色
- 母體辨識保護及生成注意事項：M3/F3一律原始灰藍瞳、各自封版髮色、骨相、膚色與原體形；F3及腰髮鬆辮垂背，不用銀灰瞳或其他換色。
- 與同院及跨院造型的差異化要求：精紡羊毛柔棉作輕收腰長針織背心／直身長衣裙，是寂聲休憩服；01軟絨鼓身為念獸滑稽戲，03重錦波形長褶為心潮盛宴。

- 本輪裁決及文字終驗：P4；來源 current；全校裁決：保留真正可見的衣體特色與收藏用途，不能只為比例更換。三組具體理由見下方，對應同院其餘重創方向形成差異；全校終驗 B：A B：男背心褲女針織衣裙具安靜氛圍，細線小花可讀性低，保作少量全校休憩便衣。；B B：北歐針織極簡休閒適合作平衡；心靈來源偏細線花扣。；C B：精紡長背心与女針織長裙有舒適感，單線斷點難辨心靈院。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第四批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-17-02-male-front](02/male-front.webp)|A/A|A/A|1024×1536|204,794|`5d372627a509d49446962ceb8119e1e11fac6d35d5963fcf70cbca2424f34a38`|
|女|[outfit-17-02-female-front](02/female-front.webp)|B/B|B/B|1024×1536|210,440|`3265c6a2bf022a881912f5edc1b453726c13db3527a9ede5c1a9ce6f92095438`|

- Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側M3原面容、自然短髮與體形穩定；銀灰微收腰中長背心、杏白窄領、藍綠翻襟及直褲、淡茶鞋，單銀白肩腰曲線明確終止小花扣。現代簡約休憩服忠實；雙手鞋完整、深淺底透明清楚。；獨審杏白窄領與銀灰長背心、藍綠襟及深長褲，單肩銀線終止在小花扣，清雅克制日常款，M3比例和腳足完整。；原PNG 1,683,570 bytes、SHA-256 `367408e23a4991cb89e40a2810390282f5f7692cd3f52c4416bcd101a3352fb1`；alpha≥8邊距[274, 12, 283, 11]。住宅03,10（58%／50%／93%，可見高度727px、bounds=[515, 439, 740, 1166]、無越界）。
  - 實際生成提示詞：Create one polished individual adult player avatar game outfit based directly on attached locked reference image; absolutely preserve the same face, bone structure, nose lips brows, original gray-blue eyes, skin, original base hair hue, young adult age 18–20, anatomy, 7–7.5 head body proportions, refined semi-realistic Japanese fantasy painting details and soft dimensional lighting. Outfit change, NOT a new character. Full-body mostly front-facing standing on truly TRANSPARENT background, no scene, no ground shadow, no aura, no UI, no text. All accessories, fingers, feet, clothing, headwear, hair visible with safe margins (minimum 2% top and bottom). Naturally posed, empty hands, accurate digits, face bright and clearly the same person. Native vertical 1024x1536. Contemporary Nordic minimalist quiet botanical garden leisure clothing. M3 original naturally styled short warm silver-gray hair. Delicate apricot-ivory narrow collar soft cotton long sleeves under a fine silver-grey WORSTED WOOL sleeveless midlong cardigan/vest, below hip with gently shaped waist, exposed teal lapel edge/lining. Dark teal straight long trousers and light tea-brown casual shoes. Single restrained silver-white line from shoulder diagonally to waist stops in one small flower-shaped break/buckle; no other embroidery or jewelry, small single flower knot fastener at waist. Refined fabrics, subtle knit texture, sophisticated quiet palette, truly practical comfortable clothes not a uniform or religious robe, no magical effects. Natural stance with small shift in weight and gentle shoulder turn.
- female：生成側F3原面容及後鬆辮、銀髮針，杏白圓領內衫、藍綠短袖針織長衣裙、微收腰、銀線及花扣，淺襪深莓低靴符合休憩服定位。銀線越過腰花短延伸少許，仍保主設計，淺底深底透明清楚、鞋足無裁切。；獨審杏白圓領袖、深藍綠長針織裙及肩腰銀線小花、深莓靴清楚；較簡約低調符合寂聲庭，內衫層次略弱、髮束合理且F3可辨，合格。；原PNG 1,640,533 bytes、SHA-256 `16ef135dc20ca4e7c51c00f5fcdcc11dde8b42a0878c8f4696d8c117289a188b`；alpha≥8邊距[271, 18, 285, 8]。住宅03,10（58%／50%／93%，可見高度728px、bounds=[514, 438, 740, 1166]、無越界）。
  - 實際生成提示詞：Create one polished individual adult player avatar game outfit based directly on attached locked reference image; absolutely preserve the same face, bone structure, nose lips brows, original gray-blue eyes, skin, original base hair hue, young adult age 18–20, anatomy, 7–7.5 head body proportions, refined semi-realistic Japanese fantasy painting details and soft dimensional lighting. Outfit change, NOT a new character. Full-body mostly front-facing standing on truly TRANSPARENT background, no scene, no ground shadow, no aura, no UI, no text. All accessories, fingers, feet, clothing, headwear, hair visible with safe margins (minimum 2% top and bottom). Naturally posed, empty hands, accurate digits, face bright and clearly the same person. Native vertical 1024x1536. Contemporary Nordic minimalist quiet botanical garden leisure clothing. Same F3 long pale silver-lavender wavy hair neatly loosely braided LOW toward back, small silver hair pin, forehead and original face clear. Apricot ivory round-neck cotton base shirt under softly waist-shaped BLUE-GREEN SHORT sleeve long finely knitted wool straight dress, midi below knee, subtle understated silver-white single line from shoulder to waist stops at tiny flower shaped break/small flower knot buckle; restrained dark berry low ankle boots and midlength neutral socks, elegant natural fabric texture, no patterns besides that one thin line and flower. Keep style charming, soft, comfortable but not a robe or fantasy costume. Pose one knee relaxed slightly bent and asymmetric empty hands, preserve front view and shape.

## 03｜進階造型

- 正式識別ID：`outfit-17-03`
- 正式名稱：心潮祭的疊浪禮服
- 一般／進階定位：進階・心潮祭典藏服
- 核心設計概念：海宮由眾人期待交疊而出，衣服如海宮本身由半透明內廊與深色外浪織成，情感是眾色相遇而非單一心形。
- 學院特色及世界觀關聯：一§萬人心潮祭演浪牆、浪橋交接意外成海上宮殿；各人念頭不同。
- 文化、文明及時代方向：原創浮城水宮紋織藝，傳統絲錦與雙層薄紗以斜縫接合成層幕大衣，內外各保其色。
- 整體服裝輪廓：男身體成豎長海浪折幅，深內廊織錦；女全長上細下波形如宮庭多重水牆。
- 主要配色：深碧、桃霞、月金、霧紫
- 材質及服裝結構：提花錦、極薄絲紗、珠光彩線
- 男女共同辨識元素：不規整多色面積互相交界融出金白細線，內外布與深淺影共同形成如花窗。
- 男性完整造型設計：暖銀髮露在碧金薄冠下，桃金色立領長襯，深碧絲錦長衣從胸至腳有大豎褶，外罩兩幅霧紫薄紗形成門廊感；金腰繩、紫長褲與月金襪靴。
- 女性完整造型設計：淡銀紫長髮留背，深碧梳冠；桃霞窄袖襯衣配紫金高胸衣，深碧至月金波形長裙從腰至踝分多層，薄紗覆面各有不同顏色，鞋及腕以碧緞包邊。
- 髮型、頭飾、鞋靴及配件：多色珠頸環、同形不同色耳墜。
- 特殊奇幻元素：不放念獸、不發動聚念能力，波紋真衣。
- 母體辨識保護及生成注意事項：基準臉髮瞳膚及原比例。
- 與同院及跨院造型的差異化要求：提花錦與珠光薄紗構成豎長海浪折幅／多層水牆形長裙，是祭典盛宴；01鵝黃軟絨鼓身偏滑稽念獸戲，02羊毛直身針織偏休憩，不取其短圓或輕素用料。

- 本輪裁決及文字終驗：P2；來源 new-B-17-03；心潮祭的疊浪禮服不是讓弧帶外掛於素衣，而是深淺交色織面與薄幕構成豎廊及交波的全身盛裝；與01抱肚念獸、02柔小針織大異，具高階收藏的情感色層；全校終驗 B：A B：多色深內廊長錦與薄紗水牆，男女有完整宴衣，但波幅長禮與06-03、03-03仍近，差異欄01騎士戲裝失效。；B A：多色薄紗和深濃長幅海宮交疊兩性皆有 festival華服價值；需將差異欄01騎士戲裝改為念獸劇場。；C B：深碧長錦衣闊紗與多層水牆裙，紗覆錦的水宮意象成立；和06-03、03-03絲面長衣群需比；01舊騎士稱謂錯。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第四批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-17-03-male-front](03/male-front.webp)|B/B|A/A|1024×1536|492,310|`3fe93d1ebc36ee6a5fdbd69a2cea8d1b0938ce3c2c64b8af2739e02de09d9e6a`|
|女|[outfit-17-03-female-front](03/female-front.webp)|B/B|A/A|1024×1536|540,218|`42dd8528239624cf4eb1babfcc2ffff4b52d69a009b62c2ca033fea2369bd9a0`|

- Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側M3原臉、髮瞳比例穩定。碧金薄冠、桃金立領、深碧織錦豎長褶面，桃霞與月金弧形織片由腰至下身，雙霧紫薄紗門廊、金腰繩、紫長褲月金靴及雙色耳墜均可讀。進階裝忠實多色布面與紗的水宮意象；冠頂高alpha距7px但確實完整，深淺底薄紗清楚。；獨審碧金薄冠與桃金襯、深碧豎褶及霧紫透紗垂廊、月金靴，金白花窗邊線和各色波紋、男性長錦身皆忠實；與女版纖細波裙配對。；原PNG 2,499,527 bytes、SHA-256 `690a9f6441214fbfbde4bc5441ae83f2d3652a2f23b9e809ef0df9a6af188001`；alpha≥8邊距[148, 6, 151, 14]。住宅03,10,37（58%／50%／93%，可見高度728px、bounds=[453, 438, 801, 1166]、無越界）。
  - 實際生成提示詞：Create one polished individual adult player avatar game outfit based directly on attached locked reference image; absolutely preserve the same face, bone structure, nose lips brows, original gray-blue eyes, skin, original base hair hue, young adult age 18–20, anatomy, 7–7.5 head body proportions, refined semi-realistic Japanese fantasy painting details and soft dimensional lighting. Outfit change, NOT a new character. Full-body mostly front-facing standing on truly TRANSPARENT background, no scene, no ground shadow, no aura, no UI, no text. All accessories, fingers, feet, clothing, headwear, hair visible with safe margins (minimum 2% top and bottom). Naturally posed, empty hands, accurate digits, face bright and clearly the same person. Native vertical 1024x1536. Advanced collectible mythic sea-palace festival textile craft, intentionally vertical broad folding gown but not generic long robe. M3 warm silver-grey hair and face fully visible in compact thin jade teal-and-moon-gold open crown with adequate empty margin. Peach-gold standing collar long inner shirt, luxurious deep jade teal silk jacquard ankle-length ceremonial coat, long large vertical folded wave panels directly constructed from the coat cutting and woven multicolor fields (deep teal, peach sunset, moon gold, fog lavender), distinct two outer long sheer fog-lavender silk panels that hang as a double water-palace corridor from chest and shoulders down to ankles, see-through woven layers and deep recessed inner fabric. Irregular overlapping blended large color areas with delicate gold-white seams, woven iridescence rather than lit effects. Gold rope sash waist, purple trousers visible below split robe, moon-gold fabric boots, elegant multicolored bead neck circlet and same-shape different-color earrings. No heart emblems, no live creatures, no magical aura or radiating spikes, no weapon, no hard armor. Regal festival not king; calm natural stance, slight foot offset.
- female：生成側F3女原貌銀紫髮後落，碧梳冠、桃霞窄袖、紫金高胸衣、深碧多層水牆裙、桃霞霧紫月金薄紗，碧鞋腕包邊與珠頸環/異色同形耳墜保留。透明薄紗在深淺底可讀；裙寬與冠足邊界安全距偏小（高alpha頂9px底8px）但實體完整，建議住宅追加並依人體尺度。衣襬浪紗繁密合理符合封版，未轉為簡單單色禮服。；獨審桃霞襯袖、紫金胸衣、碧色到金粉薄紗波形多層裙，薄紗覆衣、完整鞋及F3人身，華麗與封版相符。；原PNG 2,544,655 bytes、SHA-256 `443d42c0fe6ce0111b0b745dde0093f95d554b3553cc842be711d3544246c210`；alpha≥8邊距[64, 8, 80, 7]。住宅03,10,16,37（58%／50%／93%，可見高度727px、bounds=[416, 439, 837, 1166]、無越界）。
  - 實際生成提示詞：Create one polished individual adult player avatar game outfit based directly on attached locked reference image; absolutely preserve the same face, bone structure, nose lips brows, original gray-blue eyes, skin, original base hair hue, young adult age 18–20, anatomy, 7–7.5 head body proportions, refined semi-realistic Japanese fantasy painting details and soft dimensional lighting. Outfit change, NOT a new character. Full-body mostly front-facing standing on truly TRANSPARENT background, no scene, no ground shadow, no aura, no UI, no text. All accessories, fingers, feet, clothing, headwear, hair visible with safe margins (minimum 2% top and bottom). Naturally posed, empty hands, accurate digits, face bright and clearly the same person. Native vertical 1024x1536. Advanced collectible mythical floating sea-palace festival couture. Same F3 pale silver-lavender waist-length hair, gently half-up at back and loose trailing behind so outfit visible, refined teal comb crown. Peach sunset narrow sleeved silk inner blouse, fitted purple-moon-gold high bodice, deep teal to moon-gold wave-shaped layered full ankle-length skirt, woven as irregular large interlocking jacquard color areas with actual overlapping layered very fine sheer silk gauze panels in varied peach sunset fog lavender and teal; wave-form seams white-gold fine. Full lower gown evokes palace layered walls of waves; not simply tiers of frills or generic princess ballgown. Teal satin edge at wrists and shoes, elegant multicolor bead necklace and mismatched color matching-shaped earrings. No heart symbols, live creatures, magic aura or giant crown. Luxurious embroidered fabric and natural gauze transparency, ankle-length hem showing both shoes, relaxed asymmetrical elegant pose, both hands visible.


## 生成者原始紀錄

# 17心靈學院第四批生成者實際紀錄

首次六個獨立ImageGen請求同時送出於2026-12-26T05:04:55.510Z，3張成功、3張HTTP429用量上限。已生成的01男女、03女原PNG及逐圖自檢完整持久保存，中斷檢查點2026-12-26T05:08:58.511900+00:00。使用者完成重置後，只接續02男女與03男，於2026-12-26T05:12:05.896Z三個獨立請求同時送出；不重做已生成三張。六圖全部自檢完成2026-12-26T05:15:51.297337+00:00。成功初次生成6，局修0、重製0、工具失敗3（HTTP429，非生成圖缺陷）；初檢A1/B5，終A1/B5。原生1024×1536 RGBA，實看母體、各原圖與深淺底，未轉檔裁切。

01軟絨鼓身、男垂袋袖與女飛燕袖／燈籠褲保護人形；02北歐精紡中長背心及輕收腰針織裙提供安靜休憩與低裝飾收藏；03深碧織錦、桃霞月金交界波面、霧紫紗垂幕形成原封版長衣裙水宮體驗。01男一手攤掌戲劇表現，女髮由長紮辮、鬆辮及03後披髮梳冠區分。01雙帽、03雙冠較近畫布邊界但實體完整。03薄紗外輪廓需追加住宅實看並保人體尺度。

## 01-male

- 自評 B/B；回傳 2026-12-26T05:05:48.389Z；實看 2026-12-26T05:06:01.293Z；首次成功，中斷後未重做。
- M3暖銀髮灰藍眼及臉骨、四肢仍正常比例；軟絨鵝黃大型鼓肚衣與固定布帶、葡萄藍兩肘袋袖、杏粉內袖、鬆過膝褲襪、圓鞋、肩麵包縫片齊全。右手空手攤掌自然喜劇，手指清楚。帽頂高alpha距8px仍完整，安全距略小，需獨審確認；深淺底清楚。
- 實際提示詞：

Create one polished individual adult player avatar game outfit based directly on attached locked reference image; absolutely preserve the same face, bone structure, nose lips brows, original gray-blue eyes, skin, original base hair hue, young adult age 18–20, anatomy, 7–7.5 head body proportions, refined semi-realistic Japanese fantasy painting details and soft dimensional lighting. Outfit change, NOT a new character. Full-body mostly front-facing standing on truly TRANSPARENT background, no scene, no ground shadow, no aura, no UI, no text. All accessories, fingers, feet, clothing, headwear, hair visible with safe margins (minimum 2% top and bottom). Naturally posed, empty hands, accurate digits, face bright and clearly the same person. Native vertical 1024x1536. Whimsical fantasy theater costume of a pretend plump thought-creature bakery substitute, but human player body remains exactly unchanged underneath clothing. Warm silver-gray layered short hair visible under small round grape-blue soft beret. Apricot pink roundneck inner shirt sleeves. A very rounded, inflated goose-yellow plush padded torso costume, covering chest down to hip, unmistakably a soft round belly built from textile padding and sewn stuffed pouch, one long cloth sleeve shaped band holding belly shape; curved embroidered rounded creature-belly motif but no eyes or face on torso. Two grape-blue linen hanging pouch sleeves at elbows. Loose knee-below rounded breeches, visible hosiery and apricot round soft shoes, tiny sewn bread-shaped fabric patch on one shoulder. Not live animals or animal transformation: slender limbs and human face unchanged. Express mild playful stance, one bent forearm gently away from padded belly, one foot offset. Goose yellow grape-blue apricot dominant colors, soft pile, cotton and linen, compelling funny fantasy stagewear.

## 01-female

- 自評 B/B；回傳 2026-12-26T05:06:31.099Z；實看 2026-12-26T05:06:46.502Z；首次成功，中斷後未重做。
- F3原臉長辮、軟杏帽、藍領內衣、鵝黃鼓身填絨至腿根、粉杏飛燕垂袖、雙分離燈籠褲、藍布履與麵包肩片均清晰。帽頂高alpha距7px偏小仍完整，深淺底無背景殘影，雙手腳完整。
- 實際提示詞：

Create one polished individual adult player avatar game outfit based directly on attached locked reference image; absolutely preserve the same face, bone structure, nose lips brows, original gray-blue eyes, skin, original base hair hue, young adult age 18–20, anatomy, 7–7.5 head body proportions, refined semi-realistic Japanese fantasy painting details and soft dimensional lighting. Outfit change, NOT a new character. Full-body mostly front-facing standing on truly TRANSPARENT background, no scene, no ground shadow, no aura, no UI, no text. All accessories, fingers, feet, clothing, headwear, hair visible with safe margins (minimum 2% top and bottom). Naturally posed, empty hands, accurate digits, face bright and clearly the same person. Native vertical 1024x1536. Whimsical original fantasy theatrical thought-creature substitute padded textile costume; same F3 slender adult human proportions. Original pale silver-lavender long hair tied into long braid down back with tail visible, small apricot soft round cap. Blue round-neck long under-tunic with goose-yellow large rounded plush PAUNCH OUTER costume cupping torso to upper thigh, thick soft textile padding clearly distinct from human body; a long cloth band holds curved belly-shape stitching, no literal animal face. Apricot-pink flowing swallow-shaped sleeves, TWO separate lantern-shaped balloon pants legs that narrow at ankles, grape-blue soft cloth shoes. Little stuffed bread patch sewn onto shoulder, empty hands. No live animals, no transformation, preserve slender limbs, full human face. Warm playful charmingly unusual padded stagewear with natural stance, one foot loosely turned and elbow slightly bent, not a dress.

## 02-male

- 自評 A/A；回傳 2026-12-26T05:13:49.311Z；實看 2026-12-26T05:14:03.811Z；前次HTTP429未生成，本次接續一次成功。
- M3原面容、自然短髮與體形穩定；銀灰微收腰中長背心、杏白窄領、藍綠翻襟及直褲、淡茶鞋，單銀白肩腰曲線明確終止小花扣。現代簡約休憩服忠實；雙手鞋完整、深淺底透明清楚。
- 實際提示詞：

Create one polished individual adult player avatar game outfit based directly on attached locked reference image; absolutely preserve the same face, bone structure, nose lips brows, original gray-blue eyes, skin, original base hair hue, young adult age 18–20, anatomy, 7–7.5 head body proportions, refined semi-realistic Japanese fantasy painting details and soft dimensional lighting. Outfit change, NOT a new character. Full-body mostly front-facing standing on truly TRANSPARENT background, no scene, no ground shadow, no aura, no UI, no text. All accessories, fingers, feet, clothing, headwear, hair visible with safe margins (minimum 2% top and bottom). Naturally posed, empty hands, accurate digits, face bright and clearly the same person. Native vertical 1024x1536. Contemporary Nordic minimalist quiet botanical garden leisure clothing. M3 original naturally styled short warm silver-gray hair. Delicate apricot-ivory narrow collar soft cotton long sleeves under a fine silver-grey WORSTED WOOL sleeveless midlong cardigan/vest, below hip with gently shaped waist, exposed teal lapel edge/lining. Dark teal straight long trousers and light tea-brown casual shoes. Single restrained silver-white line from shoulder diagonally to waist stops in one small flower-shaped break/buckle; no other embroidery or jewelry, small single flower knot fastener at waist. Refined fabrics, subtle knit texture, sophisticated quiet palette, truly practical comfortable clothes not a uniform or religious robe, no magical effects. Natural stance with small shift in weight and gentle shoulder turn.

## 02-female

- 自評 B/B；回傳 2026-12-26T05:15:27.174Z；實看 2026-12-26T05:15:51.069Z；前次HTTP429未生成，本次接續一次成功。
- F3原面容及後鬆辮、銀髮針，杏白圓領內衫、藍綠短袖針織長衣裙、微收腰、銀線及花扣，淺襪深莓低靴符合休憩服定位。銀線越過腰花短延伸少許，仍保主設計，淺底深底透明清楚、鞋足無裁切。
- 實際提示詞：

Create one polished individual adult player avatar game outfit based directly on attached locked reference image; absolutely preserve the same face, bone structure, nose lips brows, original gray-blue eyes, skin, original base hair hue, young adult age 18–20, anatomy, 7–7.5 head body proportions, refined semi-realistic Japanese fantasy painting details and soft dimensional lighting. Outfit change, NOT a new character. Full-body mostly front-facing standing on truly TRANSPARENT background, no scene, no ground shadow, no aura, no UI, no text. All accessories, fingers, feet, clothing, headwear, hair visible with safe margins (minimum 2% top and bottom). Naturally posed, empty hands, accurate digits, face bright and clearly the same person. Native vertical 1024x1536. Contemporary Nordic minimalist quiet botanical garden leisure clothing. Same F3 long pale silver-lavender wavy hair neatly loosely braided LOW toward back, small silver hair pin, forehead and original face clear. Apricot ivory round-neck cotton base shirt under softly waist-shaped BLUE-GREEN SHORT sleeve long finely knitted wool straight dress, midi below knee, subtle understated silver-white single line from shoulder to waist stops at tiny flower shaped break/small flower knot buckle; restrained dark berry low ankle boots and midlength neutral socks, elegant natural fabric texture, no patterns besides that one thin line and flower. Keep style charming, soft, comfortable but not a robe or fantasy costume. Pose one knee relaxed slightly bent and asymmetric empty hands, preserve front view and shape.

## 03-male

- 自評 B/B；回傳 2026-12-26T05:14:42.517Z；實看 2026-12-26T05:14:58.359Z；前次HTTP429未生成，本次接續一次成功。
- M3原臉、髮瞳比例穩定。碧金薄冠、桃金立領、深碧織錦豎長褶面，桃霞與月金弧形織片由腰至下身，雙霧紫薄紗門廊、金腰繩、紫長褲月金靴及雙色耳墜均可讀。進階裝忠實多色布面與紗的水宮意象；冠頂高alpha距7px但確實完整，深淺底薄紗清楚。
- 實際提示詞：

Create one polished individual adult player avatar game outfit based directly on attached locked reference image; absolutely preserve the same face, bone structure, nose lips brows, original gray-blue eyes, skin, original base hair hue, young adult age 18–20, anatomy, 7–7.5 head body proportions, refined semi-realistic Japanese fantasy painting details and soft dimensional lighting. Outfit change, NOT a new character. Full-body mostly front-facing standing on truly TRANSPARENT background, no scene, no ground shadow, no aura, no UI, no text. All accessories, fingers, feet, clothing, headwear, hair visible with safe margins (minimum 2% top and bottom). Naturally posed, empty hands, accurate digits, face bright and clearly the same person. Native vertical 1024x1536. Advanced collectible mythic sea-palace festival textile craft, intentionally vertical broad folding gown but not generic long robe. M3 warm silver-grey hair and face fully visible in compact thin jade teal-and-moon-gold open crown with adequate empty margin. Peach-gold standing collar long inner shirt, luxurious deep jade teal silk jacquard ankle-length ceremonial coat, long large vertical folded wave panels directly constructed from the coat cutting and woven multicolor fields (deep teal, peach sunset, moon gold, fog lavender), distinct two outer long sheer fog-lavender silk panels that hang as a double water-palace corridor from chest and shoulders down to ankles, see-through woven layers and deep recessed inner fabric. Irregular overlapping blended large color areas with delicate gold-white seams, woven iridescence rather than lit effects. Gold rope sash waist, purple trousers visible below split robe, moon-gold fabric boots, elegant multicolored bead neck circlet and same-shape different-color earrings. No heart emblems, no live creatures, no magical aura or radiating spikes, no weapon, no hard armor. Regal festival not king; calm natural stance, slight foot offset.

## 03-female

- 自評 B/B；回傳 2026-12-26T05:08:36.694Z；實看 2026-12-26T05:08:58.364Z；首次成功，中斷後未重做。
- F3女原貌銀紫髮後落，碧梳冠、桃霞窄袖、紫金高胸衣、深碧多層水牆裙、桃霞霧紫月金薄紗，碧鞋腕包邊與珠頸環/異色同形耳墜保留。透明薄紗在深淺底可讀；裙寬與冠足邊界安全距偏小（高alpha頂9px底8px）但實體完整，建議住宅追加並依人體尺度。衣襬浪紗繁密合理符合封版，未轉為簡單單色禮服。
- 實際提示詞：

Create one polished individual adult player avatar game outfit based directly on attached locked reference image; absolutely preserve the same face, bone structure, nose lips brows, original gray-blue eyes, skin, original base hair hue, young adult age 18–20, anatomy, 7–7.5 head body proportions, refined semi-realistic Japanese fantasy painting details and soft dimensional lighting. Outfit change, NOT a new character. Full-body mostly front-facing standing on truly TRANSPARENT background, no scene, no ground shadow, no aura, no UI, no text. All accessories, fingers, feet, clothing, headwear, hair visible with safe margins (minimum 2% top and bottom). Naturally posed, empty hands, accurate digits, face bright and clearly the same person. Native vertical 1024x1536. Advanced collectible mythical floating sea-palace festival couture. Same F3 pale silver-lavender waist-length hair, gently half-up at back and loose trailing behind so outfit visible, refined teal comb crown. Peach sunset narrow sleeved silk inner blouse, fitted purple-moon-gold high bodice, deep teal to moon-gold wave-shaped layered full ankle-length skirt, woven as irregular large interlocking jacquard color areas with actual overlapping layered very fine sheer silk gauze panels in varied peach sunset fog lavender and teal; wave-form seams white-gold fine. Full lower gown evokes palace layered walls of waves; not simply tiers of frills or generic princess ballgown. Teal satin edge at wrists and shoes, elegant multicolor bead necklace and mismatched color matching-shaped earrings. No heart symbols, live creatures, magic aura or giant crown. Luxurious embroidered fabric and natural gauze transparency, ankle-length hem showing both shoes, relaxed asymmetrical elegant pose, both hands visible.

## 獨立美術審查紀錄

主協調者未參與生成，使用限額前初看3張，重置後僅獨審補02男/女、03男及全院六圖配對，實看原圖雙底、兩母體與封版設計。初終A5/B1；念獸圓肚舞台短裝、簡約細線休憩服及心潮祭多色薄紗/波裙三類剪裁跨度大；03忠實原設計長衣與多層裙，非誤生成長袍，保留。
- 01 male: A，鵝黃厚填料鼓肚、葡萄藍垂袋袖、杏圓鞋、自然展掌，像念獸戲衣而非改變身體，M3可辨。
- 01 female: A，鵝黃軟鼓身、杏粉飛燕袖、雙腿燈籠褲及藍軟履，F3低束長辮完整；男女共同舞台喜劇語彙。
- 03 female: A，桃霞襯袖、紫金胸衣、碧色到金粉薄紗波形多層裙，薄紗覆衣、完整鞋及F3人身，華麗與封版相符。
- 02 male: A，杏白窄領與銀灰長背心、藍綠襟及深長褲，單肩銀線終止在小花扣，清雅克制日常款，M3比例和腳足完整。
- 02 female: B，杏白圓領袖、深藍綠長針織裙及肩腰銀線小花、深莓靴清楚；較簡約低調符合寂聲庭，內衫層次略弱、髮束合理且F3可辨，合格。
- 03 male: A，碧金薄冠與桃金襯、深碧豎褶及霧紫透紗垂廊、月金靴，金白花窗邊線和各色波紋、男性長錦身皆忠實；與女版纖細波裙配對。
## 住宅合成與正式技術驗收

主協調者實看03／10基本12張、37追加01男女和03男女、16追加03女共5張：厚鼓肚是衣料而非人物變形，帽/鞋完整；03薄紗波浪層在暖院、深夜與冷海宅仍保有人身比例及腳底，裙邊無越界。六組PNG/WebP深淺底實看無新增霧殘、壓縮瑕疵；Alpha逐像素一致。17張全通過；非實機。重置後只補三缺圖，原3圖保留。


## 院別統計

首生6、局修0、重製0、工具失敗3；初次自檢A1/B5/C0/D0、最終自檢A1/B5/C0/D0；獨立初審A5/B1/C0/D0、終審A5/B1/C0/D0。原PNG 12,674,839 bytes，WebP 2,113,620 bytes；12張基本住宅合成加5張追加，共17。生成單元實際起止2026-12-26T05:04:55.510Z～2026-12-26T05:15:51.297337+00:00，其餘時間見上述原始紀錄及整批統整。平行工作不加總為牆鐘。六張合格正式匯入；ChatGPT外部A、使用者2026-12-26 13:31:07正式接受、不補修。


### 方案B造型改善｜17-02-female

- 候選：OpenAI ImageGen，獨立於原圖及母體直接參考。
- 新舊獨立判斷：A，採用新圖。銀線從肩縫至花扣清晰連續且止於花扣，原圖花扣下多餘細線已消失；原深綠靜雅衣體、襪鞋、姿勢和長低辮保留。髮型變化小但服裝工藝達成。
- 生成紀錄：{"prompt": "Make restrained local edit to the FIRST image, approved original sprite. SECOND image sealed F3 character identity reference only. Keep her exact face, grey blue eyes, silver lavender hair coloration, age, proportions and pose, hair pin, knit teal A-line mid-length casual dress, plain cream neckline and sleeve cuffs, pale socks, plum ankle boots, natural hands and silhouette. Exactly two small changes: (1) The existing single silver white fine thread from shoulder down to the existing small flower waist clasp should become slightly clearer and very subtly wider, a single regularly woven line ending AT the little silver flower, remove the short trailing wire below the flower. No extra line, motifs, embellishments, added belt, glow or jewelry. Keep the calm Nordic knit dress. (2) keep hair long, soften its rear centered low braid, gathered behind neck, make it one loose three-strand long braid with a little length visible behind arm, not side braid in front, preserving original front wisps and silver twig pin. Full-body unchanged canvas, no cropping, no resizing, transparent RGBA empty backdrop, no background glow, shadow, ground, gradients, text. Fine detailed semi-realistic fantasy style.", "start": "2026-12-26T10:44:15.148Z", "end": "2026-12-26T10:45:05.751Z", "calls": 1, "initial": 1, "local_repairs": 0, "regenerations": 0, "tool_failures": 0, "self_review": "實看：銀白線有清晰編織質感，略加粗且在原小花扣截止，無新飾紋；小銀髮針保留，長後低鬆辮自背肩與手後側自然可見。安靜藍綠針織衣、杏白領袖、襪靴及F3臉相近，完整肢體。"}
- 正式技術：[1024, 1536]，197334 bytes，SHA256 fecdeced4165248279f5b4bb8c3b4b8201550fb144ed8efaefb8424ccae64dfd；Alpha逐像素一致，實看深淺底與住宅通過。
