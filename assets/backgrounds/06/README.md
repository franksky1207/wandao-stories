# 06 海洋學院｜背景美術生產紀錄

**名稱承接：**正式配置及現行名稱見對應索引；下方生產當時的提示詞、舊名稱、原審與容量均為歷史紀錄，未重新生成或驗收。第六階段僅名稱及必要非核心圖文同步。

**完成狀態：3／3**（正式WebP已匯入；所屬批次ChatGPT外部A通過（既有美術證據不變））。本文件為院別生產紀錄，非平行配置或可用素材索引。

正式設定：[完整創作稿](../../../world/academies/06-海洋學院/完整創作稿.md)、[第06批代表場景研究](../../../research/全校橫向研究/06-代表場景研究.md)。正式名稱與研習指定以[scene-index.json](../scene-index.json)為準，可用素材以[manifest.json](../../manifest.json)為準；遵循[全校量產SOP](../README.md)。

## 三景正式配置（引用既有索引）

|順序|場景名稱|素材識別碼|正式路徑（相對儲存庫根目錄）|固定研習背景|
|---|---|---|---|---|
|01|白砂雙門|`bg-06-01`|[`assets/backgrounds/06/06-01.webp`](06-01.webp)|否|
|02|翻山的海|`bg-06-02`|[`assets/backgrounds/06/06-02.webp`](06-02.webp)|是|
|03|深潭螺窗|`bg-06-03`|[`assets/backgrounds/06/06-03.webp`](06-03.webp)|否|

## 學院整體美術方向

## 學院整體美術方向
06海洋「走海之鄉」的特徵是**會沿既有海床遷徙的真實海體**，港城與岩臺固定，並非任意海牆或淹城；海洋不被描繪為神靈。共同精緻半寫實奇幻插畫，以可信的空間、透視、海洋濕度、材質及尺度著重，院內建立暖白粗石、靛藍釉瓦、局部紅頂與曬舊銅色漸層至清透青水、墨藍深海、乳白骨礁的視覺語言。三景有不同氣氛與功能：白砂港為生活街景與歷史遺構、越山潮坡為開闊壯觀海谷及唯一固定研習景、古海床為乾濕交界及神祕深度；不是相同場景換角。固定景觀依院稿逐項核對；海面、招牌、停船、白旗、船帆、魚影、可操作螺殼、海葵、巨貝開合與光等獨立層不固化，代表性穩定斜海坡與穩定深潭輪廓保留。不另設新世界法則、地圖、地點或裁切版本。

依據：本院完整創作稿第1節及L179–208三景；第06批代表場景研究06:1–3、跨院關係（06:2非普通海平面或祭演水宮；06:3保留退海深潭窗、真水界；06:1高低雙入口與雙門不同高度、乾濕同地）；正式場景配置索引06-01～06-03，唯一研習場景06-02。來源均取本次基準main a4ecc559dc059e7815cdfe436b1e9a79fcdd6211。遵循整院量產SOP：逐張生成自檢、必要修正、三景送獨審。內建ImageGen直接生成PNG，未使用第三方圖像。

### 生成側實際紀錄
- 三景平行初始生成起始 UTC：2026-12-25T05:01:39.975Z。
- 初次生成與自檢：06-03 A、06-02 A；06-01 C（雙古門方向不清），局部修正一次後重新觀看為可採用B。
- 三景全部自檢完成 UTC：2026-12-25T05:05:38.669Z。時間含三景平行生成、視覺自檢及修正等待，非三景耗時加總。
- 檢查用暫存縮圖：/tmp/06-01-review.png、/tmp/06-01-repair-review.png、/tmp/06-02-review.png、/tmp/06-03-review.png；正式母圖均未縮放或修改。

## 各景構圖、生成提示詞與品質驗收

依封版SOP，以各景固定層為準，生成者每張實際看圖自檢、修正重檢；三景自檢合格才交分離的獨立審查者，後者依原稿逐張看圖，不使用生成者評級作判定。

### bg-06-01｜白砂雙門

