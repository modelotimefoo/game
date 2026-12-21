'use strict';

// Metres, +Z south. Road axes are also the centre lines used by the maps.
const Briar = (()=>{
 const east=[-52,-18,18,52],south=[-40,-12,12,40,72],half=3.55;
 const bounds={l:-60,r:60,u:-48,d:80};
 const blocks=[];
 for(let i=0;i<3;i++)for(let j=0;j<south.length-1;j++){
  blocks.push({i,j,l:east[i]+half,r:east[i+1]-half,f:south[j]+half,k:south[j+1]-half});
 }
 const sites=[];
 function put(id,name,kind,x,z,w,d,levels,face,style,sign){
  const site={id,name,kind,x,z,w,d,levels,face,style,sign:sign||name.toUpperCase(),h:3.95+(levels-1)*3.08};
  sites.push(site);return site;
 }
 // The central parcel reserves the entire expansion footprint from day one.
 put('home','Corsones Consulting','home',-.5,0,23.4,11.4,3,1,2,'CORSONES');
 put('print','Briar Jewelers','lot',-9,-22.8,7.8,8.4,3,1,1,'BRIAR JEWELERS');
 put('cafe','Switchyard Cafe','lot',0,-22.8,8.7,8.4,2,1,3,'SWITCHYARD');
 put('studio','Juniper Apothecary','lot',9,-22.8,8.4,8.4,4,1,4,'JUNIPER');
 put('tower','Foundry Social Club','lot',-39,-23.5,12.4,10,5,1,0,'THE FOUNDRY');
 put('laundry','Briar Wash & Fold','lot',-27.5,-22.5,9.4,8,2,1,5,'WASH & FOLD');
 put('books','Briar Books & Records','visit',-28.6,.1,10.8,11.1,3,-1,2,'BOOKS & RECORDS');
 put('pharmacy','Juniper Pharmacy','visit',29.4,-26,11.9,14.1,3,-1,4,'PHARMACY');
 put('barber','Union Barber','visit',27.3,.1,8.3,11.1,2,-1,1,'UNION BARBER');
 put('gallery','Southline Gallery','visit',-39,24.9,13.8,12.6,3,-1,5,'SOUTHLINE');
 put('motors','Briar Motors','motors',32,25,17,12.6,2,-1,4,'BRIAR MOTORS');
 put('mart','Milepost Market','market',1,22.1,12,6.9,2,-1,0,'MILEPOST MARKET');
 put('clothes','Briar Outfitters','kiosk',-9.4,22.15,7.2,7,3,-1,2,'OUTFITTERS');
 put('nightowl','Night Owl Cafe','kiosk',10.38,22.15,5.8,7,3,-1,1,'NIGHT OWL');
 put('hardware','Corner Hardware','kiosk',-27,22.15,8.2,7,2,-1,0,'HARDWARE');
 put('rowwest','Hawthorne House','row',-40.7,0,12.5,11.4,5,1,1,'HAWTHORNE');
 put('hotel','The Mercer','row',39.8,0,13.9,11.2,6,1,5,'THE MERCER');
 put('arcade','Hampton Arcade','row',41.7,-26,11.12,14.1,4,-1,2,'HAMPTON ARCADE');
 put('foundry','Dock Stores','row',-35,-32.2,23.7,5.3,2,-1,0,'DOCK STORES');
 put('lofts','Mariner Lofts','row',0,-31.8,24,6.5,4,-1,3,'MARINER LOFTS');
 put('florist','Greenline Florist','row',44.2,24.9,6.2,12.4,3,-1,3,'FLORIST');
 put('quay','Quay House','row',-27,30.8,8.2,8.8,4,1,4,'QUAY HOUSE');
 // Southbank, with pedestrian alleys between the quay and waterfront.
 put('exchange','Maritime Exchange','row',-41,55,11.6,16,7,-1,4,'EXCHANGE');
 put('radio','Wavelength Radio','row',-28.6,56,10.8,15,4,1,1,'RADIO');
 put('cinema','Orpheum Cinema','row',-6.8,56,11,14,4,-1,5,'ORPHEUM');
 put('bank','Pier Trust','row',6.8,56,11,14,8,1,2,'PIER TRUST');
 put('customs','Customs Hall','row',28.5,56,11,17,5,-1,0,'CUSTOMS');
 put('terminal','Ferry Terminal','row',41.2,56,11,16,3,1,3,'FERRY');
 const byId=Object.fromEntries(sites.map(p=>[p.id,p]));
 const plots=sites.filter(p=>p.kind==='lot');
 const shops=sites.filter(p=>p.kind==='visit');
 const kiosks=sites.filter(p=>p.kind==='kiosk').map(p=>({...p,kind:p.id==='nightowl'?'cafe':p.id,front:p.z-p.d/2}));
 const parks=[{x:0,z:30.8,w:26,d:8.6},{x:35.5,z:33.7,w:23,d:3.5}];
 const entrances={home:[.95,6.5],mart:[1.15,17.75]};
 function door(p){
  const [x,z]=entrances[p.id]||[p.x,p.z+p.face*(p.d/2+1.04)];
  return {id:p.id,name:p.name,x,z};
 }
 function rect(p,pad=0){return {l:p.x-p.w/2-pad,r:p.x+p.w/2+pad,f:p.z-p.d/2-pad,k:p.z+p.d/2+pad};}
 function overlap(a,b){return a.r>b.l&&b.r>a.l&&a.k>b.f&&b.k>a.f;}
 function audit(){
  const errors=[];
  for(const [i,p] of sites.entries()){
   const a=rect(p);
   if(!blocks.some(b=>a.l>=b.l+1&&a.r<=b.r-1&&a.f>=b.f+1&&a.k<=b.k-1))errors.push(p.id+' crosses a curb or has less than 1 m setback');
   for(const q of sites.slice(i+1))if(overlap(rect(p,.07),rect(q,.07)))errors.push(p.id+' overlaps '+q.id);
   for(const g of parks)if(overlap(a,rect(g)))errors.push(p.id+' crosses a park');
   const e=door(p);
   if(p.kind!=='row'&&sites.some(q=>overlap(rect(q),rect({...e,w:1.5,d:1.4}))))errors.push(p.id+' entrance obstructed');
  }
  return errors;
 }
 const errors=audit();
 if(errors.length)throw Error(errors.join('; '));
 // Shared anchor for the wall cabinet and its interaction point.
 const cabinets=sites.filter(p=>p.kind==='row').map(p=>({
  id:p.id,x:p.x-Math.min(3,p.w*.21),z:p.z-p.face*(p.d/2-.64),face:p.face
 }));
 return {cabinets,east,south,half,bounds,blocks,sites,byId,plots,shops,kiosks,parks,door,rect,overlap,audit};
})();
