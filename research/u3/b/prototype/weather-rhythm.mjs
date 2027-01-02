import {pathToFileURL} from 'node:url';
const {CityEnvironment}=await import(pathToFileURL((process.env.WANDAO_ROOT||'/tmp/wandao-skill')+'/src/main-city/environment.mjs'));
// Isolated timing comparison: existing model uses 60s phase and weather every32s.
// Candidate proposal holds phase 180s, weather seeded 120–240s, gradual tone12s;
// not authority or a physical weather/climate model. Paused map time doesn't advance.
const random=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const report=[];
for(const duration of [60,180,600])for(const mode of ['current','candidate']){
 let phases=[],weather=[],changes=[];for(let seed=1;seed<=32;seed++){
  let rng=random(seed),env=new CityEnvironment({random:rng}),p=env.config.time,w=env.config.weather,phaseCount=0,weatherCount=0,clock=180,weatherNext=120+rng()*120;
  // use actual model for baseline; simulate candidate only in isolation
  for(let sec=.25;sec<=duration;sec+=.25){
   if(mode==='current')env.update(.25);else {
    const phase=['dawn','day','dusk','night'][Math.floor(((clock+sec)%720)/180)];
    if(phase!==env.config.time){env.set('autoDay',false);env.set('time',phase)}
    if(sec>=weatherNext){const opts=['clear','cloud','rain'].filter(x=>x!==env.config.weather);env.set('autoWeather',false);env.set('weather',opts[Math.floor(rng()*opts.length)]);weatherNext=sec+120+rng()*120}
   }
   if(env.config.time!==p){phaseCount++;p=env.config.time}
   if(env.config.weather!==w){weatherCount++;w=env.config.weather}
   // explicit paused time excludes indoor/pause; no game clock coupling.
  }
  env.dispose();phases.push(phaseCount);weather.push(weatherCount);changes.push(phaseCount+weatherCount)
 }const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;report.push({duration,mode,phaseMean:mean(phases),weatherMean:mean(weather),totalMean:mean(changes),totalRange:[Math.min(...changes),Math.max(...changes)]})
}
console.log(JSON.stringify(report,null,2))
