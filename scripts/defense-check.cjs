const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--autoplay-policy=no-user-gesture-required','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:860,height:540}});
  const errors=[];p.on('pageerror',e=>{console.error(e.message);errors.push(e.message);});
  await p.addInitScript(()=>{window.requestAnimationFrame=f=>window.draw=f;});
  await p.goto(process.env.GAME_URL||'http://localhost:8080/');
  await p.waitForFunction(()=>Residents.state.ready&&CityRender.state.ready,null,{polling:100});
  console.log(await p.evaluate(()=>{
   pointerFallback=true;main();Blackout.start();
   const s=survival,check=(v,k)=>{if(!v)throw Error(k);};
   const site=s.sites.find(q=>q.kind==='build'&&q.x===18&&q.z===-62);
   const visit=()=>{x=site.x;z=site.z;Blackout.use();};
   const button=i=>$('buttons').children[i];
   function advance(dt){t+=dt;Blackout.step(dt);}
   visit();button(0).click();
   check(site.hp===6&&s.kits===0&&s.points===500,'free barricade');
   visit();check(!button(0).textContent.includes('Repair'),'unneeded repair');button(1).click();
   const b={x:18,z:-63.4,fx:0,fz:1,stride:0,h:100,phase:0,check:t+90,stun:0,cool:0};
   s.next=Infinity;s.spawnLeft=0;s.wave=1;s.live=[b];z=-58;yaw=0;
   advance(.03);check(site.hp===6&&b.board===site,'windup');
   z=b.z+1.15;Blackout.shove();advance(.14);advance(.07);
   check(site.hp===6&&!b.board&&b.stun>t,'interrupt');
   z=-58;b.push=null;s.swing=null;b.z=-63.4;
   sol.push({l:17,r:19,f:-62.85,k:-62.75,v:0,t:2});
   b.stun=0;b.cool=0;advance(.04);check(!b.board&&!b.blocked,'wall');sol.pop();
   b.z=-63.4;
   b.stun=0;b.cool=0;
   const hit=()=>{b.cool=0;advance(.01);advance(.2);};
   hit();hit();check(site.hp===4,'two broken boards');
   s.kits=1;visit();check(button(0).textContent.includes('50 pts'),'price');button(0).click();$('buttons').firstChild.click();
   check(s.kits===1&&s.points===450&&site.hp===6,'repair cost');
   z=-58;for(let i=0;i<6;i++)hit();
   check(!site.hp&&site.breach===t,'breach');
   visit();button(1).click();check(site.until===t+25&&!s.kits,'trap');
   s.live=[];s.next=t+12;const before=site.until-t;
   for(let i=0;i<80;i++)advance(.04);
   check(Math.abs(site.until-t-before)<.01,'trap lost time in break');
   s.next=Infinity;s.live=[b];z=-57.7;
   const start=b.z;advance(.04);
   check(site.pulse===t&&b.z>start&&b.z-start<.02,'pulse slow');
   frame(performance.now());check(!gl.getError(),'trap render');
   return {points:s.points,remaining:site.until-t};
  }));
  if(process.env.CAPTURE)await p.screenshot({path:'/tmp/trap.jpg'});
  await p.evaluate(()=>{
   const s=survival,q=s.sites.find(v=>v.until>t&&v.kind==='build');
   q.until=t+.01;t+=.05;Blackout.step(.05);
   if(q.until>t)throw Error('trap expiry');
   x=q.x;z=q.z;s.points=0;Blackout.use();
   if(!$('buttons').children[0].disabled)throw Error('unaffordable build');
   $('buttons').lastElementChild.click();s.points=200;Blackout.use();$('buttons').firstChild.click();$('buttons').firstChild.click();
   if(q.hp!==6||s.points)throw Error('paid build');
   z=-58;frame(performance.now());if(gl.getError())throw Error('barricade render');
  });
  if(process.env.CAPTURE)await p.screenshot({path:'/tmp/planks.jpg'});
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
