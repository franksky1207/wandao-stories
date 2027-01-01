// Test-only author package derived from D01/D02 isolated content. One changed
// external challenge board proves the loader doesn't fall back to its fixture.
import {writeFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
import {CDV_TASKS,CDV_NPCS} from '../../src/tasks/sample.mjs';
export async function prepareSamplePackage(directory){
 await mkdir(directory,{recursive:true});
 const tasks=structuredClone(CDV_TASKS),npcs=structuredClone(CDV_NPCS);
 tasks[0].title='失準的觀測紀錄（作者驗證）';
 tasks[0].opening='隔離作者驗證：先完成問答與廣場事件，領取紀錄，再去天文學院校正獨立燈陣，最後交回。';
 const c=tasks[0].points.find(p=>p.kind==='challenge').config;
 c.configId='d03-external-grid-test';c.config.target=[false,true,false,true,true,true,false,true,false];c.config.label='作者驗證星環燈陣';
 for(const t of tasks)for(const p of t.points){
  const configFile=t.id+'-'+p.id+'.json';
  await writeFile(path.join(directory,configFile),JSON.stringify(p.config,null,2));
  delete p.config;p.configFile=configFile;
 }
 const file=path.join(directory,'bundle.json');
 await writeFile(file,JSON.stringify({schemaVersion:1,tasks,npcs},null,2));return file;
}
