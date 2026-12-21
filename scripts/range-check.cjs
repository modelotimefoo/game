const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--autoplay-policy=no-user-gesture-required','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:860,height:540}});
  const errors=[];p.on('pageerror',e=>{console.error(e.message);errors.push(e.message);});
  await p.addInitScript(()=>{window.requestAnimationFrame=f=>window.draw=f;});
  await p.goto(process.env.GAME_URL||'http://localhost:8080/');
  await p.waitForFunction(()=>Residents.state.ready&&CityRender.state.ready,null,{polling:100});
  console.log(await p.evaluate(()=>{
   const check=(v,m)=>{if(!v)throw Error(m);};
   pointerFallback=true;enterOffice();avatarMode=0;
   for(let i=0;i<10;i++){
    reset(i,true,0);mode='play';
    const before=[x,z,yaw,pitch];
    check(approach&&inYard()&&aim()?.kind!=='entry','outside '+i);
    use();check([x,z,yaw,pitch].every((v,j)=>before[j]===v),'door teleport '+i);
    keys.add('KeyW');
    for(let j=0;j<48&&approach;j++)step(.04);
    keys.clear();check(!approach&&!inYard(),'walk through '+i);
   }
   const guard={x,z,h:85,role:2,fx:0,fz:-1,lock:.4,fire:0,rounds:1,cool:t+.25};
   const saved=V;V=[];
   castActor(guard,1,'guard');const steady=V.length;
   guard.fire=t+.09;V=[];castActor(guard,1,'guard');
   check(steady>0&&V.length>steady&&V.every(Number.isFinite)&&combatPose(guard,'m4').kick>.5,'fire animation');
   guard.rounds=9;guard.cool=t+.85;guard.fire=0;
   check(combatPose(guard,'m4').reload===1&&!combatPose(guard,'m4').aim,'weapon dip');
   V=saved;
   enterOffice();const job=biz();
   job.fieldClears=1;activeJob={mission:0,title:'Test',price:120,name:'Test'};
   profile.nightRoll={num:profile.raidDone+1,rare:false};
   finish(true);
   check(raid&&mode==='play'&&job.escrow&&!raid.rare,'payback after extraction');
   raidEnd(true);enterOffice();
   x=18;z=-65;yaw=0;height=1.05;pitch=0;avatarMode=0;
   sol=[];bots=[];streetNPCs=[];walkInSeller=null;
   const target={x:18,z:-180,streetId:0,phase:1};streetNPCs.push(target);
   const fire=id=>{slot=0;walking=0;profile.bar[0]=id;t+=2;aimSpread=0;pitch=0;shot();};
   box(18,1,-105,3,3,.2,'#444444',4,true);
   fire('glock');check(target.vital===undefined,'shot crossed cover');
   sol=[];fire('glock');check(target.vital===25,'long street hit '+JSON.stringify([target.vital,selected(),mode,shots,gameShotRay([0,0,-1],512).kind,x,z,height,reload]));
   const guns=Object.keys(arms).filter(isBullet);
   main();Blackout.start();survival.next=t+50;
   x=18;z=-65;sol=[];yaw=0;avatarMode=0;height=1;
   const b={x:18,z:-180,fx:0,fz:1,h:500,phase:0,stride:0,cool:0};
   survival.live=[b];slot=0;
   for(const id of guns){
    survival.bar[0]=id;const w=arms[id],samples=[];
    for(const d of [6,w.range*2,115]){
     b.z=z-d;b.h=500;mag[id]=w.mag;aimSpread=0;walking=0;pitch=0;t+=2;shot();samples.push(500-b.h);
    }
    check(samples[0]===w.damage&&samples[1]<samples[0]&&samples[2]<samples[1]&&samples[2]>0,id+' falloff '+samples);
   }
   return {guns,doors:10,automaticAmbush:true};
  }));
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
