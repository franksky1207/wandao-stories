# 36 美食學院｜背景美術生產紀錄

**完成狀態：3／3**（正式WebP已匯入；所屬批次ChatGPT外部文件、索引及流程複核A通過，使用者正式結案（既有美術證據不變））。本文件為院別生產紀錄，非平行配置或可用素材索引。

正式設定：[完整創作稿](../../../world/academies/36-美食學院/完整創作稿.md)、[第06批代表場景研究](../../../research/全校橫向研究/06-代表場景研究.md)。正式名稱與研習指定以[scene-index.json](../scene-index.json)為準，可用素材以[manifest.json](../../manifest.json)為準；遵循[全校量產SOP](../README.md)。

## 三景正式配置（引用既有索引）

|順序|場景名稱|素材識別碼|正式路徑（相對儲存庫根目錄）|固定研習背景|
|---|---|---|---|---|
|01|開席谷・千味石臺|`bg-36-01`|[`assets/backgrounds/36/36-01.webp`](36-01.webp)|是|
|02|紅瓦老城・長桌廊|`bg-36-02`|[`assets/backgrounds/36/36-02.webp`](36-02.webp)|否|
|03|荒宴原・走香白崖|`bg-36-03`|[`assets/backgrounds/36/36-03.webp`](36-03.webp)|否|

## 學院整體美術方向

精緻半寫實奇幻插畫，以開席谷的赤紅岩層、乳白石灰岩、暖金與翠綠河谷為共同自然配色。石材呈現可信的層理和磨損、越遠越淡的空氣透視；村落使用白石拱柱、黑色耐久石底、赤瓦和木構。地方特徵只在實際自然地貌與環境裡出現，不把所有山擬人化或街屋食物化。三景分別呈現活岩奇觀、有人情味的尋常生活和旷野，保持獨立構圖與一致介質。統一常態安靜場景，排除人物、食物、回味花雨、香屑等獨立層。
- 36-01（唯一固定研習）：空石臺與低座／石欄作近景，巨型白石峰閉口石唇與赤崖石廊形成尺度對比，以翠綠河谷延伸遠景。
- 36-02：由高岩露天拱廊向下眺望紅瓦階屋與河谷，銅鈴、木椅、植栽使場景有生活感，廊道留空給長桌及當關情境。
- 36-03：開放白石臺、赤岩、銀葉樹、木欄與白崖草坡，由近景展向赤色高原及藍遠山；晚霞而非走香事件。
依據：完整創作稿第1、2節（L139–147）、第06批代表場景研究36:1–36:3、唯一場景配置索引、全校背景量產SOP、美術規格與介面規格。原生 ImageGen 1:1 PNG 三圖分別生成，逐圖實際視覺自檢；首次請求 2026-12-25T05:53:18.497Z，最後回傳 2026-12-25T05:55:46.986Z。自檢完成於 2026-12-25T05:56:08.788Z。三景初次及送審皆A，無修正重製；未進行獨審、轉檔或提交。

## 各景構圖、生成提示詞與品質驗收

依封版SOP，以各景固定層為準，生成者每張實際看圖自檢、修正重檢；三景自檢合格才交分離的獨立審查者，後者依原稿逐張看圖，不使用生成者評級作判定。

### bg-36-01｜開席谷・千味石臺

- 自檢初次→送審：A→A。
- 自檢實際判斷：實際看原圖：巨大的白石閉唇輪廓明確、非整張人臉；近景固定長石臺與座椅、欄柱留出活動面，赤崖不同高度石廊及平臺均可辨，翠河遠景與暖光有景深；石階、拱橋、桌凳承重及透視自然，未見固定餐食、開口、遊客或回味現象。
- 獨立審查首次→最終：A→A。閉口白岩巨唇直接成為辨識核心，前景空長石臺、固定石座、欄柱與赭紅崖層石廊，遠端翠綠河谷共同形成可信尺度與遊戲活動區。未把大菜、回味花雨或開口狀態畫死。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:53:18.497Z／2026-12-25T05:54:49.894Z。平行工作時間不可加總。

**初次完整生成提示詞**

