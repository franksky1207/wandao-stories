# 34 文學學院｜背景美術生產紀錄

**完成狀態：3／3**（正式WebP已匯入；所屬批次ChatGPT外部文件、索引及流程複核A通過，使用者正式結案（既有美術證據不變））。本文件為院別生產紀錄，非平行配置或可用素材索引。

正式設定：[完整創作稿](../../../world/academies/34-文學學院/完整創作稿.md)、[第06批代表場景研究](../../../research/全校橫向研究/06-代表場景研究.md)。正式名稱與研習指定以[scene-index.json](../scene-index.json)為準，可用素材以[manifest.json](../../manifest.json)為準；遵循[全校量產SOP](../README.md)。

## 三景正式配置（引用既有索引）

|順序|場景名稱|素材識別碼|正式路徑（相對儲存庫根目錄）|固定研習背景|
|---|---|---|---|---|
|01|萬喻原・山魚銀脊望坪|`bg-34-01`|[`assets/backgrounds/34/34-01.webp`](34-01.webp)|是|
|02|長篇城・爛尾館長巷|`bg-34-02`|[`assets/backgrounds/34/34-02.webp`](34-02.webp)|否|
|03|古河床・沒拼完的船尾岸|`bg-34-03`|[`assets/backgrounds/34/34-03.webp`](34-03.webp)|否|

## 學院整體美術方向

以「萬喻原・有下文的地方」的實體比喻造物為辨識核心；銀白礦紋、朱紅矮草、窯紅屋瓦與青銅綠銅鏽組成自然與城巷共同的材質語言。以細緻半寫實奇幻插畫呈現可觸摸、可承重、有歲月痕跡的固定景觀，不將文學誤作漂浮書頁、書本建築、文字魔法或任意改寫世界的法術。

- 34-01 山魚銀脊望坪：開闊的山腰露天研習，近景石桌、石欄、遮風石板、紅草及銀灰岩，中景紅瓦村落與蜿蜒河道，遠景銀白魚形真山脊。尾巴、銀鱗水光及村窗燈另層，採日間靜態。
- 34-02 爛尾館長巷：眼平街巷近景，老倉紅磚拱、空玻璃展區、石凳、橘色彩窗，撐傘巨銅手與右腳旅店屋頂相互對照，銅帶雕紋及歪龜裝飾；保留普通店面，展品、皮箱與活動物另層。
- 34-03 沒拼完的船尾岸：以古河床空曠感和銅綠船尾的實體重量為主，遠坡另見船首輪廓及白帆；兩段間確定沒有船身。白石拱、石階及朱草岸；動態帆、螺旋槳、魚燈、水流及銅球等另層。

依據：34院《完整創作稿》第一、二章及場景 LT1～3、第06批《代表場景研究》34院條、正式場景索引、本院README、全校正式背景量產SOP、美術及介面規格。圖像來源為本次原生 ImageGen 生成，完整方圖、不另裁切；所有構圖按地標及分層邊界設計。

實際初生共同請求時段：2026-12-25 05:53:03 UTC 至 05:56:12 UTC（三圖並行陸續回傳）；每圖回傳即實際觀看。

## 各景構圖、生成提示詞與品質驗收

依封版SOP，以各景固定層為準，生成者每張實際看圖自檢、修正重檢；三景自檢合格才交分離的獨立審查者，後者依原稿逐張看圖，不使用生成者評級作判定。

### bg-34-01｜萬喻原・山魚銀脊望坪

- 自檢初次→送審：B→B。
- 自檢實際判斷：銀白山脊呈左高右低的寬長魚側身輪廓，尚稍接近自然山巒；原稿巨尾另層且日間不必完整演出，山脊及紅草辨識十分清楚。固定石桌銀紋、欄杆、屋簷、懸石板、分散紅瓦村群、河道均在，沒有誤畫魚頭、尾部或人物等動態元素。構圖開闊且研習安靜，景物關係合理。
- 獨立審查首次→最終：B→B。固定石桌銀紋、紅草地、石欄、遮風石板、紅瓦村落、河道和銀白連綿山脊完整，右側天空保留尾巴另層位置。遠山側躺魚身的意象偏抽象、需靠後續尾部呈現加強辨識；但山本身不作動且原稿容許未演出時仍為山景，故可採用。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:53:03.197Z／2026-12-25T05:56:12.866Z。平行工作時間不可加總。

**初次完整生成提示詞**

