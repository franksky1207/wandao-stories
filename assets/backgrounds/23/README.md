# 23 建築學院｜背景美術生產紀錄

**名稱承接：**正式配置及現行名稱見對應索引；下方生產當時的提示詞、舊名稱、原審與容量均為歷史紀錄，未重新生成或驗收。第六階段僅名稱及必要非核心圖文同步。

**完成狀態：3／3**（正式WebP已匯入；所屬批次ChatGPT外部文件及流程複核A通過（既有美術證據不變））。本文件為院別生產紀錄，非平行配置或可用素材索引。文化美術專項第三階段結果見下方，先前一般品質結案與各階段容量均為歷史。

正式設定：[完整創作稿](../../../world/academies/23-建築學院/完整創作稿.md)、[第06批代表場景研究](../../../research/全校橫向研究/06-代表場景研究.md)。正式名稱與研習指定以[scene-index.json](../scene-index.json)為準，可用素材以[manifest.json](../../manifest.json)為準；遵循[全校量產SOP](../README.md)。

## 三景正式配置（引用既有索引）

|順序|場景名稱|素材識別碼|正式路徑（相對儲存庫根目錄）|固定研習背景|
|---|---|---|---|---|
|01|曬房間的地方|`bg-23-01`|[`assets/backgrounds/23/23-01.webp`](23-01.webp)|是|
|02|百院借簷|`bg-23-02`|[`assets/backgrounds/23/23-02.webp`](23-02.webp)|否|
|03|蓮池在屋頂|`bg-23-03`|[`assets/backgrounds/23/23-03.webp`](23-03.webp)|否|

## 學院整體美術方向

統一精緻半寫實奇幻插畫，以雁盞原的暖天光、栗紅土壤、青石及乳色薄膜建立地方辨識。三景以「屋白是薄膜、真屋必須由實材承載」為共同法則，避免魔法浮空建築、異向重力、空間摺疊或機械巨構。固定風景之外，人物、互動部件、剝白伸展與消散、雨花及池水漣漪保留後續程式／共用元件獨立層。

- 01 雁盞原・碗海曬房坪（唯一固定研習）：開放戶外乾溪碗海，青石盞與栗色土地、立地木架、遠白塔；少量靜態架膜示範屋白薄、透明、有開口及有托架的形態，維持前景空間和其他空架供後續展演。暖黃晨光、冷青石與乳白材質形成對比。
- 02 無牆城・百院大棚借簷巷：平視城市生活街巷，栗紅真巨拱和青灰實質扶壁與近處紅粉小店牆、燕尾孔窗、真階梯的尺度反差。上方開向天光的長洞與下方生活店屋同在畫面；色彩厚暖，局部日照穿過長洞。
- 03 白簷海・池頂雨巷：屋頂公共平台，灰白淡藍的厚實弧殼、紅瓦點綴，前景池水及真欄杆、樓下真街道及連續路徑、層層白簷與開向天空的長孔；遠望落瓦岸舊構。晴天即可辨識雨巷結構，不將雨或落花畫入固定底圖。

依據：本院《完整創作稿》全文，尤以第一章地方世界及第二章 BA1–BA3，06代表場景研究第23院，正式場景索引 bg-23-01～03，正式美術與介面規格、全校背景量產SOP。原生ImageGen，1:1正方形構圖，保持手機尺度地標可讀。

## 各景構圖、生成提示詞與品質驗收

依封版SOP，以各景固定層為準，生成者每張實際看圖自檢、修正重檢；三景自檢合格才交分離的獨立審查者，後者依原稿逐張看圖，不使用生成者評級作判定。

### bg-23-01｜曬房間的地方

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


### bg-23-02｜百院借簷

- 自檢初次→送審：A→A。
- 自檢實際判斷：紅栗色巨拱、實質青灰扶壁與長形開天採光孔清晰，近處小店紅牆、燕尾孔窗與四開口、寬階及長凳均可辨；拱架及街巷透視一致，動物人物、活動道具及文字均未固化。
- 獨立審查首次→最終：A→A。巨栗紅實材拱架及青灰扶壁、通天空長洞、紅粉牆燕尾窗、搬貨寬階與長凳俱在，巨大棚構與小街房屋的比例對比強烈，透視及落日影帶合理。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:33:27.132Z／2026-12-25T05:36:00.372Z。平行工作時間不可加總。

