// Only plain finite JSON is accepted before a version-specific authority.
export function clonePlainConfig(value){
 let nodes=0;function check(v,d){if(++nodes>100000||d>30)throw Error('configuration too large');if(v===null||typeof v==='boolean'||typeof v==='string')return v;if(typeof v==='number'&&Number.isFinite(v))return v;
 if(Array.isArray(v)){if(Object.keys(v).length!==v.length)throw Error('invalid config array');return v.map(x=>check(x,d+1))}
 if(!v||typeof v!=='object'||Object.getPrototypeOf(v)!==Object.prototype)throw Error('configuration must be plain JSON');
 const out={};for(const [k,x] of Object.entries(v)){if(['__proto__','constructor','prototype'].includes(k)||/[\u0000-\u001f]/u.test(k))throw Error('unsafe config key');out[k]=check(x,d+1)}return out;}
 if(!value||Array.isArray(value)||typeof value!=='object')throw Error('configuration must be an object');return check(value,0)
}
export function resolveExternalConfig({config,fallback,validate}={}){
 if(config===undefined){if(fallback===undefined)throw Error('missing fixture');return typeof fallback==='function'?fallback():fallback;}
 const cloned=clonePlainConfig(config);if(typeof validate!=='function'||validate(cloned)===false)throw Error('invalid external configuration');return cloned;
}
// Structural baseline; each version additionally owns semantic validation.
// A template union permits genuine variant shapes but never bypasses rules.
export function assertFixtureShape(config,templates){
 const optional=new Set(['key','gameId','playerGuide','templateAcademyId']);
 const shape=(v,t,depth=0)=>{
  if(t===null)return v===null||typeof v==='object'||typeof v==='number'||typeof v==='string'||typeof v==='boolean';
  if(Array.isArray(t))return Array.isArray(v)&&v.every(x=>!t.length||t.some(y=>shape(x,y,depth+1)));
  if(typeof t==='object'){
   if(!v||Array.isArray(v)||typeof v!=='object')return false;
   return Object.keys(t).every(k=>(depth===0&&optional.has(k))||Object.hasOwn(v,k)&&shape(v[k],t[k],depth+1))&&Object.keys(v).every(k=>Object.hasOwn(t,k)||(depth===0&&optional.has(k)));
  }
  return typeof v===typeof t;
 };
 if(!Array.isArray(templates)||!templates.length||!templates.some(t=>shape(config,t)))throw Error('configuration fields do not match version schema');
 return true;
}
