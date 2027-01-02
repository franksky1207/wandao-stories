# U3 C｜故事、問答、挑戰及正式創作承載深化

基準 main `e392cd96de043f801d12268c4b0cd412b7be86cf`；U2外部A／使用者九批裁決已進入U3。此處只保存隔離研究實作、既有樣本及畫面；正式題庫、NPC、劇情、紀事篇章、任務、正式程式、資產、玩家存檔均未新增／改動。C線的可施工建議待主協調者整合U4，不以原型當正式完成。

- [內容作者、Q時鐘、圖文、全40院品質與正式300×40驗收](authoring-and-quiz.md)
- [AVG有限演出、分支及U4接線](narrative.md)
- [瀏覽器實際證據](evidence/browser-results.json)／[資料與獨立正解驗證](evidence/contract-results.json)／[固定順序獨立稽核](evidence/order-audit.json)／[AVG額外跨院場景及故障回歸](evidence/story-extra-results.json)

## U3新增的實證及推薦

|問題|本輪新實證|U4具體推薦，不重新裁決已定規則|
|---|---|---|
|完整顯示始計10秒、四選一|真原共享Q reducer＋隔離session一行guard，六視口×7圖文型態=42/42真正點答；真完整10題9對1逾時一次，仍9/10成功；850ms圖片延遲時隱藏全題、禁用並保持10000ms；資源故障、離開及明確blur政策事件皆作廢。|正式在session單一時鐘增加內部ready gate，題序／會話／活動世代；不另建時計，不新增預讀。圖像、字型及全部四項同時可讀才露出；載入失敗安全返回/免費另抽。|
|手機閱讀與真正內容完整|第一輪窄320px header intrinsic width使7/42被公平gate拒載；縮減header並明確grid minmax後42/42。第二輪放大分數、圖表標籤、圖片選項，原樣42/42維持。惡意長文既有題重複壓力試樣四個手機／短橫視口拒載、兩個桌機仍呈現。|固定10秒無伸縮；不能顯示全題的作者稿直接退回，桌機合格不能代替手機。候選最低答鈕44 CSS px；圖文不水平滑、不任意裁切，簡單公式實際原生MathML。|
|選項順序、唯一正解、重複／來源|28個accept/reject邊界測試、12原數學題獨立求值正解相符；四選項24排列每位置6次；抽象300身份10,000次抽10均不同、不產正式題。固定子集抽象偏差模型、舊天文來源核對。|穩定optionID、自然順序例外維持，固定A/B/C/D報表單獨審查，資料v2帶作者來源、獨立證明、干擾模型與近重複人工檢查。|
|AVG同一支點切景、局部選擇、人物進退|真共享story-scene-view、合法現有場景與NPC素材：六視口七條完整分支流程（390兩分支）、不同本地反應共合一次終局；普通退場為移除立繪、進場短淡入可取消；另跨院「呈現」與必要NPC圖錯誤重試／環景備援3類回歸。|保留入口場景的真位置，演出背景與角色ID可依節拍變換；有限平坦choice反應匯到同一下一段，不做通用引擎、script、多表情資產或情緒BGM。|
|Q/C/N/B作者、紀事|既有D03正式共享隔離合法流程、U2原挑戰操作證據直接承接；新有限Q/N validator、跨院節拍、原題重試／終局及紀事雙索引的四狀態投影。|現有 `tools/tasks/authoring.mjs` 增量內容／圖文驗證與隔離預覽，正式內容由E另行裁決創作，不把作者工具變公開試玩入口。篇章一ID/一正文、跨院/類型目次雙索引，已結案書本reader不重做。|

六視口皆為Chromium headless 真原型畫面，不是實機Safari、真實玩家作答/視覺喜好或正式接線結算；圖文樣本只是原隔離資料及顯示壓力，不是正式題。候選時鐘記錄範例（最後一輪）：10023.7ms到review；850ms故障注入圖延遲實際就緒約1188ms，時鐘仍10000；切換390直向→844橫向保留同一session、10000→9899.3ms，不重計。原像素呈現完成不是硬體光子測試。無正式帳戶／資源寫入，UI 額度／音量／全螢幕沿研究佔位。E線音訊owner及正式交易仍需U4定點雙向回歸。

## 適用畫面（實際輸出，非美術量產）

|情境|實際畫面|
|---|---|
|320窄手機混合圖文、390分數|[320](evidence/Q-320-6.jpg)／[390](evidence/Q-390-2.jpg)|
|短橫向圖表／圖像|[844](evidence/Q-844-4.jpg)／[1024](evidence/Q-1024-5.jpg)|
|1440桌機比例幾何|[1440](evidence/Q-1440-0.jpg)|
|同選擇兩種局部反應|[先看](evidence/N-390-choice-0.jpg)／[直接去](evidence/N-390-choice-1.jpg)|
|匯合後的真背景切換／兩人變一人|[320](evidence/N-320-join.jpg)／[844](evidence/N-844-join.jpg)／[1440](evidence/N-1440-join.jpg)|
|跨院背景及其他人物仍同一N演出，非傳送|[390跨景](evidence/N-390-cross.jpg)|

## 重現
 
在任一可讀完整正式工作樹的隔離環境，設定 `WANDAO_ROOT=/path/to/wandao-stories`；使用本庫正式素材及源碼，無外部下載、安裝或寫正式程式。Node直接執行：

```sh
WANDAO_ROOT="$PWD" node research/u3/c/contract-test.mjs
node research/u3/c/order-audit.mjs
# 需具已有 Playwright/Chromium，由環境指定而非加入遊戲新依賴。
WANDAO_ROOT="$PWD" PLAYWRIGHT_MODULE="/path/to/playwright" CHROMIUM_EXECUTABLE="/path/to/chrome-headless-shell" node research/u3/c/browser-test.cjs
WANDAO_ROOT="$PWD" PLAYWRIGHT_MODULE="/path/to/playwright" CHROMIUM_EXECUTABLE="/path/to/chrome-headless-shell" node research/u3/c/story-extra.cjs
```

檔案 `prototype.html` + `block-view.mjs` + `content-contract.mjs` + `fixtures.mjs` + `ready-session.mjs` 是光在loopback隔離server掛載，server生成原session一行patch、從原正式工作樹讀素材；不要直接部署。前一輪故障證據精簡留[layout-v1-rejected.json](evidence/layout-v1-rejected.json)；最終只保留代表畫面與必要可重現結果，不重複存全部測試輸出。全部瀏覽器context已關閉。

關聯：A共用語意／視覺、B場景ID／人物及資料館、D任務戰鬥場景及真結果、E音訊與持久化。Q/C/N都延續探索音樂，必要合法提示音沿原資產，C線不新增曲庫或聲音權威。玩家回顧不重玩支點。U4才接正式介面和權威、E另授權創作。
