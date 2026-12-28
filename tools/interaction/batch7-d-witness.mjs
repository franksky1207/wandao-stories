import {getVoxelFixture,inspectVoxel} from '../../src/interaction/challenge/batch7-d.mjs';
export const keys=['C67-1:01','C67-1:04','C67-2:23','C67-2:27'];
export function enumerate(key){const f=getVoxelFixture(key),all=[];for(let z=0;z<f.nz;z++)for(let y=0;y<f.ny;y++)for(let x=0;x<f.nx;x++)all.push([x,y,z].join(','));const wins=[];let supported=0;for(let m=0;m<(1<<all.length);m++){const v=all.filter((_,i)=>m&(1<<i)),q=inspectVoxel(f,v);if(!q.unsupported.length)supported++;if(q.success)wins.push(v);}return {key,checked:1<<all.length,supported,wins};}
if(process.argv[1]?.endsWith('batch7-d-witness.mjs'))console.log(JSON.stringify(keys.map(enumerate),null,2));
