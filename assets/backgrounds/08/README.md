# 08 光影學院｜背景美術生產紀錄

**完成狀態：3／3**（正式WebP已匯入；所屬批次ChatGPT外部A通過（既有美術證據不變））。本文件為院別生產紀錄，非平行配置或可用素材索引。

正式設定：[完整創作稿](../../../world/academies/08-光影學院/完整創作稿.md)、[第06批代表場景研究](../../../research/全校橫向研究/06-代表場景研究.md)。正式名稱與研習指定以[scene-index.json](../scene-index.json)為準，可用素材以[manifest.json](../../manifest.json)為準；遵循[全校量產SOP](../README.md)。

## 三景正式配置（引用既有索引）

|順序|場景名稱|素材識別碼|正式路徑（相對儲存庫根目錄）|固定研習背景|
|---|---|---|---|---|
|01|千尺薄晝・薄翼觀坪|`bg-08-01`|[`assets/backgrounds/08/08-01.webp`](08-01.webp)|是|
|02|背光城・長簷街|`bg-08-02`|[`assets/backgrounds/08/08-02.webp`](08-02.webp)|否|
|03|古海洞・白螺回廊|`bg-08-03`|[`assets/backgrounds/08/08-03.webp`](08-03.webp)|否|

## 學院整體美術方向

## 08 光影學院美術方向與來源
精緻半寫實奇幻插畫；深藍黑吸光岩、乳白色古海床及銀亮晶岩，銅沿靛青瓦與肉桂木門作人居暖色點綴。保持光由實際露天入射／晶層接面與裂縫來，不新增光源、無限光、幻影生命、通道或跨院法則。以固定自然岩面與色、質、明暗承載地貌特色，將可動鏡子、遮欄、掛影、金白光扇與日夜切換等獨立圖層留白。無NPC／人物／動物/介面/標誌文字。
- 08-01 千尺薄晝・薄翼觀坪（固定研習）：以墨黑遮光亭與白岩觀坪形成近景框景，左深藍群山及右斜銀亮岩層、由近至遠薄翼般疊坡／真實晶面出口形成尺度與開闊觀谷。木欄與座、空檯固定，光扇、白鳥影、活動薄片及研究器具另層。
- 08-02 背光城・長簷街：人居尺度，陰面長簷寬騎樓、銅邊靛青瓦、肉桂門與木欄／無掛影的白牆接收面為核心，街末竹棚與黑席長桌。可動燈具、曬衣、活動遮片、店家、變化的掛影等另層。
- 08-03 古海洞・白螺回廊：近人尺度昏暗古海床洞穴，嵌入石壁古海螺、半隱黑岩的古螺紋、薄晶交錯、窄頂裂縫、小石泉、普通民用步道欄杆與休息台。低弱自然明暗，不無限發光；可動試材、燈具試驗及螺之往事不固定入圖。

正式來源：main a4ecc559dc059e7815cdfe436b1e9a79fcdd6211；院完整創作稿「三大代表場景」及第06批代表場景研究08:1～08:3（原稿固定引用L142–167）；scene-index.json 原ID順序與唯一研習背景；assets/backgrounds/README.md封版SOP、docs/10及11。


實際生成平行開始 UTC 2026-12-25T05:01:40.414Z；三圖生成最後返回 UTC 2026-12-25T05:03:40.859Z（2分00.445秒）；逐圖實際觀看後自檢初次完成 UTC 2026-12-25T05:04:15.180Z；三張均初次採用，自檢 A/B/B，未作重製。獨立審查尚未執行，交主協調者安排。

## 各景構圖、生成提示詞與品質驗收

依封版SOP，以各景固定層為準，生成者每張實際看圖自檢、修正重檢；三景自檢合格才交分離的獨立審查者，後者依原稿逐張看圖，不使用生成者評級作判定。

### bg-08-01｜千尺薄晝・薄翼觀坪

