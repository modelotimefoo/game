'use strict';
const TouchPad=(()=>{
 const root=document.documentElement;
 const enabled=matchMedia('(pointer: coarse)').matches;
 const api={enabled,forward:0,side:0,sprint:false,reset,update,hints,
  help:'<p>Drag the left stick to move. Push to the rim to sprint. Swipe to look, or drag Fire to aim while firing. Tap a slot to equip. In cars, steer with the stick and hold Gas or Reverse.</p>',
  tour:['Drag the stick to move. Swipe to look.','Tap View to switch cameras.','Face the door by the phone. Tap Use.','Walk out onto Briar Street.','Tap Map, then Shops and Milepost Market.','Follow the mint route. Tap Use at the counter.']};
 const pad=document.createElement('div');
 pad.id='touchPad';pad.hidden=true;
 const pointers=new Map();
 let layout='',stick,bar;
 function mount(){
  if(pad.isConnected)return;
  root.classList.add('touch');
  document.body.append(pad);
  bar=document.getElementById('hotbar');
  document.addEventListener('pointerdown',press);
  document.addEventListener('pointermove',move);
  for(const type of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(type,e=>release(e.pointerId));
  window.addEventListener('blur',reset);
  window.addEventListener('resize',reset);
  document.addEventListener('visibilitychange',reset);
  pad.oncontextmenu=e=>e.preventDefault();
 }
 if(enabled)mount();
 else document.addEventListener('pointerdown',e=>{
  if(!api.enabled&&e.pointerType==='touch'){api.enabled=true;mount();if(mode==='play')drag=true;}
 },true);
 function key(code,on){
  document.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
 }
 function release(id){
  const p=pointers.get(id);if(!p)return;
  pointers.delete(id);p.el.classList.remove('held');
  if(p.code==='stick'){
   api.forward=api.side=0;api.sprint=false;stick.style.transform='';
  }else if(p.code==='aim')scoped=false;
  else if(p.code!=='look')key(p.code,false);
 }
 function reset(){
  if(!api.enabled)return;
  for(const id of pointers.keys())release(id);
  pad.hidden=true;layout='';
 }
 function press(e){
  if(mode!=='play'||e.pointerType==='mouse'&&e.button!==0)return;
  if(bar.contains(e.target)){
   const i=Array.from(bar.children).indexOf(e.target.closest('span'));
   if(i>=0){e.preventDefault();selectSlot(i);}
   return;
  }
  const el=e.target.closest('#touchPad [data-code]')||(e.target===cv?cv:null);
  if(!el)return;
  e.preventDefault();
  const code=el.dataset.code||'look';
  if(code==='pause'){pause();return;}
  if([...pointers.values()].some(p=>p.code===code))return;
  el.setPointerCapture(e.pointerId);
  const p={el,code,x:e.clientX,y:e.clientY};
  pointers.set(e.pointerId,p);el.classList.add('held');
  if(code==='stick'){
   const r=el.getBoundingClientRect();p.r=r.width*.36;p.x=r.left+r.width/2;p.y=r.top+r.height/2;move(e);
  }else if(code==='aim')scoped=true;
  else if(code!=='look')key(code,true);
 }
 function move(e){
  const p=pointers.get(e.pointerId);if(!p||mode!=='play')return;
  const dx=e.clientX-p.x,dy=e.clientY-p.y;
  if(p.code==='stick'){
   const len=Math.hypot(dx,dy),factor=1/Math.max(len,p.r);
   api.side=Math.abs(dx)<5?0:dx*factor;
   api.forward=driving||Math.abs(dy)<5?0:-dy*factor;
   api.sprint=!driving&&len>p.r*.94;
   stick.style.transform='translate('+dx*factor*p.r+'px,'+(driving?0:dy*factor*p.r)+'px)';
  }else if(!driving&&['look','KeyF','aim'].includes(p.code)){
   const k=sens*(scoped?.0026:.006);
   yaw=(yaw+dx*k)%(Math.PI*2);pitch=clamp(pitch-dy*k,-1.48,1.48);p.x=e.clientX;p.y=e.clientY;
  }
 }
 function update(){
  if(!api.enabled)return;
  if(mode!=='play'){if(layout)reset();return;}
  const run=driving&&Rides.runAvailable(),wave=survival?.city&&Number.isFinite(survival.next);
  const next=[Crew.passenger||driving,!!County.air,!!survival,!!raid,hub,!!carry,run,wave].join('/');
  if(Crew.passenger&&layout===next){
   const button=pad.querySelector('[data-code=KeyG]'),text=Math.abs(driveSpeed)>.6?'Stop?':'Exit';
   if(button.textContent!==text)button.textContent=text;
  }
  if(driving&&!County.air){
   const button=pad.querySelector('[data-code=KeyE]'),label=Rides.actionLabel();
   if(button&&button.textContent!==label)button.textContent=label;
  }
  const action=pad.querySelector('[data-code=KeyF]');
  if(action)action.textContent=carry?'Place':utility[held()]?'Use item':'Fire';
  if(!driving&&!carry){
   const r=pad.querySelector('[data-code=KeyR]');
   const label=survival?.city&&Blackout.tradeReady()?'Trade':backupSlot()>=0?'Swap':'Reload';
   if(r&&r.textContent!==label)r.textContent=label;
  }
  if(layout===next){reviveButton();return;}
  // Preserve held pedals and steering as the delivery or wave state changes.
  if(layout&&layout.split('/').slice(0,6).join('/')===next.split('/').slice(0,6).join('/')){
   layout=next;extras(run,wave);return;
  }
  reset();layout=next;
  const button=([code,label])=>'<button type="button" data-code="'+code+'">'+label+'</button>';
  const top=[['pause','Pause'],['KeyM','Map'],['KeyB',driving?'Rear':'View'],['KeyT','End tour'],['KeyN','Ready'],['KeyJ','Greet'],['KeyX','Pack']];
  const left=driving?[['KeyH','Horn'],['KeyG','Exit']]:[['KeyC','Crouch'],['Space','Jump'],['KeyH','Shove']];
  const right=County.air?[['KeyS','Slow'],['KeyW','Thrust'],['KeyE','Drop']]:driving?[['KeyR','Run'],['KeyE',Rides.actionLabel()],['KeyS','Reverse'],['Space','Brake'],['KeyW','Gas']]:
   [['KeyR',carry?'Rotate':survival?.city&&Blackout.tradeReady()?'Trade':backupSlot()>=0?'Swap':'Reload'],['KeyG','Ride'],['aim','Aim'],['KeyE','Use'],['KeyF',carry?'Place':utility[held()]?'Use item':'Fire']];
  pad.innerHTML='<div class="padTop">'+top.map(button).join('')+'</div><div class="padLeft">'+left.map(button).join('')+'</div><div data-code="stick" aria-label="Movement stick"><i></i></div><div class="padRight">'+right.map(button).join('')+'</div>';
  stick=pad.querySelector('i');pad.hidden=false;
  pad.classList.toggle('wheel',driving);
  pad.querySelector('[data-code=KeyJ]').hidden=pad.querySelector('[data-code=KeyX]').hidden=true;
  const hide=(k,v)=>{pad.querySelector('[data-code="'+k+'"]').hidden=v;};
  hide('KeyG',!driving&&(!hub||!!raid||!!survival&&!survival.city));
  if(County.air||Crew.passenger)hide('KeyH',true);
  if(Crew.passenger){
   pad.querySelector('.padRight').style.display='none';
   pad.querySelector('[data-code=stick]').style.display='none';
  }
  extras(run,wave);
  reviveButton();
 }
 function reviveButton(){
  if(!survival?.city||driving)return;
  const btn=pad.querySelector('[data-code=KeyE]');
  const close=!!Crew.rescueTarget(),help=close&&Crew.rescueProgress();
  const label=help?help.progress+'%':close?'Revive':'Use';
  if(btn.textContent!==label)btn.textContent=label;
  btn.classList.toggle('revive',close);
 }
 function extras(run,wave){
  const r=pad.querySelector('[data-code="KeyR"]');
  if(driving&&r)r.hidden=!run;
  pad.querySelector('[data-code="KeyN"]').hidden=!wave;
 }
 function hints(){
  if(!layout)return;
  const greet=pad.querySelector('[data-code="KeyJ"]'),pack=pad.querySelector('[data-code="KeyX"]');
  const street=$('streetStatus'),goal=$('goal');
  const showGreet=!street.hidden&&street.textContent.includes('Greet');
  const showPack=hub&&!raid&&!survival&&!driving&&biz().deco?.some(o=>o.f===ofloor&&Math.hypot(o.x-x,o.z-z)<1.8);
  if(greet.hidden===showGreet)greet.hidden=!showGreet;
  if(pack.hidden===showPack)pack.hidden=!showPack;
  const text=goal.textContent.replace('E interact · V place décor · X move décor','Tap Use to interact').replace('M district map · E interact','Map · Use').replace('V place · Q/R rotate 22.5° · X pick up','Place · Rotate · Pack').replace('Hold B to look back · Space to brake · G to park','Steer left · Hold Gas · Exit to park').replace('E interact','Tap Use').replace('E · Drop','Tap Drop').replace('G to land','Exit to land');
  if(text!==goal.textContent)goal.textContent=text;
  const el=$('hint'),s=el.textContent;
  if(s.includes('[')||s.includes('Space'))el.textContent=s.replace('[E] Local ·','Local ·').replace('[E] Sell for','Sell for').replace('[R] County run','Run').replaceAll('[E]',driving?Rides.actionLabel()+' ·':'Use ·').replaceAll('[G]',Crew.passenger?'':'Ride ·').replaceAll('[R]','Run ·').replace('Space · Brake','Brake');
 }
 return api;
})();
