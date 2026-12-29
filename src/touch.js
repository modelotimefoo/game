'use strict';
const TouchPad=(()=>{
 const root=document.documentElement;
 const enabled=matchMedia('(pointer: coarse)').matches;
 const api={enabled,forward:0,side:0,sprint:false,reset,update,hints,
  help:'<p>Drag the left stick to move. Push to the rim to sprint. Swipe to look, or drag Fire to aim while firing. Tap a slot to equip. Drag Throw to aim and release to toss. In cars, steer with the stick and hold Gas or Reverse.</p>',
  tour:['Drag the stick to move. Swipe to look.','Tap the camera icon to switch views.','Face the door by the phone. Tap Use.','Walk out onto Briar Street.','Tap the map icon, then Shops and Milepost Market.','Follow the mint route. Tap Use at the counter.']};
 const pad=document.createElement('div');
 pad.id='touchPad';pad.hidden=true;
 const pointers=new Map();
 let layout='',stick,bar;
 function mount(){
  if(pad.isConnected)return;
  root.classList.add('touch');
  document.body.append(pad);
  bar=document.getElementById('hotbar');
  const mini=document.getElementById('districtMini');
  mini.addEventListener('click',e=>{
   if(mode!=='play'||!hub||County.air||survival||raid||SkyPark.active||e.button!==0)return;
   e.preventDefault();key('KeyM',true);key('KeyM',false);
  });
  document.addEventListener('pointerdown',press);
  document.addEventListener('pointermove',move);
  for(const type of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(type,e=>release(e.pointerId,type==='pointerup'));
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
 function release(id,commit=false){
  const p=pointers.get(id);if(!p)return;
  pointers.delete(id);p.el.classList.remove('held');
  if(p.gadget){
   if(commit&&mode==='play'&&!driving&&slot===p.slot&&held()===p.gadget){key('KeyF',true);key('KeyF',false);}
   return;
  }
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
   if(i>=0){e.preventDefault();if(i!==slot||!reload)selectSlot(i);}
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
  else if(code==='KeyF'&&throwable(held())){p.gadget=held();p.slot=slot;}
  else if(code!=='look')key(code,true);
 }
 function move(e){
  const p=pointers.get(e.pointerId);if(!p||mode!=='play')return;
  const dx=e.clientX-p.x,dy=e.clientY-p.y;
  if(p.code==='stick'){
   // A steering drag is one-dimensional. Vertical drift must not reduce the turn.
   const len=driving?Math.abs(dx):Math.hypot(dx,dy),factor=1/Math.max(len,p.r);
   api.side=Math.abs(dx)<5?0:dx*factor;
   api.forward=driving||Math.abs(dy)<5?0:-dy*factor;
   api.sprint=!driving&&len>p.r*(api.sprint?.82:.94);
   stick.style.transform='translate('+dx*factor*p.r+'px,'+(driving?0:dy*factor*p.r)+'px)';
  }else if(!driving&&['look','KeyF','aim'].includes(p.code)){
   const k=sens*(scoped?(selected()==='awp'&&!reload?.00155:.0026):.006);
   yaw=(yaw+dx*k)%(Math.PI*2);pitch=clamp(pitch-dy*k,-1.48,1.48);p.x=e.clientX;p.y=e.clientY;
  }
 }
 const icons={
  pause:'M8 5v14M16 5v14',
  KeyM:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15',
  KeyB:'M3 8h4l2-3h6l2 3h4v12H3zM16 14a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  aim:'M12 2v5m0 10v5M2 12h5m10 0h5M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
  Jump:'M12 20V4M5 11l7-7 7 7',
  Crouch:'M5 10l7 7 7-7M5 21h14M12 3v13'
 };
 function button([code,label]){
  const path=icons[label]||(code==='KeyB'&&driving?null:icons[code]);
  const svg=path?'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg>':'';
  return '<button type="button" data-code="'+code+'"'+(svg?' aria-label="'+label+'" title="'+label+'"':'')+'>'+(svg||label)+'</button>';
 }
 function contextual(){
  function show(code,visible){
   const el=pad.querySelector('[data-code="'+code+'"]');
   if(el&&el.hidden===!!visible&&!el.classList.contains('held'))el.hidden=!visible;
  }
  if(survival?.city&&!driving){
   show('KeyC',!survival.down);show('Space',!survival.down);
   if(survival.down){
    for(const code of ['KeyG','KeyR','KeyH','KeyE','KeyF','aim'])show(code,false);
    return;
   }
   show('KeyE',true);
  }
  if(County.air){show('KeyE',County.air.job!=='free'&&County.air.id!=='boat'&&!County.air.seen);show('KeyM',false);show('KeyB',false);return;}
  if(Crew.passenger)return;
  if(driving){
   show('KeyE',Rides.actionLabel()!=='Use');
   return;
  }
  const gun=selected(),k=held();
  show('aim',gun&&!carry);
  show('KeyR',carry||survival?.city&&Blackout.tradeReady()||gun&&(backupSlot()>=0||mag[gun]<arms[gun].mag&&stock[gun]>0));
  show('KeyF',carry||gun||utility[k]);
  show('KeyH',raid||survival?.city||StreetLife.canShove());
  show('KeyG',hub&&!raid&&!ofloor&&!districtInterior&&!carry&&
   (Crew.city||Rides.hint()||!survival&&vehicleState().active&&!cityDefenseArea(x,z)&&!nearMart()));
 }
 function update(){
  if(!api.enabled)return;
  if(mode!=='play'){if(layout)reset();return;}
  const run=driving&&Rides.runAvailable(),wave=survival?.city&&!Crew.guest&&!survival.down&&survival.next-t>3&&Number.isFinite(survival.next);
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
  const primary=carry?'Place':throwable(held())?'Throw':utility[held()]?'Use item':'Fire';
  if(action&&action.textContent!==primary)action.textContent=primary;
  if(!driving&&!carry){
   const r=pad.querySelector('[data-code=KeyR]');
   const label=survival?.city&&Blackout.tradeReady()?'Trade':backupSlot()>=0?'Swap':'Reload';
   if(r&&r.textContent!==label)r.textContent=label;
  }
  if(layout===next){contextual();reviveButton();return;}
  // Preserve held pedals and steering as the delivery or wave state changes.
  if(layout&&layout.split('/').slice(0,6).join('/')===next.split('/').slice(0,6).join('/')){
   layout=next;extras(run,wave);contextual();return;
  }
  reset();layout=next;
  const top=[['pause','Pause'],['KeyM','Map'],['KeyB',driving?'Rear':'View'],['KeyT','End tour'],['KeyN','Ready']];
  const left=County.air?[['KeyH','Horn'],['KeyG',County.air.id==='boat'?'Dock':'Land']]:driving?[['KeyH','Horn'],['KeyG','Exit']]:[['KeyC','Crouch'],['Space','Jump'],['KeyH','Shove'],['KeyJ','Greet'],['KeyX','Pack']];
  const right=County.air?.id==='boat'?[['KeyS','Reverse'],['KeyW','Gas']]:County.air?[['KeyC','Down'],['Space','Up'],['KeyS','Slow'],['KeyW','Thrust'],['KeyE','Drop']]:driving?[['KeyR','Run'],['KeyE',Rides.actionLabel()],['KeyS','Reverse'],['Space','Brake'],['KeyW','Gas']]:
   [['KeyR',carry?'Rotate':survival?.city&&Blackout.tradeReady()?'Trade':backupSlot()>=0?'Swap':'Reload'],['KeyG','Ride'],['aim','Aim'],['KeyE','Use'],['KeyF',carry?'Place':throwable(held())?'Throw':utility[held()]?'Use item':'Fire']];
  pad.innerHTML='<div class="padTop">'+top.map(button).join('')+'</div><div class="padLeft">'+left.map(button).join('')+'</div><div data-code="stick" aria-label="Movement stick"><i></i></div><div class="padRight">'+right.map(button).join('')+'</div>';
  stick=pad.querySelector('i');pad.hidden=false;
  pad.classList.toggle('wheel',driving);
  if(!driving)pad.querySelector('[data-code=KeyJ]').hidden=pad.querySelector('[data-code=KeyX]').hidden=true;
  const hide=(k,v)=>{pad.querySelector('[data-code="'+k+'"]').hidden=v;};
  hide('KeyG',!driving&&(!hub||!!raid||!!survival&&!survival.city));
  if(County.air||Crew.passenger)hide('KeyH',true);
  if(Crew.passenger){
   pad.querySelector('.padRight').style.display='none';
   pad.querySelector('[data-code=stick]').style.display='none';
  }
  extras(run,wave);contextual();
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
  if(showGreet)street.textContent=street.textContent.replace('J Greet · H Shove','Greet · Shove');
  const showPack=decorAvailable()&&biz().deco?.some(o=>o.f===ofloor&&Math.hypot(o.x-x,o.z-z)<1.8);
  if(greet&&greet.hidden===showGreet)greet.hidden=!showGreet;
  if(pack&&pack.hidden===showPack)pack.hidden=!showPack;
  const text=goal.textContent.replace(' · M district map · E interact','').replace('E interact · V place décor · X move décor','Tap Use to interact').replace('M district map · E interact','Map · Use').replace('V place · Q/R rotate 22.5° · X pick up','Place · Rotate · Pack').replace('Hold B to look back · Space to brake · G to park','Steer left · Hold Gas · Exit to park').replace('E interact','Tap Use').replace('E · Drop','Tap Drop').replace('G to land','Exit to land');
  const brief=text===$('zone').textContent?'':text;
  if(brief!==goal.textContent)goal.textContent=brief;
  const el=$('hint'),s=el.textContent;
  if(s.includes('[')||s.includes('Space'))el.textContent=s.replace('[E] Local ·','Local ·').replace('[E] Sell for','Sell for').replace('[R] County run','Run').replaceAll('[E]',driving?Rides.actionLabel()+' ·':'Use ·').replaceAll('[G]',Crew.passenger?'':'Ride ·').replaceAll('[R]','Run ·').replace('Space · Brake','Brake');
 }
 return api;
})();
