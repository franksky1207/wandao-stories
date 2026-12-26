# 23 建築學院｜三款造型美術規劃及生產紀錄

**第五批正式量產：23院三款6／6內部美術及技術驗收合格、正式匯入，已獲ChatGPT外部A及使用者正式結案。** 封版名稱和核心設計不變。

來源：[唯一正式學院完整創作稿](../../../world/academies/23-建築學院/完整創作稿.md)；[造型共同規範](../README.md)、[配置索引](../outfit-index.json)、[玩家母體](../00/README.md)及[全校橫向研究](../../../research/art/全校120款造型橫向美術研究.md)。本文件管理本院三主題設計與生產，不重複共同規則或另建平行索引。預定圖不等於可用素材；正式可用資料以[素材主表](../../manifest.json)為準。

## 01｜一般造型

- 正式識別ID：`outfit-23-01`
- 正式名稱：今天借你一片簷
- 一般／進階定位：一般・棚市巡遊
- 核心設計概念：替鄰攤借簷的街坊穿一頂可遮陽的超大花編帽，衣裳滿是實際繩結。
- 學院特色及世界觀關聯：§2百院借簷、居民共同利用棚簷。
- 文化、文明及時代方向：濱海棚市原創：寬幅草蓆纏帽，亞麻用帶狀編結結在衣襟，多層布帘讓風吹透。
- 整體服裝輪廓：巨大平圓帽沿、下身窄束布裙或膝褲。
- 主要配色：芥黃、橘紅、淺洋灰。
- 材質及服裝結構：麥桿編、亞麻、粗棉條。
- 男女共同辨識元素：帽沿交替曲結、衣面五色尋常布帶。
- 男性完整造型設計：M3露銀灰鬢髮，略上翹的圓帽，粗棉短袖、胸腹斜紮兩條亞麻幅成貼直筒裹裙，膝下露短緊襪及繩底涼鞋。
- 女性完整造型設計：F3長髮穿出帽後束辮，帽沿一角翹，交領橙衫、腰結花帘式短圍片，內著煙灰燈籠膝褲，芥黃襪與扁繩帶鞋。
- 髮型、頭飾、鞋靴及配件：短草編耳墜、腰掛折好的布帘小袋。
- 特殊奇幻元素：不是真棚架，無遮陽以外設定。
- 母體辨識保護及生成注意事項：保持M3/F3完整人形原貌。
- 與同院及跨院造型的差異化要求：相比02透光薄棉方摺齊踝曬房光衣、03雕木漆革的高冠層檐儀甲，本款以麥桿大圓帽沿作主輪廓，粗棉麻短衣搭直裹裙或膝褲供棚市巡遊。

- 本輪裁決及文字終驗：P1；來源 new-B-23-01；可辨巨幅編帽形狀、草蓆/亞麻/繩底的完整民俗文化，無棚屋功能；避免全校多款斗毯長衣，更與02探光科技或古代紗服和03甲衣區別；全校終驗 B：A B：大型草蓆編簷帽、男貼筒裹裙與女花簾膝褲，棚巷世界觀直接；與08草編斗笠、26蓑衣共享寬簷群，需強調花編水平超簷。；B A：棚市借簷以超大草帽與花帘繩裹衣成生活奇服，男裙女褲。；C A：寬帽主導配實草編、裹裙或燈籠膝褲，窗棚日常。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第五批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-23-01-male-front](01/male-front.webp)|B/B|A/A|1024×1536|313,506|`a4feba3548c3e6b327c151ae936575a32c44ce4e86aa613cd937f80f6577dcc2`|
|女|[outfit-23-01-female-front](01/female-front.webp)|C/A|C/A|1024×1536|368,454|`f100d8a72d4bee71fb713f5aac553335683d63443ac953bad973806ff24e3e72`|

- Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側M3原臉及銀灰鬢、橙黃粗麻短衣五色實繩結、膝長窄裹裙、短襪繩帶鞋、腰掛折簾袋，巨幅平圓花草編帽主輪廓充分。帽頂低α觸邊，實看編頂弧完整未裁，深淺底清楚，B可採。；獨審寬編織平帽、黃橙灰繩結與短褐直裹裙，帽頂留邊略窄但輪廓完整，M3手足自然。；原PNG 2,046,205 bytes、SHA-256 `a1d4a5c4f1395cc38824029c7e42dd3218bf8a07cde47e253fd6c78d003c19a9`；alpha≥8邊距[144, 0, 147, 13]。住宅03,10,16,37（58%／50%／93%，可見高度727px、bounds=[452, 439, 802, 1166]、無越界）。
  - 實際生成提示詞：One refined semi-realistic Japanese fantasy front-facing full-body player outfit game sprite. Directly reference attached official base for the exact same human face, jaw, grey-blue eyes, skin and youthful adult (18–20) body proportion, do not change identity. Modern refined material rendering matching base, natural relaxed standing, slight weight variation, whole face visible, both anatomically correct hands and feet complete. Replace entire original outfit. Single human with garment silhouette complete and at least ~2% long-edge genuinely transparent margin around all ornaments, hat, hair, shoes and soles; frame wider when needed for huge hats without shrinking human body excessively. Native portrait canvas, true RGBA transparent alpha background, no scenery, floor, ground shadow, text, logos, glow, weapon or props. Detailed fashionable crafted clothing, follow exactly described material, palette and structure.
