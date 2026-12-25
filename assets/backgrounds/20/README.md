# 20 機械學院｜背景美術生產紀錄

**完成狀態：3／3**（正式WebP已匯入；所屬批次ChatGPT外部A通過（既有美術證據不變））。本文件為院別生產紀錄，非平行配置或可用素材索引。

正式設定：[完整創作稿](../../../world/academies/20-機械學院/完整創作稿.md)、[第06批代表場景研究](../../../research/全校橫向研究/06-代表場景研究.md)。正式名稱與研習指定以[scene-index.json](../scene-index.json)為準，可用素材以[manifest.json](../../manifest.json)為準；遵循[全校量產SOP](../README.md)。

## 三景正式配置（引用既有索引）

|順序|場景名稱|素材識別碼|正式路徑（相對儲存庫根目錄）|固定研習背景|
|---|---|---|---|---|
|01|雙日谷・巨掌岸台|`bg-20-01`|[`assets/backgrounds/20/20-01.webp`](20-01.webp)|是|
|02|百幕山・接幕坡|`bg-20-02`|[`assets/backgrounds/20/20-02.webp`](20-02.webp)|否|
|03|千臂原・走物長巷|`bg-20-03`|[`assets/backgrounds/20/20-03.webp`](20-03.webp)|否|

## 學院整體美術方向

百幕機城採精緻半寫實奇幻插畫，核心是古巨械與尋常生活並存，而非工廠、蒸汽龐克軍武或末日廢墟。千臂原赤褐岩山、翠綠草地、白石與紅磚住家、磨亮木把、青銅構件及藍綠琺瑯形成共同視覺語言。構造接合可辨但僅呈現幻想景觀，不畫技術圖；色澤以自然柔光、銅金暖色與靛藍水面／幕布對照。

- 20-01 雙日谷・巨掌岸台（固定研習）：固定白石岸台與青銅欄杆前景，無頭白色機巨人兩掌分托湖、樹木露台，遠景六臂托金白燈球；柔和晨光讓巨景仍宜安靜研習。動態光效／腕部與湖反光另層，不另生成研習副本。
- 20-02 百幕山・接幕坡：赤色岩壁嵌入多層舞台、藍絨幕、倒懸城堡、金獅與銀灰弧形構架；地面開放石平台、無人階梯，兼日常休息與表演。活動微縮物、布幕開關及燈效另層。
- 20-03 千臂原・走物長巷：降低至步行視角，以紅磚白石、琺瑯窗框、木檯、固定軌架、屋簷、石桌與遠草坡古指輪廓呈現生活尺度，前景與出巷空地保留操作空間；活動器皿、軌架活動件、衣布及人物另層。

依據：20機械學院完整創作稿第1～2章（L7–154）、第06批代表場景研究第20院三條、正式場景配置索引、背景量產SOP、美術規格及介面規格；完整方圖供橫直共用。生成開始UTC時間見逐景真實工具紀錄；三景獨立原生ImageGen生成，無裁切或轉檔。

## 各景構圖、生成提示詞與品質驗收

依封版SOP，以各景固定層為準，生成者每張實際看圖自檢、修正重檢；三景自檢合格才交分離的獨立審查者，後者依原稿逐張看圖，不使用生成者評級作判定。

### bg-20-01｜雙日谷・巨掌岸台

- 自檢初次→送審：A→A。
- 自檢實際判斷：全圖實際觀看：無頭白巨人雙掌真實承托湖盆、樹屋露台；金框、腹部青銅圓軸與橋梁清楚；遠處金白燈球由六道長臂托舉，晨光柔和。前景固定岸台、石桌長椅和欄杆有完整留白，空間層次、接合、材質可辨，無人物與文字介面。真日出方向由晨光示意、光效可另層。各掌固定代表輪廓與負載沒有漂浮；符合研習用途。
- 獨立審查首次→最終：A→A。無頭白巨械胸框內青銅軸橋、雙掌真托樹臺及清湖（左右以巨人自身方位正確）、赤褐山及遠六臂機械日球完整。近白石岸臺及青銅欄留空可研習，巨構尺度與承載接點清晰，真日光方向可另層。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:19:24.497Z／2026-12-25T05:21:31.488Z。平行工作時間不可加總。

**初次完整生成提示詞**

