# CD 第二階段 A：正式戰力與任務戰鬥接入驗收

本輪驗收的是正式玩家戰力接口及合法隔離作者樣本，並非全校正式任務量產，也不代表已進行正式發布。正式資料仍沒有 E 線任務內容。既有 200 關、敵軍法則、固定 1 倍速及引擎傷害計算不變。

- 由 `buildBattlePlayer` 統一讀取實際習得階級、永久啟用道具、合法穿戴裝備及其詞綴，固定使用共用 `FORMAL_PLAYER_DAMAGE_SPEC`。校外與任務戰鬥均經同一個 `buildOwnedBattleSnapshot`；原 AB 隔離測試不作正式權威。
- 校外戰鬥限合法戰鬥館位置、下一未通關關卡、至少一項實際習得傷害能力；不消耗錯誤起跑資格。任務則使用作者資料、精確合法位置、當前合法支點及同一持有戰力。正式零角色、空正式任務資料拒絕誤入而不消耗額度。
- 同時實際擊倒多個敵人，按權威死亡時間、敵種及地點記入已合法進入的任務支點。同一權威時刻的全部有效死亡一次提交後才結束活動；額度最低 0，無負額度、後補扣或未進入的追溯計數。不同時間的死亡不得在活動完成後繼續累積。若前景切背景發生在事件已推進但存檔尚等待的時點，保留未提交事件與時間戳，續行先重試原交易，不提前推進、不誤吞其他存檔故障。72 小時休眠通知在 offline 時計先提交，前景 command 遇已通知時不寫阻擋收據、不消耗其 operation ID。
- 角色穿戴的既有造型／性別決定正式戰鬥圖像，並非固定預設圖，也不改戰力。

## 任務敵人未顯示

原樣本砂耳咕嚕在 2.50 秒出生，折線截擊 I 階於同一權威時刻擊倒 88 HP，原渲染出生淡入 alpha 為 0，乘以死亡 alpha 仍為 0；終局停表，直到結果畫面也未能顯示。初始 snapshot 未含未出生敵人，亦未預載其圖像。

修正：全部實際遭遇 roster 的不同敵圖在戰鬥開始前解碼；同 tick 出生死亡的正式敵人不套用原本的出生淡入，維持原死亡淡出，未增加敵人存活時間、未改傷害及幾何。原始／修正後截圖為同場景、同傷害、相同 1280×900 Chromium 視口；原始單項調查、修正後雙項同步調查，皆於權威 2.50 秒測得指定敵人 1/1。修正後實際 Canvas drawImage 測得敵圖 05.webp，原始解碼寬 557，alpha=1，實際繪製尺寸約 74.53×68.11。實際畫面：[修正前](mission-enemy-before.webp)、[修正後](mission-enemy-after.webp)、[同步兩獎](mission-sync-awards.webp)，[機器可讀紀錄](mission-enemy-browser.json)。

## 定點回歸

- `node --test tests/progression/cd-stage2-battle.test.mjs tests/progression/cd-stage1-boundary.test.mjs tests/progression/formal-appearance.test.mjs tests/progression/acquisition.test.mjs tests/tasks/domain.test.mjs tests/immersive/p5-loadout.test.mjs`：23/23 通過。合法隔離四十軸初態，由實際挑戰解法取得 03A I 階；兩敵在 3.4875 秒實際同時死亡，活躍目標 1 與已進入的目標 2 同一次交易各完成、各取得碎片、故事額度 1→0。注入前景守門錯誤，首次未扣額／未發獎，續行未推進時間且保留原始死亡事件；成功收據一次，重複 tick 不再發放。此為控制器的故障注入定點測試，不聲稱實體手機驗收。
- `tests/immersive/cd-stage2-battle-visual.browser.cjs`：實際開啟既有公開相同原始碼路由之本機隔離情境，直接操作接受兩項任務、第一場中斷無扣除、第二場真戰鬥、同步兩份碎片（100→98，沒有重複得獎）、返回探索。監測實際 Canvas 繪圖與瀏覽器例外。重現用 `PLAYWRIGHT_MODULE`、`CHROMIUM_EXECUTABLE` 及可選的 `CD2_BATTLE_VISUAL_EVIDENCE`。
- 正式持有物單元測試涵蓋合法製作／穿戴、治療技能不開放戰鬥、偽造詞綴／未持有裝備／未完成候選選擇及超過門檻階級拒絕；即使設定注入「召喚」，戰力仍固定直擊。完整從零合法取得跨系統操作及真實存檔證據由 B 線另行提供。