Architecture academy 'Today Lend You An Eave', ordinary coastal market promenade wear. An unusually huge horizontal flat ROUND straw hat brim, woven intricately with alternating looped knots and floral woven bands of mustard-yellow, orange-red and pale warm grey; very broad shelter brim extends far beyond shoulders, brim tip gently raised, clearly straw-fiber material, rolled brim shape not a pointed conical hat, brim not a rooftop model. Wearer M3 visible warm silver gray sideburns and face below hat. Coarse linen/cotton short-sleeve upper garment, oblique binding of two flax rectangular strips across chest and belly creating long straight fitted cylindrical wrap skirt to knee (not trousers), five ordinary colored woven ties with genuine knots, lower knees exposed with short fitted socks, rope-sole sandals. Tiny straw woven earrings, waist pouch of folded fabric curtain. Mustard, orange-red and light warm gray; natural asymmetry of stance, empty hand relaxed near waist, other down; brim/rope ties integral clothing rather than a prop.
- female：生成側首圖帽下與肩間實白背景矩形殘留，局修1仍有褐色半透矩形（α66–151），局修2又明顯白殘；因此重新直接參考F3重製，保留花編超寬平簷、橙交領、花帘短圍片、煙灰燈籠膝褲、黃色襪及繩鞋、後束髮與身份。深淺底及放大帽下透明孔實看清淨，無矩形背景或半透明霧，帽全弧、手足完整。；獨審首圖帽下肩間白色背景殘留，兩次局修仍C（灰膜及白塊），最終重製後空隙α=0且實看雙底無殘留；橘交領、膨褲、黃襪、繩鞋與花結寬帽完整。；原PNG 2,142,236 bytes、SHA-256 `0a6aa3c8992323a958c065d06a9a6bbd5d323c010008d02a261cdd3cc08cbead`；alpha≥8邊距[148, 11, 129, 20]。住宅03,10,16,37（58%／50%／93%，可見高度727px、bounds=[446, 439, 807, 1166]、無越界）。
  - 實際生成提示詞：One refined semi-realistic Japanese fantasy front-facing full-body player outfit game sprite. Directly reference attached official base for the exact same human face, jaw, grey-blue eyes, skin and youthful adult (18–20) body proportion, do not change identity. Modern refined material rendering matching base, natural relaxed standing, slight weight variation, whole face visible, both anatomically correct hands and feet complete. Replace entire original outfit. Single human with garment silhouette complete and at least ~2% long-edge genuinely transparent margin around all ornaments, hat, hair, shoes and soles; frame wider when needed for huge hats without shrinking human body excessively. Native portrait canvas, true RGBA transparent alpha background, no scenery, floor, ground shadow, text, logos, glow, weapon or props. Detailed fashionable crafted clothing, follow exactly described material, palette and structure.
Architecture academy 'Today Lend You An Eave', ordinary coastal market promenade wear. Enormously broad horizontal round woven straw sun hat, unique floral interlacing and alternating looping knots along brim in mustard yellow, orange-red and pale warm gray, brim with one slightly upturned corner, width well beyond shoulders; absolutely not conical, no actual roof. F3 pale silver-lilac long hair emerges BEHIND hat and in a low braid down back, face fully visible. Orange cross-collar short blouse, five colored coarse woven fabric ties, waist knot and decorative short curtain panel apron formed from bound flower-like cloth and airy strip construction; smoke-grey balloon knee breeches visible under wrap panel (not skirt), mustard socks, flat rope strap sandals. Straw tassel earrings and waist pouch like folded fabric curtain, linen and coarse cotton. Natural front stance with slight bend elbow showing real knot and airy drape, other arm down.

## 02｜一般造型

- 正式識別ID：`outfit-23-02`
- 正式名稱：白日千窗
- 一般／進階定位：一般・曬房光衣
- 核心設計概念：把一個安靜房室的光影穿成典雅染色棉紗衣，不穿著整間房。
- 學院特色及世界觀關聯：§2曬房間的地方與蓮池在屋頂。
- 文化、文明及時代方向：近東古代透光織物：矩形布幅折襟、內襯不透的衣層、真經緯稀密變化。
- 整體服裝輪廓：齊踝兩層輕紗直襬，前胸方正摺疊。
- 主要配色：淺茶、粉橙、象牙、藕。
- 材質及服裝結構：透光薄棉、細棉斜紋、貝扣。
- 男女共同辨識元素：稀密織成方格實影，內層暖色，衣襬的格紋逐漸散淡。
- 男性完整造型設計：M3額束窄藕色棉帶露短髮，象牙內短領衣，粉橙及踝紗衣由腋側縫接、華麗寬袖一層，白寬腰布、茶短底褲與棕編鞋。
- 女性完整造型設計：F3長髮後盤半圈尾辮垂足髖，淡茶對襟內衣連接寬直長裙，外罩無扣方摺紗衣、下領露面，白長袖與踝部紗襪及貝扣淺鞋。
- 髮型、頭飾、鞋靴及配件：雙人各佩小方格胸針與耳墜。
- 特殊奇幻元素：無真窗格投影、靜態稀密織面。
- 母體辨識保護及生成注意事項：臉髮瞳色膚色比例不變。
- 與同院及跨院造型的差異化要求：01為麥桿大帽沿、粗麻短裹裙褲的棚市巡遊衣；03以漆革雕木、層檐肩與筆直長甲作建築典禮衣。本款以透光薄棉、內外兩層直幅長衣與正面方摺肩胸呈曬房柔光，沒有硬質甲裙或巨大帽沿。

- 本輪裁決及文字終驗：P2；來源 new-B-23-02；第二次全校擇優：採近東古代輕紗直幅、兩層透光窗布，避09-03與24-01球膜罩及25-02科技網；曬房採光依舊直接，可讀透光內外層；全校終驗 A：A A：去除球肩膜及貼腿短裝，男女矩幅及踝直疏密薄棉紗有內襯和方正摺襟，借古近東裹布衣技底，不是09-03撐膜或24-01防濕科技。稀密方格及散淡衣襬給曬房地方特徵。；B A：近東古代透光棉紗有實體內襯與經緯格影，男斜折紗衣女無扣方摺罩形明確，不再與24/40科幻球膜相似。；C A：古代薄棉雙層直幅，稀密格真經緯而非科幻透明球罩；男寬袖外紗及底褲，女對襟長裙罩紗，自然光而非技裝，與09-03完全分離。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第五批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-23-02-male-front](02/male-front.webp)|A/A|B/B|1024×1536|332,254|`f6a4c7f3108381bb854c4e4159f0f0e3f2261cfe6968e5206d910f23a41169c2`|
|女|[outfit-23-02-female-front](02/female-front.webp)|A/A|A/A|1024×1536|318,350|`9e5c84bdf54f8da25830529f34bab63a666b50eaee3d64383523c7469078b7bb`|

- Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側M3額束露髮、象牙內短領、粉橙及踝雙層直紗、胸肩方摺、大單層寬袖、白腰、茶底褲與棕編鞋，疏密方格織面與實襯可見，非投影科技；輪廓手足與深淺底真透明良好。；獨審桃橙棉紗格織外袍、內衣與白腰帶，近東文明長衣輪廓正確，紗袖透光感略弱但核心織密梯度與白內層可讀。；原PNG 2,177,045 bytes、SHA-256 `d7202039a9075ab83f9f62842998ce23205b883794757d349e7b12699d6df517`；alpha≥8邊距[174, 12, 174, 15]。住宅03,10,37（58%／50%／93%，可見高度727px、bounds=[464, 439, 790, 1166]、無越界）。
  - 實際生成提示詞：One refined semi-realistic Japanese fantasy front-facing full-body player outfit game sprite. Directly reference attached official base for the exact same human face, jaw, grey-blue eyes, skin and youthful adult (18–20) body proportion, do not change identity. Modern refined material rendering matching base, natural relaxed standing, slight weight variation, whole face visible, both anatomically correct hands and feet complete. Replace entire original outfit. Single human with garment silhouette complete and at least ~2% long-edge genuinely transparent margin around all ornaments, hat, hair, shoes and soles; frame wider when needed for huge hats without shrinking human body excessively. Native portrait canvas, true RGBA transparent alpha background, no scenery, floor, ground shadow, text, logos, glow, weapon or props. Detailed fashionable crafted clothing, follow exactly described material, palette and structure.
Architecture academy 'Thousand Windows in Daylight', ordinary sun-room light garment, ancient Near Eastern transparent cotton gauze craft, no tech, no supernatural glow. M3 warm silver-grey short hair gently bound with thin lotus-grey cotton forehead band. Ivory short collar inner garment and short tea-brown opaque underlying trousers, pale pink-orange ankle-length RECTANGULAR double-layer gauze garment joined at sides below armpits with squared folded chest panels and a single very elegant broad airy sleeve layer, cotton gauze over opaque warm underlining (body NOT transparent). Broad white soft waist sash. Traditional rectangular fabric construction; genuine woven variable warp/weft density creates repeated subtle square grid shadows over warmer inner layer, fading progressively toward ankle hem (not printed neon geometry); warm pale tea ochre, pink orange, ivory and lotus muted tones. Brown woven shoes, tiny square-grid brooch and earring. Natural forward relaxed expression, hands held slightly outward to show gauze sleeves, no inflated membrane or armor.
- female：生成側F3銀紫半圈收髮與垂辮、茶對襟直裙實襯、粉橙無扣方摺薄紗罩衣、白長袖及踝襪貝扣鞋；方格疏密透光編織與衣襬散淡均明顯，非科幻膜。深淺底輪廓完整、手足自然。；獨審格織外衣透光梯度深淺底清楚，側辮、茶色交疊內衣及鞋襪完整，F3自然。；原PNG 1,999,805 bytes、SHA-256 `493164dab3645254e2aa1b23f2243e5dc76d429ca2f6cc868a58662bec582b0a`；alpha≥8邊距[229, 10, 255, 15]。住宅03,10,37（58%／50%／93%，可見高度727px、bounds=[496, 439, 757, 1166]、無越界）。
  - 實際生成提示詞：One refined semi-realistic Japanese fantasy front-facing full-body player outfit game sprite. Directly reference attached official base for the exact same human face, jaw, grey-blue eyes, skin and youthful adult (18–20) body proportion, do not change identity. Modern refined material rendering matching base, natural relaxed standing, slight weight variation, whole face visible, both anatomically correct hands and feet complete. Replace entire original outfit. Single human with garment silhouette complete and at least ~2% long-edge genuinely transparent margin around all ornaments, hat, hair, shoes and soles; frame wider when needed for huge hats without shrinking human body excessively. Native portrait canvas, true RGBA transparent alpha background, no scenery, floor, ground shadow, text, logos, glow, weapon or props. Detailed fashionable crafted clothing, follow exactly described material, palette and structure.
Architecture academy 'Thousand Windows in Daylight', ordinary sun-room light garment, ancient Near Eastern transparent cotton gauze craft. F3 pale silver-lilac waist-long hair arranged with back half-circle pinned up and trailing braid down to hip, clear face. Pale tea straight long skirt joined to front-overlap matching inner top (opaque warm fabric), overlaid by airy ankle-length unbuttoned rectangular folded gauze outer garment, square-folded chest and shoulder construction, reveal the inner neckline, full white long sleeves. Rectangular straight fall, gentle pink-orange ivory tea-lotus warm palette. Real woven cotton density produces square window-like shadow grid gradually dispersing toward hem, double-layer cloth and opaque underlying body, no tech or projected light; fine shell-button light shoes and thin sheer ankle socks, subtle square-grid brooch and earrings. Refined ancient wrapped cloth, not puffed bubble or armored membrane. Comfortable calm front stance, gentle weight shift with hands relaxed slightly away from torso.

## 03｜進階造型

