"""Read-only source join audit for Batch 2 contract, not a battle simulation."""
from __future__ import annotations
import argparse, hashlib, json, subprocess
from pathlib import Path
from collections import Counter

def main():
    p=argparse.ArgumentParser()
    p.add_argument("--repo",type=Path,default=Path("."))
    p.add_argument("--source-ref",default="30a899b09c13c9cd690142bb88a169ec73b720ae")
    p.add_argument("--from-worktree",action="store_true",help="Use an exact checkout of source-ref; fingerprints still checked.")
    args=p.parse_args()
    root=args.repo.resolve()
    def read(rel):
        return (root/rel).read_bytes() if args.from_worktree else subprocess.check_output(["git","-C",str(root),"show",f"{args.source_ref}:{rel}"])
    checks=json.loads((Path(__file__).parent/"source-checks.json").read_text())
    for rel, expected in checks["source_checks"].items():
        raw=read(rel)
        assert len(raw)==expected["bytes"] and hashlib.sha256(raw).hexdigest()==expected["sha256"],rel
    matrix=json.loads(read("research/art/battle-stage4-effects.json"))["rows"]
    foes=json.loads(read("research/enemy-ability/battle-enemy-ability-candidates.json"))["rows"]
    order=json.loads(read("research/enemy-ability/unified-visual-order.json"))["rows"]
    nums=json.loads(read("research/balance-model/battle-integrated-candidates.json"))
    effects={x["id"]:x for x in matrix}
    assert len(effects)==len(matrix)==296
    assert Counter(x["category"] for x in matrix)=={"skill":256,"item":40}
    assert sum(len(x["candidate"].get("segments",[])) for x in matrix)==829
    assert len(nums["skills"])==64 and len(nums["items"])==40 and len(nums["nonCombat"])==16
    assert set(effects)=={f"{s['id']}-{tier}" for s in nums["skills"] for tier in ["I","II","III","IV"]}|{x["id"] for x in nums["items"]}
    assert len(foes)==len({f["id"] for f in foes})==80
    assert {x["id"] for x in foes}=={x["id"] for x in order}
    used=Counter()
    for f in foes:
        assert f["basic_attack"]
        is_boss=f["id"].startswith("battle-boss-")
        assert (2<=len(f["skills"])<=4 if is_boss else 1<=len(f["skills"])<=2)
        assert len(f["items"])<=(2 if is_boss else 1)
        for x in f["skills"]+f["items"]:
            assert x["id"] in effects and x["name"]==effects[x["id"]]["name"],(f["id"],x["id"])
            used[x["id"]]+=1
    assert sum(len(f["skills"]) for f in foes)==177
    assert sum(len(f["items"]) for f in foes)==23
    assert len(used)==138
    assert sorted(x["first_stage"] for x in order if x["id"].startswith("battle-boss-"))==list(range(5,201,5))
    print(json.dumps({"checked_sources":len(checks["source_checks"]),"effect_rows":296,"effect_segments":829,"enemy_rows":80,"slots":200,"distinct_effects":len(used),"boss_stages":40,"scope":"source joins only; no gameplay or balance simulated"},ensure_ascii=False))
if __name__=="__main__":main()
