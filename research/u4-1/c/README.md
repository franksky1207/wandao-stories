# U4-1 C｜音訊、活動生命週期與實際效能

正式接線：探索同一音樂 owner 保留於 Q／C／N，只有研習與真正開始的競賽／戰鬥接管音樂；室內不播戶外氣氛。挑戰互動使用既有正式音效語意字典，終端聲音只於該 session 交易確認完成後送出一次（不依賴表演回呼），結果畫面留住 owner 至返回／重試。競賽終端由已保存結算觸發；戰鬥 renderer 結束後可留下自然音尾，離開仍取消。可見性、靜音、停止與離開取消本 owner 待解碼音效，不碰其他 owner。保留音量規格、曲庫、既有共享單 AudioContext 與 64 MiB LRU。

正式資源 URL 仍透過注入 repoBase/assetBase；A 線 canonical release 下的 __source__/ alias 使用 same-origin SW 驗證儲存，音訊以完整 fetch/arrayBuffer/decode 取得，不直連其他版素材。同一 release 的解碼共享以 URL 識別；持久化內容 SHA 去重、版本與 Range 由 A 線負責。新增 activeBufferBytes 每個音訊引擎僅計算仍被持有的不同 AudioBuffer；與 LRU 可能重疊，不等於 GPU/瀏覽器 resident memory，不能相加宣稱實機峰值。

活動入口採按需 ESM import，共用單 promise、失敗可重試；已取消轉場不得掛載。僅已確定合法研習行程且可見、非節省流量／2G 時，在實際導航期間預取此一入口。不預載全院、全曲或所有素材。住宅造型 image cache 保留既有有界 LRU；關閉時取消每個仍等待下載/解碼的圖片（包括已從 cache 移出的待完成請求）與 stale callback。原本使用中的已解碼圖不強制清空。

## 實證
- 13/13 audio/bridge 單元測試 + 5/5 appearance 測試。測試 src/audio/*.test.mjs、src/battle/runtime/presentation-bridge.test.mjs、tests/main-city/appearance.test.mjs；包含暫停時 abort 最後 transient decode、其他 owner 不受影響、終端音尾選擇釋放、快速關閉圖片。原引擎權威不變。
- [真 D03 法定隔離玩家流程](evidence/audio-flow-candidate-refined.json)：NPC 承接、Q/N/C、挑戰失敗免費重試、成功結算、取得折線截擊Ⅰ並重新載入；故事100→97，0 JS/HTTP。Q BGM 1.17→2.13秒、N 5.47→6.40秒，整局 trackStarts=1、musicSources=1；挑戰勝敗兩音均在350ms仍有1聲部，2秒後0，返回僅原世界兩owner。使用 instrumentation 包裝原 playEffect，未替換音源、結果或交易。
- [原版首屏](evidence/entry-timing-baseline.json)／[新版首屏](evidence/entry-timing-candidate-refined.json)：同隔離作者入口、Chromium/localhost，原版 cold 3750.6ms、250 resource entries、10,070,868 transferB；新版 1564.1ms、223、8,374,610B。reload 原2685.8ms/228/9,541,562B，新926.5ms/199/7,832,638B。新入口尚未有活動意圖時無 activity-view 請求。各一次比較並存其他工作負載，不能宣稱一般網路/實機的時間改善倍率。兩版清理後0 owner/pending。
- [正式新角色合法研習](evidence/journey-prefetch.json)：放棄計畫及加入草稿未載入活動入口；確認後跨院導航、完整一回5秒演出、額度100→99，能力 +3/+1/+1、重新載入保持。0 JS/HTTP。活動入口確認後實際 ResourceTiming 7548.6→7578.3ms；非所有預取必定省時間的證明。
- [正式競賽隔離試玩](evidence/contest-final.json)：真三輪鎖定比賽，冠軍一次獎勵金錢25600及指定兩種材料各800、重複參賽禁用及不足條件不扣次；實際 bgm-contest-light-02 曲進度。結果1聲部、activeBufferBytes=282240，兩秒後0聲部、0活動 buffer；shared LRU 51,979,788B（不代表瀏覽器resident peak）。0 JS/HTTP。
- [校外完整戰鬥](evidence/off-campus.json)合法十I階技能、實際第1關51.3秒、正式日次1、返回同館同點；結果聲1聲部，1.8秒後0；無錯誤。整合線再用真門禁後的最終建置操作一次第1關。腳本 p5-activity.cjs 只增加 terminal audio lifecycle 記錄，不提高速度、注入結果或改正式數值。

## 重現及界線
腳本是隔離測試工具，非公開入口。從本庫根目錄執行，PLAYWRIGHT_MODULE 指定 Playwright；CHROMIUM_EXECUTABLE 指定 Chromium；audio-flow、entry-timing、study-journey 參數為 repo 路徑、暫存輸出路徑；entry-timing 以 COLD_BASELINE=1 讀固定 6e381c2 的 baseline workshop，其餘使用目前正式模組。p5-contest／p5-activity 以 WANDAO_ROOT、P5_ACTIVITY_EVIDENCE 指定路徑。study/contest/battle 的私有 localhost fixture 只用固定基準 HTML 直接掛載目前正式模組以獨立檢驗 C 線，不取代 A 線全量門禁/SW整合驗收，絕不發布於試玩入口。未加入新音樂、音效、圖像、正式內容或數值。真實手機 Safari、PWA 音質／持久儲存及感受仍待使用者；下載儲存成本由 A 線實測，與解碼估算明確分離。
