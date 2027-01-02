// Shared release format: one logical path may map to the same content hash.
export const CACHE='wandao-stories:resources:v1';
export const BOOT='wandao-stories:bootstrap:v1';
export const LOCK='wandao-stories:resource-writer:v1';
export const SHA=/^[a-f0-9]{64}$/;
export const marker=(base,name)=>new URL('__resource-store__/'+name,base).href;
export async function digest(bytes){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('')}
export function safePath(p){return typeof p==='string'&&/^[a-zA-Z0-9_./-]+$/.test(p)&&p.split('/').every(x=>x&&x!=='.'&&x!=='..')}
export function validateManifest(m){if(m?.schema!=='wandao-resource/1'||!SHA.test(m.releaseId)||! /^[a-f0-9]{40}$/.test(m.sourceCommit)||!Array.isArray(m.files)||!m.files.length)throw Error('資源清冊格式錯誤');const paths=new Set(),sizes=new Map();for(const f of m.files){if(!safePath(f.path)||!SHA.test(f.sha256)||!Number.isSafeInteger(f.bytes)||f.bytes<0||paths.has(f.path)||typeof f.mime!=='string'||typeof f.source!=='string'||(sizes.has(f.sha256)&&sizes.get(f.sha256)!==f.bytes))throw Error('資源清冊項目錯誤：'+f.path);paths.add(f.path);sizes.set(f.sha256,f.bytes)}return m}
export function uniqueFiles(m){return [...new Map(m.files.map(f=>[f.sha256,f])).values()]}
export function resourceURL(base,id,path=''){return new URL('__resources/'+id+'/'+path,base)}
export function sourceURL(base,manifest,f){const u=new URL(f.source,base);const raw='https://raw.githubusercontent.com/franksky1207/wandao-stories/'+manifest.sourceCommit+'/';if(!(u.origin===base.origin&&u.href.startsWith(base.href)||u.href.startsWith(raw)))throw Error('未授權來源：'+f.path);return u}
