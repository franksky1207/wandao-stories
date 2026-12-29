# 第4階段追加：iPhone Safari 首次啟動音訊定點補修

基準 main `05d5e2060047842fbad9ea10094e5186bbdaf687`，前次公開 `8f216d85079290b42319abc1422e207761a79fbc`。使用者實機：直接主城無聲，先到音訊工作室手動播放後返回主城即正常。此為首次啟動調查，不重新研究音訊引擎。

## 查證與修正

- 音訊工作室先讀索引，再由 `onPress` 的可信 `click` 同步呼叫共用 `engine.unlock()`；主城另有自己的 `CityAudio` owner、另建 AudioContext，離開音訊工作室時該工作室 context 會關閉，並未共用同一個 context。先在工作室播放會使同頁先經過有效媒體手勢，但不代表主城已取得永久授權。
- 確認主城原始程式以 `pointerdown`（含 touch）先呼叫 `unlock()`，沒有觸控 release 事件的顯式重試；`unlockPending` 可持續等待先前未完成的 resume，抑制後續有效手勢。另有網路索引在 AudioContext 啟動之後才載入、混音節點再建立的時序差異。這些是可重現的程式缺陷，與實機回報高度吻合；實體 Safari 未取得 AudioContext 狀態或拒播錯誤，不能宣稱已證明其唯一底層原因。
- 採用音訊工作室的既有路徑：主城預備索引（不建立 Context），可信的觸控 pointerup／touchend 或 click 中同步建立音訊圖及解鎖；滑鼠 pointerdown 及鍵盤維持可用。慢速索引時先同步呼叫原生 resume；已 pending 且 Context 仍 suspended 時接受下一次有效手勢，過期嘗試不得重啟曲目。Canvas 移動不因音訊等待而中斷。
- 若尚未解鎖／中斷，提供「點一下開啟音樂」，完整 click 事件才由備援按鈕啟動，避免觸控放開後按鈕消失導致額外操作。主動靜音與音量 0 不顯示要求發聲的按鈕，也不解除設定。已 running 的播放不被後續操作重新啟動。頁面退出解除事件、關閉 owner/context。
- 共用音訊引擎、音訊工作室、校外戰鬥、競賽、所有曲目與其他美術零變更。導師遊戲 33a95788 的首播修法也是可信 click 內啟動並保留可操作恢復，不直接移植其不同的 HTML Audio 架構。

## 定點驗收

Node 定點 8/8（主城音訊 owner、模擬未完成 resume、共用引擎、獨立音量偏好及競賽曲池）。真實 Chromium 行動觸控視口 390×844：全新會話直接進入 #city，初始 Context 數 0；實際觸控 release 開啟，播放時鐘前進及混音輸出 RMS 非零。環境音設為 0，以便量測目的地 BGM 通道。另測受控 resume 永久 pending 及拒播直到備援按鈕 click；重試後維持唯一 Context／曲目啟動一次，正常接續，不強制解除靜音。正常及 pending 場景另驗證手動切歌、靜音零輸出、解除靜音、活動總廳往返不中斷、音訊工作室獨立 owner 實際播放，無 JS 異常。原始量測見 [first-audio-start.jsonl](evidence/first-audio-start.jsonl)。該證據是 Chromium 觸控及受控拒播，**不等於實體 iPhone Safari 通過**。不重跑 128 動線、大型戰鬥或其他封版驗收。後續使用者實機確認首次音訊問題已排除，ChatGPT外部複核A級，正式接受。

## 公開發布

- 正式建置來源 main：`52f86bbe46d136422fa8ba01085faef97632b379`。
- gh-pages：`7d81c89a2c6ae66b921d0237a618877237287707`。沿用統一 CONTEST 建置工具；196/196 遠端 Git blob 與建置一致，190 檔不變，6 檔差異（3 程式、3 發布資訊），0 刪除。2,438 既有固定資產依賴雜湊不變。
- GitHub Pages 切換後，6/6 改動檔案公開 HTTP 逐位元比對一致。
- 另以真實 Chromium 390×844 觸控新會話直接打開公開 #city：頁面來源 SHA 為 52f86bb，首觸 pointerup:touch 具有效使用者啟動、Context running，時鐘前進、目的地 BGM RMS 0.08821672868093722、再次觸碰後 trackStarts=1，無 JS 異常。未訪音訊工作室。公開證據列已加入 JSONL。當時實體 iPhone Safari 保留給使用者驗收；其後使用者已實機確認通過。未取得全裝置或整機耗電、發熱等測試，不另列待辦。
- [新版主城試玩](https://franksky1207.github.io/wandao-stories/test/web/development-center/?v=52f86bb#city)。本次純驗收文件後續提交不再部署。
