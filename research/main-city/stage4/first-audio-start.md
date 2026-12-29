# iPhone Safari第一次音訊起播｜定點補修正式結案

原問題：直接主城無聲，到音訊工作室手動播放後才正常；先前主城觸控pointerdown與未完成resume的pending阻礙後續有效手勢。修正：可信pointerup／touchend或click同步解鎖，pending且suspended的Context允許下一次有效手勢重試，過期請求不得覆蓋已開始曲目；必要時出現「點一下開啟音樂」，不擅自解除靜音或音量0，已running音樂不得重新啟動。真正退出解除事件、清理owner；B線後續統一至頁面唯一AudioContext，以[音訊生命週期](../../audio-unification/README.md)為現在權威，不重引入獨立Context。

原定點8/8，Chromium新會話首觸前Context 0、後同一Context，時間前進、目的端RMS 0.08821672868093722；受控pending及拒播後可信click恢復，館內延續與音量／靜音正常。原模擬不等於實體Safari；其後使用者實機確認，ChatGPT外審A正式接受。原發布來源 `52f86bbe46d136422fa8ba01085faef97632b379`、gh-pages `7d81c89a2c6ae66b921d0237a618877237287707`，196/196 Git與6/6公開改動檔比對一致，原始JSONL及過程[固定Git基準](https://github.com/franksky1207/wandao-stories/tree/6089c00ab97469adff054b4efbb82d3979616618/research/main-city/stage4)。歷史證據不重跑。
