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
  await p.evaluate(()=>{pointerFallback=true;enterOffice();renderScale=.95;});
  const ids=await p.evaluate(()=>Object.keys(arms));
  assert.equal(ids.length,14);
  for(const id of ids){
   const result=await p.evaluate(id=>{
    profile.bar[0]=id;slot=0;avatarMode=0;
    frame(performance.now());
    const modeId=armMat[id],verts=[];
    for(let j=0;j<V.length;j+=10)if(V[j+9]===modeId)verts.push(V.slice(j,j+10));
    const uv=new Set(verts.map(v=>[v[7],v[8]].join(',')));
    V=[];avatarMesh();
    return [modeId,uv.size>=4,V.some((v,j)=>j%10===9&&v===modeId),V.every(Number.isFinite),gl.getError()];
   },id);
   assert.deepEqual(result.slice(1),[true,true,true,0],id+JSON.stringify(result));
   if(process.env.CAPTURE)await p.screenshot({path:'/tmp/finish-'+id+'.jpg'});
  }
  assert.deepEqual(errors,[]);
  console.log('All fourteen first- and third-person finishes passed');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
