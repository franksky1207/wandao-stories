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

## 23:56｜新版11快選＋不足配置研究實測完成
正式選定 BplusMicro 配置指紋 `758204d68b6e25f13b3202522647395882a3b341eeb032a601dfd054e3ce7005`；模型指紋 `05875f5bbbea86565b7c66a624785e4e22e9c0ce4109d321d1e9f7e5210b10d7`；來源指紋 `9d83fb227ffbd39e6308ed9a72286c5c4fd6da8b8ed061d9c694297d03caefe9`。共32場真正實算（.0125 15場、.025 12場、.00625 5場；個別CPU合252.581秒，非平行實際經過），無工具執行錯誤、無舊C結果重用。4組.0125實戰是真敗，包含3個落選低成熟配置及不足快選。每個採用者至少.0125主步，全部配對.025勝敗一致，必要5個.00625皆保持相同合法勝敗；150／175等細部數值差異保留，不能推論所有事件完全收斂。

| 關 | 合法來源 | 週 | 主動I/II/III/IV | 道具 | 三裝階 | 全滅 | 遊戲秒 |
|---:|---|---:|---|---:|---|---:|---:|
| 1 | balanced-2026122701-w26 | 26 | 9/0/0/0 | 0 | 1/1/1 | 220/220 | 65.58 |
| 5 | casual-2026122701-w26 | 26 | 14/0/0/0 | 0 | 0/0/0 | 240/240 | 54.54 |
| 25 | balanced-2026122701-w52 | 52 | 40/2/0/0 | 0 | 1/1/1 | 353/353 | 67.55 |
| 50 | balanced-2026122701-w52 | 52 | 40/2/0/0 | 0 | 1/1/1 | 506/506 | 79.14 |
| 75 | balanced-2026122701-w104 | 104 | 4/60/0/0 | 0 | 2/2/2 | 664/664 | 90.55 |
| 100 | balanced-2026122701-w156 | 156 | 0/57/7/0 | 0 | 2/2/2 | 826/826 | 98.16 |
| 125 | balanced-2026122702-w156 | 156 | 0/53/11/0 | 0 | 2/2/2 | 992/992 | 108.37 |
| 150 | balanced-2026122701-w260 | 260 | 0/0/64/0 | 37 | 3/3/3 | 1159/1159 | 110.97 |
| 175 | balanced-2026122701-w390 | 390 | 0/0/53/11 | 40 | 3/3/3 | 1329/1329 | 118.79 |
| 198 | balanced-2026122701-w520 | 520 | 0/0/0/64 | 40 | 4/4/4 | 1486/1486 | 120.21 |
| 200 | balanced-2026122701-w520 | 520 | 0/0/0/64 | 40 | 4/4/4 | 1500/1500 | 121.84 |

不足快選：balanced-2026122701-first-eligible，第7週單I階傷害技25A裸裝，真敗32/220殺、30.04秒死亡，仍有清怪快感之代理證據；不從數學推論主觀娛樂性。11勝是可合法取得之代表戰鬥輸入，不聲稱該快照已順序通關。正式快選以 `quick-profiles.json`（原始完整 `player.progress`、seed、步長、輸入及結果hash皆在）交接UI；32場原始精簡證據 `quick-evidence.jsonl.gz`。

### 精確中斷接續
如當次雲端鏡像已消失，只在隔離研究checkout還原，不覆寫現行正式文件：
1. 重新取得本案固定來源程式與原正式來源，依 `frozen-source-fingerprints.json` 檢查精確SHA及Git blob。兩個施工中同步統整、使全文指紋導入變化的 `遊戲玩法構想.md`、`全系統數值平衡研究.md` 原運行時內容另存 `source-docs-snapshot.json.gz`；只在隔離副本還原它們，核對每檔SHA。此歷史證據不構成現行規格。
2. 以既定BplusMicro生成工具重建完整config，核對原JSON SHA256及stableJSON configHash；不以當前候選名稱相同就推定內容相同。
3. `python pack-evidence.py --archive=career-checkpoint.json.gz --unpack=/tmp/horde-resume` 還原實際durable logs；metadata含原模型、來源、完整配置、精度標準與工具SHA。使用正確 `--policy`/原seed/同輸出prefix重播決策前綴，不能從最後週次直接跳進新進度。
4. 若未知改動導致指紋不一致，停止錯誤續接、另用新前綴。只允許完整輸入指紋相同之結果重用，恢復已成功前綴而非虛構新勝。文件純文字等價橋接須記錄正式引擎新版本的獨立結果，不能改寫舊證據hash。後續真實結果持續原子保存。

### 00:17｜雙工作線節奏調整（真實檢查點）
為避免研究程序與Chrome高密度實測CPU競爭，先保留較成熟且無洗煉之隨興真正順序生涯；均衡在151筆已完成決策後暫停（129關真首通、20實敗、2精度hold）。第130關當時第139週再次真敗；2筆下一合法機會已完成的精度結果仍保留，尚未形成下一決策，不授予進度與勝敗。見 `balanced-pause.json` 和累計 `career-checkpoint.json.gz`。停工時工具退出碼130不是遊戲敗局，不誤算研究呼叫。另有執行中未完成呼叫則於續接時只重算未完成必要步長；已完整指紋結果精確重用，不重做129關前綴。兩策略真實進展不可用估值填補。
