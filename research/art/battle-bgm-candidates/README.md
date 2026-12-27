# 校外對戰BGM｜OpenGameArt素材候選研究

**狀態：** 2026-12-27 13:54:46（臺灣）獨立授權；兩工作線完成搜尋、篩選、下載、技術分析、候選排序；等待使用者親自試聽及裁決。不得視為第4批、4A～4D正式施工；校外對戰仍3／8批結案。承接基準 [f9c7c13](https://github.com/franksky1207/wandao-stories/commit/f9c7c13073d9f3ed5f5f68a8e6d4231ab00261c7)。

## 現行裁決與候選使用

- 一般戰鬥5首、魔王戰鬥5首，每場依類別隨機選曲；不依區域固定配曲；曲風多元、不限制單一文化。音樂不隨倍速。原區域配對及委製／AI生成候選退役；實際音樂起播、魔王事件轉場及循環由正式接入驗證，不影響戰鬥邏輯。
- 只採用 OpenGameArt 現成合法音樂；本次20項均為原頁作者提供並標記為[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)的作品。CC0適用於權利人所持權利，無強制署名，得商用、修改及重散布；第三方權利仍須獨立核查。清冊保留作者與原始名稱、來源、署名說明、取得日及原始SHA；不將免費下載等同自由授權。未採用或取得CC BY等仍受保護音樂的音檔，無原曲重建、AI生曲、音效搜尋或群魔亂舞專屬BGM。
- [唯一候選清冊 candidates.json](candidates.json)：20首（2類各10首）、推薦順位、音檔原始URL、授權、署名、技術與來源證據；另記1首下載備援但未列排序。
- **私人試聽室：** 已完成僅限所有者存取的私人試聽室（實際網址已單獨交付使用者，公開儲存庫不刊私人入口）（非正式遊戲部署；兩類各10、5推薦，每次僅一個HTMLAudioElement；進度、播放／暫停、音量、原頁連結、按需載入；B03追加原作開場段。在桌面Chrome以隔離預覽實際驗證直連CC0 WAV及B03本地兩段可播放、暫停與切換；非手機Safari真機驗收，iOS音量可能需系統鍵。）

## 篩選及擇優

兩個獨立工作線原頁核對一般27及魔王28（共55次原頁查閱；含檢查排除項目，不宣稱是55首完全獨立曲目），依Music／CC0及Battle、Boss等關鍵字搜尋；各初篩10首。一般線下載大型WAV期間另啟動短曲備援，最後兩者均成功，故實際取得21個原始來源（20主候選＋1未排行備援）。只從已核實直接CC0原作選，不以受保護素材或二創曲替補。

推薦根據作者標示、曲風和曲庫對比、完整解碼、時長、響度、真峰值、靜音及循環風險；**沒有可靠主觀聽感能力，並未假裝聽過20曲或保證作品耐聽、無人聲、開場效果及無縫循環。** 這些須由使用者試聽。排序不強制採用，不以點讚數當音樂品質。

### 一般戰鬥（10首；前5僅推薦）

|順位|曲名／作者|風格|長度（秒）|整合響度 LUFS|真峰值 dBTP|原始下載 bytes|推薦／備選考量|
|---|---|---|---:|---:|---:|---:|---|
|**1 推薦**|[Jazzy Battle Theme](https://opengameart.org/content/jazzy-battle-theme)／MintoDog|爵士戰鬥|81.23|-10.03|-0.71|2,711,979|作者明示可循環，130 BPM 檔名提供節奏線索，主曲庫可呈現不侷限傳統奇幻的風格跨度。|
|**2 推薦**|[Battle Theme A](https://opengameart.org/content/battle-theme-a)／cynicmusic|史詩奇幻管弦（弦樂、號角）|95.85|-10.32|-0.64|3,289,143|原作者戰鬥曲，明確採用奇幻弦樂與號角作為戰鬥標誌；有較多社群下載，仍需試聽。|
|**3 推薦**|[JRPG Epic Rock Battle Theme #1](https://opengameart.org/content/jrpg-epic-rock-battle-theme-1)／HydroGene|JRPG史詩搖滾|115.29|-8.45|0.14|2,929,387|作者提供前奏、循環段及完整版本，本次選用完整原檔；正式循環可依裁決採作者的分段原檔。；注意：true peak +0.14 dBTP，浮點解碼滿刻度以上樣本 7；不等於已確認母帶削波，正式採用須預留音量裕度；本次是完整曲（intro+loop），正式循環宜保留前奏/循環雙段，不可假設完整曲天然無縫 真峰值超過0 dBTP，正式採用後需驗證峰值裕量。|
|**4 推薦**|[Medieval: Battle](https://opengameart.org/content/medieval-battle)／RandomMind|中古戰鬥／民俗奇幻|78.92|-13.50|-0.71|3,158,907|原作者定位中古戰鬥曲，適合作為與電子、爵士及JRPG搖滾不同的文化色彩；未宣稱可無縫循環。；注意：結尾低於-50 dBFS約7.92s，直接全曲循環可能冷場 尾靜音約7.92秒，正式循環需另外驗證。|
|**5 推薦**|[Noisy Battle](https://opengameart.org/content/noisy-battle)／Some Weirdo|電子噪音／funky tech|100.00|-15.29|-2.22|4,040,769|作者明示為電子 funky tech battle，未取用所述參考遊戲採樣；實際疲勞與人聲樣效果須試聽確認。；注意：作者描述含 rhythmic echo vox 樣效果，非保證完全無人聲；噪音耐聽度須親聽 作者提到 vox 音色，是否有人聲及疲勞仍待親聽。|
|6|[QaziJamJam (orchestral battle theme)](https://opengameart.org/content/qazijamjam-orchestral-battle-theme)／Emma_MA|多配器史詩管弦|234.12|-12.84|0.04|41,298,176|作者描述為約四分鐘、含弦樂銅管吉他木管史詩鼓，並有循環變化，可能降低重複疲勞；原WAV容量較大。；注意：true peak +0.04 dBTP，浮點解碼滿刻度以上樣本 0；不等於已確認母帶削波，正式採用須預留音量裕度；原WAV約41MB，技術上完整但正式選用後需另裁決容量；本次不加工|
|7|[RPG Battle Theme II](https://opengameart.org/content/rpg-battle-theme-ii)／CleytonKauffman|JRPG／復古動作|70.25|-11.41|0.68|1,425,688|作者以經典動作RPG風格創作並明示可循環，OGG原檔容量便於後續使用。；注意：true peak +0.68 dBTP，浮點解碼滿刻度以上樣本 190；不等於已確認母帶削波，正式採用須預留音量裕度|
|8|[Battle Theme](https://opengameart.org/content/battle-theme-3)／Loyalty Freak Music|冒險原聲配樂（細節待試聽）|165.33|-12.53|-0.03|6,771,930|完整冒險專輯原創曲，作為較長篇結構候選；具體節奏與配器僅能由試聽確認。；注意：結尾低於-50 dBFS約1.98s，直接全曲循環可能冷場|
|9|[Jungle Battle Loop](https://opengameart.org/content/jungle-battle-loop)／omfgdude|叢林主題鍵盤配器|37.26|-15.33|-0.04|780,203|作者使用 Yamaha CVP701 製作並實際用於自家遊戲叢林場景；原檔容量小，但需確認反覆播放疲勞。；注意：短曲約37秒且接縫波形差略大，需親聽確認循環與疲勞|
|10|[Battle Theme](https://opengameart.org/content/battle-theme-0)／Wolfgang_|管弦／緊張|116.11|-12.06|0.31|4,646,747|配器方向符合戰鬥緊張感，可作偏電影化而非重搖滾的備選；並非作者承諾循環。；注意：true peak +0.31 dBTP，浮點解碼滿刻度以上樣本 75；不等於已確認母帶削波，正式採用須預留音量裕度；結尾低於-50 dBFS約2.81s，直接全曲循環可能冷場|

### 魔王戰鬥（10首；前5僅推薦）

|順位|曲名／作者|風格|長度（秒）|整合響度 LUFS|真峰值 dBTP|原始下載 bytes|推薦／備選考量|
|---|---|---|---:|---:|---:|---:|---|
|**1 推薦**|[Boss Battle Music](https://opengameart.org/content/boss-battle-music)／SubspaceAudio|史詩管弦|123.43|-6.80|0.30|21,773,152|原頁標示可無縫循環，層次宏大、適合魔王曲庫；作者描述為受 God of War 風格啟發，非標示翻奏。 真峰值達0 dBFS或以上，正式採用須確認削波及峰值裕量。|
|**2 推薦**|[Boss Battle Theme](https://opengameart.org/content/boss-battle-theme)／CleytonKauffman|JRPG／交響搖滾|114.34|-12.70|0.00|4,630,302|作者標示原曲可循環，OGG 是變體；奇幻與搖滾交融，可補足戰鬥感。 真峰值達0 dBFS或以上，正式採用須確認削波及峰值裕量。|
|**3 推薦**|[Boss Battle #2 [Symphonic Metal]](https://opengameart.org/content/boss-battle-2-symphonic-metal)／nene|交響金屬|26.48|-15.60|-3.40|11,010,042|無人聲，具獨立開場及循環段；作者提醒 ZIP 檔名互換，將真正循環段列候選。|
|**4 推薦**|[The Final Mega Boss!](https://opengameart.org/content/the-final-mega-boss)／Umplix|電子／Dubstep|198.86|-12.70|-0.00|52,689,120|原作者為藝術挑戰創作，聲明無縫循環；增添科幻魔王曲庫風格。 真峰值達0 dBFS或以上，正式採用須確認削波及峰值裕量。|
|**5 推薦**|[Urban Boss Battle](https://opengameart.org/content/urban-boss-battle)／MintoDog|爵士銅管／都市節奏|126.22|-11.80|-0.90|3,827,683|原頁標示可循環，強烈薩克斯風、銅管節奏；避免所有魔王曲雷同。|
|6|[Heat Boss Battle](https://opengameart.org/content/heat-boss-battle)／MintoDog|電吉他搖滾|98.91|-11.60|-1.10|3,012,122|原頁標示可循環，165 BPM 電吉他；作為熱血強節奏備選。|
|7|[Egyptian Fortress Boss](https://opengameart.org/content/egyptian-fortress-boss)／Spring Spring|埃及色彩／晶片音樂|80.00|-6.00|1.70|1,946,303|異文化色彩和復古音色，作者說曲長短，候選先檢驗重播耐受度。 真峰值達0 dBFS或以上，正式採用須確認削波及峰值裕量。|
|8|[Basilisk Boss Battle Loop](https://opengameart.org/content/basilisk-boss-battle-loop)／beardalaxy|奇幻戰鬥循環|33.41|-13.40|-1.20|657,516|原作者未完遊戲的原創魔王曲；原頁標示 loop，輕量替補。|
|9|[Boss Fight Bounce](https://opengameart.org/content/boss-fight-bounce)／Locomule|晶片音樂|72.02|-20.50|-8.70|2,881,861|BeepBox原作，原頁描述緊張又活躍的循環，作為復古風備選。|
|10|[Epic Fight Theme/Boss Battle](https://opengameart.org/content/epic-fight-themeboss-battle)／Tarush Singhal|史詩戰鬥|87.31|-12.00|0.60|2,095,558|作者聲稱循環順暢；獨立作者備選。 真峰值達0 dBFS或以上，正式採用須確認削波及峰值裕量。|

### 曲庫橫向比較

一般推薦爵士、奇幻弦／號、JRPG搖滾、中古及電子噪音；魔王推薦史詩管弦、JRPG交響搖滾、交響金屬、Dubstep及爵士銅管。10推薦來自9位作者（MintoDog兩首，分兩類，留意是否音色過近；其餘各1首）。不是風格配額，視聽感可替換備選。N05作者提及vox樣效果，不能認定純器樂，若希望去除類人聲可從N06–N10擇優；N04尾端靜音約7.92秒，正式循環需另案；B01響度−6.8 LUFS且+0.3 dBTP、B07+1.7 dBTP且有解碼超幅樣本，不能直接視為已削波或無失真。B03原作者註明壓縮包開場／loop檔名互換；試聽頁分別提供實際26.48秒循環與39.72秒開場，均原樣解出，不剪接。

## 技術及保存

- 20候選原始下載合計 **175,576,588 bytes**（一般71,052,929；魔王104,523,659，含原ZIP）；播放主檔共169,250,206 bytes。額外備援758,666 bytes，實際21來源合計176,335,254 bytes。兩類全部完整解碼、20 SHA唯一。候選原始格式OGG、MP3、WAV、1作者ZIP（解出WAV），時間及取樣率、聲道、峰值、靜音全部見JSON；未重壓、未裁切、未做音量正規化。
- 190組跨兩曲庫Chromaprint前120秒近似指紋：完全相同0組，±48 fingerprint frames比對、最低100 frames；最高相似約64.51%（B02/B03），未發現明顯近重複。此僅有限偏移與時段的技術線索，不是旋律版權鑑定或主觀相似判斷。
- 一般線以10ms RMS窗（−50 dBFS）估算首尾靜音和I LUFS、LRA、真峰值、浮點PCM完整解碼；魔王線採FFmpeg ebur128／silencedetect（−50 dBFS持續至少50ms）和浮點PCM峰值、超幅及首尾接合跳變；兩線靜音口徑不同，不視為嚴格可互比。峰值超標不是已確認母帶削波。
- 真正聽感、段落接合、循環及重複疲勞、在正式手機Safari／瀏覽器的實際播控與混音量待裁決及4D；沒有承諾全部原曲可無縫循環。
- 參考[文明戰線音訊管理](https://github.com/franksky1207/rpg/blob/main/audio/README.md)、[既有權利清冊](https://github.com/franksky1207/rpg/blob/main/audio/assets/battle-themes/manifest.json)及[今天也要當導師素材規格](https://github.com/franksky1207/teacher-hell/blob/main/docs/15-美術音樂資源契約與原型規格.md)：保留原作者、來源、權利、原SHA；正式候選另裁決後才轉換OGG等、保存正式輸出SHA。首次手勢啟播、一個播放器、按需載入，不將未採用原檔進部署或主表。

### 私人原檔及來源證據包

|原檔包（已存私人Library）|容量 bytes|SHA-256|
|---|---:|---|
|WanDao-BGM-general-CC0-originals.zip|72,736,646|0731d43120bfbdd919163a14bed6edaacb2c8cfc5378a68b0d836204c4fc93cd|
|WanDao-BGM-boss-CC0-originals.zip|104,612,878|23fe9602889d533daa782f927cb25b336e098300d0eedcf37ac9b7c4a7bd4160|

原始音檔、備援及原作者ZIP皆保存於私人證據包，ZIP CRC檢查通過。原始來源及授權佐證留在包內；主Repo僅留清冊、研究說明、獨立試聽頁源碼，未進assets/manifest.json、未加入正式遊戲部署。原始ZIP之B03音訊在私人試聽站原樣解包；本repo的 audition.html 如需離線重現需把原作者ZIP兩原檔按清冊別名放在audio/，其他曲直接從已核實CC0來源按需播放。

## 正式採用前下一步

小馮試聽後選一般5首及魔王5首，允許非推薦順位；隨後另案登記正式10筆、正式格式／音量／循環測試及清理未採用檔案。不得自動導入正式主表。第4～8批仍未授權，原1,188圖、敵方數值、200關配置、296矩陣與遊戲程式無變動。
