const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const username='qa_'+crypto.randomUUID().replaceAll('-','').slice(0,16),password=crypto.randomUUID().slice(0,process.env.LONG_PASSWORD?36:6);
  const errors=[];
  async function open(){
   const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
   p.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
   p.on('response',r=>{if(r.url().includes('/career/'))console.log(r.url().split('/').at(-1),r.status());});
   await p.addInitScript(()=>{window.requestAnimationFrame=f=>window.draw=f;});
   await p.goto(process.env.GAME_URL);
   await p.locator('[data-career]').waitFor();
   return p;
  }
  async function sign(p,create){
   await p.locator('[data-career]').tap();
   if(create)await p.getByText('Create account',{exact:true}).tap();
   await p.fill('[name=username]',username);
   const field=p.locator('[name=password]');
   assert.equal(await field.getAttribute('minlength'),'6');
   await field.pressSequentially(password.slice(0,5));
   assert.ok(await field.evaluate(input=>input.validity.tooShort));
   await field.fill(password);
   assert.ok(await field.evaluate(input=>input.checkValidity()));
   if(create)await p.fill('[name=confirm]',password);
   await p.locator('#careerForm button').tap();
   await p.locator('[data-career]',{hasText:username}).waitFor({timeout:16000}).catch(async e=>{console.error(await p.locator('#modal').innerText());throw e});
  }
  const a=await open();
  await a.evaluate(()=>{cash(234,'test');wardrobe().worn.hat='cap';save();});
  await sign(a,true);
  assert.equal(await a.evaluate(()=>profile.bank),1034);
  await a.evaluate(()=>{wardrobe().character={model:1,tone:3,hair:4};save();Blackout.start();survival.wave=7;Blackout.end(false);cash(100,'test');});
  await a.locator('[data-career]',{hasText:'Saved'}).waitFor();
  const b=await open();await sign(b,false);
  assert.equal(await b.evaluate(()=>profile.bank),1134);
  assert.equal(await b.evaluate(()=>Blackout.best()),7);
  assert.deepEqual(await b.evaluate(()=>characterCodes()),[1,3,4,0,0,0,1,0,0]);
  await b.evaluate(()=>cash(55,'test'));
  await b.locator('[data-career]',{hasText:'Saved'}).waitFor();
  await a.evaluate(()=>cash(90,'test'));
  await a.locator('[data-career]',{hasText:'conflict'}).waitFor();
  await b.reload();await b.locator('[data-career]').waitFor();
  assert.equal(await b.evaluate(()=>profile.bank),1189);
  await b.locator('[data-career]').tap();await b.getByText('Log out',{exact:true}).tap();
  await b.locator('[data-career]',{hasText:'Create account'}).waitFor();
  assert.equal(await b.evaluate(()=>profile.bank),800);
  assert.equal(await b.evaluate(()=>Blackout.best()),0);
  assert.deepEqual(errors,[]);
  console.log('Guest import, login, sync, conflict, reload and logout passed');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
