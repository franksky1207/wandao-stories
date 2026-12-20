# 跨系統數值整合 V2.0｜重現說明

唯讀使用 GitHub main 基準 `a8d9ace4a62e58e83a2f7aabba92fb168a9d1dd6`。僅用 Node.js 18+ 內建模組，沒有安裝、網路請求、遊戲程式、網站部署或權限變更。

```sh
node research/balance-v2/run.mjs . /tmp/wandao-balance-v2 --verify
```

若正式來源更新，將基準提交的三個指定 Markdown 以原始檔名另存同一暫存目錄，把指令的 `.` 改成該目錄。預計研究程式會花一段時間，請勿用玩遊戲所需時間解讀。可檢查不同V8版本浮點函式的尾位差異；可查核的主要項目是固定種子、表格計數、勝負／標準統計及解析量。若程式報不一致，先查基準與執行環境，不將新來源覆寫舊研究。

- `numeric-inputs.json`：本輪手工審查的數值候選，固定 ID；正式機制直接從源文件配對。
- `models.mjs`／`run.mjs`：校驗、研習有界搜尋、故事事件、放置、裝備精確DP＋抽樣、戰鬥事件、競賽演算、跨行為模型及輸出。
- `combat-candidates.json`：64 名稱、歸屬、原始機制、輪廓、各階及40件道具＋16非戰鬥。技能數值第一組根據原生序列包絡，第二組標基傷，兩者數值不可混用。
- `battle-results.json`：教學式距離／事件模型、勝率／時間／生存、配裝壓力與逐技探針。非遊戲實作；見研究報告的未模擬列表。
- `study-results.json`：技能逐階證書、下界與可行／精確標籤、共同亂數策略比較及聯合路線。
- `economy-results.json`：8習慣、成本與價位、放置、洗煉DP、製作解析；`arbitrage`是逐料檢查計數。
- `npc-summary.json`、`npc-core-a/b/c.json`及兩份`npc-sensitivity`：比例、權重、分布、固定基準和各成熟期。
- `integrated-results.json`、`players-summary.csv`：八類玩家三速度、四登入節奏及代表種子過程；活動的現實小時和遊戲週獨立。
- `audit.json`：正式數字、64/256/40及11料、事件終端探針、同種子戰鬥重播、詞綴抽樣檢查。

本輪不修改正式規劃、能力與研習表，不覆寫 V1、沒有遊戲實測。報告四捨五入；CSV及JSON保留內部取值。