- 自檢初次→送審：A→A。
- 自檢實際判斷：逐張實看：黑色亭框與近景長木檯、白岩平台、矮木欄、遠方左藍群山與右側斜銀亮岩層均清楚，谷地形成薄翼層疊及實際岩層孔裂；有真實空間深度及自然光，固定地景無明顯瑕疵。光扇及白鳥翅影、可動薄片另層；無人物、字樣或介面。
- 獨立審查首次→最終：A→A。墨黑遮光亭柱、銅飾邊、白岩寬坪、矮木欄、石座、兩張固定長桌與右側斜立銀亮晶岩、左側深藍遠山及裂谷依設定呈現；晶面本身可供有限導光，未將金白光扇、放大翅影或試樣固定入圖。黑框、亮谷和開放研習空間清楚，構圖與岩面材質優良。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:01:40.414Z／2026-12-25T05:03:01.946Z。平行工作時間不可加總。

**初次完整生成提示詞**

Single complete 1:1 native square game environment concept illustration, exquisite semi-realistic stylized fantasy painted environment, finely crafted geological/wood/stone details and rich but controlled cinematic painterly daylight. A sophisticated fantasy academy with believable scale, perspective and spatial depth, distinct deep blue-black opaque rock, white shell-like mineral strata, restrained amber/copper accents. No frame, interface, text, readable signs, watermark, characters, human figures, animals, or separate interactive props integrated into background. No sci-fi portal, no autonomous glowing beings, no magic glyphs, no extra sun. The fixed background must be reusable across events. High above a vast long open gorge, viewed obliquely from within or beside a dark ink-black shade pavilion on a broad projecting WHITE ROCK observation terrace. The dark pavilion's wood roof/frame forms a strong but asymmetric foreground frame on left/top; low wooden railing, white stone seats, a few plain fixed broad wooden tabletops, uncluttered central terrace. Left in the distance layered deep-blue mountains; right a spectacular sequence of many sharply angled slanted upright silvery exposed natural rock surfaces, reflective crystal strata embedded in rock with narrow real fissures and open exits, alternating chalk-white and blue-black stone. Across the far gorge these thin overlapping slanted SILVERY rock planes resemble huge layered wings by their physical shape; subdued ordinary daylight, pale gold highlights caught on specific reflective surfaces, quiet natural atmospheric haze, openings visibly real and connected to the geology. Leave the canyon air open for separate dynamic golden-white light fan effects; DO NOT bake bright beams, light sheets, hanging shadows, bird-shadows, animated particle effects, or floating translucent wings into the base image. No loose mirrors or movable research tools, no objects on tabletops. Emphasize restful spacious overlook and large natural landscape, not a golden magical palace. The pavilion remains legible against the bright white stone. No people or birds.

沒有局修或重製。


### bg-08-02｜背光城・長簷街

- 自檢初次→送審：B→B。
- 自檢實際判斷：逐張實看：深山背坡、靛青屋瓦、銅邊、銅棕木門與寬敞連續騎樓，木欄後大幅乾淨白牆清晰，街末竹棚可辨；無預繪掛影、人物或可搬物件。遠端黑席桌不甚突出／近景木桌色澤偏亮，但不影響其固定空間及掛影操作底圖，歷史設定中可獨立布置的店前物件不固定。構圖與另兩景差異充分，接受。
- 獨立審查首次→最終：B→B。靛青瓦、舊銅邊、肉桂色木門、寬長簷騎樓與深色山面、右方相容白牆及實體木遮欄為主視覺，街尾有矮棚、左側長桌且未固定誇張掛影、各燈及人物。部分窗鏡與黑席桌色較不明顯（桌為普通深褐材質），惟主要固定接收面與遮欄完整，可以預期在近景獨立配置鏡片/黑席，沒有阻礙後續正常演出；無必要重製。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:01:40.415Z／2026-12-25T05:03:40.859Z。平行工作時間不可加總。

**初次完整生成提示詞**

