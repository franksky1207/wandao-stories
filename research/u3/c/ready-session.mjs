// Wrapped existing reducer: only readiness fencing is added. The actual
// createSession must gate isTimed() on ready !== false (isolated patch).
export function withQuestionReadiness(base){
 return {...base,initial(){return {...base.initial(),ready:false}},reduce(s,a){
   if(a.type==='ready')return s.review===null&&s.ready===false?{...s,ready:true}:s;
   if((a.type==='answer'||a.type==='timeout')&&s.ready!==true)return s;
   const next=base.reduce(s,a);
   return next!==s&&next.index!==s.index?{...next,ready:false}:next;
 }};
}
