# 第3批｜拼圖、消除及資訊推理

承接第2批穩定 main `1a9da38b06198f9f79941214c1106934aeab132c`；實際開工 2026-12-29 00:16（臺灣）。11核心24正式版本，既有C57-3兩院直接承接，新增10核心23版46題材，完成登錄後累計30/70核心、62/158正式版、118版×代表院；問答與劇情另計。

## 責任及證據

| 工作線 | 核心／版本 | 新增題材 |
|---|---|---|
| A | C06翻牌配對2、C10踩地雷2、C13數織3 | 14 |
| B | C03三消2、C24拼塊消行2、C26拼片覆蓋2 | 12 |
| C | C52轉規分類2、C58微跡辨變2、C70印記一致2 | 12 |
| D | C01七巧板2、C57-1/-2主動探碼2（-3承接） | 8 |

[正式名冊](../../../src/interaction/catalogue.json)規則及院適用範圍未變更，[整合名冊](integration/registry.json)深度比較只容許實作狀態與已實證院變動。C57透過具名版責任合併、原-3 runtime不重做；[實際工作室三視口](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch3/integration/workshop.json)確認3具名版均可掛載、可玩名冊搜尋與清除、切換及離開清理。第2批之穩定發布白名單守門已調整至完整驗收批次（每次真正建置來源），[第2批乾淨來源測試建置](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/continuous/build-b2-guard.txt)確認可建立103個發布檔但未部署。正式美術、音訊、戰鬥及其他系統維持原狀。

初次盲玩和技術複核必須先實際操作且無見證資訊；以下僅於各線證據完成後正式記錄。

## 工程與驗收
- [A線](line-a/README.md)：7版14題材、26/26單元、42/42三視口；踩雷四盤公開資訊推論免猜、數織六盤公開線索可唯一推導；M11與玩家 UI 隔離。翻牌真預覽、錯配、次數與區域/鄰格限制。
- [B線](line-b/README.md)：6版12題材、24/24單元、24/24真UI，另2真終局失敗與12次定點複驗，三消真交叉聯集、有限逐欄重力／連鎖；拼塊保留39C30修正F41、指定跨輪；拼片真禁區及橋腳著地、多區取回。
- [C線](line-c/README.md)：6版12題材、26/26單元、36/36三視口真UI、C52真5秒處理槽/截止/換隊卡/實際逾期及重試；C58真差分、連續身份軌跡與回看；C70真正全局互斥及證詞真假。局修C58不以DOM明露身份、C52截止公開算術、語句。
- [D線](line-d/README.md)：4版8題材、16/16單元；8桌機真勝及代表直橫觸控、158項首輪工作室檢查、104項定位複驗、43項拖曳/取消/清理、50項耗盡回饋定點。C01七片完整剪影、真翻面必要性與不重疊；C57有限實驗及唯一證據才判成功，猜中不等通過。
- [整合單元](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch3/integration/unit.txt)274/274；[整合名冊](integration/registry.json)與[三視口共用工作室](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch3/integration/workshop.json)通過。各自測試有重疊，不相加冒充新題材數。程式化視覺、SVG物件、選取／飄移回饋與共用聲音，新增AI圖0、正式圖檔0、音檔0。真機、Safari、主觀真人視聽及趣味尚無證據。

## 獨立品質
- [獨審線1](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch3/review-1/README.md)：22新題材正常UI合法成功及原C57-3兩院定點；另無答案首玩C52-2兩組。修正H1定位點、色票分段、探測耗盡及截止公開算術，不改判定。
- [獨審線2](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch3/review-2/README.md)：24新題材真UI合法完成；22組首次盲玩A9/B13、2組C52-2因施工者過早傳合法排程而由線1做無答案首玩，不把線2該兩組計入獨立首次。獨立參考1326條狀態、動作、組合比對（737負例），真失敗與重試、追蹤遮蔽、無M11網路與例外。

**第3批工程門檻通過：** 新增46個題材皆有獨立首次實際操作及正常UI合法成功，技術A46；體驗A18/B28/C0/D0（線1的新22組A9/B13＋額外C52-2 B2；線2的22組A9/B13）。具體B限制是多色/權重/缺提示閱讀、幾何定位精度、證據紀錄、選擇排序與狹窄手機的合理自然捲動等，均具正常合法通關證據，未以C/D降評。保留AI非真人與真機/Safari限制。未部署，依授權接續第4A。
