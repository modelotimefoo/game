'use strict';
let pcApp='';
function launchApp(i){
 pcApp=desktopApps[i][0];
 desktopApps[i][4]();
}
function deliveryStatus(){
 const node=$('autoDelivery');
 if(!node)return;
 const b=biz(),n=b.orders.length+(b.legacy?.length||0);
 const blocked=!profile.bar.includes(null)&&(b.legacy?.length||b.orders.some(o=>!o.style&&!o.install&&o.ready<=now()));
 node.textContent=!n?'':blocked?'Delivery waiting · Free a hotbar slot':n+' in transit · Automatic delivery';
}
const Identity=(()=>{
 const mark='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" aria-hidden="true"><g fill="none" stroke="#e2c18a" stroke-width="5"><path d="M87 36a45 45 0 1 0 0 56M105 36a45 45 0 1 0 0 56"/><path stroke-width="2" d="M62 1v126"/></g></svg>';
 const favicon=document.createElement('link');
 favicon.rel='icon';favicon.href='data:image/svg+xml,'+encodeURIComponent(mark.replace('<g ','<rect width="128" height="128" rx="22" fill="#082a24"/><g '));
 document.head.append(favicon);
 function render(tag,title){
  $('boot')?.remove();
  const modal=$('modal');
  $('ccHead')?.remove();
  modal.classList.toggle('workstation',!!pcApp);
  if(title){
   HomeScreen.tip();
   $('title').innerHTML=mark+'<span>Corsones <small>Consulting</small></span>';
   return;
  }
  if(!pcApp&&!/^(FRIENDS|CORSONES CONSULTING|CAREER|ACCOUNT|CONTRACT)/.test(tag))return;
  const head=document.createElement('header');head.id='ccHead';
  head.innerHTML='<div class="ccStrip">'+mark+'<strong>Corsones Consulting</strong>'+(pcApp?'<span id="autoDelivery" role="status"></span>':'')+'</div>';
  if(pcApp&&pcApp!=='Desktop'){
   const nav=document.createElement('nav');
   nav.setAttribute('aria-label','Computer apps');
   for(const [i,name] of ['Desktop',...desktopApps.map(a=>a[0])].entries()){
    const btn=document.createElement('button');btn.textContent=name;
    if(name===pcApp)btn.setAttribute('aria-current','page');
    btn.onclick=()=>i?launchApp(i-1):computer();
    nav.append(btn);
   }
   head.append(nav);
  }
  modal.querySelector('article').prepend(head);deliveryStatus();
 }
 return {render};
})();
const HomeScreen=(()=>{
 const key='corsones-home-tip-v1';
 const standalone=()=>window.navigator.standalone||matchMedia('(display-mode: standalone)').matches;
 const mobile=()=>TouchPad.enabled||/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
 const android=()=>/Android/i.test(navigator.userAgent);
 let dismissed=false;
 function dismiss(){
  dismissed=true;
  document.getElementById('homeTip')?.remove();
  try{localStorage.setItem(key,'1');}catch{}
 }
 function guide(){
  const dialog=document.createElement('dialog');
  dialog.id='homeGuide';dialog.setAttribute('aria-labelledby','installTitle');
  dialog.innerHTML='<button class="tipClose" aria-label="Close guide">×</button><small>QUICK TIP</small>'+
   '<h2 id="installTitle">Add to Home Screen</h2>'+
   '<div class="tipPlatform"><button>iPhone &amp; iPad</button><button>Android</button></div>'+
   '<ol></ol><p>Use the icon to open the game online. Sign in to keep your career across browsers.</p>'+
   '<button class="tipDone">Got it</button>';
  const tabs=dialog.querySelectorAll('.tipPlatform button');
  function platform(droid){
   tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Number(droid))));
   dialog.querySelector('ol').innerHTML=droid?
    '<li>Open this page in <b>Chrome</b> and tap <b>⋮</b>.</li><li>Choose <b>Install app</b>, <b>Install and create shortcut</b> or <b>Add to Home screen</b>.</li><li>Choose the app or shortcut and confirm with <b>Install</b> or <b>Add</b>.</li>':
    '<li>Open this page in <b>Safari</b>. Tap <b>Share</b> in the toolbar or page menu.</li><li>Scroll to <b>Add to Home Screen</b>. If missing, check <b>Edit Actions</b>.</li><li>Turn on <b>Open as Web App</b> if available, then tap <b>Add</b>.</li>';
  }
  platform(android());
  tabs.forEach((b,i)=>b.onclick=()=>platform(i===1));
  dialog.querySelectorAll('.tipClose,.tipDone').forEach(b=>b.onclick=()=>dialog.close());
  dialog.onclose=()=>{dialog.remove();dismiss();};
  dialog.onkeydown=e=>e.stopPropagation();
  document.body.append(dialog);dialog.showModal();
 }
 function tip(){
  if(!mobile()||standalone()||dismissed)return;
  try{if(localStorage.getItem(key))return;}catch{}
  const card=document.createElement('aside');
  card.id='homeTip';
  card.innerHTML='<button class="tipOpen"><img src="cc-180.png" width="38" height="38" alt=""><span><small>QUICK TIP</small>Add the game to your Home Screen</span><b>How ›</b></button><button class="tipClose" aria-label="Dismiss Home Screen tip">×</button>';
  card.querySelector('.tipOpen').onclick=guide;
  card.querySelector('.tipClose').onclick=dismiss;
  $('text').append(card);
 }
 window.addEventListener('appinstalled',dismiss);
 return {tip,guide,mobile};
})();
