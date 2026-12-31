// Build a public, read-only art catalogue from authoritative source indexes.
// Only public display labels, dimensions and exact repo-relative file references
// leave the source checkout. No provenance notes, prompts, raw sheets or binaries.
import {readFile} from 'node:fs/promises';
import path from 'node:path';

const publicAssetPath=p=>typeof p==='string' && /^assets\/[A-Za-z0-9_./-]+\.(?:webp|png|svg)$/i.test(p)
  && !p.split('/').some(x=>!x||['.','..','raw','originals','research','private','candidates','evidence'].includes(x.toLowerCase()));
const kindLabels={
  scene:'學院場景','scene-panorama':'學院環景衍生',npc:'學院 NPC',residence:'住宅背景','residence-panorama':'住宅環景衍生',player:'玩家母體',outfit:'收藏造型',
  'skill-icon':'技能圖示','item-icon':'學院道具圖示','trophy-icon':'競賽獎盃圖示',
  'battle-player':'背面戰鬥造型','battle-enemy':'一般怪物','battle-boss':'魔王',
  'battle-background':'校外戰鬥背景','battle-effect':'戰鬥特效',
  'academy-map':'學院主地圖','city-map':'主城地圖','city-hall':'主城館內場景','city-hall-panorama':'主城館內環景衍生','city-entry-ui':'主城功能美工','city-reader-ui':'紀事錄書本美工','city-character':'主城Q版動畫',
  'contest-background':'競賽背景','contest-body':'競賽衣體姿勢','contest-head':'競賽頭部',
  'contest-hair':'競賽後髮','contest-accessory':'競賽配件','contest-prop':'競賽物件',
  'contest-beast':'競賽幻獸','contest-mask':'競賽配色遮罩','study-animation':'研習動畫','study-prop':'研習小道具'
};
const expect=(condition,message)=>{if(!condition)throw Error('Gallery publication rejected: '+message)};
export async function buildSchoolGallery({root,manifest,trackedAssets,contest=null}){
  const json=async p=>JSON.parse(await readFile(path.join(root,p),'utf8'));
  const [scene,npc,residence,outfit,icons,battle,effect,academy]=await Promise.all([
    json('assets/backgrounds/scene-index.json'),json('assets/characters/npc-index.json'),
    json('assets/residences/residence-index.json'),json('assets/outfits/outfit-index.json'),
    json('assets/ui/icons/icon-index.json'),json('assets/battle/battle-index.json'),
    json('assets/battle/effects/index.json'),json('world/academies/academy-index.json')
  ]);
  const city=await json('assets/main-city/index.json');
  const rows=[],ids=new Set(),paths=new Set(),manifestMap=new Map(manifest.items.map(a=>[a.path,a]));
  const schoolMap=new Map(academy.academies.map(a=>[a.number,a.name]));
  const themes=new Map(outfit.themes.map(t=>[t.id,t.name]));
  const contestMap=new Map((contest?.contests||[]).map(c=>[c.id,c.name||c.title||c.id]));
  function frame(input,{allowUnmanifested=false}={}){
    const p=input.path,m=manifestMap.get(p);
    expect(publicAssetPath(p)&&trackedAssets.has(p),'non-public/untracked art '+p);
    expect(!paths.has(p),'duplicate gallery path '+p);
    expect(m||allowUnmanifested,'not in formal manifest '+p);
    const ref=m||input;
    expect(Number.isSafeInteger(ref.width)&&ref.width>0&&Number.isSafeInteger(ref.height)&&ref.height>0&&/^[a-f0-9]{64}$/.test(ref.sha256||''),'incomplete public image metadata '+p);
    for(const k of ['width','height','sha256'])if(input[k]!==undefined)expect(input[k]===ref[k],'source index differs from manifest '+k+' '+p);
    paths.add(p);
    return {path:p,width:ref.width,height:ref.height};
  }
  function add(input,kind,display={}){
    expect(input.id&&!ids.has(input.id),'duplicate/missing logical ID '+input.id);ids.add(input.id);
    const s=String(display.academy??'');
    rows.push({id:input.id,kind,name:String(display.name??input.name??input.id),...(s?{academy:s,academyName:schoolMap.get(s)||'共用／初始'}:{}),
      ...(display.gender?{gender:String(display.gender)}:{}),...(display.pose?{pose:String(display.pose)}:{}),
      ...(display.contest?{contest:String(display.contest),contestName:contestMap.get(String(display.contest))||String(display.contest)}:{}),
      ...(display.usage?{usage:String(display.usage)}:{}),...(display.derived?{derived:true}:{}),
      frames:(input.frames||[input]).map(f=>frame(f,{allowUnmanifested:!!display.derived}))});
  }
  expect(scene.scenes.length===120&&npc.characters.length===80&&residence.residences.length===41&&residence.residences.filter(x=>x.id==='residence-00'&&x.free&&x.tier===null).length===1&&residence.residences.filter(x=>!x.free).length===40&&outfit.outfits.length===242&&icons.items.length===364&&battle.assets.length===342,'established formal source index counts changed unexpectedly');
  for(const a of scene.scenes)add(a,'scene',{academy:a.academyNumber,usage:a.isStudyBackground?'固定研習場景':'院景'});
  for(const a of npc.characters)add(a,'npc',{academy:a.academyNumber});
  for(const a of residence.residences)add(a,'residence',{usage:a.free?'免費初始住宅':'第 '+a.tier+' 階住宅'});
  for(const a of outfit.outfits)add(a,a.academyNumber==='00'?'player':'outfit',{academy:a.academyNumber,gender:a.gender,name:a.academyNumber==='00'?'初始'+(a.gender==='male'?'男':'女')+'主角':themes.get(a.themeId),usage:'正面收藏造型'});
  for(const a of icons.items)add(a,a.type,{academy:a.academy,name:a.abilityName||a.name||manifestMap.get(a.path)?.name,usage:a.tier?'第 '+a.tier+' 階':undefined});
  for(const a of battle.assets)add(a,'battle-'+a.type,{academy:a.academy,gender:a.gender,usage:a.size_class});
  expect(paths.size===1189,'base independent art files must be 1189, got '+paths.size+' (原1188＋免費初始住宅)');
  expect(city.rows.length===10&&city.rows.filter(r=>r.kind==='city-hall').length===7&&city.rows.filter(r=>r.kind==='city-map').length===1&&city.rows.filter(r=>r.kind==='city-character').length===2,'formal city index mismatch');
  for(const a of city.rows)add(a,a.kind,{name:a.name,gender:a.gender,usage:a.kind==='city-character'?'四面動畫影格':'正式主城場景'});
  expect(paths.size===1229,'formal city physical frames mismatch');
  for(const a of effect.assets){
    const school=a.id.match(/^fx-(\d{2})-/)?.[1];
    add(a,'battle-effect',{academy:school,usage:a.mode});
  }
  expect(effect.assets.length===402&&paths.size===3075,'FX logical/frame mismatch');
  const oldPaths=new Set(paths);
  const contestKind=(a)=>{
    const folder=a.path.split('/')[2],k={backgrounds:'background',bodies:'body',heads:'head',accessories:'accessory',props:'prop',beasts:'beast',masks:'mask',hair:'hair'}[folder];
    let kind=String(a.kind??k??'').replace(/^contest-/,'').replace(/s$/,'');
    if(kind==='back-hair'||kind==='backhair'||kind==='rear-hair')kind='hair';
    if(kind==='background'||kind==='body'||kind==='head'||kind==='hair'||kind==='accessory'||kind==='prop'||kind==='beast'||kind==='mask')return 'contest-'+kind;
    expect(k,'unknown contest asset kind '+a.kind+' '+a.path);return 'contest-'+k;
  };
  if(contest){
    expect(contest.contests?.length===13&&Array.isArray(contest.assets),'contest index missing full 13 competition records');
    for(const a of contest.assets){
      const kind=contestKind(a),derived=kind==='contest-mask';
      add(a,kind,{name:a.name||a.label||a.id,gender:a.gender,pose:a.pose,contest:a.contest,usage:a.family||a.variant,derived});
    }
    // Relational mask paths are exposed only when explicitly indexed. Shared mask
    // references aren't separate gallery rows unless not already displayed.
    for(const a of contest.assets){
      if(a.maskPath&&!paths.has(a.maskPath)){
        const m=manifestMap.get(a.maskPath)||contest.assets.find(x=>x.path===a.maskPath);
        expect(m,'mask not explicitly indexed '+a.maskPath);
        add({...m,id:'gallery-mask-'+a.id},'contest-mask',{name:(a.name||a.id)+' 配色遮罩',contest:a.contest,gender:a.gender,pose:a.pose,derived:true});
      }
    }
    expect(rows.filter(r=>r.kind==='contest-background').length===13,'contest backgrounds not complete');
  }
  const contestFiles=paths.size-oldPaths.size;
  for(const a of scene.scenes.filter(s=>s.panorama)){expect(manifestMap.has(a.panorama.path),'panorama not in formal manifest '+a.panorama.path);add({...a.panorama,id:a.id+'-pano'},'scene-panorama',{name:a.name+'・環景衍生',academy:a.academyNumber,usage:'原場景一對一衍生',derived:true});}
  for(const a of residence.residences.filter(s=>s.panorama)){expect(manifestMap.has(a.panorama.path),'residence panorama not in formal manifest '+a.panorama.path);add({...a.panorama,id:a.id+'-pano'},'residence-panorama',{name:a.name+'・環景衍生',usage:'原住宅一對一衍生',derived:true});}
  for(const a of city.rows.filter(s=>s.kind==='city-hall'&&s.panorama)){expect(manifestMap.has(a.panorama.path),'hall panorama not in formal manifest '+a.panorama.path);add({...a.panorama,id:a.id+'-pano'},'city-hall-panorama',{name:a.name+'・環景衍生',usage:'原館內場景一對一衍生',derived:true});}
  const panoramaFiles=paths.size-oldPaths.size-contestFiles;
  let cityUIFiles=0;
  for(const a of city.uiAssets||[]){expect(['city-entry-ui','city-reader-ui'].includes(a.kind),'unknown city UI asset '+a.id);add(a,a.kind,{name:a.name,usage:a.kind==='city-entry-ui'?'八館共用入口':'書本閱讀原型'});cityUIFiles++;}
  const academyMaps=await json('assets/academies/index.json');
  for(const a of academyMaps.rows)add(a,'academy-map',{academy:a.academy,usage:'正式試做學院主地圖'});
  let study;try{study=await json('assets/study/index.json')}catch(e){if(e.code!=='ENOENT')throw e}
  if(study){for(const row of study.rows)add(row,'study-animation',{name:row.name,gender:row.gender,usage:'研習共用動作'});for(const row of study.props||[])add(row,'study-prop',{name:row.name,usage:'研習共用小道具'});}
  const expectedArt=manifest.items.filter(m=>publicAssetPath(m.path));
  expect(expectedArt.every(m=>paths.has(m.path)),'formal art missing from source indexes: '+expectedArt.filter(m=>!paths.has(m.path)).slice(0,12).map(x=>x.path).join(', '));
  const counts={};for(const a of rows){const c=counts[a.kind]??={logical:0,files:0,label:kindLabels[a.kind]||a.kind};c.logical++;c.files+=a.frames.length;}
  return {schemaVersion:1,policy:'僅正式來源索引投影；影格逐張檢閱。主城正式素材並入索引，已結案之既有素材照原權威承接；派生遮罩與正式繪圖單元分計。',
    statistics:{logical:rows.length,files:paths.size,existingFiles:oldPaths.size,contestFiles,panoramaFiles,cityUIFiles,counts},rows};
}
