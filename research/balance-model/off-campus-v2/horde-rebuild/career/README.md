# 新版200關｜合法養成、可續接真實生涯與快選
本研究只承接原3F已驗收的校內養成、取得權限、技能／道具、裝備製作洗煉、競賽帳及合法進捗雙向契約。舊C通關週次與戰績皆不作新方案證據。

## 既有合法養成來源
`ownership-fixtures.mjs` 讀原 `study3-bf/growth-data.json.gz`（既有9政策、2種子、780週純養成，沒有一場戰鬥），只選具合法參戰資格且有完整權限／研習見證的快照。合178組，逐一 `normalizeBuild` 通過，原擷取來源及各build SHA在 `ownership-provenance.json`，新研究輸入 `ownership-builds.json`。其中均衡、積極戰鬥、隨興、裝備及最佳化政策具自願戰鬥選擇；其餘四個不戰鬥政策仍合法，不必強迫參戰。例如第1關的不足養成必須實際重測，首個具傷害能力I階不保證通關。

## 完整生涯研究工具
- `growth-adapter.mjs` 核驗原3F growth.mjs完整固定SHA，執行時只適配年度研究關卡timeout與保守1倍現實會話時間。原模組、資源公式、RNG、所有權、週次、政策及免費重試不被改寫。timeout預留僅是研究政策，不是正式遊戲參戰時間成本或門檻。
- `run-career.mjs` 逐一從真實當前養成產生候選合法出戰機會，完整以當前唯一研究模型模擬；勝利必須所有預定敵人實際生成擊殺且玩家存活。每個勝利精度至少.0125，有配對與必要.00625；未收斂且會影響進度的案例hold，不判假勝、假敗或跳關。經實證結果影響後續策略時間。每筆完整輸入hash/seed/結果digest/模型與來源hash均保存，僅完整相符允許重用；研究步長不代表裝置表現。
- 預設均衡/隨興等五策略合法自願路線，第一種子2026122701，780週，每日30分鐘，研究保守採1倍，只有build變化才自主重新挑戰，不改遊戲自由重試規則。輸出獨立持久化results/decisions/meta/summary，可精確回放同一真前綴。不同配置、新模型或精度元資料需新前綴，以`--cache`逐完整輸入重用合法未變事件；嚴禁以不同步長或不同資料指紋直接搬結果。
- `pack-evidence.py` 可在執行中原子保存完整合法journal至gzip檢查點，不保留逐擊trace；被截斷的尾行不算結果。檢查勝利序列確為1..已通進度及所有精度比較input存在；解壓可還原前綴。
- `representative.mjs` 11個快選及首關不足養成資料以同一正版新候選實際模型配對驗證。代表合法快照不是該玩家曾完成之前關卡的證據；只有真實完整生涯才有依序進度及首次通關週。

執行（候選設定須含完整200個rows、formula、params、stageOverrides）：
```sh
node research/balance-model/off-campus-v2/horde-rebuild/career/run-career.mjs --config=候選.json --out=/tmp/horde-balanced --check
node research/balance-model/off-campus-v2/horde-rebuild/career/run-career.mjs --config=候選.json --out=/tmp/horde-balanced --policy=balanced
node research/balance-model/off-campus-v2/horde-rebuild/career/run-career.mjs --config=候選.json --out=/tmp/horde-casual --policy=casual
python research/balance-model/off-campus-v2/horde-rebuild/career/pack-evidence.py --archive=career-checkpoint.json.gz --prefix=/tmp/horde-balanced --prefix=/tmp/horde-casual
node research/balance-model/off-campus-v2/horde-rebuild/career/representative.mjs --config=候選.json --out=/tmp/horde-quick --version=off-campus-200-horde-20261228 --workers=2
```
`--check` 僅核驗首次出戰合法輸入 0 場，`--stop-stage` 可保存前綴供下一批續跑，不得宣稱完成。整體研究候選選定與發布由主協調者裁決；本文件研究輸入並非正式遊戲接線或使用者遊玩驗收。
