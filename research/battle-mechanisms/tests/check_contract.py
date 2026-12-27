"""工作07候選契約的有限清單及終局布林測例；非技能/數值/AI/正式200關模擬。"""
import json
from fractions import Fraction
from pathlib import Path

def resolve_after_settlement(*, now, limit, player_alive, ordered_roster, pending, live, dead, is_boss, boss_id=None):
    """讀權威結算後的快照；不發生傷害、治療或生成。"""
    roster=set(ordered_roster)
    assert len(roster)==len(ordered_roster) and len(roster)>0, "正式預定ID必須非空且唯一"
    assert pending.isdisjoint(live) and pending.isdisjoint(dead) and live.isdisjoint(dead)
    assert roster==pending|live|dead, "預定敵分帳守恆，漏生成不是死亡"
    assert (boss_id in roster) if is_boss else (boss_id is None)
    assert now<=limit, "不可在時限以後進行權威結算"
    if not player_alive:
        return "fail_death"
    if not pending and not live and dead==roster:
        return "win"
    if now==limit: return "fail_timeout"
    return "ongoing"

def release_cohorts(now, dt, pending_cohorts, current_live, last_release_tick, accelerated):
    """單次決策、不得在同一邏輯步連續補波；預定波內容不修改。"""
    released=[]; tail=list(pending_cohorts)
    while tail and tail[0][0] <= now:
        released.extend(tail.pop(0)[1])
    # 同一期有到期波則保持之，本拍不要另外提早下一波；只在上一拍淨空後推進
    if not released and tail and not current_live and accelerated and now>=last_release_tick+dt:
        released.extend(tail.pop(0)[1])
    return released,tail

def validate_plan(rows, limit, is_boss, boss_id=None):
    flattened=[i for t, ids in rows for i in ids]
    return (bool(flattened) and rows[0][0]==0 and all(0<=t<limit and ids for t,ids in rows) and
            [t for t, ids in rows]==sorted(t for t,ids in rows) and len(flattened)==len(set(flattened)) and
            ((boss_id in flattened and boss_id is not None) if is_boss else boss_id is None))

# 語意測試採完全人工構成的ID與時間；不借真實敵方傷害或生成數值。
tests=[]
def check(id, got, expected, note):
    ok=got==expected; tests.append({"id":id,"actual":got,"expected":expected,"pass":ok,"note":note}); assert ok, (id,got,expected)
def state(now=0,alive=True, pending=(), live=(), dead=(), plan=("E1","E2"), boss_id=None, limit=120):
    return resolve_after_settlement(now=now,limit=limit,player_alive=alive,ordered_roster=plan,pending=set(pending),live=set(live),dead=set(dead),is_boss=boss_id is not None,boss_id=boss_id)
def rejects(id, cb, note):
    try: cb(); got=False
    except AssertionError: got=True
    check(id,got,True,note)
