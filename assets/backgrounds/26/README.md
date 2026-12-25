# 26 教育學院｜背景美術生產紀錄

**完成狀態：3／3**（正式WebP已匯入；所屬批次ChatGPT外部文件及流程複核A通過（既有美術證據不變））。本文件為院別生產紀錄，非平行配置或可用素材索引。

正式設定：[完整創作稿](../../../world/academies/26-教育學院/完整創作稿.md)、[第06批代表場景研究](../../../research/全校橫向研究/06-代表場景研究.md)。正式名稱與研習指定以[scene-index.json](../scene-index.json)為準，可用素材以[manifest.json](../../manifest.json)為準；遵循[全校量產SOP](../README.md)。

## 三景正式配置（引用既有索引）

|順序|場景名稱|素材識別碼|正式路徑（相對儲存庫根目錄）|固定研習背景|
|---|---|---|---|---|
|01|萬階鯨・鯨腹試階坪|`bg-26-01`|[`assets/backgrounds/26/26-01.webp`](26-01.webp)|是|
|02|八腳巷・手套館側街|`bg-26-02`|[`assets/backgrounds/26/26-02.webp`](26-02.webp)|否|
|03|半窟坡・七十二碟雨岸|`bg-26-03`|[`assets/backgrounds/26/26-03.webp`](26-03.webp)|否|

## 學院整體美術方向

添階原採奶油白不透明添階岩、蜂蜜黃礦緣、赭岩與赭紅街面，配紅銅實體連接件、茄紫及豆綠釉面、普通木料；天然地貌與人工住屋材料各自明確，以實材厚度、接觸承面及自然光色呈現不同體形的日常生活。三景統一精緻半寫實奇幻插畫、1:1 完整構圖、固定底圖無人物，不以學校或教室為題。01為開敞江灣試階棚桌近景與對岸圓弧狀厚白階巨崖（唯一研習）；02為赭紅街道、紫瓦密集舊城及手套館石凸面與真正連桿；03為低視點安靜自然水坡、竹青溪、黃草紫葉和大量水蝕石碟。紙片、樣岩、鳥群、工具、小商品、可操作水槽、水流及動態光影另層，無金色透光魚鰭或活鯨、岩材自動開門、雨魔法。依26院《完整創作稿》第1、2章（L9–152）、第06批代表場景研究26院、正式背景SOP、介面規格、唯一場景索引。實際ImageGen初生平行請求起始 2026-12-25T05:33:46.863Z；局部修正最後回傳 2026-12-25T05:36:47.921Z；生成側三景實際逐張觀看，包含01修正後重新視覺檢查。

## 各景構圖、生成提示詞與品質驗收

依封版SOP，以各景固定層為準，生成者每張實際看圖自檢、修正重檢；三景自檢合格才交分離的獨立審查者，後者依原稿逐張看圖，不使用生成者評級作判定。

### bg-26-01｜萬階鯨・鯨腹試階坪

- 自檢初次→送審：C→B。
- 自檢實際判斷：初生C：有厚白岩階、赭岩、水蝕洞、江水、護欄、木棚桌，但遠崖右端超出框、鯨腹隆弧整體不明，近端金色礦脈偏粗。局修後B：隆起厚階形成完整清楚的巨大鯨腹狀山體，不畫眼口尾鰭，洞穴、赭色岩間及非透光白階以自然坡體承載；近端固定露岩有舊凸唇及細小蜂蜜色礦面，河道與石桌棚欄透視一致。鯨腹偏丘形，不是生物雕像，遠岸部分細踏槽受距離縮略，非功能缺漏。
- 獨立審查首次→最終：A→A。江灣對岸奶油白厚階崖、金色礦線和水蝕黑洞構成固定鯨腹而非生物；近處紅銅護欄、木棚、石桌、露岩凸階與金礦邊清晰，視野和研究空間充分。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:33:46.863Z／2026-12-25T05:36:47.921Z。平行工作時間不可加總。

**初次完整生成提示詞**

Use case: illustration-story. Create a single native 1:1 square polished semi-realistic fantasy RPG environment illustration, an inhabited material world with no visible people, no game interface, no text, no frame. Scene 26-01 萬階鯨・鯨腹試階坪, education academy of WanDao. Wide landscape from an open real bedrock trial terrace overlooking a broad gray-blue river bay. Across the bay, a colossal natural ochre mountain bluff shaped very approximately like a resting whale belly, visibly made of thousands of thick overlapping cream-white opaque rock ledges, deep irregular squared/rounded ledges, numerous tiny fixed outward and sideward footholds; weathered white stone and ochre strata, sparse dark grass on top; deep black water-eroded caves punctuate the base. Fine subtle honey-gold mineral seams inside ledge edges, NOT glowing or translucent, NO literal whale anatomy, no eye, mouth or fin, no gold fish scales, no moving mountain. Foreground prominent yet unintrusive fixed exposed rock bench and outcrops with old exhausted cream stone rounded protrusions and several tiny egg-sized bare honey mineral edge faces, low red-copper safety railing following the terrace edge, small ordinary open wooden shelter and a plainly constructed stone-sampling worktable under it, empty of samples, tools and people. Give a welcoming calm observational riverside study picnic mood, soft airy morning haze, pale blue water, sunny warm chalk rock, rust copper and aged wood. Make the broad river visibly separate the terrace and distant cliff, foreground readable and distant landmark unmistakable. Depth and world-specific materials, hand-painted refined environment detail, no classroom, no floating stone, no glowing effects, no birds (separate layer), no signs or letters. Coherent square composition at small game-display size, fixed landscape only.