- 自檢初次→送審：C→B。
- 自檢實際判斷：實際觀看原圖：港街高低門、白石階、銅欄、砂水交界、長堤清楚；兩古門形式不同但門面過於同向並排，未清楚呈現正面相對，列重要地標C待局部修正。 修正後實際觀看：暖白圓拱門與靛藍瓦尖拱門傾向對方，中間狹窄水道明確，雙門高低錯位與屋簷相近；兩高低旅店入口、白石平台、銅欄、遠山長堤皆保留，右門牆可見磨痕。對向以三分之四視角表達，仍有透視壓縮且錨鏈痕跡不突出，但不影響場景辨識、固定地標及正式用途，B可採用。未加入船、旗、人物、文字。
- 獨立審查首次→最終：B→B。暖白石、靛釉瓦與紅頂、前景石階銅欄、可站立留白平台、左側一高一低進入同屋的入口、中景兩座形制不同的古門與後方固定長堤都能辨認，右下水道接到沙地呈乾濕同一連續地形，無動態來海牆、船、旗、攤位、人群。兩古門的正面彼此朝向略不夠明確，牆面舊錨鏈痕也較淡；但成對異形古門及街道核心完整、無世界觀衝突，已足背景採用，毋須為細節重做。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:01:39.975Z／2026-12-25T05:05:38.669Z。平行工作時間不可加總。

**初次完整生成提示詞**

One complete square 1:1 native-resolution game environment illustration, no collage or frame. Premium refined semi-realistic painterly fantasy game concept art, beautiful layered depth, clear forms and credible perspective, detailed materials without overbusy clutter, natural atmospheric light and shadow. Same wandering-sea maritime civilization: weathered warm chalk-white marine limestone, indigo cobalt glazed clay roof tiles, accents of terracotta, sun-aged copper and rough masonry where appropriate; natural seascape turquoise, slate indigo, pale bone reef. No player characters, NPC, humans, animals, text, signage lettering, UI, watermark, magical symbols or extra interactive props. No compulsory crop; whole square composition. The fixed harbor street at the edge of a migrating sea, lively in design even while completely empty. View along a bright pedestrian street from a broad quiet foreground worn warm-white limestone stair landing and an open broad stone platform suitable for placing removable stalls later; bent weathered copper railing at one edge. A single coherent continuous lower channel with visible dry pale sand seabed grading naturally into a shallow waterline, adjacent low waterfront archways; in the near right or left waterside inn facade show one high dry pedestrian entrance at stair-landing height and one lower arched entrance right at channel level, both separately recognizable in a single building. Main middle distance landmark: TWO different historic monumental STONE CITY GATES, one older pale white rounded stone marine arch, one darker warm sandstone angular arch with indigo roof, arranged FACING one another across a short narrow gap rather than sitting side by side in one facade. Show both front openings in oblique angled view; structures nearly meet but remain distinct. Wall behind has clear worn dark elongated groove scars where ancient iron anchor chains once rubbed (no loose chain or movable anchor). White walls and indigo glazed tiles with some red rooftops climb ridge behind; permanent high stone levee stretches toward distant mountain pass and sea route. Soft clear late morning coastal sun, mature Mediterranean fantasy craftsmanship but no real-world specific city or symbols. Architecture and topography only, no boats, flags, stalls, furniture, shells scattered as props, pasted artwork, signs, wet reflections dependent on transient sea state, migrating sea wall or tsunami frozen in the backdrop. Make two ancient facing city gates, higher and lower inn entrances, and low channel at different elevations plainly legible, main foreground open.

**修正或重製1（局部修正）**

理由：雙門門面原先呈並列、彼此方向不清；保留原構圖及其他場景地標，重新調整左右城門各自朝向。

提示詞：Edit this existing 1:1 illustration only to correct the two ancient city gates in the midground: the pale rounded arch on the left and the blue-roofed older golden-stone pointed arch on the right must FACE EACH OTHER, in a narrow gap across the sand-water passage. Rotate their architectural gate-opening axes so the left rounded gate's opening faces toward screen-right and the right pointed gate's opening faces toward screen-left, with both faces visible at opposing three-quarter angles, their eave edges almost touching above the narrow passage. Make this facing relation obvious through visible opposite gate face orientations, not two parallel facades facing the viewer. Keep them different ancient architectural styles, close but not colliding. Retain the original foreground white stairs, spacious landing, copper rail, high and low inn entries, lower water channel and sand margin, warm white/indigo/copper visual identity, mountain and high fixed levee in the background. Natural weathered white stone and copper, charming detailed stylized semi-realistic fantasy environment painting. No people, no ships, no moveable flags, no floating signs, no words, no additional objects, no UI. Preserve square full composition and native quality. Only fix the gate orientation, and harmonize their foundation geometry and coastal passage.


