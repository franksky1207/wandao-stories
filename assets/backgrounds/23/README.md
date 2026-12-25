# 23 建築學院｜背景美術生產紀錄

**完成狀態：3／3**（正式WebP已匯入；所屬批次ChatGPT外部文件及流程複核A通過（既有美術證據不變））。本文件為院別生產紀錄，非平行配置或可用素材索引。

正式設定：[完整創作稿](../../../world/academies/23-建築學院/完整創作稿.md)、[第06批代表場景研究](../../../research/全校橫向研究/06-代表場景研究.md)。正式名稱與研習指定以[scene-index.json](../scene-index.json)為準，可用素材以[manifest.json](../../manifest.json)為準；遵循[全校量產SOP](../README.md)。

## 三景正式配置（引用既有索引）

|順序|場景名稱|素材識別碼|正式路徑（相對儲存庫根目錄）|固定研習背景|
|---|---|---|---|---|
|01|雁盞原・碗海曬房坪|`bg-23-01`|[`assets/backgrounds/23/23-01.webp`](23-01.webp)|是|
|02|無牆城・百院大棚借簷巷|`bg-23-02`|[`assets/backgrounds/23/23-02.webp`](23-02.webp)|否|
|03|白簷海・池頂雨巷|`bg-23-03`|[`assets/backgrounds/23/23-03.webp`](23-03.webp)|否|

## 學院整體美術方向

統一精緻半寫實奇幻插畫，以雁盞原的暖天光、栗紅土壤、青石及乳色薄膜建立地方辨識。三景以「屋白是薄膜、真屋必須由實材承載」為共同法則，避免魔法浮空建築、異向重力、空間摺疊或機械巨構。固定風景之外，人物、互動部件、剝白伸展與消散、雨花及池水漣漪保留後續程式／共用元件獨立層。

- 01 雁盞原・碗海曬房坪（唯一固定研習）：開放戶外乾溪碗海，青石盞與栗色土地、立地木架、遠白塔；少量靜態架膜示範屋白薄、透明、有開口及有托架的形態，維持前景空間和其他空架供後續展演。暖黃晨光、冷青石與乳白材質形成對比。
- 02 無牆城・百院大棚借簷巷：平視城市生活街巷，栗紅真巨拱和青灰實質扶壁與近處紅粉小店牆、燕尾孔窗、真階梯的尺度反差。上方開向天光的長洞與下方生活店屋同在畫面；色彩厚暖，局部日照穿過長洞。
- 03 白簷海・池頂雨巷：屋頂公共平台，灰白淡藍的厚實弧殼、紅瓦點綴，前景池水及真欄杆、樓下真街道及連續路徑、層層白簷與開向天空的長孔；遠望落瓦岸舊構。晴天即可辨識雨巷結構，不將雨或落花畫入固定底圖。

依據：本院《完整創作稿》全文，尤以第一章地方世界及第二章 BA1–BA3，06代表場景研究第23院，正式場景索引 bg-23-01～03，正式美術與介面規格、全校背景量產SOP。原生ImageGen，1:1正方形構圖，保持手機尺度地標可讀。

## 各景構圖、生成提示詞與品質驗收

依封版SOP，以各景固定層為準，生成者每張實際看圖自檢、修正重檢；三景自檢合格才交分離的獨立審查者，後者依原稿逐張看圖，不使用生成者評級作判定。

### bg-23-01｜雁盞原・碗海曬房坪

- 自檢初次→送審：C→A。
- 自檢實際判斷：第一景初生薄膜右側誤含真掃把，屋白不得包含普通物件，必須局部移除；木架、石盞、栗土、遠塔與半透材質本身成立。 局修後掃把完全消失，原凹角薄形保留，六道孔窗、半透柔膜下緣、固定木架托扣、遠白塔、成片青石盞和空地均清楚，無實體膜地板、人物與活動效果；重新看圖通過。
- 獨立審查首次→最終：A→A。栗色乾溪坪、真青石盞、遠白塔、木曬架及兩件乳白半透明房形薄面俱可見；掛夾、架柱、斜撐與落地石基明確，屋白薄面不承人，留空可供額外操作與光效。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:33:27.131Z／2026-12-25T05:37:01.442Z。平行工作時間不可加總。

**初次完整生成提示詞**

