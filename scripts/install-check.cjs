const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--autoplay-policy=no-user-gesture-required','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  const errors=[];p.on('pageerror',e=>{console.error(e.message);errors.push(e.message);});
  await p.addInitScript(()=>{window.requestAnimationFrame=f=>window.draw=f;});
  await p.goto(process.env.GAME_URL||'http://localhost:8080/');
  p.setDefaultTimeout(65000);
  await p.locator('#homeTip').waitFor();
  if(process.env.CAPTURE)await p.screenshot({path:'/tmp/start.jpg'});
  const guide=p.locator('#homeGuide');
  const open=()=>p.locator('#homeTip .tipOpen').tap();
  await open();
  assert.match(await guide.innerText(),/Safari/);
  await guide.getByText('Android',{exact:true}).tap();
  assert.match(await guide.innerText(),/Chrome/);
  if(process.env.CAPTURE)await p.screenshot({path:'/tmp/how.jpg'});
  await guide.getByText('Got it').tap();
  await p.locator('#homeTip').waitFor({state:'detached'});
  await p.getByText('Settings',{exact:true}).tap();
  await p.getByText('Home Screen guide',{exact:true}).tap();
  await guide.getByLabel('Close guide').tap();
  await p.getByText('Back to main menu',{exact:true}).tap();
  assert.equal(await p.locator('#homeTip').count(),0);
  const files=await p.evaluate(async()=>{
   const manifest=await (await fetch(document.querySelector('link[rel=manifest]').href)).json();
   const widths=await Promise.all([document.querySelector('link[rel=apple-touch-icon]').href,...manifest.icons.map(q=>q.src)].map(async path=>{
    const img=new Image();img.src=path;await img.decode();return img.naturalWidth;
   }));
   return [manifest.name,manifest.display,manifest.start_url,widths];
  });
  assert.deepEqual(files,['Corsones Consulting','standalone','/',[180,192,512]]);
  await p.setViewportSize({width:844,height:390});
  await p.evaluate(()=>{
   localStorage.removeItem('corsones-home-tip-v1');
   Object.defineProperty(navigator,'userAgent',{value:'Android Chrome',configurable:true});
   main();
  });
  // Reopen with fresh in-memory state to check the platform default.
  await p.addInitScript(()=>Object.defineProperty(navigator,'userAgent',{value:'Android Chrome',configurable:true}));
  await p.reload();
  await p.locator('#homeTip').waitFor();
  if(process.env.CAPTURE)await p.screenshot({path:'/tmp/land.jpg'});
  await open();assert.match(await guide.innerText(),/Chrome/);
  await guide.getByLabel('Close guide').tap();
  await p.locator('#homeTip').waitFor({state:'detached'});
  await p.evaluate(()=>{main();});
  await p.getByText('Open office',{exact:true}).tap();
  assert.ok(await p.evaluate(()=>mode==='play'&&!document.querySelector('#homeTip,dialog[open]')));
  assert.deepEqual(errors,[]);
  console.log('Home Screen guide, dismissal, Settings, Apple and Android icons, launch and game entry passed');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
