# C方案最終整合｜獨立複核（13A定點修正前版本）
本線未參與主數值研究，未額外執行完整戰鬥；重播僅使用原真實戰鬥journal和合法growth生成器，不呼叫戰鬥模型。
- 原版ff6bbf64486bdba05bb4222df782b5bcd13928a022b473263bf94d6da311c010 / 7b7f424dfb77c7f1f49cf9135ca30223b6ecde238a869f65706ba2f5e336fdf2：200關去HP/ATK後完整結構等同v3c，前35關完整encounter逐欄一致，params/classFactors/stageOverrides不變，9772角色、40唯一王，終王900000HP/205ATK。
- 兩條路徑以固定原growth/runner/driver及合法歷史資料重新生成所有slot、逐場核對原始指紋、選擇、權威摘要與實際進度。全部完整life重播與原summary逐欄相同：
  - 均衡：第470週首通200；285 decisions/487 rows，266次正式嘗試＝200勝66敗，19未決hold不授予通關或消耗嘗試。442新算45精確重用，127粗細配對／75更細。life SHA c4aba43843576cd71db003578637b591add7b1454525be1dfffc23354ff42197。
  - 隨興：第484週首通200；211 decisions/288 rows，210次正式嘗試＝200勝10敗，1未決hold。245新算43精確重用，52粗細配對／25更細。life SHA 4809746daef439b96c526bd62d5bb4eedca1f652d8639127892f13c0afddca23。
  - 88精確重用均獨立核對原真實同inputHash+observation+authorityDigest，不以舊不相容候選結果授予進度。
- coverage-before-13a/coverage原版：200有效通關、196現行契約無剩餘比較旗標覆蓋（105/170/175/180仍不完全收斂）。首關62合格歷史證據，前35舊版合法守門與原編碼依賴隔離，不冒充新版cache。無額外旗標的單一主步也只是契約合格證據，非已證所有指標收斂。
- 6筆precision-trace原始權威digest重現全部一致，原始診斷發現Q-high-0 .00625 中五個13A index2 dependency-timeout；此點須局部修正，原版全路徑即使真實順序通過仍不得冒稱修正後版本證據。其餘代表翻轉不應簡化成單一已證原因。待新版本最小必要驗收及受影響範圍裁決。