**初次完整生成提示詞**

Use case: stylized-concept. One native square 1:1 PNG environment illustration for WanDao fantasy RPG, Architecture Academy 23, 無牆城・百院大棚借簷巷. Refined semi-realistic fantasy painting, detailed coherent material, rich warm colors, no text, no watermarks, no UI, no people. A neighborhood market lane beneath a monumental TRUE chestnut red architectural vaulted canopy, eye-level view with exceptionally huge deep red curved roof arches, physically supported by massive blue-grey stone buttresses and thick intersecting columns receding along both sides. The overhead red vaults visibly separated by a long central open skylight slot exposing real blue sky, daylight illuminating lane, not a floating roof or giant fabric. Under this colossal structure a whole intimate little city of ordinary rose-red plaster small houses, stylized swallow-tail shaped window openings, timber doors, modest awnings sharing neighboring eaves, unobtrusive empty fixed storefront counters, several opening walls and a four-opening small shop in foreground, a broad real stone freight staircase on one side and a simple fixed masonry bench. Real levels and normal gravity. A quiet unobstructed central walkable lane for interactive overlays. Capture the immense disparity between human-scale shop architecture and colossal dome structure, with clean perspective, clear readable silhouettes, warm chestnut red terracotta, rose pink masonry and cool blue-grey stone, gentle sun falling through actual sky opening, lush but not excessive detailing. No people, no readable signs, no loose event props, no curtains/clothes as interactive layers, no fantasy floating structures. Whole square game background with legible giant arch and small nearby buildings.

沒有局修或重製。


### bg-23-03｜蓮池在屋頂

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


## 2026-12-26｜文化多樣性第三階段（外部A、使用者正式結案）

第一、二階段外部A及使用者08:44:45裁決P1＋P2最終40候選；本院本類1候選實做。固定基準 `54cf7f2987d1221dcd743d10effc3d93b199ee7d`、[40案施工及獨立驗收總表](../../../research/art/全校文化美術多樣性專項研究.md)，外部複核A級通過及使用者2026-12-26 09:12:32正式結案；不執行更名；本院原索引、正式名稱與路徑不變。現行本院3圖共1,248,800 bytes，原一般品質評級、歷史容量及先前SOP結果不改寫。

### 百院借簷（bg-23-02；P2）

