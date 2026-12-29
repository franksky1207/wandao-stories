# 正式結案研究、歷史證據及方案驗證（非施工授權）

**2026-12-27校外對戰第3批正式結案：** [正式200關唯一入口](balance-model/off-campus-v2/formal-200.json)、[C整合實證](balance-model/off-campus-v2/study3-bf/endgame/final-c/README.md)；3／8結案，原C/v3c/A/B歷史比較。精度承接第7、8批，群魔亂舞為未啟動構想；其餘批未授權。

## 用途、內容與管理
保留可追查的證據、比較、限制及後續裁決。初始化只匯入仍適用的容量摘要與各院精選資料，不存原始Word。

## 敵方能力配置與登場順序

- [80種敵方能力配置及登場順序專項研究](enemy-ability/README.md)：雙研究者160筆實圖排序及160組配置、80組整合與獨立複核；外部A級及使用者正式結案，80組正式採納，非新版200關數值驗證。

## 數值研究入口

[全系統數值平衡研究](../全系統數值平衡研究.md)是統一的數值證據與候選報告，[遊戲玩法構想](../遊戲玩法構想.md)是正式主規劃。
- [跨系統模型](balance-model/README.md)：舊參數、整合模型、裝備及戰鬥代理。
- [現實時間養成](progression-time/README.md)：新舊方案、技能里程碑與現實日帳本。
- [競賽研究與重現](balance-model/README.md#校內競賽)：13 項循環、四軸海選與三級對手。
- 早期草案保留程式／結果；原始輸入先從 Git 取得，勿以新規劃代入：`git archive 5c4d87ad76d77ee09f968e25fa2cf02890941e97 -- 遊戲玩法構想.md 學院能力規模研究.md 研習數值系統研究.md | tar -x -C /tmp/wandao-early-inputs`（先建立暫存資料夾），再 `node research/long-term-balance.mjs /tmp/wandao-early-inputs > /tmp/wandao-early-results.json`。

## 全校橫向研究（16批正式結案）

[正式成果索引](../四十院整體橫向研究規劃.md)及[第16批整合結案](全校橫向研究/16-全校整合及最終裁決.md)。原01–16正文與研究程式資料保留；不以歷史待辦觸發重研。

## 主城獨立專項（第0～4階段正式結案）
- [主城專項入口](main-city/README.md)：現行第0～5階段、已結案本體及歷史研究驗收；第5階段正式接線未授權。

## 本目錄其他研究
- [academies](academies/README.md)：學院容量、體驗差異與跨院反證
- [art](art/README.md)：素材可用性、背景成本及[全校120景橫向美術研究](art/全校120景橫向美術研究.md)、[住宅美術與配置規劃](art/住宅美術與配置規劃.md)、[40棟住宅美術正式結案及全階段研究](art/全校40棟住宅橫向美術研究.md)
- [characters](characters/README.md)：人物配對、連續性及視覺方向
- [chronicles](chronicles/README.md)：揭露粒度、防劇透與內容關聯
- [interaction](interaction/README.md)：閱讀、操作及完成條件原型
- [stories](stories/README.md)：故事原型、入口與路由可用性
- [technical](technical/README.md)：格式、存檔、發布與部署可行性
- [world](world/README.md)：共同法則和世界影響，保密先於入庫

## 前置條件、後續與驗收
待使用者確認才進 docs/ 或正式資料；標明樣本不是正式節點。 有新項目時，查核來源、適用狀態和連結；同步更新此索引、[交接](../HANDOVER.md) 與相關權威檔。

## 相關文件
- [研究報告](../templates/research/研究報告.md)
- [17-正式決策紀錄](../docs/17-正式決策紀錄.md)
- [專案首頁](../README.md)

## 學院環景專項

[環景專項入口（正式結案）](panorama/README.md)：兩階段研究、161景正式衍生、使用者已實玩接受；不再生圖或重開驗收。[造型旋轉研究（已終止、不採用）](art/outfit-rotation/README.md)保留歷史技術證據，不列後續工程。

## 全系統音訊統一

[B線專項（正式結案）](audio-unification/README.md)：外審A級及使用者已實玩接受，9／9案例、80／80檢查通過；現有所有實作的音訊owner、手勢啟動與切換、按需管理及真實數位輸出複核；不新增資產或改玩法。
