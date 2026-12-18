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
  const result=await p.evaluate(()=>{
   pointerFallback=true;main();Blackout.start();
   const s=survival;s.next=t+5000;
   const bot=(a,b,i)=>({x:a,z:b,fx:0,fz:1,stride:0,phase:i+.2,fast:true,h:80,cool:0,stun:0,check:t+6,origin:[a,b]});
   const check=(ok,msg)=>{if(!ok)throw Error(msg);};
   const rooms=[...Briar.sites.filter(p=>p.kind==='row').map(p=>[p.id,p.x,p.z,p.face,p.d/2]),['hangar',32,-186,1,7],['barn',-35,-114,1,5]];
   const jams=[];
   for(const [id,a,b,f,h] of rooms){
    s.live=[];
    for(let i=-3;i<=3;i++){
     const u=a+i*.68,v=b+(h+1.18)*f;
     if(!blocked(u,v,.26)&&!Rides.hit(u,v,.26))s.live.push(bot(u,v,i+3));
    }
    const count=s.live.length;
    for(let i=0;i<550&&s.live.length;i++){
     x=a+.44*Math.sin(i*.045);z=b+f*Math.max(0,h-.08*i);
     hp=100;t+=.04;Blackout.step(.04);
     s.live=s.live.filter(q=>Math.hypot(q.x-x,q.z-z)>1.1);
    }
    if(s.live.length||s.spawnLeft)jams.push([id,count,s.live.map(n=>[n.x,n.z])]);
   }
   const target=bot(18,-65,0);s.live=[target];
   for(let i=0;i<240;i++){
    x=18+Math.sin(i*.02);z=-71-i*.055;
    hp=100;t+=.04;Blackout.step(.04);
   }
   check(target.z< -80,'lost moving target '+target.z);
   check(!jams.length,'door jams '+JSON.stringify(jams));
   Blackout.end(false);enterOffice();
   check(blocked(Briar.byId.print.x,Briar.byId.print.z),'campaign not restored');
   return {rooms:rooms.length,tracked:target.z};
  });
  console.log(result);assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
