# 33 美術學院｜背景美術生產紀錄

**名稱承接：**正式配置及現行名稱見對應索引；下方生產當時的提示詞、舊名稱、原審與容量均為歷史紀錄，未重新生成或驗收。第六階段僅名稱及必要非核心圖文同步。

**完成狀態：3／3**（正式WebP已匯入；所屬批次ChatGPT外部文件、索引及流程複核A通過，使用者正式結案（既有美術證據不變））。本文件為院別生產紀錄，非平行配置或可用素材索引。

正式設定：[完整創作稿](../../../world/academies/33-美術學院/完整創作稿.md)、[第06批代表場景研究](../../../research/全校橫向研究/06-代表場景研究.md)。正式名稱與研習指定以[scene-index.json](../scene-index.json)為準，可用素材以[manifest.json](../../manifest.json)為準；遵循[全校量產SOP](../README.md)。

## 三景正式配置（引用既有索引）

|順序|場景名稱|素材識別碼|正式路徑（相對儲存庫根目錄）|固定研習背景|
|---|---|---|---|---|
|01|三秒純白|`bg-33-01`|[`assets/backgrounds/33/33-01.webp`](33-01.webp)|是|
|02|正面漂亮街|`bg-33-02`|[`assets/backgrounds/33/33-02.webp`](33-02.webp)|否|
|03|厚塗岩階・黑玻璃墨灘|`bg-33-03`|[`assets/backgrounds/33/33-03.webp`](33-03.webp)|否|

## 學院整體美術方向

院整體美術方向：把塗層、留白、框架、錯視和質感視為真實地貌與住居的物理材質；共同使用精緻半寫實奇幻插畫、米白素紙與乾刷顏料肌理、自然光與清晰的實體接觸陰影。研習景以淡雅大片留白、實體空框和木架揭露天際假山；鎮街以彩雕門面、素磚後牆和框屋斜掛錯視呈現市井笑點；谷底以群青、赭紅、藤黃的厚塗立體刀痕及濁灰水塘、黑玻璃鏡面作質感對照。三景皆無人物、同一完整原生方圖，且不作左右對半構圖。石坪與固定石框、舊牆本體、墨灘及無風坑地貌入底圖，移動框、可剝牆皮、銀線、墨珠等交互及動態留獨立圖層。
依據：美術學院完整創作稿第1至7節（尤L83–123）、第06批代表場景研究33:1～3、正式scene-index.json、美術與音樂規格、正式背景量產SOP、介面設計規格第二節。
來源：原生 ImageGen 逐景獨立生成PNG，三景各一初生，均已逐圖實際視覺自檢，保留提示詞和原始生成時間；待獨立審查。
生成請求起止（UTC，工具時間）：2026-12-25 05:53:08.733 至 05:55:35.720，並行跨度2分26.987秒，不相加。

## 各景構圖、生成提示詞與品質驗收

依封版SOP，以各景固定層為準，生成者每張實際看圖自檢、修正重檢；三景自檢合格才交分離的獨立審查者，後者依原稿逐張看圖，不使用生成者評級作判定。

### bg-33-01｜三秒純白

- 自檢初次→送審：A→A。
- 自檢實際判斷：實際觀看原PNG：大片米白素紙地層及白石坪邊緣清晰；前中遠固定石框空心、沒有交互物；天際三處山板及木架角鐵明確，立體支撐接地；柔和光影，完整方圖，無人物、文字及UI，研習底圖可直接使用。
- 獨立審查首次→最終：A→A。米白素紙起伏、高光白帶、遠景畫山背露木支架及角鐵、石框和正中央素白石坪清楚；地面留白有材質與光影層次而非全白，適合研習。未畫下暫時色塊、滑移雜物或可調木框。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:53:08.733Z／2026-12-25T05:53:49.477Z。平行工作時間不可加總。

**初次完整生成提示詞**

Create a single native SQUARE 1:1 game background, refined semi-realistic fantasy environment illustration, WanDao Academy of Art, AR1: Groundpaper Plateau—Blank Frame Square. Architectural and land materials behave as art materials, not a school building or magical portal. In airy sunlight from a slightly elevated oblique eye line, depict a wide rolling plateau of off-white rough heavy paper earth with sparse ochre and muted sage scrub, milk-white patches on low hills, and a conspicuously flat bright-white band in a distant sun-baked gully. A LARGE crisp square perfectly unmarked pure-white stone slab lies flat, flush and empty in the open central foreground (perspective quadrilateral, visually distinct boundary, no loose objects). Several permanent simple standing EMPTY stone rectangular frames scattered in the distance along hill contours, actual open air inside, framing crisp woodcut-like layered landscape. The distant skyline must clearly show the extraordinary unfinished mountain chain: frontal mountain scenery painted onto thin mountain-shaped vertical backboards, some seen side-on with obvious rear wooden triangular braces and iron L brackets anchored into terrain, the supports readable even at thumbnail scale, a small blank paper note if needed but no writing. Natural landscape blends continuously through depth; no half-and-half composition. Palette: ivory parchment, chalk white, subtle warm gray, weathered brown timber, hints of ultramarine and ochre, soft sky. Painting quality: detailed atmospheric perspective, tactile dry brush paper grain with realistic lighting and physical contact shadows. Calm open negative space and readable landmarks for a repeatedly used study background, square composition no borders. Do not include people, animals, freestanding movable wooden frames, color effects, magical floating particles, UI, text, watermarks. No other buildings. Only permanent distant stone frames, empty white square, mountain set braces and fixed land.

