# C線第四輪｜20/40/25/15結構研究證據

本目錄研究基準 main `b7691268597d60899f5e4849196f0a898869e679`；未修改正式數值、程式或美術。N約25%已定案，其餘比例為指定優先研究，不是正式裁決。

- [C研究章節.md](C研究章節.md)：完整方法、各候選比較、三類及四階/40院分布、B因果用途及疲乏反例、Q/C負荷、依存與難度限制。
- [input.json](input.json)：沿用第三輪實際正式索引精簡快照，五份正式資料blob重新核對皆一致。來源main及本次設計blob在檔內。
- [reproduce.mjs](reproduce.mjs)：Node.js可重現腳本，不依賴外部套件；執行後在此目錄產生summary.json及proposed-configuration.json，不重跑前輪。
- [summary.json](summary.json)：驗證結果、逐院、逐階、難度標籤、目的類型和八個局部鄰近配置全部數據。
- [proposed-configuration.json.gz](proposed-configuration.json.gz)：主候選480個取得目標、6,720節完整合成配置；解壓即可讀取，未正式創作或驗證任務劇情、敵軍、實際戰鬥或玩法。

主候選Q1,344/C2,688/N1,680/B1,008；112禁戰目標零B、368正難度目標暫各有B僅研究假設。另八個局部改為無B案例不代表符合正式難度條件。用途及敵群戰術標籤只是待創作、待驗收候選。依存480節/440邊無循環，不證明戰鬥可達性；全校理論額度下界並非實際遊玩時數或完成天數。

重現：`node reproduce.mjs`；如需壓縮比較，`gzip -n -f proposed-configuration.json`。
