# 35 表演學院｜背景美術生產紀錄

**完成狀態：3／3**（正式WebP已匯入；所屬批次ChatGPT外部文件、索引及流程複核A通過，使用者正式結案（既有美術證據不變））。本文件為院別生產紀錄，非平行配置或可用素材索引。

正式設定：[完整創作稿](../../../world/academies/35-表演學院/完整創作稿.md)、[第06批代表場景研究](../../../research/全校橫向研究/06-代表場景研究.md)。正式名稱與研習指定以[scene-index.json](../scene-index.json)為準，可用素材以[manifest.json](../../manifest.json)為準；遵循[全校量產SOP](../README.md)。

## 三景正式配置（引用既有索引）

|順序|場景名稱|素材識別碼|正式路徑（相對儲存庫根目錄）|固定研習背景|
|---|---|---|---|---|
|01|千席大斷崖・銀背谷|`bg-35-01`|[`assets/backgrounds/35/35-01.webp`](35-01.webp)|否|
|02|下場城・雙面長街|`bg-35-02`|[`assets/backgrounds/35/35-02.webp`](35-02.webp)|是|
|03|黑溪洗手灘|`bg-35-03`|[`assets/backgrounds/35/35-03.webp`](35-03.webp)|否|

## 學院整體美術方向

接場原的共同視覺語彙採紅褐砂岩、灰紫碎岩、銀青天然接石、黑色岩根及墨紅木構，精緻半寫實奇幻插畫，細節以真材接腳、日常搭接和修補痕為地方特色，而非過度華麗的劇場或機械文明。自然巨谷以垂直峽壁、銀背岩瓣、深黑根部與俯視白溪呈現尺度；城市以開放工作庭、真實灰瓦墨紅住屋、背門、支腳、魚丸招牌背面及虎眼窗展現不必排演的後場生活；黑溪以真實透明水流、黑紋溪床、低木橋、灰紫尖岩及舒展樹蔭形成低平、休憩感。靜態地貌與固定支架入畫，主翻岩瓣、移動景板、遮棚布、可開門板、人物、普通可動道具與水紋、光色、雨霧及鳥類可由效果或物件層承擔。街景只取一個固定展示性前背構形，保留可實際移動其他板面的開敞庭院。三景獨立正方構圖，全圖用於橫、直顯示，不為舊裁切挪動景物；無人、無演出、無UI及文字。

來源：表演學院完整創作稿第一章（地方物性與城市日常）及第二章PF1–PF3（第212–239行），第06批代表場景研究第35院（第516–523行），正式場景配置索引35-01/02/03（02唯一研習），現行美術及介面規格、背景量產SOP。採原生ImageGen，未使用外部參考圖、既有其他院套版或額外事件插圖。

實際生成側牆鐘 UTC：2026-12-25T05:53:14.864Z 至 2026-12-25T05:55:51.240Z（三張初生請求平行，逐張回傳即實際觀看；無局部修正或整圖重製）。各景起迄及生成側自檢詳本院交付紀錄。

## 各景構圖、生成提示詞與品質驗收

依封版SOP，以各景固定層為準，生成者每張實際看圖自檢、修正重檢；三景自檢合格才交分離的獨立審查者，後者依原稿逐張看圖，不使用生成者評級作判定。

### bg-35-01｜千席大斷崖・銀背谷

- 自檢初次→送審：A→A。
- 自檢實際判斷：紅砂岩崖與靜止銀青岩瓣、深色岩根、半翻突出的二舅、底谷白溪、近景矮臺及紫紅草尖俱清楚；岩瓣形如天然岩座、根部實際連接崖壁，未畫機械、動勢或第零席。透視及構圖營造巨大峽谷尺度，無人無字，合格。
- 獨立審查首次→最終：A→A。白溪曲折穿過紅砂谷底、灰紫紅崖與深黑岩根上的銀青瓣群如觀眾席，右前方半翹岩瓣、近側石階及紅白草坡均清楚。靜態岩瓣基底穩定，未畫入群山連鎖、動光或水鳥。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:53:14.864Z／2026-12-25T05:54:12.149Z。平行工作時間不可加總。

**初次完整生成提示詞**

