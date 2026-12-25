# 07 氣象學院｜背景美術生產紀錄

**完成狀態：3／3**（正式WebP已匯入；所屬批次ChatGPT外部A通過（既有美術證據不變））。本文件為院別生產紀錄，非平行配置或可用素材索引。

正式設定：[完整創作稿](../../../world/academies/07-氣象學院/完整創作稿.md)、[第06批代表場景研究](../../../research/全校橫向研究/06-代表場景研究.md)。正式名稱與研習指定以[scene-index.json](../scene-index.json)為準，可用素材以[manifest.json](../../manifest.json)為準；遵循[全校量產SOP](../README.md)。

## 三景正式配置（引用既有索引）

|順序|場景名稱|素材識別碼|正式路徑（相對儲存庫根目錄）|固定研習背景|
|---|---|---|---|---|
|01|百骨旱原・七弧草坡|`bg-07-01`|[`assets/backgrounds/07/07-01.webp`](07-01.webp)|是|
|02|風巷城・天井長廊|`bg-07-02`|[`assets/backgrounds/07/07-02.webp`](07-02.webp)|否|
|03|雷篩崗・黑石望亭|`bg-07-03`|[`assets/backgrounds/07/07-03.webp`](07-03.webp)|否|

## 學院整體美術方向

# 07 氣象學院｜美術方向及生成側紀錄

## 正式依據
- 單院《完整創作稿.md》L215–224（WE1）、L225–232（WE2）、L233–242（WE3）；第06批《代表場景研究》07:1–07:3 及其相關分析。
- 場景配置索引唯一固定研習背景 bg-07-01；依封版背景量產SOP及美術、介面規格。各景無人物、可移動器物及可改變天候均分離。
- 統一精緻半寫實奇幻插畫；氣象院以乾金草色、赭紅瓦、暖白石灰牆、古銅、灰藍或黑岩和銀藍天空建立共同視覺語彙。地貌廣袤而城市生活樸實，黑岩亭內幽靜，三景以不同空間形態呈現氣象觀測和生活趣味；不靠把暫時天象永久固化來製造奇幻感。
- WE1：視野開闊的草坡及長桌，低觀測架、長赭岩脊及低矮紅屋；預留大面積普通天空，後續天骨、銀弧、霧樣及其他天候為獨立層。
- WE2：街巷白牆紅瓦與暖窗，面向中央天然下凹的深井，石橋相接、古銅柱、聚雨牙和背風廊；井霧、風袋、帽子、風旗及雨線為獨立層。
- WE3：黑藍岩窄亭與寬長窗台、破角石椅、細銅框，明亮遠谷和幽暗內部形成對比；雷枝、霜線及冷霧為獨立層。

## 實際生成與自檢
首次三景生成請求同時發起（UTC 2026-12-25 05:01:46.976）；工具回傳依序 WE1 05:02:15.846、WE2 05:03:18.068、WE3 05:03:50.642。各回傳一張原生1254×1254 PNG，逐張實際觀看，初次自檢 B/A/A，未發現C/D或需重製之問題，故生成3、局部修正0、重製0。05:04:12 前已實際看完三景並保存合格母圖與逐景紀錄。完整各景實用提示詞與真實工具來源見 self.json。預覽僅供視覺自檢，不修改母圖、不進入Git；最終仍以分離獨審為準。

## 各景構圖、生成提示詞與品質驗收

依封版SOP，以各景固定層為準，生成者每張實際看圖自檢、修正重檢；三景自檢合格才交分離的獨立審查者，後者依原稿逐張看圖，不使用生成者評級作判定。

### bg-07-01｜百骨旱原・七弧草坡

- 自檢初次→送審：B→B。
- 自檢實際判斷：實際觀看：黃金色低坡、單道赭色遠岩脊、散落深紅屋頂，以及兩座石長桌、低觀測架均清楚；天空留足，無固定天骨、雲影、雨弧、霜與其他動態。質地略偏自然寫實，原稿要求普通晴空且奇觀另層，不影響正式用途，採B。
- 獨立審查首次→最終：A→A。平遠赭色岩脊、黃草坡、散落深紅屋頂住家、近景多座石長桌與矮木觀測架均符合正式設定；高比例普通空天可留銀弧、霜骨與雲影分層，不畫七座常駐白山或其他動態。透視、石面與草色自然，研習近景留有道具承載空間。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:01:46.976Z／2026-12-25T05:04:07.989Z。平行工作時間不可加總。

**初次完整生成提示詞**

