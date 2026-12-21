import assert from 'node:assert/strict';
import {StreetFleet} from '../room-traffic.mjs';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const fleet=new StreetFleet();
const local=runInNewContext(['briar-plan','traffic-lanes'].map(name=>readFileSync('src/'+name+'.js','utf8')).join('\n')+';makeTrafficLanes(Briar)');
assert.equal(fleet.cars.length,16);
for(const [i,c] of fleet.cars.entries()){
 assert.equal(c.id,local.districtCars[i].id);
 for(let j=0;j<16;j++){
  const d=c.length*j/16;
  const a=fleet.point(c,d),b=local.trafficPoint(local.districtCars[i],d);
  assert.deepEqual(a,{...b});
 }
}
const states=new Map(),responses=[];
const room={states,send:(id,data)=>responses.push({id,...data}),broadcast(){}};
let now=10000;
function frame(id,x,z,request={},driving=0){
 const p=[x,z,0,driving,0,100,1,0];
 states.set(id,{p,at:now});
 fleet.update(room,id,request,p,now);
}
const car=fleet.cars[0],origin=fleet.point(car);
frame(3,0,0,{claim:[1,0,0]});
assert.equal(responses.pop().pose,undefined);
for(const id of [1,2])frame(id,origin.x,origin.z,{claim:[1,0,0]});
assert.equal(responses.filter(r=>r.pose).length,1);
assert.equal(car.owner,1);
frame(2,origin.x,origin.z,{release:[0,1,1,1,0]});
assert.equal(car.owner,1);
frame(1,18,-70,{},2);
fleet.leave(1,now);
assert.deepEqual(car.park,[18,-70,0]);
frame(2,18,-70,{claim:[2,0,0]});
assert.equal(car.owner,0);
frame(2,18,-70,{claim:[3,0,2]});
assert.equal(car.owner,2);
frame(2,18,-70,{release:[0,3]});
assert.equal(fleet.snapshot()[0][0],-1);
now+=11900;frame(2,18,-70);
assert.equal(fleet.snapshot()[0][0],-1);
now+=200;frame(2,18,-70);
assert.ok(fleet.snapshot()[0][0]>=0);
assert.equal(car.rev,5);
console.log('All lane geometries, simultaneous claims, stale requests, disconnect, sale and refill passed');
