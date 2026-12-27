// One existing authoritative model instance per worker. RPC returns only drained
// committed events, snapshots and result; never creates a second simulation.
import {createDevelopmentBattleSession} from './development-session.mjs';
let session=null;
self.onmessage=async ({data:m})=>{
 const started=performance.now();
 try{
  let value;
  if(m.type==='init'){
   if(session)throw Error('worker already initialized');
   session=await createDevelopmentBattleSession(m.input);
   value={snapshot:session.snapshot(),events:session.drainEvents()};
  }else if(m.type==='advance'){
   if(!session)throw Error('worker not initialized');
   const update=session.advanceTo(m.target,m.options);
   value={update,snapshot:session.snapshot(),events:session.drainEvents(),result:update.done?session.result():null,authorityMs:performance.now()-started};
  }else if(m.type==='dispose'){session?.dispose();session=null;value=true;}
  else throw Error('unknown authority worker command');
  self.postMessage({id:m.id,value});
 }catch(error){self.postMessage({id:m.id,error:error?.message??String(error)});}
};
