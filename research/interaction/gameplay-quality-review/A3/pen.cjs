const fs=require('fs'),{chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:'/tmp/chrome-for-testing/chrome-headless-shell-linux64/chrome-headless-shell',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});const p=await b.newPage({viewport:{width:1366,height:900}});await p.goto('http://127.0.0.1:8785/web/development-center/#interaction');await p.locator('[data-action=start]').waitFor();await p.locator('[data-kind=challenge]').click();const s=()=>p.evaluate(()=>window.WandaoDevelopmentCenter.getInteraction());const sel=(a,v)=>p.locator('.iw-picker [data-'+a+'='+JSON.stringify(v)+']').click();const all=(await s()).implemented.versionPairs.filter(k=>/^C69-/.test(k));
const plans={
'C51-1':['[data-c=slot]','[data-c=launch]','[data-c=step]'],
'C51-2':['[data-c=slot]','[data-c=launch]','[data-c=step]'],
'C57-2':['[data-d3-edit="0"]','[data-d3-edit="1"]','[data-d3-edit="1"]','[data-d3-probe]'],
'C58-1':['[data-b3c=side]','[data-b3c=mark]','[data-b3c=mark]:nth-of-type(2)','[data-b3c=submit]'],
'C58-2':['[data-b3c=play]','[data-b3c=assign]'],
'C59-1':['.b2c-tile.near','.b2c-tile.near'], 'C59-2':['.b2c-tile.near','.b2c-tile.near'],
'C60-1':['[data-b60=loop]','[data-b60=add]','[data-b60=start]'],
'C60-2':['[data-b60=add]','[data-b60=start]'],
'C61-1':['[data-b61=place]','[data-b61=launch]'],
'C61-2':['[data-b61=place]','[data-b61=launch]'],
'C63-2':['[data-pile="2"]','[data-amount="1"]'],
'C64-1':['[data-c=select]','[data-hook=TMP]'],
'C64-2':['[data-c=point]','[data-c=point]:nth-of-type(2)'],
'C65-1':['.edge:not(.protected)','.edge:not(.protected):nth-of-type(2)'],
'C65-2':['[data-c=cut]','[data-c=cut]'],
'C67-1':['.d67-grid-cell','.d67-grid-cell:nth-of-type(2)','[data-d67-layer="1"]','.d67-grid-cell'],
'C67-2':['.d67-grid-cell','[data-d67-layer="1"]','.d67-grid-cell'],
'C68-1':['[data-action=probe]','[data-action=move][data-id="0,1"]','[data-action=probe]'],
'C68-2':['[data-action=probe]'],
'C69-1':['[data-point="2,0"]','[data-action=direction][data-id=down]'], 'C69-2':['[data-point="2,0"]','[data-action=direction][data-id=down]'],
'C70-1':['[data-b3c=assign]','[data-b3c=submit]'],'C70-2':['[data-b3c=assign]','[data-b3c=submit]']
};
const out=[];for(const key of all){let [v,a]=key.split(':'),id=v.split('-')[0];if(!plans[v]?.length)continue;if((await s()).gameId!==id)await sel('game',id);if((await s()).versionId!==v)await sel('version',v);if((await s()).academyId!==a)await sel('academy',a);let ops=[];const m=p.locator('.iw-game-mount');for(const css of plans[v]){let l=m.locator(css).first();if(!await l.count())continue; try{let text=await l.getAttribute('aria-label')||await l.innerText(),before=(await s()).game;await l.click({timeout:1200});await p.waitForTimeout(650);let after=(await s()).game;ops.push({css,text,before,after});}catch(e){ops.push({css,error:String(e).slice(0,120)})}}
out.push({key,ops,after:await m.innerText()});fs.writeFileSync('/tmp/quality-review/A3/pen-followup.json',JSON.stringify(out,null,2));console.log(key,ops.length)}
await b.close()})().catch(console.error)