Single complete 1:1 native square game environment concept illustration, exquisite semi-realistic stylized fantasy painted environment, finely crafted geological/wood/stone details and rich but controlled cinematic painterly daylight. A sophisticated fantasy academy with believable scale, perspective and spatial depth, distinct deep blue-black opaque rock, white shell-like mineral strata, restrained amber/copper accents. No frame, interface, text, readable signs, watermark, characters, human figures, animals, or separate interactive props integrated into background. No sci-fi portal, no autonomous glowing beings, no magic glyphs, no extra sun. The fixed background must be reusable across events. Intimate lived-in urban fantasy street at the SHADY BACKSIDE of a mountain called Fudou: imposing dark blue-gray mountain mass looming above and behind the gently stepped stone buildings like a huge roof. View at pedestrian eye level along a WIDE continuous covered arcade extending down the street, long overlapping projecting eaves, aged copper edging, rich indigo roof tiles, warm cinnamon-colored wooden doors, dark blue-gray stone facades, and a few fixed restrained small reflective glass/copper details between windows. Soft warm reflected natural ambient light reaches the shaded arcade, creating gentle deep cool shade vs warm edges, not sharp supernatural beam effects. Old wood railing behind which sits one especially clear, large plain blank chalk-white compatible crystalline plaster wall surface on the middle/right, a crucial future projection surface; leave that wall EMPTY with no image or shadow silhouette on it. Street-end low bamboo shelter, some fixed empty simple wooden tables in shadow, open walking space, bare shopfronts. No moveable lamps, signs, hanging laundry, dishes, lantern sale stalls, mirrors as tools, market goods, silhouetted beasts/people, or hanging shadows; all these will be separate layers. The broad roofed walkway and blank white wall must be visually unmistakable. Refined and warm rustic market architecture, no huge gold plaza or cathedral, village in cool mountain shade.

沒有局修或重製。


### bg-08-03｜古海洞・白螺回廊

- 自檢初次→送審：B→B。
- 自檢實際判斷：逐張實看：巨型石化白螺嵌在黑色與白晶交錯壁岩，狹長頂裂、左暗琥珀光、右側淺色接收面、石步道欄杆、石休息台及小石泉皆清楚；普通固定壁燈，未將洞穴畫為無限發光或將海螺復活。白螺紋暴露略多於原稿半隱程度，仍有深黑岩遮覆其右下部，不影響核心場景或光紋玩法，接受。
- 獨立審查首次→最終：A→A。真石化巨螺鑲於黑岩、螺紋半隱岩層，薄晶帶、狹長天縫、左方琥珀微光、右方石泉與石檯、低欄步道和民用壁燈均清楚。未把古螺作活體或儀器，整洞未無限發光，可追加受限光紋/掛影；黑藍吸光岩與局部照明反差優良。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:01:40.415Z／2026-12-25T05:02:22.607Z。平行工作時間不可加總。

**初次完整生成提示詞**

Single complete 1:1 native square game environment concept illustration, exquisite semi-realistic stylized fantasy painted environment, finely crafted geological/wood/stone details and rich but controlled cinematic painterly daylight. A sophisticated fantasy academy with believable scale, perspective and spatial depth, distinct deep blue-black opaque rock, white shell-like mineral strata, restrained amber/copper accents. No frame, interface, text, readable signs, watermark, characters, human figures, animals, or separate interactive props integrated into background. No sci-fi portal, no autonomous glowing beings, no magic glyphs, no extra sun. The fixed background must be reusable across events. A dim ancient seabed cavern, at close human scale viewed from a secure narrow stone footpath curving through the cave. A single monumental genuine FOSSILIZED WHITE MARINE SPIRAL SEASHELL, bigger than a seated person, firmly embedded IN and part of the natural rock wall, not a live animal, not movable, no standalone spiral object or giant doorway. Its cream-white fossil spiral/chambers are legible, half of the spiral disappearing naturally into matte black light-absorbing rock. Layered thin natural crystal strata alternate with dark opaque rough geological layers. A real long narrow overhead crack and a few actual mineral contact faces in stone; subdued natural amber reflected light along the left deeper crevice falling off into dark rock, contrasting a cool pale receiving surface on the right, cave remains predominantly shadowed and dim, not a luminous crystal fantasy palace. Keep clear spatial recession, readable footprint; fixed simple civilian safety railings on the stone footpath, simple small wall-mounted mundane unlit or very subdued lamps as structural fixtures, an empty stone rest platform, and a small stone spring inset near the bench. No standalone movable lanterns, research instruments, projected silhouettes, particles, luminous glyphs, no infinite glow, no pools of glaring magic. Only tiny restrained natural mineral reflections and light from the actual crack; future changing crystal/reflective light, shadow traces, samples, mirrors and hand objects are separate layers. Composition intimate detailed rock relief and natural sediment, natural mineral source, no character, fish or other living creature.

