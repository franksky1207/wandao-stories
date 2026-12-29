# 第1R-B C66-1｜同步巡影原型
- 來源：challenge-expansion/refined-c.md C66；applicability.tsv 23／35院（L，自然地方活動有限模型）；採正式既有C66-1，不新增版本，不改正式盤面與世界基本法則。
- 兩院都為奇幻院內合法示教。23建築的遮棚試光：5×4、兩棚壁、一枚印記、不同行列隨巡光看不同方向。35表演的暗幕換景：6×4、三布幕、兩枚印記需跨越場邊、第三拍有長向左視域，第四拍下視；須選擇實際進退或原地等候。不同地圖、視野長度與取物條件，不只換背景。
- 用相鄰格或等一拍；正交一步，同時巡影進至下一公開相位，先拒非法跨格／牆，合法步才加一拍。終態同格、同邊相向交換、下一拍真視域依序檢核；捕捉優先於取印與出口。遮蔽牆阻斷逐格視域。只有收齊且安全抵達出口成功。無倒數，無非正式完成按鈕；切換頁面、隱藏與靜置不自行前進。重試重置同難盤面，終局回報僅一次。
- 現在光紋／下一拍虛線、巡相位置朝向與距離、印記計數、文字回饋共用同一盤面狀態。既有正式場景23-02、35-02，局部程序SVG玩家、燈眼、印記、出口與程序材質，台柱和布幕實際為牆；色彩不是唯一線索，重用互動、成功及失敗音效，不增圖片或專用音軌；手感短動畫純表現，減少動態設定可停。44px方向鍵、等一拍、相鄰格點觸，桌機亦可用鍵盤及滑鼠。未實作C66-2連續曝光版。
- 單元測試：stealth.test.mjs 8項。每院兩條合法路徑；無牆鐘拍序、捕捉、牆截光、相向交換、同格、終局不可重複、出口無印不得過、非法指令不消耗、完整有限態BFS實際合法可達。離線見證只在tests，不給玩家最佳走法。
- 工作室瀏覽器驗證：stealth.browser.cjs，實際現行工作室Chromium 131.0.6778.33桌面1366×900滑鼠、390×844及844×390觸控模擬；6組失敗、重試及成功，根頁結算標記正確；不假稱真手機或Safari驗收。保留實際工作室代表截圖（原尺寸 WebP Q90），不納入其餘重複 PNG。

## 代表性證據
- [六組瀏覽器結果（JSON）](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1r/stealth/report.json)
- [desktop-23-initial](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1r/stealth/desktop-23-initial.webp)
- [portrait-23-initial](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1r/stealth/portrait-23-initial.webp)
- [landscape-35-initial](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1r/stealth/landscape-35-initial.webp)
- [landscape-35-success](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1r/stealth/landscape-35-success.webp)
