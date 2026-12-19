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
   pointerFallback=true;enterOffice();avatarMode=0;
   const check=(v,k)=>{if(!v)throw Error(k);};
   const arcs=()=>Array.from($('incoming').children).filter(i=>!i.hidden);
   const angle=i=>parseFloat(i.style.transform.slice(7));
   const marker=$('confirmHit');
   x=18;z=-75;yaw=0;hp=100;armor=0;
   bots=[];cameras=[];
   bolts=[{x:x+.52,z,y:1,vx:-22,vz:0,vy:0,until:t+1,origin:{x:x+6,z}}];
   ai(.025);CombatHUD.draw(yaw);
   check(hp<100&&arcs().length===1&&Math.abs(angle(arcs()[0])-Math.PI/2)<.001,'right projectile');
   CombatHUD.draw(Math.PI/2);
   check(Math.abs(angle(arcs()[0]))<.001,'turn toward hit');
   main();Blackout.start();avatarMode=0;x=18;z=-75;yaw=0;pitch=0;
   const s=survival;s.next=t+99;s.lastDamage=t-1;armor=50;hp=100;
   const zombie=(dx,dz)=>({x:x+dx,z:z+dz,fx:0,fz:1,h:45,phase:1,stride:0,cool:t+3,stun:0,check:t+6});
   const b=zombie(-.65,0);b.strike=t-.01;s.live=[b];
   Blackout.step(.02);CombatHUD.draw(yaw);
   check(arcs().length===1&&angle(arcs()[0])<0&&arcs()[0].classList.contains('shielded')&&hp===100&&armor<50,'left armor');
   const target=zombie(0,-4);s.live=[target];
   pitch=Math.atan2(1.64-height,4);lastShot=t-2;aimSpread=0;walking=0;
   shot();frame(performance.now());
   check(target.dead&&!marker.hidden&&marker.classList.contains('critical')&&marker.classList.contains('down'),'critical finish');
   check(!gl.getError(),'WebGL');
   return {armor,total:s.total};
  }));
  if(process.env.CAPTURE)await p.screenshot({path:'/tmp/feedback.jpg'});
  await p.evaluate(()=>{
   const arcs=()=>Array.from($('incoming').children).filter(i=>!i.hidden);
   for(const [a,b] of [[1,0],[1,.04],[0,-1],[0,1]])CombatHUD.incoming({x:x+a,z:z+b});
   CombatHUD.draw(0);
   if(arcs().length!==3)throw Error('stacking');
   t+=1;CombatHUD.draw(0);
   if(arcs().length||!$('confirmHit').hidden)throw Error('expiration');
   CombatHUD.incoming({x:x+1,z});officeBuild();CombatHUD.draw(yaw);
   if(arcs().length)throw Error('scene reset');
  });
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
