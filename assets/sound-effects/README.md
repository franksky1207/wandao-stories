# 全遊戲共用音效素材

**第四階段正式接線：** [sound-index.json](sound-index.json) 為唯一現行runtime採用索引。123個正式音效（17原創舊、30第二階段原型原檔、76第三階段合法CC0加工）合計4,469,728 bytes，全部沿用原路徑及SHA，不重複保存。369需求、296種效果與829個來源段由正式權威事件投影至相應材質與時機，不以素材或畫面回推判定。

原未採25個正式舊音效及12個候選原型音效（37檔共1,239,130 bytes）在確認正式引用替換後刪除，階段二比較入口已退役。保留 [來源庫](SOURCE-LIBRARY.md)、[第三階段取得與加工證據](../../research/art/battle-av-rebuild/stage3-audio/source-evidence.json)、[退役路徑／SHA與Git基準](../../research/art/battle-av-rebuild/stage4-audio/retired-sounds.json)，不留原始下載包、無用途候選或副本；可由合法來源或原基準還原。rebuild/index.json 為第三階段已採用集合的歷史交付記錄，不是另一路runtime配置。

原檔均PCM16單聲道44.1kHz，部分是原創DSP、其餘採合法CC0來源與加工；來源、用途、作者、原始下載與長期可復查連結依來源庫。現有兩結算聲（G04/G05原創）原樣保留、最高播放優先，BGM淡出、其餘聲槽清空、晚到事件拒播及退出／重試釋放；無修改10首正式BGM，亦無新增音檔。

技術及事件契約見 [src/audio](../../src/audio/README.md)。第四階段實際Chromium 123/123解碼與逐一啟動播放，8組實際BGM＋密集聲音離線混音無削波、1～4倍速隔離生命週期驗證；非人耳聽感與實機Safari驗收。正式實戰跨學院的聽感辨識、疲勞與裝置差異仍待使用者實測。

原始42音效可由Git基準及 tools/generate-battle-sfx.py 在隔離目錄還原歷史配方；勿覆蓋現行123索引或重建已退役比較檔。
