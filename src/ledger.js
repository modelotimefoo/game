'use strict';
const vanRate=30;
function statStrip(items){
 return '<div class="statStrip">'+items.map(([name,v])=>'<div><small>'+name+'</small><b>'+v+'</b></div>').join('')+'</div>';
}
function propertySummary(l,n){
 const r=n?economyRec(l.id):{staff:0,level:0},m=businessEconomyMetrics(l,r);
 const rent=l.rent*(n||1),net=rent+m.net;
 return statStrip([['Rent / min',dollars(rent)],['Shop / min',dollars(m.net)],['Total / min',dollars(net)]])+
  (n?'':'<p>Estimated payback in '+Math.ceil(l.cost/net)+' min at current demand. Collect rent every 12 minutes to avoid the cap.</p>');
}
function previewInvestment(l,r,key,price,max){
 const start=r[key],next=businessEconomyMetrics(l,{...r,[key]:start+1}),m=businessEconomyMetrics(l,r);
 const delta=next.net-m.net;
 localPanel(key==='staff'?'Hire staff?':'Upgrade income?',
  statStrip([['Now / min',dollars(m.net)],['New / min',dollars(next.net)],['Change / min',(delta>0?'+':'')+delta.toFixed(2)]])+
  (delta>0?'Estimated payback in '+Math.ceil(price/delta)+' min at current demand.':'This reduces profit at current demand.')+
  businessTip((key==='staff'?'Wages come out of sales. ':'Upkeep increases with each level. ')+(profile.bank<price?'Need '+dollars(price-profile.bank)+' more.':'Balance after purchase '+dollars(profile.bank-price))),[
   ['Back',()=>localSafe(l.id),'back'],
   ['Confirm · '+dollars(price),profile.bank<price?null:()=>{
    if(r[key]!==start||start>=max||profile.bank<price||!cityState().lots[l.id])return;
    economyTick();r[key]++;cash(-price,l.name+(key==='staff'?' staff hiring':' income upgrade'));officeBuild();localSafe(l.id);
   }]
  ],l.name);
}
function availableFunds(collect=false){
 economyTick();
 const safes=cityLots.filter(l=>cityState().lots[l.id]).map(l=>economyRec(l.id));
 const profit=safes.reduce((sum,r)=>sum+Math.floor(r.stash),0);
 const rent=cityRent(),van=vanIncome(),total=profit+rent+van;
 if(collect&&total){
  for(const r of safes)r.stash-=Math.floor(r.stash);
  if(profit)cash(profit,'Business profits');
  if(rent)cityCollect();
  if(van)collectVanIncome();
  save();
 }
 return {total,profit,rent,van};
}

function safeCapacity(r){return r.vault?10000:5000;}
function businessTip(copy){
 return '<section class="route-card"><small>OWNER TIP</small>'+copy+'</section>';
}
function collectButton(back){
 const due=availableFunds();
 return due.total>0&&['Collect all · '+dollars(due.total),()=>{
  if(!hub||raid||survival)return;
  const paid=availableFunds(true);
  back();
  if(paid.total)notice('Collected '+dollars(paid.total)+' · Shops, rent and van');
 }];
}
function expansionPanel(id,back){
 const lot=cityLots.find(l=>l.id===id);
 if(!lot||!cityState().lots[id])return back();
 const r=economyRec(id),again=()=>expansionPanel(id,back);
 function upgrade(key,title,price,tip){
  const label=title+' · '+(r[key]?'Installed':dollars(price));
  return [label,r[key]?null:()=>purchasePrompt(title,price,again,businessTip(tip),()=>{
   if(!cityState().lots[id]||r[key]||profile.bank<price)return again();
   economyTick();r[key]=true;cash(-price,lot.name+' · '+title);again();
  })];
 }
 localPanel(lot.name,'Income '+r.level+'/4 · Team '+r.staff+'/3 · Safe '+dollars(safeCapacity(r)),[
  upgrade('vault','Larger safe',650,'Raises storage from $5,000 to $10,000. Useful if you often leave profits uncollected. Rent still caps after 12 minutes.'),
  upgrade('online','Online orders',850,'After closing, keep 75% of daytime demand instead of 45%. The benefit applies from 10 pm to 7 am.'),
  ['Back',back,'back']
 ],'Business expansions');
}
