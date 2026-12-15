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
const stats=await p.evaluate(()=>{
 doorOpen=true;officeBuild();
 const report={incidents:0,witnesses:0,collisions:0,remaining:0,examples:[]};
 for(let j=0;j<27;j++){
  resetStreetNPCs();let n=streetNPCs[j];
  const dx=(n.route[1][0]-n.route[0][0])?1:0,dz=1-dx;
  x=n.x-dx;z=n.z-dz;yaw=Math.atan2(dx,-dz);
  if(blocked(x,z,.3)||cityDefenseArea(x,z)||nearMart()||kioskHere())continue;
  t+=45;StreetLife.shove();
  if(!n.mood)continue;
  report.incidents++;report.witnesses+=streetNPCs.filter(a=>a.mood==='defend').length;
  for(let i=0;i<650;i++){
   t+=.05;cityLifeTick(.05);
   for(const a of streetNPCs)if(a.mood&&(blocked(a.x,a.z,.22)||trafficAt(a.x,a.z,.22)))report.collisions++;
  }
  for(const a of streetNPCs)if(a.mood){report.remaining++;if(report.examples.length<4)report.examples.push([j,a.x,a.z,...a.home,...a.path[0],a.path.length]);}
 }
 return report;
});
console.log(stats);assert.ok(stats.incidents>=24&&stats.witnesses>0&&stats.collisions===0&&stats.remaining===0);
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