- 正式識別ID：`outfit-23-03`
- 正式名稱：柱冠之上
- 一般／進階定位：進階・建築儀典
- 核心設計概念：以白簷海中層層白屋殼與栗紅棚脊譯成能收藏的巨構守禮衣，非穿著模型或時裝。
- 學院特色及世界觀關聯：一§白簷海真屋頂為街池，栗紅棚底；屋白不承重。
- 文化、文明及時代方向：古代高原石城的盛裝甲衣：皮布承重，縱向雕木條與漆革瓦片縫接。
- 整體服裝輪廓：如石柱般穩固的長體量，肩部雙檐連續層級，正面中央敞開。
- 主要配色：石灰白、栗紅、孔雀墨綠
- 材質及服裝結構：漆革、金線、雕木、厚羅
- 男女共同辨識元素：方柱形領冠與雙層曲面肩檐，紅扣穿過綠色交織紋固定，衣緣白瓦垂片。
- 男性完整造型設計：M3頭戴平頂四角低冠，銀髮露前額，白漆片魚鱗胸甲下接三幅筆直紅長甲裙，綠羅寬袖、米白護腿及雕木底鞋。
- 女性完整造型設計：F3長髮盤背長辮，半環方柱冠；白赤雙層肩瓣配收束 X 式革甲，深綠及踝六幅開衩甲裙露布護膝、漆白尖鞋。
- 髮型、頭飾、鞋靴及配件：玉質柱扣、肩上織帶垂穗。
- 特殊奇幻元素：柱甲完全靜態，由布革吊帶固定。
- 母體辨識保護及生成注意事項：保留原臉、眼髮及人形。
- 與同院及跨院造型的差異化要求：相比01寬帽沿及粗棉麻棚市短衣、02內外兩層薄棉直身齊踝曬房光衣，本款是漆革、雕木與厚羅層檐肩、筆直開幅長甲裙，形成穩重柱身的古代建築儀典衣。

- 本輪裁決及文字終驗：P2；來源 new-C-23-03；白簷海與栗紅棚脊的建築性變成甲片層級真主輪廓，非腰掛雕塑或長西服；與日照柔膜、編帽民俗形成三種收藏體驗，須明確漆革木條屬衣構、不新增真能力；全校終驗 A：A A：方柱冠雙曲檐肩、瓦片長甲裙和雕木鞋，以棚脊瓦件承重而非古代民族標籤，具有儀典分量。；B A：柱冠、雙檐甲層、整身漆革真是高原建築古儀，雙版甲袖及腿鞋完整。；C A：雙檐肩瓦連接及甲裙縱柱，建築儀衣明確不同巨構機甲。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第五批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-23-03-male-front](03/male-front.webp)|A/A|A/A|1024×1536|393,270|`1c159e9c253219c0876c0397ba97a49ac36e38f2f31ece4c0b365d7fd7a55fbd`|
|女|[outfit-23-03-female-front](03/female-front.webp)|B/B|A/A|1024×1536|388,432|`8cd3371b506bbd8a0a529c53de7e6e277e580692f33dffa6a157af47c1159dd8`|

- Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側M3露額平頂四角低冠、白漆片魚鱗胸甲、實體雙層檐曲肩與綠帶紅扣固定、三條栗紅直長甲裙白瓦垂片、綠羅寬袖、米白護腿和雕木底鞋皆清楚；非長袍、真甲衣結構。透明深淺底及手足完整。；獨審高地建築雙檐、四角柱冠、白漆鱗甲胸與三紅直甲片，結構清楚，冠及足完整。；原PNG 2,262,709 bytes、SHA-256 `e5192fa0b390e6e5052a32a2459e6285a68484817e2fa82e2c862b0200b5778e`；alpha≥8邊距[179, 11, 188, 23]。住宅03,10,37（58%／50%／93%，可見高度727px、bounds=[468, 439, 787, 1166]、無越界）。
  - 實際生成提示詞：One refined semi-realistic Japanese fantasy front-facing full-body player outfit game sprite. Directly reference attached official base for the exact same human face, jaw, grey-blue eyes, skin and youthful adult (18–20) body proportion, do not change identity. Modern refined material rendering matching base, natural relaxed standing, slight weight variation, whole face visible, both anatomically correct hands and feet complete. Replace entire original outfit. Single human with garment silhouette complete and at least ~2% long-edge genuinely transparent margin around all ornaments, hat, hair, shoes and soles; frame wider when needed for huge hats without shrinking human body excessively. Native portrait canvas, true RGBA transparent alpha background, no scenery, floor, ground shadow, text, logos, glow, weapon or props. Detailed fashionable crafted clothing, follow exactly described material, palette and structure.
Architecture academy 'Above the Column Crown', ADVANCED ancient highland architectural ceremonial ARMOR garment, not a robe, not a building model. M3 warm silver-grey short hair with forehead visible under low flat-topped four-corner square crown reminiscent of a column cap. White overlapping lacquered leather fish-scale breastplate on thick supporting cloth, squared structural column collar/crown profile, double continuous tiered CURVED EAVE-LIKE shoulder plates with visible red fasteners through deep peacock-green woven straps. Chest opens centrally along fastening line. Three distinct LONG straight chestnut-red armored skirt panels extending down legs with gaps (not fabric skirt), white tile-edge dangling segmented strips, deep green roomy heavy gauze silk sleeves, ivory leg guards, carved wooden sole shoes. Lime white, chestnut red, dark peacock green with restrained gold thread, jade column fasteners and hanging shoulder tassels. Clearly material wood carving and lacquer leather curving tile plates as clothing structure strapped via cloth, static no external mechanical functions. Strong front natural stance with hands at sides but visible, armor silhouette column-like.
- female：生成側F3銀紫長辮、半環方柱冠、白赤雙檐曲肩、X革甲交織紅扣玉扣、墨綠縱柱開衩甲裙、布護膝及白尖鞋皆呈建築儀甲實構，非長袍或模型。冠頂7px安全距較窄但實物完整，深淺底及雙手輪廓可採。；獨審柱冠、白紅雙檐、深綠六片裙甲及白尖鞋有建築文明工藝，與男版同主題不同甲裙剪裁。；原PNG 2,258,295 bytes、SHA-256 `242829c53750ee2052b66a2d784331d60b66d7c615164b70bb70484bd493f5ee`；alpha≥8邊距[182, 7, 193, 13]。住宅03,10,37（58%／50%／93%，可見高度728px、bounds=[471, 438, 783, 1166]、無越界）。
  - 實際生成提示詞：One refined semi-realistic Japanese fantasy front-facing full-body player outfit game sprite. Directly reference attached official base for the exact same human face, jaw, grey-blue eyes, skin and youthful adult (18–20) body proportion, do not change identity. Modern refined material rendering matching base, natural relaxed standing, slight weight variation, whole face visible, both anatomically correct hands and feet complete. Replace entire original outfit. Single human with garment silhouette complete and at least ~2% long-edge genuinely transparent margin around all ornaments, hat, hair, shoes and soles; frame wider when needed for huge hats without shrinking human body excessively. Native portrait canvas, true RGBA transparent alpha background, no scenery, floor, ground shadow, text, logos, glow, weapon or props. Detailed fashionable crafted clothing, follow exactly described material, palette and structure.
