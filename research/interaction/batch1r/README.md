# 第1R批｜新版玩法庫封版、架構與代表挑戰重構

**歷史批次已正式結案（2026-12-29 17:51）：** 本批原施工測試、決策及發布證據保留；新版有效成果由[全校挑戰玩法最終結案](../gameplay-quality-review/final-quality/README.md)統整。第2～9批亦已正式結案，舊P／四類與49／110為歷史；本批當時待驗事項不等同現行待裁決，不補寫未取得的真人或真機證據。
使用者於2026-12-28 21:03:35（臺灣）授權四階段，基準main `ffff2eef0dacac63212188a66339ce8386067639`。正式採納70挑戰核心／158具名挑戰版本；Q獨立，共71核心。C55、C56、C63院數不足為正式例外，納入4B，不硬套題材。唯一名冊 [catalogue.json](../../../src/interaction/catalogue.json)，[權威封版與歷史映射](../official-library/README.md)。三類關卡1200／2400／1200，故事挑戰必實質達標，收藏自由離場與故事通關分離。未量產2,400正式挑戰、不開始第2批、不接正式故事、存檔、獎勵。

## 四階段工作紀錄（當時施工、驗收及公開發布完成；現已正式結案）

1. 名冊及權威規格整合：正式規則、原110版／65拓展案對照、施工唯一責任與三次研究追溯均完成；原研究與原型證據保留歷史。獨審已確認70／158、三例外、適用院及原ID，修正10版摘要。約21:19臺灣前已完成正文統整。
2. 三類工作室架構：正式名冊由runtime registry驗證可玩狀態，退役參與型目錄、入口與無條件完成；保留既有Q、四挑戰、劇情與共用音量功能。原36題材白話說明及合法功能接線。[共用驗收](architecture/README.md)：實際Chrome131三視口基本回歸74/74、A階段共用名冊/掛載323/323，並非每個規則真通關的替代證據。實際真機與Safari仍未驗。
3. 第1R-A六族重構：原P05→C32、P04→C31、P18→C40、P10→C37、P12→C38、P20→C42，完成12版22題材，見[時序／裝置](assembly/README.md)、[雙流／牽引](flow/README.md)、[錯視／摺面](spatial/README.md)及[獨立複核](independent-review.md)。獨立規則A、視覺／操作準備度B，無未修復C/D；整合單元73/73通過。本階段於約21:23臺灣完成；main檢查點 `ea57373831aa3c1f0c2055aa235a5fa28c48836a` 已110項遠端讀回一致、不發布。
4. 第1R-B：C44重心疊塔、C57主動探碼、C66影櫃巡探；各一個據真規則代表版及至少兩個自然差異院題材。A檢查點確認後約21:27臺灣開始B施工，約21:36完成本機及獨立驗收。C44-1工藝27／建築23（重心與支承：[證據](stack/README.md)）；C57-3資訊25／語言29（可選檢測與唯一辨識：[證據](probe/README.md)）；C66-1建築23／表演35（真移動、等待與視域：[證據](c66-evidence.md)）。均為真成功條件、合法解及未成反例；1R-B共三核心三版六題材，不虛列全部版本/院。

階段歷史時間依執行紀錄而非commit時間推估；準備、資料查核與不同工作線可重疊，不重複加總牆鐘。遊戲規則、操作體驗與美術/聲音分別驗收；不以小型離線見證冒稱實玩，不虛報使用者接受。M11及見證工具禁止進公開玩家執行環境。原校外戰鬥與競賽等已封版範圍僅做公開接線定點回歸。

## 統一整合及公開驗收

現行實際可玩範圍：13挑戰核心、23版、40挑戰版×院，另Q兩院，共42題材；劇情測試入口另計。1R-A六族12版22題材、新三族3版6題材，皆保留各自規則、真UI成功和未成證據。整合單元測試98/98；原36組接線、共用基本74/74、A掛載323/323、A公開腳本地方操作108/108、B三視口110/110（18次逐題材有意義操作）均通過。各獨立試驗範圍與作者各自的次數不能相加當作同一測試類型。獨立九核心客觀規則A、代表美術/操作B，無未修C/D；使用者主觀、實體手機／Safari及聽感未驗。正式圖音素材新增0，生圖0次，使用既有合法場景及共用音效、玩法專屬程式繪製/SVG/CSS；研究證據截圖非正式美術資產。保護既有正式數值、戰鬥、競賽、故事及素材。

本機驗收後依統一契約從已讀回的確定main來源建置；初次稀疏檔案未含原研究索引，補齊相依後正式建置通過，未修改任何戰鬥或非授權程式，未重跑大型模擬。只完成一次實際Pages發布，不因後續文件補充重新部署。

### 實際公開驗收（2026-12-28 約21:45臺灣）

- 發布來源main：`c306599877eaaae34a84d628ed9c631563f10d22`；gh-pages：`811719a5ee4307cfbdfa2ccdb6fa49a65e0f930b`。公開 [關卡玩法工作室](https://franksky1207.github.io/wandao-stories/test/web/development-center/#interaction) 已實際載入同一來源。
- [建置證據](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1r/public/build.txt)：99個test檔（含清冊），加 .nojekyll 共100；公開目錄中98個清冊列檔的SHA-256逐一校驗，GitHub遠端ref、commit tree及全100路徑/ blob SHA與建置相同，[遠端證據](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1r/public/remote-readback.json)。未混入M11、研究、測試答案或退役participation模組；資源仍按需由完整來源SHA載入。正式圖音、戰鬥、競賽、世界與故事資料維持基準。
- [公開Chromium檢查JSON](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1r/public/browser.json)：196/196，0頁面JS錯、0HTTP載入錯，公開來源SHA符合。40個挑戰版×院皆實際掛載與guide/視口檢查；其中1R-A/B 28題材各自至少一次真UI規則狀態變動，Q兩院實際選答與解析，原四挑戰代表性實際動作/即時開始暫停；劇情操作及切換清理。其他五入口（戰鬥/特效/音訊/美術/競賽）實際可達。公開為直向模擬；桌機及橫向真Chrome視口本地已驗。未首次虛構全玩法、實體Safari、手機或使用者主觀趣味通過。
- 公開代表實際截圖（原尺寸轉WebP Q90）：[重心疊塔](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1r/public/C44-C44-1.webp)、[主動探碼](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1r/public/C57-C57-3.webp)、[影櫃巡探](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1r/public/C66-C66-1.webp)。

第1R四階段及公開驗收當時已完成並停止施工；其後已正式結案，原待外審及實玩狀態為歷史。後續資料證據提交main僅更新文件，不要求gh-pages追最新main。
