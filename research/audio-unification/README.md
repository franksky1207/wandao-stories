# B線｜全系統音訊統一（正式結案）

**2026-12-29 23:12正式裁決：ChatGPT外部複核A級，使用者已實際遊玩驗收並正式接受。** 六大功能共用架構與既有播放策略封版。9／9有效案例、80／80檢查全通過。實作提交 `c515c952542cdcf14402911f84824fb6a60cd7ad`、發布 `96eb7ac47f9d622a02779056f468a9ed29f70730`，見[獨立發布證據](publication.md)。本次純文件結案不重跑研究／測試、無程式音訊資產修改、不重新發布；A線第2階段繼續量產。

2026-12-29 22:39正式授權，22:43追加A先發布不等B，B完整施工不縮減。主城第4階段iPhone首播原修法已由使用者實機接受，作為不可退步契約。本次只統一既有音訊底層，遊戲規則、結算、正式素材與個別播放策略維持。沒有造音、改音檔或新增原本無聲介面的音樂。

- 核心唯一 `src/audio/shared-audio-manager.mjs` 按可信手勢懶建立原生Context；獨立owner的engine graph/Gain、資料解碼request會員與生命週期，合併同URL解碼、合計64MiB LRU、最後一個consumer取消才abort、無主結果不入cache。
- 可靠啟動：iOS touch pointerdown避免不可信的啟動時序，pointerup/touchend/click原同步resume保留、pending/interrupted/reject的有效手勢可重試、過期請求不能覆蓋已成功狀態。音量0與靜音不擅自解除、切功能不重音。
- 已接線主城BGM＋環境音、音訊工作室、校外戰鬥、校內競賽、特效工作室、關卡玩法工作室（含既有問答及劇情操作聲）。無聲首頁、美術館及純環景原型繼續無聲。保留戰鬥/競賽原音樂池、N03前奏、音效限制、勝敗提示、主城館間同曲及各系統原音量策略。音訊失敗不能阻礙遊鎮或權威結算。
- `app.mjs` 路由以token/isCurrent及隔離mount防止晚到owner、離開前一owner；非BFCache pagehide完整釋放manager，BFCache保留以pageshow復原；普通切換保持已解鎖Context。所有正式live AudioContext建構集中；OfflineAudioContext離線驗收不是第二個live。
- 共用功能技術詳[音訊模組](../../src/audio/README.md)。[獨立實際瀏覽器複核](browser-review.md)及[原始9案例與80項實際檢查](browser-audit.json)；[測試腳本](../../tests/audio/unified-browser.cjs)。6新會話直接入口、可信首次解鎖、受控pending/reject後同Context真RMS、7次跨owner切換、館內外同曲、全域靜音、受控背景恢復、有效PCM及非BFCache pagehide資源釋放均通過，獨立客觀A。獨立測試未使用實體iPhone，不等同真人聽感；使用者其後已實玩接受並正式結案。
- A線版本與B各自提交；B完成後主協調者總整合及統一發布，不更改A的硬角試玩與美術資產。未啟動其他批次。
