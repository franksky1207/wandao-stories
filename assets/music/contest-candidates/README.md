# 校內競賽候選 BGM（12首；未正式採用）

各 6 首輕快、熱血，供統一開發測試中心試聽／設定暫時偏好；使用者選定兩曲後才正式登錄 music-index 與 manifest，其餘候選依授權清理。現行戰鬥正式 BGM 不變。

所有候選均讀回 OpenGameArt 原作者作品頁，確認頁面與所選音檔共用 CC0 1.0 公共領域貢獻，未發現第三方權利聲明。來源描述、直接原始下載、原始與轉碼後 SHA-256、原始格式／長度／技術數據詳見 [index.json](index.json)。雖無強制署名，仍保留作者及連結。

轉碼以既有戰鬥音樂技術基準為參考：保留整段原音，雙通道 44.1 kHz AAC-LC M4A 160 kbps，兩段式響度歸一目標 −16 LUFS、實測 ≤ −1 dBTP 真峰值。未添加新樂段或生成音樂。原作者提供 loop 版本優先；非明示循環者標示待使用者試聽，未宣稱所有 AAC 無縫。

| ID | 曲名／原始作品頁 | 作者 | 長度 | 響度／真峰值 | 風格與用途 |
|---|---|---|---:|---:|---|
| CL01 | [Sunny City](https://opengameart.org/content/sunny-city) | MintoDog | 1:20 | -16.08 LUFS / -3.71 dBTP | 輕快競速爵士，薩克斯風、鋼琴，120 BPM；一般競賽；工位操作及學園活動 |
| CL02 | [Happy Clappy Loop](https://opengameart.org/content/happy-clappy-loop) | OwlishMedia | 0:17 | -16.05 LUFS / -2.03 dBTP | 開朗鋼琴，輕鬆歡樂；料理、辯論、音樂演奏 |
| CL03 | [Bright Eyes](https://opengameart.org/content/bright-eyes) | tomcat | 1:06 | -16.07 LUFS / -4.47 dBTP | 快樂城鎮曲，鋼琴、口哨及長笛；學園日常、賽前及輕型競賽 |
| CL04 | [Loop Town](https://opengameart.org/content/loop-town) | Fupi | 1:58 | -16.03 LUFS / -1.90 dBTP | 活潑城鎮，鋼琴、貝斯、鼓與豎琴；一般競賽、商業經營、機械工位 |
| CL05 | [Happy Vibes](https://opengameart.org/content/happy-vibes) | Ruskerdax | 0:45 | -16.05 LUFS / -6.00 dBTP | 島嶼感、復古合成器；生態造景、料理、休閒一般競賽 |
| CL06 | [Funked Up](https://opengameart.org/content/funked-up) | Joth | 1:06 | -16.04 LUFS / -3.47 dBTP | Funk律動，吉他、Rhodes鍵盤與鼓；商業、機械、棋王、需要律動的輕快賽事 |
| CH01 | [Determined Pursuit (epic orchestra loop)](https://opengameart.org/content/determined-pursuit-epic-orchestra-loop) | Emma_MA | 1:48 | -16.10 LUFS / -3.99 dBTP | 競速史詩管弦；急促弦樂、號角、鼓；決賽、魔法決鬥、幻獸競速 |
| CH02 | [Fast Cheerful punk rock lo-fi](https://opengameart.org/content/fast-cheerful-punk-rock-lo-fi) | annandistance | 1:13 | -16.06 LUFS / -5.19 dBTP | 快速A大調龐克搖滾、金屬風格；熱血競賽、幻獸競速 |
| CH03 | [Fantasy - Battlegrounds](https://opengameart.org/content/fantasy-battlegrounds) | Doge | 1:34 | -16.07 LUFS / -3.85 dBTP | 奇幻戰鬥管弦、弦樂及打擊樂；魔法決鬥、決賽 |
| CH04 | [Challenge Accepted](https://opengameart.org/content/challenge-accepted) | DJ CrisP | 1:17 | -16.07 LUFS / -2.14 dBTP | 高速電子晶片風，200 BPM；飛快競速、限時競賽 |
| CH05 | [Pure Raceway (Climax)](https://opengameart.org/content/pure-raceway) | MintoDog | 1:27 | -16.09 LUFS / -4.24 dBTP | 正向高速合成器競速決勝段，175 BPM；決賽、機械、幻獸競速 |
| CH06 | [Rock Theme Song](https://opengameart.org/content/rock-theme-song) | Umplix | 0:21 | -16.10 LUFS / -3.35 dBTP | 熱血電吉他、鼓組；神射手、決鬥、決賽 |

合計 17,842,030 bytes。測試預設 CL01 Sunny City（一般），CH01 Determined Pursuit（熱血），不視為正式裁決。

技術檢查確認可解碼、聲道取樣率、AAC-LC 格式、時長、響度、真峰值及 SHA-256。來源描述與類型供推薦，沒有可靠的人類主觀聽感能力，因此不宣稱完成試聽藝術評級。

定點驗收：`node web/development-center/tests/contest-music-candidates.test.mjs` 檢查 12 曲檔案與來源／輸出雜湊、候選池分類、技術資料一致性，以及共用音訊引擎的按需載入、逐曲路由、單曲互斥、暫停／恢復、全域靜音、停止及釋放；使用替身 AudioContext，非實際瀏覽器或聽感驗收。本工作線本機 Chromium 執行檔未就緒，實際公開頁播放與手機視口由整合發布驗收承接。
