# 40 創世學院｜背景美術生產紀錄

**完成狀態：3／3**（正式WebP已匯入；所屬批次ChatGPT外部文件、索引及流程複核A通過，使用者正式結案（既有美術證據不變））。本文件為院別生產紀錄，非平行配置或可用素材索引。

正式設定：[完整創作稿](../../../world/academies/40-創世學院/完整創作稿.md)、[第06批代表場景研究](../../../research/全校橫向研究/06-代表場景研究.md)。正式名稱與研習指定以[scene-index.json](../scene-index.json)為準，可用素材以[manifest.json](../../manifest.json)為準；遵循[全校量產SOP](../README.md)。

## 三景正式配置（引用既有索引）

|順序|場景名稱|素材識別碼|正式路徑（相對儲存庫根目錄）|固定研習背景|
|---|---|---|---|---|
|01|百初層山・七重盞白稜臺|`bg-40-01`|[`assets/backgrounds/40/40-01.webp`](40-01.webp)|是|
|02|初殼城・扁魚樓三弧街|`bg-40-02`|[`assets/backgrounds/40/40-02.webp`](40-02.webp)|否|
|03|爛瓜河・歪瓜淺洲|`bg-40-03`|[`assets/backgrounds/40/40-03.webp`](40-03.webp)|否|

## 學院整體美術方向

院整體美術方向：以真實的初殼物性為核心，把有限礦粒在實稜間接出的新面、天然老化弧殼及普通生活材質區分開；統一採精緻半寫實奇幻插畫，以珍珠青白、蜜褐斷層、赭磚、深木及晴光構成同院識別。山景用高低錯層巨冠、露骨瀑流和黃花草甸放大尺度，近左側低棚桌保留寧靜研習與操作空間；街景轉為溫暖市井尺度，固定半橘屋頂、三歪弧棚和扁魚樓表達意外造形的幽默；河景用低矮歪瓜弧殼、真泥灘與水道、果園草地呈現悠閒自然和不完美的形。三景均為無人物、完整原生1:1方圖，非現場正在無限成形或活物創造，不畫宇宙／行星起源；實體固定殼、岩支承、棚屋、池岸、桌及臺入底圖，短振操作架、樣件、粒料、短稜、局部粒線、人物與動物留給共同互動及獨立層，水光／日夜依情境處理。
依據：創世學院完整創作稿第1～7節（尤L25–81及L157–178）、第06批代表場景研究40:1～3及三景整體、正式scene-index.json、正式背景量產SOP、美術與音樂規格、介面設計規格第二節。
來源：原生ImageGen逐景獨立生成PNG；三景各一初生，皆已實際逐張觀看自檢，待獨立審查。
生成請求起止（UTC，工具實測）：2026-12-25 05:57:28.041 至 06:00:24.746，交錯請求跨度2分56.705秒，不重複相加。

## 各景構圖、生成提示詞與品質驗收

依封版SOP，以各景固定層為準，生成者每張實際看圖自檢、修正重檢；三景自檢合格才交分離的獨立審查者，後者依原稿逐張看圖，不使用生成者評級作判定。

### bg-40-01｜百初層山・七重盞白稜臺

- 自檢初次→送審：B→B。
- 自檢實際判斷：實看全圖，青白大型弧冠及不同開口、蜜褐斷層與白色弧骨、侵蝕瀑流接淺池、黃花草甸、左側木遮棚／空桌與兩石座皆清楚；前臺留可活動空間，天然殼與近景各自有支承、無飄浮。固定短振架未直接繪入，空桌保留給後續共同互動層擺放架及樣件，與研究所述真三起稜及有限材料須可操作的原則相容；此為輕微表現取捨，研習及共用底圖完整。未描人、動物或動態粒線。
- 獨立審查首次→最終：A→A。高低不同朝向青白七重盞曲冠、近處蜜褐斷面及白弧骨、瀑布黃花池、深木桌棚及兩石座俱明確，景深優良；近側留白足以添短振架及局部試作元件。未把成形粒線和原料效果覆蓋整山。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:57:28.041Z／2026-12-25T05:59:43.239Z。平行工作時間不可加總。

**初次完整生成提示詞**

