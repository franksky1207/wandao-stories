// UI-only numeric formatting. No rounding enters the battle authority.
const decimal=new Intl.NumberFormat('zh-TW',{minimumFractionDigits:2,maximumFractionDigits:2});
const integer=new Intl.NumberFormat('zh-TW',{maximumFractionDigits:0});
export const battleDecimal=n=>Number.isFinite(n)?decimal.format(n):'—';
export const battleInteger=n=>Number.isFinite(n)?integer.format(n):'—';
export const battleSeconds=n=>Number.isFinite(n)?Math.max(0,n).toFixed(2):'—';
export function battleClock(n){
 if(!Number.isFinite(n))return '—';
 const t=Math.max(0,Math.floor(n));
 return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');
}
export function updateBattleText(node,value){if(node.textContent!==value)node.textContent=value;}
