# 953ad37a 最終清潔建置｜實際門禁後玩法回歸

使用完整下載後的同一 Chromium 持久profile，由門禁進入，未以工程測試旁路冒充正式入口。兩段共14個直接入口/子情境、11個正式測試分類入口，全數成功；六視口已完成下載門禁可見控制44px、寬高及頁面實際檢查。原研究及數值權威不重跑。

[機讀結果](results.json)：0 JS頁面錯誤、0 HTTP錯誤、0外部raw runtime資源請求。推薦研習Worker實際由canonical鎖定版本載入；5秒研習一次結果、正式工坊製作、新裝備比較、實際競賽結算/返回、校外第1關完整戰鬥與返回、存檔情境、問答/挑戰/劇情入口、紀事、戰力、美術與音訊均可操作。其他合法跨系統真結算見[B](../b/README.md)、[C](../c/README.md)。不將單次入口試玩視為所有158版本/200關重驗。

- [已下載手機門禁](gate-390x844.jpg)、[橫向](gate-844x390.jpg)、[測試中心](home.jpg)。
- [實際製作](route-role-scenario-workshop.jpg)、[研習結果](route-study.jpg)、[競賽返回](route-contest.jpg)、[戰鬥真結果](actual-battle-result.jpg)。
- [美術工作室](route-art.jpg)、[音樂與音效](route-audio.jpg)。

[重現腳本](../../../tests/immersive/u41-resource-routes.browser.cjs)。原測試兩個誤判已修正：不計隱藏清除確認的0px子按鈕；預設已選定的推薦研習不再點擊disabled按鈕。第一段既有實測保留，第二段成功接續，無遊戲程式修補或重跑大型驗收。

另以現行正式程式的既有隔離[館舍驗收腳本](../../../tests/immersive/cd-stage1-appearance.browser.cjs)於390×844實際操作住宅、造型購買換裝、性別變更及室內返回；[合法狀態及回執畫面](appearance-portrait.json)、[住宅呈現](appearance-residence.jpg)均通過，0 JS/HTTP錯誤。本項以正式模組的原有測試fixture進行，不另宣稱為門禁後公開流程。
