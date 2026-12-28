/** M11 only, legal public draft histories. No player imports. */
import {getDraftFixture,createDraftState,reduceDraft,summarizeDraft,listDraftFixtures} from '../../src/interaction/challenge/batch4b-d.mjs';
export const draftWitness={
 'C54-1:35':{win:['A','C','E'],alt:['A','E','C'],lose:['B','C','E']},
 'C54-1:10':{win:['A','C','E'],alt:['A','E','C'],lose:['B','C','E']},
 'C54-2:20':{win:['H','A','C','E'],alt:['G','A','C','E'],lose:['B','C','E','G']},
 'C54-2:26':{win:['F','G','E','B'],alt:['H','G','B','E'],lose:['A','B','E','F']}
};
export function replayDraft(key,seq=draftWitness[key].win){const f=getDraftFixture(key);let s=createDraftState(f);for(const id of seq)s=reduceDraft(f,s,{type:'choose',id});return {state:s,summary:summarizeDraft(f,s)};}
export function enumerateDraft(key){
 const f=getDraftFixture(key),initial=createDraftState(f),examples={wins:[],losses:[]},counts={win:0,loss:0,edges:0,states:0};
 function dfs(s,path){counts.states++;if(s.status!=='active'){const ok=s.result?.success;counts[ok?'win':'loss']++;if(examples[ok?'wins':'losses'].length<3)examples[ok?'wins':'losses'].push({path,state:s});return;}
  for(const id of s.pool){counts.edges++;const n=reduceDraft(f,s,{type:'choose',id});if(n.error&&n.status==='active')throw Error('public draft action unexpectedly refused');dfs(n,[...path,id]);}
 }
 dfs(initial,[]);return {key,...counts,examples};
}
if(process.argv[1]?.endsWith('batch4b-d-witness.mjs'))console.log(JSON.stringify(listDraftFixtures().map(enumerateDraft),null,2));
