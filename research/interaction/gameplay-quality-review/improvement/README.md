# 全校玩法設計品質改善工程｜P1～P3、L6歷史施工與正式結案承接
承接研究 0cf01f3c4088d1cb22b5a33acbb21706b341037c；使用者臺灣2026-12-29 08:45:51正式授權。P1 41b924f8cf44e62ae89e3025d227d58865d284b2、P2 e5556a8db79195b1739d0988ba914a2a45811f2c 已提交遠端；P3當時集中保存；該次六L4未授權、不改規則。現已併入[全校品質工程正式結案](../final-quality/README.md)；P4全部完成裁決（兩修改、四保留），下列為當時證據。第10、11批及2,400正式關卡量產不開始。

- [完整逐候選追蹤](tracking.json)：110項原候選，L1 23實作／5有理保留、L2 54實作、L4 6保留裁決、L6 22統整；四L3為替代／適配，不重複算缺陷。
- [P1](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/gameplay-quality-review/improvement/p1-worker/README.md)：三消四盤從最短1手→3/3/2/2手，首手合法13/26/13/21中可勝2/2/8/14；補件欄頭物件圖示、固定拼塊/落塊及流量批次、光區。
- [P2-A](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/gameplay-quality-review/improvement/p2-a/README.md)、[P2-B](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/gameplay-quality-review/improvement/p2-b/README.md)、[P2-C](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/gameplay-quality-review/improvement/p2-c/README.md)、[共用契約](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/gameplay-quality-review/improvement/p2-coordinator/README.md)：真狀態、目標、支承、時序、選定操作投影；不搜尋最佳操作、不供解。C32手機光線局部重疊在P3一併修正。
- [P3前四配置](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/gameplay-quality-review/improvement/p3-worker/README.md)、[製程及柔面](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/gameplay-quality-review/improvement/p3-a/README.md)、[投影](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/gameplay-quality-review/improvement/p3-b/README.md)、[載荷及封域](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/gameplay-quality-review/improvement/p3-c/README.md)、[代表盤深化](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/gameplay-quality-review/improvement/p3-d/README.md)。保留合理入門與原規則，28具名代表配置變更；見[直接影響範圍](scope.json)：79直接操作資訊題材與28改配置題材去重為35核心／55版／96題材。相依範圍另做必要回歸；不把L6保留入門等同改盤。
- [L6逐案](L6-mapping.md)已整合至正式內容創作與驗收規範。
- [P4部分定點研究](p4-a/README.md)及P3-b/c文件。未改同拍次序、相機規則、邊界、雙光通道、等待或投影正式規則。
- [整合定點單元](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/gameplay-quality-review/improvement/integrated-unit.txt)：498/498；[原匯出函式比較](authority-compare.json)：P1/P2的439原公開函式一致；P3 C44依法改為讀公開配置槽位（原三槽不為正式規則限制）與同義提示更新，載荷物理及成功判定不變。其餘規則匯出函式不變。
- 正式名冊、資產、音圖與既有戰鬥/競賽系統均未改。沒有AI生圖、新音效、新正式圖片、程式以既有圖元及真實狀態繪製新增資訊。

獨立複核與公開發布完成後更新本報告；純文件驗收不另部署。

## 獨立複核與改善後設計評級

與施工者分離交叉驗收。對96組直接改善題材及相關同版依賴，重用現有具名權威合法勝證並在新版以單元／M11重放、正常入口真實操作、合理失敗及重試交叉核對。不以所有單測的數字宣稱已全部由AI或真人盲玩通關。獨立驗收者在接觸新盤前不先看新版見證；曾研究舊核心，不冒稱人生首次接觸；先正常操作後讀判定。各線有重疊，禁止直接相加為不同題材覆蓋率。

- [P2-A/新增符號](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/gameplay-quality-review/improvement/independent/mech1/README.md)：P2 23/23、P3-A 22/22、129/129相關權威測試；C30/C39增加✓／○，4/4觸控核對。
- [P1及其他P3](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/gameplay-quality-review/improvement/independent/mech2/README.md)：40組正常入口，194/194權威單測，12項前後枚舉逐位元獨立重現。精細瞄準、移動平台、短期光區預測不是完整安全路徑，保留操作體驗B。
- [P2-C及載荷、封域](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/gameplay-quality-review/improvement/independent/mech3/README.md)：114/114、38/38定點；新五槽、雙房實際多解與合理失敗。
- [P2-B](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/gameplay-quality-review/improvement/independent/player1/README.md)：20組題材28/28實操、98/98權威；發現C67手機直向選格錯位，定點修正後3視口×4題材×4次共48/48，原錯例三視座標一致。技術A、操作理解B。
- [P1供件及L6全量追蹤](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/gameplay-quality-review/improvement/independent/player2/README.md)：C22/C24/C07六新盤均完整UI成功，另合法錯誤策略真敗；31版原B及22項L6逐案讀回無缺。M11隔離正常。
- [獨立一般玩家視角](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/gameplay-quality-review/improvement/independent/player3/README.md)：P1 11組、P2 23組、P3 7組實際正常操作（各線重疊），保留實際失敗與未全勝，不把AI冒稱真人。
- 原C32狹視口射線目標與當前重疊、C44五槽半格標籤與C67觸控高亮均已定點修正；最後獨立複驗。顏色狀態加符號而非只靠色覺。仍保留手機長面板適度捲動、精細角度與時機、光區有限取樣、真機Safari及真人主觀限制。

|層級|原研究A/B/C/D|本次工程後設計複評A/B/C/D|
|---|---|---|
|核心70|51/7/12/0|67/2/1/0|
|版本158|90/31/37/0|136/21/1/0|
|題材310|185/55/70/0|261/47/2/0|

