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
   pointerFallback=true;main();
   const check=(ok,msg)=>{if(!ok)throw Error(msg)};
   const data=localStorage.getItem('corsones-safehouse-v1');
   let cars=0;
   for(let j=0;j<8;j++){
    Blackout.start();
    const s=survival;
    for(const q of s.sites){
     x=q.x;z=q.z;check(playerClear(x,z)&&Blackout.nearby()===q,'station '+JSON.stringify(q));
    }
    for(const q of Rides.parked.slice()){
     x=q.x;z=q.z+(q.z>40?-1.62:1.62);
     driveToggle();check(driving,'failed entry '+q.id);
     driveToggle();check(!driving&&playerClear(x,z),'failed exit '+q.id);
     cars++;
    }
    x=0;z=12;
    s.wave=99;t=s.next;step(.04);
    check(s.wave===100&&s.live.length===1,'wave cap');
    s.spawnLeft=0;
    const b=s.live[0],site=s.sites.find(q=>q.kind==='build');
    b.x=site.x;b.z=site.z;site.hp=6;t+=.1;step(.04);
    check(site.hp===5&&b.blocked,'defense');
    for(let k=0;k<175;k++)step(.045);
    check(!site.hp&&!b.blocked,'breach');
    hp=1;b.x=x+.4;b.z=z;b.cool=0;b.stun=0;s.lastDamage=t-1;step(.04);
    check(!survival&&mode==='menu','game over');
   }
   check(localStorage.getItem('corsones-safehouse-v1')===data,'career save');
   return {cars,runs:8,round:100};
  }));
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