Use case: stylized-concept. Create one native square 1:1 PNG environment illustration for WanDao fantasy RPG, Architecture Academy 23, fixed study background 雁盞原・碗海曬房坪. Refined semi-realistic fantasy painting, gorgeous painterly rendering, believable materials and calm sunlight, no lettering, watermark, UI, no people or animals. Ground-level broad view on a dry shallow valley in warm chestnut-colored soil; naturally protruding pale blue-green stone bowl rims scattered in the dry creek basin, many natural bowl-like empty stone formations holding little moss/water, no actual sea. Along the chestnut viewing ground a row of tall real timber display frames are clearly rooted in soil with braces and crossbars, with a few mounted static lightweight translucent milky white room-interior membrane silhouettes, not buildings: a paper-thin open-ended rounded room shaped sheet with six cut-out window openings and a narrow corridor-shaped sheet with a small broom recess, visibly suspended from timber by clips, softly drooping at an unsupported edge, NO solid floor, no furniture, no inhabitants, not walkable, not ghost architecture. Keep several empty frames for later independently layered display and motion; the natural stone bowls and open dry ground remain distinct. Far away behind the racks rolling chestnut hills and a few small white towers. Bright warm morning light; airy open country with clear foreground grassy/earth ground, tall display frames in middle distance, background stone bowls and warm hills. Natural perspective, spatially coherent construction and contrast of translucent thin white membranes with real solid stone and wood. Whole square composition with legible landmark shapes at mobile sizes. No rain or blowing particles, no glowing magic, no text.

**修正或重製1（局部修正）**

理由：初生右側屋白內嵌真掃把，違反屋白不包含普通家具、個人物品的法則；局部移除實物，保留空的薄膜凹角。

提示詞：Use case: precise-object-edit. Edit the existing square fantasy game background ONLY to remove the actual brown broom in the arched recess at the center-right translucent white hanging architectural membrane. It must show the empty translucent milky paper-thin recess outline, with the natural landscape visible faintly through the thin membrane. No actual object, furniture, or broom can be embedded in the membrane; it records only empty interior-wall contour. Preserve every other part of the scene exactly: native 1:1 square, both existing paper-thin hanging silhouettes, original six arched cutouts on nearest curved membrane, timber racks and fasteners, stone bowls, natural soil, distant white towers, lighting palette, painterly detail, no text, no people. No further changes.


### bg-23-02｜無牆城・百院大棚借簷巷

- 自檢初次→送審：A→A。
- 自檢實際判斷：紅栗色巨拱、實質青灰扶壁與長形開天採光孔清晰，近處小店紅牆、燕尾孔窗與四開口、寬階及長凳均可辨；拱架及街巷透視一致，動物人物、活動道具及文字均未固化。
- 獨立審查首次→最終：A→A。巨栗紅實材拱架及青灰扶壁、通天空長洞、紅粉牆燕尾窗、搬貨寬階與長凳俱在，巨大棚構與小街房屋的比例對比強烈，透視及落日影帶合理。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:33:27.132Z／2026-12-25T05:36:00.372Z。平行工作時間不可加總。

**初次完整生成提示詞**

Use case: stylized-concept. One native square 1:1 PNG environment illustration for WanDao fantasy RPG, Architecture Academy 23, 無牆城・百院大棚借簷巷. Refined semi-realistic fantasy painting, detailed coherent material, rich warm colors, no text, no watermarks, no UI, no people. A neighborhood market lane beneath a monumental TRUE chestnut red architectural vaulted canopy, eye-level view with exceptionally huge deep red curved roof arches, physically supported by massive blue-grey stone buttresses and thick intersecting columns receding along both sides. The overhead red vaults visibly separated by a long central open skylight slot exposing real blue sky, daylight illuminating lane, not a floating roof or giant fabric. Under this colossal structure a whole intimate little city of ordinary rose-red plaster small houses, stylized swallow-tail shaped window openings, timber doors, modest awnings sharing neighboring eaves, unobtrusive empty fixed storefront counters, several opening walls and a four-opening small shop in foreground, a broad real stone freight staircase on one side and a simple fixed masonry bench. Real levels and normal gravity. A quiet unobstructed central walkable lane for interactive overlays. Capture the immense disparity between human-scale shop architecture and colossal dome structure, with clean perspective, clear readable silhouettes, warm chestnut red terracotta, rose pink masonry and cool blue-grey stone, gentle sun falling through actual sky opening, lush but not excessive detailing. No people, no readable signs, no loose event props, no curtains/clothes as interactive layers, no fantasy floating structures. Whole square game background with legible giant arch and small nearby buildings.

沒有局修或重製。


### bg-23-03｜白簷海・池頂雨巷

- 自檢初次→送審：A→A。
- 自檢實際判斷：灰白實厚弧簷、前景圓葉池、實欄、樓下一條真街與相連階梯清楚，波狀白簷及紅瓦、遠方落瓦岸湖邊弧口皆在；晴景無雨、無人，承重由實體柱拱及邊支表達。
- 獨立審查首次→最終：A→A。前方真屋頂淺池、圓葉、白弧簷、紅小瓦、下望街巷及遠方湖岸弧口舊構清楚；各層以實材柱、拱與階相接，欄杆防護明確，不誤把薄白當承重，也不固定動態雨水。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:33:27.132Z／2026-12-25T05:35:05.545Z。平行工作時間不可加總。

