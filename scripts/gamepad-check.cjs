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
   const check=(ok,msg)=>{if(!ok)throw Error(msg);};
   const pad={index:0,id:'Xbox Wireless Controller',mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({value:0,pressed:false}))};
   Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]});
   const press=(i,on)=>{Object.assign(pad.buttons[i],{pressed:on,value:+on});GamePad.poll(.03);};
   const tap=i=>{press(i,true);press(i,false);};
   pointerFallback=true;main();tap(13);check(GamePad.active&&$('modal').contains(document.activeElement),'menu');
   Crew.menu();tap(12);tap(0);tap(0);tap(15);tap(0);tap(1);
   check($('joinCode').value==='01','controller room entry');
   manual();const savedSense=sens;
   const change=(id,value)=>{
    const el=$(id);
    if(el.type==='checkbox')el.checked=value;else el.value=value;
    el.dispatchEvent(new Event('input'));
   };
   change('paddead',30);change('padspeed',140);change('padinvert',true);
   check(JSON.parse(localStorage.getItem('cc-controller')).speed===140&&sens===savedSense,'independent sensitivity');
   const pulses=[];pad.vibrationActuator={playEffect:(k,v)=>pulses.push([k,v])};GamePad.poll(.03);
   change('padrumble',false);GamePad.pulse(.6,.5,100);check(!pulses.length,'rumble off');
   change('padrumble',true);check(pulses[0]?.[0]==='dual-rumble','rumble on');
   main();Blackout.start();const s=survival;
   pad.axes=[.22,-.22,.22,-.62];const startPitch=pitch;
   GamePad.poll(.03);check(!GamePad.side&&!GamePad.forward&&pitch<startPitch,'dead zone and inversion');
   pad.axes=[.4,-.7,.63,-.6];const before=yaw;
   GamePad.poll(.03);check(GamePad.side>0&&GamePad.forward>.45&&yaw>before,'axes');
   pad.axes.fill(0);press(6,true);check(scoped,'aim');const ammo=mag.glock;
   tap(7);check(mag.glock<ammo,'shoot');press(6,false);check(!scoped,'release');
   tap(8);check($('districtMapHud').classList.contains('expanded'),'map');
   tap(13);tap(0);check(s.pin?.q.kind==='perk','route');
   tap(8);tap(12);Blackout.map();
   check(GamePad.route===10,'wrap to Conch Point');
   tap(0);Blackout.map();
   check(s.pin===s.gates[4].route&&$('routeCue').textContent.includes('Mangrove'),'gate path');
   tap(8);tap(1);check(!$('districtMapHud').classList.contains('expanded'),'close');
   const g=s.gates[0];x=g.x;z=g.route.q.z;s.points=750;
   tap(2);tap(2);check(!s.points&&g.owner,'gate');
   const car=Rides.parked.find(q=>q.z> -40&&q.z<50);
   x=car.x;z=car.z+1.65;tap(3);check(driving,'enter');
   press(7,true);check(GamePad.forward===1,'gas');press(7,false);tap(3);check(!driving,'exit');
   x=0;z=12;yaw=0;s.next=Infinity;s.spawnAt=t+100;s.spawnLeft=6;
   const start=s.points;
   for(const [wave,goal] of [[1,4],[2,2],[3,2],[4,3]]){
    s.wave=wave;
    const sample={x,z:z-12};
    Blackout.credit(sample,'hit',false);
    Blackout.credit(sample,'hit',false);
    check(s.contract.seen.size===([1,4].includes(wave)?1:0),'unique credit');
    if(wave===4)Blackout.credit({x,z:z-11},'hit');
    check(s.contract.seen.size<2,'range threshold');
    if(wave===3){
     s.live=[-.35,.35].map(a=>({x:a,z:z-1,h:75,fx:0,fz:1,cool:0,stun:0}));
     s.readyAt=t;tap(11);t+=.15;Blackout.step(.01);s.live=[];s.swing=null;
    }else for(let j=0;j<goal+2;j++)Blackout.credit({x,z:z-14},'hit',true);
    check(s.completed===wave&&s.points===start+wave*300,'bounty '+wave);
   }
   s.next=t+10;s.wave=5;Blackout.credit({x,z},'hit');check(s.contract.wave===4,'intermission');
   tap(9);check(mode!=='play','pause');tap(1);check(mode==='play','resume');
   press(7,true);pad.connected=false;GamePad.poll(.016);
   check(!keys.has('KeyF')&&!GamePad.active&&mode!=='play','disconnect');
   return 'Simulated Xbox menu, movement, aim, fire, map, purchase, drive, pause and disconnect passed';
  }));
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