沒有局修或重製。


### bg-33-02｜正面漂亮街

- 自檢初次→送審：B→B。
- 自檢實際判斷：實際觀看原PNG：彩雕立面及未塗磚側牆、崖壁歪掛框屋及支架鐵鉤、左側逐級縮小門窗的錯視巷、右側炭筆線稿牆、盡頭多色舊牆均可辨。舊牆的不同歷史圖案與厚度變化尚待獨立互動剝層演出，底圖只有多層油漆的局部邊界，厚重分層感較弱，屬輕微問題；無人物、可剝牆皮與其他交互物，固定背景可採用。
- 獨立審查首次→最終：A→A。華麗彩繪正面與裸磚側面連接自然，崖壁框屋具有實際掛鉤、支撐與斜度，左側錯視階巷、右側炭筆草稿牆及後方千層彩泥舊牆同時可辨，沒有空間傳送式表現。千層牆本體可另疊操作皮層。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:53:08.734Z／2026-12-25T05:54:58.585Z。平行工作時間不可加總。

**初次完整生成提示詞**

Create a single native 1:1 SQUARE game background, refined semi-realistic fantasy environmental painting, WanDao Academy of Art, AR2: Framed Town—Thousand Layer Alley. A dense eccentric, lived-in market town whose painted materials and theatrical perspective are real physical architecture. Street-height oblique view along an ivory ground cobbled alley bending inward. Show on both sides colorful intricately carved door and window fronts in old ochre, vermilion and ultramarine pigments, and their plainly unpainted rough brick side/back walls visibly attached to the decorated front panels, some near the corner intentionally revealing wood supports. In the upper middle distance cliff-mounted actual little house boxes hung at jaunty angles within rectangular thick timber picture-frame structures; visible heavy iron hooks and anchors physically securing them to a chalk cliff, not floating. A side lane has a cunning forced perspective built physically: slightly rising stepped paving and successively much smaller doors and windows receding toward a small dead-end wall, readable not warped, and a quiet fixed empty tea table at its entrance. Nearby unfinished ivory wall facades along a side alley have rough charcoal construction line outlines instead of color, still physically coherent. At main old street's far end, clearly visible as a prominent focal landmark, a thick old brick wall with aged multiple layers of peeling paint built up like strata; show fixed thick wall body, weathered multicolored layer edges, not an active peeling mechanism or changing images; tiny blank seal strip permitted but no text. Retain around one-third white and soft neutral space from chalk paving and plaster, balancing colorful surfaces. Warm natural sunlight, real construction and coherent geometry, rich tactile paint layers, visually playful non-gothic fantasy. Continuous square composition no split panels, town street not an art museum. No people or animals, no independent movable wooden frames, peeling sheets, floating dust, shadow blocks, tools, text, lettering, UI, watermarks.

沒有局修或重製。


### bg-33-03｜厚塗岩階・黑玻璃墨灘

- 自檢初次→送審：A→A。
- 自檢實際判斷：實際觀看原PNG：三色刀痕的厚塗陡壁具清楚立體厚度；灰濁混彩水塘、分隔岸脊、前景黑亮墨灘有一致倒影；左後方暗凹無風坑可辨，沒有獨立銀線或高光塊等物件。自然尺度、透視、光色與材質清楚，無人物文字及UI。
- 獨立審查首次→最終：A→A。藤黃赭紅群青厚塗崖具誇張實體刮刀刀紋及高低差，前方鏡面漆黑墨灘與右側濁灰殘彩水塘清楚分離，左後坑地形保留未乾銀線等獨立物件位置。色彩與反射協調，非普通黑溪或油漆桶造景。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:53:08.734Z／2026-12-25T05:55:35.720Z。平行工作時間不可加總。

**初次完整生成提示詞**

Create a single native SQUARE 1:1 game background, refined semi-realistic fantasy environment illustration, WanDao Academy of Art, AR3: Impasto Rock Steps—Black Glass Ink Flat. Dramatic low basin seen obliquely from a safe dry bank, with eye looking up toward ENORMOUS sheer east-side rock steps, not a normal sedimentary canyon: the massive cliff was sculpted by gigantic palette knife strokes into stacked, visually distinct ULTRAMARINE BLUE, RED OCHRE, and GAMBOGE YELLOW oil paint slabs. Show sharp sliced edges, thick curved impasto ridges, sweeping dry-brush scratches, each colored rock layer physically protruding into the air, finely modeled in sunlight. The low foreground basin contains two visually DIFFERENT adjacent low areas with dry rocky bank between: at the foot of colorful cliff a visibly ash-gray murky brush-rinsing pond with blended subtle traces of discarded pigment and a restrained haze at its rim; and the broader recessed valley bottom in front, a glossy pitch-black perfectly smooth reflective black-glass ink flat like polished obsidian mirror, sharply reflects colored cliff above, no rippling ordinary water, no ocean, no liquid splashing. At deepest far recess, a shadowed sheltered hollow with recognizable pit walls and dry contours, the windless pit itself, no silver line in this baked background (it is a separate interactive object). Composition one continuous dramatic vista with foreground and cliff depth, no split panels. Contrast strong but black spatially legible, textured chalk-paper banks and real contact shadows, excellent painterly details. Different from mountain framework scene or town, no buildings or people or animals. Omit interactive glossy highlight chunks, test objects, ink droplets, bottles, tools, silver line, fog effect clouds, text, watermark, interface. Square edge to edge, no frame.

