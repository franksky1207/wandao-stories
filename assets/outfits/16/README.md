# 16 命運學院｜三款造型美術規劃及生產紀錄

**第四批正式量產：16院三款6／6內部美術及技術驗收合格、正式匯入，ChatGPT外部A及使用者正式結案。** 封版名稱和核心設計不變。

來源：[唯一正式學院完整創作稿](../../../world/academies/16-命運學院/完整創作稿.md)；[造型共同規範](../README.md)、[配置索引](../outfit-index.json)、[玩家母體](../00/README.md)及[全校橫向研究](../../../research/art/全校120款造型橫向美術研究.md)。本文件管理本院三主題設計與生產，不重複共同規則或另建平行索引。預定圖不等於可用素材；正式可用資料以[素材主表](../../manifest.json)為準。

## 01｜一般造型

- 正式識別ID：`outfit-16-01`
- 正式名稱：剩席遊客
- 一般／進階定位：一般・街坊留角節
- 核心設計概念：不蓋章與剩席的文化，使衣物像永遠留一處可加入的敞席，卻不露出身體
- 學院特色及世界觀關聯：留角城不蓋章、剩席、雙口杯與餘釉冠
- 文化、文明及時代方向：原創聚席民俗：雙層寬布用穿過開孔的粗繩扣體，刻意保留一截未縫邊
- 整體服裝輪廓：圓肘長上臂，腰側開孔露內布
- 主要配色：番茄紅、米橘、深茶藍
- 材質及服裝結構：粗絹、棉繩、釉石扣
- 男女共同辨識元素：雙腰繫索只有一端結實，另一端整齊保留一圈，襟邊圓未用孔
- 男性完整造型設計：男銀灰短髮綁米橘髮巾，深茶藍及膝寬領袍，番茄紅半身布從右袖裹到腰，左側開孔露米布，藍短褲及踝草皮鞋
- 女性完整造型設計：女長髮漆紅繩低束背辮，米橘長袖裡衣，大幅深藍布從雙肩繞腰成短腰袍，左腰空環與橘紅斜布，下搭淺色寬腿褲襪與紅靴
- 髮型、頭飾、鞋靴及配件：開口釉扣與未使用繩圈固定
- 特殊奇幻元素：留角只是一種穿法和禮俗，無命運效果
- 母體辨識保護及生成注意事項：原髮眼臉膚與自然姿態
- 與同院及跨院造型的差異化要求：粗絹長袍、紅藍斜裹及腰側開孔露內布呈留角節日常；02斜紋網布分岔鏈線科技旅衣偏探遊，03青銅斜甲、厚札長裳為守誓收藏。

- 本輪裁決及文字終驗：P1；來源 new-C-16-01；剩席遊客用刻意留下空環、未縫角的街坊聚席穿法而不是雙杯圖示，男女分別膝袍/短腰袍寬褲，共用粗索與開孔。02選不同的近未來導軌旅裝，03為金屬札甲，避免同院三套古袍；全校終驗 A：A A：男女寬幅繩索扣體、空繫環和未使用布孔呈留角禮俗而真身有內衣，獨特。；B A：保留未縫邊與空環真體現剩席，男女裹衣與閉合各具趣味且文化可見。；C A：寬布穿孔留席的腰環實參襟袍，內襯不裸露，符合風俗。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第四批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-16-01-male-front](01/male-front.webp)|A/A|A/A|1024×1536|288,032|`9c2be2823243be557c27ef7404fd006804e648c17d3949e9104f36236c9a6350`|
|女|[outfit-16-01-female-front](01/female-front.webp)|A/A|A/A|1024×1536|280,188|`d66cc3ccaa2df63a683c8cae18762ffa26edcd5fca637d7e5a5d0c667703b16d`|

- Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側深茶藍寬領袍、右袖紅布斜裹到腰、左側圈與真正開孔露米內布、粗繩一端繫牢另一端空環、短褲和草皮鞋精確，M3眉眼完整，頂部有效9px但無裁切。；獨審深茶藍袍、番茄紅裹布與留空腰環、米布內裡形成剩席禮俗，短藍褲與草皮鞋、M3身分完整。；原PNG 1,927,169 bytes、SHA-256 `dff847fa0b58b977f339fc16e9cdfec9a66631a3721dc7c1d477ddfe788716bf`；alpha≥8邊距[229, 9, 243, 28]。住宅03,10（58%／50%／93%，可見高度728px、bounds=[493, 438, 761, 1166]、無越界）。
  - 實際生成提示詞：Single premium refined semi-realistic Japanese fantasy RPG wardrobe character illustration. Use the attached OFFICIAL player identity as direct exact reference: preserve same facial features, bone structure, gray-blue eyes, skin tone, warm silver-gray male / pale silver-lilac female hair, adult 18-20 look, height, natural 7–7.5-head proportions and charm; replace initial clothes per outfit design below. Same refined realistic fabric rendering quality. Full body mostly frontal, natural subtle balance, empty relaxed hands visible, anatomically correct fingers, complete feet and every accessory. TRUE transparent background RGBA; no scene or floor, no shadow, no lettering. Ensure 25–35 pixels safety margin beyond hair/headgear and shoes in native 1024×1536 canvas. Any translucent garment component genuinely transparent in alpha so a dark or light background shows through; preserve opaque skin, wardrobe and structural detail.