[核心逐列](after-cores.tsv)、[版本逐列](after-versions.tsv)、[題材逐列](after-pairs.tsv)、[統計](after-statistics.json)。本次是針對確認問題與修改證據的主協調複評，未直接修改的題材承接舊研究評級，既有B量產配置候選保留，不為全A拔高；合理入門的單一B題材不等同整個版本或核心缺陷。規則理解仍較重且可透過未來代表配置分階的版本保守列B。C只保留C52-2兩題材（固定5秒驗貨、等待負擔未授權L4）；核心級C是C52跨版的局部問題，**非核心重構**。工程／客觀合法性驗收與視覺、操作體驗分開，真人最終體驗及實體手機／Safari仍待使用者。沒有新D或已授權範圍內未修重大缺陷。

### P4六候選歷史建議（當次不執行；現行裁決見最終結案）

|候選|建議|理由|
|---|---|---|
|Q035 C31-4|B 部分改善，待實玩|同拍順序／原件期限是真約束，預定時間軸已直觀化；機制獨審建議B、玩家抽樣A，保守待裁決。|
|Q038 C32-2|B 部分改善，待實玩|六射線當前／目標與三機庫存真對照、手機修妥；三機共享資源36組獨立達標僅3組整體合法，保留策略，玩家抽樣A／機制B。|
|Q044 C39-3|B 部分改善，待實玩|三分層／逐項狀態真顯示，部分原盤條件相對冗餘但非一般定理；仍有進階理解負擔。|
|Q049 C41-1|B 部分改善，待實玩|兩題249合法層序各3或4解、雙通道真策略，現在/目標及逐層可見；玩家一案真勝，機制仍建議真人裁決。|
|Q073 C52-2|C 仍明顯，保留候選|真見證至少15/20秒、3/4有效送件；時間軸只能改善資訊，不能消除固定等待。另研究預排／逐件推進，維持一台及時間期限，未授權不改。|
|Q105 C67-2|B 部分改善，待實玩|原錨冗餘，新進階盤雙錨各有真約束、4→3→2解；三視同步錯位已定點修正，保留小盤入門及高階策略。|

### 使用者建議實玩清單（不必重玩310題）
1. C03-1:07及C03-2:21：真多手決策及可見欄頭有限補件。
2. C07-2:27、C24-1:05：下一塊、完整有限供件與跨組規劃；C22-2:09看固定剩餘批次。
3. C32-2:40及C41-1:40：新光線、色與底光對照，先依盤面操作，而非只閱讀長文。
4. C67-2:23及27：小盤入門對比雙錨進階；手機手指選格與三視藍框。
5. C14-1:22、C19-1:06、C44-2:20：合理挑戰增加與不同策略／失敗；C69-2:27及20對照低壓雙房及進階三房。
6. C52-2:21：確認玩家是否仍覺得固定等待過多，決定是否授權P4；本次未變更。

## 當時統一發布與公開驗收（本階段已正式結案）

- 正式建置來源 main 0d40e82f26507322f4219cbfe22776c56d8276ca，gh-pages 6203af495dead99f9d5b2307fc750a9ac63108c3。依原 CONTEST 發布白名單從乾淨完整來源製作139個test檔（含清冊自身），37個更新檔只在/test/，原其餘頁面範圍不變；Git tree與遠端讀回一致。
- [發布清冊逐檔HTTP讀回](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/gameplay-quality-review/improvement/public/manifest-readback.json)：138/138實際SHA256及大小完全相同，合計10,010,613 bytes；清冊自身也比對且來源SHA相符；無研究、答案、M11或測試程式發布。
- [公開工作室](https://franksky1207.github.io/wandao-stories/test/web/development-center/?v=0d40e82f26507322f4219cbfe22776c56d8276ca#interaction) 來源切換已實際確認。[全量可達檢查](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/gameplay-quality-review/improvement/public/all.json) 310/310，問答兩院真開始與作答、劇情推進，既有特效、音訊、戰鬥、美術資料館及競賽入口均正常、離開清理；HTML/JS/HTTP例外0。這是**全量可達**而不是重玩310題材。
- [P1公開定點](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/gameplay-quality-review/improvement/public/p1-browser.json) 桌機16／直7／橫7共30/30，三消四盤實際合法成功、下一件／後組／光區及排序預告；[P2/P3公開焦點](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/gameplay-quality-review/improvement/public/focused-browser.json) 3視口各5案共15/15，C32三機光線、C41實際疊片、C67真選格、C44五槽選取（桌機真成功）、C69雙房成功。無JS、HTTP例外／witness請求；三類視口為Chromium真瀏覽器模擬，非手機實體或Safari。
- [保護資料證據](public/protection.json)：70/158/310 全數保留，權威名冊Git blob不變；正式圖音資產、既有校外對戰及校內競賽、世界與故事資料的基準至建置來源差異0。新增質量圖示及箭頭為程式內SVG/DOM/CSS，不占AI生圖次數；新增正式圖片0、音效0、BGM0、獨立動畫資產0。
- 本次正式建置後的公開證據及文件僅提交main。不再重部署追同步SHA。

### 耗時（臺灣時區）
08:45:51正式授權開始；P1遠端確認08:52:46，區段6分55秒；P2遠端確認08:56:50，區段4分04秒；P3與L6遠端確認09:04:12，區段7分22秒；獨立複核與整合提交、建置及發布接續；09:10:05公開頁面讀回新來源，09:11:47前公開逐檔及操作全部完成（從授權計25分56秒）。多條工作線重疊，區段為主線檢查點的實際牆鐘時間、不加總各代理工作時數；最後純文件提交與遠端讀回另有短時間。當時完成後停止等候外審；後續最終品質工程已獲外審A與使用者實玩正式結案。
