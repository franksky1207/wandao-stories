// Response-only U3 research patch: uses original study summary and exact role/task routing.
module.exports=source=>{
 const a="if(name)studyResultPanel.append(el('p','',name));";
 const b=`if(name){const row=el('div','study-target-link');row.style.cssText='display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin:4px 0';row.append(el('span','',name));if(id.startsWith('contest-')){const contest=OFFICIAL_CONTESTS.find(c=>String(c.id)===id.slice(8));if(contest){const q=contestEligibility(state(),contest.id),details=el('details',''),title=el('summary','','查看參賽條件');details.append(title,el('p','',contest.axes.map((axis,i)=>axis+' '+q.stats[i]+'／'+q.threshold).join('　')));row.append(details,button('前往競賽館',()=>{frame.closePanel({reason:'user'});void guideCompetition({direct:true})}));}}else{const target=getAcquisitionTarget(id);row.append(button('查看任務詳情',()=>{frame.closePanel({reason:'user'});showTaskOverview(target.academyId,target.id)}));}studyResultPanel.append(row);}`;
 if(source.split(a).length!==2)throw Error('study patch mismatch');return source.replace(a,b);
};
