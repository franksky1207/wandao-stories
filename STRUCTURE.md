# 現行目錄架構及權責

| 路徑 | 作用與權威 |
|---|---|
| [遊戲玩法構想](遊戲玩法構想.md)、[docs/](docs/README.md) | 正式玩法、數值、細部規格、進度及決策；各檔按職責維護。[關卡設計再思考](關卡設計再思考.md)專管未來與待裁決；[UI與UX整體規劃](UI與UX整體規劃.md)專管U線工作規劃及[U2研究總覽](research/u2/README.md)及[U3深化](research/u3/README.md)。 |
| [world/](world/README.md) | 40院完整創作、唯一院名冊及世界共同法則；各院權威稿不合併成巨型總檔。 |
| [stories/](stories/README.md)、[chronicles/](chronicles/README.md) | 正式故事、路線／節點及紀事責任。120路線／480目標的正式內容尚未量產；不生成空殼。 |
| [assets/](assets/README.md) | 正式原圖、音訊、角色、場景、戰鬥、競賽、主城及必要衍生；[manifest](assets/manifest.json)與各配置索引共同管理，不另設副本。 |
| [src/](src/README.md) | 正式可重用程式及已結案獨立系統；battle、contest、interaction、main-city、panorama、audio、shared等；共用沉浸框架、正式玩家狀態、任務及活動皆已依AB/P/CD結案；正式內容未量產。 |
| [web/](web/README.md) | [永久開發測試中心](web/development-center/README.md)，維持各正式獨立試玩；不是正式遊戲。 |
| [tools/](tools/README.md)、[scripts/](scripts/README.md) | 建置、素材處理、離線驗證、量產及必要可重現工具；離線見證不得進玩家端。 |
| [tests/](tests/README.md) | 有效測試及固定資料，按變更影響定點回歸。 |
| [research/](research/README.md) | 正式研究結論、必要矩陣、模型、建置相依與後續直接承接資料。已結案過程交 Git 歷史，不因所在目錄而誤刪正式輸入。 |
| [templates/](templates/README.md) | 未來創作及驗收參考，非獨立正式資料源。 |
| [HANDOVER](HANDOVER.md)、[CHANGELOG](CHANGELOG.md) | 現行承接與重要變更；歷史過程以固定 commit 查閱。 |

## 正式資料入口

- [40院](world/academies/academy-index.json)，每院正式完整稿；120條能力取得路線、480目標；原固定參訪為歷史研究。
- [學院場景](assets/backgrounds/scene-index.json)、[NPC](assets/characters/npc-index.json)、[造型](assets/outfits/outfit-index.json)、[住宅](assets/residences/residence-index.json)。環景衍生 `assets/backgrounds/AA/AA-SS-pano.webp`、`assets/residences/NN-pano.webp`；與原圖同索引、一對一，無平行資料庫。
- [音樂](assets/music/music-index.json)、[音效](assets/sound-effects/README.md) 及全域實體主表；16邏輯BGM／17物理音檔、123正式音效，統一 `src/audio/`，保留個別播放契約。
- [戰鬥正式200關](research/balance-model/off-campus-v2/formal-200.json)，[正式戰鬥資源](assets/battle/battle-index.json)、[校外規劃](docs/18-校外對戰後續開發路線圖.md)；資料與權威引擎共同承接。
- [玩法名冊](src/interaction/catalogue.json)、[關卡開發規劃](research/interaction/關卡玩法開發規劃.md)：70挑戰核心／158版／310代表題材，另問答、劇情原型；158版資料化已結案，正式任務題材與正文仍待量產。
- [主城規格](docs/19-主城系統規劃.md)，第0～4階段及新版C3館舍接入已結案，舊第5階段不直接啟動。

歷史完整目錄、退役研究及驗收產物見 [瘦身前固定版本](https://github.com/franksky1207/wandao-stories/tree/6089c00ab97469adff054b4efbb82d3979616618)。不建archive、backup或平行權威。main是正式來源，gh-pages統一發布測試中心；純文件更新不部署。
