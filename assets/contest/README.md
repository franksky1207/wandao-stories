# 校內競賽正式美術

2026-12-28 07:26:54（臺灣時間）新版競賽美術重新研究經ChatGPT外部複核A、使用者正式採納，第一階段結案；六階段連續施工獲授權，目前第二、三階段代表性試作進行中。正式方向：精緻日系Q版（3～3.5頭身、初始3.25）＋13張精美奇幻背景＋粗粒度完整頭部、必要後髮、含服裝衣體動作、獨立物件及共用程式動畫。原16-bit方案退役。男女各13套優先，原估176獨立單元／51理論首生非配額；數量與生圖密度以實證裁決。13項週序、海選、勝負、逐輪對手、獎勵、獎盃、跳過不變。正式素材索引見 `assets/contest/index.json`，候選BGM仍待使用者選曲，最終外部複核及使用者實玩前不自行結案。

## 素材契約
- 目錄：backgrounds（競賽ID）、bodies（衣體）、heads（完整頭與後髮）、accessories、props、beasts、masks。不可把生成母圖、落選稿匯入正式資料。
- `index.json` 是本領域唯一正式清冊；每筆含 id、path（repo-relative）、kind、width、height、sha256、grade、必要 contest/gender/pose/family/variant、anchor（相對裁切框0～1）及 maskPath。gender M/F、pose neutral/action/finish；kind background/body/head/back-hair/prop/accessory/beast/mask。身體 neck/foot/hand/mount 使用實見像素的比例；頭部同頸點、後髮同頸參照，姿勢落地取足點。候選未驗不得標正式。
- 背景原生1254²目標、Q90；透明素材Q95 alpha100 method6 exact；色遮罩無損。依母圖格序裁切、保留原生尺寸、透明安全邊緣、SHA-256及座標；A、B才採用；C、D先定點修復，無效補作不反覆。原玩家正式M3/F3只作參照，禁止重製或覆寫。
- 真實生圖次數包含首生、補作；裁切單元、衍生遮罩非生圖。每批工作清單、實際產出、失敗和進度在 [施工紀錄](../../research/art/contest-production/README.md) 持久保存。
- 音樂候選另冊，不列正式音樂；共用音效、戰鬥特效、獎盃只引用，不複製。
