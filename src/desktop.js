'use strict';
const desktopApps=[
 ['LotBay','Shop','M3 9l3-6h12l3 6M4 11v10h16V11M3 9q3 5 6 0 3 5 6 0 3 5 6 0M10 21v-6h4v6','#f9af57',()=>storefront()],
 ['Orders','Delivery','M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10M8 5l9 4','#77e4c9',()=>fitDeliveries()],
 ['Files','Job history','M2 6V4h8l3 3h9v13H2zM2 10h20','#ffd574',()=>records()],
 ['Office','Expand & style','M2 11l10-9 10 9M5 9v12h14V9M10 21v-7h4v7','#89beff',()=>officeHome()],
 ['Accounts','Finances','M3 21h18M5 17v-5h3v5M11 17V8h3v9M17 17V3h3v14','#bfa6ff',()=>cityFinancePanel()],
 ['Operations','Local work','M3 6h18v14H3zM8 6V3h8v3M3 11l9 3 9-3M12 12v4','#ff9187',()=>operationsBoard()]
];
function quickOfficePC(){
 tactile('console');
 const count=biz().orders.length;
 const apps=desktopApps.map(([label,hint,path,c],i)=>`<button data-app="${i}" style="--tile:${c}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg><b>${label}</b><span>${i===1&&count?count+' pending':hint}</span></button>`).join('');
 panel('BRIAR OS','Office computer',`<div class="desktop"><div class="osbar"><b>BRIAR &nbsp; / &nbsp; DESKTOP</b><span>${dollars(profile.bank)} &nbsp; · &nbsp; ${new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</span></div><div class="apps">${apps}</div></div>`,[['Log off',()=>play()]]);
 $('modal').dataset.screen='desktop';
 document.querySelectorAll('[data-app]').forEach(el=>el.onclick=()=>desktopApps[+el.dataset.app][4]());
}
function officeHome(){
 const b=biz(),p=cityTiers[cityState().tier],work=projects.find(q=>q.id===b.project?.id);
 panel('OFFICE / PLAN','Your office',`<p>${dollars(profile.bank)} available · ${b.jobs} paid jobs</p>
 <div class="officeChoices"><button id="expandOffice"><b>Expand</b>${work?work.name+' in progress':'Add rooms or repair the building'}</button>
 <button id="styleOffice"><b>Customize</b>Walls, floors, lights and furniture</button>
 <button id="tierOffice"><b>Equipment upgrades</b>${p?'Next · '+p.name+' · '+dollars(p.cost):'All upgrades installed'}</button></div>`,[['Desktop',computer],['Close',()=>play()]]);
 $('expandOffice').onclick=()=>upgradeHub();$('styleOffice').onclick=()=>fitPanel();$('tierOffice').onclick=()=>cityPanel();
}
function orderLock(k){
 const tier=cityWeaponTier[k]||cityDecorTier[k]||0;
 if(tier>cityState().tier)return 'Locked · Build '+cityTiers[tier-1].name+' in Office → Equipment upgrades';
 if(arms[k]?.jobs>biz().jobs)return 'Locked · Finish '+arms[k].jobs+' paid jobs ('+biz().jobs+'/'+arms[k].jobs+')';
 return '';
}
function storefront(){
 panel('MARKETPLACE','LotBay',`<p class="marketBalance">${dollars(profile.bank)} available · Free delivery to Orders</p><div class="marketTools"><input id="shopFind" type="search" placeholder="Search LotBay" aria-label="Search LotBay"><select id="shopSort" aria-label="Sort listings"><option value="featured">Featured</option><option value="low">Lowest price</option><option value="high">Highest price</option><option value="az">Name</option></select></div><div id="shopCats"></div><div id="shopItems"></div>`,[['Orders',()=>fitDeliveries()],['Desktop',computer]]);
 $('modal').dataset.screen='market';
 $('shopFind').value=shopQuery;$('shopSort').value=shopSort;
 $('shopFind').oninput=e=>{shopQuery=e.target.value;drawStore();};
 $('shopSort').onchange=e=>{shopSort=e.target.value;drawStore();};
 drawStore();
}
function drawStore(){
 const tabs=$('shopCats');
 tabs.innerHTML=Object.entries({all:'All',weapon:'Weapons',decor:'Décor',utility:'Gear'}).map(([id,name])=>`<button data-tab="${id}" aria-pressed="${shopCat===id}">${name}</button>`).join('');
 tabs.querySelectorAll('button').forEach(el=>el.onclick=()=>{shopCat=el.dataset.tab;drawStore();});
 const list=allGoods().filter(k=>(shopCat==='all'||cat(k)===shopCat)&&(itemName(k)+' '+desc(k)).toLowerCase().includes(shopQuery.trim().toLowerCase()));
 list.sort((a,b)=>shopSort==='az'?itemName(a).localeCompare(itemName(b)):shopSort==='featured'?Number(!!orderLock(a))-Number(!!orderLock(b)):(item(a).price-item(b).price)*(shopSort==='low'?1:-1));
 $('shopItems').innerHTML=list.map(k=>{
  const lock=orderLock(k),state=owned(k)?profile.owned.includes(k)?'Owned':'Ordered':lock||'View item';
  return `<button class="listing" data-detail="${k}">${icon(k)}<strong>${itemName(k)}</strong><b>${dollars(item(k).price)}</b><span class="${lock?'locked':''}">${state}</span></button>`;
 }).join('')||'<p>No matches. Try a different search.</p>';
 $('shopItems').querySelectorAll('button').forEach(el=>el.onclick=()=>details(el.dataset.detail));
}
function details(k,back=storefront){
 const w=arms[k],lock=orderLock(k),price=item(k).price;
 const reason=owned(k)?'Already owned or on order':lock|| (biz().orders.length>=12?'Collect an order first':profile.bank<price?'Need '+dollars(price-profile.bank)+' more':'');
 const info=`<div class="product"><canvas id="lotPreview" width="640" height="300" aria-label="Item preview"></canvas><p>${desc(k)}</p>${w?'<p>'+w.damage+' damage · '+w.range+' m '+(isBullet(k)?'at full damage':'range')+' · '+w.pack+' reserve</p>':''}<strong>${dollars(price)}</strong> · ${reason||'Buy this item? Collect in Orders in 7 seconds.'}</div>`;
 panel('LOTBAY / PREVIEW',itemName(k),info,[...(reason?[]:[['Yes, buy · '+dollars(price),()=>{
  if(owned(k)||orderLock(k)||!fitOrder({k},price,'LotBay · '+itemName(k)))return details(k,back);
  fitDeliveries();
 }]]),[reason?'Back':'Cancel',back]]);
 productPreview(k);
}
// Project the actual game mesh onto the listing canvas without altering the world.
const finishTones=[[69,82,96],[58,57,65],[65,83,86],[135,79,45],[67,81,62],[119,118,86],[36,115,121],[150,89,49]];
function productPreview(k){
 const canvas=$('lotPreview'),ctx=canvas.getContext('2d'),prior=V,worldSol=sol,gun=!!arms[k];
 let mesh;
 try{
  V=[];sol=[];
  if(goods[k])furnish(k,0,0,0);
  else if(utility[k])gearModel(k,0,0,0);
  else if(Relics.items[k])Relics.model(k);
  else if(k==='raygun'||k==='rocket')cityWeaponModel(k);
  else fieldModel(k,true);
  mesh=V;
 }finally{V=prior;sol=worldSol;}
 const faces=[];let l=Infinity,r=-Infinity,u=Infinity,d=-Infinity;
 for(let i=0;i<mesh.length;i+=30){
  let depth=0;const pts=[];
  for(let j=i;j<i+30;j+=10){
   const a=mesh[j],b=mesh[j+1],c=mesh[j+2],z=gun?a:c*.8-a*.6;
   const X=gun?-c:a*.8+c*.6,Y=-b+z*.24;
   l=Math.min(l,X);r=Math.max(r,X);u=Math.min(u,Y);d=Math.max(d,Y);depth+=z;pts.push([X,Y]);
  }
  const light=.82+.29*mesh[i+4]+.14*mesh[i+3];
  // Textured parts hold brightness and UVs instead of RGB.
  const palette=finishTones[mesh[i+9]-70];
  const color=palette?palette.map(c=>c*mesh[i+6]):mesh.slice(i+6,i+9).map(c=>c*255);
  faces.push({pts,depth,fill:'rgb('+color.map(v=>Math.round(v*light)).join(',')+')'});
 }
 const scale=Math.min(558/(r-l),250/(d-u));
 for(const face of faces.sort((a,b)=>a.depth-b.depth)){
  ctx.beginPath();for(const [X,Y] of face.pts)ctx.lineTo(320+(X-(l+r)/2)*scale,150+(Y-(u+d)/2)*scale);
  ctx.closePath();ctx.fillStyle=ctx.strokeStyle=face.fill;ctx.lineWidth=.6;ctx.fill();ctx.stroke();
 }
}
function fitDeliveries(){
 const b=biz(),ready=b.orders.filter(o=>o.ready<=now()),waiting=b.orders.filter(o=>!ready.includes(o));
 const actions=ready.map(o=>['Collect '+fitLabel(o),()=>{fitReceive(o);fitDeliveries();}]);
 if(ready.length>1)actions.unshift(['Collect all',()=>{for(const o of ready)fitReceive(o);fitDeliveries();}]);
 for(const k of b.legacy||[])actions.push(['Claim '+itemName(k),()=>{if(moveIntoBar(k)){b.legacy.splice(b.legacy.indexOf(k),1);save();}fitDeliveries();}]);
 actions.push(['LotBay',storefront],['Desktop',computer]);
 panel('LOTBAY / ORDERS','Orders',`<p>${ready.length} ready · ${waiting.length} on the way · ${profile.bar.filter(v=>!v).length} free slots</p>${!profile.bar.includes(null)&&(ready.some(o=>!o.style&&!o.install)||b.legacy?.length)?'<p>Hotbar full · Store an item in the wall safe. Your orders will wait here.</p>':''}<div id="shipping"></div><p>${b.orders.length?'Room upgrades install on collection. Gear and décor go to your hotbar.':'No open orders.'}</p>`,actions);
 const node=$('shipping');
 function tick(){
  if(!node.isConnected||$('modal').hidden||!waiting.length)return;
  if(waiting.some(o=>o.ready<=now()))return fitDeliveries();
  node.textContent=waiting.map(o=>fitLabel(o)+' · '+Math.ceil((o.ready-now())/1000)+'s').join('  /  ');
  setTimeout(tick,250);
 }
 tick();
}
function purchasePrompt(name,price,back,copy,apply){
 let used=false;
 panel('PURCHASE REVIEW','Buy '+name+'?',`<div class="review">${copy}</div><p>${dollars(price)} · ${profile.bank>=price?dollars(profile.bank-price)+' remaining':'Not enough cash'}</p>`,[
  ...(profile.bank>=price?[['Yes, buy',()=>{if(used||profile.bank<price)return;used=true;apply();}]]:[]),['Cancel',back]]);
}
function tryOn(slot,id){
 const w=wardrobe(),row=wardrobeCatalog[slot].find(q=>q[0]===id);
 if(!row||w.owned[slot].includes(id))return;
 const [,name,,price]=row,back=()=>wardrobePanel(true,slot);
 purchasePrompt(name,price,back,wardrobePreview(),()=>{
  if(w.owned[slot].includes(id))return back();
  w.owned[slot].push(id);w.worn[slot]=id;cash(-price,'Briar Outfitters · '+name);
  tactile('fabric');wardrobePanel(true,slot,'Wearing '+name+' · Saved to your closet.');
 });
 fitting.tryOn={...outfit(),[slot]:row};bindFitting();
}
