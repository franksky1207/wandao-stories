# 小型圖示離線工具

使用 Python 3 與 Pillow WebP 支援，不需網路。來源為實際生成的正方形PNG，工具僅切割、縮圖、WebP同源試驗及記錄；不使用程式重畫正式藝術，不寫manifest、不部署。輸出請放儲存庫外工作暫存，不覆寫既有路徑。切割需先實看原圖，等分只是初始位置；若圖示偏位，提供逐格JSON實際裁框，所有裁框不重疊、不出原圖，重跑用新輸出目錄。不得用裁切把必要物件截去。非正方裁框保持比例，透明填補或以角落背景色補足，記錄原始裁框、原尺寸及最終尺寸。正常方格無額外填補。

~~~sh
python tools/icon_art.py split /tmp/sheet.png --grid 3 --size 256 --output /tmp/math-split
python tools/icon_art.py split /tmp/trophy.png --grid 2 --size 512 --output /tmp/trophy-split
# 自訂邊界時可新增 --boxes /tmp/boxes.json
python tools/icon_art.py compare /tmp/math-split --output /tmp/math-q
python tools/icon_art.py compare /tmp/trophy-split --output /tmp/trophy-q
~~~

- boxes.json 為按固定格序的整數矩形列表，每格 [left,top,right,bottom] 半開區間；3×3需9格、2×2需4格，不跨出或重疊。
- split 輸出原生來源雜湊、尺寸、格序、裁框、透明邊界警示及裁切覆疊圖 crop-review.jpg，另有固定尺寸01.png等同源PNG。四宮格須真透明且保留alpha。邊界數據只輔助，不能以數值取代實際看圖。
- compare 使用同一固定尺寸來源PNG一次轉檔Q85/90/95（lossless=False、method=6、alpha_quality=100、exact=True，參數是比較條件非已定案品質），核對正常解碼、原尺寸及獎盃alpha逐像素一致；各檔實際bytes、SHA-256、暗／淺底RGB MSE輔助指標、平均及合計容量、9格外推360張估算，輸出metrics.json。實際尺寸256/128/64/32像素（圖示）與512/256/128（獎盃，深淺底），每列同源PNG及Q85/90/95。以實看輪廓、漸層、瑕疵及辨識為判斷，不單看MSE或檔案最小。
- 第一階段用非美術的暫存幾何方格與透明形狀驗證兩種格數、27+12轉檔、alpha及尺寸，非實際美術試驗。第二階段依實際生成結果另記。正式匯入只能在外部複核與使用者裁決後，由主協調者核對原ID、正式路徑、同源原圖、SHA及容量，再登記主表。
