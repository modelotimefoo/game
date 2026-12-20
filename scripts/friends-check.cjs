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
  await join('Host city');
  for(const p of [a,b])await p.evaluate(()=>{x=18;z=12;Crew.mesh();});
  for(const p of [a,b])await wait(p,()=>Patrol.wanted);
  for(const p of [a,b])await p.evaluate(()=>{x=18;z=-100;Patrol.clear();});
  for(const p of [a,b])await wait(p,()=>profile.bank===1220);
  console.log('City crew run paid both players');
  await b.evaluate(()=>main());await wait(a,()=>Crew.team().length===0);
  await a.evaluate(()=>main());
  await join('Host Blackout');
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
  await a.evaluate(()=>Blackout.end(false));
  await wait(b,()=>!Crew.code);
  assert.ok(await b.evaluate(()=>{Blackout.step(.04);return survival?.city&&!Crew.guest;}));
  assert.deepEqual(errors,[]);
  console.log('Shared wave, guest kill, points and host disconnect passed');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