Square 1:1 background asset only, finely rendered semi-realistic fantasy game environment illustration, fully composed native square, painterly natural depth, convincing terrain and architectural construction, nuanced materials, visually clear at reduced size; no people, characters, interface, letters, logos or watermark. WanDao Food Academy has believable everyday stone settlements, vermilion layered rock, warm cream limestone and warm golden light, not food-shaped architecture or candyland. F1 開席谷・千味石臺, iconic FOOD ACADEMY study backdrop, a quiet peaceful open-air terrace on durable rock looking across a spectacular narrow valley toward a colossal SILVER WHITE natural living limestone peak. Its recognizable gigantic CLOSED geological lips, a distinct horizontal mouth seam with two smoothly sculpted but stratified rock ridges subtly resembling upper and lower lips, integrated naturally into the cliff's lower middle face — no eyes, no nose, no entire human face, no teeth, no monster or opened mouth; no glow or emissions. This is unambiguously a closed stone mouth rather than an accidental crack. Crimson rock bands and numerous plausible connected stone walkways at different heights lead to stationary offering platforms near the peak. Foreground open, usable, low-scale long simple empty stone tables/display plinth on weathered paved bedrock with stone rail posts and plain seating; foreground accessible and inviting, ledges safely connected by stairs. Beyond, teal-green river meanders below, red-white cliffs and green grass slopes recede to the sky. Architectural scale clearly dwarfed by lips. Warm calm late-afternoon natural sunlight, warm gold touches, reddish mineral and jade river palette. NO plates, food, steam, mouth opening, flower rain, decorative moving effects, tourists or feast. A sense of surprising quiet grandeur, not horror.

沒有局修或重製。


### bg-36-02｜紅瓦老城・長桌廊

- 自檢初次→送審：A→A。
- 自檢實際判斷：實際看原圖：耐久高岩上的迴廊完整呈現白石拱柱、深色岩基、赤瓦、銅鈴、木椅和植栽；空街開闊可另層放長桌，階屋、空攤與暖光窗簾、遠端谷底燈及河流皆可辨。透視和建材連貫，不固定千人宴、食物或人物。
- 獨立審查首次→最終：A→A。露天白石拱柱、紅瓦與銅鈴、木座椅、近遠植栽、階梯屋舍及谷底暖色光點俱備。長廊留白足供另層長桌、食物、攤件及人物，暖色夕陽延續開席谷地貌。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:53:18.497Z／2026-12-25T05:55:46.986Z。平行工作時間不可加總。

**初次完整生成提示詞**

Square 1:1 background asset only, finely rendered semi-realistic fantasy game environment illustration, fully composed native square, painterly natural depth, convincing terrain and architectural construction, nuanced materials, visually clear at reduced size; no people, characters, interface, letters, logos or watermark. WanDao Food Academy has believable everyday stone settlements, vermilion layered rock, warm cream limestone and warm golden light, not food-shaped architecture or candyland. F2 紅瓦老城・長桌廊. View from inside an airy open-sided elevated arcade/terrace on a durable bluff, distinctly inhabited yet empty: creamy grey-white stone broad arch piers, terracotta RED TILED overhanging roof and dark coarse basalt plinths, small bronze wind bells under the eave, ordinary wooden benches, open courtyard foliage, a broad empty paved corridor running downhill in perspective where a long communal table could be put later. NO actual long dining table/feast in foreground, no stalls filled with products. Beyond arches and winding lane, picturesque stepped layers of red tiled houses with white masonry, ample arched windows, understated linen curtains, window sills and empty small stall alcoves; slope opens toward the distant green river gorge with faint little settlement lights far below. Evening warm sunlight and subtle amber window light, deep crimson clay and creamy-white stone, warm domestic atmosphere, not restaurant interior, shrine or city palace. Keep foreground floor broad and free of movable props for later story composition. No people, signs, meals, tablecloths, portable lantern decorations or event effects.

沒有局修或重製。


### bg-36-03｜荒宴原・走香白崖

- 自檢初次→送審：A→A。
- 自檢實際判斷：實際看原圖：平坦白石觀景臺、赤岩巨石、低矮銀葉樹與安全木欄，白色陡崖和草坡、遼闊赤紅原野、藍遠山有清楚的遠近層次；自然晚霞而非固定走香，無鳥群、飄香、風箏、冰谷或黑山，留有充分活動空地。岩面、樹葉、欄柱與陰影自然。
- 獨立審查首次→最終：A→A。前景開闊白岩觀景臺、赤岩、銀葉低樹與木欄均清晰；白崖與綠坡居中、遠方大面積赤紅原野及淡藍遠山有連貫景深。無金紅香屑、銀鳥或風箏預畫，保留安靜賞景及另層操作用途。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:53:18.497Z／2026-12-25T05:53:47.271Z。平行工作時間不可加總。

