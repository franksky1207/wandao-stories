# 1R-C 施工與自檢：C31 / C32 / C37 / C38

基準 17325fa；原版14題材逐一缺口在 [rules-a.md](../rules-a.md)。保留四核心、八版本、14組原題材及真實玩法，無改動平衡、限額、版規、盤面、素材、音訊或離線答案；新增圖0次。白話引導（目的、第一步、完整成功／未完成、H5思考方向、非答案示例）透過相同各題材 descriptor 接入共用 UI。新增視覺資訊皆是現有程式畫面／文字，不另外載入圖檔或音訊。

- **C31 時序排演**：四題材各目標分開列待完成與已完成。排表即時試演用同一純函式計算目前已安排動作的可公開後果，不使用解題器；錯拍、角色缺冠／缺棒、時段不符、共用杯椅、改向用盡和同拍搶同一傘均有拍號/角色及原因。出錯拍槽有 × 及具體文字，編輯該槽能看到原因，可展開全部當前衝突；實際場景仍保留當拍預演狀態，玩家可逐拍觀看。按「檢查演出」不等動畫也能得真正結果。錯誤後保留排表、場景與問題，不強制重置。
- **C32 裝置解謎**：路線明示兩處展品／花材及出口，按目前安裝零件逐條比較公開距離、抬升、晃動、瓶梗、轉彎及資源需要；不合拒絕顯示原因且不扣電；出口缺件指名、斷電指明站點。未裝齊零件不得以預設值標示能力達成（獨立檢查發現花瓶低梗錯誤標記後補修）。零件特性直顯，不依賴 hover。三相機和三門有逐項實際幾何結果／門幅與聲音級數、共同庫存缺件及已使用所在裝置；相機圖上下6道光和照片縮圖左右6道對應編號1～6。可按現有相容要求繼續調整，不提供自動最佳零件或路徑。
- **C37 雙流機關**：三題材目前厚殼／橋層、水門與港灣、五枚糕屑位置及目的地、脆片是否受雙風合推均分開顯示；目前設定的「本拍預覽」與原權威 forces／movement 共用，只計算眼前一拍的已公開狀態，不搜尋/列舉成功步驟、不自動選方向。錯格、過厚、雙橋、擱淺、錯盤、未雙風合推、材料不足等顯示實際位置/種類/拍數，保留最後盤面。
- **C38 牽引機關**：左／右耳繩掛環、平衡與剩餘繩量；四棚翼／紙手各自目前和目標值，限位指出哪一端碰到哪個上/下限、整對未移動；掛環與掉環、因共繩被迫縮回明確回饋。原本真判定仍是碰環、耦合、機械位置、留繩與成功條件，不加入倒數或步數罰。

## 真規則回歸、實際工作室操作證據

- `node --test tests/interaction/assembly.test.mjs tests/interaction/flow.test.mjs tests/interaction/batch1rc-assembly-flow.test.mjs`：**37/37**，原9+14項與新14項（具體拒絕、失敗原因、狀態變化及缺件回歸）。[輸出](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1rc/assembly-flow/unit-tests.txt)。
- [authority-compare.json](authority-compare.json)：從基準Git源碼重現的固定種子32453對照；4,000個 C31 排表、6,000個 C32 路段/裝件操作、6,000個 C32 機具操作、9,000個 C37 流場操作、9,000個 C38 牽引操作，真實權威狀態與成功／拒絕完全一致（比對時排除新回饋文字、錯誤的軌號細節）。[可重現腳本](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1rc/assembly-flow/authority-compare.mjs)，非額外正式關卡/量產。
- C31/C32 實際桌機全8題材 62/62斷言；手機直、橫各2代表題材及跨玩法清理42/42；[桌機](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1rc/assembly-flow/assembly-desktop-browser.json)／[手機](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1rc/assembly-flow/assembly-mobile-browser.json)。等效失敗判定、正規操作至成功、重置、排演暫停、回播與切換清理；不是盲玩或真人。
- C37/C38 實際 [3視口 × 6題材驗收](flow-browser.md)：18/18；均先錯誤，回饋確認後重置並正常勝利，零 JS／HTTP錯誤。
- 追加 [實際場景定點回饋](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/batch1rc/assembly-flow/direct-feedback-browser.json) 10/10，手機390×844尺寸；花瓶缺梗未達條件/拒絕、相機缺環及6道光標號、排演具體衝突拍槽與終局保留、厚殼超厚位址、紙手限位。保留錄屏式實際截圖；WebP原尺寸壓縮證據，不在正式素材及發布範圍。
- 技術自檢A；UI／場景B建議：現行程式具象圖與控制有清楚動作辨識、條件和定位，但六拍雙軌排演、路線多種機能與多流操作仍需少量垂直捲動；學習深度並非移除。使用者實玩、主觀趣味與人耳音效未驗，實體手機/Safari未驗。獨立審查由其他非施工者承接。
