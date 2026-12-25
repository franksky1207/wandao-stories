# 11 生態學院｜背景美術生產紀錄

**完成狀態：3／3**（正式WebP已匯入；所屬批次ChatGPT外部A通過（既有美術證據不變））。本文件為院別生產紀錄，非平行配置或可用素材索引。

正式設定：[完整創作稿](../../../world/academies/11-生態學院/完整創作稿.md)、[第06批代表場景研究](../../../research/全校橫向研究/06-代表場景研究.md)。正式名稱與研習指定以[scene-index.json](../scene-index.json)為準，可用素材以[manifest.json](../../manifest.json)為準；遵循[全校量產SOP](../README.md)。

## 三景正式配置（引用既有索引）

|順序|場景名稱|素材識別碼|正式路徑（相對儲存庫根目錄）|固定研習背景|
|---|---|---|---|---|
|01|萬孔斜原・漏日望坡|`bg-11-01`|[`assets/backgrounds/11/11-01.webp`](11-01.webp)|是|
|02|白燈城・兩分紅簷街|`bg-11-02`|[`assets/backgrounds/11/11-02.webp`](11-02.webp)|否|
|03|晚霞水席・紫階石灘|`bg-11-03`|[`assets/backgrounds/11/11-03.webp`](11-03.webp)|否|

## 學院整體美術方向

萬席原三景採精緻半寫實奇幻插畫，以赭紅真岩、灰白石材、暗青苔及深淺紫水色連結自然與街坊。接席之美源自不同既有生命在固定地貌與實際支點附近共同留下的局部痕跡，重點不是通體生長的奇樹、巨獸、魔法浮光或會移動的水體。不使用通用城堡、巨棚套版；保存安定乾地、空隙及尋常生活尺度。E1以天空約三分之一、高地遠眺深赭階狀岩坡的開闊構圖，灰白斜岩柱間不連續的銀白孔席與暗青青苔，留寬裸岩帶及近處低石臺，為長時研習；E2平視生活街坊，真白石牆、短矮紅圓簷、青陶側簷與局部兩公分乾燥粉紋，普通暖燈與石架各自可辨；E3低位近水自然淺階，以紫色淺水、銀白細光、暗泥和近處安全乾赭岩通道形成水平層次。固定痕跡可入底圖，伸退席片、虫群、光膜、銀魚、活動水絨、殼形與物件留獨立層；三景均無人物及文字。

來源：生態學院《完整創作稿》第一章萬席原、第二章11-E1–E3及其餘文化／研究／關卡分層描述；第06批《代表場景研究》11:1–11:3；唯一 scene-index 配置；全校背景量產SOP、正式美術及介面規格。原生 ImageGen PNG 1:1；實際開始UTC 2026-12-25T05:14:41.485Z，逐景生成及自檢時間與來源另見 下方逐景紀錄。

## 各景構圖、生成提示詞與品質驗收

依封版SOP，以各景固定層為準，生成者每張實際看圖自檢、修正重檢；三景自檢合格才交分離的獨立審查者，後者依原稿逐張看圖，不使用生成者評級作判定。

### bg-11-01｜萬孔斜原・漏日望坡

- 自檢初次→送審：B→B。
- 自檢實際判斷：完整方圖，高視點、深赭岩階與多群斜白岩柱清楚，裸岩帶充足，薄白孔席離散且真岩承接；近處乾石台可用、層深及光線成立。孔席偏網狀而非較厚菌絮面，地面孔光較弱但動態漏光另層，仍具足夠辨識度。無人物與介面。
- 獨立審查首次→最終：B→B。赭紅斜岩、灰白斜柱、遠青山、近低石臺清晰，白席孔洞與大片裸岩間隔保留，不成連續承重幕。白席偏絲網而較少菌絮薄面質感，仍有穩定附著片辨識，不影響正式使用；伸退及孔光另層。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:14:41.485Z／2026-12-25T05:16:14Z。平行工作時間不可加總。

**初次完整生成提示詞**

