const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:860,height:540}});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{window.requestAnimationFrame=f=>window.draw=f;});
  await p.goto(process.env.GAME_URL||'http://localhost:8080/');
  await p.waitForFunction(()=>Residents.state.ready&&CityRender.state.ready,null,{polling:100});
  const result=await p.evaluate(async()=>{
   pointerFallback=true;
   const first=[...$('buttons').children].find(b=>b.textContent==='Guided tutorial');
   first.click();await ac.resume();
   const seen=[];
   function card(){Tour.update();seen.push($('tourCard').textContent.slice(12,15));}
   card();z+=1.2;card();avatarMode=1;card();
   x=.95;z=4.28;yaw=Math.PI;pitch=-.35;use();card();
   if(!doorOpen)throw Error('Door did not open');
   z=6.4;card();districtDirectory();
   document.querySelector('[data-group="Shops"]').click();
   document.querySelector('[data-pin="mart"]').click();card();
   const route=districtTrail(destination());
   for(const [a,b] of route){
    if(blocked(a,b,.3)||!walkLine(x,z,a,b))throw Error('Market path');
    x=a;z=b;
   }
   yaw=Math.PI;pitch=-.22;use();
   if(!biz().tourComplete)throw Error('Tutorial stopped '+JSON.stringify([seen,x,z,aim()?.kind]));
   play();
   const tracks=[];
   function score(){musicCue();tracks.push(musicKey);}
   score();x=0;z=-2;score();z=12;living().minute=720;score();
   vehicleState().active='sedan';driving=true;score();driving=false;
   Patrol.report(2);score();let count=0;
   const bank=profile.bank;let collision=false;
   for(let i=0;i<500;i++){
    t+=.05;Patrol.tick(.05);
    count=Math.max(count,Patrol.units.length);
    for(const o of Patrol.units)if(blocked(o.x,o.z,.24))collision=true;
   }
   if(collision||!count||! (profile.bank<bank))throw Error('Response '+[collision,count,bank,profile.bank]);
   reset(3);score();musicLevel=0;musicCue();const muted=musicGain===0;
   musicLevel=.48;musicCue();frame(performance.now());
   const bounds={};
   for(const id of Object.keys(fleetData)){
    V=[];streetCar(id,0,0,0,false);
    const size=[0,1,2].map(k=>{const v=V.filter((_,i)=>i%10===k);return Math.max(...v)-Math.min(...v);});
    if(size.some((s,i)=>Math.abs(s-fleetSize[id][i])>.01))throw Error('Size '+id+size);
    bounds[id]=size.map(n=>n.toFixed(2));
   }
   return {seen,tracks,bounds,muted,count,gl:gl.getError(),sound:ac.state};
  });
  console.log(result);
  assert.equal(result.gl,0);assert.ok(result.muted);assert.equal(result.sound,'running');
  assert.deepEqual(result.seen,['1/6','2/6','3/6','4/6','5/6','6/6']);
  assert.deepEqual(result.tracks,['market','office','street','drive','chase','site3']);
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
