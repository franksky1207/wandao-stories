# 戰鬥尺寸隔離研究原型（第1批，未裁決）

沿用已結案 `../battle-art/` 正式素材及錨點渲染經驗；四欄共享確定性時間與位置，純顯示研究。沒有正式技能、敵方AI、模擬判定、傷害、碰撞解算或遊戲狀態。

從儲存庫根執行 `python -m http.server 8769 --bind 127.0.0.1`，瀏覽 `http://127.0.0.1:8769/research/prototypes/battle-size-study/`。手機與桌機比較可切換 360/720 CSS px，原型會依 DPR 製作實際畫布；視窗小於所選 CSS 尺寸時，CSS縮小顯示，固定比較截圖則讀回實際畫布。場景按固定脚本運動，不依方案調整位置；edgeWide 是刻意裁切壓力，safeWide 是固定安全位置對照。浮空只改顯示與陰影，全部地面接觸錨點不動。鏡像依正式索引許可。投影圈可在歷史或M間切換，預設關閉，兩種圈不是正式碰撞解算。

`atlas.py`、`verify.py`、`portable.py`、`overlay_verify.py` 供離線重現（用法參考專項研究）。驗證腳本需 Python Pillow、Playwright 及可用 Chromium，不屬遊戲依賴。