沒有局修或重製。


## 獨立審查及院內／跨院辨識

獨審時間（UTC）：2026-12-25T05:57:44Z～2026-12-25T05:58:08Z。逐圖實際觀看，對照原稿與第06批研究，A3、B0、C0、D0。全院三景以白紙留空、彩繪框掛街巷、濃烈厚塗地貌呈現完整色階與空間變換，不是同一畫室或同景換角度。相較表演院著重真實前後台及墨紅木支件，美術院由畫布地質、框屋及顏料地貌形成獨立辨識；黑玻璃墨灘亦與黑溪洗手灘的透明溪水明顯不同。

## 正式圖片尺寸、容量、轉檔參數及來源

|素材ID|原生尺寸|原PNG bytes|WebP bytes|WebP SHA-256|原PNG SHA-256|
|---|---|---:|---:|---|---|
|bg-33-01|1254×1254|3,282,950|490,180|`d698eec42eb7ae3c214dccddbc522fdf83540fa53c72c276cc86ac78e28c1028`|`80b509dc615bf33df5ac154e9c0e6166e2605d178c8df774538246f6bfe461d0`|
|bg-33-02|1254×1254|3,902,048|705,396|`c1bd93bbf52c86527ca90db5bd8ce29d316f8caaf04364629c7bac40dd3d0f92`|`ea9da5628428142f4e8624ba573fa26be712550895828f14e93d690aa498a624`|
|bg-33-03|1254×1254|3,357,591|547,010|`7389c30cfae443c32910312689a7c6408ac2de00820e59c7efa30355a232db7a`|`25a57747e2760d337b2d0afcd5c922211caea3e67c95bf6d843bc7e0f8a7dc55`|

本院共1,742,586 bytes（原PNG 10,542,589 bytes，節省83.47%）。採Pillow 13.0.0 / libwebp 1.6.0 WebP有損Q90、method=6，原生1:1不裁切、縮放、調色、銳化；已逐景觀看轉檔全圖和原像素細節、確認無明顯劣化，格式、解碼、尺寸、容量、雜湊核對通過。超過500 KB仍保留Q90（參考範圍非硬上限），參數未變。來源OpenAI ImageGen，本院母圖未提交Git；截至本次固定來源提交 `663d6e20be2eb0cef93790c854f9f3e9af0aa5d8`。正式素材、配置及研習引用依主表與場景索引核對。

## 實際生產耗時

- 上列生成側時間為各圖實際記錄；本院生成及自檢、獨審與轉檔分時記錄見各節，交錯與等待不重複相加。
- 轉檔開始／完成（UTC）：2026-12-25T05:59:39.480738+00:00／2026-12-25T05:59:43.346307+00:00。單院最後提交及讀回耗時記於整批結案，取得遠端確認才清理本院暫存。

## 第2階段環景衍生｜逐院自檢及獨立複核

承接已正式結案數學院全球球面方案，原三景完整不變。原生2:1、Q90 WebP，實際左右90°／上仰60°及組合角實看；原始方形及衍生獨立載入。

|正式場景|素材|生成次數|原生尺寸|bytes|內部美術|觀景複核|
|---|---|---:|---|---:|---|---|
|三秒純白|[33-01-pano.webp](33-01-pano.webp)|1|1774×887|506,600|A|原平地大白紙、矩框、山脊木畫架與淺色山岩保留；左右畫框地景延展自然，仰角藍天連續，無空白區（原景白紙是物件）。|
|正面漂亮街|[33-02-pano.webp](33-02-pano.webp)|1|1774×887|676,808|A|原彩繪紅藍街牆、懸框窗、階道、右側素描牆保留；側向延伸畫具與拱道合理，仰角石壁、藤葉及嵌窗連續。|
|厚塗岩階・黑玻璃墨灘|[33-03-pano.webp](33-03-pano.webp)|1|1774×887|521,882|A|原黃紅藍三色厚油彩岩層、深反射水面與岩徑保留；左右油彩地層連續延展，上仰高崖與同質藍天構成自然。|

本院3張採用，實際生圖3次（其中額外呼叫（含工具交付未落盤或必要美術補修）0），衍生容量1,705,290 bytes。2026-12-30 00:03 使用者實玩接受全校環景，A線正式結案；保留本院內部評級與原驗收證據。