Architecture academy 'Above the Column Crown', ADVANCED ancient highland architectural ceremonial ARMOR garment, not a robe, not a miniature building. F3 long pale silver-lilac hair arranged in braided updo behind with long back braid, half-ring square column-cap crown, face clear. White/chestnut-red TWO tier eave-shaped curved layered shoulder petals visibly attached to fitted X-shaped leather armor bodice via jade column clasps and interwoven dark peacock green straps with red fasteners. Six distinct long slit armor skirt panels reaching ankle in deep peacock green with lacquered white tile-edge strips, front panels opening clearly to reveal textile knee guards, lacquer-white pointed shoes. Lime white, chestnut red and dark peacock green, gold threads sparingly. Lacquered leather, carved wood strips, heavy woven gauze cloth, supporting textile straps; integrated architectural protective clothing with true material structure and strong column-like tall vertical silhouette, not flowing gown, no robot or floating panels. Natural graceful frontal stance, both empty hands relaxed naturally, feet visible.


## 生成者原始紀錄

# 23 建築學院生成自檢

正式M3/F3直接參考，六個獨立ImageGen請求並行，2026-12-26T05:34:38.191Z 至 2026-12-26T05:43:26.034463+00:00。6首生；2次局修（01女殘留未修成），1次完整重製（成功），0工具失敗。首自檢A3/B2/C1、終A4/B2。六圖原生1024×1536，深淺底與原像素透明孔實看。

## 01 male

返回 2026-12-26T05:35:27.016Z：B/B；M3原臉及銀灰鬢、橙黃粗麻短衣五色實繩結、膝長窄裹裙、短襪繩帶鞋、腰掛折簾袋，巨幅平圓花草編帽主輪廓充分。帽頂低α觸邊，實看編頂弧完整未裁，深淺底清楚，B可採。

實際提示詞：One refined semi-realistic Japanese fantasy front-facing full-body player outfit game sprite. Directly reference attached official base for the exact same human face, jaw, grey-blue eyes, skin and youthful adult (18–20) body proportion, do not change identity. Modern refined material rendering matching base, natural relaxed standing, slight weight variation, whole face visible, both anatomically correct hands and feet complete. Replace entire original outfit. Single human with garment silhouette complete and at least ~2% long-edge genuinely transparent margin around all ornaments, hat, hair, shoes and soles; frame wider when needed for huge hats without shrinking human body excessively. Native portrait canvas, true RGBA transparent alpha background, no scenery, floor, ground shadow, text, logos, glow, weapon or props. Detailed fashionable crafted clothing, follow exactly described material, palette and structure.
Architecture academy 'Today Lend You An Eave', ordinary coastal market promenade wear. An unusually huge horizontal flat ROUND straw hat brim, woven intricately with alternating looped knots and floral woven bands of mustard-yellow, orange-red and pale warm grey; very broad shelter brim extends far beyond shoulders, brim tip gently raised, clearly straw-fiber material, rolled brim shape not a pointed conical hat, brim not a rooftop model. Wearer M3 visible warm silver gray sideburns and face below hat. Coarse linen/cotton short-sleeve upper garment, oblique binding of two flax rectangular strips across chest and belly creating long straight fitted cylindrical wrap skirt to knee (not trousers), five ordinary colored woven ties with genuine knots, lower knees exposed with short fitted socks, rope-sole sandals. Tiny straw woven earrings, waist pouch of folded fabric curtain. Mustard, orange-red and light warm gray; natural asymmetry of stance, empty hand relaxed near waist, other down; brim/rope ties integral clothing rather than a prop.

## 01 female

返回 2026-12-26T05:39:43.028Z：C/A；首圖帽下與肩間實白背景矩形殘留，局修1仍有褐色半透矩形（α66–151），局修2又明顯白殘；因此重新直接參考F3重製，保留花編超寬平簷、橙交領、花帘短圍片、煙灰燈籠膝褲、黃色襪及繩鞋、後束髮與身份。深淺底及放大帽下透明孔實看清淨，無矩形背景或半透明霧，帽全弧、手足完整。

實際提示詞：One refined semi-realistic Japanese fantasy front-facing full-body player outfit game sprite. Directly reference attached official base for the exact same human face, jaw, grey-blue eyes, skin and youthful adult (18–20) body proportion, do not change identity. Modern refined material rendering matching base, natural relaxed standing, slight weight variation, whole face visible, both anatomically correct hands and feet complete. Replace entire original outfit. Single human with garment silhouette complete and at least ~2% long-edge genuinely transparent margin around all ornaments, hat, hair, shoes and soles; frame wider when needed for huge hats without shrinking human body excessively. Native portrait canvas, true RGBA transparent alpha background, no scenery, floor, ground shadow, text, logos, glow, weapon or props. Detailed fashionable crafted clothing, follow exactly described material, palette and structure.
Architecture academy 'Today Lend You An Eave', ordinary coastal market promenade wear. Enormously broad horizontal round woven straw sun hat, unique floral interlacing and alternating looping knots along brim in mustard yellow, orange-red and pale warm gray, brim with one slightly upturned corner, width well beyond shoulders; absolutely not conical, no actual roof. F3 pale silver-lilac long hair emerges BEHIND hat and in a low braid down back, face fully visible. Orange cross-collar short blouse, five colored coarse woven fabric ties, waist knot and decorative short curtain panel apron formed from bound flower-like cloth and airy strip construction; smoke-grey balloon knee breeches visible under wrap panel (not skirt), mustard socks, flat rope strap sandals. Straw tassel earrings and waist pouch like folded fabric curtain, linen and coarse cotton. Natural front stance with slight bend elbow showing real knot and airy drape, other arm down.

