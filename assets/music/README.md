# 全遊戲共用音樂素材

## 素材現況與權責

依使用者2026-12-27最後選曲及[32項戰鬥演出、音訊正式裁決與4A～4D規劃](../../research/art/戰鬥呈現與美術規劃.md)，兩輪OpenGameArt合法BGM搜尋及使用者試聽正式結案；正式採用一般5首、魔王5首。2026-12-28使用者再正式裁決校內競賽輕快3首、熱血3首，合計全遊戲16邏輯曲目、17個實體音檔（一般03原作獨立前奏與循環段）。不追加搜尋或重新選曲；未選候選音檔退役，來源及授權保留於[統一音源庫](../sound-effects/SOURCE-LIBRARY.md#7-校內競賽背景音樂2026-12-28-正式選曲與來源保留)。來源、加工、技術驗收及主觀聽感限制見[研究清冊](../../research/art/battle-bgm-candidates/README.md)。

- [manifest.json](../manifest.json)：唯一實體正式素材主表，管理實際路徑、格式、容量、SHA、來源、授權、加工和驗收。
- [music-index.json](music-index.json)：音樂邏輯曲目、實體檔案關聯、播放池、循環及使用情境的唯一配置索引；不另複製素材主表。
- 實體檔案存於 `battle/general/`、`battle/boss/`、`contest/light/`、`contest/heat/`，依正式編號與分段命名；正式編碼、長度、響度、峰值、容量及SHA以實際索引和主表為唯一來源。正式遊戲不依賴OpenGameArt外部即時音源，原始檔及必要來源證據保存於私人Library。

## 正式曲目與識別

| 正式順序 | 正式ID | 原候選 | 原曲名 | 原作者 |
|---:|---|---|---|---|
| 01 | bgm-battle-general-01 | N01 | Jazzy Battle Theme | MintoDog |
| 02 | bgm-battle-general-02 | N02 | Battle Theme A | cynicmusic |
| 03 | bgm-battle-general-03 | N03 | JRPG Epic Rock Battle Theme #1 | HydroGene |
| 04 | bgm-battle-general-04 | N07 | RPG Battle Theme II | CleytonKauffman |
| 05 | bgm-battle-general-05 | N11 | Trance Battle | MintoDog |
| 06 | bgm-battle-boss-01 | B01 | Boss Battle Music | SubspaceAudio |
| 07 | bgm-battle-boss-02 | B02 | Boss Battle Theme | CleytonKauffman |
| 08 | bgm-battle-boss-03 | B05 | Urban Boss Battle | MintoDog |
| 09 | bgm-battle-boss-04 | B06 | Heat Boss Battle | MintoDog |
| 10 | bgm-battle-boss-05 | B13 | The Final Battle | skrjablin |
| 11 | bgm-contest-light-01 | CL01 | Sunny City | MintoDog |
| 12 | bgm-contest-light-02 | CL03 | Bright Eyes | tomcat |
| 13 | bgm-contest-light-03 | CL04 | Loop Town | Fupi |
| 14 | bgm-contest-heat-01 | CH01 | Determined Pursuit (epic orchestra loop) | Emma_MA |
| 15 | bgm-contest-heat-02 | CH03 | Fantasy - Battlegrounds | Doge |
| 16 | bgm-contest-heat-03 | CH05 | Pure Raceway (Climax) | MintoDog |

候選編號僅保留追溯，不用作正式ID。單一邏輯曲目可對應前奏及循環段，不將分段誤算為兩曲。一般03只播放一次前奏、循環段依原作；魔王05循環接合處理及其他技術資料見實際索引。採合法CC0 1.0原作者素材，來源、原始SHA與正式輸出SHA另列於清冊；音量／循環加工不得變速或任意重編曲。

## 預期資料架構（未有素材不建空分類）

```text
assets/music/
├── battle/
│   ├── general/
│   └── boss/
├── campus/
├── story/
├── contest/
│   ├── light/
│   └── heat/
├── system/
├── music-index.json
└── README.md
```

目前正式音樂只使用 battle 及 contest 四分類；campus、story、system為未來分類，不建立空目錄、占位檔或假登記。原戰鬥正式ID及路徑保持不變；競賽依類型使用 `bgm-contest-light-01..03`、`bgm-contest-heat-01..03`。正式工作室按清冊順序顯示01～16。不另建根audio/或跨院、故事副本；40院、120能力故事、4,800關、49種玩法及13競賽可合法共同引用同一實體。

## 播放暨4C整合（已內部驗收，4D已接入隔離引擎）

每場依類別隨機選曲；魔王關由進場即抽魔王池、整場沿用，不在王登場／死亡時切換。重試重新抽曲且可再抽到同首；曲終循環同曲，原作有前奏者按實際分段；暫停恢復接續進度，勝敗時音樂淡出並播放結算提示音而不延後結算。音樂不隨倍速，重要音效暫降BGM、之後恢復；全域靜音、音樂與音效獨立音量。4C建立全遊戲共用音訊管理與戰鬥演出工作室試聽入口，承接私人試聽室、不長期雙軌；按需載入、快取及釋放，首次手勢啟播與Safari相容，音訊失敗不阻礙遊戲或影響權威時鐘、判定、亂數、結算。技術與混播驗收不冒稱手機Safari真機或主觀聽感驗證。歷史4C技術驗收與現行正式權威校外戰鬥隔離接線請分開解讀。

相關：[10美術與音樂規格](../../docs/10-美術與音樂規格.md)、[音效資料](../sound-effects/README.md)、[交接](../../HANDOVER.md)、[18路線圖](../../docs/18-校外對戰後續開發路線圖.md)。

歷史4C技術驗收：42個共用戰鬥短音效（1,217,498 bytes），原正式10曲11檔與1,188圖不變。音訊邏輯索引見 `assets/sound-effects/sound-index.json`，實體雜湊與容量統一由素材主表管理；共用播放模組 `src/audio/`。正式權威引擎接入與手機真機驗收待第7、8批。

## 校內競賽正式播放
既有13項賽事的輕快／熱血分類不變：02神射手、10魔法決鬥、12幻獸競速、13煙火使用熱血池，其餘9項使用輕快池。每屆海選通過時，由獨立音樂亂數（32位元拒絕抽樣，三曲等機率）選一首，八強、四強、決賽使用同一首，重新建立另一屆才重抽。選曲不讀寫權威／外觀亂數；跳過或重播不重抽、不影響結算。音量、靜音、循環、淡出、停止與釋放使用既有共用引擎。

6首正式檔原SHA全部維持不變，共11,487,395 bytes；6首未採用檔退役（6,354,635 bytes），原候選清冊、工作室及介面不再維護。正式音樂合計39,554,554 bytes；123個正式音效未變更。12首來源及歷史還原資訊統一保留於[音源庫](../sound-effects/SOURCE-LIBRARY.md)，不另外建立候選音樂來源文件。技術及回歸證據見[本次定點驗收](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/art/contest-production/music-integration/audio-evidence.json)。
