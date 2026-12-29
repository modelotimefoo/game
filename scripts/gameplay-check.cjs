const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:860,height:540}});
  const errors=[];p.on('pageerror',e=>{console.error(e.message);errors.push(e.message);});
  await p.addInitScript(()=>{window.requestAnimationFrame=f=>window.draw=f;});
  await p.goto(process.env.GAME_URL||'http://localhost:8080/');
  await p.waitForFunction(()=>Residents.state.ready&&CityRender.state.ready,null,{polling:100});
  await p.evaluate(()=>{
   pointerFallback=true;enterOffice();
   const check=(value,msg)=>{if(!value)throw new Error(mi+' '+msg)};
   function start(i){
    reset(i);mode='play';
    activeJob={id:10+i,mission:i,name:'crew',title:M.name,entry:0,price:500};
    biz().fieldClears=0;biz().escrow=null;
    return field;
   }
   for(let i=0;i<10;i++){
    const s=start(i),n=s.nodes[0],exits=objectives.filter(o=>o.kind==='exit');
    check(exits.length===3,'doors');
    check(!fieldExit(exits[0]),'premature exit');
    if(s.mode==='finale')check(!fieldReady(n),'finale locked');
    if(s.mode==='sequence')check(!fieldReady(s.nodes[2]),'locked upload');
    fieldTick(.01);
    if(['intercept','defuse'].includes(s.mode))check(s.deadline>0,'timer');
    const clear=()=>bots.forEach(b=>b.h=0);
    clear();fieldTick(.01);
    const near=o=>{x=o.x;z=o.z+.5;};
    if(n)near(n);
    if(['escort','escape','hold','finale'].includes(s.mode))use();
    if(s.holdArm){
     t++;fieldTick(.1);check(s.hold>0&&s.wave===1,'start hold');
     const guard=bots.at(-1),before=s.hold;
     check(playerClear(guard.x,guard.z),'wave in wall');
     guard.x=x;guard.z=z;fieldTick(.1);
     check(s.hold===before&&s.holdStatus==='Contested','contest');
     clear();x+=6;fieldTick(.1);check(s.hold===before,'outside hold');
     near(n);
     for(let j=0;j<270&&!s.done;j++){t+=.1;fieldTick(.1);clear();}
     check(s.wave===4,'wave count');
    }
    if(s.mode==='sabotage'){
     check(!fieldReady(s.nodes[3]),'crane locked');
     s.nodes.slice(0,3).reverse().forEach(fieldNodeDone);
     for(const o of s.nodes.slice(3)){
      near(o);use();check(operation?.o===o,'dispatch');t=operation.end-.01;step(.02);
     }
    }
    if(['sequence','defuse'].includes(s.mode)){
     use();check(operation,'panel start');x+=5;step(.02);check(!operation&&!n.done,'interrupt');
     for(const o of s.nodes){
      near(o);check(fieldReady(o),'unlock');
      use();check(operation?.o===o,'panel interaction');t=operation.end-.01;step(.02);check(o.done,'panel');
     }
    }
    check(s.done,'completion '+s.mode);
    approach=outsideDoors;
    function at(j){const o=exits[j];x=o.x+o.door.dx*.41;z=o.z+o.door.dz*.41;}
    at(1+i%2);check(inYard(),'threshold');
    if(s.mode==='escape'){check(!autoExtractTick(),'wrong door');at(0);}
    if(s.guide){
     check(!autoExtractTick(),'abandoned guide');
     s.guide.x=x;s.guide.z=z;
    }
    const money=profile.bank;
    check(autoExtractTick()&&!activeJob&&mode==='end'&&profile.bank>money,'extraction');
    check(!autoExtractTick(),'duplicate');
   }
   for(let door=0;door<3;door++){
    const s=start(3),n=s.nodes[0],o=objectives.filter(o=>o.kind==='exit')[door];
    bots.forEach(b=>b.h=0);
    x=n.x;z=n.z;fieldUse(n);
    MissionAtlas.search(x,z);
    const path=MissionAtlas.route(...world(o.door.a,o.door.b));
    check(path.length,'escort route');
    path.push([o.x+o.door.dx*.41,o.z+o.door.dz*.41]);
    for(const [a,b] of path){
     const u=x,v=z,N=Math.ceil(Math.hypot(a-u,b-v)/.14);
     for(let j=1;j<=N;j++){
      x=u+(a-u)*j/N;z=v+(b-v)*j/N;t+=.04;fieldTick(.04);
     }
    }
    for(let k=0;k<200;k++){t+=.04;fieldTick(.04);}
    check(fieldExit(o),'guide stalled at '+door+' '+[x,z,s.guide.x,s.guide.z]);
   }
   for(const i of [4,6,8]){
    const s=start(i);
    if(i===6)fieldUse(s.nodes[0]);else fieldTick(.01);
    t=s.deadline;step(.03);check(mode==='end'&&!activeJob,'deadline');
    $('buttons').firstElementChild.click();
    check(activeJob?.mission===i&&approach&&!field.deadline,'retry');
   }
  });
  assert.deepEqual(errors,[]);
  console.log('10 contracts, hold rules, extraction, deadlines and retries passed');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