**修正或重製1（局部修正）**

理由：初生遠岸厚階崖超出畫面，鯨腹整體圓弧不完整；近端金縫偏粗。保留前景露岩、棚桌、護欄及江岸，調整遠崖輪廓及局部露礦比例。

提示詞：Edit scene 26-01, preserve this existing square game environment illustration, its warm light, materials, foreground terrace, exact wooden canopy and stone tabletop, copper rail and river bay. Correct the main distant landmark ONLY: currently the cliff looks like a plain continuous straight escarpment, with its right end cropped. Redesign distant across-river cliff as a clearly distinct gigantic rounded WHALE-BELLY-SHAPED natural promontory: the entire curved broad bulge from the left tapered end to the right tapered end is visible within frame, with its crest rising in the center into a big convex rounded hump and bracketing far hills framing it, so that the landform resembles an inert reclining whale belly but is NOT an animal sculpture or living whale. It is accumulated thick matte cream-white opaque overlapping ledges with many stepped rounded and squared slab edges, ochre strata, tiny honey-gold non-glowing seams and natural black water-eroded caves at base; do not add an eye, mouth, tail or fins. Make this landmark majestic and readable in full silhouette, still beyond broad river, lightly hazy. Preserve scene's fixed natural near outcrops and worktable environment with no movable props, no people, no bird, no text. Reduce any foreground broad metallic-looking gold seams into several small egg-sized bare honey mineral edge faces and some clearly old smooth fixed cream-white rounded protrusions. Native square 1:1, same refined semi-realistic painted environment quality.


### bg-26-02｜八腳巷・手套館側街

- 自檢初次→送審：B→B。
- 自檢實際判斷：初生B：老旅館奶白立面、茄紫釉瓦、赭紅街道、豆綠門窗、紅銅連桿與普通木門有明顯區分，固定石凸台形同手套及糖塊，低水窗、二樓廊及掛衣陽台、麵糰店窗、說明圖角均清楚。左攤位保留空架，雨傘可另層；連桿可見但閂內接點未展開，不影響固定背景使用。未畫人、可操作小物或文字。
- 獨立審查首次→最終：B→B。茄紫釉瓦、奶油白館牆、手套糖塊形舊凸石、赭街、烤麵糰店與說明圖角落、二樓陽臺和水邊低窗俱在；真門旁紅銅連桿可辨，但其末端與門的實際機件銜接未充分可見，局部操作原已另層，不妨礙底圖。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:33:46.864Z／2026-12-25T05:35:57.030Z。平行工作時間不可加總。

**初次完整生成提示詞**

Use case: illustration-story. Native 1:1 square polished semi-realistic fantasy RPG landscape background, no characters, no text, no UI. Scene 26-02 八腳巷・手套館側街, WanDao education academy, view slightly from above over the eggplant-purple glazed tiles lining a lively old riverside lane descending to low water-level windows, red-ochre paving, the converted old inn as unmistakable hero building. Its creamy-white stone facade is crowded with weathered fixed protruding chunks of rock resembling crude mittens, gummy blocks, knobs, lips and grips, irregular in height, attached to solid rock around old window and door surrounds; these are stone accretions with no moving magic, not literal gloves or functional handles. Real working door in the shop facade with a clearly visible simple nonmagical red-copper mechanical linkage beside it, separate from those decorative exhausted stone lumps. An ordinary second-floor passage and hanging-laundry balcony, deep violet tile awnings and muted pea-green glaze accents, warm copper brackets, ochre neighboring limewashed buildings. Downstairs a cozy converted baked-dough/bread shop, adjacent empty antique umbrella stall and used instruction-diagram nook suggested by permanent display furniture and shop windows, without labels, legible writing, individual movable products or people. Low river-level window at lower end of lane visible. Warm afternoon light, architectural depth, a charming lived-in and mildly absurd old town, not educational classroom or grand palace. Leave empty accessible street foreground, avoid clutter or look of fantasy steampunk machinery; coherent perspective and distinct facade and alley. Hand-painted textured semi-realistic fantasy environment, landscape composition, full square, no floating bits, no glowing elements, no logos.

沒有局修或重製。


### bg-26-03｜半窟坡・七十二碟雨岸

