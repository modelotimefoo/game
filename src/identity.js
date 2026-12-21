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