### bg-06-02｜翻山的海

- 自檢初次→送審：A→A。
- 自檢實際判斷：實際觀看原圖：高半圓石望台、繩欄、寬階、巨大舊錨輪廓斜槽及刻線可辨。穩定斜海坡跨低山，前緣透出礁脊，天空、山口、古海床遠景清楚；未畫船、鯨或活動。構圖完整，無明顯瑕疵。
- 獨立審查首次→最終：A→A。半圓形白石望台、繩欄、右側寬階、前景巨大錨形斜槽、刻水線石牆清楚；中景高海坡由深墨藍漸至清透青水，斜向壓過山丘，能見前緣下礁脊及遠端山口/廣闊古海床。核心非普通瀑布或一般水平海面，船、鯨、浮標等未固化；可用此穩定代表水坡再疊局部水線/泡沫。研習開闊、光色和層次出色。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:01:39.975Z／2026-12-25T05:04:03.084Z。平行工作時間不可加總。

**初次完整生成提示詞**

One complete square 1:1 native-resolution game environment illustration, no collage or frame. Premium refined semi-realistic painterly fantasy game concept art, beautiful layered depth, clear forms and credible perspective, detailed materials without overbusy clutter, natural atmospheric light and shadow. Same wandering-sea maritime civilization: weathered warm chalk-white marine limestone, indigo cobalt glazed clay roof tiles, accents of terracotta, sun-aged copper and rough masonry where appropriate; natural seascape turquoise, slate indigo, pale bone reef. No player characters, NPC, humans, animals, text, signage lettering, UI, watermark, magical symbols or extra interactive props. No compulsory crop; whole square composition. Canonical fixed study background, no buildings dominating the scene. From an ancient stone levee high above a huge valley facing the most unique ocean phenomenon: A stable enormous continuous gently STEEPLY SLOPED body of true blue-green seawater passing ACROSS a low mountain saddle between dark rugged cliffs, ascending visibly above the low ochre green hills, as if the ocean itself has a broad inclined terrain-like navigable surface. It is NOT a vertical standing water wall, a cresting breaking wave, tsunami, waterfall, ice, a giant smooth solid frozen object, or ordinary level horizontal sea. The water slope extends from the lower blue sea in midground up over the mountain saddle toward distant horizon, with a clearly visible diagonal inclined open watery upper surface capable of carrying future independently drawn ships. The forward thick translucent turquoise edge reveals SUBMERGED DARK REEF RIDGES below its water surface; navy and azure depth, sparse static subtle cream-white foam streaks already in representative shape, no splashing dynamic wave animation; additional water surface, foam effects and ships will be separate layers. Far distance: mountains opening onto a vast exposed ancient sea floor, true far horizon, broad tranquil sky. Foreground: clear fixed semicircular white weathered stone lookout platform, low stone edge and fixed rope railing posts/ropes, broad steps on one side, and prominent visibly carved long wide DIAGONAL anchor-shaped worn groove in the ancient stone levee from an old giant anchor (no actual anchor or moveable object). A few old adjoining low stone walls etched with short horizontal historical waterline marks, no inscriptions. Composition high viewpoint panoramic and calm, immersive heroic scale yet quiet enough for daily repeated study. Retain empty foreground floor strip and clean sky, foreground railing/alcove with no person or equipment. No ships, sails, flags, buoys, fish, whales, magical beams, floating islands, vehicles, or water spouts. Focus on the visually believable sloping sea surface itself, reef seen beneath thick blue-green edge, ancient stone steps, rope rails and unmistakable diagonal groove.

沒有局修或重製。


### bg-06-03｜深潭螺窗

