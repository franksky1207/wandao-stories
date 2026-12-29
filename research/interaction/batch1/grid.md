# 第1批｜C14 燈陣翻轉／C05 旋轉管路代表原型

狀態：隔離代表原型及指定合法測資實作，待統一獨立複核及工作室公開驗收；不代表全部自然適用學院、候選原稿或正式故事完成。遵循第14批正式玩法庫、第15批 E15/R05、E06/R04（M00、M01、M02、M03；M11 開發期離線）及第0批共用 session。未新增正式關卡、故事、獎勵或玩家資料，未生圖；全部圖形為依語義設計的 CSS/SVG。

## 已實作正式玩法及版本

|版本|代表學院、原稿錨點|實質規則與盤面差異|公開操作／客觀完成|
|---|---|---|---|
|C14-1 基礎異目標|22 魔法學院 22C04 老銅棚苞石；39 遺物學院 39C12 空碟坪展扣|3×3 全有效；前者全暗、後者公開非全暗且中央相消|點格翻自己及有效正交鄰，與全部公開目標位元相等|
|C14-2 鎖與洞拓撲|24 異界學院 24C04 真沒有的那一格；11 生態學院 11C13 留一盞燈給滷味店|前者左上真缺格及中央鎖；後者全部存在但中央鎖，雙點翻轉保留作用|真缺格無位元、不能點亦不傳翻；鎖是存在的位元、不能直接點但會受鄰翻|
|C05-1 一網含支路|04 空間學院 04C05 木球繞回老板面前；35 表演學院 35C07 招牌和門接在一起|前者主路＋封裝方環＋兩固定管；後者九格蛇路、無固定管|單向點格旋轉90°，所有有效通路連入源端且每個指定端口接通、零漏；孤立零漏環仍不算|
|C05-2 獨立雙網/立交|05 大地學院 05C09 兩組不同的托石接點；31 經濟學院 C08 餘值微光與通匯流雙線不混|前者同層雙網、近鄰可能誤接、缺格；後者兩個雙護欄跨橋、獨立上下通路、旋格改通路朝向|兩源各接自己受端、各通路恰可由一源抵達、同層端口匹配、無漏、無混流|

- 直接承接原稿文字具體盤面（22/39/24/11、04/35/05），經濟 C08 原稿只有高風險機制描述，所以本原型反構5×5雙橋測資，非正式原稿關卡。個別原稿提議限步者，本批未將其候選門檻擅自升為正式條件；正式1,200挑戰盤的逐項設計及驗證留後續批次；目前隔離盤無時間、步數限制。
- C14 內部值以 null 表示真缺格，另外維持 locked 索引集合；XOR 操作不受動畫、色相或點擊速度影響。C05 以格內獨立 channel 為圖節點，方向、層級、實端口和固定件分開；只有匹配方向且同層的真端口連接，不把同一物理格視為四通，亦不把幾何相鄰視為連通。
- 遊戲使用第0批 session 對局隔離、失焦和背景遮蔽、自主暫停、同盤免費重置及退出清理。狀態達標即唯一成功，不靠動畫。「選錯」只改盤、可繼續修正；無新增失敗門檻。提示只呈現公開目標、已接通狀態、漏端、混流、固定/缺格等合法可見資訊；不傳送 M11 見證或推薦下一步。
- SVG/CSS 依院題材差異：苞石晶體、遺物展扣、異界裂片、生態葉燈，各有不同形狀與明暗文字；銅件／舞台木色／石肋／通匯流管面；雙網以圓／菱印與實／虛線冗餘辨識，雙立交用跨橋護欄遮擋下層，紅色×圈顯漏。手機直式燈陣保留同畫面公開目標，管格使用滿寬；鍵盤 tab/enter、單指點按、滑鼠共用 button。共用音訊一次操作提示、一次成功音，靜音不影響判定。

## 離線及定點驗證

- [M11 見證](../../../tools/interaction/grid-witness.mjs)：四個燈陣由可點集合窮舉 XOR 可達性（小盤上限20操作格，正式大盤後續 GF(2) 工具）。四管路採合法反構方向的旋轉序列，不宣稱最短或唯一；回放前未成功、回放後全部通過。所有見證留開發工具，發布只帶 runtime。
- [10個定點測試](../../../tests/interaction/grid.test.mjs)：10/10，8/8見證；正交與雙翻、鎖／洞、非全暗、固定件、孤立零漏環、混流、雙層分離及錯受端、暫停拒絕輸入/同盤重置/真判定。
- [瀏覽器實測 JSON](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1/evidence/grid-browser.json) 與 [重現腳本](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1/evidence/grid-browser.cjs)：Chromium 實際操作獨立元件入口，8個桌機學院，C14-2異界與C05-2經濟各增加直式390×844和橫式844×390，合計12/12成功。全程用實際點擊或觸控 tap，非直接呼叫判定函數；每局另測暫停屏蔽、同盤重置、成功只通報一次、失焦事件鈎子、恢復及退出清理。無JS例外、無橫向溢出。視口測量詳JSON。

|代表畫面|桌機盤面|手機直式盤面|手機橫式盤面|
|---|---|---|---|
|C14-2 異界|550×550|250×250（同列公開目標，單格77px）|350×350|
|C05-2 經濟|550×550|358×358（單格68px）|350×350|
|兩族所有桌機主題|550×550或550×442|高風險另見上列|高風險另見上列|

實測見證操作次數（依序重放，達標即結算、不是最優比較）：四燈盤各2；空間16、表演8、大地22、經濟17。後兩者在原反構序列結束前因對稱件等價已達合法成功，因此立即獨立判定並停止操作。

實際畫面： [魔法](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1/evidence/grid-C14-1-22-1366.webp)、[遺物](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1/evidence/grid-C14-1-39-1366.webp)、[異界](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1/evidence/grid-C14-2-24-1366.webp)、[生態](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1/evidence/grid-C14-2-11-1366.webp)、[空間](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1/evidence/grid-C05-1-04-1366.webp)、[表演](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1/evidence/grid-C05-1-35-1366.webp)、[大地](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1/evidence/grid-C05-2-05-1366.webp)、[經濟](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1/evidence/grid-C05-2-31-1366.webp)；[異界直式](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1/evidence/grid-C14-2-24-390.webp)、[異界橫式](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1/evidence/grid-C14-2-24-844.webp)、[經濟直式](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1/evidence/grid-C05-2-31-390.webp)、[經濟橫式](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1/evidence/grid-C05-2-31-844.webp)；[異界成功](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1/evidence/grid-C14-2-24-success.webp)、[經濟成功](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1/evidence/grid-C05-2-31-success.webp)。

重現：專案根執行 `node --test tests/interaction/grid.test.mjs`、`node tools/interaction/grid-witness.mjs`；另安裝／指定 Playwright 後執行 `PLAYWRIGHT_PATH=/path/to/playwright CHROMIUM_PATH=/path/to/chromium node research/interaction/batch1/evidence/grid-browser.cjs`（可省略環境參數採 npm 預設）。畫面是隔離元件瀏覽器實測，不冒充整體公開工作室或實體手機/Safari。背景模擬視窗失焦／恢復派發真瀏覽器事件，尚非實體切換應用。趣味、學院全量自然配置及大盤生成品質仍須後續完整版本批與使用者裁決。
