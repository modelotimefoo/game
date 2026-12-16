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
  '<br>Balance after purchase '+dollars(profile.bank-price),[
   ['Back',()=>localSafe(l.id),'back'],
   ['Confirm · '+dollars(price),()=>{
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