- 自檢初次→送審：A→A。
- 自檢實際判斷：實際觀看原圖：露出古海床而非全水下，白礁骨林、潮池、固定沉船殘板、半埋古石拱門與深潭、護欄清楚。潭內遠層深藍可見淡巨貝輪廓，前景僅固定化石紋理、無獨立可動生物。與港城和海坡明顯不同，無明顯瑕疵。
- 獨立審查首次→最終：B→B。米白礁骨拱林、半埋真古拱、前景潮池/濕砂/殘船板、安全岩台銅欄及深墨藍沉窗水潭均完整；水下巨貝只為深處輪廓，無真動態、巨獸或人。左上多一小段藍瓦古建築，雖不在原稿固定景清單，僅屬岸側觀察區陪景而未擠壓白礁林、古拱和深潭主視覺；三景差異仍充分，不影響合法使用。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:01:39.975Z／2026-12-25T05:02:16.434Z。平行工作時間不可加總。

**初次完整生成提示詞**

One complete square 1:1 native-resolution game environment illustration, no collage or frame. Premium refined semi-realistic painterly fantasy game concept art, beautiful layered depth, clear forms and credible perspective, detailed materials without overbusy clutter, natural atmospheric light and shadow. Same wandering-sea maritime civilization: weathered warm chalk-white marine limestone, indigo cobalt glazed clay roof tiles, accents of terracotta, sun-aged copper and rough masonry where appropriate; natural seascape turquoise, slate indigo, pale bone reef. No player characters, NPC, humans, animals, text, signage lettering, UI, watermark, magical symbols or extra interactive props. No compulsory crop; whole square composition. Explore a strange exposed ancient seabed after the sea has departed: NOT a full underwater aquarium or submerged scene. A bone-white and pale green/indigo coastal geological landscape under natural overcast pale daylight, deep atmospheric blue shadows. View from a safe, dry wet-sand-coated pale stone terrace near foreground, with small separate clearly defined residual tide pools cut naturally into rock, several flat old weathered wreck TIMBERS partially embedded and fixed in sand (no intact ship or movable debris), ordinary discreet observation railing along a safe rocky ledge across near side. Middle ground white limestone/coral skeletal reef pillars branch into an entire bizarre forest like eroded pale bone arches; faint permanent fossil spiral impressions and fixed anemone-like shapes in the reef rock, no standalone loose shells or living plants (those will be separate). One visibly half-buried ruined old stone arch on middle distance rocky ledge: its ancient ash-white masonry arch opening frames dark water below. The main landmark is a broad, steep-sided very deep STABLE NATURAL BLUE-BLACK WATER POOL, a genuine geological shaft of water adjacent exposed reef bed, seen at an angle looking downward from the foreground safe terrace; clear shoreline and steep old rocky rim, a natural deep dark window into ocean depths, not a magical portal or hole in mid-air. Fade toward indigo black depth with soft jade water light and a suggestion of distant overlapping giant shell-like silhouettes inside the deep dark water, barely perceptible and not distinct movable/animated creatures or lit shells. White exposed reef landscape continues to distant bluish cliffs, air and ground above water clear and readable. Contrasting pale exposed coral and dark oceanic green-blue. Leave foreground ledge clear, no people, divers, boats, fish, crabs, whales, small door plants, lanterns, loose shells, buoys, lamps or motion effects. Restrained mysterious geological detail, realistic materials and scale, no horror monsters or glowing portals. Show threshold between dry sea bed above and a definite body of deep water below, stable setting only.

沒有局修或重製。


## 獨立審查及院內／跨院辨識

獨立審查起始：2026-12-25 13:06:22（臺灣時間）。依封版SOP、海洋學院完整創作稿固定背景與獨立層、06研究及場景索引、10/11規格，在生成自檢封存通知後逐張以 view_image 實際觀看三份原生PNG；未讀方向或生成側自檢。結果A1／B2（06-01、06-03），C/D0，均可採用。06-01暖白石與靛/紅瓦、日曬銅欄、乾濕雙門歷史城市，06-02以跨山斜海坡、錨痕、古海床形成獨有招牌與研習視野，06-03海床白礁林與深潭更冷更靜；三者水域均為既有物理區域，不以泛海灘/海底或普通港口套版，不同於05承重暖岩、07氣象天井與08相容光影石面。白石、靛藍、銅與清透海水色語彙一致；前景可用於固定構圖上另行配置玩法。B級是雙門彼此朝向/舊鏈痕及沉窗小段未明列陪景，不是核心缺漏，不需重新生成。未畫死可操作物件、人物或完整來海牆，未發現重大透視瑕疵或非必要文字。這是母圖實看驗收，不代替WebP/實機檢查。
獨立審查完成：2026-12-25T13:07:05+08:00（臺灣時間）

