# 小型圖示離線工具

使用 Python 3 與 Pillow WebP 支援，不需網路。來源為實際生成的正方形PNG，工具僅切割、縮圖、正式Q95轉檔、歷史WebP同源試驗及記錄；不使用程式重畫正式藝術，不寫manifest、不部署。輸出請放儲存庫外工作暫存，不覆寫既有路徑。切割需先實看原圖，等分只是初始位置；若圖示偏位，提供逐格JSON實際裁框，所有裁框不重疊、不出原圖，重跑用新輸出目錄。不得用裁切把必要物件截去。非正方裁框保持比例，透明填補或以角落背景色補足，記錄原始裁框、原尺寸及最終尺寸。正常方格無額外填補。

~~~sh
python tools/icon_art.py split /tmp/sheet.png --grid 3 --size 256 --output /tmp/math-split
python tools/icon_art.py split /tmp/trophy.png --grid 2 --size 512 --output /tmp/trophy-split
# 自訂邊界時可新增 --boxes /tmp/boxes.json
python tools/icon_art.py convert /tmp/math-split --output /tmp/math-q
# 歷史研究專用 compare（正式量產不再重跑三品質比較）
~~~

- boxes.json 為按固定格序的整數矩形列表，每格 [left,top,right,bottom] 半開區間；3×3需9格、2×2需4格，不跨出或重疊。
- split 輸出原生來源雜湊、尺寸、格序、裁框、透明邊界警示及裁切覆疊圖 crop-review.jpg，另有固定尺寸01.png等同源PNG。四宮格須真透明且保留alpha。邊界數據只輔助，不能以數值取代實際看圖。
- convert 僅輸出封版Q95（lossless=False、method=6、alpha_quality=100、exact=True），同源PNG與Q95比較板、尺寸、SHA、容量及alpha一致性記錄；輸出q95/01.webp～09.webp按格序由主協調者登記至assets/ui/icons/AA/a-01.webp～a-04.webp、b-01.webp～b-04.webp、item.webp。四獎盃按trophies/top8.webp、top4.webp、runnerup.webp、champion.webp；已匯入者不重轉。
- compare（僅歷史研究）使用同一固定尺寸來源PNG一次轉檔Q85/90/95（lossless=False、method=6、alpha_quality=100、exact=True，歷史比較環境；現Q95已封版），核對正常解碼、原尺寸及獎盃alpha逐像素一致；各檔實際bytes、SHA-256、暗／淺底RGB MSE輔助指標、平均及合計容量、9格外推360張估算，輸出metrics.json。實際尺寸256/128/64/32像素（圖示）與512/256/128（獎盃，深淺底），每列同源PNG及Q85/90/95。以實看輪廓、漸層、瑕疵及辨識為判斷，不單看MSE或檔案最小。
- 第一階段用非美術的暫存幾何方格與透明形狀驗證兩種格數、27+12轉檔、alpha及尺寸，非實際美術試驗。第二階段實際試作已獲外部A級及使用者正式採用；本次直接匯入13張既有Q95，不重跑比較。後續40院量產及第七階段已正式結案；主協調者逐院核對原ID、正式路徑、同源原圖、SHA及容量並登記主表。本工具保留供正式開發的離線素材驗證使用，不重啟已封版美術。
