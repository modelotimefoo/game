import assert from 'node:assert/strict';
import {shareAmmo} from '../room-ammo.mjs';

const messages=[],sessions=new Map(),room={states:new Map(),send(id,m){messages.push({id,...m});}};
function frame(id,now,data={},x=0,hp=100,car=0){
 const state={p:[x,12,0,car,0,hp,1,0],at:now},packet={};
 room.states.set(id,state);
 if(!sessions.has(id))sessions.set(id,{seq:0,next:0,ticket:0});
 shareAmmo(room,id,data,state,now,packet,sessions.get(id));
 return packet;
}
const request=seq=>({held:'glock',need:{seq,key:'glock',count:7}});
const offer=(ticket,seq=1,key='glock')=>({give:{ticket,seq,key,to:1,count:20}});
assert.equal(frame(1,100,request(1)).need.count,7);
frame(2,150,offer(1),4);
frame(2,155,offer(2,1,'mp5'));
frame(2,160,offer(3),1,0);
frame(2,165,offer(4),1,100,1);
assert.deepEqual(messages.map(m=>m.count),[0,0,0,0]);
frame(2,170,offer(5),2);
frame(3,170,offer(1),2);
assert.equal(messages.at(-1).count,0);
frame(2,180,offer(5),2);
assert.equal(messages.at(-1).count,7);
assert.equal(frame(1,190,request(1)).need,undefined);
assert.ok(frame(1,2200,request(2)).need);
frame(1,2300);
frame(2,2400,offer(6,2));
assert.equal(messages.at(-1).count,0);
assert.ok(frame(1,5000,request(3)).need);
assert.equal(frame(1,20001,request(3)).need,undefined);
frame(2,20100,offer(7,3));
assert.equal(messages.at(-1).count,0);
assert.deepEqual(messages.filter(m=>m.delivery),[{id:1,delivery:{key:'glock',seq:1,from:2,count:7}}]);
console.log('Ammo checks passed for simultaneous donors, retries, range, state, weapon, cancellation and expiry');