Create an original refined semi-realistic fantasy game environment background, native square 1:1 composition, painterly but richly tangible materials and natural perspective. WANDAO Literature Academy: 万喻原山鱼银脊望坪. A peaceful open-air study overlook on a hillside. Foreground clearly shows a low row of solid stone study tables (silver-white mineral veins on edges), low stone railing and a short roof canopy with a hanging windbreak stone slab at one side sheltering an empty sitting area, crimson-red short grass amongst silver-gray exposed rocks. Look over a broad valley with many small distinct clusters of kiln-fired red-tiled village roofs and a winding river, towards a vast continuous silver-white ridge whose natural horizontal silhouette resembles the flank of a reclining fish, without any actual animal features or separate full fish or monster: the mountain itself remains a believable occupied mountain. Daytime calm, light soft pearl-blue sky, neutral sunlight; SILVER RIDGE and red grass are the academy's main visual signature. Leave sky near distant ridge clear for separate animated tail element, DO NOT paint the gigantic moving orange fish tail or silver water-light, no fish head or eyes; no magic particles, no window illumination, no tools, no books or desks piled with artifacts, no signs, no people or animals. Daytime realistic river shape without exaggerated light effects. Beautiful sweeping landscape view with the study terrace legible in foreground, atmospheric depth and exquisite painted details. Genuine scenic place not a classroom, no text, UI, frame, watermark.

沒有局修或重製。


### bg-34-02｜長篇城・爛尾館長巷

- 自檢初次→送審：B→B。
- 自檢實際判斷：巨銅雙手撐傘、紅磚高拱、空玻璃展區、橘窗、石凳、巨大右腳屋頂、銅帶浮雕含小龜及普通麵包／鐘錶店都清晰，整體非常有辨識度、街道通暢。腳屋頂與館舍實際位於巷左不同前後深度，斜對面感較設定弱，小龜不特別歪；地標獨立清楚，不影響場景用途。手與傘均有明確支撐，無人物、展品及文字。
- 獨立審查首次→最終：A→A。入口巨銅手傘形成強烈框景，紅磚高拱、橘色玻璃、空展示櫃、石凳、麵包鐘店、腳形屋頂、銅帶歪龜與真樹枝幹均具體可見，街道乾淨通順，未把特定展品、皮箱內容或人物畫入底圖。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:53:03.198Z／2026-12-25T05:55:15.031Z。平行工作時間不可加總。

**初次完整生成提示詞**

Create an original refined semi-realistic fantasy game environment background, native square 1:1, physically plausible detailed illustration, inviting lived-in city warmth. Literature Academy's 长篇城・烂尾馆长巷. Compose a long cobbled alley with visible depth. View from below and just beyond an enormous solid sculpted aged bronze hand installation, two gigantic hands jointly supporting a clearly recognisable open umbrella above or at the entrance to the alley, mounted convincingly on a fixed stone base at the alley sides. On one side focal point is an old warehouse museum open towards the street, its tall red-brick arch, dark wooden window frames, orange glass stained window details, EMPTY glass display niches and stone bench outside. Across diagonally at a clearly visible intermediate distance put a whimsical but precisely recognisable giant RIGHT FOOT ONLY as the roof of a small old guesthouse, a huge weathered sculpted bare foot with individual toes resting above the converted building (NO giant person, no rest of body). Along one side wall a long bronze strip with elaborate historic reliefs and one tiny charming crooked turtle among them, integrated into masonry, not a floating ribbon. Some ordinary humble bakery and clock repair storefronts, plain unlettered signs only. Timber eaves, warm local red brick, blue-green bronze, orange glass, age-worn stone, subtle afternoon daylight, cozy and funny not grand palatial. A bare fixed trunk and branches of a whimsical luggage tree optional but do not depict suitcase boxes. NO people, NPCs, readable lettering, books, floating words, magical portals, movable artifacts or exhibits, no light effects, no UI, no watermark. Strong distinctive scale contrast, hand/umbrella, museum arch, and foot are independently legible without clutter.

沒有局修或重製。


### bg-34-03｜古河床・沒拼完的船尾岸

- 自檢初次→送審：A→A。
- 自檢實際判斷：銅綠船尾外殼及木構剖口、圓形護欄清楚，遠坡船首及白帆與船尾隔著開闊地形，沒有中段船身。白拱、低石灘、骨架狀造物、石階和紅草俱可辨，岸路可用且無人物、魚燈及螺旋槳。日景光色自然，遠近深度與材料扎實。
- 獨立審查首次→最終：A→A。近處傾立銅綠船尾有木板、銅殼及弧欄，左後山坡遠端船首與白帆明確隔開，中段不存在船身；朱草石灘、河道、白石拱、骨架形構件與碼頭石階完整。沒有預畫螺旋槳運動、魚燈或整船移動。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:53:03.198Z／2026-12-25T05:54:10.940Z。平行工作時間不可加總。

