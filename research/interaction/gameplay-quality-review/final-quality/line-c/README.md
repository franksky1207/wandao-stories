# C線（C48–70）趣味性與完整UI／UX重整

範圍23核心、47版本、94題材。每日用量中断前兩項獨立工作線已回報94/94題材實際入口／觸碰操作及19份代表流程 harness 檢查，原暫存測試與程式未寫入遠端，恢復時原工作區不存在。因此本次依具體回報、安全承接可保存的原品質研究 A3/B3、P1–P3及手機複檢證據，**就遺失的直接變更重新施工並重驗**；不冒稱已讀回遺失的19份個別流程記錄。

- [重新恢復逐題操作](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/gameplay-quality-review/final-quality/line-c/recovered-sweep.json)：94/94正式版本–題材實際工作室手機直式390×844入口及普通觸控。94均有實際操作，92歸一化權威狀態變化；C58兩題為前後記錄檢視選項實際改畫面，歸一化刻意忽略frame，另已有完整真勝。無橫向溢出、JS異常。
- [47版完整流程證據索引](version-flow-coverage.json)：47/47每版可追溯至少一組實際合法遊玩，5版為中斷後重建完整流程（C52-2/C58-1/C61-1/C61-2/C65-1）；其餘42版以未受局部規則修改影響的既有完整流程證據＋本次實際題材接觸承接，不誤稱42版於復工後全部盲玩通關。舊A/B研究及改善工程證據是歷史承接，不是本次新增自動化測試計數。掃描為AI經正常介面操作，不是真人主觀樣本。
- [94題矩陣](matrix.tsv)、[JSON](matrix.json)、[分布及最差題材匯總](rollups.json)。趣味前 A67/B25/C2/D0、後 A70/B24/C0/D0；UI／UX前 A46/B42/C6/D0、後 A48/B46/C0/D0。保留B之理由逐題列明，勿將最差題材匯總視為核心機制缺陷。C59 39px操作鍵與盤面相鄰、周邊清楚，保留B，不為人為提高尺寸犧牲遊玩空間。

## 問題與裁決（9組直接受影響題材，趣味3／UI8重疊2）

|問題|前|後|驗收|
|---|---|---|---|
|A06/A12 C52-2（06/21）P4|3/4件固定每件5秒空等；玩家還被實際時間催促，排程深度來自窗口及換隊而非反應。|玩家送件即消耗原固定5秒排程時間，單槽占用和事件順序不變；有未到達隊首才提供主動等到下一到達。思考／實際時鐘／偽造tick均無法改變排程。截止當刻含等號，最早逾期下一ms真敗，換隊及分類不正確仍真拒絕或失敗。真完成回條、時間軸實際占用、目前時間來自權威資料，不提示有效隊列。|[8/8四視口](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/gameplay-quality-review/final-quality/line-c/c52-browser.json) [375×667補2](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/gameplay-quality-review/final-quality/line-c/c52-small-browser.json) ; 真排程15/20秒仍成立，測量牆鐘見實際JSON，無強制空等；桌機錯序真失敗。|
|A08 C58-1:20|三項差異都可從普通後記錄找到，遮住的是沒變的F，側視只是多餘動作。|將A材質變更移到遮板後F，原三個差異、核心規則及操作數不變；08維持兩差異入門。F須從側記錄核對，仍可保留多次自由標記，錯標記真失敗。|[兩題×四視口8/8實際正常按鈕](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/gameplay-quality-review/final-quality/line-c/c58-browser.json)，普通視圖無F後記錄、切側視可見F、精確見證及錯項真失敗。|
|UI C61-1/2四題|核心控制靠近盤面，但狀態在操作區外，選護位時部分拒絕資訊可能離屏。|同一個 aria-live 狀態節點移到觀察圖下方，橫式觀察欄維持黏住，不複製回饋，不改規則。長版護位／未來來球資訊保留非即時閱讀。|[四題×四視口16/16](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/gameplay-quality-review/final-quality/line-c/c61-browser.json)，節點識別維持、實際疊放拒絕、資源不足／失守、每一拍真播放合法成功及重試。|
|UI C65-1兩題|手機格間可按區22px高、25–35px寬，頻繁精細操作不必要。|只在小幅視口的任形切割盤加寬高至40px以上，盤面原權威、保護邊、操作規則不動，非對一刀到底版幾何強制放大。|[兩題×四視口8/8](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/gameplay-quality-review/final-quality/line-c/c65-browser.json)，實際DOM矩形測量觸控目標40px以上，保護拒絕、錯盤真失敗／合法勝／重試。|

[小手機四款實際操作接觸畫面](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/gameplay-quality-review/final-quality/line-c/changed-small.jpg)。本線直接改動四視口40/40正常UI成功，涉及的定點單元 [47/47](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/gameplay-quality-review/final-quality/line-c/c52-c58-units.txt)＋[25/25](https://github.com/franksky1207/wandao-stories/blob/6089c00ab97469adff054b4efbb82d3979616618/research/interaction/gameplay-quality-review/final-quality/line-c/c61-c65-units.txt) =72/72，不重複計算先前中斷前報告的44/44。獨立複核交由主協調者；本線未作物理iPhone／原生Safari驗收。

## P4 C67-2 保留

三視圖輪廓、深度定位、支承、實際總塊數各有作用：P3原兩種錨定檢查（4→3→2合法解變化）與不支承拒絕不是形式規則。前次選格同步及手機對齊已真正修正。23院練習、27院雙錨均保留；不為減字數刪除有意義空間推理。B表示進階三視閱讀負擔，不是仍有C級缺陷。承接其真操作證據（version-flow-coverage）

## 正式量產

保留有實質入門價值的B，不一律提高難度。C48單彎、C49短事件、C53交換兩步、C54短選牌、C63有限取量等不同入門模型具真決策；同版本樣本／進階版及未來自然配置可承接，無需加無意義步數或等待。C52 建議「共享有限時槽＋實際到達與截止」使用可推理虛擬時間；真的反應技巧玩法維持真時序。C58 只有側視對判斷有意義時才用遮板變化。必要觸控命中區尺寸、單一狀態回饋及長面板分層承接正式UI／UX規範。不新增正式美術、模型、動畫或音檔。

