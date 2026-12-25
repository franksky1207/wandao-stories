# 09 醫學學院｜背景美術生產紀錄

**完成狀態：3／3**（正式WebP已匯入；所屬批次ChatGPT外部A通過（既有美術證據不變））。本文件為院別生產紀錄，非平行配置或可用素材索引。

正式設定：[完整創作稿](../../../world/academies/09-醫學學院/完整創作稿.md)、[第06批代表場景研究](../../../research/全校橫向研究/06-代表場景研究.md)。正式名稱與研習指定以[scene-index.json](../scene-index.json)為準，可用素材以[manifest.json](../../manifest.json)為準；遵循[全校量產SOP](../README.md)。

## 三景正式配置（引用既有索引）

|順序|場景名稱|素材識別碼|正式路徑（相對儲存庫根目錄）|固定研習背景|
|---|---|---|---|---|
|01|仰躺山・山背看臺|`bg-09-01`|[`assets/backgrounds/09/09-01.webp`](09-01.webp)|是|
|02|空衣城・花窗老街|`bg-09-02`|[`assets/backgrounds/09/09-02.webp`](09-02.webp)|否|
|03|白席荒原・曬骨壑口|`bg-09-03`|[`assets/backgrounds/09/09-03.webp`](09-03.webp)|否|

## 學院整體美術方向

## 09 醫學學院美術方向與依據

- 依 a4ecc559dc059e7815cdfe436b1e9a79fcdd6211 的正式院稿 MED1–MED3、scene-index.json、06 代表場景研究09:1～09:3，以及已封版 art-spec、ui-spec、背景 SOP。醫學院是「身外原・空衣城（白脈荒原）」：候膜、候砂是非生命礦物，依實際相容接觸顯現局部當下活體活動，不是醫療診斷、生命移轉或大地有意識；不可視為共同巨獸。
- 全院採精緻半寫實奇幻插畫；深赭土地、白色岩層、銀藍候膜、薄荷溪、紅褐木作、湖綠窗沿、低調銅框。用不同尺度形成差異：仰躺山為宏觀人造裝置與研習看臺；花窗老街是暖光民居、長階與不同高度的公共休憩席；白席荒原為低視點、寬闊赭白砂地及自然溪岸。
- 09-01 固定半圓石看臺、白峽、杉木、溪谷、真實各自支架與空冠遠形；巨膜以無人靜置的分離銀藍片材呈現，胸口留有透見遠山的實際空缺，不畫真實完整人形、器官或動作；動態褶線及可換試片另層。
- 09-02 固定木石真屋、暗紅門、湖綠窗沿、銅框、玻璃窗、長石階與三層休憩席；薄膜反光、招牌、攤販桌椅、動態物件、人物均另層，避免醫療用品展示。
- 09-03 固定赭砂、白砂層、天然礦化老殼與斜向拱岩、薄荷溪及普通灰樹。白色岩殼非巨獸骨骼；近身身花、候材變化等均另層，不在底圖畫活體或虛構魔法。
- 生成側前置開始約 2026-12-25 13:01:21 (UTC+8)；實際各圖呼叫及完成時間另於 self.json 紀錄。採 ImageGen 原生方圖，PNG暫存，未轉檔或提交；生成側自檢完畢後交由主協調者安排獨審。

- 三景自檢交件：2026-12-25 13:04:57 +0800；09-01 為C→B（局修一次，非重製），09-02及09-03 A直接採用。使用原始PNG，縮圖僅用於實際視覺檢查，不作交件素材。

## 各景構圖、生成提示詞與品質驗收

依封版SOP，以各景固定層為準，生成者每張實際看圖自檢、修正重檢；三景自檢合格才交分離的獨立審查者，後者依原稿逐張看圖，不使用生成者評級作判定。

### bg-09-01｜仰躺山・山背看臺

- 自檢初次→送審：C→B。
- 自檢實際判斷：初圖實看：白崖、獨立銀藍膜支架、空缺、石坪、溪谷及杉木皆成立，但遠景空冠未呈現、各站色差不足，局修。修後遠山上有空心冠狀岩殼且石坪邊緣出現青綠、土黃、赭紅三色站，其他核心地景保留，未出現人物、活體或動態操作。銀膜較接近自然披掛而非明顯仰躺衣形，仍有分離支架、透見遠峰的空隙及局部休眠薄膜，無實體生物，列可接受B。
- 獨立審查首次→最終：B→B。白谷峭壁、溪杉、前景石製半圓看臺、不同色石柱與獨立木支架／細緩衝索完整；遠方空冠環殼清楚。多片銀藍半透明膜各自懸掛，中央保有可透視遠山的空白，既非活體也不承托地貌；畫面平穩、分幕物理接觸可信。惟靜態垂膜較接近分段帷幔，仰躺空睡衣的整體輪廓不如文字鮮明；原文允許無人接入、鬆膜與風微動的中性狀態，固定景與可辨人工裝置仍完整，此為輕微形象減弱而非設定錯置。變化褶線、研究器具及角色須另層。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:02:00.951Z／2026-12-25T05:04:56.818Z。平行工作時間不可加總。

