const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:1120,height:720}});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.stack);console.error(e.stack);});
  page.setDefaultTimeout(12000);
  await page.goto(process.env.GAME_URL||'http://localhost:8000/');
  const press=k=>page.keyboard.press(k);
  const frames=async()=>{
   const before=await page.evaluate(()=>t);
   await page.waitForFunction(prev=>t>prev+.1,before);
  };
  await page.evaluate(()=>{pointerFallback=true;enterOffice();});
  await frames();
  for(const camera of [2,0,1]){
   await press('b');
   await frames();
   assert.equal(await page.evaluate(()=>avatarMode),camera);
  }
  await page.evaluate(()=>{
   Object.assign(cityState().lots,{print:1,cafe:1,studio:1,tower:1,laundry:1});
   officeBuild();x=1;z=12;yaw=Math.PI/2;
   vehicleState().active='sedan';vehicleState().owned.sedan=true;
   for(let i=0;i<lapLength;i+=.05){
    const p=lanePoint(i);
    if(!vehicleClear(p.x,p.z,p.yaw,vehicles.sedan))throw Error('Lane obstruction '+i);
   }
   for(const id of ['books','gallery','pharmacy','barber','print','studio','tower','motors','home','laundry','cafe']){
    districtPin=id;
    const d=destination(),path=districtTrail(d);
    if(!path.length||Math.hypot(path.at(-1)[0]-d.x,path.at(-1)[1]-d.z)>1.1)throw Error('No route to '+id);
   }
   districtPin=null;
  });
  await press('g');
  assert.equal(await page.evaluate(()=>driving),true);
  await page.keyboard.down('w');
  await page.waitForFunction(()=>x>1.3);
  await page.keyboard.up('w');
  await page.keyboard.down('Space');
  await page.waitForFunction(()=>driveSpeed<.3);
  await page.keyboard.up('Space');
  await press('g');
  assert.equal(await page.evaluate(()=>driving),false);
  await page.evaluate(()=>{
   const prev=districtCars.map(car=>car.at);
   x=1;z=12;
   for(let i=0;i<100;i++)trafficStep(.03);
   if(districtCars.every((car,i)=>car.at===prev[i]))throw Error('Traffic stalled');
   const day=districtLight().sky[1];living().minute=1350;
   if(districtLight().sky[1]>=day)throw Error('Missing night transition');
   for(const d of districtBuildings.filter(q=>q.kind==='visit')){
    visitBuilding(d.id);
    if(blocked(x,z)||aim()?.kind!=='districtShop')throw Error('Counter unreachable '+d.name);
    yaw=0;
    if(aim()?.kind!=='districtExit')throw Error('Exit unavailable '+d.name);
    leaveDistrictInterior();
    if(blocked(x,z))throw Error('Exit obstructed '+d.name);
   }
  });
  await frames();
  assert.deepEqual(errors,[]);
  console.log('Camera, movement, traffic, lighting, navigation and storefront checks passed.');
 }finally{await browser.close();}
})();