Create an original square 1:1 game environment background, premium refined semi-realistic fantasy book illustration / hand-painted RPG environment, articulate natural material and believable spatial depth, painterly but not cartoon, text-free. 氣象學院・百骨旱原・七弧草坡. A tranquil sunlit, golden-grey dry grassy slope of a vast rolling highland, low-saturation sage green and warm ochre grass alternating; viewpoint on the hillside looking out toward one very long LOW ochre rocky ridge across the horizon, its back merging into the grass. A handful of tiny scattered ordinary stone-and-wood homes with deep terracotta-red pitched tile roofs on distant yellow-grass slopes, not a city. In foreground two or three low, long rectangular rough-hewn stone observation tables with roomy EMPTY unobstructed stone surfaces, and a thin low simple stationary observation rack with open slender rods suitable to later place visual weather samples; no scientific gadgets, no objects on tables. A comfortable, lived-in, unhurried walking-and-observation spot. Vast ordinary pale silver-blue sky stretching over the highland, about HALF image height, mostly softly lit natural open sky gently changing blue-grey hues and ordinary distant high atmospheric haze, generous unobstructed sky reserved to overlay separate weather effects later. Natural golden sunlight, clear neutral pleasant daytime, strong ground tangibility, coherent horizon, restrained warm silver highlights. No seven arches, no rain curtains, fog banks, white stone mountains, permanent cloud bones, frost effects, lightning, windsocks, flags, fabric, props, figures, characters, furniture chairs, text, UI, watermark. No literal magical effects. Render complete independent square composition with natural distance, fore- middle- and background; avoid generic fantasy palace; real pastoral topography shaped for weather-watching, no cropped essential landmarks.

沒有局修或重製。


### bg-07-02｜風巷城・天井長廊

- 自檢初次→送審：A→A。
- 自檢實際判斷：實際觀看：中央井口是真實深凹地，峭壁及底部清楚可見；完整石橋與實材石欄連接兩側；白牆赭瓦、暖窗、低簷聚雨牙、老銅柱及背風長廊皆可辨，前景有空石桌及空間。沒有霧雲地面、風袋及旗幟固化。色材與草坡相承而畫面獨立。採A。
- 獨立審查首次→最終：A→A。白牆赭瓦店屋、井口深陷且可辨實材崖壁、石欄長拱橋及右側背風長廊、銅柱和簷下深色集水構件均清楚；近景石桌與通道可容互動，無人物。井霧、風袋、銅片及其他變化物件未固定，晴天與暖燈自然，沒有把天井誤作浮雲地面。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:01:46.977Z／2026-12-25T05:04:07.999Z。平行工作時間不可加總。

**初次完整生成提示詞**

Original native square 1:1 premium refined semi-realistic fantasy RPG game environment illustration, painterly material realism, rich but controlled weathered stone, terracotta and warm timber. 氣象學院・風巷城・天井長廊. Scene is a charming medieval-fantasy ordinary living neighborhood on a natural deep hollow, not a grassland. View from a narrow sheltered pedestrian arcade at street height leading from near right foreground, out across a HUGE unmistakably sunken natural round-to-irregular chasm/skywell in the center, steep real stone-and-earth walls visibly receding BELOW street level. Real depressed empty valley bottom in soft shadow, not a flat plaza and not a well of water. A long solid stone bridge with substantial stone parapet walls runs across the mouth of the hollow, connecting two sides, visible as one coherent structure. Around the rim are close-set white plaster houses and dark ochre red terracotta tile roofs, low broad overhanging outward-curved eaves, quiet warm amber windows, dark tooth-like ceramic gutter pieces under the eaves, inset walls, broad stone/timber shelter, pedestrian stone paving, natural modest shopfronts without letters. A visibly old slender weathered copper civic pillar at a near rim corner, bare top (hat/dynamic details later). A fixed empty stone table near the sheltered arcade, and plenty uncluttered pavement along railing suitable for independently layered NPCs. Quiet morning light against warm windows, elegant detail on muted sage/earth silver-blue stone and copper, same regional visual grammar as golden ochre grassland but urban distinctive. No people, no animals, no windbags, no hats, no flags, no suspended cloth, no water streaks, no rain, NO fog in the well or any cloud floor; preserve actual depth and shadow of the naturally sunken well, no road/path floating over it except the solid bridge. No unreadable signs, no text, logos, UI, watermark, photorealism, or grand castle. Complete square composition legible at game screen sizes.

沒有局修或重製。


### bg-07-03｜雷篩崗・黑石望亭

- 自檢初次→送審：A→A。
- 自檢實際判斷：實際觀看：黑藍重岩框住窄長石窗、寬長石窗台，左側石椅角破缺；細銅框清楚、外部遠谷層疊，亭內外明暗對比明確，無霜線或雷樹固化。幽靜、構圖與前兩景獨立。採A。
- 獨立審查首次→最終：A→A。黑藍岩壁與亭內陰影、銅框長形低窗、開闊遠谷、長窗台和左下缺角石座均完整；沒有固定雷樹、霜線、觀測器具或人物。具合理光影反差，石壁質感與谷地深度良好，保留無雷的自然基態與獨立演出空間。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:01:46.977Z／2026-12-25T05:04:08.007Z。平行工作時間不可加總。

**初次完整生成提示詞**