剩席遊客 (destiny academy ordinary festival wear): original community gathering folk culture. Warm silver gray hair with oatmeal-orange cloth tied headband. Dark tea-blue knee-length broad-collar coarse-silk robe with round voluminous upper sleeves; tomato red half-body cloth wraps from the wearer's RIGHT sleeve to waist. On their LEFT waist, clearly visible circular unused opening in the outer layer reveals oatmeal cloth lining beneath, NOT bare skin. Two thick cotton waist ties, ONE securely tied, other deliberately left an empty circular loop attached, with open glazed-stone clasp and unused circular opening along lapel; some deliberately unstitched edge of the doubled fabric, thoughtfully neat. Blue shorts and ankle grass/leather shoes. Clay red, beige orange, deep tea blue. Casual friendly stance, soft bend one elbow without hiding left waist loop. No magical effect.
- female：生成側低束粗辮紅繩、深藍短腰裹袍和橙紅斜布、米橘內衣、淺寬腿與紅靴忠實，左腰空索環清楚、露內布無裸露。F3面容及深淺底完整。；獨審深藍短腰袍、米橘內衣斜布、左腰空環、淺寬腿與紅靴，F3髮眼保持，男女語彙一致。；原PNG 1,934,361 bytes、SHA-256 `e55925ceeccae9fd3db6f53575a82ed56e61527b2850b51e2256421453b0256b`；alpha≥8邊距[249, 20, 278, 17]。住宅03,10（58%／50%／93%，可見高度728px、bounds=[507, 438, 748, 1166]、無越界）。
  - 實際生成提示詞：Single premium refined semi-realistic Japanese fantasy RPG wardrobe character illustration. Use the attached OFFICIAL player identity as direct exact reference: preserve same facial features, bone structure, gray-blue eyes, skin tone, warm silver-gray male / pale silver-lilac female hair, adult 18-20 look, height, natural 7–7.5-head proportions and charm; replace initial clothes per outfit design below. Same refined realistic fabric rendering quality. Full body mostly frontal, natural subtle balance, empty relaxed hands visible, anatomically correct fingers, complete feet and every accessory. TRUE transparent background RGBA; no scene or floor, no shadow, no lettering. Ensure 25–35 pixels safety margin beyond hair/headgear and shoes in native 1024×1536 canvas. Any translucent garment component genuinely transparent in alpha so a dark or light background shows through; preserve opaque skin, wardrobe and structural detail.
剩席遊客 (destiny academy ordinary community gathering folk costume). Pale silver-lilac waist-length hair tied low into back braid with lacquer-red string. Oatmeal-orange long sleeve inner garment; huge dark tea-blue cloth wraps from both shoulders around waist forming SHORT belted robe, tomato-orange diagonal wrap panel. At wearer's LEFT waist a distinct unused broad circular opening/loop reveals intact oatmeal inner lining, NOT exposed skin. Two thick coarse cotton waist ties only one tied securely, another neatly retained as attached empty ring, open glazed-stone clasp and unused circular hole along lapel; deliberately unfinished folded fabric edge neatly kept. Pale wide-leg trousers/stockings and red boots. Attractive crafted coarse silk. Slight shift of hips and relaxed open hand near side, do not conceal empty hoop. No effects.

## 02｜一般造型

- 正式識別ID：`outfit-16-02`
- 正式名稱：下一站再決定
- 一般／進階定位：一般・岔道探遊服
- 核心設計概念：旅行者面對眾多岸路，不預先決定下一站，穿一套模組服用多道閉合路徑組合出不同方向的視覺。
- 學院特色及世界觀關聯：一§滿袖江扇冠釉片沿不同岩槽生成；未選書籤與地上空枝的有限承接。
- 文化、文明及時代方向：近未來星際通勤服，以拉鏈導槽及雙方向機織合襟組成能從前或側穿脫的外層，不承諾真機能。
- 整體服裝輪廓：男短筒胸護及高腰打橫節腿，女整長斜拉鏈連身衣穿過雙腿，兩人皆枝線有別。
- 主要配色：灰靛、乳橙、暗茶、銀白
- 材質及服裝結構：機織斜紋、柔性塑膠條、織網
- 男女共同辨識元素：分岔拉鏈導軌由胸口延續到小腿、橙白兩向封口的色節。
- 男性完整造型設計：灰銀髮用開額灰頭環配兩路橙色耳罩；灰靛軟領，短筒橙胸衣從胸下分岔兩道銀鏈，茶色節式褲腿、側口鬆緊長靴。
- 女性完整造型設計：長髮於透氣背織袋中束成長辮，白細額箍；橙灰長連身服上部斜封口朝左、腰下分向兩個膝部，再以茶色網縫繞開腿內，白靛襪靴。
- 髮型、頭飾、鞋靴及配件：單片釉花胸鈕和透明假指示窗。
- 特殊奇幻元素：拉鏈無預測、分岔視覺純裝飾。
- 母體辨識保護及生成注意事項：原M3/F3人臉骨相瞳髮膚。
- 與同院及跨院造型的差異化要求：斜紋機織與柔塑條、織網形成雙路胸鏈／斜連身封口及節式腿衣，屬岔道探遊；01粗絹開孔裹衣為節俗，03錦與青銅札甲偏守誓盛裝。

