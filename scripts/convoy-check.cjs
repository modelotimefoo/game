const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 const errors=[];
 async function open(){
  const p=await browser.newPage({viewport:{width:720,height:420},hasTouch:true,isMobile:true});
  p.setDefaultTimeout(150000);
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
  await p.addInitScript(()=>{window.requestAnimationFrame=f=>window.draw=f;});
  await p.goto(process.env.GAME_URL||'http://127.0.0.1:8756/');
  await p.waitForFunction(()=>Residents.state.ready&&CityRender.state.ready,null,{polling:100});
  await p.evaluate(()=>{
   pointerFallback=true;Crew.menu();
   setInterval(()=>{if(Crew.city)Crew.update();},65);
  });
  return p;
 }
 const wait=(p,f)=>p.waitForFunction(f,null,{polling:80,timeout:20000});
 try{
  const a=await open(),b=await open();
  console.log('Both clients loaded');
  await a.evaluate(()=>$('buttons').children[1].click());
  await wait(a,()=>Crew.city);
  await b.evaluate(code=>{$('joinCode').value=code;$('buttons').firstChild.click();},await a.evaluate(()=>Crew.code));
  for(const p of [a,b])await wait(p,()=>Crew.team().length===1);
  console.log('Joined');
  await b.evaluate(()=>{x=18;z=128;yaw=Math.PI;vehicleState().active='sedan';driveToggle();});
  await wait(a,()=>Crew.team()[0]?.car===3);
  await a.evaluate(()=>{x=18;z=123.17;yaw=Math.PI;vehicleState().active='sedan';driving=true;driveSpeed=10;});
  for(const p of [a,b])await wait(p,()=>Crashes.damage()>0);
  const [u,v]=await Promise.all([a,b].map(p=>p.evaluate(()=>[driveSpeed,Crashes.damage()])));
  assert.ok(u[0]>0&&u[0]<5&&v[0]>5&&v[0]<8&&u[1]===v[1],JSON.stringify([u,v]));
  await b.evaluate(()=>{const before=z;driveStep(.05,0,0);if(z<=before)throw Error('no displacement');});
  console.log('Both drivers received contact',u,v);
  await b.evaluate(()=>{driving=false;x=18;z=146;});
  await a.evaluate(()=>{x=18;z=143.5;driveSpeed=9;});
  await wait(b,()=>Crew.team()[0]?.z>143&&Crew.team()[0]?.speed>8);
  await b.evaluate(()=>{Crashes.tick(.03);if(!Crashes.down||hp>=100)throw Error('pedestrian');});
  await wait(a,()=>Crew.team()[0]?.pose===3&&Falls.bodies.has(Crew.team()[0]));
  await b.evaluate(()=>{for(let i=0;i<100&&Crashes.down;i++){t+=.02;Falls.tick(.02);Crashes.recover();}});
  await wait(a,()=>Crew.team()[0]?.pose!==3&&!Falls.bodies.has(Crew.team()[0]));
  console.log('Remote ragdoll and recovery');
  await a.evaluate(()=>{driving=false;driveSpeed=0;x=34;z=124;use();$('buttons').firstChild.click();});
  await wait(b,()=>Crew.team()[0]?.craft?.[0]==='boat');
  await b.evaluate(()=>{x=-9;z=278;County.parked('heli');profile.county.owned.heli=true;use();$('buttons').firstChild.click();for(let i=0;i<100;i++)driveStep(.04,0,0);});
  await wait(a,()=>Crew.team()[0]?.craft?.[0]==='heli'&&Crew.team()[0].craft[1]>=20);
  await a.evaluate(()=>{z=265;driveSpeed=11;});
  await wait(b,()=>Crew.team()[0]?.z>260&&Crew.team()[0].speed===11);
  for(const p of [a,b])await p.evaluate(()=>{V=[];Crew.mesh();if(V.length<300||!V.every(Number.isFinite))throw Error('missing remote craft');});
  console.log('Air and water visibility');
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