追加請求1提示詞：Precisely edit the attached existing outfit sprite only: remove the small opaque white background remnant in the triangular opening immediately underneath the large straw hat brim on viewer's LEFT, between the hat lower rim, the character's visible silver-lilac hair and orange shoulder. Make that opening genuinely transparent alpha, identical to surrounding empty background. Keep every other pixel/content visually as close as possible: face and M3/F3 identity, silver-lilac braid, huge woven floral straw brim entire silhouette, orange cross-collar, linen woven knot curtain apron, smoke gray knee breeches, mustard socks, rope sandals, same pose and canvas. No white fill/background anywhere; true RGBA transparency. Entire head, hat, hands and shoes must remain fully inside canvas, no clipping. Do not redesign, recolor, move or replace anything else. No shadows, logos, scenery.

追加請求2提示詞：Exact local transparency correction of attached sprite, not redesign. Immediately under hat on viewer LEFT, there is a small dark brown rectangular semitransparent block between lower hat silhouette and shoulder, next to the silver braid. It is NOT cloth, hair, shadow, or ornament. Remove ENTIRE rectangular patch including ALL its alpha coverage. The hole must be true empty alpha zero, equal to outside background, no fog/shadow/residue. Preserve every other part of garment, all embroidery, face, hair, head, fingers, pose, sandals, proportions and native portrait dimensions. No shadows at all in empty space. Hat underside is connected only through the head/hair, not shoulder; the visible wedge under the brim and beside the hair must show background THROUGH it. Ensure entire silhouette complete and no edge crop. Output clean transparent RGBA PNG.

追加請求3提示詞：One refined semi-realistic Japanese fantasy front-facing full-body player outfit game sprite. Directly reference attached official base for the exact same human face, jaw, grey-blue eyes, skin and youthful adult (18–20) body proportion, do not change identity. Modern refined material rendering matching base, natural relaxed standing, slight weight variation, whole face visible, both anatomically correct hands and feet complete. Replace entire original outfit. Single human with garment silhouette complete and at least ~2% long-edge genuinely transparent margin around all ornaments, hat, hair, shoes and soles; frame wider when needed for huge hats without shrinking human body excessively. Native portrait canvas, true RGBA transparent alpha background, no scenery, floor, ground shadow, text, logos, glow, weapon or props. Detailed fashionable crafted clothing, follow exactly described material, palette and structure.
Architecture academy 'Today Lend You An Eave', ordinary coastal market promenade wear. Enormously broad horizontal round woven straw sun hat, unique floral interlacing and alternating looping knots along brim in mustard yellow, orange-red and pale warm gray, brim with one slightly upturned corner, width well beyond shoulders; absolutely not conical, no actual roof. F3 pale silver-lilac long hair emerges BEHIND hat and in a low braid down back, face fully visible. Orange cross-collar short blouse, five colored coarse woven fabric ties, waist knot and decorative short curtain panel apron formed from bound flower-like cloth and airy strip construction; smoke-grey balloon knee breeches visible under wrap panel (not skirt), mustard socks, flat rope strap sandals. Straw tassel earrings and waist pouch like folded fabric curtain, linen and coarse cotton. Natural front stance with slight bend elbow showing real knot and airy drape, other arm down.
Generate new independent composition from official base, not edit any previous candidate. Make absolutely every hole around hat brim and shoulder truly transparent alpha. Leave clearly visible empty gap under either hat rim on both sides of head, no rectangular fill. Increase headroom and limit hat tilt so the entire outer curve has space. Keep human face and complete feet unchanged. Wide straw brim, hair braid primarily behind shoulder/top back with face unobscured; waist knot curtain panel and knee pants must remain distinctive.

## 02 male

返回 2026-12-26T05:36:11.814Z：A/A；M3額束露髮、象牙內短領、粉橙及踝雙層直紗、胸肩方摺、大單層寬袖、白腰、茶底褲與棕編鞋，疏密方格織面與實襯可見，非投影科技；輪廓手足與深淺底真透明良好。

實際提示詞：One refined semi-realistic Japanese fantasy front-facing full-body player outfit game sprite. Directly reference attached official base for the exact same human face, jaw, grey-blue eyes, skin and youthful adult (18–20) body proportion, do not change identity. Modern refined material rendering matching base, natural relaxed standing, slight weight variation, whole face visible, both anatomically correct hands and feet complete. Replace entire original outfit. Single human with garment silhouette complete and at least ~2% long-edge genuinely transparent margin around all ornaments, hat, hair, shoes and soles; frame wider when needed for huge hats without shrinking human body excessively. Native portrait canvas, true RGBA transparent alpha background, no scenery, floor, ground shadow, text, logos, glow, weapon or props. Detailed fashionable crafted clothing, follow exactly described material, palette and structure.
Architecture academy 'Thousand Windows in Daylight', ordinary sun-room light garment, ancient Near Eastern transparent cotton gauze craft, no tech, no supernatural glow. M3 warm silver-grey short hair gently bound with thin lotus-grey cotton forehead band. Ivory short collar inner garment and short tea-brown opaque underlying trousers, pale pink-orange ankle-length RECTANGULAR double-layer gauze garment joined at sides below armpits with squared folded chest panels and a single very elegant broad airy sleeve layer, cotton gauze over opaque warm underlining (body NOT transparent). Broad white soft waist sash. Traditional rectangular fabric construction; genuine woven variable warp/weft density creates repeated subtle square grid shadows over warmer inner layer, fading progressively toward ankle hem (not printed neon geometry); warm pale tea ochre, pink orange, ivory and lotus muted tones. Brown woven shoes, tiny square-grid brooch and earring. Natural forward relaxed expression, hands held slightly outward to show gauze sleeves, no inflated membrane or armor.

