# 獨立瀏覽器複核｜B線正式結案摘要

6功能直接入口36/36、受控故障8/8、交叉切換35/35及共通檢查，9有效案例80項全部通過。真Chromium驗證：
- 各入口可信首播、原生播放時間前進、目的端PCM非零、退出聲源及owner歸零。
- 主城往返活動總廳同曲繼續，場景暫停不斷BGM。全域靜音近零輸出、解除靜音恢復，受控visibility事件停聲／恢復。
- 音訊→特效→關卡→競賽→戰鬥→主城→音訊7次切換皆保留Context ID=1，前一owner清除，共用解碼cache≤64MiB；離開頁面非BFCache原生Context closed且cache=0。
- 受控resume pending與NotAllowedError由下一可信手勢恢復，同Context running、RMS約0.1059575、BGM只開始1次，未訪其他工作室、未解除靜音設定。

外審A級與23:12使用者實玩正式接受；受控Chromium不是實體Safari或全裝置測試。正式音檔、規則及音量設定均未改。原始證據留[固定Git基準](https://github.com/franksky1207/wandao-stories/tree/6089c00ab97469adff054b4efbb82d3979616618/research/audio-unification)，可按需使用既有 `tests/audio/unified-browser.cjs` 定點複驗，不重跑已結案研究。
