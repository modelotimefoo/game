// BLACKLEDGER city geometry foundation. Independent of renderer and save state.
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';
const plan=new Script(readFileSync(new URL('./briar-plan.js',import.meta.url),'utf8')+';Briar').runInNewContext();
export const ROAD_WIDTH=2*plan.half;
export const SIDEWALK_WIDTH=1;
export const CORRIDOR_WIDTH=ROAD_WIDTH+2*SIDEWALK_WIDTH;
export function bounds(p,pad=0){
 if(![p.x,p.z,p.w,p.d,pad].every(Number.isFinite)||p.w<=0||p.d<=0||pad<0)throw new Error('Invalid footprint: '+p.id);
 return {l:p.x-p.w/2-pad,r:p.x+p.w/2+pad,t:p.z-p.d/2-pad,b:p.z+p.d/2+pad};
}
export function intersects(a,b){return a.l<b.r&&a.r>b.l&&a.t<b.b&&a.b>b.t;}
export function validateCity({roads,parcels,limits,clearance=.25}){
 const errors=[],seen=new Set(),accepted=[];
 for(const p of parcels){
 if(seen.has(p.id))errors.push({type:'duplicate',id:p.id});seen.add(p.id);
 const a=bounds(p,clearance);
 if(a.l<limits.l||a.r>limits.r||a.t<limits.t||a.b>limits.b)errors.push({type:'outside',id:p.id});
 for(const r of roads)if(intersects(a,bounds(r)))errors.push({type:'road',id:p.id,other:r.id});
 for(const q of accepted)if(intersects(a,q.a))errors.push({type:'overlap',id:p.id,other:q.id});
 accepted.push({id:p.id,a});
 }
 return errors;
}
// Run the independent rectangle tests on exactly the parcels loaded by the browser.
export function makeCityPlan(){
 const limits={l:-60,r:60,t:plan.bounds.u,b:plan.bounds.d};
 const roads=[...plan.east.map(x=>({id:'vertical:'+x,x,z:16,w:CORRIDOR_WIDTH,d:128})),...plan.south.map(z=>({id:'horizontal:'+z,x:0,z,w:120,d:CORRIDOR_WIDTH}))];
 const parcels=[...plan.sites,{id:'dealerParking',x:32,z:17.52,w:17,d:1.76}];
 const layout={limits,roads,parcels,clearance:.07};
 const errors=validateCity(layout);if(errors.length)throw new Error(JSON.stringify(errors));return layout;
}