## 02 female

返回 2026-12-26T05:38:50.095Z：A/A；F3銀紫半圈收髮與垂辮、茶對襟直裙實襯、粉橙無扣方摺薄紗罩衣、白長袖及踝襪貝扣鞋；方格疏密透光編織與衣襬散淡均明顯，非科幻膜。深淺底輪廓完整、手足自然。

實際提示詞：One refined semi-realistic Japanese fantasy front-facing full-body player outfit game sprite. Directly reference attached official base for the exact same human face, jaw, grey-blue eyes, skin and youthful adult (18–20) body proportion, do not change identity. Modern refined material rendering matching base, natural relaxed standing, slight weight variation, whole face visible, both anatomically correct hands and feet complete. Replace entire original outfit. Single human with garment silhouette complete and at least ~2% long-edge genuinely transparent margin around all ornaments, hat, hair, shoes and soles; frame wider when needed for huge hats without shrinking human body excessively. Native portrait canvas, true RGBA transparent alpha background, no scenery, floor, ground shadow, text, logos, glow, weapon or props. Detailed fashionable crafted clothing, follow exactly described material, palette and structure.
Architecture academy 'Thousand Windows in Daylight', ordinary sun-room light garment, ancient Near Eastern transparent cotton gauze craft. F3 pale silver-lilac waist-long hair arranged with back half-circle pinned up and trailing braid down to hip, clear face. Pale tea straight long skirt joined to front-overlap matching inner top (opaque warm fabric), overlaid by airy ankle-length unbuttoned rectangular folded gauze outer garment, square-folded chest and shoulder construction, reveal the inner neckline, full white long sleeves. Rectangular straight fall, gentle pink-orange ivory tea-lotus warm palette. Real woven cotton density produces square window-like shadow grid gradually dispersing toward hem, double-layer cloth and opaque underlying body, no tech or projected light; fine shell-button light shoes and thin sheer ankle socks, subtle square-grid brooch and earrings. Refined ancient wrapped cloth, not puffed bubble or armored membrane. Comfortable calm front stance, gentle weight shift with hands relaxed slightly away from torso.

## 03 male

返回 2026-12-26T05:38:00.016Z：A/A；M3露額平頂四角低冠、白漆片魚鱗胸甲、實體雙層檐曲肩與綠帶紅扣固定、三條栗紅直長甲裙白瓦垂片、綠羅寬袖、米白護腿和雕木底鞋皆清楚；非長袍、真甲衣結構。透明深淺底及手足完整。

實際提示詞：One refined semi-realistic Japanese fantasy front-facing full-body player outfit game sprite. Directly reference attached official base for the exact same human face, jaw, grey-blue eyes, skin and youthful adult (18–20) body proportion, do not change identity. Modern refined material rendering matching base, natural relaxed standing, slight weight variation, whole face visible, both anatomically correct hands and feet complete. Replace entire original outfit. Single human with garment silhouette complete and at least ~2% long-edge genuinely transparent margin around all ornaments, hat, hair, shoes and soles; frame wider when needed for huge hats without shrinking human body excessively. Native portrait canvas, true RGBA transparent alpha background, no scenery, floor, ground shadow, text, logos, glow, weapon or props. Detailed fashionable crafted clothing, follow exactly described material, palette and structure.
Architecture academy 'Above the Column Crown', ADVANCED ancient highland architectural ceremonial ARMOR garment, not a robe, not a building model. M3 warm silver-grey short hair with forehead visible under low flat-topped four-corner square crown reminiscent of a column cap. White overlapping lacquered leather fish-scale breastplate on thick supporting cloth, squared structural column collar/crown profile, double continuous tiered CURVED EAVE-LIKE shoulder plates with visible red fasteners through deep peacock-green woven straps. Chest opens centrally along fastening line. Three distinct LONG straight chestnut-red armored skirt panels extending down legs with gaps (not fabric skirt), white tile-edge dangling segmented strips, deep green roomy heavy gauze silk sleeves, ivory leg guards, carved wooden sole shoes. Lime white, chestnut red, dark peacock green with restrained gold thread, jade column fasteners and hanging shoulder tassels. Clearly material wood carving and lacquer leather curving tile plates as clothing structure strapped via cloth, static no external mechanical functions. Strong front natural stance with hands at sides but visible, armor silhouette column-like.

## 03 female

返回 2026-12-26T05:37:06.102Z：B/B；F3銀紫長辮、半環方柱冠、白赤雙檐曲肩、X革甲交織紅扣玉扣、墨綠縱柱開衩甲裙、布護膝及白尖鞋皆呈建築儀甲實構，非長袍或模型。冠頂7px安全距較窄但實物完整，深淺底及雙手輪廓可採。

