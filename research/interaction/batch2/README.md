# 第2批｜基礎操作及格盤

2026-12-28 23:55:46 臺灣連續施工授權；第1R-C正式結案、永久核心品質契約已另推 main。第2批施工起始 2026-12-28 23:58（正式主規範落盤後）；本批為代表合法題材工程，非正式2,400挑戰位置或題庫量產。

## 範圍
問答共用玩法完善；8核心18正式版本，已有C14 2版4題材直接承接；新增其餘7核心16版32題材。全局累計20核心／39版／72版×院；Q兩院與隔離劇情另計。所有具名版與適用院均核對唯一名冊，正式規則完全相同，僅更新實作狀態與已實證院。

| 核心 | 版本 | 代表題材 | 證據 |
|---|---:|---|---|
| C02推箱子 | 2 | 4：06/36、27/30 | [線A](line-a/README.md) |
| C12交通脫困 | 2 | 4：20/32、33/35 | [線A](line-a/README.md) |
| C14燈陣翻轉 | 2 | 4既有：22/39、11/24 | [1R-C](../batch1rc/README.md)、[線2](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch2/review-2/README.md) |
| C16直滑停靠 | 3 | 6：20/05、08/27、02/39 | [線B](line-b/README.md) |
| C21 2048 | 2 | 4：21/36、25/40 | [線B](line-b/README.md) |
| C23循環置換 | 2 | 4 | [線C](line-c/README.md) |
| C25空格滑圖 | 3 | 6 | [線C](line-c/README.md) |
| C59面向骰路 | 2 | 4 | [線C](line-c/README.md) |
| Q問答 | 共用 | 01/02既有 | [局部單元](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch2/quiz/unit.txt)、[三視口](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch2/quiz/browser.json)、[獨立複驗](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch2/review-1/quiz-validation.txt) |

## 規則與共用模組
共用生命周期、真權威判定、同難重置、暫停、視覺操作及共用音量保持。個別玩法保留真格盤、推箱相容地面、車軸出口、滑行停止和沿途印、同值一次合併及公開固定有限供件、整列欄循環、唯一空格交換與剛體骰面。每版2個自然院代表題材的資料／版本分層，M11合法見證留 tools/interaction。無答案或求解器玩家端。Q題庫驗證補強空白／重複／稀疏資料、題物件局內不可污染下一局；10秒10題6對且解析不限時、不定案背景政策。原13款不全面重修。

本批施工自檢：線A 16/16單元、24輪真瀏覽器（另8橫式定點）；線B 18/18單元、30輪真操作（有限供件追加桌機及手機定點，重疊不算新題材）；線C 22/22單元、42輪真操作（另12輪C23介面修正）。[整合單元](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch2/integration/unit.txt) 182/182；[名冊及正式規則保護](integration/registry.json)深度比較相同（忽略實作狀態欄）。Q與既有代表工作室三視口74項通過，Q獨審4項通過。

## 問題與修正
- C16單物件不誤稱另一滑件，雙件A/B對應清楚；C21依歷史正式研究落實32件有限固定供件，無效手不耗、供給耗盡不輪播、狀態及總量守恆；有限供給下實際UI合法勝、真失敗及耗盡皆局部複驗。
- C23「目標樣板」不綁錯方位、窄屏鎖及箭頭可辨；C12牌圖與出口箭頭橫式排版局修。
- 全玩法以既有共用音效及精緻程式格盤、圖符、位移/合併回饋為主，無新增生圖或正式音圖檔。截圖為驗收證據非正式素材。B限制：部分盤面多條件、手機自然捲動；不宣稱真人主觀趣味或真機/Safari。

## 獨立初玩及技術
先從玩家畫面逐組真操作再讀正式權威與見證；[線1](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch2/review-1/README.md)18組、[線2](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch2/review-2/README.md)14組；線2另C14 4組既有回歸。合法成功透過正常玩家操作，不注入成功。新題材體驗 A19／B13／C0／D0；技術全32組A。各組ABCD評級、拒絕及定點回歸詳兩線證據。全部新增32題材均有合法成功及首次體驗證據；不以重疊測試相加冒稱成功數。未發布（等全部批次整合統一部署）。