**初次完整生成提示詞**

A single complete square 1:1 high-resolution game background, sophisticated semi-realistic painterly fantasy environment illustration, refined natural materials and clear perspective, clear depth of field, no collage, no interface. MEDICINE ACADEMY (fantasy world 身外原 / 白脈荒原), scene 仰躺山・山背看臺 (fixed study vista). Its local visual language is chalk white, pale translucent silver-blue mineral membranes, muted mint streams, reddish ochre earth, sparse cedar trees, dark timber accents, pale copper support structures. The scene is NOT a hospital. From a low semicircular stone viewing terrace, we look across an enormous chalk-white limestone gorge and slender mint-turquoise stream winding along its bottom, a few dark teal cedar trees. Dominant distinctive distant landmark: three physically SEPARATE enormous SILVER-BLUE semi-transparent sheet-membrane assemblies on separate rigid supports and taut fine support cables, draped across different ledges like sleeves of an empty sleeping garment resting horizontally across the valley. NO real or sculpted person, NO head, face, hands, feet, bones or literal anatomy. Abstract loose panels only: let a wide central open gap between them clearly show distant mountains, the discontinuities and support frames plainly visible; the three independent sections suggest a reclining headless empty garment only as a visual metaphor, no connected single silhouette, no cloth physically supporting mountains. All membrane sheets are quiet, neutral resting shapes: no movement, no stretched active body pose or animated folds, no luminous output. See the cliff geology and architectural supports clearly through translucency. Foreground matte stone semicircular viewing platform with clear unoccupied floor and low parapet, restrained small fixed colored station bases only, not instruments, no detachable devices or research desks. Midday pale golden sunlight, layered clear atmospheric depth, sense of extraordinary large-scale sculpture yet believable engineering, grounded physical stone architecture. Keep landscape and garment landmark recognizable, leave room in foreground for future interface independent character overlays. No people, NPCs, animals, living forms, text, letters, watermark, logo, floating icons, magical beams. No hospital equipment, sci-fi skyscrapers or unrelated buildings. Whole square, no horizontal/vertical crops.

**修正或重製1（局部修正）**

理由：初始遠景空冠輪廓缺漏、石坪不同顏色接觸站不明顯；補足固定地標並維持原構圖。

提示詞：Edit this already beautiful square illustration of the exact same mountain-back viewing platform. Preserve its atmospheric semi-realistic fantasy painterly quality, perspective, palette, white cliffs, cedar trees, turquoise creek, real separate silver-blue translucent membrane supports and cables, all architectural foreground and empty open distant mountain gap. Add one clearly recognizable distant landmark: a weathered EMPTY CROWN silhouette formed by several pale open ring-like mineral shell rock arcs sitting on the distant ridge, physically grounded, with the opening visibly showing sky, like an empty garment collar / crown, NOT a head, face, torso, animal or skeleton. Keep modest size so the distant mountains remain visible. Also make the tiny fixed contact station bases on stone terrace visually distinct, 3 low built-in small bases each with subtle contrasting muted teal, yellow ochre, rust-red stone trim, no devices or props. This should be a selective addition, no human bodies, no NPC, no animated fold effects, no text, no icon, no extra equipment. Native square image.


### bg-09-02｜空衣城・花窗老街

- 自檢初次→送審：A→A。
- 自檢實際判斷：初圖實看：長階、赭牆、暗紅門、湖綠窗沿、銅製花窗格、銀白固定簷、暖光及左側三層不同高度寬休憩席均有辨識；街巷留白、無攤具、人物、文字或醫療設備，採A。
- 獨立審查首次→最終：B→B。深赭街廓、暗紅木門、湖綠石窗緣與花形銅窗框、銀白薄片小簷、長石階、三層高度明確的公共休息席皆可辨。前景席位不自動變形，巷道透視及暖夕光自然，保留一般店屋與可追加攤位的空地。湖綠玻璃本身偏暖棕反光，湖綠主要在窗緣；倒腳丫陶門牌未特別畫出，對老街個別幽默辨識略有減弱，但門牌／招牌可另層，固定民生街廓、花窗與高低休息席皆具體，無醫療布景、人物、控制介面或文字，仍可正式使用。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:02:00.951Z／2026-12-25T05:03:26.573Z。平行工作時間不可加總。

