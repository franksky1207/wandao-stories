// Offline D-03 author dry-run; the game loader remains the only runtime authority.
import {readAuthorBundle,dryRunAuthorBundle} from './authoring.mjs';
const args=process.argv.slice(2);
const input=args.shift();if(!input)throw Error('usage: node tools/tasks/validate.mjs data.json [--isolated] [--previous old.json]');
let isolated=false,previous=null;
while(args.length){const flag=args.shift();
 if(flag==='--isolated'&&!isolated)isolated=true;
 else if(flag==='--previous'&&args[0]&&!previous)previous=await readAuthorBundle(args.shift());
 else throw Error('invalid flag '+flag);
}
const data=await readAuthorBundle(input),{report}=await dryRunAuthorBundle(data,{isolated,previous});
console.log(JSON.stringify({ok:report.blockers.length===0,...report},null,2));
if(report.blockers.length)process.exitCode=2;