check("T01",state(live=("E1",),pending=("E2",)),"ongoing","開局敵已生成且未全滅")
check("T02",state(now=4,pending=("E2",),dead=("E1",)),"ongoing","暫空場但未生成敵尚有1")
check("T03",state(now=8,dead=("E1","E2")),"win","清場完成後自然結束，無120秒最低等待")
check("T04",state(now=5,pending=("E2",),dead=("B1",),plan=("B1","E2"),boss_id="B1"),"ongoing","王先倒但尚有預定小怪")
check("T05",state(now=6,live=("E2",),dead=("B1",),plan=("B1","E2"),boss_id="B1"),"ongoing","王先倒但已登場小怪仍活")
check("T06",state(now=6,live=("B1",),dead=("E2",),plan=("B1","E2"),boss_id="B1"),"ongoing","小怪全死；王仍活")
check("T07",state(now=6,dead=("B1","E2"),plan=("B1","E2"),boss_id="B1"),"win","王與預定小怪皆死")
check("T08",state(now=1,dead=("E1","E2"),alive=False),"fail_death","同刻全滅與玩家死亡；權威結果未存活")
check("T09",state(now=120,dead=("E1","E2")),"win","上限瞬間全滅且活")
check("T10",state(now=120,dead=("E1",),live=("E2",)),"fail_timeout","逾時且有活體")
check("T11",state(now=120,dead=("E1",),pending=("E2",)),"fail_timeout","逾時仍有未生成，無漏怪勝利")
check("T12",state(now=120,dead=("E1","E2"),alive=False),"fail_death","時限瞬間同死仍失敗")
check("T13",state(now=3,dead=("E1","E2")),"win","在途召物／尾段／純畫面不改計入名單，不等待未來")
check("T14",state(now=3,dead=("E1",),live=("E2",)),"ongoing","敵合法自療後仍活且不能復活死者；快照只看活體")
rejects("T15",lambda:state(now=121,dead=("E1","E2")),"上限以後事件無勝負翻案")
rejects("T16",lambda:state(dead=("E1",),plan=("E1","E2")),"漏ID不能當已清場")
rejects("T17",lambda:state(dead=("E1",),live=("E1","E2")),"重複死亡/活體分帳拒絕")
rejects("T18",lambda:state(plan=(),live=(),dead=()),"空正式敵名單不允許空勝")
rejects("T19",lambda:state(plan=("E1","E1"),dead=("E1",)),"重複個體ID拒絕")
check("T20",validate_plan([(0,["E1"]),(30,["E2"])],120,False),True,"合法關卡排程")
check("T21",validate_plan([(0,["E1"]),(120,["E2"])],120,False),False,"末秒未生成敵是排程配置錯誤，非免除末秒清場")
check("T22",validate_plan([(0,["E1"]),(30,["E1"])],120,False),False,"不能重複生成同ID")
check("T23",validate_plan([(0,["B1","E1"])],180,True,"B1"),True,"王於開局即有合法預定生成事件")
check("T24",validate_plan([(0,["E1"])],180,True,"B1"),False,"魔王關不得缺指定王")
rows=[(0,["E1"]),(30,["E2"]),(60,["E3"])]
a,tail=release_cohorts(0,1,rows,[],0,True);check("T25",a,["E1"],"首波開局生成")
a2,tail2=release_cohorts(5,1,tail,[],0,True);check("T26",a2,["E2"],"空場提前放下一個有限波，不改成長或名單")
a3,tail3=release_cohorts(5,1,tail2,[],5,True);check("T27",a3,[],"不在同一拍空場發動無限波次")
a4,tail4=release_cohorts(6,1,tail2,["E2"],5,True);check("T28",a4,[],"前波未全滅且未到預定時刻，不提前")
a5,tail5=release_cohorts(60,1,tail2,["E2"],5,True);check("T29",a5,["E3"],"到預定時刻即新生成，不需等待前波")
a6,tail6=release_cohorts(5,1,tail,[],0,False);check("T30",a6,[],"固定節奏替代方案保留空場至預定到點")
check("T31",set(a+a2+a5),{"E1","E2","E3"},"加速但不改一個預定敵ID；守恆")
# 以外層實時間分組投遞同一合成權威遊戲時間快照，非正式倍速效能測試。
game_events=[(0,"spawn_E1"),(4,"kill_E1"),(5,"spawn_E2"),(7,"kill_E2"),(7,"settlement_win")]
traces={str(speed):[(str(Fraction(t,speed)),t,e) for t,e in game_events] for speed in range(1,5)}
for speed,trace in traces.items():
    check("T32x"+speed,[(t,e) for _,t,e in trace],game_events,"外層時間除以倍率，不重排同刻或遺漏遊戲時間事件")
# 對合法同刻先攻的反例僅將權威事件先後人工列明，終局快照因合法順序改變。
check("T36",state(now=9,dead=("E1","E2"),alive=True),"win","玩家當刻先攻消滅本欲發新根的最後敵，該根取消")
check("T37",state(now=9,dead=("E1","E2"),alive=False),"fail_death","若既已承諾且依來源仍合法的敵尾段在同刻殺玩家，終局失敗，非畫面決定")
# 暫停／離開／唯一結算僅用抽象快照，不指定正式存檔 schema。
def elapsed_game(t0, real_elapsed, speed, paused):
    return t0 if paused else t0+real_elapsed*speed
check("T38",elapsed_game(30,100,4,True),30,"切背景/暫停，無離線快進")
check("T39",elapsed_game(30,5,2,False),40,"恢復後同一邏輯時間續進，不補逾時")
def apply_result(project, attempt_id, level, week, result):
    # Contract-level projection only: transaction either entire committed or none.
    if result=="win" and level==project["highest_cleared"]+1:
        return {"highest_cleared":level,"first_clear_week":{**project["first_clear_week"],str(level):week},"last_committed_attempt":attempt_id}
    return project
p0={"highest_cleared":0,"first_clear_week":{},"last_committed_attempt":None}
p1=apply_result(p0,"A1",1,7,"win")
check("T40",p1["highest_cleared"],1,"第一次合法勝利只進度一次")
check("T41",apply_result(p1,"A1",1,8,"win"),p1,"重送通知不重算首次週次")
check("T42",apply_result(p0,"A2",1,7,"fail_death"),p0,"失敗無養成/進度變動")
check("T43",apply_result(p0,"A3",1,7,"abandon"),p0,"離開未完結局，無持久局內進度")
check("T44",apply_result(p0,"A4",2,7,"win"),p0,"不可未解鎖跳關")
# Serialize sets in a stable way.
result={"scope":"synthetic logical fixtures only, no real battle simulation","count":len(tests),"passed":sum(x["pass"] for x in tests),"tests":tests,"speed_trace":traces}
Path(__file__).with_name("results.json").write_text(json.dumps(result,ensure_ascii=False,indent=2,default=lambda a:sorted(a))+"\n")
print(result["count"],result["passed"])
