# 21 鍊金學院｜背景美術生產紀錄

**完成狀態：3／3**（正式WebP已匯入；所屬批次ChatGPT外部文件及流程複核A通過（既有美術證據不變））。本文件為院別生產紀錄，非平行配置或可用素材索引。

正式設定：[完整創作稿](../../../world/academies/21-鍊金學院/完整創作稿.md)、[第06批代表場景研究](../../../research/全校橫向研究/06-代表場景研究.md)。正式名稱與研習指定以[scene-index.json](../scene-index.json)為準，可用素材以[manifest.json](../../manifest.json)為準；遵循[全校量產SOP](../README.md)。

## 三景正式配置（引用既有索引）

|順序|場景名稱|素材識別碼|正式路徑（相對儲存庫根目錄）|固定研習背景|
|---|---|---|---|---|
|01|破壺丘・半輪胎庭|`bg-21-01`|[`assets/backgrounds/21/21-01.webp`](21-01.webp)|是|
|02|破壺城・舊胎長簷街|`bg-21-02`|[`assets/backgrounds/21/21-02.webp`](21-02.webp)|否|
|03|泡石灘・白孔斜岸|`bg-21-03`|[`assets/backgrounds/21/21-03.webp`](21-03.webp)|否|

## 學院整體美術方向

以精緻半寫實奇幻插畫呈現蛻質原的「真正材料、真正物性」：山體外白、內深紅、琥珀與靛藍薄層的晶膜、灰紫乳白實質孔殼、深木、平常綠地。使用柔和自然日光、岩石與木材細緻質感、可信承重與視角，不採傳統鍊金藥水工廠、法陣、發光魔法等俗套。所有場景完整原生正方形，無人物、不畫非必要文字；常態固定景觀入畫，動態變質與可操作小物留獨立層。
- 01 破壺丘・半輪胎庭（固定研習）：前景留空的深木工作檯與白石坪、中景半圓透明罩與各自隔離的淺盤實材格帶，後景巨大破壺形自然山腹的白外殼、紅內胎與倒懸實材礦膜；以「兩座花庭」尺度對照為辨識。
- 02 破壺城・舊胎長簷街：低尺度生活街屋，深木長簷、米白牆、色胎片、戲院片單看板、早餐舊貨鋪、噗椅，街坡遠端石花架及白狗旅店標誌；暖色生活光線，不將展覽畫成永久活動。
- 03 泡石灘・白孔斜岸：開放古河床，白與灰紫老殼、可坐入的近景大孔、自然孔牆、穩定粗滑地面、普通草坪與遠山；少量潮斑，不畫海、門戶、活體或無限泡沫。
正式來源：本院完整創作稿第二章 AL1～AL3（並讀一至七章）、第06批代表場景研究21院、scene-index.json 正式配置、背景量產SOP、美術與音樂規格、介面設計規格。

原生 ImageGen 三張初生並行實際起始 2026-12-25T05:33:12.249Z，末張回傳 2026-12-25T05:35:32.628Z（時間依工具呼叫紀錄 UTC）；三張各逐張回傳後以實際原圖觀看自檢，三張均通過送獨審標準。

## 各景構圖、生成提示詞與品質驗收

依封版SOP，以各景固定層為準，生成者每張實際看圖自檢、修正重檢；三景自檢合格才交分離的獨立審查者，後者依原稿逐張看圖，不使用生成者評級作判定。

### bg-21-01｜破壺丘・半輪胎庭

- 自檢初次→送審：A→A。
- 自檢實際判斷：A。山腹白殼、深紅內胎、缺角壺嘴與倒懸琥珀層連成自然岩體；清楚可辨薄膜孔殼及淡紫層，半輪實體罩格帶、樣材淺盤、穿衣試柱、空工作檯分層合理，白石坪通行空間充足；無人物、文字、未授權動態。
- 獨立審查首次→最終：A→A。壺腹大斜面、乳白外殼、紅色內胎與倒懸琥珀膜辨識非常清楚，半輪罩體格帶與托盤材料呈一致材質語言，前景空檯可用，柱與弧架有穩固支承；未畫動態晶殼或人物。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:33:12.249Z／2026-12-25T05:35:32.628Z。平行工作時間不可加總。

**初次完整生成提示詞**