Create a production game environment background, native 1:1 square, polished semi-realistic fantasy matte painting, not a concept sketch. This is 百初層山・七重盞白稜臺, WanDao Creation Academy, a quiet outdoor study terrace at the exit of a mountain cavity. A sweeping mountain amphitheater composed of gigantic ancient solidified mineral shells, layered pale celadon and ivory arcs, asymmetrical and opening in DIFFERENT directions—not nested identical bowls, not stone arches. Strong distinct silhouettes of roughly seven huge broken curved shell crowns supported by actual rock and natural ribs; near right edge an exposed honey-brown cross section and white bowed structural ribs. An eroded high shell gap visibly pours a narrow waterfall down to a real shallow pool, vivid yellow-flower meadow and grass reflecting at the base. Distant ridges are pale green-grey shell curves, atmospheric and colossal. Left foreground a humble dark wooden study table for 3–4, two stone stools and LOW plain timber shade roof, firmly supported; leave table clear of movable samples and equipment. Foreground walkable stable terrace, mountain wonder occupies majority of square, not laboratory. Morning soft bright light transmits through thin shell edges, warm honey mineral textures, golden flowers, serene wholesome beauty. Mature shells are stone-hard NONLIVING geological formations, no magical aura, floating rocks, giant glowing crystals, fantasy palace or world creation; all formations connected to land. No people, birds, animals, UI, text, logos, watermark. Complete frame, readable at small display, depth and scale through layered space.

沒有局修或重製。


### bg-40-02｜初殼城・扁魚樓三弧街

- 自檢初次→送審：A→A。
- 自檢實際判斷：實看全圖：透視完整街道，橘白殼頂、赭磚、木支架、青灰石路及淡綠窗相融；左側三座斜弧棚及花壇、右側厚粒殼魚形樓與米糕店入口的問號形固定招牌、遠方海參尾棚與成排信箱均可辨，空攤及桌具留活動區。各棚靠真木支承，無生長特效；問號為原稿指定雕塑性招牌而非文字介面。
- 獨立審查首次→最終：B→B。固定淺橘半圓屋頂、左三弧斜棚與分離支柱、右側扁魚殼樓、魚嘴店問號招牌、遠方海參尾棚及背後信箱、空置桌架皆完整。斜棚弧影在花壇與地面不夠像明顯歪梳、屋頂橙色較淡，但原稿特色可辨且不妨礙使用。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:57:28.042Z／2026-12-25T05:58:35.668Z。平行工作時間不可加總。

**初次完整生成提示詞**

Create a production game environment background, native 1:1 square, refined semi-realistic fantasy illustration, warm everyday street scale. WanDao Creation Academy initial-shell city 初殼城・扁魚樓三弧街, looking along a gentle ochre-brick slope with blue-gray stone road. Coherent ordinary houses on either side have thick ivory half-orange-shaped mineral shell roofs, cut sides as solid russet brick walls and dark timber supports, open wooden windows with celadon translucent panes, climbing plants. Main landmark on one side: eccentric flattened-fish BUILDING formed of fixed dented thick pale mineral shell arcs, its protruding fish-mouth-shaped entrance houses a humble rice-cake shop, visible nearby sculptural large question-mark shaped shop bracket (no literal writing/letters), granular thick shell section visible, no face or living animal. Opposite side three distinctly separate permanently supported slanted shell canopy surfaces of differing heights, their three slanted shadows falling like a crooked comb across a small brick flower bed. At distant street mouth an amusing crooked sea-cucumber-tail shaped fixed bus shelter over a row of small mailboxes behind it. Modest empty secondhand stall, normal empty wooden tables and fixed little display stands in foreground, walkable passage, earthy terracotta and ivory, dusty blue-green accents, soft clear slanting daylight. Secure real posts and load-bearing wall bases, organic asymmetry not futuristic; whimsical lived-in architecture, not museum, palace or fantasy bazaar. No people, animals, loose goods or movable dishware, no lettering, UI, watermark. Whole square composition, rich but readable.

沒有局修或重製。


### bg-40-03｜爛瓜河・歪瓜淺洲

- 自檢初次→送審：A→A。
- 自檢實際判斷：實看全圖：河道在低拱間連通，青皮低殼開口及硬化白色破缺邊、扁鳥形殼皆辨識為實物；後方低丘果樹、近岸水臺及野餐木板、草地卵石俱全，遠近層次明確。右側扁鳥殼形雖傳神但有露出大空腔及硬殼質地，並非活鳥；無人物、真鴨及動態互動，岸上留活動區。
- 獨立審查首次→最終：A→A。泥淺洲上的青皮連串低拱及扁鳥形非生命殼體清楚，白色破邊、真水道、普通卵石、果樹低丘及近處野餐木臺觀景架完整；無活鴨或正在造作的粒線預畫。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:57:28.042Z／2026-12-25T06:00:24.746Z。平行工作時間不可加總。

