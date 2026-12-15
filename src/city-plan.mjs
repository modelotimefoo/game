// BLACKLEDGER city geometry foundation. Independent of renderer and save state.
export const ROAD_WIDTH=4.5;
export const SIDEWALK_WIDTH=1.35;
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
// A larger block grid reserves space for large commercial buildings.
export function makeCityPlan(){
 const limits={l:-60,r:60,t:-60,b:60};
 const roads=[...[-40,0,40].map(x=>({id:'vertical:'+x,x,z:0,w:CORRIDOR_WIDTH,d:120})),...[-40,0,40].map(z=>({id:'horizontal:'+z,x:0,z,w:120,d:CORRIDOR_WIDTH}))];
 const parcels=[
 {id:'hq',x:-20,z:-20,w:16,d:12},
 {id:'dealer',x:20,z:20,w:18,d:16},
 {id:'dealerParking',x:20,z:8,w:18,d:5},
 {id:'print',x:-20,z:20,w:8,d:6},
 {id:'cafe',x:10,z:-20,w:9,d:6},
 {id:'studio',x:28,z:-20,w:8,d:8},
 {id:'tower',x:-50,z:-20,w:9,d:7},
 {id:'books',x:-20,z:50,w:8,d:7},
 {id:'pharmacy',x:20,z:-50,w:8,d:7},
 {id:'barber',x:50,z:20,w:7,d:7},
 {id:'gallery',x:-20,z:-50,w:9,d:6},
 {id:'apartmentsA',x:-50,z:20,w:9,d:7},
 {id:'apartmentsB',x:20,z:50,w:11,d:7},
 {id:'florist',x:-30,z:20,w:8,d:6},
 {id:'launderette',x:-10,z:20,w:7,d:6}
 ];
 const plan={limits,roads,parcels};
 const errors=validateCity(plan);if(errors.length)throw new Error(JSON.stringify(errors));return plan;
}
