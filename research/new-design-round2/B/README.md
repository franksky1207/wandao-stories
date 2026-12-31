# B線第二輪證據（研究，不是正式數學模型）
詳 B-study.md。資料皆為實際執行的候選數值，非正式裁決。gzip無損保存。
復現：Node 以 sim.mjs coarse / reserve / fine / long / detail 執行，候選JSON與腳本置同一工作目錄（詳報告）。解包：gzip -dk coarse.json.gz reserve.json.gz fine.json.gz long.json.gz；cat detail.json.gz.part-* > detail.json.gz && gzip -dk detail.json.gz。分片只為傳輸，與原始gzip SHA256相同。
