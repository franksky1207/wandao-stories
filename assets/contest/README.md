# 校內競賽正式美術

2026-12-28 10:07:48（臺灣時間）使用者已實際檢閱最新公開競賽／美術資料館，確認沒有問題並正式裁決結案；ChatGPT外部文件與技術複核A級、配色合成美術B級正式接受。13項共用演出與175獨立美術、203衍生遮罩（88衣料、15髮色、100膚色，合計378檔，生圖累計56次；後續修正0次）、約4.38頭身全身映射、12配件／12對手頭／13競賽之689情境與1,509逐姿核可、6首競賽BGM（正式11～16，輕快3／熱血3，候選退役）、雙方同類弦樂器、六種競速連續軌跡、三類配色全面活用與公開跨來源像素修正、美術館分頁定位，均正式採用。全校現行3,412圖像檔、1,968邏輯展示、3,552正式主表實體檔（330,390,953 bytes）。13週序、門檻、獎勵、4款獎盃、勝負權威與每輪4秒可立即跳過／自動略過契約維持不變。 詳[正式結案](../../research/art/contest-production/README.md)、[比例與配件深化](../../research/art/contest-production/human-proportion-deepening/README.md)、[配色／公開像素及分頁](../../research/art/contest-production/color-expansion/README.md)。本次只結案隔離競賽演出、美術及測試中心，不代表全遊戲週次、養成、正式玩家存檔及完整流程已接入；實體手機／原生Safari未取得獨立全量驗證，保留既有設備及輕微美術限制。已採用成果不再追加生圖、改色重製、重驗或重選音樂，後續正式接線另案。 本領域唯一正式索引 `assets/contest/index.json`。

## 素材契約
- 目錄：backgrounds（競賽ID）、bodies（衣體）、heads（完整頭與後髮）、accessories、props、beasts、masks。不可把生成母圖、落選稿匯入正式資料。
- `index.json` 是本領域唯一正式清冊；每筆含 id、path（repo-relative）、kind、width、height、sha256、grade、必要 contest/gender/pose/family/variant、anchor（相對裁切框0～1）及 maskPath。gender M/F、pose neutral/action/finish；kind background/body/head/back-hair/prop/accessory/beast/mask。身體 neck/foot/hand/mount 使用實見像素的比例；頭部同頸點、後髮同頸參照，姿勢落地取足點。候選未驗不得標正式。
- 背景原生1254²目標、Q90；透明素材Q95 alpha100 method6 exact；色遮罩無損。依母圖格序裁切、保留原生尺寸、透明安全邊緣、SHA-256及座標；A、B才採用；C、D先定點修復，無效補作不反覆。原玩家正式M3/F3只作參照，禁止重製或覆寫。
- 真實生圖次數包含首生、補作；裁切單元、衍生遮罩非生圖。每批工作清單、實際產出、失敗和進度在 [施工紀錄](../../research/art/contest-production/README.md) 持久保存。
- 正式音樂16首（戰鬥10、競賽輕快3／熱血3），集中共用音訊工作室；候選目錄退役，來源與未採用音樂資料集中[來源庫](../sound-effects/SOURCE-LIBRARY.md)。其餘共用音效、戰鬥特效、獎盃只引用、不複製。

## 最終驗收與配色限制
- 175獨立美術＋203衍生遮罩；18頭髮適配單元（2玩家、12對手、4後髮），M06原頭自帶束髮，非少做。主衣體58、備選30，所有13景1254²。
- 衣料88罩、髮色15罩（12對手頭、3相關後髮）、膚色100罩（12對手頭、88衣體）；各衣體姿勢須共同核可色票。配件區分頭形／髮型定位和衣體姿勢定位，以核可情境與原遮罩色票交集判定，不全面禁改色；手持物逐姿核准握點。無理由不合成的組合不硬貼。
- 現行修正採整體約4.38有效頭身方向：原頭比例0.75（站姿全身正規化），衣體寬1.02、上／下段1.055／1.235、腰點0.5，騎乘降低上下段變形，位移及關鍵錨點皆使用同一連續映射。保留原圖且不新增圖集，詳細參數以 index composition 為準。

- [人物比例與模組合成全面複核](../../research/art/contest-production/proportion-review/README.md)：五級比例、雙獨立研究、全覆蓋與新版驗收證據。

[配色全面活用與公開像素修正](../../research/art/contest-production/color-expansion/README.md)：衣料、髮色、膚色採同一共享色罩引擎，逐項核可素材與色票，依實際渲染診斷。前後髮同步、暖膚色共用目標、不同姿勢取共同色票。