Use case: stylized-concept. Asset: native full-square 1:1, opaque, detailed semi-realistic painterly fantasy RPG environment background, no text, people, watermark or interface. Single image, no frame or collage. WanDao Performance Academy 接場原, 千席大斷崖・銀背谷. Vast open natural red sandstone canyon viewed across from a naturally stepped grassy overlook. From the high viewpoint the white creek snakes far below, thin nearly translucent whitewater over dark rocks; opposite soaring red-brown cliff dominates with hundreds of distinctive thick narrow SILVER-BLUE NATURAL STONE PETALS arrayed in offset rows, resting folded inward into the cliff like an audience of empty stone seats, natural not carved identical seats, no machinery whatsoever. Rugged mineral surfaces, gray-purple cliff mass, exposed deep-black rooted stone attachments remain physically joined to cliff, one prominent edge petal called 二舅 is tilted half-open, presenting both silver-gray backside and black root, static recognizable silhouette. Other petals are naturally irregular and still, no motion lines, no luminous energy. On observer side naturally stepped low stone terraces like high backed empty stone seats with open broad view. Sloping pale silver-backed grass with burgundy tips at edges. Gentle morning sunlight, mineral reflections, natural red ochre, desaturated slate violet, silver blue-green and black with soft clear haze. Monumental height, believable geology and depth, dynamic yet clear composition; all major landmarks readable in full square mobile-size view. Empty of people, birds, tools, theater props, architecture and artificial stages. Keep natural rock formations rooted and no floating. Fine tactile minerals and scenic fantasy illustration quality.

沒有局修或重製。


### bg-35-02｜下場城・雙面長街

- 自檢初次→送審：B→B。
- 自檢實際判斷：研習固定視角以空工作庭前景、真實石板街、灰藍瓦、墨紅柱、虎眼形窗、魚丸三圓招牌背面、側廊、開口真門位置、矮牆與固定架子清晰呈現，左側固定裝飾樣板背面支腳補痕可讀且不阻庭院；輕微不足是樣板嘴形正面不在本視角直接可見，但正式固定圖以背街及實支腳/可換景板分層優先，研究容許靜態正背代表態；可另層加入正面、開合門與互換板，不需重製。構圖視野、透視、光色及人物操作留白皆佳，無文字、人物及強制舞台。
- 獨立審查首次→最終：B→B。岩臺灰瓦墨紅柱、虎眼窗、背面三圓招牌及空工作庭、側廊和可放物的固定架完整。左側局部固定灰板背面有補痕與落地支腳，能表現雙面特徵；其支腳基座固定，若後續要移動同一塊板或開啟畫中木門，須用獨立層遮換，輕微增加接合需求但不妨礙背景採用。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:53:14.864Z／2026-12-25T05:55:40.519Z。平行工作時間不可加總。

**初次完整生成提示詞**

Use case: stylized-concept. Asset: full native square 1:1 opaque detailed semi-realistic painterly fantasy RPG environment background, no characters, legible text, watermark or interface. Single image, no frame or collage. WanDao Performance Academy, 下場城・雙面長街, the recurring study background. View from the street-edge OPEN work courtyard toward winding flagstone street center and distant grey violet windy hills. Town sits on joined pale worn stone terraces. Real permanent masonry houses, charcoal blue-gray tiled roofs, deep wine-red wooden columns, visible actual rear doors in stone walls, covered empty side corridor, fixed low walls, sturdy awning support columns WITHOUT movable canopy cloth, straightforward permanent racks and wooden support structures anchored to ground. The city is warm, inhabited in architecture yet unoccupied at this moment: its visible backsides are charming: one window shaped like a painted tiger's eye incorporated in fixed window frame, unobtrusive small hanging fishball motif sign shown from its plain patched unlettered wooden backside rather than the pretty front. At side edge of workshop, a single static fixed-in-place illustrative curved gray stone/wood panel cross-section with old patched backside and obvious wooden bracing/feet, showing the opposite side painted as part of a mouth. This stays a fixed wall-side decorative example, not movable scenery blocking the open work yard; rest of the movable performance panels, props, boxes, canopy cloth, NPCs and temporary constructs must be separate layers and NOT painted. Large unobstructed empty courtyard lower center/midground, actual stone street remains visible and extends into distant natural slope rather than a fantasy portal. No theater stage, no show, no human, no crowds, no readable words. Rich terracotta and muted slate, subdued natural wood, refined architectural detail, warm afternoon light, easy visual depth and physically coherent construction. Enough quiet negative space for use as game background, all landmarks visible in square format.

沒有局修或重製。


### bg-35-03｜黑溪洗手灘

- 自檢初次→送審：A→A。
- 自檢實際判斷：低木橋受力構造可信、真實透亮溪水清晰可見深色帶長紋岩床與少量細礫；近石灘、樹蔭、遠灰紫尖岩和紅褐山地連結同院地色，空景安靜而有可坐空間。沒有演出物、野餐物與人物、鳥類或魔法；與大斷崖及城市構圖明顯區隔。
- 獨立審查首次→最終：A→A。低木橋橋腳實際接入淺溪床、前景深色岩灘細紋與樹影、清水和遠方灰紫尖石皆清楚，水中深色片岩未誤成墨池。構圖安靜自然，保留休憩或後續物件另層的空間。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:53:14.864Z／2026-12-25T05:54:32.075Z。平行工作時間不可加總。

