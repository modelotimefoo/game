import {runInNewContext} from 'node:vm';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

// Exercise dock payments through the marina menus without a renderer.
const game={
 Dispatch:{say(){}},Scores:{islandAction:()=>false,action:()=>false},
 x:34,z:124,yaw:0,pitch:0,driveSpeed:0,driveWheel:0,driving:false,scoped:false,districtPin:null,
 leaveLocal:[],biz:()=>({}),Patrol:{label:()=>false},dueRaid:()=>false,
 localPanel(name,copy,actions){game.menu=actions;},play(){},notice(){},heat(){},tactile(){},
 dollars:String,bank:0,cash(n){game.bank+=n;}
};
const county=runInNewContext(['keys','county'].map(id=>readFileSync('src/'+id+'.js','utf8')).join('\n')+'\nCounty',game);
function choose(label){game.menu.find(a=>a&&a[0]?.startsWith(label))[1]();}
county.open('mangrove');choose('Run contraband');
game.z=279;county.land();
assert.equal(game.bank,480);
for(const delay of [0,21]){
 county.open(game.z===279?'conch':'mangrove');
 choose('Reef Runner');choose('Start run');
 const before=game.bank,finish=county.air.to.z;
 game.z=finish;county.land();
 assert.ok(game.driving);assert.equal(game.bank,before);
 for(let i=0;i<5;i++){
  [game.x,game.z]=county.goal();
  county.flight(.04,0,0);
  assert.equal(county.air.stage,i+1);
 }
 for(let i=0;i<delay*25;i++)county.flight(.04,0,0);
 game.x=41;game.z=finish;county.land();
 assert.equal(game.bank-before,delay?650:950);
 assert.equal(game.driving,false);
}
console.log('Keys charter, missed gate and timed dock payouts passed');
const before=game.bank;
county.open('mangrove');choose('Sea routes');choose('Beacon Key');
game.z=192;county.land();
assert.equal(game.bank,before);
assert.equal(game.driving,false);
county.open('beacon');choose('Sea routes');choose('Mangrove');
assert.equal(game.yaw,0);
game.z=124;county.land();
assert.equal(game.bank,before);
function launch(){
 game.z=279;county.open('conch');choose('Black Tide');choose('Start run');
}
launch();
game.z=124;county.land();
assert.equal(game.bank,before);
for(const delay of [0,19]){
 launch();
 const start=game.bank;
 [game.x,game.z]=county.goal();
 for(let i=0;i<50;i++)county.flight(.04,0,0);
 assert.equal(county.air.seen,false);
 game.x=41;county.flight(.04,0,0);
 assert.equal(county.air.hold,0);
 game.x=50;
 for(let i=0;i<76;i++)county.flight(.04,0,0);
 assert.ok(county.air.seen);
 assert.equal(game.bank,start);
 for(let i=0;i<delay*25;i++)county.flight(.04,0,0);
 [game.x,game.z]=county.goal();
 county.land();
 assert.equal(game.bank-start,delay?900:1250);
}
console.log('Guided trips, interrupted transfers, early docking and Black Tide bonuses passed');