**初次完整生成提示詞**

A single complete square 1:1 high-quality semi-realistic painterly fantasy game background for Medicine Academy 身外原, 空衣城・花窗老街 (old town flower-window street). Distinctive quiet resident life, NOT a hospital, fantasy street on a warm deep ochre slope, red-brown plaster and true stone houses with rich dark red timber doors, mint lake-green window surrounds, copper-colored ornamental window frames, glass windows, dark wood roof eaves and fixed thin silvery-white translucent membrane awning panels over doors; architectural floral patterned windows, not actual flower petals or magic. Street-level immersive view down a gently sloping long pale stone staircase/old street with a white limestone walking route and branching façades, some warmly lit tea and noodle shop front walls but no signage, no commercial displays. One essential recognizable landmark: permanent public rest seats, a clear contiguous set of three different heights of low broad stone ledges/benches in the side of the street, simple clean empty surfaces not transforming, visibly accessible from white stone path. These three stepped public seats should read as places to rest not stairs to a shrine; distinguish from long main stair route. Low warm golden late-afternoon side light and varied window shadows, stable glass silver membranes and wood, no glow effects. Painterly richly detailed elegant inviting old neighborhood, small intimate urban scale, believable perspective, same academy ochre, mint, chalk-white, pale silver-blue and copper, distinctly different from mountain vista. No humans, humanoid mannequins, NPCs, animals, street stalls, removable benches, furniture, tables, bowls, dishes, merchandise, toys, disposable sample trays, papers, paper hats, event bunting, posters, text, signs or watermark. No permanently staged performance, hospital signs or medical equipment. Fixed façades, architectural awnings, glass, long stone steps, copper window frames, and three permanent low resting seats only. No overly busy scene, leave inviting unobstructed street foreground for future separate props; do not bake in dynamic reflections or magical material responses. Full square not designed for crops.

沒有局修或重製。


### bg-09-03｜白席荒原・曬骨壑口

- 自檢初次→送審：A→A。
- 自檢實際判斷：初圖實看：寬廣赭砂、白色砂層、遠方扇形長殼及天然斜拱岩、薄荷溪、灰樹與草、近地青白礦層均有辨識；岩體層理清楚非獸骨，空曠視野自然，無人物、身花與其他動態層，採A。
- 獨立審查首次→最終：A→A。低角度寬廣深赭砂地、曲折白砂層、白色扇狀長殼與斜拱岩、薄荷色蜿蜒溪流、岸草灰樹及貼地青白礦化殼完整，天然水平層理與拱岩接地可信。赭白對比強而仍保留自然光影，遠近景尺度清楚。地貌沒有巨大骨骸或生命活動，無固定身花、候材變化及人物，近景大面積砂地可疊有限接觸特效。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:02:00.951Z／2026-12-25T05:04:02.405Z。平行工作時間不可加總。

**初次完整生成提示詞**

A single complete square 1:1 high-resolution premium semi-realistic painterly fantasy game environment illustration, Medicine Academy 身外原 / 白脈荒原, 白席荒原・曬骨壑口. A beautiful, completely natural open landscape seen at a low near-ground eye level along a gorgeous vast deep red ochre sand plain, with broad curving strata of chalk-white mineral sands streaking the foreground and leading our eye into an expansive clear horizon. Distant snow-white geological shell-like fan-shaped elongated mineral ridges and diagonally leaning old NATURAL ROCK arches split the warm orange horizon, similar to folded geological shells but made of chalk stone, visibly layered ancient eroded strata, NOT bones, skeleton, jaw, rib cage, fossil vertebra, limbs or giant living animal, NOT white architectural bridges or ruins. A softly mint-turquoise narrow creek takes a gentle bend, with small gray ordinary trees and low sparse grasses on banks. At near ground, only naturally weathered sheet mineral crusts partly embedded in existing earth with subtle pale cyan-white layered edges, no luminous forms or animated response. Rich contrast between vast red ochre earth, clean white geological strata and mint creek, calm blue sky with transparent atmospheric depth, airy sense of wandering and long clear horizon, these are static terrain. Natural light, finely observed tactile sands, convincing mineral geology. No artificial construction, city, study station, tools, props, tracks or footprints, sample trays, flowers appearing as body responses, creatures, figures, NPCs, skeletal motifs, living terrain, energy lines, glowing magical artifacts, symbols, writing, interfaces, watermark. Foreground spacious open ordinary landscape to permit future separate dynamic body-flower effects; scenery itself does not move or breathe. Square 1:1 full composition.

