# 現行目錄架構及權責

**戰鬥呈現及美術規劃（2026-12-26 20:03:02）：** 固定45度斜俯視2D正方形前方防守，342張新增主體素材（242玩家、80敵人、20背景）；482既有正式圖片封版不變。三合一優先試作、18%人物高度待驗，4倍速有條件；原多視角及方向圖規劃退役。暫訂四階段未開工，待另案授權。 [詳細規劃](research/art/戰鬥呈現與美術規劃.md)。

**第七階段現行進度（2026-12-26）：** 2026-12-26 19:14:41（臺灣時間）ChatGPT外部文件及驗收證據複核A級通過，使用者正式裁決第七階段及整體七階段美術相容性與造型工程結案。120款、240張男女正面造型正式封版；方案B 28張試作，21採用（A16／B5全部接受）、7保留；Antigravity 11張正式退役。全校正式素材482張、172,766,732 bytes；單側主髮束同口徑73／120→60／120（50%），六批與改善有效成功生成278次（249＋29，不含母體與已退役工程）。不再追加髮型、服裝、命名或文化美術改善；其他美術、實機整合及正式開發須另案授權。

## 正式資料責任
|資料|權威位置與用途|
|---|---|
|正式規則／裁決|[遊戲玩法構想](遊戲玩法構想.md)、[docs](docs/README.md)、各詳細規格；[正式決策紀錄](docs/17-正式決策紀錄.md)保留時序|
|40院名冊與內容|[world/academies](world/academies/README.md)，academy-index.json唯一正式名冊；每院README與唯一完整創作稿.md，原12主題及profile框架已退役|
|世界共同法則|[world/core](world/core/README.md)指向現行權威；具體地方素材用院稿，不另建全校平行設定|
|研究證據|[research](research/README.md)，[16批結案](四十院整體橫向研究規劃.md)；原數值模型、故事配置研究、完整原稿追溯及工具／資料不刪|
|故事與固定路線|[stories](stories/README.md)，[路線規格](stories/routes/README.md)。三個舊空索引保留作原配置程式輸入，非正式schema；正式內容未施工|
|紀事|[chronicles](chronicles/README.md)；只依正式素材及解鎖條件導出，不公開未解放內容|
|素材|[assets](assets/README.md)，[背景責任](assets/backgrounds/README.md)及[120景配置索引](assets/backgrounds/scene-index.json)；120／120正式完成且結案，40院各3圖及唯一README。[人物責任及NPC正式SOP](assets/characters/README.md)、[80名NPC配置](assets/characters/npc-index.json)；同一characters目錄下40院各一份README，01～40院80張已正式結案（A74/B6/C0/D0），6位B接受；原240筆正式美術結案；第三階段後當時主表242筆（新增2初始母體，見[造型配置](assets/outfits/outfit-index.json)，外部A及使用者正式封版結案）；[造型共同規範](assets/outfits/README.md)及唯一配置包含120款學院主題、240張男女正面正式圖，40院各一份三款README（第五階段補修後120題240男女文字設計已外部A與使用者正式結案）及01／02／03子目錄，00母體獨立，學院圖240／240正式封版，正式素材主表共482筆；不登記未生成素材；[離線人物製作驗收工具](tools/npc_art.md)；[住宅素材規格](assets/residences/README.md)、[40棟配置](assets/residences/residence-index.json)、[詳細設計](research/art/住宅美術與配置規劃.md)；40／40住宅背景美術獲ChatGPT外部複核A級通過、使用者正式驗收通過並結案（A36/B4/C0/D0，合格率100%）；不再重製或橫向改善，無學院配額。[可用素材主表](assets/manifest.json)管理實際驗收檔，與配置索引分離。原背景試作原圖留Git歷史|
|一般介面規格|[docs/11 介面設計規格](docs/11-介面設計規格.md)：75項及共同場景配置的唯一詳細介面規格與追溯，核心規則仍依主規劃、精確元件待原型|
|後續開發責任|[src](src/README.md)、[web](web/README.md)、[tools](tools/README.md)、[scripts](scripts/README.md)、[tests](tests/README.md)；僅責任說明，不代表架構、子目錄或施工已定|
|填寫及驗收工具|[templates](templates/README.md)為非正式資料格式之參考；按後續授權使用，不生成實例空殼|
|接手|[AGENTS](AGENTS.md)、[README](README.md)、[HANDOVER](HANDOVER.md)、[進度](docs/15-開發計畫與進度.md)、[未定事項](docs/16-待研究與未定案事項.md)、[CHANGELOG](CHANGELOG.md)|

固定名冊40院的詳細目錄統一由[學院入口](world/academies/README.md)定位，不再列重複逐院檔案表。全校16批正式結案，後續工作須另案授權。原初始化完整目錄及責任、各退役文件仍可在[固定Git版本](https://github.com/franksky1207/wandao-stories/blob/26005a9304b4e24ac3fbf6d21bc22fb7e8caa48a/STRUCTURE.md)回查；不建archive、backup或平行資料庫。

第六階段2026-12-26 11:53:05獲ChatGPT外部A及使用者正式結案：480項正式名稱封版，更名255、保留225（P1 12/12解決、P4 181/181保留）；299項雙作者擇優、604新候選、897初選選項，W2 31/31、W3 4/4、W4核心變更0；終驗A476／B4／C0／D0，四項B正式接受、不再補修。第六階段結案當時242張正式圖共99,609,190 bytes、學院造型0／240，第一至六階段皆結案。第七階段六批量產、全校正式橫向、髮型專項與方案B改善均已完成及正式結案；17步造型量產SOP不變。2026-12-26 19:14:41（臺灣時間）ChatGPT外部文件及驗收證據複核A級通過，使用者正式裁決第七階段及整體七階段美術相容性與造型工程結案。120款、240張男女正面造型正式封版；方案B 28張試作，21採用（A16／B5全部接受）、7保留；Antigravity 11張正式退役。全校正式素材482張、172,766,732 bytes；單側主髮束同口徑73／120→60／120（50%），六批與改善有效成功生成278次（249＋29，不含母體與已退役工程）。不再追加髮型、服裝、命名或文化美術改善；其他美術、實機整合及正式開發須另案授權。 [全校480項正式命名研究及新舊對照](research/art/全校480項命名優化暨世界觀美術相容性研究.md)。