**初次完整生成提示詞**

Create an original refined semi-realistic fantasy game background, native square 1:1. Literature Academy's 古河床・没拼完的船尾岸. Wide quiet inland ancient river in a silver-gray rocky and red-grass landscape. In a foreground-side stretch of the wide river place a single monumental weathered copper-green old STERN FRAGMENT, tilted and stationary, unmistakably rear section of an antique constructed ship cut short with visibly absent middle hull. Show cut cross section, aged wood boards, massive oxidized copper shell plates, worn rounded rail, empty stern housing; no propeller (separate animated asset). Far beyond and separate from this stern, across extensive open landscape with NOTHING connecting the two fragments, show the matching copper-green old BOW FRAGMENT lodged diagonally into a distant hillside, a small recognizable group of pale folded/at-rest white sails and thin fixed sail spars against the hill. It is a deliberately incomplete two-part land art piece not an intact shipwreck; keep broad open gap of real ordinary river, grassland and roads/rocks between bow and stern clearly visible. Foreground low stone shoals and fixed stone dock steps, flat pale sitting stones, one or two natural-looking white stone arches along walkable bank, a few ancient weathered bone-shaped sculptural ribs off to the side NOT obstructing path. Warm crimson short grasses and silver rocks, quiet daytime soft light, subtle muted blue river (no animated shining currents), deep atmospheric perspective. No glowing fish lanterns, actual fish, people, animals, flags, copper ball, cushions, ropes leading across the gap, props, books or writing, no magic, no UI or watermark. Beautiful quiet riverside to revisit for stories and picnics, with clear separation between the two fragments, bronze-green distinctive material.

沒有局修或重製。


## 獨立審查及院內／跨院辨識

獨審時間（UTC）：2026-12-25T05:58:50Z～2026-12-25T05:59:20Z。逐圖實際觀看，依正式原稿及第06批研究，A2、B1、C0、D0，均可採用。三景為山魚銀脊的遠景等待、巨傘／腳形屋頂的近距離故事造物街，以及首尾分離的水岸造物，朱紅草、銀石、紅磚與古銅語言一致。與美術院真材框架和表演院工作接景不同，本院透過具體荒唐造物及留待後續呼應的實體片段形成獨立辨識。

## 正式圖片尺寸、容量、轉檔參數及來源

|素材ID|原生尺寸|原PNG bytes|WebP bytes|WebP SHA-256|原PNG SHA-256|
|---|---|---:|---:|---|---|
|bg-34-01|1254×1254|3,164,749|474,404|`cc478a674c8d6bbce44f190748f5bb7c8f3a97def9193acbfd3f62b7478c959c`|`9841da336ff9c029d951af1ce9280d07e2187f173db2af0b5966dbc6568e9495`|
|bg-34-02|1254×1254|3,678,920|634,244|`18e6b347db9abfeb0ae97de64724bbc4bd67b1190783e5709a34098ff5ef969b`|`fe04243275c51cfbe46412bc41d4211d679c0fb2a75b46d21abbad9cb5cbf334`|
|bg-34-03|1254×1254|3,083,266|458,492|`3e05f48b55279669f593426d25b257565b5504ec321731a7e48dabf72eca5834`|`5aa7f7bf8cb4ce33bd2507c132dfc0d3bd3de67433d83ad112431d7f65b6e5fe`|

本院共1,567,140 bytes（原PNG 9,926,935 bytes，節省84.21%）。採Pillow 13.0.0 / libwebp 1.6.0 WebP有損Q90、method=6，原生1:1不裁切、縮放、調色、銳化；已逐景觀看轉檔全圖和原像素細節、確認無明顯劣化，格式、解碼、尺寸、容量、雜湊核對通過。超過500 KB仍保留Q90（參考範圍非硬上限），參數未變。來源OpenAI ImageGen，本院母圖未提交Git；截至本次固定來源提交 `663d6e20be2eb0cef93790c854f9f3e9af0aa5d8`。正式素材、配置及研習引用依主表與場景索引核對。

## 實際生產耗時

- 上列生成側時間為各圖實際記錄；本院生成及自檢、獨審與轉檔分時記錄見各節，交錯與等待不重複相加。
- 轉檔開始／完成（UTC）：2026-12-25T05:59:47.254254+00:00／2026-12-25T05:59:50.684740+00:00。單院最後提交及讀回耗時記於整批結案，取得遠端確認才清理本院暫存。