Use case stylized-concept. Native square 1:1 full canvas, detailed semi-realistic hand-painted fantasy RPG environmental background, no characters. WanDao Mechanical Academy, Twin-Sun Valley Giant-Palm Bank Terrace. Calm, habitable, awe-inspiring ancient whimsical machinery embedded within red-brown rocky highlands with green slopes and orchards; NOT industrial dystopia. Specific exact composition: foreground low fixed white stone shore terrace, clean clear paved floor for separate game objects, small stone side table, bench and simple aged bronze railing at edges. Medium distance from slightly elevated shore terrace look toward towering ancient complete HEADLESS WHITE mechanical giant body, shoulders end at empty gold chest-frame with NO head or face, open abdomen with layered bronze bridges and circular axles. Both immense upward open palms clearly separated at comparable scale, structurally attached at wrists to white arms and body, fingers visible and physically SUPPORT their loads: its anatomical LEFT hand (viewer right) cradles a deep stone-edged blue lake basin, water stays enclosed within basin with tiny pavilion; anatomical RIGHT hand (viewer left) supports a lush green tree-covered residential terrace with tiny houses, connected by fixed walkable shore bridge. Both palms are distinct and actually hold their landscape, not merely beside water or houses. Far ridge six slender separate red-brown mechanical long arms support one giant gold-white artificial lamp sphere, seam visible; actual sunrise direction elsewhere warm subtle soft light, one distant fixed sphere, no extra blazing sun effect. Muted white stone, warm patinated bronze, red rock, cobalt water, olive grass, pale gold morning. Generous clean low terrace foreground, layered deep perspective, no blown-out highlights, no letters, typography, watermark, interface, people, creatures, animated elements, weaponry, or gear wallpaper. Original distinctive fantastical city environment, physically intelligible scale, elegant coherent shapes, atmospheric painterly illustration.

沒有局修或重製。


### bg-20-02｜百幕山・接幕坡

- 自檢初次→送審：A→A。
- 自檢實際判斷：全圖實際觀看：赤褐峭壁、藍絨幕、倒懸白城堡、靜態金獅、弧形銀灰框、層層舞台支架與金色浮雕具備戲書意象，平台、空階梯及退役框架完整可辨。城堡與框架接合、布幕褶皺和階梯透視合理，舞臺空無人物，無文字介面；固定地標與後續活動物件分層，與巨掌岸台構圖明顯不同。
- 獨立審查首次→最終：A→A。赤壁巨幕框、藍絨布、倒懸白城堡、固定金獅、書形構件、銀灰軌架與空石平台及階梯逐層清楚；古物非活體，未固定演出，保留操作空間。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:19:24.497Z／2026-12-25T05:22:35.715Z。平行工作時間不可加總。

**初次完整生成提示詞**

Use case stylized-concept. Native full square 1:1, finely painted semi-realistic fantasy RPG background of WanDao Mechanical Academy, Hundred-Curtain Mountain Receiving Curtain Slope. Whimsical theatrical ancient machinery as residential culture, not factory. The scene is a broad stationary red ocher rocky cliff at dawn/daylight, carved and layered with stacked colossal antique theater stage rigs, elegant bronze reliefs, white miniature architecture including a clearly UPSIDE DOWN castle suspended fully inverted from its solid hinge-support in the upper cliff (pointed towers pointing down, gravity-defying but physically fastened), distinct huge richly blue velvet curtains gathered to sides on rigid frames, permanent static gold lion mechanical sculptural silhouette integrated into upper stage frame like a retired stage prop, silver gray curved frames, folded mechanical stage decks, tracks and suspended mirror-like bronze reliefs resembling pages of a closed huge storybook. The cliff remains visibly rock, not replaced by a building. Foreground open wide clean pale stone stage plaza and empty stone spectator steps, low retired empty metal stage frames at edges, rolled fabric trim, sweeping scene visible to player; enough unoccupied foreground for overlays. Far sides white stone small hillside houses and grassy plateau visible under open warm sky. Rich rust red sandstone, aged bronze, ivory masonry, indigo velvet, soft honey daylight; human-scaled lived-in charm beside giant stagecraft. No performers, no human or NPC, no active animated prop, text, signs with letters, interface, watermark, weapons or smokestacks. Avoid random gears overload and clutter, clean crisp shape hierarchy, atmospheric depth and structurally credible joined frames. Not another giant-palms valley scene.

沒有局修或重製。


### bg-20-03｜千臂原・走物長巷

- 自檢初次→送審：A→A。
- 自檢實際判斷：全圖實際觀看：紅磚白石住家、藍綠窗框、木檯石桌與門把、屋簷、固定跨屋軌架皆可辨，遠草坡低伏白銀分節古指輪廓與巷口空地符合原稿。遠近透視與尺度自然，日常琥珀光感明亮、前景清楚，無人物、動態器物或工廠化，與兩幅巨構構圖互補。
- 獨立審查首次→最終：A→A。紅磚白石、藍綠琺瑯框、銅把與屋間軌架、暖燈及開放檯面、遠低伏機械手指、草坡試用空地皆符合固定背景。近景為普通生活處所，移動清掃機、花瓶及樣件未烙入，畫質佳。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:19:24.497Z／2026-12-25T05:20:22.551Z。平行工作時間不可加總。