**初次完整生成提示詞**

Use case: stylized-concept. One native square 1:1 PNG fantasy RPG environment painting, Architecture Academy 23, 白簷海・池頂雨巷. Refined semi-realistic fantasy landscape illustration; beautiful readable architectural structure, warm sunlight and pale cool white/blue rooftops with small red tile accents, no text, UI, watermark, no people. Camera on elevated real rooftop public platform, in foreground a safe paved terrace with a shallow real pond with floating round green lily pads and a nearby open-mouthed white curved solid eave shelter. A sturdy railing on the edge beside a real elongated open-air void through which one clearly looks down into an ordinary lower-level street lined with occupied-looking house façades (no inhabitants), with true continuous stairs and supported walkways visible connecting levels. Roof shells are permanent thick white masonry with thick edges supported by real columns, arches and foundations, never thin floating or translucent membranes. Middle ground a series of staggered solid white curved roof shells resembling waves; upper surfaces support little open courtyards and pathways, distinct real sky between them via elongated openings, some little red roof tiles; below exist ordinary sheltered house streets. Far background where possible show a real small lake and sparse old white arched ruins along its shore. Atmospheric blue-gray depth, calm sunny weather, no rain lines, no splash, no moving flowers or dynamic pond ripples, no floating architecture. Strong height contrast and clear foreground pond, railing, and authentically visible lower street; entire square composition balanced and readable even small. Grounded geometry, realistic perspectives, no impossible stairs or inverted gravity, no operable props.

沒有局修或重製。


## 獨立審查及院內／跨院辨識

- 獨立美術審查實際時間（UTC）：2026-12-25T05:37:29Z ～ 2026-12-25T05:37:47Z。
- 三景逐張實際觀看。01野外展示曬房薄白與天然石盞；02栗紅巨構覆蓋小尺度生活街巷；03高處實材白簷、池與下層街巷交錯。三景材質、構造品質一致而有裸露展示、棚內平視、高層戶外三種清楚差異。
- 跨院辨識：本院著重真構造及不承重的薄白，與魔法院的暫態實接法瓣、工藝院縫接巨衣及空間院的非一般相接區別。三景皆A，可進入轉檔驗收。

## 正式圖片尺寸、容量、轉檔參數及來源

|素材ID|原生尺寸|原PNG bytes|WebP bytes|WebP SHA-256|原PNG SHA-256|
|---|---|---:|---:|---|---|
|bg-23-01|1254×1254|2,749,625|390,062|`30583589029cd3576779669366d71002dadb4bddad38323815bf8470b238f104`|`d03f1c5b8af07f095b973a972a0d2f3828abb74ced8f995219c9c5a06a0ef49c`|
|bg-23-02|1254×1254|2,960,599|415,586|`b97535b0955eeae3c88bcf22bd3db54b28f2e88fe50a4309be4cbf02c0b7def1`|`a1a2198cbfb3b0cd690c633df8788b981899ce6062d68dfa1c9b989634f32f42`|
|bg-23-03|1254×1254|3,100,231|473,416|`1bf60f5c4ecf64229f6fbe2ca1e52d59b912444c0ae9c9f903aa86f5efb1ef0f`|`580ea6bd3a7244ea71445ddd905ee9b499e7216436101f493f3bca74340c96b5`|

本院共1,279,064 bytes（原PNG 8,810,455 bytes，節省85.48%）。採Pillow 13.0.0 / libwebp 1.6.0 WebP有損Q90、method=6，原生1:1不裁切、縮放、調色、銳化；已逐景觀看轉檔全圖和原像素細節、確認無明顯劣化，格式、解碼、尺寸、容量、雜湊核對通過。超過500 KB仍保留Q90（參考範圍非硬上限），參數未變。來源OpenAI ImageGen，本院母圖未提交Git；截至本次固定來源提交 `a8e1b1672f37040a9f455b0f9b0d1147b4415853`。正式素材、配置及研習引用依主表與場景索引核對。

## 實際生產耗時

- 上列生成側時間為各圖實際記錄；本院生成及自檢、獨審與轉檔分時記錄見各節，交錯與等待不重複相加。
- 轉檔開始／完成（UTC）：2026-12-25T05:38:55.606109+00:00／2026-12-25T05:39:00.968818+00:00。單院最後提交及讀回耗時記於整批結案，取得遠端確認才清理本院暫存。
