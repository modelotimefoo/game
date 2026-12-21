const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:1000,height:650}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.stack));
  page.on('response',r=>{if(!r.ok()&&r.status()!==304)errors.push([r.status(),r.url()]);});
  await page.goto(process.env.GAME_URL||'http://127.0.0.1:8000/');
  await page.waitForFunction(()=>CityRender.state.ready||CityRender.state.errors.length,null,{timeout:60000});
  const report=await page.evaluate(()=>{
   const check=(value,text)=>{if(!value)throw Error(text);};
   const stats={textures:cityFiles.length,vertices:CityRender.state.vertices,routes:0,stations:0,vehicles:0,people:0};
   check(CityRender.state.ready&&CityRender.state.shadows&&!CityRender.state.errors.length,JSON.stringify(CityRender.state));
   check(gl.getError()===gl.NO_ERROR,'GL startup');
   pointerFallback=true;enterOffice();
   const [spawnX,spawnZ]=[x,z];
   check(!blocked(x,z),'Spawn overlaps furniture');
   check(blocked(.95,5.5),'Closed front door');
   check(blocked(cityDoorX,cityDoorZ),'Closed annex door');
   for(const upgraded of [false,true]){
    if(upgraded){
     biz().built.push('wing','workshop','loft','sign','windows');
     for(const q of cityLots)cityState().lots[q.id]=2;
    }
    x=spawnX;z=spawnZ;doorOpen=cityRear=true;officeBuild();
    check(!blocked(x,z)&&walkLine(.95,2.4,.95,7.1),'Lobby aisle');
    check(walkLine(cityDoorX,-4.7,cityDoorX,-7),'Annex threshold');
    x=.95;z=5.5;frontDoor();check(doorOpen,'Front door closed on player');
    x=cityDoorX;z=cityDoorZ;cityDoor();check(cityRear,'Rear door closed on player');
    // Sweep every complete road at five lateral offsets against the built scene.
    for(const axis of [0,1]){
     for(const line of axis?Briar.east:Briar.south){
      for(const offset of [-3.18,-1.72,0,1.72,3.18]){
       const end=axis?47:59;
       for(let i=-end;i<=(axis?79:end);i+=.2){
        const a=axis?line+offset:i,b=axis?i:line+offset;
        check(!blocked(a,b,.29),'Solid in road at '+[a,b]);
       }
      }
     }
    }
    for(const site of Briar.sites.filter(p=>p.kind!=='row')){
     x=spawnX;z=spawnZ;districtPin=site.id;
     const d=destination(),path=districtTrail(d);
     check(path.length,'No path to '+site.id);
     for(const [a,b] of path){
      check(!blocked(a,b,.3)&&walkLine(x,z,a,b),'Unsafe route to '+site.id+' at '+[a,b]);
      x=a;z=b;
     }
     check(Math.hypot(x-d.x,z-d.z)<.26,'Missed destination '+site.id);
     yaw=site.face>0?0:Math.PI;pitch=-.32;
     const o=aim(),kind=({home:'door',mart:'mart',motors:'dealer',nightowl:'cafe'})[site.id]||site.id;
     check(o?.building===site.id||o?.lot===site.id||o?.kind===kind,'Incorrect prompt '+site.id+' '+o?.kind);
     stats.routes++;
    }
    districtPin=null;x=spawnX;z=spawnZ;
    const points=[...officeStations(),...cityPoints()].filter(o=>['door','cityRear','bizMissions','businessSafe','cityArm','cityLots','fitPallet','phone','works','wash','bathup','bathlight','closet','rest','bedroom','supply','dealer'].includes(o.kind));
    for(const [i,o] of points.entries()){
     x=spawnX;z=spawnZ;
     let found=false;
     const path=districtTrail({...o,id:'station-'+i});
     for(const [a,b] of path.slice(-12)){
      x=a;z=b;yaw=Math.atan2(o.x-a,b-o.z);pitch=Math.atan2((o.y??1.06)-height,Math.hypot(x-o.x,z-o.z));
      if(aim()?.kind===o.kind){found=true;break;}
     }
     check(found,'Station unreachable '+o.kind+' '+(o.lot||''));stats.stations++;
    }
    for(const q of Object.values(vehicles)){
     for(let i=0;i<32;i++){
      const turn=i*Math.PI/16;
      check(vehicleClear(18,12,turn,q),'Turn blocked '+q.name);
      check(!vehicleClear(32,20,turn,q),'Can drive inside showroom');
      check(vehicleClear(18+3.45,4,turn,q)===!sol.some(o=>carBody(21.45,4,turn,q)((o.l+o.r)/2,(o.f+o.k)/2,(o.r-o.l)/2,(o.k-o.f)/2)),'Invisible pavement barrier');
      stats.vehicles++;
     }
    }
   }
   x=spawnX;z=spawnZ;
   for(let i=0;i<900;i++){
    cityLifeTick(1/30);
    for(const n of streetNPCs)check(!blocked(n.x,n.z,.22),'Pedestrian inside solid');
   }
   stats.people=streetNPCs.length;
   check(stats.people>=12,'Pedestrian routes missing');
   check(gl.getError()===gl.NO_ERROR,'GL after rebuild');
   return stats;
  });
  await page.waitForTimeout(450);
  assert.equal(await page.evaluate(()=>gl.getError()),0);
  assert.deepEqual(errors,[]);
  console.log('Briar browser checks passed',report);
 }finally{await browser.close();}
})();