- 本輪裁決及文字終驗：P2；來源 new-B-16-02；下一站再決定的雙向穿脫導軌、橙白節式封口具科技旅途語言，男短胸護節褲、女斜封連身皆可辨；與01空環布袍和03青銅護甲分離。避免把導軌理解為真機能；全校終驗 A：A A：分岔拉鏈導軌自胸至膝及多向閉合，男女短胸衣／長連身皆有實節腿靴；命運線索非能力。；B A：雙向拉鏈導軌與機網連身兩性共同構成星際通勤身份，不只是徽章。；C A：多向斜分拉鏈由胸至腿全體，女連身男節式分件不同裁。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第四批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-16-02-male-front](02/male-front.webp)|A/A|A/A|1024×1536|257,416|`1bcae0f117a19c0d57cc187741f2491f4a27dad89a60cfb1990c520d31097fc1`|
|女|[outfit-16-02-female-front](02/female-front.webp)|A/A|A/A|1024×1536|257,440|`7b8f395e6598ae7dd734ec5dcfbd007d32048c9769a707567660a16258a822ec`|

- Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側橙耳罩、開額箍、灰靛軟領與短橙胸衣、雙銀拉鏈由胸下分岔連到小腿、深茶節式腿與長靴忠實，構造及M3面容清晰，雙手與鞋完整。；獨審橙灰短筒胸衣銀鏈分岔到兩腿、橙耳罩、茶節褲與長靴，機能造型清楚。；原PNG 1,817,557 bytes、SHA-256 `e6b5459bb3f59ae865b6c31b6997b874368df242ebbe51d07f4e3e2fa2906309`；alpha≥8邊距[255, 11, 282, 23]。住宅03,10（58%／50%／93%，可見高度727px、bounds=[509, 439, 745, 1166]、無越界）。
  - 實際生成提示詞：Single premium refined semi-realistic Japanese fantasy RPG wardrobe character illustration. Use the attached OFFICIAL player identity as direct exact reference: preserve same facial features, bone structure, gray-blue eyes, skin tone, warm silver-gray male / pale silver-lilac female hair, adult 18-20 look, height, natural 7–7.5-head proportions and charm; replace initial clothes per outfit design below. Same refined realistic fabric rendering quality. Full body mostly frontal, natural subtle balance, empty relaxed hands visible, anatomically correct fingers, complete feet and every accessory. TRUE transparent background RGBA; no scene or floor, no shadow, no lettering. Ensure 25–35 pixels safety margin beyond hair/headgear and shoes in native 1024×1536 canvas. Any translucent garment component genuinely transparent in alpha so a dark or light background shows through; preserve opaque skin, wardrobe and structural detail.
下一站再決定 (destiny academy ordinary near-future interstellar commuting suit): warm silver gray hair with open-top gray forehead band featuring two orange ear covers. Gray-indigo soft collar, short cylindrical burnt/milk-orange chest vest with central short closure that splits below chest into TWO CLEAR SILVER zipper guide tracks continuing along waist and thigh branches to shins; use precise zipper teeth, flexible grey plastic strip trim, orange-and-white segmented closures. Dark-tea horizontal segmented high-waisted technical trousers with side elastic long boots. Woven twill, engineered mesh, small glazed flower chest button and small CLEAR/translucent fake indicator window, non-glowing no actual powers. Modern original functional travel fit not generic spacesuit armor. Easy stepped stance, one forearm lightly bent, both hands empty. Make branching physical zipper closures obvious.
- female：生成側長銀紫髮辮在背織袋內可辨、白額箍、橙灰連身服由左斜封口向雙膝分岔，茶色腿內網縫、白靛襪靴清楚。小胸窗是置於實衣表面的假窗，不要求穿透身體；背網附著內髮，無假透明背景。F3人物完整。；獨審橙灰連身服左斜封口與兩膝分岔、白靛鞋及背織袋長髮，核心人物臉與體形可辨。；原PNG 1,792,446 bytes、SHA-256 `f9ffd33f6b4659da5d657c7d39d566d7a2efeae6610c9e7e36bd755a0727d670`；alpha≥8邊距[263, 20, 282, 34]。住宅03,10,16（58%／50%／93%，可見高度727px、bounds=[509, 439, 744, 1166]、無越界）。
  - 實際生成提示詞：Single premium refined semi-realistic Japanese fantasy RPG wardrobe character illustration. Use the attached OFFICIAL player identity as direct exact reference: preserve same facial features, bone structure, gray-blue eyes, skin tone, warm silver-gray male / pale silver-lilac female hair, adult 18-20 look, height, natural 7–7.5-head proportions and charm; replace initial clothes per outfit design below. Same refined realistic fabric rendering quality. Full body mostly frontal, natural subtle balance, empty relaxed hands visible, anatomically correct fingers, complete feet and every accessory. TRUE transparent background RGBA; no scene or floor, no shadow, no lettering. Ensure 25–35 pixels safety margin beyond hair/headgear and shoes in native 1024×1536 canvas. Any translucent garment component genuinely transparent in alpha so a dark or light background shows through; preserve opaque skin, wardrobe and structural detail.
下一站再決定 (destiny academy ordinary near-future interstellar commuter). Pale silver lilac waist-length hair gathered into long braid contained in an airy back woven mesh pouch, visibly hair in mesh rather than changed length, thin white forehead-band. Wear an orange-gray full-length fitted one-piece technical jumpsuit: upper diagonal closure angled toward wearer's LEFT, below waist this zipper track divides into two separate silver zipper guide paths clearly continuing toward BOTH knees, dark-tea mesh seams turning around inside legs, white-indigo integrated sock boots. Orange-white colored closure segments, small glazed flower chest button and small genuinely transparent fake indicator window; silver trim, flexible plastic strip details. Tech woven fabric, plausible tailoring. Natural relaxed forward pose with small shoulder turn and hands visible, no props. Genuine branching full torso-to-legs path, no lights or weapons.