Create ONE native square 1:1, richly crafted semi-realistic painterly fantasy RPG environment background, no figures, no letters, no UI, no border, no watermark. Alchemy academy of a fantastical MATERIAL GEOLOGY region, not a wizard lab. View from a stable pale limestone terrace looking past a low empty dark timber worktable in lower foreground, along a spacious sweeping semicircular low open-sided transparent canopy structure (a half-wheel of many separate physical shallow trays set in a curved radial grid, samples of deep-red rough rock, white porous crust, pale violet stubby mineral crystals, not luminous magical items). The curved display stays clearly LOWER than the neighboring rock ridge and far mountain, its open design permits clear view behind. Midground canopy and fixed stone columns with material coats. Behind it dominates a truly immense naturally rounded mountain resembling a broken pottery jug with a missing spout corner, uneven natural pale crust peeling from broad dark red plum-colored solid inner rock slope, and a gigantic beautiful downward-hanging flower-like mineral membrane of amber translucent layered rock with restrained indigo and creamy perforated lace-like mineral strata visibly attached physically to the rock face, not a waterfall, not flowers literally, no levitation or disembodied material. White rock and deep red, amber, muted green ordinary grasses, pale blue sky, gentle bright mountain daylight; sophisticated restrained hues, grand distinct silhouettes, well-balanced 3-depth composition, solid geometry, clear stable serene environment for daily study. No giant buildings on the mountain, no industry, no laboratory flask clutter, no symbols, no magic energy, no catastrophe in progress. Whole square composition, foreground relatively open and calm.

沒有局修或重製。


### bg-21-02｜破壺城・舊胎長簷街

- 自檢初次→送審：B→B。
- 自檢實際判斷：B。深木長簷、門前戲院圖符及片單空框、白狗標誌、早餐鋪、舊胎裝飾、噗椅與遠端石花架均清楚；白狗有可辨雀斑，但縮圖難可靠數出六粒，街坡高低亦較克制，屬不影響辨識/使用的細節。無人物或非必要文字。
- 獨立審查首次→最終：A→A。暖木長簷、不同質地舊胎掛飾、戲院入口與留白片單、白狗旅館圖標、早餐座與花岩並置俱在；狗標上雀斑細節可辨，巷道深度、光影及固定桌椅自然。無額外文字或把活動固化。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:33:12.250Z／2026-12-25T05:34:51.667Z。平行工作時間不可加總。

**初次完整生成提示詞**

Create ONE native square 1:1, polished semi-realistic fantasy RPG environment illustration, no people, no lettering, UI, border or watermark. A charming old lived-in street on a gentle downslope in an alchemy academy town, peaceful warm neighborhood rather than a factory or magical marketplace. Cream-white stable stone masonry buildings, deep dark timber beams and especially long overhanging wooden eaves sheltering sidewalks on both sides; under the eaves hang fixed small old material plates, pale ivory, muted pink, translucent amber, subtle dusty violet, casting delicate thin shadows. From eye-level near street foreground, two sides of modest shops converge naturally down a gentle street slope: one side clearly a modest old CINEMA entrance with dark wooden double doors and a small framed poster/film schedule display made of blank unreadable little panels (no writing), opposite a cozy breakfast shop with small ordinary tables and secondhand goods storefront, mostly quiet, no temporary carts or festival stalls. One or two distinctive solid porous stone benches with stable surfaces near foreground, adjacent ordinary wooden bench. At far street end visibly place a low gently curved stone flower trellis with real green leaves and flowers alternating with fixed decorative mineral slabs, nearby inn marked clearly by a small pictorial sign of a white dog with six little freckles, NO text. Warm afternoon sunshine, natural light, tactile wood and plaster and small mineral pieces, modest everyday architecture. Street has enough clear walkable space. No neon, no chemistry tools or magical floating artifacts, no crowd, no giant monumental structures. Fine painterly detail and perspective, intimate human-scale composition, nuanced warm inviting color.

沒有局修或重製。


### bg-21-03｜泡石灘・白孔斜岸

- 自檢初次→送審：A→A。
- 自檢實際判斷：A。前景三個可辨坐人級深孔、具厚壁及自然陰影，灰紫與乳白固態斜坡、遠處自然孔牆、普通綠地與遠山材質層次清楚；少量濕痕、沒有新增建築、海水、活物、門戶或動態效果。三景有一致材質語言且構圖各異。
- 獨立審查首次→最終：A→A。乳白灰紫孔殼、巨大可坐凹孔、遠處孔牆、低處濕痕與真草木對比明確；孔洞有可信厚度和光影，部分穿孔只通向普通林地而非異界，不固定殼變或互動件。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:33:12.250Z／2026-12-25T05:33:51.315Z。平行工作時間不可加總。

