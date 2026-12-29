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
   await p.evaluate(()=>setInterval(()=>{Crew.update();TouchPad.update();if(Crew.city)trafficStep(.11);},110));
   return p;
  }
  const [a,b]=await Promise.all([open(),open()]);
  const wait=(p,f)=>p.waitForFunction(f,null,{polling:100,timeout:30000});
  const tap=(p,label)=>p.getByText(label,{exact:true}).tap();
  async function join(label){
   await tap(a,'Play with friends');await tap(a,label);
   await wait(a,()=>mode==='play'||$('joinMessage')?.textContent);
   const code=await a.evaluate(()=>Crew.code);
   assert.ok(code,await a.locator('#modal').innerText());
   await tap(b,'Play with friends');await b.fill('#joinCode',process.env.GAME_URL+'#room='+code);assert.equal(await b.inputValue('#joinCode'),code);await tap(b,'Join room');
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
  for(const p of [a,b])assert.equal(await p.evaluate(()=>avatarMode),0);
  await a.keyboard.press('b');assert.equal(await a.evaluate(()=>avatarMode),1);
  await a.keyboard.press('b');await a.keyboard.press('b');assert.equal(await a.evaluate(()=>avatarMode),0);
  await b.setViewportSize({width:390,height:844});
  await b.evaluate(()=>{frame(performance.now());});
  await b.locator('#roomBadge').tap();
  assert.equal(await b.locator('#crewRoster b').count(),2);
  if(process.env.CAPTURE)await b.screenshot({path:'/tmp/portrait.jpg'});
  await b.locator('[data-call=help]').tap();
  await wait(a,()=>Crew.team()[0]?.ping?.key==='help');
  assert.equal(await a.evaluate(()=>mode),'play');
  await a.evaluate(()=>frame(performance.now()));
  await a.locator('#roomBadge').tap();
  if(process.env.CAPTURE)await a.screenshot({path:'/tmp/wide.jpg'});
  await a.locator('[data-call=meet]').tap();
  await wait(b,()=>Crew.team()[0]?.ping?.key==='meet');
  await b.setViewportSize({width:840,height:420});await b.waitForTimeout(200);
  console.log('Invite link, portrait and landscape signals passed');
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
  await a.evaluate(()=>{x=-9;z=-17;if(!playerClear(x,z)||aim()?.kind!=='crewLoot')throw Error('Blocked jewelry pickup');});
  await b.evaluate(()=>{x=-15;z=-12;vehicleState().active='compact';driveToggle();});
  await wait(a,()=>$('roomBadge').textContent.includes('Hold Use'));
  await a.keyboard.down('e');
  await wait(b,()=>parseInt($('roomBadge').style.getPropertyValue('--rescue'))>10);
  await a.keyboard.up('e');
  await wait(b,()=>parseInt($('roomBadge').style.getPropertyValue('--rescue'))===0);
  await a.evaluate(()=>TouchPad.update());
  const liftButton=await a.locator('[data-code=KeyE]').boundingBox();
  const liftFinger=await a.context().newCDPSession(a);
  await liftFinger.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:liftButton.x+liftButton.width/2,y:liftButton.y+liftButton.height/2}]});
  for(const p of [a,b])await wait(p,()=>Patrol.wanted);
  await liftFinger.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await b.keyboard.press('g');
  await leg([33,-292],[33,-292],11);
  for(const p of [a,b])assert.equal(await p.evaluate(()=>profile.bank),4410);
  await leg([-35,72],[35,72],12);
  await leg([0,-268],[0,-268],13);
  for(const p of [a,b])assert.equal(await p.evaluate(()=>profile.bank),5760);
  for(const [p,site] of [[a,'bank'],[b,'radio']]){
   await p.evaluate(id=>{
    const d=Crew.navigation(),cab=Briar.cabinets.find(q=>q.id===id);
    if(!d.station||!districtTrail(d).length||Math.hypot(d.x-cab.x,d.z-cab.z-.95)>.01)throw Error('station path '+id);
    x=d.x;z=d.z;frame(performance.now());
    if(!playerClear(x,z)||aim()?.kind!=='crewLoot'||gl.getError())throw Error('blocked station '+id);
   },site);
  }
  await a.keyboard.down('e');
  await wait(a,()=>$('roomBadge').textContent.includes('Waiting for relay'));
  await b.keyboard.down('e');
  await wait(a,()=>parseInt($('roomBadge').style.getPropertyValue('--rescue'))>10);
  await b.keyboard.up('e');
  await wait(a,()=>parseInt($('roomBadge').style.getPropertyValue('--rescue'))===0);
  await b.keyboard.down('e');
  for(const p of [a,b])await wait(p,()=>Patrol.wanted&&Crew.navigation()?.id==='online-14');
  for(const p of [a,b])await p.keyboard.up('e');
  await leg([18,-170],[18,-170],15);
  for(const p of [a,b])assert.equal(await p.evaluate(()=>profile.bank),7410);
  console.log('First-person start, view toggle, interrupted dual hold and first seven jobs passed');
  await b.evaluate(()=>{x=18;z=-65;vehicleState().active='compact';yaw=0;driveToggle();});
  await a.evaluate(()=>{x=20;z=-65;});
  await wait(a,()=>Crew.rideHint().includes('Ride with'));
  await a.keyboard.press('g');await wait(a,()=>Crew.passenger==='compact');
  await b.evaluate(()=>main());await wait(a,()=>Crew.team().length===0&&!driving&&playerClear(x,z));
  const cityCode=await a.evaluate(()=>Crew.code);
  await tap(b,'Play with friends');await b.fill('#joinCode',cityCode);await tap(b,'Join room');
  await wait(b,()=>Crew.navigation()?.id==='online-15');
  await a.evaluate(()=>main());
  await wait(b,()=>Crew.team().length===0);
  assert.equal(await b.evaluate(()=>Crew.code),cityCode);
  await tap(a,'Play with friends');await a.fill('#joinCode',cityCode);await tap(a,'Join room');
  await wait(a,()=>Crew.navigation()?.id==='online-16');
  // Both players reach for the same passing car. Only one can receive it.
  await Promise.all([a,b].map(p=>wait(p,()=>districtCars.every(c=>c.rev!==undefined)&&Crew.team().length===1)));
  const positions=async()=>Promise.all([a,b].map(p=>p.evaluate(()=>districtCars.map(c=>trafficPoint(c)))));
  const start=await positions();
  await a.waitForTimeout(850);
  const [left,right]=await positions();
  assert.ok(Math.hypot(left[12].x-start[0][12].x,left[12].z-start[0][12].z)>0.5,'Rural traffic should keep moving');
  assert.ok(left.every((at,i)=>Math.hypot(at.x-right[i].x,at.z-right[i].z)<2),'Shared traffic drift');
  await Promise.all([a,b].map(p=>p.evaluate(()=>{
   const q=trafficPoint(districtCars[1]);x=q.x;z=q.z;driveToggle();
  })));
  const winner=await Promise.race([a,b].map(p=>wait(p,()=>driving&&Rides.eligible()).then(()=>p)));
  const other=winner===a?b:a;
  await wait(other,()=>districtCars[1].taken);
  assert.equal(await other.evaluate(()=>driving),false);
  await winner.evaluate(()=>{x=18;z=-70;yaw=0;driveToggle();});
  await wait(other,()=>Rides.parked.some(c=>c.slot===1));
  await other.evaluate(()=>{x=19.7;z=-70;driveToggle();});
  await wait(other,()=>driving&&Rides.current()==='coupe'&&Rides.eligible());
  await wait(winner,()=>!Rides.parked.some(c=>c.slot===1));
  await other.evaluate(()=>{Rides.offer();const d=Rides.buyer();x=d.x;z=d.z;Patrol.clear();Rides.offer();});
  await wait(other,()=>!driving&&districtCars[1].rev===4);
  await wait(winner,()=>districtCars[1].rev===4&&districtCars[1].taken);
  await Promise.all([a,b].map(p=>wait(p,()=>!districtCars[1].taken&&districtCars[1].rev===5)));
  assert.ok(await other.evaluate(()=>!!Rides.cooldown()));
  assert.ok(await winner.evaluate(()=>!Rides.cooldown()));
  console.log('Shared lanes, exclusive carjack, parking, teammate sale and traffic refill passed');
  // A city crew shares witnesses, dispatch and police casualties.
  await a.evaluate(()=>{
   x=0;z=12;Patrol.clear();yaw=0;
   const n=streetNPCs.find(n=>Math.hypot(n.x-x,n.z-z)<25&&n.streetId!==undefined);
   window.crowdKey=n.streetId;StreetLife.scatter(n.x,n.z);
   Patrol.report(3);
   for(let i=0;i<28;i++){t+=.05;Patrol.tick(.05);}
   if(!Patrol.units.length)throw Error('Patrol not dispatched');
   Object.assign(Patrol.units[0],{x:3,z:12,speed:0});
  });
  const key=await a.evaluate(()=>crowdKey);
  await b.evaluate(()=>{Patrol.clear();x=0;z=12;yaw=Math.PI/2;pitch=-.17;});
  await b.waitForFunction(k=>streetNPCs[k]?.mirror&&['guard','flee'].includes(streetNPCs[k].mirror.pose),key,{polling:100});
  await wait(b,()=>Patrol.units.some(n=>n.owner)&&Crew.team()[0]?.stars===3);
  await a.evaluate(()=>StreetLife.injured(streetNPCs[crowdKey]));
  await b.waitForFunction(k=>streetNPCs[k].dead,key,{polling:100});
  await b.evaluate(()=>{
   if(Patrol.wanted)throw Error('Bystander was fined');
   const n=Patrol.units.find(n=>n.owner);
   if(gameShotRay(base()[2],bulletTrace).hit!==n)throw Error('Remote target not hit');
   StreetLife.injured(n,12);
  });
  await wait(a,()=>Patrol.units[0]?.vital===23);
  await wait(b,()=>Patrol.wanted&&Patrol.units.find(n=>n.owner)?.vital===23);
  await b.waitForTimeout(180);
  await b.evaluate(()=>{avatarMode=0;slot=0;lastShot=-10;walking=0;shot();});
  await wait(a,()=>!Patrol.units.length&&Crew.team()[0]?.flash);
  await wait(b,()=>!Patrol.units.length);
  console.log('Shared civilian reactions, remote officer damage, gunfire and backup passed');
  await b.evaluate(()=>{Patrol.clear();x=20;z=-65;});
  await a.evaluate(()=>{
   Patrol.clear();x=18;z=-65;yaw=0;vehicleState().active='compact';driveToggle();
   Patrol.report(2);driveSpeed=9;
   for(let i=0;i<85;i++){z-=.36;t+=.04;Patrol.tick(.04);}
   if(!Patrol.cruiser)throw Error('No cruiser');
  });
  await wait(b,()=>Patrol.cars.length===1);
  await b.evaluate(()=>{const c=Patrol.cars[0];if(!trafficAt(c.x,c.z,.3))throw Error('Missing cruiser collision');});
  await a.evaluate(()=>{Patrol.clear();x=18;z=-132;driveSpeed=0;yaw=Math.PI/2;});
  await b.evaluate(()=>{x=18;z=-130;});
  await wait(b,()=>!Patrol.cars.length&&Crew.rideHint().includes('Ride with'));
  await b.keyboard.press('g');await wait(b,()=>Crew.passenger==='compact');
  await a.evaluate(()=>{for(let i=0;i<53;i++)driveStep(.04,1,0);});
  await wait(b,()=>Crew.passenger&&x>22&&roughGround(x,z));
  await a.evaluate(()=>main());
  await wait(b,()=>!driving&&Crew.team().length===0&&playerClear(x,z));
  console.log('Shared cruiser, off-road passenger and host departure passed');
  await Promise.all([a,b].map(p=>p.evaluate(()=>main())));
  console.log('City room and jobs survived host exit');
  await join('Host Blackout');
  await wait(a,()=>Crew.team()[0]?.outfit?.finish==='glock');
  assert.equal(await a.evaluate(()=>Crew.team()[0].outfit.hat[0]),'cap');
  // Refill only what fits and leave both loaded magazines untouched.
  await b.evaluate(()=>{stock.glock=33;});
  await b.locator('#roomBadge').tap();await b.locator('#askAmmo').tap();
  await wait(a,()=>Crew.team()[0]?.need?.count===7);
  await a.locator('#roomBadge').tap();
  assert.match(await a.locator('#giveAmmo').textContent(),/7 Glock/);
  await a.locator('#giveAmmo').tap();
  await wait(b,()=>stock.glock===40);
  await wait(a,()=>stock.glock===33&&!Crew.team()[0]?.need);
  assert.equal(await b.evaluate(()=>mag.glock),20);
  await a.evaluate(()=>{x=18;z=12;stock.glock=0;});
  await a.keyboard.press('k');await wait(b,()=>Crew.team()[0]?.need?.count===20);
  await b.keyboard.press('l');
  assert.equal(await b.evaluate(()=>stock.glock),40);
  await a.evaluate(()=>{x=0;});
  await wait(b,()=>Crew.team()[0]?.a===0);
  await b.keyboard.press('l');await b.keyboard.press('l');
  await wait(a,()=>stock.glock===20);
  await wait(b,()=>stock.glock===20&&!Crew.team()[0]?.need);
  for(const p of [a,b])await p.evaluate(()=>{stock.glock=40;});
  console.log('Touch and keyboard handoffs, full reserves, distance and duplicate input passed');
  await a.evaluate(()=>{window.originalRandom=Math.random;Math.random=()=>.6;});
  await Promise.all([a,b].map(p=>p.evaluate(()=>{x=survival.box.x;z=survival.box.z;survival.points=2000;Blackout.use();})));
  await wait(a,()=>survival.rolls===2);
  await a.evaluate(()=>{Math.random=originalRandom;delete window.originalRandom;});
  await wait(b,()=>survival.rolls===2);
  for(const p of [a,b])await p.evaluate(()=>{
   const prize=survival.prize;
   if(!prize||survival.points!==1050||mode!=='play')throw Error('roll');
   t=prize.ready+.05;Blackout.use();
   if(held()!==prize.key||survival.prize)throw Error('personal prize');
   x=0;z=12;
  });
  console.log('Simultaneous rolls and private pickups passed');
  await a.evaluate(()=>{
   const random=Math.random;
   try{Math.random=()=>.1;Blackout.roll(survival);}finally{Math.random=random;}
  });
  await wait(b,()=>survival.rolls===3&&survival.moveAt>t);
  await b.evaluate(()=>{
   x=survival.box.x;z=survival.box.z;Blackout.use();
   if(survival.points!==1050||survival.prize)throw Error('charged during relocation');
  });
  await a.evaluate(()=>{survival.moveAt=t-.01;Blackout.step(.04);});
  await wait(b,()=>!survival.moveAt&&Math.hypot(x-survival.box.x,z-survival.box.z)>5);
  console.log('Shared relocation countdown and guest purchase lock passed');
  await b.evaluate(()=>{x=1.45;z=12;survival.points=500;});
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
  await b.evaluate(()=>{
   x=18;z=-100;
   $('districtMapHud').classList.add('expanded');Blackout.mapKey('Digit2',false);Blackout.map();
   if(!$('routeCue').textContent.includes('Flash Fizz'))throw Error('route before rescue');
  });
  await fall(a);
  await wait(b,()=>Crew.fallen());
  await b.evaluate(()=>{
   Blackout.map();
   if(!survival.rescueRoute?.end||!$('routeCue').textContent.includes('Revive P'))throw Error('rescue directions');
  });
  await beside(b);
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
  assert.equal(await b.locator('[data-code=KeyE]').textContent(),'Revive');
  const use=await b.locator('[data-code=KeyE]').boundingBox();
  const touch=await b.context().newCDPSession(b);
  await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:1,x:use.x+use.width/2,y:use.y+use.height/2}]});
  await wait(a,()=>!survival.down&&hp===60&&survival.immune>t);
  await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await wait(b,()=>!Crew.fallen());
  await b.evaluate(()=>{
   Blackout.map();TouchPad.update();
   if(survival.rescueRoute||!$('routeCue').textContent.includes('Flash Fizz'))throw Error('restore pin');
  });
  assert.equal(await b.locator('[data-code=KeyE]').textContent(),'Use');
  await beside(a);await fall(b);
  await wait(a,()=>Crew.rescueTarget());
  await a.evaluate(()=>{survival.live=[];survival.spawnLeft=0;Blackout.step(.04);});
  await wait(b,()=>!survival.down&&hp===100);
  console.log('Interrupted rescue, host revival and round recovery passed');
  const nightCode=await b.evaluate(()=>Crew.code);
  await a.evaluate(()=>{survival.next=t;Blackout.step(.04);});
  await wait(b,()=>survival.wave===2&&survival.live.length===1);
  await a.evaluate(()=>Blackout.end(false));
  await wait(b,()=>Crew.host&&Crew.team().length===0);
  assert.equal(await b.evaluate(()=>Crew.code),nightCode);
  await tap(a,'Play with friends');await a.fill('#joinCode',nightCode);await tap(a,'Join room');
  await wait(a,()=>Crew.guest&&survival.wave===2&&survival.live.length===1&&survival.total===1);
  await b.evaluate(()=>{Object.assign(survival.live[0],{x:18,z:-180,h:100,fx:0,fz:1,phase:0});});
  await wait(a,()=>survival.live[0]?.tz===-180);
  await a.evaluate(()=>{
   x=18;z=-65;height=1;yaw=pitch=aimSpread=walking=0;avatarMode=0;slot=0;
   Object.assign(survival.live[0],{x:18,z:-180});lastShot=-10;shot();
  });
  await wait(b,()=>survival.live[0]?.h===90);
  console.log('Blackout guest hit at 115 metres passed');
  await a.evaluate(()=>Blackout.end(false));
  console.log('Blackout host migration and late join passed');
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