**初次完整生成提示詞**

Use case: stylized-concept. Asset: native square 1:1, opaque, detailed semi-realistic painterly fantasy RPG environment background. WanDao Performance Academy 黑溪洗手灘, a tranquil natural creek where work has stopped. Broad low open horizontal viewpoint from a shallow stone beach, across clear natural creek with visible BLACK stone bed and long subtle mineral vein fractures like brush lines in dark rock. Water is transparent ordinary fresh creek water with beautiful natural highlights and revealed pebbles, NOT black ink or magic liquid. A simple low fixed wooden footbridge with coherent sturdy legs rests right above the water, crosses the creek from the beach toward far bank, behind it distant weathered gray-purple pointed rocks and soft green trees, their silhouettes rust-red canyon foothills beyond. Warm broad sunlit black flat rocks invite someone to sit; tree branches cast cool comfortable shade along one side of the beach. Muted silver violet, charcoal, muted green, warm ochre accents, sunlit clear afternoon water and an understated intimate pastoral mood. Low airy uncluttered composition differs from monumental canyon and city, ample stable flat bank for story characters later. Only natural permanent features and the bridge, no humans, wildlife, boats, picnic objects, stage objects, buildings, floating artifacts, magical symbols, theatrical machinery, text or watermark. Render crisp material details, natural perspective, physically solid shoreline and bridge; subtle water appearance as static background, dynamic ripples/birds/light elsewhere in game. Single image, no frame or panels.

沒有局修或重製。


## 獨立審查及院內／跨院辨識

獨審時間（UTC）：2026-12-25T05:57:08Z～2026-12-25T05:57:35Z。逐張實際觀看並比照原稿及第06批，A2、B1、C0、D0，均可採用。銀背谷的觀眾岩瓣、雙面長街的後台支架與工作庭、黑溪的半自然休憩水岸，三者不是前台戲院套版；紅砂岩、灰紫礦石及墨紅木質連貫。相較音樂院的空心山與天然礦絲，表演院著重可辨岩瓣接面及真實背面構造；黑溪特別保留不需演出的生活場域。

## 正式圖片尺寸、容量、轉檔參數及來源

|素材ID|原生尺寸|原PNG bytes|WebP bytes|WebP SHA-256|原PNG SHA-256|
|---|---|---:|---:|---|---|
|bg-35-01|1254×1254|3,408,795|517,820|`633d81d521d8370d1dd10ffea72eeb1ba6feb01279a97ba1a60e6875cb00d2d8`|`eb505b4d77d5fb595e4a9c482510c315d499ef3992a814beade2834e152a0956`|
|bg-35-02|1254×1254|3,302,378|520,508|`e248b8afbfb9344c3ee23c16cf28dcbe8f4c347b2ab270469cc06742c6f31e28`|`d3456b0e795e4f024930f503157d1acd400223d9a7b90fc0603571e2508cebc9`|
|bg-35-03|1254×1254|3,042,875|455,866|`da2a0e9153a893b4187b0fcf1bb03c682965d4dda18861e210fd0591ddb692b3`|`0cc58b079f8f3548efc420fb9762ed2afc8f648b54959eb67f9b04259fc48e6f`|

本院共1,494,194 bytes（原PNG 9,754,048 bytes，節省84.68%）。採Pillow 13.0.0 / libwebp 1.6.0 WebP有損Q90、method=6，原生1:1不裁切、縮放、調色、銳化；已逐景觀看轉檔全圖和原像素細節、確認無明顯劣化，格式、解碼、尺寸、容量、雜湊核對通過。超過500 KB仍保留Q90（參考範圍非硬上限），參數未變。來源OpenAI ImageGen，本院母圖未提交Git；截至本次固定來源提交 `663d6e20be2eb0cef93790c854f9f3e9af0aa5d8`。正式素材、配置及研習引用依主表與場景索引核對。

## 實際生產耗時

- 上列生成側時間為各圖實際記錄；本院生成及自檢、獨審與轉檔分時記錄見各節，交錯與等待不重複相加。
- 轉檔開始／完成（UTC）：2026-12-25T05:58:08.725703+00:00／2026-12-25T05:58:12.776473+00:00。單院最後提交及讀回耗時記於整批結案，取得遠端確認才清理本院暫存。
