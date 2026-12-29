# 第1R批共用架構、工作室及原功能回歸
## 第2階段／第1R-A整合檢查
- 正式唯一名冊 `src/interaction/catalogue.json` schema 2：70個挑戰核心、158個挑戰版本，另Q；三例外 C55/C56/C63。版本與院別皆只標記實際已實作的代表範圍，未完整實作之版本不顯示可玩。
- `src/interaction/registry.mjs` 從實際模組讀出可玩描述、版本、題材及白話說明，核對權威名冊，不另手寫平行玩法庫。發布產出只有最小公用投影；離線M11、研究、見證、工具與測試不屬瀏覽器白名單。
- 三類工作室只提供問答、挑戰、劇情，已退役參與型入口與零操作成功原型。不為尚不存在的正式存檔保留兩套契約。挑戰結果須由各模組實際規則回傳布林型成功／未成功；切換或重試時清除上輪音訊及結果標記。
- 既有Q/4C代表題材的白話說明集中在 `shared/player-guides.mjs`；重構模組在各題材提供目標、操作、成功及未成功／重試說明。工作室只顯示真實掛載的玩法，並可檢閱全校名冊、批次、可操作題材及自然適用院（後者是研究證據，不等同已實作）。
- 既有格盤的共用生命週期類型正規化為challenge，核心規則及原有效測資未改；Q既有計時、劇情、音樂音效偏好、操作資源釋放維持。
- A階段：10C、20已實作版本、34個挑戰版本×學院題材對應及2個問答題材，原36組組合全部接線。三位施工者另有各自規則見證、反例與實際遊玩證據；此處是共用整合、舊功能回歸及跨視口操作，不替代其真實勝敗見證。

## 已取得瀏覽器證據
官方 Chromium 131.0.6778.33（Chrome for Testing headless shell），由同一實際工作室入口 `/web/development-center/#interaction` 讀取本機開發來源。
- [base-browser.json](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1r/architecture/base-browser.json)：74/74檢查，桌機1366×900、手機直向390×844、手機橫向844×390。Q實際十秒逾時、完整十題六題通過、免費重抽；C14-2真實操作、不以初態通關、暫停、重置同盤、成功；劇情0/1/2位NPC與逐段推進；設定共享、靜音、離開釋放、重新進入偏好保留；0 JS例外／0 HTTP失敗。
- [phase-a-all-browser.json](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1r/architecture/phase-a-all-browser.json)：323/323檢查，74次版本／學院實際選擇（桌機34題材全數；手機直橫各20版代表），每題材均有白話guide，無初態假成功，0 JS、0 HTTP錯誤。此項包含真實掛載及代表操作，並非所有重構玩法完整勝敗證據。
- 原尺寸Q90 WebP三視口代表圖：[桌機挑戰](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1r/architecture/desktop-challenge.webp)、[手機直向](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1r/architecture/portrait-challenge.webp)、[手機橫向](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1r/architecture/landscape-challenge.webp)、[桌機問答](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1r/architecture/desktop-quiz.webp)。轉檔不改尺寸；原PNG不留重複檔。

上述是模擬手機視口，不是實體手機或Safari，亦不表示使用者已同意趣味及美術評級。## 第1R-B與最終公開驗收準備
- B三具名模組及其CSS均已接入正式registry（C44-1 工藝／建築；C57-3 資訊／語言；C66-1 建築／表演）。正式可操作範圍合計13挑戰核心、23個挑戰版本、40個挑戰版本×院別及2問答題材，共42組；其他正式版本／適用院仍標為待實作。
- [phase-b-browser.json](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1r/architecture/phase-b-browser.json)：正式本機工作室三視口110/110檢查；18次實際題材操作（6 B題材×3視口），以可見操作按鈕和玩法規則狀態轉移驗證，0 JS／HTTP錯誤。各新玩法完整勝敗由作者及獨立複核另留證據。
- [phase-a-public-selector-local.json](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1r/architecture/phase-a-public-selector-local.json)：定點驗證公開測試新操作腳本，六類A重構全22題材，每題材均以公開UI實際操作且只讀狀態確認變更，不注入答案、不改內部狀態，不重跑完整A階段勝敗。0 JS／HTTP錯誤。
- 公開測試預設走所有40C題材（含A22/B6）及Q兩院；九個重構/新核心每個題材至少一次真操作，並核來源SHA與既有主要入口。本機證據不冒稱已部署，最終公開URL驗收由主協調另記。