Use case: illustration-story. Single native square 1:1 game environment background, refined semi-realistic hand-painted fantasy landscape with tactile rock textures, beautifully finished yet plausible natural light, no characters. 11-E1 "萬孔斜原・漏日望坡", viewed from a quiet elevated irregular low dry stone terrace where people could sit, across a wide valley to a vast sloping deep ochre-red terraced rock hillside. Sky occupies roughly upper third; distant dark blue-green slopes and immense irregular natural grey-white rock columns slant out from reddish stratified terrain, like giant spread fingers, but unmistakably stone, with sparse natural rubble. Between groups of these real supporting columns: ONLY several completely DISCONNECTED patches of very delicate silver-white organic porous microbial/fungal lichen and insect silk growth, like fine natural perforated lace membranes stretched across nearby stone gaps, varying hole sizes, fuzzy margins attached to rock. Large visible wide bands of exposed ochre stone entirely separate these individual patches. Some largest localized patches bridge several adjacent stone openings but do not join others, never a giant canopy or architecture, never giant mushroom caps or fabric tents. Dark teal moss and dusky old-gold ground in places; subtle stable warm sunlight filtered at porous patch edges, not special-effect beams. Keep rock dominant, organic growth subordinate but immediately recognizable; no dynamic changes, no insect swarm, no observation equipment or portable objects; no buildings, no figures, no text, no logos, no interface. Beautiful broad natural depth and quiet contemplative space, usable as repeated study background.

沒有局修或重製。


### bg-11-02｜白燈城・兩分紅簷街

- 自檢初次→送審：B→B。
- 自檢實際判斷：左右普通石木房屋、紅短圓簷、青陶側簷、真暖燈、乾石路與遠山皆清楚，右前紅磚旁局部殼粉橘白側紋可辨，無全屋活殼。細槽略寬且白玉門石不特別醒目，非結構錯誤；短態生物燈光與可動生活用品另層。乾淨無人物與文字。
- 獨立審查首次→最終：B→B。乳白石牆、暗橘紅瓦、青陶短側簷、普通真燈及平視街道皆清楚，右近牆面有窄橘白殼粉紋且石木正常承重。街坊構圖略整齊，店鋪日常特色偏淡，非必要移動物件可另層補足，不影響正式使用。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:14:41.485Z／2026-12-25T05:16:57Z。平行工作時間不可加總。

**初次完整生成提示詞**

Use case: illustration-story. Single native square 1:1 game environment background, refined semi-realistic hand-painted fantasy with warm human-scale architecture and tactile materials. 11-E2 "白燈城・兩分紅簷街". Eye-level view along a moderately wide ordinary stone-paved dry street, buildings on both sides with distant low mountains at the far end. Color identity: warm milk-white stone walls, muted dark orange-red overlapping clay roof tiles, short low rounded eaves, several small short narrow pale celadon ceramic side eaves, visible structural dark timber beams, compact ordinary shopfronts with blank white jade door stones, fixed eaves and drainage gutters, modest recessed windows and some small empty built-in terraces; unpretentious daily town, not palatial or grand. Right foreground wall includes a very narrow two-centimeter-thin bounded recessed sidewall strip beside visible red brick, tiny dry orange-white shell-powder speckles confined to that narrow surface, supported by normal stone and wood; show plain brick and ordinary uncoated walls alongside. Not alive, no living exoskeleton or thick overgrowth. Early evening warm atmosphere with ordinary real wall lanterns glowing gently, small white stone brackets in a few places separate from lanterns, any short lived glowing biological film will be added separately later; do not paint floating magical lights. Street clear, natural composition, dimensional perspective coherent, fine painterly detail, warm reddish, creamy whites, and celadon tones. No people, animals, text, logos, signage lettering, interface, no movable samples or portable props.

沒有局修或重製。


### bg-11-03｜晚霞水席・紫階石灘

- 自檢初次→送審：A→A。
- 自檢實際判斷：低位淺水自然階面及不規則細壩清楚，紫絨殘色、暗泥、赭岩、亮銀反光皆有層次；前景完整安全乾岩可落座，細壩無承人路面、遠處低斜山壁，未出現移動海體、工程景觀、人物或魚群。色彩、透視及地表材質協調。
- 獨立審查首次→最終：A→A。近赭色乾岩、低視點紫色薄水與不規則多階自然基底清楚，水陸交界和反光自然，細壩薄且非人行承重；動態魚、蛤、水絨等依原稿可另層。無明顯AI瑕疵，可直接採用。
- 生成呼叫（首次）1次；修正及重製依下列實際動作。最終A或可接受B。
- 生成開始／最終自檢完成（UTC）：2026-12-25T05:14:41.485Z／2026-12-25T05:15:30Z。平行工作時間不可加總。

**初次完整生成提示詞**