沒有局修或重製。


## 獨立審查及院內／跨院辨識

獨立審查起始：2026-12-25 13:05:36（臺灣時間）。依封版SOP、光影學院完整稿三景、06研究及正式索引、10/11文件，於收到生成側自檢封存通知後實際完整觀看三張原生PNG，未閱讀生成者自檢或提示詞。A2／B1（08-02），C/D0；皆可採用。08-01是墨亭框出真銀亮晶谷與白岩觀坪，08-02是陰街實體白掛影牆與遮欄，08-03是遠離日照的黑岩石化螺與局部微光，從宏觀至近接面有不同尺度，共享墨黑、銀白、深藍與銅木、局部暖光美術語彙。與07赭黃旱原及低井、黑石望亭有所區分：光影院尤其有翼形斜晶面、白色相容接收面、真正石螺和黑白亮暗材質對比；07-03偏室內看遠谷，08-03是洞內近看細微石紋，不是同一景換角度。B級理由為非主要桌色及窗鏡細節，固定景核心完整且可由既定另層小物呈現，無須重製。未固化動態掛影、光扇、人或可操作樣件，沒有重大瑕疵。母圖驗收不代替轉檔或實機驗證。
獨立審查完成：2026-12-25T13:06:10+08:00（臺灣時間）

## 正式圖片尺寸、容量、轉檔參數及來源

|素材ID|原生尺寸|原PNG bytes|WebP bytes|WebP SHA-256|原PNG SHA-256|
|---|---|---:|---:|---|---|
|bg-08-01|1254×1254|2,874,886|383,980|`fda4442ba60b81eaffad22605cfc4841aaf0ff8d7625b71aebc002d1a1908d9c`|`517307b9635c210f7f1e0770dde226e40a151d97e5b5effd6136ffdf1a22b4d1`|
|bg-08-02|1254×1254|2,894,657|403,478|`88e155db6e6087edd4753b5686232a7586fa5260dbe613cd0e8f9bbfbbdc644a`|`e1e2d6206fe718283a767de9a951ce7dfe0ce113931a80503cee445a6db6e50d`|
|bg-08-03|1254×1254|3,044,192|400,402|`5cacc780cd45571b02d19453649680979dc4cdf45549e467c085acb1745b38eb`|`37f20b68318399ec0b7e42ea76d1088b63d669f84b96fd7bd1e8756ea0f9f3f6`|

本院共1,187,860 bytes（原PNG 8,813,735 bytes，節省86.52%）。採Pillow 13.0.0 / libwebp 1.6.0 WebP有損Q90、method=6，原生1:1不裁切、縮放、調色、銳化；已逐景觀看轉檔全圖和原像素細節、確認無明顯劣化，格式、解碼、尺寸、容量、雜湊核對通過。超過500 KB仍保留Q90（參考範圍非硬上限），參數未變。來源OpenAI ImageGen，本院母圖未提交Git；截至本次固定來源提交 `a4ecc559dc059e7815cdfe436b1e9a79fcdd6211`。正式素材、配置及研習引用依主表與場景索引核對。

## 實際生產耗時

- 上列生成側時間為各圖實際記錄；本院生成及自檢、獨審與轉檔分時記錄見各節，交錯與等待不重複相加。
- 轉檔開始／完成（UTC）：2026-12-25T05:06:23.077268+00:00／2026-12-25T05:06:26.948025+00:00。單院最後提交及讀回耗時記於整批結案，取得遠端確認才清理本院暫存。
