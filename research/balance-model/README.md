# 跨系統數值整合｜重現說明

**現行正式基準：** 校外對戰新版 BplusMicro 前200關、打擊感與音訊均已正式結案，歷史 C 與 A/B 數值方案不得取代現行規格。正式資料及技術承接以 [200關權威](off-campus-v2/formal-200.json)、[新版重建結案](off-campus-v2/horde-rebuild/README.md) 及現有遊戲規格為準；原總結的速度、勝敗與養成研究皆非玩家保證。

**研究檔案精簡（2026-12-30）：** 正式數值、權威配置、編譯所需來源、200關固定名單、合法快選與必要重現工具原樣保留。舊版原始大量模擬輸出與過時結果專屬測試移至 [精簡前完整 Git 歷史](https://github.com/franksky1207/wandao-stories/tree/6089c00ab97469adff054b4efbb82d3979616618/research/balance-model)，不複製存放於現行主線。下方為歷史重現與報告索引；指令涉及退役結果、逐欄比較或原始證據時，在完整 clone 的固定歷史 worktree 執行，不能要求現行樹存在已退役輸出，也不重跑舊大型模擬。小型研究程式仍保留以便將來依既定權威調整，非現行正式遊戲。原始檔案專屬的 B10、舊 C 曲線／終局／184關探針與成本統計工具亦隨固定歷史退役；現行比較測試中，僅有原始證據不存在時依法略過的歷史校驗分支，不將略過計為本輪驗收通過。

```sh
git worktree add --detach /tmp/wandao-balance-history 6089c00ab97469adff054b4efbb82d3979616618
cd /tmp/wandao-balance-history
# 不修改現行 main；依下列各研究既定指令按需重現。
```

**歷史命名與研究狀態：** 早期方案使用原命名、歷史 C 結果、已退休的校外戰鬥及競賽候選；現行實裝應遵循正式規格及 [第六階段命名對照](../art/全校480項命名優化暨世界觀美術相容性研究.md)，不由原始研究結果反推現行規格。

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

前次「26／18／72%」及其他高難度組只供對照，不是現行建議。以下原始 6,384 條萬週研究證據於固定 Git 歷史保留；本輪重校準採同一座標與養成基準，另以年度回饋及首冠時間檢查。

現行研究用四軸海選與三級 NPC，沒有其他參賽者或完整淘汰賽。正式流程和未定案候選參數分開；見[研究正文](../../全系統數值平衡研究.md#校內競賽長期成長)。單對手早期實驗 `npc-*.json` 在固定 Git 歷史保持歷史用途，前一個七名 NPC 模型及輸出只在 [Git 歷史](https://github.com/franksky1207/wandao-stories/tree/983848fb9288a1a33e27cde41f1def078f1323c3/research/balance-model) 查閱。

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
- [聯合模擬結果](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/balance-model/contest-results.json)：`input` 記錄參數、策略、共同種子及樣本數，`digest` 是便覽，`evidence` 包含完整 `slices` 與 `diagnostics`，含分母、首次達成、逐週與長期曲線、同期對照。
- [代表生涯](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/balance-model/contest-careers.json)：每種代表策略的逐週結果字串和原始數值、對手、三輪及門檻軌跡；範例為研究模擬，不是正式人物或競賽紀錄。完整階段明細只記入代表性抽樣週，逐週結果仍完整保存。

`evidence` 採 gzip + Base64 後直接放進同一份 JSON，避免在 repo 並存解壓前後兩套結果。可用任一檔案替換下方輸入：

```sh
node --input-type=module -e 'import {readFileSync} from "node:fs"; import {gunzipSync} from "node:zlib"; const data=JSON.parse(readFileSync(process.argv[1],"utf8")); process.stdout.write(gunzipSync(Buffer.from(data.evidence,"base64")));' research/balance-model/contest-results.json > "$tmp/contest-evidence.json"
```

### 難度重校準與年度回饋（歷史候選）

使用原四數值模型的研習路線、三級比賽、臨場與成長函式。前次的結果原檔由固定 Git 歷史保留；本次三個候選、歷史對照、試算結果與各次搜尋的候選設定另存在同一研究目錄的[重校準資料](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/balance-model/contest-recalibration-results.json)，不建立另外的報告或版本目錄。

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

- [本輪統計、配對及樣本快照](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/balance-model/contest-final-results.json)：包含正式種子、賽表、量尺、14 種策略的年度／尾段，11 個指定週點的十軸研習及 13 項門檻與三級上下界、自然與追趕分解、獎盃／原料／金錢所得。四種單次對照用同一批種子與固定行為；材料不回饋成績。
- [正式組逐週原始名次](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/balance-model/contest-final-outcomes.json)：解壓後為 `{策略:{種子:"名次字元"}}`，每串是完整 10,000 週。字元依序 0 缺席、1 海選未過、2 八強、3 四強、4 亞軍、5 冠軍。收入、獎盃、等值 IV 時數及年度有冠可按正式週序從原始結果重算。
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

- [第三批研究結果](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/balance-model/battle-third-results.json)：`jobs`、`variants`、`encounterOverrides` 是測試格與敵群組態；`configurations` 包含既有技能 ID、配裝、故事與研習達標見證。時鐘、敵人與玩家初值不可從結果重推為 200 關正式數字。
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

來源固定為 `af847d493895db9a71b130b4d4a69ea2468e5a45` 的正式資料，未改候選能力係數、19 詞綴或經濟。報告為[研究正文](https://github.com/franksky1207/wandao-stories/blob/b2e7299c2f1625a9d246302e14c2097a50cb9bc7/全系統數值平衡研究.md#08200-關三方案密度強度與養成門檻)。採 Node.js 24；此批不需重跑第 1–7 批。重現時須使用該來源版本的正式檔案：目前 main 另含同期問答設計更新，不屬於本次樣本輸入。若要逐位元重現本節的歷史結果，需使用實際封存研究提交 `b2e7299c2f1625a9d246302e14c2097a50cb9bc7` 的整套 `research/balance-model`，不是後續 C 案精修的工作樹。以 `git worktree add --detach "$archive" af847d493895db9a71b130b4d4a69ea2468e5a45` 建立暫存基準工作樹，再以 `git archive b2e7299c2f1625a9d246302e14c2097a50cb9bc7 research/balance-model | tar -x -C "$archive"` 覆入封存程式，進該資料夾執行下列指令；不改 main，也不建立分支。若只檢查現有歷史結果，不必重跑：驗證會從 Git 讀取封存模型及正式文件的實際位元組，照原資料所記 SHA-256 核對，絕不將新模型視為原封存版本。輸出一律放到暫存目錄。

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

## C 案唯一候選｜第 08～10 批封版前收斂

本輪正式來源基準為 `b2e7299c2f1625a9d246302e14c2097a50cb9bc7`。下列命令只跑 C 與定向事件回歸，不執行第 1～7 批、不重跑 A／B。Node.js 24，由儲存庫根目錄執行；輸出一律放到暫存，不覆蓋已保存的研究檔。生涯研究的正式資料以開工提交為準；main 若後續更新其他故事設計，重現時先以 b2e7299 開一個 detached 暫存工作樹，再覆入本研究提交的 research/balance-model，保留最新版 main 不動。

```sh
tmp=$(mktemp -d)
d=research/balance-model
node --test "$d"/battle-c-final-stage.test.mjs "$d"/battle-c-final-regression.test.mjs \
  "$d"/battle-health-trajectory.test.mjs "$d"/battle-precision.test.mjs "$d"/battle-c-final-life.test.mjs
C_FINAL_STAGE_WORKERS=3 node "$d"/battle-c-final-stage-study.mjs "$tmp/stages.json"
node "$d"/battle-c-final-adjacent.mjs "$tmp/adjacent.json"
node "$d"/battle-c-final-l184-strong-holdout.mjs "$tmp/l184-heldout.json"
C_FINAL_WORKERS=4 node "$d"/battle-c-final-endpoint.mjs --run "$tmp/endpoint-blocks" "$tmp/endpoint.json"
node "$d"/battle-c-final-endpoint-audit.mjs "$tmp/endpoint.json"
node "$d"/battle-c-final-endpoint-pilot.mjs --probe "$tmp/endpoint-pilot.json"
```

- 完整 200 關正式**研究候選**配置為 `battle-c-final-stage-index.csv`，以 `battle-c-final-stages.mjs` 直接重建。最初相鄰掃描使用 `battle-c-final-stage-baseline.mjs`（184／185 附加修正前）；強化留出顯示最終兩關值得修整。報表層的檔案及模型雜湊記錄對應當時輸入，有源檔改名時先核對封存版本與結果數值。
- `battle-c-final-endpoint.json` 保存 512 ×4 主組及 64 ×7 診斷組的逐場原始資料；`packed` 為 gzip/Base64 UTF-8 JSON。組間共用種子用於配對，組內種子獨立，不把四組合計當作 2,048 個不同敵群。另有校準、回歸及代表重播，不計入留出獨立場數。`battle-c-final-endpoint-lock.json` 是生命週期的選定末關配置，與統計結果分開；校準未選用，仍維持端點原 C。
- 早期專項含 `battle-c-first-cadence-probe.mjs/.json`，後段補查用 `battle-c-final-extra-seams.mjs/.json`、`battle-c-final-seam-ceilings.mjs/.json`。舊試算與新驗收量不能合併作成功率。

### C 案收斂研究｜既有合法養成生涯的完整逐關重播

Node.js 24，由儲存庫根目錄執行。`battle-c-final-endpoint-lock.json` 是生命週期的凍結輸入，不是同名端點模擬結果；早期調整只讀 `battle-c-final-stages.mjs`，且不混算先前 A／B 案。第一部分建立 32 個事先固定種子 × 9 種既有策略的共同養成路徑至第 780 週（故事與研習仍互斥）；只有自願選擇戰鬥的策略會送至精確戰鬥代理。研究政策等待重試不得解讀成遊戲設定。

```sh
tmp=$(mktemp -d)
runner=research/balance-model/battle-c-final-life.mjs
node "$runner" --mode=owners --weeks=780 --seeds=32 --workers=3 --output="$tmp"
node "$runner" --mode=prefix --weeks=780 --seeds=32 --workers=7 --output="$tmp" &
prefix=$!
node "$runner" --mode=end --weeks=780 --seeds=32 --workers=1 --output="$tmp"
wait "$prefix"
node "$runner" --mode=summarize --weeks=780 --seeds=32 --output="$tmp"
node "$runner" --mode=diagnose --weeks=780 --seeds=32 --output="$tmp"
node --test research/balance-model/battle-c-final-life.test.mjs
```

`owners/`、`prefix/`、分端點鎖版本的 `end/` 檔名包含策略及種子；每 25 次有效嘗試保存可以整體載入的進度，完成個案以原子寫入，重啟同命令會檢查輸入雜湊並從實際已完成步驟繼續。首通 199 關即保存原週、槽位和下一個攻防種子指標，不重打已通關關卡，也不憑空重推養成。C200 僅在鎖定配置下續算，若在第 780 週前未合法到達，依原軌跡記為未達，不補寫勝場。計算過程的精確 memo 只可共用完全一致的引擎設定、關卡、種子、技能、道具、配裝、倍速與步長；報表分列實際引擎計算／精確重用，不重複把暫存樣本當新玩家。

`battle-c-final-life-results.json` 才代表所需軌跡皆完成觀察；`battle-c-final-life-partial.json` 列出尚未完成的特定階段和個案，只是進度截面，不能用其通關比例當正式全樣本。`raw.value` 是 gzip/base64 UTF-8 JSON；配裝保存原始詞綴、洗煉履歷，依 `rankOrder` 解碼技能階級，並保留可重構對照的輸入 SHA。`battle-c-final-life-diagnosis.json` 對事先定義選法的較早通關及停滯個案重播（不算新增獨立玩家），核對原場結果，再補實際分段受傷、最低生命、有效治療與傷害來源；來源有貢獻不等於已證明移除它必敗。沒有新增正式門檻、數值、戰鬥報酬或玩家硬性重試間隔。

如同一批正式測試只局部改一關，可用 `--reuse-prefix=/絕對路徑/舊確切觀測目錄` 重用已執行的純戰鬥結果。舊目錄須保存舊 `prefix-stage-table.json`（從舊模組依關號取第1～199關的 JSON 陣列）、已驗證的 `battle-c-final-life-{results,partial}.json` 其一、原始前置檢查點。新舊必須使用相同已擁有狀態、戰鬥引擎、係數、候選曲線檔、數值規格；只允許局部關卡模組改變。每一場只在該關參數完全相同，加上種子、完整技能／道具／裝備、步長和倍速逐一吻合時重用。變更或偏離的場次重算。重用保留已記錄的8位時間與生命精度、里程碑原精度，不增加獨立樣本。實證演練同一真實生涯的280場入庫戰鬥，逐場、週次、里程碑、等待紀錄一致；累計顯示時間差小於 (10^{-7}) 分鐘。需要從零驗證可省略重用參數。

如需前後小怪生命調整的配對報告，保留原始前置檢查點，再以相同 780 週與種子清單執行 `node research/balance-model/battle-c-final-life.mjs --mode=compare --weeks=780 --seeds=32 --output=/新銀行 --reuse-prefix=/舊銀行`。舊銀行的 `prefix-spec.json` 可直接擷取舊結果的 `prefix` 欄；兩銀行的 `prefix-stage-table.json` 依各自凍結版本呼叫 `makeFinalCStage(1..199)`。此模式重新檢查第184關前的真實出戰與解鎖逐筆相同，分開列原先／校正後第184、185、191、195關的重複失敗、等待與通關時差，**不額外模擬戰鬥**。完整對照產物為 `battle-c-final-life-seam-comparison.json`。
