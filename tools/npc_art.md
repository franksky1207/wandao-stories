# NPC離線素材輔助工具

`npc_art.py` 適用已完成生成側自檢及獨立美術驗收的NPC透明圖。它只做可重複的技術量測、正式參數轉檔、暫時比較圖及實景疊圖；**不自行評ABCD、不代替實際逐張看圖、不自動修圖、不登記主表、也不執行Git**。正式素材仍由主協調者依SOP匯入。

## 環境與準備

- Python 3.9以上、支援WebP的Pillow（本次CLI驗證：Python環境的Pillow 13.0.0、libwebp 1.6.0）。
- 無網路、ImageGen、NumPy、資料庫或其他外掛依賴。
- 先在儲存庫**外**建立暫存目錄，例如 `mkdir -p /tmp/npc-art`。工具只寫入新檔，不覆寫任何現有檔案、不允許寫入Git工作樹或任何名為 `assets` 的目錄。改用新的暫存檔名可重跑；確認正式讀回後清掉暫存。
- 以下示例的 `/tmp/npc-art/...` 代表實際已驗收來源或暫存檔；執行時請替換為實際位置。所有命令將結構化JSON報告列至標準輸出，可另將報告導向暫存檔。

## CLI

### inspect：格式、解碼、尺寸、容量、SHA-256、透明度

```sh
python tools/npc_art.py inspect /tmp/npc-art/01-01.webp --reference /tmp/npc-art/01-01.png
```

可接受多個圖片，依實際解碼回報格式、模式、原始alpha/透明資訊、尺寸、位元組容量、雜湊；包含alpha極值、0／255／半透明像素數、alpha 1–7／≥8像素數、原始非零alpha bbox、alpha≥8可見bbox及四側安全邊距（像素／長邊百分比；低於建議1.5%僅提示實看，不是硬性門檻）。座標為半開區間 `[左, 上, 右, 下)`，margin則為 `[左, 上, 右, 下]`。8是量測門檻，不是清除門檻。若使用reference，將實際解碼來源和目標逐像素比對alpha、差異最大值及可見bbox。警示不等於自動駁回，亦不等於已驗收。

### convert：新透明PNG一次編碼

```sh
python tools/npc_art.py convert /tmp/npc-art/new-01-01.png --output /tmp/npc-art/new-01-01-q95.webp
```

正式Q95有損編碼參數固定 `lossless=False, quality=95, method=6, alpha_quality=100, exact=True`。只接受實際解碼為透明PNG的新來源，不接受WebP二次編碼。保留原生尺寸、RGB與alpha輸入，不事先裁切、去背、放大或修補；寫出前從記憶體重新解碼、核對格式、尺寸與完整alpha逐像素相同，不符即拒絕輸出。此指令不可再次處理已裁決正式採用的第一批Q95候選；直接使用已確認原檔，核對雜湊即可。

### compare：實際深淺色對照

```sh
python tools/npc_art.py compare /tmp/npc-art/01-01.png /tmp/npc-art/01-01.webp --output /tmp/npc-art/01-01-compare.png
```

每欄依CLI順序放一張完整原生像素圖，上列深底(#161924)，下列淺底(#F4F0E4)。不裁、不縮原像素。對照PNG是暫存，需實際看整圖及必要原像素局部（尤其髮絲、手部、瓷片、透明空隙）才可確認品質。

### compose：實景單人、雙人、對話亮度

```sh
python tools/npc_art.py compose assets/backgrounds/01/01-01.webp \
  --actor /tmp/npc-art/01-01.webp --output /tmp/npc-art/single.png
python tools/npc_art.py compose assets/backgrounds/01/01-02.webp \
  --actor /tmp/npc-art/01-01.webp \
  --actor /tmp/npc-art/01-02.webp .60 .73 .93 \
  --speaker 1 --output /tmp/npc-art/pair.png
```

- 每位角色 `--actor PATH [HEIGHT CENTER_X FOOT_Y BRIGHTNESS]`，一至兩位，省略後方參數則使用預設。百分比以0～1比例輸入（例 .55）；HEIGHT依實際場景高度，CENTER_X依場景寬度，FOOT_Y依高度，BRIGHTNESS為RGB倍率。
- 預設可見高度55%；單人橫向中心50%、雙人29%及73%；預設腳底錨點93%。一般人形55%～60%的既定方向與特殊造型可藉每位角色獨立覆寫，例如第二位 .60 高。這不是遊戲正式座標配置，也非硬性配額。
- `--speaker 1` 或 `--speaker 2` 時，非說話者預設RGB亮度85%，說話者100%；明示每位BRIGHTNESS可覆寫，不改alpha。
- 依alpha≥8可見bbox等比例縮放到目標高度，再算放置點，場景預覽包含原圖alpha，原檔不會改變。此預覽縮放不構成正式素材重採樣。
- 報告每位人物的目標/實際可見像素高度、縮放係數、實際位置、bounds及越界警示，雙人另給bbox相交與實際場景內兩個遮罩皆≥8的像素數。若越界將明確警示預覽裁切；數字不能取代人物腳底、視覺比例、遮擋、場景適配及畫面可讀性的人工檢視。

## 首院輕量CLI驗證（2026-12-25）

以已完成試作的1024×1536 PNG及既有Q95檔為**唯讀**輸入、原1254×1254數學學院三景為背景；不重做生成、研究、正式候選編碼或獨立審查。

| 驗證 | 實際輸出 |
|---|---|
| inspect 洛芙既有Q95對原PNG | WEBP；388,028 bytes；SHA-256 `93534c46c2c7ce0a853fa3704da7550e03e4c16ef7bf5647410ad44f5b6083b9`；alpha差異0像素、最大差0，bbox相同；可見bbox [148,8,847,1530]，margin [148,8,177,6]，狹邊警示 |
| compare 百面既有Q95對原PNG | 2048×3072原生兩欄兩列；alpha差異0像素、最大差0，bbox相同 |
| compose 廣場洛芙單人 | 實際高度690px，bbox [469,476,786,1166]，無越界 |
| compose 立證宮雙人、洛芙說話、百面特殊高度60% | 洛芙690px、bbox [205,476,522,1166]、亮度1；百面753px、bbox [707,413,1124,1166]、亮度0.85；無越界、bbox不重疊、雙遮罩相交0像素；實際看圖確認單人/雙人預覽 |
| compose 原野故意錯置的警示測試 | 洛芙bbox左界-8px，正確觸發越界裁切警示；另與百面重疊，bbox相交、場景內雙遮罩相交52,404像素，正確觸發重疊警示；該預覽不作採用 |
| convert 新建48×52透明合成技術樣本（非正式NPC） | 384 bytes，實際透明WebP；原尺寸、alpha逐像素差異0、最大差0，bbox相同；參數Q95、method6、alpha_quality100、exact True、lossless False |
| 安全限制 | 以既有Q95為轉檔來源、覆寫現有輸出、輸出至儲存庫三種操作皆被拒，退出碼2 |

上述CLI輸出及圖檔均為暫存；正式採用的Q95候選沒有重轉。工具不得據此次驗證自行判定後續NPC美術通過，亦不得用bbox驗證取代肉眼。
