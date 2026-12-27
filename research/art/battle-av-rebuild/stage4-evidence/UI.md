# 第四階段開發測試中心：真瀏覽器UI操作紀錄

本文件整理三輪實際本地 Chrome Headless Shell（Chrome 151、SwiftShader 軟體GPU、桌面1440×900及模擬行動視窗390×844／844×390）的操作證據。非實體手機、真正Safari、主觀人耳聽感驗收；不以合成效果工作室冒稱完整權威實戰。

| 輪次 | 操作與範圍 | 通過 | 原始證據 |
|---|---|---:|---|
| UI工作流程 | 首頁→戰鬥、11快選、切換正常規則及返回觀察、合法守門、1關真實隔離清敵終局、暫停時間凍結／恢復、重試退出、10BGM與123正式音效單獨試聽、296效果三選單、直橫向入口 | 19/19 | [ui-workflow.json](ui-workflow.json) |
| 窄屏改良複驗 | 390×844及844×390快選與三工作室操作；第5關短實戰場面、左右分欄、開始鍵及正方形可見範圍、無水平溢出 | 9/9 | [ui-mobile-layout.json](ui-mobile-layout.json) |
| 正式映射與預載複驗 | 第25關早期真主圖、正式索引stage3.coverage與實際FORMAL_VISUAL映射296/296、40A-IV合成樣本的正式Sprite與圖集實繪 | 4/4 | [ui-formal-preload.json](ui-formal-preload.json) |

三輪均無頁面／必要HTTP資產錯誤。初始操作輪曾保留未更新全量狀態的歷史75項原型索引顯示，故全296正式配置的UI證據以最後一輪為準；原始資料未覆寫。窄屏版面改良後，390×844開始鍵首屏可見且366×366戰場不溢出；844×390戰場313×313，縱向約72.5至385.5px完整可見，首次畫面原本需向下捲動，已改成左右布局。第25關真實隔離場次提前預載9張主圖；0、0.23125、0.63125及2.65遊戲秒均無資產失敗，已實看早期截圖無工程代理圖。40A-IV代表樣本實際Sprite繪製232次（不是獨立效果數），legacyRendered=0、圖集7頁、失敗0。勝敗音效確實有成功播放計數，BGM有trackId／playing，不替代人耳主觀聽感。

## 可重現入口

在儲存庫根目錄使用安裝有 `playwright` 的Node.js環境；Chrome須由Playwright提供，或設定 `CHROME_BIN` 指向實際Chrome／Chrome Headless Shell可執行檔。輸出目錄可由第一個命令列參數指定（預設作業系統暫存目錄）；瀏覽器及HTTP本地檔案伺服器皆由腳本自行管理。輸出截圖不提交公開發布。修改後腳本已作語法檢查，為本次實測的等價參數化版本，並非再次執行實戰。

```sh
CHROME_BIN=/path/to/chrome node tools/battle-acceptance/stage4-ui-workflow.cjs /tmp/av4-ui-workflow
CHROME_BIN=/path/to/chrome node tools/battle-acceptance/stage4-ui-mobile-layout.cjs /tmp/av4-ui-mobile
CHROME_BIN=/path/to/chrome node tools/battle-acceptance/stage4-ui-formal-preload.cjs /tmp/av4-ui-final
```

第一輪、第二輪及第三輪為先後不同的局部改良點，而非三次重新驗收所有正式戰鬥。結果中的Sprite繪製次數、圖集請求及瀏覽器效能數字是當次環境與已觸發場景樣本，不是正式遊戲機制數值或實體裝置效能承諾。獨立正常規則實戰及其他高風險機制的驗收由同階段其他證據承接。

## 局部追加：正式戰果徽飾

獨立複核發現已採用的 `fx-global-result-ribbon` 未被執行引用，將它接入既有的正常規則實際勝利／失敗結算標題。觀察模式不顯示，勝敗仍完全由權威結果決定；敗場降低飽和度，圖片出錯即移除裝飾，不阻斷結算文字及操作。使用正式透明WebP的既有索引路徑，不新增素材。局部DOM契約（最小document stub）[7/7通過](ui-result-ribbon.json)；已實看徽飾原圖，未重跑完整戰鬥、未宣稱這項追加有完整實戰截圖。

```sh
node tools/battle-acceptance/stage4-ui-result-ribbon.mjs /tmp/av4-ribbon.json
```
