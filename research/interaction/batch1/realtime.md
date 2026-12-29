# 第1批即時高風險原型：C08 ＋ C17（歸屬第5批）
施工只含4個具名正式代表版本及相容兩院／核心；非正式關卡配置，測資不進故事、存檔或收藏。第5批可直接承接這些核心、原型資料、顯示及驗收，不重新製作；仍須完成其他適用院、未覆蓋版本及逐關實際可玩性。

|核心／版本|正式來源與題材|本次實證差異|未完成責任|
|---|---|---|---|
|C08-1 鄰線過渡|15記憶學院15C28，塔腳冰車凳腳；第14批來源L441–442|完全沿用6拍封道及 M,L,M,R,R,R；第2拍左、第4拍右，第三拍先過渡|其他院別與雙格車架占位變體未施工|
|C08-2 自由切線與收集|05大地學院05C11，石幕缺口岩片；來源L412|完全沿用7拍安全／岩片資料；任線直選，◇△各≥3，安全但缺標記不過；合法見證◇4△3|其餘院、原稿不同標記／事件待配置|
|C17-1 側縫背面連撞|17心靈學院HC19「浪珠拆掉假碼頭」；來源L405|8塊木磚留側縫，4球；實際上方背面連撞；第一回板前7磚，回球擊點清末磚|其餘自然適用院及具體正式配置未施工|
|C17-2 分區轉場回球|12植物學院，第14批C17-2自然延伸「蝴蝶結市場」水平球桌、棗木遊具，不做真地面傾斜|左右6紙磚島及中央寬回球區，擊點改反射與轉區；不只改色，確實左右磚消除|心靈HC20/21原稿及其他院別細化|

C08-3「任線純存活」未實作；後續第5批補齊。C08所有波次為合法隔離測資，固定2秒/拍是原型可見參數，不裁決其他具體關卡。C08時序先按當前有效時鐘更新，首個合法輸入鎖定本拍；無效鄰線不消耗、重複不計、漏按留線。0.18秒/鄰線連續切換，命中時依實際占位帶而非終點瞬移，交會判定每拍一次；收集只在無撞且相符合位置取得。金框對應占位帶，紅×、文字、符號皆不依色音辨識。無額外提示或降難。公開前方預告及下一拍封道均凍結時遮蔽，不可暫停查看。

C17的有限球、初始固定方向、水平底板位置與寬度皆公開。固定120Hz；手指與滑鼠共享座標、限速及狀態；等待可先定位、發球後底板每秒最遠1100邏輯px。掃掠圓與AABB使用實際平面接觸與圓角二次式，不用擴張方框假撞；同刻候選收集，磚ID原子去重，再固定法線反射。移動板位置依同一時間計算、擊點映射±60度與保底小水平分量；極切線垂直方向保有0.18相對速度之可公開桌面球規則。透明回球通道及顯示牆接觸線與規則相符。固定4球、免費原局重試、不限時；有限球清全部磚為成功，真失球消耗一球，球數耗盡失敗。無自動清磚。C17-2末磚離線見證有7個偏移候選能命中，非唯一精密擊點；這是候選點數，不等真人成功率。

## 可重用責任
- `src/interaction/challenge/batch1-realtime.mjs`：兩個獨立核心規則、固定時步 clock 原語、連續接觸與合法事件；Canvas繪圖只讀狀態。使用共同工作室 mount 契約、onResult唯一事件、onReset通知宿主清上一局音訊／結果、dispose取消rAF及所有監聽 / ResizeObserver。M00、M01、M02、M05、M07、M10按實際責任抽出；M11僅存在tools/，不得發布玩家端。
- 瀏覽器滑鼠、單指點按與拖曳、可聚焦鍵盤備援；按鈕靜止原生 primary pointerup與相容click去重，避免CDP／瀏覽器拖曳後未合成click的問題。560px／窄直式及橫式雙欄呈現；暫停/背景signal遮蔽盤面/預告/選擇且凍結clock。實機Safari留待真機驗收。
- 0次生圖、0新音檔；精緻桌面風格程式藝術：冷藍冰車輪、木凳腳、石幕岩片符記、雙島葉紋紙磚、木釘碼頭、實際回球/磚碎短粒子、亮珠與有限移動。以共用音效 success／failure／interaction／error 觸發，靜音不阻斷。未進主音效系統修改，沒有外部音樂取用。

## 實證
- `node --test tests/interaction/realtime.test.mjs`：12/12通過。合法/非法首按、去重、漏按、遲移撞擊、收集配額、精確掃掠圓角、同刻雙磚一次、移動底板限速/反射差異、真失球、固定時步30/60/144fps一致、完整回球重放與凍結。
- `node tools/interaction/realtime-witness.mjs`：[完整M11合法見證](evidence/realtime-witness.json)。C17-1 1283tick（含60tick等待，8磚、背面6，4球無損）；C17-2 1520tick（含60tick等待，6磚、4球無損，左右轉場）。離線見證不隨瀏覽器部署。
- `node tests/interaction/realtime.browser.cjs`（Playwright + Chromium）：[實際瀏覽器証據](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1/evidence/realtime-browser.json)。真Chromium桌機1366×900滑鼠、手機390×844原生單指觸控、844×390橫式觸控。兩款共4代表版本皆實際操作勝；C08-1／2固定1440／1680tick；C17實際滑鼠及觸控發球、底板回球、真移板及清磚，桌機另真失球後剩3、免費重試4。觸控拖曳target180，重試回240、待發球。桌機＋直式盤面分別555×450.94、356×289.25，橫式366.53×297.8；無水平溢出。Landscape背景隱藏signal模擬（非真裝置背景測試），凍結/遮蔽/恢復；退出dispose、0 JS/HTTP錯誤。
- 修正：早期暫停只遮盤面未遮預告，已遮蔽預告及占位選擇；直式真CDP單指拖曳後某次按鈕未合成click，已加primary release與compat click去重，最終直式拖曳/重試/回球、橫式驗收通過。最後對齊牆線與占位帶及onReset不改權威規則。證據照片用現有實際瀏覽器輸出轉WebP（非生圖）。
- 桌機：[C08](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1/evidence/realtime-desktop-lane-memory.webp)／[C17](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1/evidence/realtime-desktop-brick-harbor.webp)；直式：[C08](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1/evidence/realtime-portrait-lane-earth.webp)／[C17](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1/evidence/realtime-portrait-brick-market.webp)；橫式：[C08](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1/evidence/realtime-landscape-lane.webp)／[C17](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1/evidence/realtime-landscape-brick.webp)。暫停遮蔽另有原型截圖。
- 個別工作線自檢：C08技術A、代表視覺B、操作B；C17技術A、代表視覺B、操作B。原型程式藝術與動態粒子具質感但尚非所有版本/院的正式量產美術，也未取得真人趣味、真機Safari、長時間實機公平／完整主觀聽感。獨立整合評級由主協調者另外紀錄；不以內部自檢冒充獨立複核。
