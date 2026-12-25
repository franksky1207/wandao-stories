# 32 音樂學院｜背景美術生產紀錄

**完成狀態：3／3**（正式WebP已匯入；所屬批次ChatGPT外部文件、索引及流程複核A通過，使用者正式結案（既有美術證據不變））。本文件為院別生產紀錄，非平行配置或可用素材索引。

正式設定：[完整創作稿](../../../world/academies/32-音樂學院/完整創作稿.md)、[第06批代表場景研究](../../../research/全校橫向研究/06-代表場景研究.md)。正式名稱與研習指定以[scene-index.json](../scene-index.json)為準，可用素材以[manifest.json](../../manifest.json)為準；遵循[全校量產SOP](../README.md)。

## 三景正式配置（引用既有索引）

|順序|場景名稱|素材識別碼|正式路徑（相對儲存庫根目錄）|固定研習背景|
|---|---|---|---|---|
|01|天空長弦・鳴雪原|`bg-32-01`|[`assets/backgrounds/32/32-01.webp`](32-01.webp)|否|
|02|高原聲廊|`bg-32-02`|[`assets/backgrounds/32/32-02.webp`](32-02.webp)|是|
|03|藍瓦街・醜聲展館|`bg-32-03`|[`assets/backgrounds/32/32-03.webp`](32-03.webp)|否|

## 學院整體美術方向

聽天原不以巨大樂器或音符裝飾作風格捷徑，而以有聲的自然地形與居民工藝表現音樂院。以精緻半寫實手繪奇幻插畫為共同語言，院內由象牙岩白、赭紅砂岩、深藍與淺藍湖色貫穿，木材及暖色日光調和冷暖。三景分別是純自然遠眺、開放半山研習廊、具日常幽默感的彩瓦街坊，不是同地換角度。以完整方形構圖提供各裝置共用；地標、近中遠景清楚，無文字／浮水印／人物／可移動道具。可見聲紋屬實際振動的短暫效果，底圖不預畫聲紋、天空合奏、鳴雪、金籽或展示中的動畫。

- 32-01 天空長弦・鳴雪原：以銀莖草及峽谷岩緣引向中景赤色斷崖、天然礦絲，天空有實體細長銀白主弦，遠方白色空心山如巨大異形貝殼；把靜態材質、自然反光和短暫共鳴分開。
- 32-02 高原聲廊（研習）：白石柱列與錯落木棚的節奏感，伸入山谷的工作長桌、木框陶礦質柔光合鳴屏，以及由柱間看見的淺藍湖和山壁。屏面保持未啟動，桌面不畫可移動實驗器材。
- 32-03 藍瓦街・醜聲展館：寶藍與橘紅瓦頂、白石木拱、圓窗、彩色遮陽布與屋簷毛襪石片；下凹石砌小廣場旁巨木鉸鏈館門，側邊紫紅毛草安靜巷入口。展館日常固定立面，不預放展覽物或街頭演出。

來源：完整創作稿第一章及第二章（L111–145）、第06批代表場景研究「32 音樂學院」、正式scene-index、背景量產SOP與美術／介面規格。原生ImageGen三景獨立方圖；實際生成、自檢完成時間及修正原始紀錄分列於本院三景生成紀錄。

## 各景構圖、生成提示詞與品質驗收

依封版SOP，以各景固定層為準，生成者每張實際看圖自檢、修正重檢；三景自檢合格才交分離的獨立審查者，後者依原稿逐張看圖，不使用生成者評級作判定。

### bg-32-01｜天空長弦・鳴雪原

- 自檢初次→送審：A→A。
- 自檢實際判斷：赤峽前景銀莖草與閉合圓花苞、白色空心曲峰、岩壁上晶質接點及天空主弦、次級礦絲完整可辨；自然礦絲不具彩光或發光暈，無任何動態特效、人獸或人工裝置。明暗、透視及尺度連續。
- 獨立審查首次→最終：A→A。銀莖草、赤紅峽壁、跨峽透明礦絲、象牙空心山及大片天空皆具鮮明辨識與近中遠景。長弦自然附著山壁，未畫入彩色合奏、鳴雪、金籽或動物，符合原稿固定層。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:52:52.496Z／2026-12-25T05:55:32Z。平行工作時間不可加總。

**初次完整生成提示詞**

