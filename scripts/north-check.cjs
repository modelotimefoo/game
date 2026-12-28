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
  console.log(await p.evaluate(()=>{
   pointerFallback=true;enterOffice();
   const check=(ok,msg)=>{if(!ok)throw Error(msg)};
   const doors=Briar.sites.filter(o=>o.kind==='row').map(o=>[o.id,o.x,o.z,o.face,o.d/2]);
   for(const [id,a,b,f,h] of doors){
    for(let i=-.1;i<h+1;i+=.1)check(playerClear(a,b+f*i),'campaign door '+id+' '+i);
   }
   for(const [a,b] of [[-35,-109],[32,-179]])
    for(let j=-3;j<2;j+=.1)check(playerClear(a+2.25,b+j),'shed '+a+' '+j);
   main();Blackout.start();
   const s=survival;s.next=t+10000;
   const failures=[];
   function chase(id,A,B,X,Z,limit=560){
    x=X;z=Z;s.repath=0;hp=100;
    const b={x:A,z:B,fx:0,fz:1,phase:.35,h:90,stun:0,cool:0,stride:0,check:t+6,origin:[A,B],fast:true};
    s.live=[b];
    for(let i=0;i<limit&&hp===100;i++){
     t+=.04;Blackout.step(.04);
     check(!blocked(b.x,b.z,.20),'clip '+id);
    }
    if(hp===100||b.dead)failures.push([id,b.x,b.z,s.count]);
   }
   const rooms=[...doors,['barn',-35,-114,1,5],['hangar',32,-186,1,7],['mill',-33,-258,1,6],['depot',33,-306,1,6],['hall',0,-279,1,8]];
   for(const [id,a,b,f,h] of rooms)chase(id,a+2.35,b+f*(h+1.25),a,b);
   chase('county gate',18,-39,18,-62);
   chase('city return',-18,-61,-18,-38);
   chase('side wall',46.22,2.45,47.09,2.45);
   check(!failures.length,JSON.stringify(failures));
   check(s.count>100000,'rural flood');
   for(const [a,b] of s.boxes)check(!blocked(a,b,.24),'crate blocked '+[a,b]);
   const old=s.box.x+','+s.box.z;s.points=2850;s.next=t+100;x=s.box.x;z=s.box.z;
   const random=Math.random;
   try{for(let j=0;j<3;j++){Math.random=()=>j===2?.1:.6;use();t+=2;use();}}finally{Math.random=random;}
   t+=14;Blackout.step(.04);
   check(old!==s.box.x+','+s.box.z&&s.rolls===3,'crate rotation');
   for(const id of Object.keys(Relics.items)){
    const a={x:0,z:11,h:210},b={x:1,z:11,h:220};
    s.live=[a,b];Relics.pulse(id,a,'zombie',0,1,11);
    check(id==='frost'?a.stun>t:b.h<220,'relic '+id);
   }
   x=0;z=12;yaw=Math.PI/2;pitch=0;s.live=[];flash=0;s.next=t+6;frame(performance.now());
   check(gl.getError()===0,'GL');
   return {doors:rooms.length,flow:s.count,boxes:s.boxes.length};
  }));
  if(process.env.CAPTURE){
   await p.screenshot({path:'/tmp/burn.jpg'});
   await p.keyboard.press('m');await p.evaluate(()=>frame(performance.now()));
   await p.screenshot({path:'/tmp/fullmap.jpg'});
   await p.keyboard.press('m');await p.evaluate(()=>{x=-35;z=-104;yaw=0;frame(performance.now());});
   await p.screenshot({path:'/tmp/farm.jpg'});
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
