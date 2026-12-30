# 萬道學園

奇幻學園探索與養成遊戲。正式來源為 `main`，永久[開發測試中心](https://franksky1207.github.io/wandao-stories/test/)由 `gh-pages` 統一發布；測試中心的獨立功能並非已接入完整正式遊戲。

## 現況

| 專項 | 正式成果及狀態 |
|---|---|
| 世界觀、全校研究 | 40院完整創作、16批跨院研究正式結案；120能力故事背景、480里程碑、固定參訪與關卡類型契約。尚未量產正式故事正文。 |
| 故事與玩法 | 問答／挑戰／劇情各1,200／2,400／1,200，共4,800關；70挑戰核心、158版本、310代表題材及共用問答、劇情原型。第0～9批、1R及品質優化正式結案。參與型退役；C19部分代表題材偏簡，移交後續配置，不重開核心。 |
| 校外對戰 | 200關BplusMicro（160一般＋40魔王、220→1,500敵、167,691敵／13,323波）、權威引擎、視聽及特效工作室已正式結案；非正式玩家存檔接線。 |
| 校內競賽 | 13項隔離演出、人物／配件與配色、弦樂與幻獸競速、6首競賽音樂正式結案。 |
| 美術 | 120學院代表原圖、41住宅原圖（含免費初始）、80 NPC、242玩家正式造型、364技能／道具／獎盃圖示與正式戰鬥、競賽、主城素材均保留。 |
| 主城 | 第0～4階段正式結案：萬道廣場、80 px固定男女Q版、135 u/s、八館、新生私人住宅；八館UI（20入口、18功能圖）、紀事錄書本閱讀原型及實玩修正正式結案；第5階段正式功能及存檔接線未授權。 |
| 環景與音訊 | 120學院＋41住宅＋7館內（共168環景）正式結案，原圖保留，水平左右各90°、仰視至少60°；六大功能共用音訊正式結案（9／9案例、80／80檢查）。造型旋轉研究終止、不採用。 |

以上正式結案均依外部複核及使用者裁決；不代表4,800關、12,000題正式題庫、正式配置、整體養成、存檔及全遊戲發布完成。後續須另案授權。

## 從這裡接手

1. [AGENTS.md](AGENTS.md)：工作權限及必讀順序。
2. [遊戲玩法構想](遊戲玩法構想.md)：現行正式設計最高主要依據；[規格索引](docs/README.md)依責任細分。
3. [HANDOVER.md](HANDOVER.md)、[15 開發計畫與進度](docs/15-開發計畫與進度.md)：承接、未開工邊界。
4. [17 正式決策紀錄](docs/17-正式決策紀錄.md)、[16 未定事項](docs/16-待研究與未定案事項.md)：正式裁決與未決事項。
5. [STRUCTURE.md](STRUCTURE.md)、[研究索引](research/README.md)：權威檔案、正式研究成果及歷史追溯。

## 依工作找資料

- [40院唯一名冊](world/academies/academy-index.json)、[各院創作](world/academies/README.md)、[共同世界](world/README.md)、[故事](stories/README.md)、[路線](stories/routes/README.md)、[紀事](chronicles/README.md)。
- [全校橫向研究索引](四十院整體橫向研究規劃.md)、[故事系統](故事系統規劃｜關卡類型、互動玩法與數量配置.md)、[正式互動規劃](research/interaction/關卡玩法開發規劃.md)、[正式玩法資料](src/interaction/catalogue.json)。
- [數值平衡](全系統數值平衡研究.md)、[研習數值](研習數值系統研究.md)、[能力](學院能力規模研究.md)、[正式200關](research/balance-model/off-campus-v2/formal-200.json)、[校外對戰規劃](docs/18-校外對戰後續開發路線圖.md)。
- [美術及共用資源](assets/README.md)、[素材實體主表](assets/manifest.json)、[學院場景索引](assets/backgrounds/scene-index.json)、[NPC](assets/characters/README.md)、[造型](assets/outfits/README.md)、[住宅](assets/residences/README.md)。
- [主城正式規格](docs/19-主城系統規劃.md)、[介面](docs/11-介面設計規格.md)、[技術](docs/12-技術架構規格.md)、[開發測試中心](web/development-center/README.md)。

## 版本及維護

純文件、研究及結案更新只需提交 main；實際改變公開程式或資源才按需建置發布。公開建置來源是實際使用的完整 main SHA，不要求與最新純文件 main 相同。公開版來源與驗收見 [release-info.json](https://franksky1207.github.io/wandao-stories/test/release-info.json)。

已結案研究保留正式結論、必要輸入、可重現工具及承接契約；中間過程、淘汰候選及大量原始驗收資料由 [本次瘦身前固定版本](https://github.com/franksky1207/wandao-stories/tree/6089c00ab97469adff054b4efbb82d3979616618) 追溯，不建立第二套權威或備份目錄。[變更紀錄](CHANGELOG.md)。

2026-12-30 新增七館室內環景，現共168張衍生；原161結案成果不變，新七館及故事流程、資料館規格外部A、使用者正式裁決結案。
