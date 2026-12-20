# 跨系統數值整合｜重現說明

現行入口：[200 關三候選](#三條-200-關密度曲線第八至十批補充)｜[先前全十批整合](#全十批整合現行研究)。下方舊批次保留為可重現的歷史比較，不套進現行正式公式。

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

前次「26／18／72%」及其他高難度組只供對照，不是現行建議。以下原始 6,384 條萬週研究證據原檔保留；本輪重校準採同一座標與養成基準，另以年度回饋及首冠時間檢查。

現行研究用四軸海選與三級 NPC，沒有其他參賽者或完整淘汰賽。正式流程和未定案候選參數分開；見[研究正文](../../全系統數值平衡研究.md#校內競賽長期成長)。單對手早期實驗 `npc-*.json` 保持歷史用途，前一個七名 NPC 模型及輸出只在 [Git 歷史](https://github.com/franksky1207/wandao-stories/tree/983848fb9288a1a33e27cde41f1def078f1323c3/research/balance-model) 查閱。

由 repo 根目錄執行。臨場數值及生涯使用 Node.js 20+；40 院配置搜尋用 Python 3、NumPy、SciPy（線性／整數求解）。實際重跑環境 Node 24.24.0、NumPy 2.3.5、SciPy 1.17.0。請勿拿變更過的研習表驗證這批結果。

```sh
tmp=$(mktemp -d)
git show c5ccc1460ebd69b136bfa793e2c8aaaec1b5d316:研習數值系統研究.md > "$tmp/研習數值系統研究.md"
mkdir -p "$tmp/research/balance-model"
OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1 python3 research/balance-model/contest-portfolio.py "$tmp"
cmp research/balance-model/contest-portfolio.mjs "$tmp/research/balance-model/contest-portfolio.mjs"
cmp research/balance-model/contest-portfolio-results.json "$tmp/research/balance-model/contest-portfolio-results.json"
node research/balance-model/contest-noise.mjs > "$tmp/contest-noise.json"
cmp research/balance-model/contest-noise.json "$tmp/contest-noise.json"
node research/balance-model/contest.mjs --selftest
node research/balance-model/contest.mjs "$tmp/研習數值系統研究.md" "$tmp/play"
cmp research/balance-model/contest-results.json "$tmp/play/contest-results.json"
cmp research/balance-model/contest-careers.json "$tmp/play/contest-careers.json"
```

- [配置與研習成本](contest-portfolio-results.json)：三案合法配置、40 院覆蓋、Q=40 無大成功排程、LP 平均量尺、雙向轉移、專精與週序。正式排程未定。
- [臨場分布](contest-noise.json)：15 種幅度／分布的單場、三輪與混合對手機率；解析積分、對調及獨立抽樣檢查。
- [聯合模擬結果](contest-results.json)：`input` 記錄參數、策略、共同種子及樣本數，`digest` 是便覽，`evidence` 包含完整 `slices` 與 `diagnostics`，含分母、首次達成、逐週與長期曲線、同期對照。
- [代表生涯](contest-careers.json)：每種代表策略的逐週結果字串和原始數值、對手、三輪及門檻軌跡；範例為研究模擬，不是正式人物或競賽紀錄。完整階段明細只記入代表性抽樣週，逐週結果仍完整保存。

`evidence` 採 gzip + Base64 後直接放進同一份 JSON，避免在 repo 並存解壓前後兩套結果。可用任一檔案替換下方輸入：

```sh
node --input-type=module -e 'import {readFileSync} from "node:fs"; import {gunzipSync} from "node:zlib"; const data=JSON.parse(readFileSync(process.argv[1],"utf8")); process.stdout.write(gunzipSync(Buffer.from(data.evidence,"base64")));' research/balance-model/contest-results.json > "$tmp/contest-evidence.json"
```

### 難度重校準與年度回饋（歷史候選）

使用原四數值模型的研習路線、三級比賽、臨場與成長函式。前次的結果原檔不覆寫；本次三個候選、歷史對照、試算結果與各次搜尋的候選設定另存在同一研究目錄的[重校準資料](contest-recalibration-results.json)，不建立另外的報告或版本目錄。

```sh
tmp=$(mktemp -d)
git show 0d6a529e3c99b97d75ba995b636d0d7057ab6c45:研習數值系統研究.md > "$tmp/研習數值系統研究.md"
node research/balance-model/contest-recalibration.mjs --selftest
node research/balance-model/contest-recalibration.mjs "$tmp/研習數值系統研究.md" "$tmp/recalibration.json"
cmp research/balance-model/contest-recalibration-results.json "$tmp/recalibration.json"
```

各參數放在資料的 `input.configurations`，不同梯子的偏移係數在 `input.ladder`；`compact` 提供首冠、特定年度、獎勵及回歸的便覽。`evidence` 用上節同一條 Node 指令解壓縮，內含每策每年 0～52 冠次數分布、完整年度與 W10,000 的 16 週尾段、12 個累計點、階梯成長、固定年度及滑動窗口、完整代表生涯結果字串及細篩記錄。每個結果字元仍以 0 為缺席、1 為海選失敗、2 為八強止、3 為四強止、4 為亞軍、5 為冠軍。靜態獎勵換算不回流至任何決策或數值；材料分組順序只作候選環境。

### 第二批正式決議整合驗證

以下驗證的是 [bde2a94 的正式決議](https://github.com/franksky1207/wandao-stories/commit/bde2a94c78698608a5247421251d1fe51cc14593)，不是前次重校準候選，無搜尋或替代推薦。正式遊戲與規劃未修改；相關工程與用戶端畫面未實作。以 Node.js 20+（本次 24.24.0），在 repo 根目錄執行：

```sh
tmp=$(mktemp -d)
git show bde2a94c78698608a5247421251d1fe51cc14593:研習數值系統研究.md > "$tmp/研習.md"
git show bde2a94c78698608a5247421251d1fe51cc14593:遊戲玩法構想.md > "$tmp/規劃.md"
node --test research/balance-model/contest-final.test.mjs
node research/balance-model/contest-final.mjs "$tmp/研習.md" "$tmp/規劃.md" "$tmp/results.json" "$tmp/outcomes.json"
cmp research/balance-model/contest-final-results.json "$tmp/results.json"
cmp research/balance-model/contest-final-outcomes.json "$tmp/outcomes.json"
```

- [本輪統計、配對及樣本快照](contest-final-results.json)：包含正式種子、賽表、量尺、14 種策略的年度／尾段，11 個指定週點的十軸研習及 13 項門檻與三級上下界、自然與追趕分解、獎盃／原料／金錢所得。四種單次對照用同一批種子與固定行為；材料不回饋成績。
- [正式組逐週原始名次](contest-final-outcomes.json)：解壓後為 `{策略:{種子:"名次字元"}}`，每串是完整 10,000 週。字元依序 0 缺席、1 海選未過、2 八強、3 四強、4 亞軍、5 冠軍。收入、獎盃、等值 IV 時數及年度有冠可按正式週序從原始結果重算。
- 兩個檔案的 `evidence` 同上段以 gzip + Base64 裝入 JSON；統計檔內 `compact` 與 `paired` 可直接閱讀。研究模型的勝率、連霸及原始結果不是正式玩家存檔欄位。

## 第三批校外戰鬥架構與初始數值驗證

[研究正文](../../全系統數值平衡研究.md#第三批校外戰鬥架構與初始數值驗證)使用正式決議 `b7678bd3608947c74f3eafc2d8867182b79513e7`。重跑以暫存目錄還原原始決議的 `遊戲玩法構想.md`、封版技能、研習表及歷史候選，再加入本輪代理及執行器；不讀取後來定案的裝備規則。以下為 Node.js 24.24.0 的驗證方式。

```sh
tmp=$(mktemp -d)
node --test research/balance-model/battle-third.test.mjs research/balance-model/contest-final.test.mjs
mkdir -p "$tmp/pinned" "$tmp/pinned/research/balance-model"
base=b7678bd3608947c74f3eafc2d8867182b79513e7
for file in 遊戲玩法構想.md 學院能力規模研究.md 研習數值系統研究.md research/balance-model/combat-candidates.json research/balance-model/models.mjs; do
  git show "$base:$file" > "$tmp/pinned/$file"
done
cp research/balance-model/battle-third.mjs research/balance-model/battle-third-model.mjs "$tmp/pinned/research/balance-model/"
node "$tmp/pinned/research/balance-model/battle-third.mjs" "$tmp"
cmp research/balance-model/battle-third-results.json "$tmp/battle-third-results.json"
```

- [第三批研究結果](battle-third-results.json)：`jobs`、`variants`、`encounterOverrides` 是測試格與敵群組態；`configurations` 包含既有技能 ID、配裝、故事與研習達標見證。時鐘、敵人與玩家初值不可從結果重推為 200 關正式數字。
- `summary` 含各格的分母、勝敗、Wilson 95% 區間、各時段平均／中位／P10／P90 及極端種子；`pairs` 只比較共有的種子前綴；`speedProofs` 是同一邏輯時序的倍速重播，不是瀏覽器測試。
- `raw` 為依測試格與 `seeds` 順序儲存的數值陣列，欄名按 `fields`。有配對組，但不同事件數的打法不保證有相同的逐擊亂數。舊原始引擎未輸出的欄位保留 `null`；這些欄位不能直接作同欄新舊比較。
- `traces` 保留具代表性的完整事件、逐秒資料及未四捨五入數值。下方以 `raw`、`traces` 為輸入各執行一次解壓；它們都是 gzip + Base64，原始檔與解壓資料不必並存於 Git。

```sh
for field in raw traces; do
  node --input-type=module -e 'import {readFileSync} from "node:fs"; import {gunzipSync} from "node:zlib"; const d=JSON.parse(readFileSync(process.argv[1],"utf8")); process.stdout.write(gunzipSync(Buffer.from(d[process.argv[2]],"base64")));' research/balance-model/battle-third-results.json "$field" > "$tmp/battle-third-$field.json"
done
```

## 全十批整合（現行研究）

正文及邊界說明：[全系統數值平衡研究](../../全系統數值平衡研究.md)。以 `981ae82f43e8009b2af19a8cbc5e98c512d4145c` 的玩法、能力、研習三份文件為輸入。歷史研究仍可重跑，但不適用舊硬帽、數量累積及同刻敵先的規則。此目錄沒有正式遊戲程式。

以 Node.js 24.24.0 在包含本提交及基準的 checkout 根目錄操作。下列程式讀取正式 Markdown 的表或封版候選，輸出到暫存目錄，不改規劃；如 HEAD 的正式三份文件後來異動，先用原提交還原至隔離工作副本，不能把新輸入當作本輪重現。候選與原始證據各保留一份，沒有複製內容相同的競賽原始檔。

```sh
tmp=$(mktemp -d)
dir=research/balance-model
node --test "$dir"/contest-final.test.mjs "$dir"/battle-third.test.mjs \
  "$dir"/battle-integrated.test.mjs "$dir"/battle-stages.test.mjs "$dir"/lifecycle-final.test.mjs
node "$dir"/contest-final.mjs 研習數值系統研究.md 遊戲玩法構想.md "$tmp/contest.json" "$tmp/outcomes.json"
cmp "$tmp/contest.json" "$dir/contest-final-results.json"
cmp "$tmp/outcomes.json" "$dir/contest-final-outcomes.json"
node "$dir"/b10-foundation.mjs "$tmp/contest.json" "$tmp/outcomes.json" "$tmp/b10-foundation-results.json"
cmp "$tmp/b10-foundation-results.json" "$dir/b10-foundation-results.json"
node "$dir"/affix-formal-audit.mjs > "$tmp/affix-formal-audit.json"
cmp "$tmp/affix-formal-audit.json" "$dir/affix-formal-audit.json"
node "$dir"/battle-integrated-build-candidates.mjs --verify
node "$dir"/affix-combat-probes.mjs > "$tmp/affix-combat-probes.json"
cmp "$tmp/affix-combat-probes.json" "$dir/affix-combat-probes.json"
node "$dir"/battle-integrated-candidate-probes.mjs "$tmp/battle-integrated-candidate-probes.json"
node "$dir"/battle-integrated-candidate-probes.mjs --edge-only "$tmp/battle-integrated-candidate-edge.json"
node "$dir"/battle-integrated-step-study.mjs "$tmp/battle-integrated-step-results.json"
node "$dir"/battle-stages.mjs "$tmp"
node "$dir"/lifecycle-final.mjs --weeks=5200 --seeds=8 --workers=5 --curve=mix --output="$tmp/lifecycle-final-results.json"
for name in battle-integrated-candidate-probes battle-integrated-candidate-edge battle-integrated-step-results battle-stages-results lifecycle-final-results; do
  cmp "$tmp/$name.json" "$dir/$name.json"
done
node "$dir"/b10-research-check.mjs
node "$dir"/battle-stage-early-probe.mjs "$tmp/battle-stage-early-results.json"
cmp "$tmp/battle-stage-early-results.json" "$dir/battle-stage-early-results.json"
node "$dir"/battle-stage-28-review.mjs > "$tmp/battle-stage-28-review.json"
cmp "$tmp/battle-stage-28-review.json" "$dir/battle-stage-28-review.json"
```

研究分開記量：競賽週、遊戲週、代理戰鬥場數、單場遊戲秒與操作現實時間不是同一個分母；套用共同亂數的配對場也不能當獨立抽樣。代表性原始事件和案例可對到種子、設定與觀測量。代理幾何、道具個別機制、離線存檔冪等、連畫面特效負載及玩家體感均不是正式原型驗收結果。

- `b10-foundation-results.json` 核對基礎十軸、故事拓撲、生產消耗、經濟下界、各類競賽獎勵、單次交易約束及長期名次分布。競賽全原始資料沿用內容完全一致的 `contest-final-*.json`，不另外複製。
- `battle-integrated-candidates.json` 保存 64 技 256 階及 40 道具研究數值、合法性及代理覆蓋；`battle-integrated-candidate-{probes,edge}.json` 是觸發／不觸發及去重測試。步長、控制及事件壓力在 `battle-integrated-step-results.json`。
- `battle-stages-results.json` 中 `configs` 保留四曲線逐關，`mobs`、`bosses`、`profiles` 保留合法組合、養成見證；`packed` 為 gzip+Base64，解壓後依測試格、種子順序與 `fields` 還原。
- `lifecycle-final-results.json` 的 `provenance.inputs` 保存實際輸入內容雜湊，`summary` 記每型／習慣的分布、觀測截面與達成分母，`raw.lives` 為 gzip+Base64，含逐週競賽名次、首達時間、首次通關週次及交易收支。故事成功率、實際登入、購物和戰鬥行為是研究政策，不是新增玩法規定。

## 三條 200 關密度曲線（第八至十批補充）

來源固定為 `af847d493895db9a71b130b4d4a69ea2468e5a45` 的正式資料，未改候選能力係數、19 詞綴或經濟。報告為[研究正文](../../全系統數值平衡研究.md#08200-關三方案密度強度與養成門檻)。採 Node.js 24；此批不需重跑第 1–7 批。重現時須使用該來源版本的正式檔案：目前 main 另含同期問答設計更新，不屬於本次樣本輸入。可從研究提交所在的複本，建立基準提交的 detached worktree，再將研究提交之 research/balance-model 完整覆入該暫存 worktree；不改現行 main，也不建立分支。對已保存結果執行測試，會直接比對來源提交的正式檔案。輸出一律放到暫存目錄。

```sh
tmp=$(mktemp -d)
d=research/balance-model
node --test "$d"/battle-precision.test.mjs "$d"/battle-dense.test.mjs "$d"/battle-dense-lifecycle.test.mjs "$d"/lifecycle-final.test.mjs
node "$d"/curve-baseline-audit.mjs > "$tmp/curve-baseline-audit.json"
cmp "$tmp/curve-baseline-audit.json" "$d/curve-baseline-audit.json"
node "$d"/curve-loadouts-audit.mjs "$tmp/curve-loadouts-audit.json"
cmp "$tmp/curve-loadouts-audit.json" "$d/curve-loadouts-audit.json"
node "$d"/battle-precision-study.mjs "$tmp/battle-precision-results.json"
cmp "$tmp/battle-precision-results.json" "$d/battle-precision-results.json"
CURVE_GROUP=ends node "$d"/battle-dense-study.mjs final "$tmp/battle-dense-endpoint.json"
CURVE_GROUP=stages node "$d"/battle-dense-study.mjs final "$tmp/battle-dense-stages.json"
cmp "$tmp/battle-dense-endpoint.json" "$d/battle-dense-endpoint.json"
cmp "$tmp/battle-dense-stages.json" "$d/battle-dense-stages.json"
node "$d"/curve-evidence-check.mjs
node "$d"/curve-stage-index.mjs > "$tmp/curve-stage-index.csv"
cmp "$tmp/curve-stage-index.csv" "$d/curve-stage-index.csv"
node "$d"/curve-horde-probe.mjs > "$tmp/curve-horde-probe.json"
cmp "$tmp/curve-horde-probe.json" "$d/curve-horde-probe.json"
CURVE_AUDIT_DISTRIBUTION=1 node "$d/curve-win-audit.mjs" > "$tmp/curve-win-audit.json"
cmp "$tmp/curve-win-audit.json" "$d/curve-win-audit.json"
node "$d/battle-dense-witness.mjs" "$tmp/battle-dense-witness.json"
cmp "$tmp/battle-dense-witness.json" "$d/battle-dense-witness.json"
node "$d/battle-dense-lifecycle.mjs" --weeks=780 --seeds=2 --coupledWeeks=52 --workers=5 --output="$tmp/battle-dense-lifecycle-results.json"
cmp "$tmp/battle-dense-lifecycle-results.json" "$d/battle-dense-lifecycle-results.json"
```

- `battle-dense-curves.mjs` 和 `battle-dense-tuning.json` 是固定候選公式／參數。眼前敵人是合法池的固定種子抽樣，絕不看玩家狀態調難度。`battle-dense-calibration.json` 保留調參候選、用過的種子、歷史時鐘和終局，比較用途不計入留出樣本。
- `battle-dense-stages.json` 的 `configs` 含完整三案 600 階敵群和波次參數；`packed` 是 gzip＋Base64 的 JSON，按試驗 ID 為鍵，各列欄名在 `rawKeys`。首關若三案的一切敵人參數相同，允許共用同一實際樣本，不能將它算三倍場數。另用 `curve-stage-index.csv` 快速查看逐關。
- 生涯結果的 raw.lives 欄也採 gzip/Base64，保留相同合法養成軌跡、逐關種子、首次過關完整快照、資源帳及少量播放時間耦合對照；只記實際模擬，不填補未達關卡。
- `battle-precision-results.json` 區分舊版真正計算步長與新代理的觀測格，列各自重播數、配對種子及模型雜湊。.125 秒觀測框不是正式戰鬥時鐘。冷卻到點但無合法對象依每次機會計一次；有效施放定義為一次根施放至少有正值原生傷害或治療，兩者分母不同。
- `curve-horde-probe.json` 是獨立的大群測試，不納入三案勝率。不得用代理在場峰值、幀內事件／佇列當作畫面可視數、手機 FPS 或硬上限。