實際提示詞：One refined semi-realistic Japanese fantasy front-facing full-body player outfit game sprite. Directly reference attached official base for the exact same human face, jaw, grey-blue eyes, skin and youthful adult (18–20) body proportion, do not change identity. Modern refined material rendering matching base, natural relaxed standing, slight weight variation, whole face visible, both anatomically correct hands and feet complete. Replace entire original outfit. Single human with garment silhouette complete and at least ~2% long-edge genuinely transparent margin around all ornaments, hat, hair, shoes and soles; frame wider when needed for huge hats without shrinking human body excessively. Native portrait canvas, true RGBA transparent alpha background, no scenery, floor, ground shadow, text, logos, glow, weapon or props. Detailed fashionable crafted clothing, follow exactly described material, palette and structure.
Architecture academy 'Above the Column Crown', ADVANCED ancient highland architectural ceremonial ARMOR garment, not a robe, not a miniature building. F3 long pale silver-lilac hair arranged in braided updo behind with long back braid, half-ring square column-cap crown, face clear. White/chestnut-red TWO tier eave-shaped curved layered shoulder petals visibly attached to fitted X-shaped leather armor bodice via jade column clasps and interwoven dark peacock green straps with red fasteners. Six distinct long slit armor skirt panels reaching ankle in deep peacock green with lacquered white tile-edge strips, front panels opening clearly to reveal textile knee guards, lacquer-white pointed shoes. Lime white, chestnut red and dark peacock green, gold threads sparingly. Lacquered leather, carved wood strips, heavy woven gauze cloth, supporting textile straps; integrated architectural protective clothing with true material structure and strong column-like tall vertical silhouette, not flowing gown, no robot or floating panels. Natural graceful frontal stance, both empty hands relaxed naturally, feet visible.
## 獨立美術審查紀錄

獨審者B未參與生成，實看母體及原圖深淺底、01女原始、兩次局修與重製，初A4/B1/C1，終A5/B1；重製後兩個帽肩空隙取樣點0.36W/0.19H及0.38W/0.18H均alpha=0，無光暈。寬簷旅衣、棉紗格織長服、雙檐建築儀甲三主題差異清楚。
- 01 male: A→A，寬編織平帽、黃橙灰繩結與短褐直裹裙，帽頂留邊略窄但輪廓完整，M3手足自然。
- 01 female: C→A，首圖帽下肩間白色背景殘留，兩次局修仍C（灰膜及白塊），最終重製後空隙α=0且實看雙底無殘留；橘交領、膨褲、黃襪、繩鞋與花結寬帽完整。
- 02 male: B→B，桃橙棉紗格織外袍、內衣與白腰帶，近東文明長衣輪廓正確，紗袖透光感略弱但核心織密梯度與白內層可讀。
- 02 female: A→A，格織外衣透光梯度深淺底清楚，側辮、茶色交疊內衣及鞋襪完整，F3自然。
- 03 male: A→A，高地建築雙檐、四角柱冠、白漆鱗甲胸與三紅直甲片，結構清楚，冠及足完整。
- 03 female: A→A，柱冠、白紅雙檐、深綠六片裙甲及白尖鞋有建築文明工藝，與男版同主題不同甲裙剪裁。
## 住宅合成與正式技術驗收

主協調者實看03與10十二張、16追加01男女、37追加全部6張，共20張：寬簷與帽肩真正空氣孔在暖/冷背景均無白塊或霧幕，重製01女保持帽與肩、身份、足底；02格織紗對比和03雙檐儀甲層面輪廓完整，無越界。六組深淺原PNG/WebP無新增瑕疵，Alpha逐像素一致。20張全部通過（非實機）。兩局修與一重製在技驗前完成，僅23-01女重製，其他不重抽。


## 院別統計

首生6、局修2、重製1、工具失敗0；初次自檢A3/B2/C1/D0、最終自檢A4/B2/C0/D0；獨立初審A4/B1/C1/D0、終審A5/B1/C0/D0。原PNG 12,886,295 bytes，WebP 2,114,266 bytes；12張基本住宅合成加8張追加，共20。生成單元實際起止2026-12-26T05:34:38.191Z～2026-12-26T05:43:26.034463+00:00，其餘時間見上述原始紀錄及整批統整。平行工作不加總為牆鐘。六張合格正式匯入；ChatGPT外部A、使用者14:01:59正式接受並結案（B保留）。


### 方案B造型改善｜23-02-female

- 候選：OpenAI ImageGen，獨立於原圖及母體直接參考。
- 新舊獨立判斷：A，採用新圖。粗辮後移至肩後，原粉色格紗與肩飾完整顯露；臉、色、服裝廓型和半透明材質未見退步。仍可見側辮尾，髮型分類以實圖為準。
- 生成紀錄：{"id": "23-02-female", "prompt": "Use case: identity-preserve, exact targeted edit of an existing finished fantasy RPG character asset. Image 1 is the original complete outfit and edit target, image 2 is the ONLY character-identity reference F3. Only relocate the existing single silver-lilac braid from the front across her chest to the rear outside edge of her shoulder, naturally descending down to the waist behind her body, still visibly long and braided from the side. Uncover the existing peach pink grid-pattern sheer shoulder overlay and neckline. Precisely retain the original outfit, sheer grid weave and actual translucent external cloth alpha, cream cross-collar gown, earrings, small gold grid hair clasps, sash, shoes, leg stance, arms. Retain same recognizable face, gray-blue eyes, skin, 18-20 adult age, 7–7.5 head anatomy, natural semi-realistic refined painterly style, all non-target areas essentially unchanged. Single character in full front portrait, hands and head and shoes entirely inside original 2:3 composition, native high-res transparent RGBA, actual transparent background and gaps, no glow/haze, shadows, floor, objects or text.", "started": "2026-12-26T10:39:01.092Z", "ended": "2026-12-26T10:39:40.506Z", "calls": 1, "initial": 1, "repairs": 0, "regenerations": 0, "failures": 0, "selfReview": "A: 銀紫髮長辮已後移到肩外後側，前領和粉格透明覆肩完整顯露；原頭飾、配件、母體面貌、手足、姿態及衣形維持。原生1024×1536 RGBA alpha 0–254。待獨審擇優與實景透明驗證。", "source": "exec-72b42a4f-a182-45ac-87f4-1cf38a6f963c.png"}
- 正式技術：[1024, 1536]，298392 bytes，SHA256 db8f94bf9904917973aabbd52a502d6ee33bd1f4ad0ed06c46205fd0baa30855；Alpha逐像素一致，實看深淺底與住宅通過。
