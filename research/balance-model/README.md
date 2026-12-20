# 跨系統數值整合｜重現說明

唯讀使用 GitHub main 基準 `a8d9ace4a62e58e83a2f7aabba92fb168a9d1dd6`。僅用 Node.js 20+ 及 Git 內建模組，沒有安裝、網路請求、遊戲程式、網站部署或權限變更。

```sh
node research/balance-model/run.mjs /tmp/wandao-balance-model --verify
```

程式直接透過 Git 讀取上方指定提交（請用保留該提交的完整 clone），不讀現行規劃。不同 Node/V8 版本可能有極小浮點尾數差異；請先比對輸入和輸出分類，再檢查是否有實質差異。

- `numeric-inputs.json`：本輪手工審查的數值候選，固定 ID；正式機制直接從源文件配對。
- `models.mjs`／`run.mjs`：校驗、研習有界搜尋、故事事件、放置、裝備精確DP＋抽樣、戰鬥事件、競賽演算、跨行為模型及輸出。
- `combat-candidates.json`：64 名稱、歸屬、原始機制、輪廓、各階及40件道具＋16非戰鬥。技能數值第一組根據原生序列包絡，第二組標基傷，兩者數值不可混用。
- `battle-results.json`：教學式距離／事件模型、勝率／時間／生存、配裝壓力與逐技探針。非遊戲實作；見研究報告的未模擬列表。
- `study-results.json`：技能逐階證書、下界與可行／精確標籤、共同亂數策略比較及聯合路線。
- `economy-results.json`：8習慣、成本與價位、放置、洗煉DP、製作解析；`arbitrage`是逐料檢查計數。
- `npc-summary.json`、`npc-core-a/b/c.json`及兩份`npc-sensitivity`：比例、權重、分布、固定基準和各成熟期。
- `integrated-results.json`、`players-summary.csv`：八類玩家三速度、四登入節奏及代表種子過程；活動的現實小時和遊戲週獨立。
- `audit.json`：正式數字、64/256/40及11料、事件終端探針、同種子戰鬥重播、詞綴抽樣檢查。

本目錄為歷史研究證據，包含已被新競賽模型取代的早期單對手實驗，不是正式規格或實測。報告四捨五入；CSV及JSON保留內部取值。

## 校內競賽

本次採 13 項、每週一項、13 週循環的研究設計。此節的新版競賽程式，和舊 `npc-*.json` 基準不同：舊資料是單對手、無固定每屆線性成長的歷史敏感度證據，不能把舊 75% 沿用為新參數。完整解讀及候選見[競賽章節](../../全系統數值平衡研究.md#校內競賽長期成長)。

重現（Node.js 20+，以完整 clone 鎖定研究開工時的封版配置）：

```sh
git show f138e0e94e893c2b523eb96d9ec991c210224c9e:研習數值系統研究.md > /tmp/wandao-contest-study.md
node research/balance-model/contest.mjs /tmp/wandao-contest-study.md /tmp/wandao-contests
cmp research/balance-model/contest-results.json /tmp/wandao-contests/contest-results.json
cmp research/balance-model/contest-careers.json /tmp/wandao-contests/contest-careers.json
cmp research/balance-model/contest-diagnostics.json /tmp/wandao-contests/contest-diagnostics.json
```

- [23 組參數與各分母統計](contest-results.json)：欄名在 `fields`，包括 11 策略、16 種子、9 個觀察週。
- [五筆完整逐週生涯與可讀節點](contest-careers.json)：保存 10,000 週結果序列、逐循環重點與代表回合，歷程為 g=34 的比較組，不能當成 g=18 的勝率。指令末尾加 `--detail` 可在暫存位置重建完整場次與 NPC 明細。
- [配對重播與研習里程碑](contest-diagnostics.json)：不參賽／刻意敗／正常出賽的反事實比較、回歸期間與十軸各門檻，不以技能階數直接給競賽加成。