## 正式圖片尺寸、容量、轉檔參數及來源

|素材ID|原生尺寸|原PNG bytes|WebP bytes|WebP SHA-256|原PNG SHA-256|
|---|---|---:|---:|---|---|
|bg-06-01|1254×1254|3,464,326|564,072|`6fad14598f99363f47b7e2915bd5155b3a775ecae27ee7e5b6363fc379ca3a65`|`6c50f6f0d09e27fe5580ed82e70a4c257097627274b63013ad01c7296ff91221`|
|bg-06-02|1254×1254|2,925,548|413,108|`35b9ea6999bdabeb13b541407342e4f9f8f7c0661f62b3d4acc7442e2bda9291`|`376b8aae36f16f30c29a6abd5d4a74003cfc3dff489eeb2f4301c14bb01cf902`|
|bg-06-03|1254×1254|3,276,756|481,378|`4a6ecc4294262053ae927d8058d8b6b308973103851fd33862b7dc17d1919810`|`d87e415e5ff396d67241657d1ea1f76f93e4fc43eb290515f8b74356786970ab`|

本院共1,458,558 bytes（原PNG 9,666,630 bytes，節省84.91%）。採Pillow 13.0.0 / libwebp 1.6.0 WebP有損Q90、method=6，原生1:1不裁切、縮放、調色、銳化；已逐景觀看轉檔全圖和原像素細節、確認無明顯劣化，格式、解碼、尺寸、容量、雜湊核對通過。超過500 KB仍保留Q90（參考範圍非硬上限），參數未變。來源OpenAI ImageGen，本院母圖未提交Git；截至本次固定來源提交 `a4ecc559dc059e7815cdfe436b1e9a79fcdd6211`。正式素材、配置及研習引用依主表與場景索引核對。

## 實際生產耗時

- 上列生成側時間為各圖實際記錄；本院生成及自檢、獨審與轉檔分時記錄見各節，交錯與等待不重複相加。
- 轉檔開始／完成（UTC）：2026-12-25T05:07:26.994232+00:00／2026-12-25T05:07:31.537716+00:00。單院最後提交及讀回耗時記於整批結案，取得遠端確認才清理本院暫存。

## 第2階段環景衍生｜逐院自檢及獨立複核

承接已正式結案數學院全球球面方案，原三景完整不變。原生2:1、Q90 WebP，實際左右90°／上仰60°及組合角實看；原始方形及衍生獨立載入。

|正式場景|素材|生成次數|原生尺寸|bytes|內部美術|觀景複核|
|---|---|---:|---|---:|---|---|
|白砂雙門|[06-01-pano.webp](06-01-pano.webp)|1|1774×887|517,292|B|兩種拱門、青瓦石城、水道及階梯保留；側向水岸自然，天頂細雲有輕微集中紋路。|
|翻山的海|[06-02-pano.webp](06-02-pano.webp)|2|1774×887|395,266|B|斜行海、前臺繩欄石階完整；環景後經線局修使左右邊色差MAE16.15→7.85/255，斜角邊緣仍有廣角斜海變形，無硬色裂縫。|
|深潭螺窗|[06-03-pano.webp](06-03-pano.webp)|1|1774×887|462,974|A|原藍瓦小亭、透孔古白石、深綠水池、化石及漂木保留，左右延展古海岸且頂天空連續。|

本院3張採用，實際生圖4次（其中額外呼叫（含工具交付未落盤或必要美術補修）1），衍生容量1,375,532 bytes。2026-12-30 00:03 使用者實玩接受全校環景，A線正式結案；保留本院內部評級與原驗收證據。