Use case: stylized-concept. Native 1:1 square full-frame background for a refined semi-realistic fantasy 2D RPG, lavish hand-painted environment concept illustration, crisp readable landforms with atmospheric depth, no frame/UI. Music academy 聽天原's natural marvel on an ordinary quiet day: foreground sunlit open plateau of SILVER tall-stem grasses with flattened round unopened flower buds, dusty red sandstone rim of canyon. Broad deep red sandstone gorge midground, immense high crimson cliffs separated by a chasm. Many delicate NATURAL TRANSPARENT MINERAL FILAMENTS tautly span from real cliff rock anchor to opposite cliff rock anchor at varying heights, like almost translucent quartz hairs, not bridges, not wires made by people. The longest single bundle is visibly silver-white, high across the open blue sky from one elevated ridge to the distant opposing ridge, visually distinguishable from clouds and horizon, fine physically anchored line, neutral crystalline daylight reflection, NOT a glowing beam or magical effect. Background: dozens of ivory-white tall curved hollow peaks shaped irregularly like varied giant sea shells, visible cave-mouth openings and naturally eroded curled stone walls, arranged in the extensive plateau beyond the red canyon (not snow-covered ordinary peaks). Broad sky, restrained soft warm late-afternoon sunlight, ivory/rust/cool turquoise atmospheric accents, painterly detail and compelling scale. Use foreground grass and rock to frame a central canyon vista, retain expansive wide open sky. No humans, animals, buildings, manmade cables, giant musical instruments, music notes, gold seeds flying, snow/white stone debris in air, rainbow bands, sound ripples or actively glowing strands. These are separate effects; depict naturally occurring mineral strands always present, idle. No text, watermark, signature.

沒有局修或重製。


### bg-32-02｜高原聲廊

- 自檢初次→送審：A→A。
- 自檢實際判斷：白石長柱連續、木棚分層錯落、大型未啟動霧白合鳴屏、固定工作長桌、遠端淺藍湖及赭紅山壁完整；柱廊結構與光影合理、研習空間寬敞，無可移動工具、人物、樂器或動態聲紋。
- 獨立審查首次→最終：A→A。長白石柱、錯落木棚、完整柔白合鳴屏、工作木桌及遠方湖面清楚可辨；暖木陰影、乾淨通道與留白屏面兼顧研習與後續效果。未預畫振動或操作設備。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:52:52.496Z／2026-12-25T05:53:56Z。平行工作時間不可加總。

**初次完整生成提示詞**

Use case: stylized-concept. Native 1:1 square detailed refined semi-realistic fantasy hand-painted 2D RPG background. Fixed study environment 高原聲廊, an airy open hillside study/loggia of Music Academy 聽天原. Long series of gracefully pale white limestone columns, covered with staggered uneven-height overlapping rich warm wooden canopy roofs with structural rafters. Three-quarter view from along the wide walkable colonnade at human eye level with believable perspective; long fixed wood workbench(es) in a calm foreground/side and a LARGE prominent wide rectangular softly lit blank resonance screen set in a substantial wooden frame, ceramic/wood/pearl mineral translucent frosted ivory panel, a restful pale opalescent unmarked matte plane, not a window, not an electronic display. Screen is inactive, no resonance patterns or light flashes. Through the far end and the open bays between the columns, unmistakable pale blue lake in a valley below and distant red sandstone mountain walls with faint ivory-colored rocky ridges. Soft gentle afternoon natural daylight, beautiful spacious low contrast and neutral central foreground for later inhabitants, exquisite white limestone and wood grain, measured architectural texture and aerial depth; visually musical via cadence of columns but not decorated with literal notes. Distinct from outdoor canyon and city streets. No people, no animals, no teachers, no movable laboratory implements or musical instruments, no bowls or tools, no visible activated equipment; fixed screen/working long tables only. No text, UI, border, watermark.

沒有局修或重製。


### bg-32-03｜藍瓦街・醜聲展館

- 自檢初次→送審：A→A。
- 自檢實際判斷：橘紅、寶藍瓦頂及白石木拱圓窗、彩棚、襪套石片、館門巨大木鉸鏈、下凹石廣場及左側紫紅毛草巷入口皆清楚；木鉸鏈具木軸、固定件與門帶，落點相容，生活細節可讀，無人獸、展品或聲紋特效。
- 獨立審查首次→最終：A→A。寶藍橘紅屋瓦與白牆圓窗、巨大木鉸鏈展館門、彩襪石片和凹入石廣場俱備；左深處紫紅毛草及巷弄入口清楚，符合生活街區與安靜巷之對比。無人物、展品和現行聲紋。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:52:52.496Z／2026-12-25T05:54:55Z。平行工作時間不可加總。

**初次完整生成提示詞**

