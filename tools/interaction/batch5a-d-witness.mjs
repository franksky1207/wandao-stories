// M11 only: fixed legal direction replay and collision counterexample.
import {getSnakeFixture,createSnake,startSnake,snakeInput,snakeStep} from '../../src/interaction/challenge/batch5a-d.mjs';
export const snakeWitness={'C20-1:11':'RULU','C20-1:22':'RDRDRRULLLUUU','C20-2:25':'URDRUUL','C20-2:06':'RDLLURURRRDDDRUUU'};
export function replay(key,seq=snakeWitness[key]){const f=getSnakeFixture(key),s=createSnake(f);startSnake(s);for(const d of seq){if(s.result)break;if(!snakeInput(f,s,d))throw Error('invalid witness '+key);for(let t=0;t<f.period;t++)snakeStep(f,s);}return s;}
if(process.argv[1]?.endsWith('batch5a-d-witness.mjs'))console.log(JSON.stringify(Object.keys(snakeWitness).map(key=>({key,witness:snakeWitness[key],result:replay(key)})),null,2));