- 自檢初次→送審：A→A。
- 自檢實際判斷：初生A：低視角自然水蝕石碟遍及坡面，天然碟與少數銅木固定引水槽可清晰區分；竹青溪與圓葉花、淡黃草、暗紫闊葉、午後安靜光線均在。遠方僅低白階崖輪廓，保持主次。反光在天然碟靜水，沒有魔法流動、人物或操作道具；近端坡面與溪岸透視、自然岩質均一致。
- 獨立審查首次→最終：A→A。天然石碟斜坡、竹青溪、遠方白崖、圓葉花與紫闊葉自然；局部銅木槽有實體固定支架、水位水平，未誤畫成雨魔法或讓所有石碟具添階能力，斜岸視野優良。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:33:46.864Z／2026-12-25T05:34:18.541Z。平行工作時間不可加總。

**初次完整生成提示詞**

Use case: illustration-story. Create a native 1:1 square polished semi-realistic fantasy RPG landscape background, no humans, creatures, text or UI. Scene 26-03 半窟坡・七十二碟雨岸, education academy of WanDao. Low-viewpoint, open natural riverside slope full of thousands of irregularly sized naturally eroded shallow bowl and saucer-shaped stone depressions, integrated into a continuous cream-white and honey-ochre rock slope (NOT individual pottery, NOT human-made terraces or identical circular pools). Bowls step naturally down toward a visible bamboo-jade-green creek; most are simple natural water erosion, only a few contain old fixed stone support lips and small modest fixed wooden/copper brackets for ordinary drainage chutes, physical slopes credible. Clear small water-filled stone bowls reflect pale afternoon sunlight; still waters only, no active flowing water effects, no pouring, no floating objects or movable props. Low banks with yellow-green fine grass, round-leaf flowers and plum-purple broadleaf plants, quiet natural picnic mood with no picnic objects. Far away over creek a sliver low cream-white whale-belly cliff silhouette made of thick opaque ledges, a distant small landmark only, no living whale. Refined hand-painted landscape texture and rich yet gentle natural coloration, low perspective emphasizes a few entirely natural imperfect bowl depressions near foreground, a broad patchwork of smaller ones on rolling slope middle distance, jade stream and sky opening. No city, no teaching desks, no architecture, no magical glow or rain, no luminous fish fins, no labels. Warm open restful atmosphere, coherent composition and readable at small game-display size, distinct scene.

沒有局修或重製。


## 獨立審查及院內／跨院辨識

- 獨立美術審查實際時間（UTC）：2026-12-25T05:38:20Z ～ 2026-12-25T05:38:43Z。
- 實際逐張觀看。三景以奶白石質及暖銅細節統一，01江灣遠崖大階形，02紫瓦街坊與幽默手套凸石，03低斜坡天然水蝕石碟，布局與尺度分明。
- 跨院辨識：相對鍊金院的材性胎殼、建築院碗海屋白、競技院透光鯨鰭，本院有不透光厚階、舊凸台及自然石碟，無會動巨鯨或普遍石碟添階。A 2、B 1，02門具可由後續獨立互動件呈現，三景均可進入轉檔驗收。

## 正式圖片尺寸、容量、轉檔參數及來源

|素材ID|原生尺寸|原PNG bytes|WebP bytes|WebP SHA-256|原PNG SHA-256|
|---|---|---:|---:|---|---|
|bg-26-01|1254×1254|2,860,899|409,346|`e2115f247bf89ce393b0bb7842c45f268bcd35db33c617799f41925a08fa0f0b`|`d10c24ce716f9a989953de73e6b640185e3b0a671716deaf445a738812f8416f`|
|bg-26-02|1254×1254|3,413,996|575,570|`2604c8207a3bb401180984abd05eae1aeb1ed8e27253d732c2a11e75a426fbbb`|`fa7e9aebc8ef27ed7d116f47d269dcc05d929f03ec14d2d30c99c1d77bea5f61`|
|bg-26-03|1254×1254|3,329,663|534,014|`f233bad50cdd70b97effce1c46e2bf4b9258e9188494970f5dab021c51d1c07a`|`2f8253dc062738492190d518491ed9009ece0599750f8b729365e4e59814a3bb`|

本院共1,518,930 bytes（原PNG 9,604,558 bytes，節省84.19%）。採Pillow 13.0.0 / libwebp 1.6.0 WebP有損Q90、method=6，原生1:1不裁切、縮放、調色、銳化；已逐景觀看轉檔全圖和原像素細節、確認無明顯劣化，格式、解碼、尺寸、容量、雜湊核對通過。超過500 KB仍保留Q90（參考範圍非硬上限），參數未變。來源OpenAI ImageGen，本院母圖未提交Git；截至本次固定來源提交 `a8e1b1672f37040a9f455b0f9b0d1147b4415853`。正式素材、配置及研習引用依主表與場景索引核對。

## 實際生產耗時

- 上列生成側時間為各圖實際記錄；本院生成及自檢、獨審與轉檔分時記錄見各節，交錯與等待不重複相加。
- 轉檔開始／完成（UTC）：2026-12-25T05:39:04.941158+00:00／2026-12-25T05:39:08.467585+00:00。單院最後提交及讀回耗時記於整批結案，取得遠端確認才清理本院暫存。
