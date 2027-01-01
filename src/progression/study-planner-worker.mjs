import {studyRecommendations} from './study-planner.mjs';
self.onmessage=({data})=>{try{self.postMessage({key:data.key,result:studyRecommendations(data.state,data.segments)});}catch(error){self.postMessage({key:data.key,error:String(error?.message??error)});}};
