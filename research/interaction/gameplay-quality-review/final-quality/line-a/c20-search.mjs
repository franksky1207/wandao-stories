// Offline only; bounded state search through authoritative snake input and fixed-beat step.
// Run from repository: node research/interaction/gameplay-quality-review/final-quality/line-a/c20-search.mjs
import {getSnakeFixture,createSnake,startSnake,snakeInput,snakeStep} from '../../../../../src/interaction/challenge/batch5a-d.mjs';
const newF=getSnakeFixture('C20-1:22'),oldF={...newF,foods:[[2,2],[3,2],[1,1]]};
const key=s=>JSON.stringify([s.body,s.dir,s.eaten,s.waiting]);
function step(f,s,d){const n={...s,body:s.body.map(x=>[...x]),events:[],tick:0,beat:0};if(!snakeInput(f,n,d))return null;
 // All between-beat ticks simply increment tick, so jump to the last tick before the normal boundary.
 n.tick=f.period-1;snakeStep(f,n);return n.status==='failure'?null:n;}
function initial(f){let s=createSnake(f);startSnake(s);return s;}
function search(f,prefix='',max=20){
 let s=initial(f);for(const d of prefix){s=step(f,s,d);if(!s)return {prefix,winning:null};}
 let q=[{state:s,route:prefix}],seen=new Set([key(s)]);
 for(let head=0;head<q.length;head++){const {state,route}=q[head];if(state.result?.success)return {prefix,minBeats:route.length,winning:route,seen:seen.size};if(route.length>=max)continue;
  for(const d of 'RDLU'){const n=step(f,state,d);if(n&&!seen.has(key(n))){seen.add(key(n));q.push({state:n,route:route+d});}}
 }
 return {prefix,winning:null,seen:seen.size};
}
console.log(JSON.stringify({old:search(oldF),new:search(newF),directThird:search(newF,'RDRRR'),plannedThird:search(newF,'RDRDRR'),greedyTrap:search(newF,'RDRRRDLDR')},null,2));