**初次完整生成提示詞**

Use case stylized-concept. Native square 1:1 detailed semi-realistic painterly fantasy RPG environment, WanDao Mechanical Academy Thousand-Arm Plain Moving-Object Long Alley. Ground level charming pedestrian everyday residential alley at foot of an ancient mechanical giant, long receding view down the street to green grass slope and clearly discernible very low ancient pale silver segmented mechanical fingers half-buried in far hillside (three finger forms with horizontal low profile, not new statues or towering hand), beyond old roofs. Foreground broad clear stone paved area for small-world-object overlays, stone table at left edge beneath broad overhanging roof, carved copper door handles, open uncluttered wooden repair bench and tidy sheltered vacant counter, tiny narrow viewing deck integrated into building. Midground red brick and white limestone cottages, blue-green enamel-painted window frames, amber lantern housings, brass trim, warm worn wood beams, fixed elevated modest horizontal metal guide rails crossing gaps BETWEEN neighboring houses, naturally integrated and not a heavy transport line. Ordinary home life implied by architecture, atmospheric daylight, cozy amber accents, green distant slopes, colorful restrained craft details, nonindustrial welcoming tactile materials. No person, robot, animated props, moving devices, clotheslines, loose curtains, characters, weapons, smoke, lettering, interface or watermark. Do not depict an industrial factory or generic sci-fi city. Elegant real perspective, walkable paving leading out to an open safe testing space at alley exit, garden-like grass visible, close human-scale framing unlike the two monumental Mechanical Academy scenes; soft morning light.

沒有局修或重製。


## 獨立審查及院內／跨院辨識

# 20機械學院獨審
UTC：2026-12-25T05:23:11Z 至 2026-12-25T05:23:35Z。依原稿第二節、scene-index、06研究及SOP逐張實看PNG獨立評級，未讀生成者自檢；A/A/A全通過，唯一固定研習20-01。白石青銅巨掌雙日全景、赤崖巨幕機構、紅白屋日常長巷分別展現巨大承托、古械舞臺及人間尺度，材質與線條統一。20-01雙掌及真承托與05岩脊及09空衣假身不同；20-02以岩嵌機械框、倒城、金獅及書頁區別17半月紅幕劇場與14普通木戲埕；20-03橫軌、琺瑯及低伏巨手指區別其他普通街景。

## 正式圖片尺寸、容量、轉檔參數及來源

|素材ID|原生尺寸|原PNG bytes|WebP bytes|WebP SHA-256|原PNG SHA-256|
|---|---|---:|---:|---|---|
|bg-20-01|1254×1254|3,214,245|517,596|`baa95941bcca8a50a393febc9e53f39c2f6bcd039095483c1042867857b5a866`|`c1d6f78683c2ac8b717f61da94a388a9a155c80d5932b90b2d26875eca29b325`|
|bg-20-02|1254×1254|3,249,480|533,706|`aae15262963da3d8b35d33ecb993e2b496db579c2dcb7087b454f59abfea2fac`|`b8ccf7f04e5355b9eeb7d90d0d1fd46b4af7011969b5e7b2ebeab7d7ac51f02b`|
|bg-20-03|1254×1254|3,346,320|559,580|`81e551ba246f81d573582e87a68cb4ea660e2b97ae518b168da5c2491559c07b`|`f9854bc387773bab5e3c451a89cb159d755eb3464350e97bbb155366cd6d802e`|

本院共1,610,882 bytes（原PNG 9,810,045 bytes，節省83.58%）。採Pillow 13.0.0 / libwebp 1.6.0 WebP有損Q90、method=6，原生1:1不裁切、縮放、調色、銳化；已逐景觀看轉檔全圖和原像素細節、確認無明顯劣化，格式、解碼、尺寸、容量、雜湊核對通過。超過500 KB仍保留Q90（參考範圍非硬上限），參數未變。來源OpenAI ImageGen，本院母圖未提交Git；截至本次固定來源提交 `a4424fc1bc7aa1511d1146e74c50e5bae213c039`。正式素材、配置及研習引用依主表與場景索引核對。

## 實際生產耗時

- 上列生成側時間為各圖實際記錄；本院生成及自檢、獨審與轉檔分時記錄見各節，交錯與等待不重複相加。
- 轉檔開始／完成（UTC）：2026-12-25T05:24:20.437140+00:00／2026-12-25T05:24:27.853334+00:00。單院最後提交及讀回耗時記於整批結案，取得遠端確認才清理本院暫存。