Create original native square 1:1 premium refined semi-realistic fantasy book/RPG environment illustration, richly painted cinematic environmental depth, tactile natural stone, same 氣象學院 weathered earth/blue-grey palette, no text. 雷篩崗・黑石望亭. View from WITHIN a very modest weather-shelter stone pavilion built at the side of a dark blue-black rock cliff. Strong contrast between the dark charcoal-blue natural rock and masonry shelter interior framing the view, versus the distant bright muted sky and steep far valley outside. A clearly defined narrow horizontal rectangular stone observation opening, framed on top and both sides by heavy black-blue rock, and broad long continuous clean stone sill at its base; the window opening should be sufficiently wide WITHIN the square image to read the panoramic stepped mountainous valley, no portal. At the side near foreground clearly visible one short low stone bench with one distinctive broken/chipped missing corner, not a wooden chair. A few slender tarnished copper edging frames integrated in static architecture near the opening; no movable apparatus. Beyond window, receding vast slopes and layered grey-sage mountain ridges, a sliver of softly silver-blue ordinary afternoon sky, rugged rock, natural subdued dry vegetation in valley. Peaceful solitary viewing spot, poised for a separate optional lightning layer later, currently ordinary quiet clear/cloudy day without lightning. Sophisticated restrained warm flecks on copper against dark rock, crisp architectural depth, attractive chiaroscuro, no enormous temple or crystals, no gothic cathedral, no glowing runes. No people, animals, trees made of lightning, lightning bolts, storm effects, imposed mist, fixed frost lines, paper cups, observation glass gadgets, tools, text, UI, watermark. Full square artwork; broad foreground ledge and dark side rock create an intimate sheltered visual experience distinct from the outdoor grassland and city hollow.

沒有局修或重製。


## 獨立審查及院內／跨院辨識

獨立審查起始：2026-12-25 13:04:55（臺灣時間；收到主協調者07自檢封存通知後）。逐張以 view_image 實際觀看三份原生完整方形 PNG，僅對照封版SOP、氣象學院完整創作稿、06場景研究、配置索引與美術/介面規格，未讀生成者自檢結論或生成方向。正式三景均達A（3/3）；07-01固定研習以平遠旱原、空天和長桌形成靜觀空間，07-02為白牆赭瓦與巨大井橋、背風街生活，07-03為深黑岩亭內望見粗礫山谷。共享赭黃、煙灰、銅及寫實石木材質，三景尺度與焦點差異清楚；與既有02天文銅瓦高環、03時間霧原與04折地、05重岩不同，氣象重點在可疊加天候與觀測空間。沒有C/D，獨審後無須修正。母圖驗收不代替WebP或實機驗證。
獨立審查完成：2026-12-25T13:05:25+08:00（臺灣時間）

## 正式圖片尺寸、容量、轉檔參數及來源

|素材ID|原生尺寸|原PNG bytes|WebP bytes|WebP SHA-256|原PNG SHA-256|
|---|---|---:|---:|---|---|
|bg-07-01|1254×1254|2,688,661|325,848|`7717989e8e0da16764e157bfef0c27be6d6a05332bcaf5e18994565532104041`|`3bdfee1f0bd4f6b2a59abb22288398bc56f1daeee8f9fecf3c41dcd8d974836a`|
|bg-07-02|1254×1254|3,262,891|524,948|`adf28991810f0228b7df25a8e658fa6a9aa05eb679721cb3ebcc4ef6fb10cee4`|`7d8fc63494a322794d36655d3800bc02021cd9327948004a87bf10c401287773`|
|bg-07-03|1254×1254|2,736,649|316,338|`380c3d5c0a62c792dcc3f0f6bfa7830cb93367e36a4aa37c47a4e03359fbe861`|`38eb85d63fe187392ddd11130324afa38fd25103b72d97f0fa01c88da977bf25`|

本院共1,167,134 bytes（原PNG 8,688,201 bytes，節省86.57%）。採Pillow 13.0.0 / libwebp 1.6.0 WebP有損Q90、method=6，原生1:1不裁切、縮放、調色、銳化；已逐景觀看轉檔全圖和原像素細節、確認無明顯劣化，格式、解碼、尺寸、容量、雜湊核對通過。超過500 KB仍保留Q90（參考範圍非硬上限），參數未變。來源OpenAI ImageGen，本院母圖未提交Git；截至本次固定來源提交 `a4ecc559dc059e7815cdfe436b1e9a79fcdd6211`。正式素材、配置及研習引用依主表與場景索引核對。

## 實際生產耗時

- 上列生成側時間為各圖實際記錄；本院生成及自檢、獨審與轉檔分時記錄見各節，交錯與等待不重複相加。
- 轉檔開始／完成（UTC）：2026-12-25T05:05:36.181892+00:00／2026-12-25T05:05:39.685763+00:00。單院最後提交及讀回耗時記於整批結案，取得遠端確認才清理本院暫存。
