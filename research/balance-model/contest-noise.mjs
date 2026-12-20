import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
// 研究用途：R=1+aZ。雙方各自重抽 Z，不在四項數值上個別抽取。
const types=['uniform','triangular','truncnorm'];
// 常態母體 Z~N(0,0.5²)，在 [-1,1] 做條件截斷（拒絕重抽而不是裁切）。
const integral0=z=>{
  let term=z, sum=z;
  // integrate exp(-2*z*z) from 0 to z (|z| <= 1).
  for(let n=1;n<=28;n++){term*=(-2*z*z)/n;sum+=term/(2*n+1);}
  return sum;
};
const norm=2*integral0(1);
const pdf=(z,t)=>t==='uniform'?.5:t==='triangular'?1-Math.abs(z):Math.exp(-2*z*z)/norm;
const cdf=(x,t)=>x<=-1?0:x>=1?1:t==='uniform'?(1+x)/2:t==='triangular'?x<0?(1+x)**2/2:1-(1-x)**2/2:.5+integral0(x)/norm;
export function win(ratio,a,t='triangular',steps=64){
  if(!(ratio>0&&a>=0&&a<1&&types.includes(t)&&steps>=2&&steps%2===0))throw Error('invalid inputs');
  if(ratio===1)return .5;
  if(a===0)return Number(ratio>1);
  const edge=(1+a)/(1-a);
  if(ratio>=edge)return 1;
  if(ratio<=1/edge)return 0;
  // Pr[s_p R_p > s_N R_N] = ∫ f(z) F((ratio(1+a*z)-1)/a) dz.
  // Every nonsmooth point (base density 0, or transformed CDF -1,0,1) is a subinterval boundary.
  const points=[-1,0,1,...[-1,0,1].map(x=>((1+a*x)/ratio-1)/a).filter(x=>-1<x&&x<1)].sort((x,y)=>x-y);
  let acc=0;
  const f=z=>pdf(z,t)*cdf((ratio*(1+a*z)-1)/a,t);
  for(let i=1;i<points.length;i++){
    const start=points[i-1],end=points[i],h=(end-start)/steps;
    let total=f(start)+f(end);
    for(let j=1;j<steps;j++)total+=(j%2?4:2)*f(start+h*j);
    acc+=h*total/3;
  }
  return Math.max(0,Math.min(1,acc));
}
export function oddsStudy(){
  let maxRefinement=0,maxExchange=0;
  const rows=[];
  for(const a of [.02,.03,.05,.08,.10]){
    for(const type of types){
      const gaps=[0,.01,.03,.05,.10,.15,.20].map(g=>{
        const stronger=win(1+g,a,type), weaker=win(1/(1+g),a,type);
        maxRefinement=Math.max(maxRefinement,Math.abs(stronger-win(1+g,a,type,128)));
        maxExchange=Math.max(maxExchange,Math.abs(stronger+weaker-1));
        return {gap:g,stronger,weaker,threeStronger:stronger**3,threeWeaker:weaker**3};
      });
      rows.push({amplitude:a,type,upsetEdge:(1+a)/(1-a)-1,gaps,
        mixedRun: [1.10,1.03,1/1.03].map(r=>win(r,a,type)).reduce((x,y)=>x*y,1)
      });
    }
  }
  if(maxRefinement>5e-8||maxExchange>5e-8)throw Error('integration check failed');
  return {maxRefinement,maxExchange,rows};
}


export function sampleNoise(t,uniform){
  const draw=()=>{
    const u=uniform();
    if (!(u>=0&&u<1)) throw Error('uniform draw must be in [0,1)');
    return u;
  };
  if(t==='uniform')return 2*draw()-1;
  if(t==='triangular')return draw()+draw()-1;
  if(t==='truncnorm'){
    while(true){
      const z=.5*Math.sqrt(-2*Math.log(1-draw()))*Math.cos(2*Math.PI*draw());
      if(Math.abs(z)<=1)return z;
    }
  }
  throw Error('unknown noise distribution');
}
function seeded(seed){
  let s=seed>>>0;
  return ()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return (s>>>0)/2**32;};
}
function sampleAudit(){
  const n=200_000;
  return types.map((type,i)=>{
    const draw=seeded(293021+i);
    let p=0,o=0,p2=0,o2=0,po=0,success=0,equal=0;
    for(let j=0;j<n;j++){
      const a=sampleNoise(type,draw), b=sampleNoise(type,draw);
      if(Math.abs(a)>1||Math.abs(b)>1)throw Error('support');
      p+=a;o+=b;p2+=a*a;o2+=b*b;po+=a*b;
      success+=Number((1+.05*a)*1.03>1+.05*b);
      equal+=Number(a>b);
    }
    p/=n;o/=n;p2/=n;o2/=n;
    const correlation=(po/n-p*o)/Math.sqrt((p2-p*p)*(o2-o*o));
    const theoretical=win(1.03,.05,type);
    if(Math.abs(p)>.01||Math.abs(o)>.01||Math.abs(correlation)>.01||Math.abs(theoretical-success/n)>.008||Math.abs(equal/n-.5)>.008)throw Error('sampler audit failed');
    return {type,n,seed:293021+i,playerMean:p,npcMean:o,correlation,equalOdds:equal/n,strongerWinOdds:success/n,theoretical};
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  console.log(JSON.stringify({...oddsStudy(), samplerAudit:sampleAudit()},null,2));
}