Use case: stylized-concept, native 1:1 square full-frame refined semi-realistic fantasy game environment illustration. 藍瓦街・醜聲展館, a charming narrow lived-in hillside settlement street of Music Academy 聽天原. Camera perspective from street level looking through a slightly depressed small cobblestone plaza in the street center, shallow clearly visible stone steps along plaza perimeter, still roomy foreground. Warm white plastered stone walls, alternating vivid cobalt blue and burnt orange-red tiled rooftops, dark timber arches on shop doors, varied small round windows, beautiful colorful fabric awnings fixed to buildings and windows. Charming distinctive eaves decorated by strings of irregular small pale stone chimes / hanging flat stone flakes; a few of the individual stones are visibly slipped into bright colorful hand-knit wool SOCKS with folded cuffs, little toe and heel (oddly whimsical residents' sound mufflers). Dominant midground is handsome small exhibition hall facade with ONE prominent tall dark timber arched wooden door attached to massive visibly wooden oversized hinge assemblies with pegs/supports, exaggerated and well-crafted yet mechanically plausible, big solid wooden straps mounted across the door and fixed frame, not metal gothic ornament. Not an active exhibition, just permanent frontage; no specific exhibit objects. On one side clear visible entrance to a narrow quiet residential side alley lined with tufts of burgundy-purple fuzzy grass by the walls and windows, clearly connected to main plaza and inviting to explore. Distant highland backdrop subtly visible above roofs. Soft pleasant late afternoon amber sunlight, cozy blue and coral palette, authentic architectural detail, whimsical everyday fantasy atmosphere, fine painterly realism. No humans animals/shop goods/portable objects/specific exhibits; no magical resonance effects, music note motifs, banners with text, UI, watermark.

沒有局修或重製。


## 獨立審查及院內／跨院辨識

獨審時間（UTC）：2026-12-25T05:56:41Z～2026-12-25T05:57:01Z。逐張實際觀看，依場景原稿及第06批研究判定 A3、B0、C0、D0。赤峽銀弦及白山、木棚白柱湖景研習廊、藍紅瓦巨鉸門廣場三景空間尺度迥異，仍以赤砂山地、象牙白石、暖木色連貫；自然礦絲與聲學構件區別經濟院的等臂秤銅軌，不以巨型樂器套題。均無特定聲響狀態或可動展件入底圖。

## 正式圖片尺寸、容量、轉檔參數及來源

|素材ID|原生尺寸|原PNG bytes|WebP bytes|WebP SHA-256|原PNG SHA-256|
|---|---|---:|---:|---|---|
|bg-32-01|1254×1254|2,866,060|408,758|`f036b562217602012b607ed17be90c30d68c4a4ef3827cecec08ac8b72920867`|`f8f19062f5460361dbab80e82a171686cf4920fda0a2a7f529c9556a000713a3`|
|bg-32-02|1254×1254|2,569,057|312,672|`fa32fe913daedc9cd8c4b514a9eb8edf5d16f1b6e450a352a7abb3029be66439`|`0f4997e76ee9d9c013322abc2a4b178700c025ded51a8364888cc6a9b8ddf6ec`|
|bg-32-03|1254×1254|3,350,773|554,844|`30fa79855bcd240ff3678cdce96bc8649cf43abfc17ad3d84c5739e2fcf42b43`|`75c0ffe3cd2405f747eade4833db300d1e6669476b85fad9f9b5bb9e87ec574c`|

本院共1,276,274 bytes（原PNG 8,785,890 bytes，節省85.47%）。採Pillow 13.0.0 / libwebp 1.6.0 WebP有損Q90、method=6，原生1:1不裁切、縮放、調色、銳化；已逐景觀看轉檔全圖和原像素細節、確認無明顯劣化，格式、解碼、尺寸、容量、雜湊核對通過。超過500 KB仍保留Q90（參考範圍非硬上限），參數未變。來源OpenAI ImageGen，本院母圖未提交Git；截至本次固定來源提交 `663d6e20be2eb0cef93790c854f9f3e9af0aa5d8`。正式素材、配置及研習引用依主表與場景索引核對。

## 實際生產耗時

- 上列生成側時間為各圖實際記錄；本院生成及自檢、獨審與轉檔分時記錄見各節，交錯與等待不重複相加。
- 轉檔開始／完成（UTC）：2026-12-25T05:58:04.462623+00:00／2026-12-25T05:58:08.386879+00:00。單院最後提交及讀回耗時記於整批結案，取得遠端確認才清理本院暫存。
