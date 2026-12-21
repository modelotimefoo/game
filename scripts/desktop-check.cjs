const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:960,height:600},hasTouch:true});
  const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
  await p.addInitScript(()=>window.requestAnimationFrame=f=>window.draw=f);
  await p.goto(process.env.GAME_URL);
  await p.waitForFunction(()=>Residents.state.ready&&CityRender.state.ready,null,{polling:100,timeout:65000});
  for(const [width,height] of [[960,600],[390,844],[844,390]]){
   await p.setViewportSize({width,height});
   await p.evaluate(()=>{
    main();
    if(/developer|maxed/i.test($('buttons').textContent))throw Error('Developer shortcut');
    const measure=()=>{const a=$('modal').querySelector('article');if(a.scrollWidth>a.clientWidth+1)throw Error('width '+$('title').textContent);};
    measure();if(document.title!=='Corsones Consulting')throw Error('title');
    pointerFallback=true;enterOffice();frame(performance.now());
    if($('roomBadge').getBoundingClientRect().height)throw Error('solo room bar');
    computer();measure();
    for(let i=4;i>0;i--){
     document.querySelector('[data-app="'+i+'"]').click();measure();
     if(!document.querySelector('#ccHead nav'))throw Error('no app nav');
     document.querySelector('#ccHead nav button').click();
    }
    if(document.querySelectorAll('[data-app]').length!==5)throw Error('missing apps');
    document.querySelector('[data-app="0"]').click();measure();
    if(!$('shopItems').textContent.includes('Locked'))throw Error('hidden weapons');
   });
  }
  console.log(await p.evaluate(()=>{
   const check=(v,k)=>{if(!v)throw Error(k);};
   const click=text=>{
    const b=[...$('buttons').children].find(n=>n.textContent.startsWith(text));check(b,'missing '+text+' in '+$('title').textContent);b.click();
   };
   const bank=profile.bank;
   for(const k of allGoods()){
    const walls=sol.length;
    details(k);
    const buf=$('lotPreview').getContext('2d').getImageData(0,0,640,300).data;
    check(buf.some(v=>v!==0)&&walls===sol.length,'preview '+k);
   }
   details('meridian');check($('text').textContent.includes('3 paid jobs')&&$('buttons').children.length===1,'locked jobs');
   details('ranger');check($('text').textContent.includes('Workshop'),'tier lock');
   details('kestrel');click('Cancel');check(profile.bank===bank&&!biz().orders.length,'cancel weapon');
   details('kestrel');click('Yes, buy');check(profile.bank===bank-720&&biz().orders.length===1,'weapon charge');
   const first=biz().orders[0];check(!fitReceive(first),'early');first.ready=0;
   const active=slot,original=profile.bar.slice();
   profile.bar=profile.bar.map(k=>k||'med');fitLastTick=0;fitPoll();
   check(biz().orders.length===1&&!profile.owned.includes('kestrel'),'full bar');
   profile.bar=original;fitLastTick=0;fitPoll();
   check(slot===active,'auto-switch');selectSlot(profile.bar.indexOf('kestrel'));check(held()==='kestrel'&&profile.owned.includes('kestrel')&&!biz().orders.length,'collect');
   profile.bar[slot]=null;profile.vault[0]='kestrel';cityPanel('arm');
   check(!document.querySelector('[data-equip="kestrel"]'),'safe duplication');
   profile.vault[0]=null;cityPanel('arm');document.querySelector('[data-equip="kestrel"]').click();
   check(held()==='kestrel','armory recovery');
   profile.bank=15000;
   const worn=wardrobe().worn.jacket;
   wardrobePanel(true);click('Slate');frame(performance.now());
   check(fitting.tryOn.jacket[0]==='slate'&&wardrobe().worn.jacket===worn,'outfit preview');
   click('Cancel');check(!fitting.tryOn&&profile.bank===15000,'clothing cancel');
   click('Slate');click('Yes, buy');check(wardrobe().worn.jacket==='slate'&&profile.bank===14890,'clothing purchase');
   officeHome();$('tierOffice').click();click('Build');click('No, go back');check(!cityState().tier,'cancel tier');
   click('Build');click('Yes, buy');check(cityState().tier===1&&!orderLock('ranger'),'unlock');
   upgradeHub('windows');click('Build');click('Cancel');check(!biz().project,'cancel project');
   fitPanel('office','paint');document.querySelector('[data-fit-pick]:not([disabled])').click();click('Yes, buy');
   check(biz().orders[0]?.style,'finish order');biz().orders[0].ready=0;fitLastTick=0;fitPoll();check(fitItem('office','paint'),'install');
   biz().jobs=3;check(!orderLock('meridian'),'paid jobs unlock');
   for(const expanded of [false,true]){
    if(expanded)biz().built.push('wing','loft');
    biz().paper={title:'Review'};play();officeBuild();x=.95;z=4;
    const stations=officeStations();
    check(!stations.some(o=>['supply','delivery','fitPallet'].includes(o.kind)),'delivery entity');
    for(const kind of ['pc','phone','desk','works','safe','closet','bathup','door',...(expanded?['stairs']:[])]){
     const o=stations.find(o=>o.kind===kind);
     check(o&&districtTrail({...o,id:'office-'+kind}).length,'station '+kind);
    }
    for(let z0=-2.7;z0<4.9;z0+=.1)check(playerClear(.95,z0),'aisle '+z0);
   }
   check(!gl.getError(),'WebGL');
   return {listings:allGoods().length,weapons:Object.keys(arms).length};
  }));
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
