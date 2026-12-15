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
  await p.evaluate(()=>{pointerFallback=true;enterOffice();renderScale=.74;});
  const report=await p.evaluate(()=>{
   const failed=[],layouts=new Set();let routes=0;
   for(let i=0;i<10;i++){
    reset(i);mapMode=2;map();
    layouts.add(JSON.stringify(M.walls));
    const goals=[...M.doors.map(o=>world(o.a,o.b)),...field.nodes.map(o=>[o.x,o.z]),...field.targets.map(o=>[o.x,o.z]),...(field.courierPath||[])];
    for(const door of M.doors){
     MissionAtlas.search(...world(door.a,door.b));
     for(const [X,Z] of goals){
      const r=MissionAtlas.route(X,Z);routes++;
      if(!r.length||r.some(([a,b])=>blocked(a,b,.23)))failed.push([i,door.label,tile(X,Z),'path']);
     }
    }
    for(const b of bots)if(blocked(b.x,b.z,.22))failed.push([i,tile(b.x,b.z),'spawn']);
   }
   return {failed,layouts:layouts.size,routes};
  });
  console.log(JSON.stringify(report));assert.equal(report.layouts,10);assert.deepEqual(report.failed,[]);
  for(let i=0;i<10;i++){
   const frameState=await p.evaluate(i=>{
    reset(i);mapMode=2;avatarMode=1;frame(performance.now());
    return [gl.getError(),Residents.state.draws];
   },i);
   assert.equal(frameState[0],0);assert.ok(frameState[1]>0);
   if(process.env.CAPTURE)await p.screenshot({path:'/tmp/site'+i+'.jpg'});
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
