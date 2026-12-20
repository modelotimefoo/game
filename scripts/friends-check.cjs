const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const errors=[];
  async function open(){
   const p=await browser.newPage({viewport:{width:840,height:420},hasTouch:true,isMobile:true});
   p.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
   p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,180));});
   await p.addInitScript(()=>{window.requestAnimationFrame=f=>window.draw=f;});
   await p.goto(process.env.GAME_URL);
   await p.waitForFunction(()=>Residents.state.ready&&CityRender.state.ready,null,{polling:100});
   await p.evaluate(()=>setInterval(()=>Crew.update(),110));
   return p;
  }
  const [a,b]=await Promise.all([open(),open()]);
  const wait=(p,f)=>p.waitForFunction(f,null,{polling:100,timeout:12000});
  const tap=(p,label)=>p.getByText(label,{exact:true}).tap();
  async function join(label){
   await tap(a,'Play with friends');await tap(a,label);
   await wait(a,()=>mode==='play'||$('joinMessage')?.textContent);
   const code=await a.evaluate(()=>Crew.code);
   assert.ok(code,await a.locator('#modal').innerText());
   await tap(b,'Play with friends');await b.fill('#joinCode',code);await tap(b,'Join room');
   await Promise.all([a,b].map(p=>wait(p,()=>Crew.team().length===1)));
  }
  await tap(b,'Play with friends');await b.fill('#joinCode','ABC12345');await tap(b,'Your character');
  for(const [slot,index] of Object.entries({model:1,tone:4,hair:3,hat:1,hands:1,accessory:1}))
   await b.selectOption('[data-look="'+slot+'"]',String(index));
  assert.equal(await b.locator('[data-look="jacket"] option').count(),1);
  await b.evaluate(()=>{frame(performance.now());if(gl.getError())throw Error('preview');});
  await tap(b,'Done');assert.equal(await b.inputValue('#joinCode'),'ABC12345');
  await tap(b,'Back');
  const original=await b.evaluate(()=>JSON.stringify(profile.bar));
  await join('Host city');
  await wait(a,()=>Crew.team()[0]?.outfit?.hat[0]==='cap');
  assert.deepEqual(await a.evaluate(()=>{
   const o=Crew.team()[0].outfit;
   return [o.index,o.skin,o.hair,o.hands[0],o.accessory[0],o.finish];
  }),[1,'#704833','#b98a57','gloves','watch','usp']);
  assert.equal(await b.evaluate(()=>Crew.team()[0].outfit.index),0);
  const garage=await b.evaluate(()=>JSON.stringify(vehicleState()));
  await a.evaluate(()=>{x=18;z=-65;vehicleState().active='sedan';yaw=0;driveToggle();});
  await b.evaluate(()=>{x=20;z=-65;TouchPad.update();});
  await wait(b,()=>Crew.rideHint().includes('Ride with'));
  await b.locator('[data-code=KeyG]').tap();
  await wait(b,()=>Crew.passenger==='sedan');
  await a.evaluate(()=>{for(let i=0;i<45;i++)driveStep(.04,1,0);});
  await wait(b,()=>driveSpeed>1&&z< -67);
  await b.keyboard.press('g');
  assert.ok(await b.evaluate(()=>{
   const start=[x,z,yaw];driveStep(.04,-1,1);TouchPad.update();Crew.mesh();
   return driving&&Crew.passenger&&start.every((v,i)=>v===[x,z,yaw][i])&&!Rides.eligible();
  }));
  await wait(a,()=>$('feed').textContent.includes('requested a stop'));
  await a.evaluate(()=>{driveSpeed=0;});
  await wait(b,()=>driveSpeed===0);
  await b.locator('[data-code=KeyG]').tap();
  await wait(b,()=>!driving&&playerClear(x,z));
  assert.equal(await b.evaluate(()=>JSON.stringify(vehicleState())),garage);
  await b.keyboard.press('g');await wait(b,()=>Crew.passenger);
  await a.evaluate(()=>{x=18;z=12;});
  await wait(b,()=>Math.abs(z-12)<1);
  for(const p of [a,b])await wait(p,()=>Patrol.wanted);
  await a.evaluate(()=>{z=-100;Patrol.clear();});
  await b.evaluate(()=>Patrol.clear());
  for(const p of [a,b])await wait(p,()=>profile.bank===1220);
  await a.keyboard.press('g');
  await wait(b,()=>!driving&&!Crew.passenger&&playerClear(x,z));
  console.log('Shared payout, passenger steering lock and safe exits passed');
  async function leg(pointA,pointB,seq){
   for(const [p,point] of [[a,pointA],[b,pointB]]){
    assert.deepEqual(await p.evaluate(()=>{
     const d=destination();if(!d?.online||!districtTrail(d).length)throw Error('No route');
     return [d.x,d.z];
    }),point);
    await p.evaluate(([u,v])=>{x=u;z=v;Patrol.clear();},point);
   }
   for(const p of [a,b])await p.waitForFunction(i=>Crew.navigation()?.id==='online-'+i,seq,{polling:100});
  }
  await leg([18,-170],[-18,-170],3);
  for(const p of [a,b])await p.evaluate(()=>{x=33;z=-292;});
  await b.waitForTimeout(400);
  assert.equal(await b.evaluate(()=>profile.bank),1220);
  await leg([33,-292],[33,-292],4);
  await leg([-33,-244],[-33,-244],5);
  await leg([-18,-100],[18,-100],6);
  await leg([-36,40],[-36,40],7);
  await leg([-18,12],[18,-12],8);
  await leg([35,40],[35,40],9);
  for(const p of [a,b])assert.equal(await p.evaluate(()=>profile.bank),3310);
  console.log('Saved appearance and all four city runs passed');
  await b.evaluate(()=>{x=18;z=-65;vehicleState().active='compact';yaw=0;driveToggle();});
  await a.evaluate(()=>{x=20;z=-65;});
  await wait(a,()=>Crew.rideHint().includes('Ride with'));
  await a.keyboard.press('g');await wait(a,()=>Crew.passenger==='compact');
  await b.evaluate(()=>main());await wait(a,()=>Crew.team().length===0&&!driving&&playerClear(x,z));
  await a.evaluate(()=>main());
  await join('Host Blackout');
  await wait(a,()=>Crew.team()[0]?.outfit?.finish==='glock');
  assert.equal(await a.evaluate(()=>Crew.team()[0].outfit.hat[0]),'cap');
  await a.evaluate(()=>{survival.next=t;Blackout.step(.04);});
  await wait(b,()=>survival?.wave===1&&survival.live.length===1);
  await b.evaluate(()=>{
   const s=survival,q=s.sites.find(o=>o.kind==='build');
   x=q.x;z=q.z;Crew.mesh();Crew.build(q,false);
   const target=s.live[0];target.h-=200;zombieDown(target,false);
  });
  await wait(a,()=>survival?.total===1&&survival.sites.find(q=>q.kind==='build').hp===6);
  await wait(b,()=>survival?.total===1&&!survival.live.length);
  assert.equal(await b.evaluate(()=>{Blackout.step(.04);return survival.points;}),600);
  const fall=p=>p.evaluate(()=>{
   x=7;z=15.96;hp=1;armor=0;survival.immune=survival.burnAt=0;t+=1;step(.04);
   if(!survival?.down||hp)throw Error('expected down from fire');
   const pos=x;keys.add('KeyD');step(.04);keys.clear();
   if(x!==pos)throw Error('downed movement');
  });
  const beside=p=>p.evaluate(()=>{x=7;z=14.5;t+=1;});
  await beside(b);await fall(a);
  await wait(b,()=>Blackout.nearby()?.kind==='rescue');
  await b.keyboard.down('e');
  await wait(a,()=>survival.help?.progress>15);
  await b.evaluate(()=>{x=18;z=12;});
  await wait(a,()=>Crew.team()[0]?.x>17);
  await a.evaluate(()=>{
   const s=survival;
   // Use the open east lane, clear of randomized parked cars near the spawn.
   const zombie={x:11,z:12,fx:0,fz:1,stride:0,phase:1,h:55,cool:0,stun:0,check:t+10};
   s.live=[zombie];s.spawnAt=t+10;
   for(let i=0;i<12;i++){t+=.04;step(.04);}
   if(zombie.x<=11.2)throw Error('failed to track remaining teammate');
   s.live=[];
  });
  await b.waitForTimeout(2300);
  assert.ok(await a.evaluate(()=>survival.down&&!hp));
  await b.keyboard.up('e');await beside(b);
  await wait(b,()=>Crew.rescueTarget());
  await b.evaluate(()=>{TouchPad.update();Crew.mesh();Blackout.map();});
  const use=await b.locator('[data-code=KeyE]').boundingBox();
  const touch=await b.context().newCDPSession(b);
  await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:1,x:use.x+use.width/2,y:use.y+use.height/2}]});
  await wait(a,()=>!survival.down&&hp===60&&survival.immune>t);
  await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await beside(a);await fall(b);
  await wait(a,()=>Crew.rescueTarget());
  await a.evaluate(()=>{survival.live=[];survival.spawnLeft=0;Blackout.step(.04);});
  await wait(b,()=>!survival.down&&hp===100);
  console.log('Interrupted rescue, host revival and round recovery passed');
  await a.evaluate(()=>Blackout.end(false));
  await wait(b,()=>!Crew.code);
  assert.ok(await b.evaluate(()=>{Blackout.step(.04);return survival?.city&&!Crew.guest;}));
  await b.evaluate(()=>Blackout.end(false));
  assert.equal(await b.evaluate(()=>JSON.stringify(profile.bar)),original);
  await join('Host Blackout');
  await Promise.all([fall(a),fall(b)]);
  for(const p of [a,b])await wait(p,()=>!survival&&!Crew.code&&$('title').textContent==='Overrun');
  console.log('Crew wipe passed');
  assert.deepEqual(errors,[]);
  console.log('Shared wave, guest kill, points and host disconnect passed');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
