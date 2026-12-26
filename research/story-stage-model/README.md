# 故事關卡配置模型｜歷史算例重現方式

**命名歷史說明（第六階段）：**本研究保留當時名稱及原始評級、創作與驗收證據；現行名稱以[第六階段正式對照](../art/全校480項命名優化暨世界觀美術相容性研究.md)及各配置索引為準，不以此歷史稱呼覆蓋新正式名稱。美術圖、設計及評級不變。

**2026-12-24：七大操作模式強制配置及配額已正式退役。** 以下輸入提交、模型、結果、程式和重現步驟是歷史研究，不得將play欄、七類配額或覆蓋要求當作新正式配置。既定路線與四類數量仍有效；家族及實質版本配置研究見第14批。

相關報告：[故事關卡配置模型研究](../../故事關卡配置模型研究.md)。只讀正式封版來源，結果只放這個研究目錄。Node.js 24、Git，無安裝依賴及外部服務。須用包含輸入提交 `fac9f318d6e4b0206cc7d51cdea7377ae087019a` 的 Git 複本；即使 main 後續改文件，本次也只讀固定來源。

由儲存庫根目錄執行：

```sh
d=research/story-stage-model
tmp=$(mktemp -d)
node --test "$d/verify.test.mjs"
node "$d/generate.mjs" "$tmp"
node "$d/verify.mjs" "$tmp/recommendation.json"
diff -r "$d/results" "$tmp"
# 單獨重現配對組，不重寫已提交的九組比較檔：
one=$(mktemp -d)
node "$d/generate.mjs" "$one" comprehensive 20261221
cmp "$tmp/recommendation.json" "$one/recommendation.json"
```

- `source.mjs`：按固定提交讀取第一／第二技能與道具、正式院名冊及封版排序。正式故事 ID 尚未核發，使用映射至同院席次及正式能力 ID 的研究別名。
- `types.mjs`：精確最大流和保配額矩形交換；`play.mjs`：精確分配及同院同類玩法交換；`metrics.mjs`：逐故事、同院配對、分類連段及所有 5／10 關窗口統計。
- `results/recommendation.json`：完整 4,800 筆。 `stage` 為 1～40；`academy` 是所屬院，`visit` 是該關被訪院，皆保留兩位數字串；`abilityId` 是封版能力／道具 ID，`opening`／`ending` 是布林。
- `type` 按 0 劇情、1 參與、2 非問答挑戰、3 問答。 `play` 中 0–6 順序為行動選擇、場景探索、直接操作、物品使用、組合創造、排列配置、參數調整；劇情及問答為 `null`，不是第八個主玩法。CSV 使用中文字標、UTF-8 BOM，試算表若把院號欄視為數字會吃掉前導零；以 JSON 為機器讀取來源。
- `by-academy.json` 按**被訪院**統計，`by-story.json` 含每故事及全域窗口，`comparison.json` 含九組的驗證、指標與選樣順序；`review-windows.csv` 是依明載軟閾值列出所有符合標記的區段，**不是驗收失敗**。