**初次完整生成提示詞**

Square 1:1 background asset only, finely rendered semi-realistic fantasy game environment illustration, fully composed native square, painterly natural depth, convincing terrain and architectural construction, nuanced materials, visually clear at reduced size; no people, characters, interface, letters, logos or watermark. WanDao Food Academy has believable everyday stone settlements, vermilion layered rock, warm cream limestone and warm golden light, not food-shaped architecture or candyland. F3 荒宴原・走香白崖. Vast untouched red-rock plateau viewed from a flat natural white stone viewing terrace with scattered massive vermilion-red boulders and small low silver-leaved trees rooted in the soil. Foreground generously open level limestone on one side, a sturdy simple wooden safety rail follows the actual cliff edge; middle distance an impressive sheer pale limestone escarpment facing an open vista, green grassy shoulder where warm updrafts normally occur, clear open sky. Far distance endless burnt-red high plain and layered red sedimentary land stretching to the horizon, distant pale blue-indigo mountains, sparse flowering groves. Soft natural orange-gold sunset grazing the white rock, mild blue sky and green grass; spacious, wild, visually distinct from the closed mountain lips and domestic arcades. No buildings, mountains with mouths, ice valley, obsidian black mountain, giant circular platforms, food-shaped plants, visible golden aroma storm, particles, birds/bird symbols, kites, pennants, flavor objects or other event props. This is the ordinary beautiful resting state of the overlook, not an active event.

沒有局修或重製。


## 獨立審查及院內／跨院辨識

獨審時間（UTC）：2026-12-25T05:58:14Z～2026-12-25T05:58:43Z。對照原稿、第06批研究逐張實際觀看，A3、B0、C0、D0。巨石唇、紅瓦長廊、走香白崖分別為活岩奇觀、安居市廊、開闊自然觀景；同院白岩赭紅、翠綠與暖金基調高度連貫。與音樂院的聲學空心山及美術院厚塗彩岩不同，美食院以閉口石唇與可供聚餐的實體廊臺辨識，後兩景不硬塞食物。

## 正式圖片尺寸、容量、轉檔參數及來源

|素材ID|原生尺寸|原PNG bytes|WebP bytes|WebP SHA-256|原PNG SHA-256|
|---|---|---:|---:|---|---|
|bg-36-01|1254×1254|3,479,378|596,488|`4fa2f47faabefae797be716952427f761f384ed315a68768320b3e54b2c60540`|`0037644ac9862c7706d69559c0d2c2aab00e34c3febee07b0f07ece601e8669c`|
|bg-36-02|1254×1254|3,185,289|481,998|`1f6a670100d76140b406c201a78f670a18521e514a9af0659611466909ca4fe4`|`2f64cdc9a1c04587a761d9b4fd886ed64f614603505138aded46e5eb8abdaeec`|
|bg-36-03|1254×1254|2,797,300|403,714|`a648b1db6c72cb0a184f9757d8c463b12ec9615a667d6c5e233943303b60daa3`|`24c49a586488dc57a612d4d25d46a01d0a4f9cdcddce51cf8518912053d35af2`|

本院共1,482,200 bytes（原PNG 9,461,967 bytes，節省84.34%）。採Pillow 13.0.0 / libwebp 1.6.0 WebP有損Q90、method=6，原生1:1不裁切、縮放、調色、銳化；已逐景觀看轉檔全圖和原像素細節、確認無明顯劣化，格式、解碼、尺寸、容量、雜湊核對通過。超過500 KB仍保留Q90（參考範圍非硬上限），參數未變。來源OpenAI ImageGen，本院母圖未提交Git；截至本次固定來源提交 `663d6e20be2eb0cef93790c854f9f3e9af0aa5d8`。正式素材、配置及研習引用依主表與場景索引核對。

## 實際生產耗時

- 上列生成側時間為各圖實際記錄；本院生成及自檢、獨審與轉檔分時記錄見各節，交錯與等待不重複相加。
- 轉檔開始／完成（UTC）：2026-12-25T05:59:43.514720+00:00／2026-12-25T05:59:47.101182+00:00。單院最後提交及讀回耗時記於整批結案，取得遠端確認才清理本院暫存。
