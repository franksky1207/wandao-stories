# 主城第2階段瀏覽器驗收工具（施工線）

實際使用 `tests/main-city/browser.cjs`。在有 Playwright + 真 Chromium 可執行檔的環境，以源碼目錄為站根的靜態 HTTP（或實際發布內容）運行：

```sh
python3 -m http.server 8079 --directory /path/to/checkout
CHROME_BIN=/path/to/chromium node tests/main-city/browser.cjs --base=http://127.0.0.1:8079/web/development-center/ --out=/tmp/city-browser
CHROME_BIN=/path/to/chromium node tests/main-city/browser.cjs --base=https://franksky1207.github.io/wandao-stories/test/web/development-center/ --expected-sha=完整main發布SHA --out=/tmp/city-public
```

三視口1366×900、390×844、844×390；Chromium 手機候選經 CDP 送入 touchStart/Move/End，非直接改寫角色座標。透過公開讀取診斷取得移動、方向、資源、畫格、入口、返回狀態；比較選單、地圖、日夜、音訊、快捷、保存與無效座標備援；異常測試只更改主城獨立測試 localStorage key。離開主城檢查 route 與canvas釋放。截圖和 JSON 在指定 `--out` 資料夾，測試不發布。可加 `--quick=true` 減少手機的重複候選矩陣；也可 `--engine=webkit`（需已安裝真 WebKit，Linux WebKit 不代表 iPhone Safari）。不把這些視口當實體手機。

本地環境實際查證：Playwright Node 套件存在；`/usr/bin/chromium` 為 shell launcher，但 `/usr/lib/chromium` 的 symlink 目標 `/opt/codex/browsers/chromium` 無可執行檔，啟動報錯。Playwright 內建 WebKit 路徑無檔案。嘗試使用既有 Playwright CLI 安裝 Chromium 到 `/tmp/city-pw`，正常官方 CDN 下載回 403 Site Unavailable，停止重試。此子工作線尚未成功執行瀏覽器驗收（語法檢查通過）；若主協調者取得可用真瀏覽器，應另行執行並保留證據。此文件不宣稱測試已通過。

既有發布契約：`tools/build-development-center.mjs --source-commit <full SHA> --stage CONTEST --out <空目錄>`，需 clean HEAD；程式白名單須新增主城目錄，並對實際可達主城原型圖片檔做檢查。正式資料索引與既有關卡發布規則不變。正式發布來源核對 `test/release-info.json` 與 workbench 下的同份資料；測試腳本留在 main，禁止發布測試工具或私人證據。