Use case: illustration-story. Single native square 1:1 game environment background, refined semi-realistic hand-painted fantasy natural environment, exquisite tactile stone and shallow-water textures, natural sunlight, grounded physical terrain. 11-E3 "晚霞水席・紫階石灘", very low near-horizontal shore view looking across an extended natural flat ochre-red layered rock bed which descends in many low irregular natural shallow-basin terraces to distant low sloping rock walls. Foreground shows unmistakably high, broad, dry safe ochre rock path and very low wrinkled rock edge; foreground-to-middle ground reveal broad pools of very shallow still water and fixed natural bedrock basins staggered slightly downward. Pale mauve, dusky lavender, deep violet and muted silver-blue in water from stable traces and subtle purple feltlike residual mats at edges, interspersed exposed dark rich mud, earthy red-brown stone and fine irregular low ridges resembling old sediment formed by tiny fan clams. These delicate little dams cannot bear human weight, no engineered staircases, no terraced farms, no big waterfalls or ocean waves, not moving land or sea. Violet water looks like evening reflected even under soft daytime sun. Tiny broken reflective patches on water, not literal silver fish (fish, moving fan shells and living purple felt growth reserved separate animation layers). Broad landscape depth but grounded near gaze, no artificial walls or research stations, no buildings, no people, no portable items, no animals, no text logos or UI. Natural subtle color harmony ochre, violet, dark teal, cream-silver.

沒有局修或重製。


## 獨立審查及院內／跨院辨識

# 11生態學院獨立美術審查

實際開始（UTC）：2026-12-25T05:17:26Z；完成：2026-12-25T05:17:46Z。
依正式原稿第二節、場景索引及第06批逐景研究、SOP，獨立逐張實際觀看三張PNG，未讀生成者評級或提示詞。B、B、A，均可採用。固定研習為11-01。

三景差異：11-01斜岩高坡遠眺及白色離散孔席，11-02紅簷白牆平視街坊，11-03低位水平紫水階，地質赭岩和白、橘、紫的生活與自然調性一致，視角／空間尺度／主景皆有足夠差異。跨院依研究06辨識：11-01白席不承重且離散，非大地岩脊或植物承力活藤；11-02局部窄側紋與普通石木房屋不同於幻獸院巨拱小門與靈魂院多門把；11-03在固定岩盆形成的淺水階不同於海洋院深水與遷移海體。未重驗已完成院。

## 正式圖片尺寸、容量、轉檔參數及來源

|素材ID|原生尺寸|原PNG bytes|WebP bytes|WebP SHA-256|原PNG SHA-256|
|---|---|---:|---:|---|---|
|bg-11-01|1254×1254|3,239,687|513,376|`90bcb2b2bb2e102677618ddeb68d30923a275cc3d761b32a04be73b834d6ed98`|`4ca41dc7bb9cbcd6e53698f39db294c979fd7b50a948dd046f638b6db1e64e12`|
|bg-11-02|1254×1254|3,041,686|430,196|`556705264be3d6c8b2c73830294bbe2a4bf2e7df5603e2a304f4bb4fbc00b37e`|`cb884c77c58bfd7f0ee06d19cd50dff746c9c0c23442921339127c7ea1d2dc66`|
|bg-11-03|1254×1254|2,948,902|440,406|`4bb374bc360f671510fdb01e6264806e8a1b59f90990ba50f2cbed262bbf7998`|`2dcdef31d464afde7ff90a6a53116301c9a5662c7e49f07d11319d1000ee6c7a`|

本院共1,383,978 bytes（原PNG 9,230,275 bytes，節省85.01%）。採Pillow 13.0.0 / libwebp 1.6.0 WebP有損Q90、method=6，原生1:1不裁切、縮放、調色、銳化；已逐景觀看轉檔全圖和原像素細節、確認無明顯劣化，格式、解碼、尺寸、容量、雜湊核對通過。超過500 KB仍保留Q90（參考範圍非硬上限），參數未變。來源OpenAI ImageGen，本院母圖未提交Git；截至本次固定來源提交 `a4424fc1bc7aa1511d1146e74c50e5bae213c039`。正式素材、配置及研習引用依主表與場景索引核對。

## 實際生產耗時

- 上列生成側時間為各圖實際記錄；本院生成及自檢、獨審與轉檔分時記錄見各節，交錯與等待不重複相加。
- 轉檔開始／完成（UTC）：2026-12-25T05:18:09.780952+00:00／2026-12-25T05:18:13.880231+00:00。單院最後提交及讀回耗時記於整批結案，取得遠端確認才清理本院暫存。