**初次完整生成提示詞**

Production game environment background, native 1:1 square, refined semi-realistic fantasy landscape illustration. WanDao Creation Academy 爛瓜河・歪瓜淺洲, peaceful countryside picnic river with a playful geological curiosity. View from low open grassy bank, calm river bends left to right across the image, real dark mud shallows and pebble bars under a series of ancient hard pale celadon mineral SHELL low arches, asymmetrical thin hollow rounded pale green forms like accidentally sliced green melons, not literal fruit. One fixed old stone shell resembles a bird flattened by sitting on its rump, without eyes or living texture, irregular weathered open broken shell margins reveal actual hollow interiors; surfaces show pearly chalk-white worn seams, a few very small localized white grain-matte patches near one recent margin, not ongoing magic. Real continuous winding water channels between physically grounded low shell mounds, ordinary multicolored river pebbles. Far low rolling grass hills lead to fruit-tree grove, big airy sky, broad sunlit green grass and river. Foreground unobstructed broad picnic activity space with ordinary plank picnic platform and simple wooden waterside viewing deck supported on bank, colorful smooth pebbles, no movable objects. Clear serene daylight, fresh greens, muted pale turquoise and chalky seafoam shells, ochre muddy banks, natural blue water, echo the academy mineral style. Shell mounds are non-living weathered mineral, NOT buildings, no colossal mountains, no cartoon fruit, no fantasy spell symbols, no magical water, no ducks or birds, no people, no text/watermark/UI. Full square and visually legible on mobile, calm but distinctive charming scene.

沒有局修或重製。


## 獨立審查及院內／跨院辨識

獨審時間（UTC）：2026-12-25T06:02:43Z～2026-12-25T06:03:12Z。依原稿及第06批逐圖實際觀看，A2、B1、C0、D0，均可採用。七重山殼的巨構尺度、橘白魚殼商街及青皮淺洲低拱三種構圖差異鮮明，白弧骨、薄殼粒面與青白色連貫。相較音樂空心山或遺物承托舊器，創世院以非生命的真殼、形成後的白粒破邊及不同尺度已養護作品辨識，不將形成活動預先畫進整片地貌。

## 正式圖片尺寸、容量、轉檔參數及來源

|素材ID|原生尺寸|原PNG bytes|WebP bytes|WebP SHA-256|原PNG SHA-256|
|---|---|---:|---:|---|---|
|bg-40-01|1254×1254|3,400,278|566,722|`1e78484cdcdcdbb911a4cd1f1ee5ad8f65836c0ca7082ff24d2b111895e5d47e`|`98cc2abaf8854ea59d87f05d9058d8d1ddcd8b33a4333b15d5cf39351bf161cd`|
|bg-40-02|1254×1254|3,502,350|607,208|`1960b60ba3d5f763a5448b171a0b82c1941be41219980e17b408f959e91876c0`|`20086cb406d196615668a698a6c5bf6385dbfc9a38102b20b237bb84e1cd9a67`|
|bg-40-03|1254×1254|3,390,123|563,798|`159f3d86bd8ce481c9ecb4dc49807b2c030166f041bf5f86b01a10f0eb26fb7a`|`03baa89eb647757da3efa324a03f1f21b119154e29f6cd2136222515ecfc1061`|

本院共1,737,728 bytes（原PNG 10,292,751 bytes，節省83.12%）。採Pillow 13.0.0 / libwebp 1.6.0 WebP有損Q90、method=6，原生1:1不裁切、縮放、調色、銳化；已逐景觀看轉檔全圖和原像素細節、確認無明顯劣化，格式、解碼、尺寸、容量、雜湊核對通過。超過500 KB仍保留Q90（參考範圍非硬上限），參數未變。來源OpenAI ImageGen，本院母圖未提交Git；截至本次固定來源提交 `663d6e20be2eb0cef93790c854f9f3e9af0aa5d8`。正式素材、配置及研習引用依主表與場景索引核對。

## 實際生產耗時

- 上列生成側時間為各圖實際記錄；本院生成及自檢、獨審與轉檔分時記錄見各節，交錯與等待不重複相加。
- 轉檔開始／完成（UTC）：2026-12-25T06:04:36.178229+00:00／2026-12-25T06:04:39.752902+00:00。單院最後提交及讀回耗時記於整批結案，取得遠端確認才清理本院暫存。