## 03｜進階造型

- 正式識別ID：`outfit-16-03`
- 正式名稱：誓言的兩面
- 一般／進階定位：進階收藏
- 核心設計概念：在千不落崖看兩條不同天際的傳說守誓者，珍貴衣體一半連續一半分段但整體同一。
- 學院特色及世界觀關聯：千不落崖、岔路宣判、未選書籤；空枝不代表平行世界。
- 文化、文明及時代方向：古代武士衣制，單側青銅鎧片編結、另側布面甲下罩長垂錦衣；非硬框高訂。
- 整體服裝輪廓：斜甲寬肩，左右重量有差的長裳
- 主要配色：墨青、丹紅、舊銅、奶白
- 材質及服裝結構：錦、青銅薄札、皮綁
- 男女共同辨識元素：一邊連片縱鱗，一邊四段小方札繫在整條布側；兩人皆保留中央交襟。
- 男性完整造型設計：銀短髮後梳、半弧銅盔露臉；丹紅大襟胸甲，左肩巨青銅札成弧，右臂白織袖護臂，青色腰下長甲裙前開，紅布長襪與鎧靴。
- 女性完整造型設計：銀紫長髮低束露出額眉，墨青銅弧冠；紅銅帶腰高胸襟，右肩方甲編結、左臂白袖，青色寬腿褲外罩紅側裙片、白布足套銅鞋。
- 髮型、頭飾、鞋靴及配件：分岔鳥金屬冠扣、錦布垂穗
- 特殊奇幻元素：鎧衣無防護數值，兩路只是布面與札甲不同。
- 母體辨識保護及生成注意事項：M3暖銀灰微粉中短髮、F3淡銀紫及腰長髮整理；灰藍眼、原五官膚色比例及人類年齡不變，面部完整。
- 與同院及跨院造型的差異化要求：錦與青銅薄札構成單側重肩、左右異重甲幅及鎧靴，為守誓收藏；01粗絹腰孔長袍屬街坊節慶，02機織柔塑枝線旅衣屬岔道探遊。

- 本輪裁決及文字終驗：P2；來源 new-A-16-03；原長騎裝亦有細節品質，但誓言的兩面讓左右分途成為兩種不同完整構造，而非表面藤紋，且與01聚席布袍和02合縫科技衣的場合、材料和量感皆不同。非戰鬥效果；全校終驗 A：A A：左右札甲和布襟雙途、前開長甲裙與女褲配側片有東亞札甲支持，非套西式鎧；差異欄舊長騎服需修。；B A：連續與分札鎧兩種路徑、男女反側甲及真衣披覆兼具史詩收藏。；C A：左右甲片不同重量、札甲長裳及寬褲，分岔實見不只是兩色。前案及新競案原稿由[全校研究](../../../research/art/全校120款造型橫向美術研究.md)的固定Git紀錄追溯。

### 第四批正式圖片及生產紀錄

|版本|正式素材ID及路徑|初自檢／最終自檢|獨審首次／終審|尺寸|WebP bytes|SHA-256|
|---|---|---|---|---|---:|---|
|男|[outfit-16-03-male-front](03/male-front.webp)|B/B|B/B|1024×1536|359,076|`c3dd39b72cd14ada9cc97ddd58f49e440018f031300e1061e1941c8254747da3`|
|女|[outfit-16-03-female-front](03/female-front.webp)|B/B|B/B|1024×1536|326,124|`4b93b7bae8f55f6cc1347f0f21a1ac5f139e78b740ea57f56022152f99dca844`|

- Q95、method6、alpha_quality100、exact=True、lossless=False；Pillow 13.0.0 / libwebp 1.6.0。保原生尺寸，Alpha差異0像素、最大差0；逐張實看轉檔前後深淺底。
- male：生成側半弧青銅盔及分岔鳥扣、左肩連續縱鱗弧甲、右白袖四段方札、中央紅交領與前開墨青長甲裙、紅襪鎧靴高度忠實，雙手完整。冠頂可見且未裁，alpha≥8頂5px偏窄需合成驗證。；獨審半弧冠露臉，中央交襟，左肩連片弧鱗與右臂分段護甲、青腰裙前開，紅襪鎧靴；冠飾窄邊、銅色略強，未影響採用。；原PNG 2,096,007 bytes、SHA-256 `61149d643b1cd90a9111c3ef3ebc340c14846258db25dccb412c6df4efc28583`；alpha≥8邊距[255, 5, 259, 19]。住宅03,10,37（58%／50%／93%，可見高度728px、bounds=[504, 438, 750, 1166]、無越界）。
  - 實際生成提示詞：Single premium refined semi-realistic Japanese fantasy RPG wardrobe character illustration. Use the attached OFFICIAL player identity as direct exact reference: preserve same facial features, bone structure, gray-blue eyes, skin tone, warm silver-gray male / pale silver-lilac female hair, adult 18-20 look, height, natural 7–7.5-head proportions and charm; replace initial clothes per outfit design below. Same refined realistic fabric rendering quality. Full body mostly frontal, natural subtle balance, empty relaxed hands visible, anatomically correct fingers, complete feet and every accessory. TRUE transparent background RGBA; no scene or floor, no shadow, no lettering. Ensure 25–35 pixels safety margin beyond hair/headgear and shoes in native 1024×1536 canvas. Any translucent garment component genuinely transparent in alpha so a dark or light background shows through; preserve opaque skin, wardrobe and structural detail.