**初次完整生成提示詞**

Create ONE native square 1:1, exquisite semi-realistic painterly fantasy RPG natural environment background. Empty landscape of an ancient DRY riverbed that formed a gently rising low slope of solid pale ivory, grey lavender and muted purplish mineral crust and natural porous stone. In the near foreground put a few substantial visible irregular roundish dark hollows within the solid sloping rock, big enough for a person to sit in, with believable thick stone rims, real inner surfaces and shadow; visibly smooth vs rough stone flats, a small ordinary green grassy patch beside safe stable flat rock. Midground a striking natural low bank/wall full of organic eroded honeycomb-like open holes in creamy white and grey violet stone, small and large, not regular built architecture, no identifiable faces or figures or portals in the holes. The slope is low and broad, not a cave or slot canyon, wide view of distant everyday green wooded hills and hazy layered mountains, blue sky with fresh soft rain-cleared sunlight. Some dry flattened pale skins and small dark damp patches at lower slope, natural thin mineral seams. Rich material contrast between smooth rounded hollows, chalky crust and sparse ordinary grass, peaceful quietly wondrous picnic landscape, natural stable physical geometry. No water river or sea, no endless foam, no supernatural glow, no buildings, no people, no crystal spires, no dynamic reaction, no text, UI, frame or watermark. Strong natural perspective and layered composition; clear large porous stone silhouette readable as whole square.

沒有局修或重製。


## 獨立審查及院內／跨院辨識

- 獨立美術審查實際時間（UTC）：2026-12-25T05:36:22Z ～ 2026-12-25T05:36:42Z。
- 實際逐張觀看，01巨壺腹與樣品展示提供宏觀及微型材料對比，02以暖木街屋、戲院、白狗標及胎片營造日常，03以自然孔坡及巨洞作戶外體驗。白殼、深紅、淡紫與琥珀材料在不同尺度與生活用途一致而構圖不同。
- 跨院辨識：相對魔法院的對掌岩稜與苞石，本院核心是材料自身表面、孔體與舊胎形貌；相對異界，實體大孔並不通往別處。三景皆A，可進入轉檔驗收。

## 正式圖片尺寸、容量、轉檔參數及來源

|素材ID|原生尺寸|原PNG bytes|WebP bytes|WebP SHA-256|原PNG SHA-256|
|---|---|---:|---:|---|---|
|bg-21-01|1254×1254|3,135,427|458,538|`fc3fba2217a1a134303630e546c40f8dbb5882751d415702a9741ecc95619087`|`c36b85aaf57f2437b6c520b3d262aeb21400a11e5a0a02cb0c1483bec321ac72`|
|bg-21-02|1254×1254|3,320,265|549,154|`df8e2c9f46b8038e81654c8a5b78bd0f53622080fa456b7c6304da902825420a`|`70eecf8a7f8944116083b1ac18d3d01aa648e568cdfb9188328327446caa0878`|
|bg-21-03|1254×1254|3,290,740|488,516|`c5bc6609b8dff4967d82b100516724b6d037a9bcd77027356cc2921d81a1db67`|`5e9c07fdce3a726aa7d0cb9cb19667b347057a70385523759a87b36f1e205398`|

本院共1,496,208 bytes（原PNG 9,746,432 bytes，節省84.65%）。採Pillow 13.0.0 / libwebp 1.6.0 WebP有損Q90、method=6，原生1:1不裁切、縮放、調色、銳化；已逐景觀看轉檔全圖和原像素細節、確認無明顯劣化，格式、解碼、尺寸、容量、雜湊核對通過。超過500 KB仍保留Q90（參考範圍非硬上限），參數未變。來源OpenAI ImageGen，本院母圖未提交Git；截至本次固定來源提交 `a8e1b1672f37040a9f455b0f9b0d1147b4415853`。正式素材、配置及研習引用依主表與場景索引核對。

## 實際生產耗時

- 上列生成側時間為各圖實際記錄；本院生成及自檢、獨審與轉檔分時記錄見各節，交錯與等待不重複相加。
- 轉檔開始／完成（UTC）：2026-12-25T05:37:11.711538+00:00／2026-12-25T05:37:16.784128+00:00。單院最後提交及讀回耗時記於整批結案，取得遠端確認才清理本院暫存。
