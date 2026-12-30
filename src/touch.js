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

// Standard browser mapping follows the Xbox button layout.
const GamePad=(()=>{
 const api={side:0,forward:0,active:false,poll,options,bind,pulse,get route(){return selectedRoute;}};
 const prefs={speed:100,dead:16,invert:false,rumble:true};
 try{
  const saved=JSON.parse(localStorage.getItem('cc-controller')||'{}');
  for(const k of ['speed','dead'])if(Number.isFinite(saved[k]))prefs[k]=Math.max(k==='speed'?30:5,Math.min(k==='speed'?220:40,saved[k]));
  for(const k of ['invert','rumble'])if(typeof saved[k]==='boolean')prefs[k]=saved[k];
 }catch{}
 function options(){
  const slider=(k,title,min,max)=>'<label>'+title+' <output id="padValue'+k+'">'+prefs[k]+'%</output><input id="pad'+k+'" type="range" value="'+prefs[k]+'" min="'+min+'" max="'+max+'"></label>';
  const toggle=(k,title)=>'<label><input type="checkbox" id="pad'+k+'" '+(prefs[k]?'checked':'')+'> '+title+'</label>';
  return '<details><summary>Controller settings</summary>'+slider('speed','Look speed',30,220)+slider('dead','Stick dead zone',5,40)+
   '<small>Increase the dead zone if you move or turn without touching the sticks.</small>'+toggle('invert','Invert vertical look')+toggle('rumble','Vibration on supported controllers')+'</details>';
 }
 function bind(){
  for(const k of Object.keys(prefs)){
   const el=$('pad'+k);
   if(!el)continue;
   el.oninput=()=>{
    prefs[k]=el.type==='checkbox'?el.checked:Number(el.value);
    if($('padValue'+k))$('padValue'+k).textContent=prefs[k]+'%';
    try{localStorage.setItem('cc-controller',JSON.stringify(prefs));}catch{}
    if(k==='rumble'&&prefs.rumble)pulse(.4,.5,115);
   };
  }
 }
 let actuator=null,nextPulse=0;
 function pulse(strongMagnitude,weakMagnitude,duration){
  if(!prefs.rumble||!api.active||!actuator?.playEffect||document.hidden||performance.now()<nextPulse)return;
  nextPulse=performance.now()+45;
  try{actuator.playEffect('dual-rumble',{duration,strongMagnitude,weakMagnitude,startDelay:0})?.catch(()=>{});}catch{}
 }
 const heldKeys=new Map();
 let previous=[],index=-1,aiming=false,repeatAt=0,focus=null,selectedRoute=0;
 const axis=v=>Math.sign(v||0)*Math.max(0,(Math.abs(v||0)*100-prefs.dead)/(100-prefs.dead));
 const key=(code,on)=>document.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true,cancelable:true}));
 function release(){
  for(const code of heldKeys.values())key(code,false);
  heldKeys.clear();api.side=api.forward=0;
  if(aiming)scoped=false;
  aiming=false;
 }
 function banner(text){
  const el=document.createElement('div');
  el.style.cssText='position:fixed;top:5%;left:50%;transform:translateX(-50%);padding:10px 18px;background:#0f202a;color:#aaffdf;border:1px solid #62c9a6;border-radius:10px;z-index:99999;font:600 14px system-ui;pointer-events:none';
  el.textContent=text;document.body.append(el);setTimeout(()=>el.remove(),2600);
 }
 let typing;
 function closeInput(){
  typing?.board.remove();typing=null;repeatAt=0;
 }
 function edit(el){
  const board=document.createElement('div');
  board.style.cssText='position:fixed;z-index:99990;bottom:3%;left:50%;transform:translateX(-50%);background:#102430;color:#eefaff;padding:12px;width:min(92vw,410px);border:1px solid #59958d;border-radius:12px;display:grid;grid-template-columns:repeat(10,1fr);font:600 15px system-ui;text-align:center';
  document.body.append(board);
  typing={el,board,index:0,page:0};repeatAt=0;
  drawInput();
 }
 function chars(){
  return typing.el.id==='joinCode'?'0123456789ABCDEF':
   ['1234567890qwertyuiopasdfghjkl_zxcvbnm.- ','1234567890QWERTYUIOPASDFGHJKL_ZXCVBNM.- ',Array.from({length:94},(_,i)=>String.fromCharCode(i+33)).filter(c=>!/[a-z0-9]/i.test(c)).join('')][typing.page];
 }
 function drawInput(){
  const {el,board,index}=typing;
  const row=document.createElement('div');
  row.style.cssText='grid-column:1/-1;padding:4px;overflow-wrap:anywhere';
  row.textContent=el.type==='password'?'•'.repeat(el.value.length):el.value||el.placeholder;
  board.replaceChildren(row);
  [...chars()].forEach((c,i)=>{
   const key=document.createElement('span');
   key.textContent=c===' '?'␣':c;key.style.padding='5px 0';
   if(i===index){key.style.background='#93ffe3';key.style.color='#051519';}
   board.append(key);
  });
  const legend=row.cloneNode();
  legend.textContent='A type · X delete · B done'+(el.id==='joinCode'?'':' · Y case / symbols');
  board.append(legend);
 }
 function type(button,edge,u,v){
  const {el}=typing;
  if(!el.isConnected||edge(1)||edge(9)){closeInput();return;}
  const step=button[12]||v<-.5?-10:button[13]||v>.5?10:button[14]||u<-.5?-1:button[15]||u>.5?1:0;
  if(!step)repeatAt=0;
  if(step&&performance.now()>=repeatAt){
   repeatAt=performance.now()+(repeatAt?135:340);
   typing.index=(typing.index+step+chars().length)%chars().length;
  }else if(edge(3)){
   typing.page=(typing.page+1)%3;typing.index=0;
  }else if(edge(2)||edge(0)){
   if(edge(2))el.value=el.value.slice(0,-1);
   else if(el.maxLength<0||el.value.length<el.maxLength)el.value+=chars()[typing.index];
   el.dispatchEvent(new Event('input',{bubbles:true}));
  }else return;
  drawInput();
 }
 function menu(button,edge,u,v){
  if(typing)return type(button,edge,u,v);
  const list=[...$('modal').querySelectorAll('button,input,select,summary,a[href],[tabindex="0"]')].filter(b=>!b.disabled&&b.getClientRects().length);
  if(!list.length)return;
  let i=list.indexOf(document.activeElement);
  const dy=button[12]||v<-.5?-1:button[13]||v>.5?1:0;
  const dx=button[14]||u<-.5?-1:button[15]||u>.5?1:0;
  if(!dx&&!dy)repeatAt=0;
  if((dx||dy)&&performance.now()>=repeatAt){
   repeatAt=performance.now()+(repeatAt?155:350);
   const q=list[i];
   if(dx&&q&&(q.type==='range'||q.tagName==='SELECT')){
    if(q.type==='range')dx>0?q.stepUp():q.stepDown();
    else q.selectedIndex=Math.max(0,Math.min(q.options.length-1,q.selectedIndex+dx));
    for(const name of ['input','change'])q.dispatchEvent(new Event(name,{bubbles:true}));
    return;
   }
   i=i<0?0:(i+(dy||dx)+list.length)%list.length;
  }
  const el=list[Math.max(0,i)];
  if(focus!==el||document.activeElement!==el){
   if(focus)focus.style.outline='';
   focus=el;el.focus();el.style.outline='3px solid #74ffcd';el.scrollIntoView({block:'nearest'});
  }
  if(edge(0)){
   pointerFallback=true;
   if(el.tagName==='INPUT'&&['text','password','email'].includes(el.type))edit(el);
   else el.click();
  }
  else if(edge(1)||edge(9)){
   const back=list.find(b=>b.dataset.action==='back'||/^(back|cancel|resume|close|leave|return to game)\b/i.test(b.textContent.trim()));
   back?.click();
  }
 }
 function poll(dt){
  if(!navigator.getGamepads||document.hidden)return;
  let pads;
  try{pads=Array.from(navigator.getGamepads()).filter(p=>p&&p.connected!==false&&(p.mapping==='standard'||/xbox|xinput/i.test(p.id)));}catch{return;}
  const pad=pads.find(p=>p.buttons.some(b=>b.pressed))||pads.find(p=>p.index===index)||pads[0];
  actuator=pad?.vibrationActuator;
  if(!pad){
   if(index>=0){closeInput();release();previous=[];index=-1;api.active=false;banner('Controller disconnected');if(mode==='play'&&!Crew.code)pause();}
   return;
  }
  if(index!==pad.index){
   release();previous=[];index=pad.index;
   banner((/xbox|xinput/i.test(pad.id)?'Xbox controller':'Controller')+' connected · A select · B back');
  }
  const b=pad.buttons.map(k=>k.pressed||k.value>.45),old=previous,edge=i=>b[i]&&!old[i];previous=b;
  const [u=0,v=0,r=0,l=0]=pad.axes.map(axis);
  const moved=b.some(Boolean)||u||v||r||l;
  if(moved)api.active=true;
  if(mode!=='play'){release();if(moved||repeatAt)menu(b,edge,u,v);return;}
  if(typing)closeInput();
  for(const [i,k] of heldKeys)if(!b[i]){key(k,false);heldKeys.delete(i);}
  if(edge(9)){release();pause();return;}
  if(survival?.city&&edge(8)&&!$('districtMapHud').classList.contains('expanded'))selectedRoute=0;
  if(survival?.city&&$('districtMapHud').classList.contains('expanded')){
   release();
   if(edge(8)||edge(1))$('districtMapHud').classList.remove('expanded');
   if(edge(12)||edge(13)){
    selectedRoute=(selectedRoute+(edge(12)?-1:1)+11)%11;
    notice(Blackout.padRoute(selectedRoute,false));
   }
   if(edge(0))Blackout.padRoute(selectedRoute,true);
   return;
  }
  if(b[14]&&Crew.code){
   if(edge(14))notice(survival?'A Regroup · B Danger · X Help · Y Ask ammo · RB Share':'A Regroup · B Danger · X Help · Y Pickup');
   const calls=['KeyP','KeyI','KeyO','KeyK',null,survival?'KeyL':null];
   for(let i=0;i<calls.length;i++)if(calls[i]&&edge(i)){key(calls[i],true);key(calls[i],false);}
   api.side=u;api.forward=driving?0:-v;
   return;
  }
  api.side=u||0;
  api.forward=driving?(pad.buttons[7]?.value||0)-(pad.buttons[6]?.value||0)||-v:-v;
  if(!driving){
   const gain=dt*prefs.speed/100*lookGain();
   yaw+=r*Math.abs(r)*3.55*gain;pitch=clamp(pitch-l*Math.abs(l)*2.6*gain*(prefs.invert?-1:1),-1.48,1.48);
  }
  if(aiming&&!b[6]||driving&&aiming)aiming=scoped=false;
  if(!driving&&b[6]&&selected()&&!SkyPark.active)aiming=scoped=true;
  const codes=['Space','KeyC','KeyE','KeyG',driving?'KeyB':null,'KeyR',null,driving?null:'KeyF','KeyM',null,'ShiftLeft','KeyH',survival?'KeyN':'KeyJ','KeyB','KeyX','KeyT'];
  for(let i=0;i<codes.length&&mode==='play';i++)if(edge(i)){
   if(!driving&&(i===4||i===15)){
    for(let n=1;n<=5;n++){
     const next=(slot+(i===4?-n:n)+5)%5;
     if(rack()?.[next]){selectSlot(next);break;}
    }
   }else if(codes[i]){heldKeys.set(i,codes[i]);key(codes[i],true);}
  }
 }
 window.addEventListener('blur',()=>{release();previous=[];api.active=false;});
 for(const ev of ['pointerdown','keydown'])document.addEventListener(ev,e=>{if(e.isTrusted){api.active=false;closeInput();}},true);
 return api;
})();