誓言的兩面 (advanced collectible destiny academy): ancient East Asian inspired warrior ceremonial garment with asymmetric bronze lamellar construction, NOT generic Western knight or long silk robe. Warm silver-gray hair combed back under open face HALF-ARC bronze helmet with forked bird-shaped bronze crest clasp. Red overlapping cross-lapel cuirass, one side (wearer's LEFT shoulder) heavy curved shield-like bronze overlapping continuous vertical scales; on wearer's RIGHT arm white woven sleeve and four distinct small brass square lamellar panels tied along the cloth arm, divided clearly into four sections. Central cross-lapel remains visible. Dark teal waist-down split-front long armored skirt of individually bound bronze plates on cloth, red fabric long stockings and ornate armored boots. Cream, teal, red, aged bronze; gold not shiny. Fine leather bindings, brocade pendants, real structurally distinct left vs right sections, heavy asymmetric single shoulder. No weapons or powers. Relaxed confident front view and open hands, no censoring armor.
- female：生成側低束背髮、分岔鳥青銅弧冠、紅銅交領、右側四段重方札、左白袖縱札、黑青寬腿褲紅側裙、白足套銅鞋忠實且收藏感佳。冠頂實體完整，alpha≥8有效頂7px偏窄，需實景確認。；獨審銅弧冠露額、方札肩甲單側與白袖對側，紅銅胸襟、青闊褲紅側裙及白布足鞋完整；冠頂窄邊但尖形清楚，F3辨識與男雙面誓言構造成立。；原PNG 2,033,287 bytes、SHA-256 `781e144fb8520ad532bc3937020eb8a4523106e12bcbf5cfca44f255f304443c`；alpha≥8邊距[219, 7, 267, 20]。住宅03,10,37（58%／50%／93%，可見高度728px、bounds=[497, 438, 757, 1166]、無越界）。
  - 實際生成提示詞：Single premium refined semi-realistic Japanese fantasy RPG wardrobe character illustration. Use the attached OFFICIAL player identity as direct exact reference: preserve same facial features, bone structure, gray-blue eyes, skin tone, warm silver-gray male / pale silver-lilac female hair, adult 18-20 look, height, natural 7–7.5-head proportions and charm; replace initial clothes per outfit design below. Same refined realistic fabric rendering quality. Full body mostly frontal, natural subtle balance, empty relaxed hands visible, anatomically correct fingers, complete feet and every accessory. TRUE transparent background RGBA; no scene or floor, no shadow, no lettering. Ensure 25–35 pixels safety margin beyond hair/headgear and shoes in native 1024×1536 canvas. Any translucent garment component genuinely transparent in alpha so a dark or light background shows through; preserve opaque skin, wardrobe and structural detail.
誓言的兩面 (advanced collectible destiny academy): female counterpart ancient East Asian inspired asymmetrical bronze lamellar ceremonial garment, NOT generic Western knight, do not turn into gown. Pale silver-lilac waist length hair low tied back showing forehead, teal-dark bronze curved crown with forked bird metal clasp. Red-bronze high-waisted overlapping cross-collar cuirass with central wrapped front. Wearer's RIGHT shoulder has prominent square bronze lamellar armor woven and divided clearly into four small rectangular sections vertically tied together; wearer's LEFT arm white woven sleeve carrying a separate narrow continuous vertical scale leather binding section, asymmetry of weight. Dark teal wide-legged pants over white fabric foot wraps, red side skirt panel layered OUTSIDE pants, copper shoes. Cream, teal, crimson, bronze, woven brocade tassels. Real connected clothing, no cape, no weapon, no glow. Graceful proud front posture with subtle hip shift, bare hands visible and full boots. Distinguished asymmetric armor and trousers.


## 生成者原始紀錄

# 16 命運學院生成者紀錄
開始 2026-12-26T05:04:17.553Z；紀錄時間 2026-12-26T05:10:14.580016+00:00。同時送出6條獨立ImageGen請求，已取得且完成自檢6張，待回0張。每件直接參考封版M3/F3解碼PNG，原生1024×1536 RGBA；真透明背景、實圖深淺底、面部、全身與手足皆實際觀看。局修0、重製0、工具失敗0（本時點已回傳者）。後續若使用量受限，中斷後只補缺項。

## 01-male
A→A；142.732秒回傳；深茶藍寬領袍、右袖紅布斜裹到腰、左側圈與真正開孔露米內布、粗繩一端繫牢另一端空環、短褲和草皮鞋精確，M3眉眼完整，頂部有效9px但無裁切。

實際提示詞：
Single premium refined semi-realistic Japanese fantasy RPG wardrobe character illustration. Use the attached OFFICIAL player identity as direct exact reference: preserve same facial features, bone structure, gray-blue eyes, skin tone, warm silver-gray male / pale silver-lilac female hair, adult 18-20 look, height, natural 7–7.5-head proportions and charm; replace initial clothes per outfit design below. Same refined realistic fabric rendering quality. Full body mostly frontal, natural subtle balance, empty relaxed hands visible, anatomically correct fingers, complete feet and every accessory. TRUE transparent background RGBA; no scene or floor, no shadow, no lettering. Ensure 25–35 pixels safety margin beyond hair/headgear and shoes in native 1024×1536 canvas. Any translucent garment component genuinely transparent in alpha so a dark or light background shows through; preserve opaque skin, wardrobe and structural detail.
剩席遊客 (destiny academy ordinary festival wear): original community gathering folk culture. Warm silver gray hair with oatmeal-orange cloth tied headband. Dark tea-blue knee-length broad-collar coarse-silk robe with round voluminous upper sleeves; tomato red half-body cloth wraps from the wearer's RIGHT sleeve to waist. On their LEFT waist, clearly visible circular unused opening in the outer layer reveals oatmeal cloth lining beneath, NOT bare skin. Two thick cotton waist ties, ONE securely tied, other deliberately left an empty circular loop attached, with open glazed-stone clasp and unused circular opening along lapel; some deliberately unstitched edge of the doubled fabric, thoughtfully neat. Blue shorts and ankle grass/leather shoes. Clay red, beige orange, deep tea blue. Casual friendly stance, soft bend one elbow without hiding left waist loop. No magical effect.

## 01-female
A→A；39.864秒回傳；低束粗辮紅繩、深藍短腰裹袍和橙紅斜布、米橘內衣、淺寬腿與紅靴忠實，左腰空索環清楚、露內布無裸露。F3面容及深淺底完整。

實際提示詞：
Single premium refined semi-realistic Japanese fantasy RPG wardrobe character illustration. Use the attached OFFICIAL player identity as direct exact reference: preserve same facial features, bone structure, gray-blue eyes, skin tone, warm silver-gray male / pale silver-lilac female hair, adult 18-20 look, height, natural 7–7.5-head proportions and charm; replace initial clothes per outfit design below. Same refined realistic fabric rendering quality. Full body mostly frontal, natural subtle balance, empty relaxed hands visible, anatomically correct fingers, complete feet and every accessory. TRUE transparent background RGBA; no scene or floor, no shadow, no lettering. Ensure 25–35 pixels safety margin beyond hair/headgear and shoes in native 1024×1536 canvas. Any translucent garment component genuinely transparent in alpha so a dark or light background shows through; preserve opaque skin, wardrobe and structural detail.
剩席遊客 (destiny academy ordinary community gathering folk costume). Pale silver-lilac waist-length hair tied low into back braid with lacquer-red string. Oatmeal-orange long sleeve inner garment; huge dark tea-blue cloth wraps from both shoulders around waist forming SHORT belted robe, tomato-orange diagonal wrap panel. At wearer's LEFT waist a distinct unused broad circular opening/loop reveals intact oatmeal inner lining, NOT exposed skin. Two thick coarse cotton waist ties only one tied securely, another neatly retained as attached empty ring, open glazed-stone clasp and unused circular hole along lapel; deliberately unfinished folded fabric edge neatly kept. Pale wide-leg trousers/stockings and red boots. Attractive crafted coarse silk. Slight shift of hips and relaxed open hand near side, do not conceal empty hoop. No effects.

## 02-male
A→A；94.862秒回傳；橙耳罩、開額箍、灰靛軟領與短橙胸衣、雙銀拉鏈由胸下分岔連到小腿、深茶節式腿與長靴忠實，構造及M3面容清晰，雙手與鞋完整。

實際提示詞：
Single premium refined semi-realistic Japanese fantasy RPG wardrobe character illustration. Use the attached OFFICIAL player identity as direct exact reference: preserve same facial features, bone structure, gray-blue eyes, skin tone, warm silver-gray male / pale silver-lilac female hair, adult 18-20 look, height, natural 7–7.5-head proportions and charm; replace initial clothes per outfit design below. Same refined realistic fabric rendering quality. Full body mostly frontal, natural subtle balance, empty relaxed hands visible, anatomically correct fingers, complete feet and every accessory. TRUE transparent background RGBA; no scene or floor, no shadow, no lettering. Ensure 25–35 pixels safety margin beyond hair/headgear and shoes in native 1024×1536 canvas. Any translucent garment component genuinely transparent in alpha so a dark or light background shows through; preserve opaque skin, wardrobe and structural detail.
下一站再決定 (destiny academy ordinary near-future interstellar commuting suit): warm silver gray hair with open-top gray forehead band featuring two orange ear covers. Gray-indigo soft collar, short cylindrical burnt/milk-orange chest vest with central short closure that splits below chest into TWO CLEAR SILVER zipper guide tracks continuing along waist and thigh branches to shins; use precise zipper teeth, flexible grey plastic strip trim, orange-and-white segmented closures. Dark-tea horizontal segmented high-waisted technical trousers with side elastic long boots. Woven twill, engineered mesh, small glazed flower chest button and small CLEAR/translucent fake indicator window, non-glowing no actual powers. Modern original functional travel fit not generic spacesuit armor. Easy stepped stance, one forearm lightly bent, both hands empty. Make branching physical zipper closures obvious.

## 02-female
A→A；188.957秒回傳；長銀紫髮辮在背織袋內可辨、白額箍、橙灰連身服由左斜封口向雙膝分岔，茶色腿內網縫、白靛襪靴清楚。小胸窗是置於實衣表面的假窗，不要求穿透身體；背網附著內髮，無假透明背景。F3人物完整。

實際提示詞：
Single premium refined semi-realistic Japanese fantasy RPG wardrobe character illustration. Use the attached OFFICIAL player identity as direct exact reference: preserve same facial features, bone structure, gray-blue eyes, skin tone, warm silver-gray male / pale silver-lilac female hair, adult 18-20 look, height, natural 7–7.5-head proportions and charm; replace initial clothes per outfit design below. Same refined realistic fabric rendering quality. Full body mostly frontal, natural subtle balance, empty relaxed hands visible, anatomically correct fingers, complete feet and every accessory. TRUE transparent background RGBA; no scene or floor, no shadow, no lettering. Ensure 25–35 pixels safety margin beyond hair/headgear and shoes in native 1024×1536 canvas. Any translucent garment component genuinely transparent in alpha so a dark or light background shows through; preserve opaque skin, wardrobe and structural detail.
下一站再決定 (destiny academy ordinary near-future interstellar commuter). Pale silver lilac waist-length hair gathered into long braid contained in an airy back woven mesh pouch, visibly hair in mesh rather than changed length, thin white forehead-band. Wear an orange-gray full-length fitted one-piece technical jumpsuit: upper diagonal closure angled toward wearer's LEFT, below waist this zipper track divides into two separate silver zipper guide paths clearly continuing toward BOTH knees, dark-tea mesh seams turning around inside legs, white-indigo integrated sock boots. Orange-white colored closure segments, small glazed flower chest button and small genuinely transparent fake indicator window; silver trim, flexible plastic strip details. Tech woven fabric, plausible tailoring. Natural relaxed forward pose with small shoulder turn and hands visible, no props. Genuine branching full torso-to-legs path, no lights or weapons.

## 03-male
B→B；238.689秒回傳；半弧青銅盔及分岔鳥扣、左肩連續縱鱗弧甲、右白袖四段方札、中央紅交領與前開墨青長甲裙、紅襪鎧靴高度忠實，雙手完整。冠頂可見且未裁，alpha≥8頂5px偏窄需合成驗證。

實際提示詞：
Single premium refined semi-realistic Japanese fantasy RPG wardrobe character illustration. Use the attached OFFICIAL player identity as direct exact reference: preserve same facial features, bone structure, gray-blue eyes, skin tone, warm silver-gray male / pale silver-lilac female hair, adult 18-20 look, height, natural 7–7.5-head proportions and charm; replace initial clothes per outfit design below. Same refined realistic fabric rendering quality. Full body mostly frontal, natural subtle balance, empty relaxed hands visible, anatomically correct fingers, complete feet and every accessory. TRUE transparent background RGBA; no scene or floor, no shadow, no lettering. Ensure 25–35 pixels safety margin beyond hair/headgear and shoes in native 1024×1536 canvas. Any translucent garment component genuinely transparent in alpha so a dark or light background shows through; preserve opaque skin, wardrobe and structural detail.
誓言的兩面 (advanced collectible destiny academy): ancient East Asian inspired warrior ceremonial garment with asymmetric bronze lamellar construction, NOT generic Western knight or long silk robe. Warm silver-gray hair combed back under open face HALF-ARC bronze helmet with forked bird-shaped bronze crest clasp. Red overlapping cross-lapel cuirass, one side (wearer's LEFT shoulder) heavy curved shield-like bronze overlapping continuous vertical scales; on wearer's RIGHT arm white woven sleeve and four distinct small brass square lamellar panels tied along the cloth arm, divided clearly into four sections. Central cross-lapel remains visible. Dark teal waist-down split-front long armored skirt of individually bound bronze plates on cloth, red fabric long stockings and ornate armored boots. Cream, teal, red, aged bronze; gold not shiny. Fine leather bindings, brocade pendants, real structurally distinct left vs right sections, heavy asymmetric single shoulder. No weapons or powers. Relaxed confident front view and open hands, no censoring armor.

## 03-female
B→B；347.457秒回傳；低束背髮、分岔鳥青銅弧冠、紅銅交領、右側四段重方札、左白袖縱札、黑青寬腿褲紅側裙、白足套銅鞋忠實且收藏感佳。冠頂實體完整，alpha≥8有效頂7px偏窄，需實景確認。

實際提示詞：
Single premium refined semi-realistic Japanese fantasy RPG wardrobe character illustration. Use the attached OFFICIAL player identity as direct exact reference: preserve same facial features, bone structure, gray-blue eyes, skin tone, warm silver-gray male / pale silver-lilac female hair, adult 18-20 look, height, natural 7–7.5-head proportions and charm; replace initial clothes per outfit design below. Same refined realistic fabric rendering quality. Full body mostly frontal, natural subtle balance, empty relaxed hands visible, anatomically correct fingers, complete feet and every accessory. TRUE transparent background RGBA; no scene or floor, no shadow, no lettering. Ensure 25–35 pixels safety margin beyond hair/headgear and shoes in native 1024×1536 canvas. Any translucent garment component genuinely transparent in alpha so a dark or light background shows through; preserve opaque skin, wardrobe and structural detail.
誓言的兩面 (advanced collectible destiny academy): female counterpart ancient East Asian inspired asymmetrical bronze lamellar ceremonial garment, NOT generic Western knight, do not turn into gown. Pale silver-lilac waist length hair low tied back showing forehead, teal-dark bronze curved crown with forked bird metal clasp. Red-bronze high-waisted overlapping cross-collar cuirass with central wrapped front. Wearer's RIGHT shoulder has prominent square bronze lamellar armor woven and divided clearly into four small rectangular sections vertically tied together; wearer's LEFT arm white woven sleeve carrying a separate narrow continuous vertical scale leather binding section, asymmetry of weight. Dark teal wide-legged pants over white fabric foot wraps, red side skirt panel layered OUTSIDE pants, copper shoes. Cream, teal, crimson, bronze, woven brocade tassels. Real connected clothing, no cape, no weapon, no glow. Graceful proud front posture with subtle hip shift, bare hands visible and full boots. Distinguished asymmetric armor and trousers.

## 獨立美術審查紀錄

主協調者非生成者，實看六張候選原PNG深淺底與兩母體、封版設計、代表NPC。首終A4/B2，留席空環裹衣、分岔銀鏈科技機能與兩面札甲三種實際結構分明；03冠頂較窄但完整，進階為非長袍甲衣。
- 01 male: A，深茶藍袍、番茄紅裹布與留空腰環、米布內裡形成剩席禮俗，短藍褲與草皮鞋、M3身分完整。
- 01 female: A，深藍短腰袍、米橘內衣斜布、左腰空環、淺寬腿與紅靴，F3髮眼保持，男女語彙一致。
- 02 male: A，橙灰短筒胸衣銀鏈分岔到兩腿、橙耳罩、茶節褲與長靴，機能造型清楚。
- 02 female: A，橙灰連身服左斜封口與兩膝分岔、白靛鞋及背織袋長髮，核心人物臉與體形可辨。
- 03 male: B，半弧冠露臉，中央交襟，左肩連片弧鱗與右臂分段護甲、青腰裙前開，紅襪鎧靴；冠飾窄邊、銅色略強，未影響採用。
- 03 female: B，銅弧冠露額、方札肩甲單側與白袖對側，紅銅胸襟、青闊褲紅側裙及白布足鞋完整；冠頂窄邊但尖形清楚，F3辨識與男雙面誓言構造成立。
## 住宅合成與正式技術驗收

主協調者實看03與10各6張、16追加02女背織袋輪廓、37追加03男女札甲及冠飾。橙灰銀鏈、背後束辮袋、左右異甲與冠尖全可讀，手足及腳底比例正常，無越界。PNG/Q95深淺底六組比對無新增邊緣殘色或壓縮瑕疵；Alpha逐像素一致，15張合成全通過，非實機。


## 院別統計

首生6、局修0、重製0、工具失敗0；初次自檢A4/B2/C0/D0、最終自檢A4/B2/C0/D0；獨立初審A4/B2/C0/D0、終審A4/B2/C0/D0。原PNG 11,600,827 bytes，WebP 1,768,276 bytes；12張基本住宅合成加3張追加，共15。生成單元實際起止2026-12-26T05:04:17.553Z～2026-12-26T05:10:14.580016+00:00，其餘時間見上述原始紀錄及整批統整。平行工作不加總為牆鐘。六張合格正式匯入；ChatGPT外部A、使用者2026-12-26 13:31:07正式接受、不補修。


### 方案B造型改善｜16-03-female

- 候選：OpenAI ImageGen，獨立於原圖及母體直接參考。
- 新舊獨立判斷：B，採用新圖。紅束冠後低長尾變直、白袖與青銅肩甲更清楚，髮型不同於07高編尾與20貼頭後束；保原冠與垂飾、鎧片、鳳紋和面貌。幅度適度仍有淨增益。
- 生成紀錄：{"prompt": "Edit FIRST image hairstyle only. Second is F3 identity reference, don't replace outfit. The approved outfit has a dark teal bronze bird arch crown with matching two red tassels, asymmetric bronze lamellar plates, embroidered red crossed lapel and waist, cream sleeve, long embroidered red side panel, teal trousers, white foot wraps and ornate shoes. Preserve these EXACTLY, every crown/armor/tassel detail, face and broad form including full hands and feet. Preserve F3 face, grey-blue eyes, silver purple hair, adult age and proportions. Improve hairstyle ONLY: a clearly defined low ponytail tied securely at rear nape with the existing little burgundy band, visibly bundled and sleek, not loose side waves. Long narrow tail follows the back down to waist behind the cream sleeve side, some length seen to side, no hair on armor or forehead except original few wisps. Do not add hair accessories, alter crown silhouette, create high pony or braid. Same angle, fine semi-realistic fantasy illustration, preserve whole height on native portrait canvas, true RGBA transparent background with no floor, backdrop, shadow, gradient, checkerboard or letters.", "start": "2026-12-26T10:42:27.070Z", "end": "2026-12-26T10:44:02.048Z", "calls": 1, "initial": 1, "local_repairs": 0, "regenerations": 0, "tool_failures": 0, "self_review": "實看：原銅弧冠、紅垂飾、青銅札片及白袖完整，後頸原紅束帶仍在，右側長背尾由散波收窄成較直的馬尾，差異不大但原服裝保護良好。全人體態與五官相近，無新增重大缺陷。"}
- 正式技術：[1024, 1536]，329460 bytes，SHA256 7be7ce75ad82b249963d3fef6793e890aa23451f11a0271a36c186a256cd2142；Alpha逐像素一致，實看深淺底與住宅通過。
