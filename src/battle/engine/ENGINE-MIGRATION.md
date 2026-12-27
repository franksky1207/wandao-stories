# 第7批正式同核心移植證據（工作線）

## 實作
- `src/battle/engine/model.mjs` 自研究已驗證核心移植；整個完整同刻 drain 保持原有排序、motion、ready、零延遲派生、advanceWaves、死亡優先及終局判定。唯一 session 是同步與逐幀入口共同執行；無另一套規則。
- `geometry.mjs`、`skills-21-40.mjs` 原樣；`skills.mjs` 只新增實際已執行幾何的觀察（包括合法未命中），不改原 H.hit 資料及分支。保留13A IV真飛行等待修補、15A/16A幾何修正。\
- `items.mjs` 只在實際區域、線、投射、有效區域查詢時提供幾何觀察，原有命中及觸發、公式全部不變。不可把觀察視為命中。
- 純同步瀏覽器 SHA256 與 catalog 由獨立線提供；authorityDigest 的序列與原研究一致，正式指紋須使用實際生成模組hash，不能冒稱歷史精確cache。時耗僅 wall clock，瀏覽器無process CPU/heap。
- `createBattleSession` 提供 `advanceTo(logicalSeconds,{maxTimestamps})`、`step()`、`snapshot()`、`drainEvents()`、`result()`、`dispose()`；整個權威時間點結算後才能回傳。不主動綁實際時間；暫停是停止advance。完整事件以同一時間點順序傳遞，一次消費、可選回調；快照／事件與原權威狀態分離。正式 gate、速度解鎖、存檔交易、UI、特效、音訊由其他工作線承接。
- 事件 seconds；root/segment/hit/heal/control/spawn/summon-end/death/terminal。geometry 是實際明示查詢資料原樣，可能為複合 geometry 或僅已選靶位置，不得由 adapter 猜測判定範圍。hit/heal 實際 amount/hpAfter，不以 raw 或飾動畫面決定。
- 目前一般召物活時 HP Infinity（無可受傷血條）；表示為類型 summon，不將 Infinity 當數字血條。死亡事件包含地面位置，living actors 快照不保留全部歷史死亡者。
- `session.test.mjs` 七項定點測例；配合歷史測例而非另跑完整200關或改數值。

## 已執行驗證
- 15筆同資料、同seed、同step、原研究／移植核心完全一致：六種 IV（01A/03A/13A/16A/35A/40A）各細步 .0125/.00625，加正式敵方 ID 的第5、180、200關短探針。全 stats、counts、玩家HP、終局時間、outcome、authorityDigest 完全等值，見 `migration-parity.json`。這些是短探針，非全關新驗收。
- 既有歷史測例移植跑164（含21–40原候選路徑對照）：163通過、1為舊有16D探針失敗。原研究 items.test.mjs 已同樣80/81，並非移植新增缺陷。新增session探針六項：1×2×3×不同frame budget、同時死亡結論、暫停/放棄及隔離、觀察callback不改權威、16D正/負。原研究正式來源不改。
- 16D 原測例最近靶 .48,.60，靶距約.10198，近靶修正後岔點約.05099，其r=.03；所有靶在岔點前方外，反向線不碰靶，故原「一定有輸出」期望不成立。正式描述「反向判矢」「判矢只沿固定合法路」「王能吃合法副線」，不是必然命中，合法源仍發出。新增正例大型靶距.074、半徑.04，與玩家半徑.032非重疊，岔點距.037接觸靶輪廓，真42點終端傷害；負例原七靶位置仍0。兩例均實際觀察 splitResolved 和反向線。
- 未宣稱第8批全關精度/效能收斂，留獨立審查；未改原正式來源、世界觀、數值、素材，不生成圖片或音訊。

- UI只在終局讀取新增獨立 `result.contributions`（合法 root、實傷命中及擊殺、有效療、接受控場按 owner|source 計數）。不改既有stats/hash；不替道具虛構施放次數。

- 隔離敵方debug配置另以共同helper驗證既有技能、道具、同類敵方身份；正式參戰入口及正式C原始數據不變。新增debug合法／非法回歸，正式舊新15組重新比對仍相同。