沒有局修或重製。


## 獨立審查及院內／跨院辨識

# 09 醫學學院｜獨立美術審查

- 實際獨立審查UTC起訖：2026-12-25T05:05:56Z ～ 2026-12-25T05:06:22Z。
- 依全校正式SOP、美術及介面規格、唯一場景索引、橫向第06批與本院完整創作稿／先前README逐張實際觀看原PNG；未讀生成側自檢或美術方向檔。
- 09-01 B、09-02 B、09-03 A；三景均可採用，無C/D。
- 09-01維持唯一固定研習。空冠遠形、相互分離支架與膜面、中間透空、固定石臺完整，無真實人體或巨獸；僅仰躺空衣外觀因為未接入時的靜態帷幔形態而稍弱。09-02三層休息席、花窗與長石階辨識清楚，倒腳丫門牌及玻璃本色辨識較弱但可另層呈現。09-03完整自然地貌、不把拱岩畫成巨獸骨、預留局部接觸及短態身花效果。
- 院內差異：人工巨膜白峽谷與可多用途研習前景、溫暖赭牆密集木石街屋、低視角通透自然砂地；銀白、深赭、湖綠及真實礦石/木材統一質感，精緻半寫實奇幻插畫表現一致。
- 跨院辨識：對照04與05既有正式背景README記錄之美術方向及視覺描述，09不畫04不同朝向真實地表或05承重巨大岩肋／倒扣金殼；尤以09-01分離人工候膜、09-03薄荷溪與自然扇狀白岩區別。亦與本次實際觀看的10院區別：09-01分離候膜並非10院地底生命呼吸，09-03廣闊赭白平原而非10-03密集孔洞柱及木框深谷；09-02赭紅直線階梯花窗與10-02暖奶灰圓角單斜屋頂及大小門不同。未重驗其他正式院成品。

## 正式圖片尺寸、容量、轉檔參數及來源

|素材ID|原生尺寸|原PNG bytes|WebP bytes|WebP SHA-256|原PNG SHA-256|
|---|---|---:|---:|---|---|
|bg-09-01|1254×1254|2,825,957|379,698|`2285d591cc11f438b72ac1ccb222b1dc5d9afdf1f9e8fa3ed58a650cbc752f6e`|`eea68aad92ce0ef39c4a7b63625f30237bba7c5fd58aec092591c2172c9f9130`|
|bg-09-02|1254×1254|2,815,708|375,404|`a5b5b31d27fa50f197388cc594048f28ebcff7d19177428a6dd37d0d32227812`|`7c6336a66f8ce0b035849a7b0e807f480f4300a9fc22bfb476a21d00ff4ee679`|
|bg-09-03|1254×1254|3,121,394|475,566|`56754aeed2a67ff8eeb1d12e1c94074550db30cd2b51492cc516f4f7ab0a8315`|`f8cb49074f6a35e3d1a9ef589a0671d5877afc0c55d3334c4818b14b8f292784`|

本院共1,230,668 bytes（原PNG 8,763,059 bytes，節省85.96%）。採Pillow 13.0.0 / libwebp 1.6.0 WebP有損Q90、method=6，原生1:1不裁切、縮放、調色、銳化；已逐景觀看轉檔全圖和原像素細節、確認無明顯劣化，格式、解碼、尺寸、容量、雜湊核對通過。超過500 KB仍保留Q90（參考範圍非硬上限），參數未變。來源OpenAI ImageGen，本院母圖未提交Git；截至本次固定來源提交 `a4ecc559dc059e7815cdfe436b1e9a79fcdd6211`。正式素材、配置及研習引用依主表與場景索引核對。

## 實際生產耗時

- 上列生成側時間為各圖實際記錄；本院生成及自檢、獨審與轉檔分時記錄見各節，交錯與等待不重複相加。
- 轉檔開始／完成（UTC）：2026-12-25T05:07:08.403368+00:00／2026-12-25T05:07:13.632135+00:00。單院最後提交及讀回耗時記於整批結案，取得遠端確認才清理本院暫存。