- 施工：23建築完整創作稿二BA2；原院README 23-02原A。；固定原圖[Git追溯](https://github.com/franksky1207/wandao-stories/blob/54cf7f2987d1221dcd743d10effc3d93b199ee7d/assets/backgrounds/23/23-02.webp)；新舊原稿非核心差異：原低層瓦簷木店轉譯薄陶肋折簷、實嵌孔窗及小屋門框；核心紅巨棚、實扶壁、真開天空長洞、階與店無異。。初生1、追加局修0、完整重製0、工具失敗重抽0。
- 自檢：巨栗紅拱、灰石真扶壁、真開天長洞、光影與視角未改，中央留通路右真階與近凳完整。下層紅粉真民居不再木椽瓦屋，改咬合薄殼折簷、實體陶肋鑲線及深燕尾形孔窗；近四開口小店/居人尺度及原大棚落差保護。拱架主造型留原始優點，下層材料構法顯著文化區隔，無活動物件和人物。
- 主協調者未參與生成而獨立實看原新圖：**A；採用新圖**。大型赤棚保留，內側住店從瓦挑簷改可見拼接幾何薄殼、三角凹窗、分支陶肋支點，原創借簷建築工藝可辨。；保真正巨大棚承重、左右入口、寬直通行、右階與店座，暖光及尺度一致。。
- 採用新PNG 1254×1254，2,906,601 bytes，SHA-256 `0d98a44ce490d065c77cbf50330132f7e7fdea566dc92ed9c8f22b561632fb2d`；正式WebP 1254×1254，385,322 bytes，SHA-256 `443264ac4d167589a2bca212f01bc1d613034ccde9d51ba6bab07b7b6d5a5687`；原圖 415,586 bytes，SHA-256 `b97535b0955eeae3c88bcf22bd3db54b28f2e88fe50a4309be4cbf02c0b7def1`。Q90／method6；原生有效解析度，PNG/WebP實圖比較及實景疊圖獨立技術驗收通過（總研究§十三）。

第1次（first，UTC 2026-12-26T00:51:49+00:00 → 2026-12-26T00:53:27+00:00）：

> Use case: precise-object-edit. Refined semi-realistic hand-painted premium fantasy RPG environment art. Use provided original image as edit target. Preserve native square 1:1 overall perspective and composition, fixed world landmark and usable open ground, current daylight direction, believable architecture and tactile materials. Improve cultural diversity by truly redesigning only built form indicated; not merely change color. No text, UI, watermark, people, flowing dynamic rain water or movable props. Preserve the huge red-chestnut solid overhead vault exactly, the true blue-gray masonry buttresses supporting it, the real long central open skylight slot exposing blue sky, its scale relative to mundane street, all upper giant arches and current light, open pedestrian street, broad stone freight stair and bench on right. The SMALL houses on BOTH sides beneath the vast covering need a new culturally distinct original building tradition: replace tiny East-Asian curved roof tiles and flat conventional timber shop frames with modest interlocking thin structural ceramic-rib shells and varied angular protective molded earthen slab caps. Balconies/different depth shopfronts can genuinely borrow each other's narrow eaves. Use sophisticated clay-colored ceramic wall slabs with visible pale seams, compressed shallow faceted door jambs and purposeful swallowtail-inspired openings (actual visible voids, shapes not ethnic ornaments). Keep the original nearby four-opening shop visibly four distinct useable openings, grounded stone plinth, tiny everyday fixed storefront counters, true functioning doors, far end lane. The structural roof of the small homes should be an inventive thin curved or angular composite ceramic eave typology rather than old wooden rafters with upswept tiles; not simply more giant identical arches and not brutalist concrete. Quiet humble residential market, open street unobstructed. Original warm reds may be translated into muted terracotta, pale rose and ochre, while big roof and physical daylight remain clearly red and unchanged. Preserve right stair, stone bench, vegetation, camera and giant long vault. No goods or other event overlays.

## 第2階段環景衍生｜逐院自檢及獨立複核

承接已正式結案數學院全球球面方案，原三景完整不變。原生2:1、Q90 WebP，實際左右90°／上仰60°及組合角實看；原始方形及衍生獨立載入。

|正式場景|素材|生成次數|原生尺寸|bytes|內部美術|觀景複核|
|---|---|---:|---|---:|---|---|
|曬房間的地方|[23-01-pano.webp](23-01-pano.webp)|1|1774×887|426,762|B|實看中心、左右90、仰60及兩組合角。半透明拱窗布幔、木支架、原石盆和紅土山坡均保留，側面不同支架排列與自然山地；四角完整、無硬接縫或文字人物。中央構圖較廣及遠景細節較軟，B可採。|
|百院借簷|[23-02-pano.webp](23-02-pano.webp)|1|1774×887|399,666|B|實看中心及五個硬角，紅色連拱頂、天空狹槽、灰柱、左店屋及右階梯保留，左右轉向各自走廊相異，聯合仰角梁弧連續無黑角。廣角較原方圖稍柔軟及中立柱距微變，B可採。|
|蓮池在屋頂|[23-03-pano.webp](23-03-pano.webp)|1|1774×887|488,236|B|實看中心及五個硬角，白色弧頂屋群、近左蓮池與中間階梯多層橋廊保留，左90連池面/曲拱、右90沿屋側階下街、上60天空與梁頂自然連續。無黑邊或重複主地標；細節及透視較原圖稍不同，B可採。|

本院3張採用，實際生圖3次（其中補生0），衍生容量1,314,664 bytes。2026-12-30 00:03 使用者實玩接受全校環景，A線正式結案；保留本院內部評級與原驗收證據。
