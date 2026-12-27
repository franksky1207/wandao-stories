# 校外對戰BGM｜正式選曲、加工與匯入結案

**2026-12-27 14:39:30 臺灣：** 使用者已完成第二輪試聽並正式裁決10曲；兩輪搜尋及選曲研究正式結案。完成本次正式音檔技術加工及匯入；整體32項演出與全遊戲音訊統整待ChatGPT外部複核及使用者正式結案裁決。不是4A～4D開工，校外對戰仍3／8批正式結案。

## 一、正式裁決及歷史追溯

- 第一輪[6ab2e37](https://github.com/franksky1207/wandao-stories/commit/6ab2e37af4235c4df5db1c77a75d697c54bca50b)：55次原頁查閱、20首主候選及1備援；首輪保留10首。第二輪[664bcf2](https://github.com/franksky1207/wandao-stories/commit/664bcf2e2b9b17652cc555c9a31cf5c2bdee194e)：29次原頁核對，補6首CC0、75組新舊聲紋比對，16候選。上述均為歷史，現行不再有候選池。
- 正式選定一般 N01/N02/N03/N07/N11；魔王 B01/B02/B05/B06/B13。第二輪其他6首（N04/N12/N13/B07/B11/B12）、首輪已淘汰10首及備援共17曲正式淘汰；原始歷史在Git，正式主表及試聽室均只含10曲。
- [正式採用與研究驗收清冊](candidates.json)：採用對照、舊候選正式退役、聲音加工比較及來源證據。實體資訊以[素材主表](../../../assets/manifest.json)唯一為準；[音樂索引](../../../assets/music/music-index.json)只管曲目及播放池、前奏、有效循環範圍與使用情境。
- [Q01～Q32正式權威](../戰鬥呈現與美術規劃.md#battle-presentation-audio-decisions)：一般、魔王各5首按關卡類別入場即隨機選曲；魔王登場或死亡不切換，一場同曲；重試重新抽、同曲循環、隨戰鬥暫停及原點續播、勝敗淡出並提示、重要音效短時降低背景音樂後恢復。不隨戰鬥倍速。不再研究或創作BGM，不處理群魔亂舞、校內音訊、正式特效及音效。

## 二、正式10曲及11實體音檔

全檔為M4A容器／AAC-LC、44.1 kHz立體聲，名目192 kbps、實際位元率因編碼變化。每段來源/原SHA-256/取得日期/授權、正式SHA與技術量測在主表。以下均為實測，不用預估值。

|正式ID（原候選）|來源曲名／作者|正式檔（相對 assets/music/battle/）|有效秒數|整合LUFS（邏輯曲）|真峰dBTP（邏輯曲）|容量bytes|循環|
|---|---|---|---:|---:|---:|---:|---|
|bgm-battle-general-01（N01）|[Jazzy Battle Theme](https://opengameart.org/content/jazzy-battle-theme)／MintoDog|general/01.m4a|81.231|-16.05|-6.23|1,992,095|原曲循環|
|bgm-battle-general-02（N02）|[Battle Theme A](https://opengameart.org/content/battle-theme-a)／cynicmusic|general/02.m4a|95.852|-16.08|-6.14|2,339,648|原曲循環|
|bgm-battle-general-03（N03）|[JRPG Epic Rock Battle Theme #1](https://opengameart.org/content/jrpg-epic-rock-battle-theme-1)／HydroGene|general/03-intro.m4a、general/03-loop.m4a|1.624＋113.669|-16.08|-7.21|2,859,230|前奏一次、循環段重複|
|bgm-battle-general-04（N07）|[RPG Battle Theme II](https://opengameart.org/content/rpg-battle-theme-ii)／CleytonKauffman|general/04.m4a|70.248|-16.07|-3.74|1,728,672|原曲循環|
|bgm-battle-general-05（N11）|[Trance Battle](https://opengameart.org/content/trance-battle)／MintoDog|general/05.m4a|164.571|-16.12|-5.36|4,052,604|原曲循環|
|bgm-battle-boss-01（B01）|[Boss Battle Music](https://opengameart.org/content/boss-battle-music)／SubspaceAudio|boss/01.m4a|123.428|-16.10|-5.90|3,059,136|原曲循環|
|bgm-battle-boss-02（B02）|[Boss Battle Theme](https://opengameart.org/content/boss-battle-theme)／CleytonKauffman|boss/02.m4a|114.337|-16.00|-3.10|2,847,811|原曲循環|
|bgm-battle-boss-03（B05）|[Urban Boss Battle](https://opengameart.org/content/urban-boss-battle)／MintoDog|boss/03.m4a|126.222|-16.00|-3.50|3,105,058|原曲循環|
|bgm-battle-boss-04（B06）|[Heat Boss Battle](https://opengameart.org/content/heat-boss-battle)／MintoDog|boss/04.m4a|98.909|-16.10|-4.10|2,421,750|原曲循環|
|bgm-battle-boss-05（B13）|[The Final Battle](https://opengameart.org/content/the-final-battle)／skrjablin|boss/05.m4a|145.821|-16.10|-2.30|3,661,155|原曲循環|

- 正式素材：一般5曲6檔 **12,972,249 bytes**，魔王5曲5檔 **15,094,910 bytes**；共10邏輯曲／11實體檔 **28,067,159 bytes**。使用者選中10原檔總52,135,320 bytes，N03另取得原作者分段2,933,630 bytes，原始證據音訊計55,068,950 bytes。正式相較原10首減少46.16%容量（相較含分段全部音訊證據減少49.03%）；無雙格式、無無用副本。
- 所有1,188正式圖片原檔與JSON登記不變、232,483,830 bytes；主表現有1,199實體檔（1,188圖片＋11音樂）、260,550,989 bytes。音效0、其他素材0。13項校內競賽共用2首仍是後續規劃。

## 三、加工、格式及驗收

- 評估OGG：WebKit [Safari 18.4 release](https://webkit.org/blog/16574/webkit-features-in-safari-18-4/)明確說明該版於相應新作業系統加入Ogg Vorbis和Opus容器支援；Apple[HTML Audio and Video Guide](https://developer.apple.com/library/archive/documentation/AudioVideo/Conceptual/Using_HTML5_Audio_Video/Device-SpecificConsiderations/Device-SpecificConsiderations.html)說明Safari/iOS支援AAC-LC。採單一AAC-LC M4A以提高較早Safari相容機會；不把文件或副檔名當成實機驗收，後續仍須查MIME、Range、手勢及裝置支援。
- 10首原作已由使用者選定，沿用原檔核驗CC0 1.0原作者權源。N03原作者頁另明示提供前奏／loop，取得其CC0原作兩段：40,287與2,893,343 bytes，分段原始SHA-256登記於正式素材主表，原完整曲仍保留私有原始證據。其餘不重新下載。
- 利用FFmpeg分析並以原始素材為來源施固定增益，以−16 LUFS為整體目標、−1 dBTP為峰值上限。無壓縮動態、無變速、無重編曲，不反覆對已編碼檔二次有損轉換；來源已是OGG或MP3時，一次轉碼為單一AAC主格式係為相容性和固定增益必要，不額外製成第二格式。N03兩段共用−7.55 dB增益。所有正式檔完整解碼無超幅、無滿刻度樣點，無非有限樣本，檔案SHA及原檔SHA均已核對。10曲整合響度−16.12～−16.0 LUFS；最接近0的真峰−2.3 dBTP，均低於−1。
- **N03：** 1.623946 s／71,616有效samples原前奏一次，113.668934 s／5,012,800有效samples循環段。原前奏→loop首尾跳幅比0.48385，正式0.66109；loop本身比2.28828→1.54583。留有效樣本端點及補齊資訊，4C／4D正式播放須依實際解碼及容器時序避免AAC尾端填充或反覆前奏。普通瀏覽器無縫程度不能由樣本差值單獨定論。
- **N02：** 作者未標示原作天然無縫，原頭／尾靜音保留，不擅自剪裁段落。**B01：** 正式邊界跳值比2.70（原0.84），循環實機待驗；本次調低整體響度與真峰，不把原始超幅當母帶削波。**B13：** 作者告知有可聞停頓，末段0.5s RMS由−13.5收束至約−49.82dBFS，無≥50ms低於−50dBFS的獨立可安全剪除靜音，原接縫比0.0589、正式0.0286；評估接合後沒有可證實無損音樂結構的裁切點，選擇保留原作者樂句收束，不強行淡接或截短。其餘各首原作循環，未擅自改結構。
- 隔離桌機Chrome實證：一般／魔王各5卡且只有一個audio元素；原站來源僅為署名連結，播放取本地發布的正式檔；一般03前奏實測1.623991秒，開始時不loop，結束後自動切03-loop（113.669002秒、currentTime 3.171秒、loop=true）；切換魔王05本地M4A（145.820998秒），播放至4.355秒成功暫停並保留進度。此為試聽室，不是4C或正式戰鬥引擎；未驗證每一實機循環主觀聽感、手機Safari及正式混音。所有音檔完全解碼，未假裝人耳試聽。

## 四、授權、保管及清理

- [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)涵蓋授權人持有權利；原始曲名、作者、原始來源、授權名稱/網址、取得日、原始及正式SHA完整，無強制署名仍保留歸功；不推論第三方權利已消失。沒有下載仍受保護音樂、重製或生成音樂。

|私人Library原檔包（現行第2版）|內容|容量bytes|SHA-256|
|---|---|---:|---|
|WanDao-BGM-general-CC0-originals.zip|5個採用原曲與N03作者2原始分段；來源頁及驗收證據|18,886,494|45f595bc88c17b72c6abb7638d2f74b577d4464050149ed73629e699423726b1|
|WanDao-BGM-boss-CC0-originals.zip|5個採用原曲、來源與驗收證據|35,882,535|210d195810b19ebdaf2ecbf23d0dc03270b0b62d2369ed794cdd540a35065553|

兩包已更新原有Library條目（原資料有版本歷史，現行不含淘汰音檔），CRC及各音檔原SHA通過；正式Repo不保存原始WAV、候選備份或中間檔。私人試聽室只部署11個正式音檔、單一索引及試聽頁；原試聽站舊候選配置與入口已移除，沿用原址僅限所有者，公開Repo不刊私人URL。[隔離試聽頁原始碼](audition.html)可在專案根目錄以靜態伺服器開啟。

## 五、4A～4D後續及驗收界線

完整32項正式裁決已逐條核對Q01～Q32一致，聚合在[戰鬥呈現與美術規劃](../戰鬥呈現與美術規劃.md#battle-presentation-audio-decisions)；[路線圖](../../../docs/18-校外對戰後續開發路線圖.md)、[技術架構](../../../docs/12-技術架構規格.md)、[素材目錄](../../../assets/README.md)權責分離。4A長期工作室基底和代表高風險效果，正式通過後4B一次授權完整296效果無暫做；4C全遊戲共用音訊與戰鬥音效合成、既有試聽室整合、可和4B依相依平行；4D屬原7、8批引擎與真機擴充戰鬥測試中心，共用正式系統。既有296矩陣、80敵能力、200關C配置、1,188圖片既有登記無改。本次只完成規格及BGM匯入；未啟動4A～4D、音效或校內競賽，待另案授權。
