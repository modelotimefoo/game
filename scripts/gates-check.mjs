import fs from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const source=fs.readFileSync('src/crew.js','utf8');
const code=source.slice(source.indexOf(' function snapshot(s)'),source.indexOf(' function build(site'));
function client(id){
 const survival={wave:1,points:1500,city:true,next:Infinity,spawnLeft:5,total:2,box:{x:18,z:12},gates:[-50,-215,90,158,229].map(z=>({owner:0,z,price:750})),sites:Array.from({length:20},()=>({kind:'build',hp:6})),live:[]};
 const ctx={survival,me:id,actions:[],t:1,mode:'play',performance,lastWorld:0,peers:new Map([[2,{active:true,b:89}],[3,{active:true,b:88}]]),Blackout:{openGate(g,owner){g.owner||=owner;}}};
 vm.runInNewContext(code,ctx);
 return ctx;
}
const host=client(1),guest=client(2),other=client(3);
for(const c of [guest,other]){c.survival.gates[2].waiting=4;c.survival.points-=750;}
host.accept({from:2,actions:[[3,1,0],[3,2,0]]});
host.accept({from:3,actions:[[3,2,0]]});
const world=host.snapshot(host.survival);
assert.equal(world[0].length,13);
for(const c of [guest,other,client(4)]){
 c.receive(world);c.receive(world);
 assert.equal(c.survival.gates[1].owner,0);
 assert.equal(c.survival.gates[2].owner,2);
 assert.equal(c.survival.points,c.me===2?750:1500);
}
console.log('Remote gate proximity, concurrent purchases, refund, repeated packets and late join passed');
