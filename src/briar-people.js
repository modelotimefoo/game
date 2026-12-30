'use strict';

// Loft elliptical cross sections in local pose space. The same joints drive the
// player, the fitting-room preview, shopkeepers and passersby.
const humanProfiles={
 coat:[[-.5,.90,.92],[-.34,.96,1],[-.17,.90,.96],[.25,1,1.04],[.42,1,.93],[.54,.75,.66]],
 face:[[-.5,.46,.59,-.17],[-.34,.81,.89,-.06],[-.08,.97,1],[.22,1,.98],[.4,.87,.85],[.5,.51,.55]],
 hair:[[-.5,1,1],[-.12,1.05,1.02],[.32,.84,.89],[.53,.51,.63]],
 joint:[[-.5,.75,.73],[-.36,1,1],[.3,1,1],[.5,.73,.77]],
 boot:[[-.5,.94,.95],[-.12,1,1],[.24,.91,.86,.07],[.5,.82,.59,.23]]
};
const humanMeshes=new Map();
function contourPart(type,width,height,depth,col,m,detail){
 const sides=detail?12:7;
 const id=type+sides;
 if(!humanMeshes.has(id)){
  const rings=humanProfiles[type],mesh=[];
  for(let i=0;i<sides;i++){
   function vertex(level,k,flat=0){
    const [y,r,d,offset=0]=rings[level],theta=2*Math.PI*k/sides;
    const a=Math.cos(theta),b=Math.sin(theta);
    return [r*.5*a,y,(d*b+offset)*.5,flat?0:a,flat||y*.64,flat?0:b];
   }
   for(let j=1;j<rings.length;j++){
    const a=vertex(j-1,i),b=vertex(j,i),c=vertex(j,i+1),d=vertex(j-1,i+1);
    mesh.push(a,b,c,a,c,d);
   }
   for(const j of [0,rings.length-1]){
    const dir=j?1:-1;
    mesh.push([0,rings[j][0],0,0,dir,0],vertex(j,i,dir),vertex(j,i-dir,dir));
   }
  }
  humanMeshes.set(id,mesh);
 }
 let c=rgbAtlas.get(col);
 if(!c){c=[1,3,5].map(i=>parseInt(col.slice(i,i+2),16)/255);rgbAtlas.set(col,c);}
 for(const v of humanMeshes.get(id))V.push(v[0]*width,v[1]*height,v[2]*depth,v[3],v[4],v[5],c[0],c[1],c[2],m);
}

function briarGround(a,b){
 if(!hub||ofloor||districtInterior||cityDefenseArea(a,b))return 0;
 if(Briar.east.some(v=>Math.abs(a-v)<Briar.half)||Briar.south.some(v=>Math.abs(b-v)<Briar.half))return -.05;
 if(nearMart()||kioskHere())return .031;
 if(Briar.parks.some(p=>Math.abs(a-p.x)<p.w/2&&Math.abs(a-p.x)>1&&Math.abs(b-p.z)<p.d/2))return .023;
 return -.016;
}
function briarStaff(){
 for(const [i,k] of kiosks.entries()){
  if(Math.hypot(k.x-x,k.z-z)>16)continue;
  const skin=['#bd8c6f','#98664f','#d5a285'][i];
  const outfit={bodyKey:k.id,index:i+1,skin,hair:['#44322b','#2e2723','#7e5637'][i],jacket:['staff','Uniform',['#377d79','#b6704b','#596783'][i]],
   pants:['denim','Jeans','#364457'],shoes:['work','Boots','#3c322a'],hat:['none','None','#4b473c'],
   accessory:['none','None','#514a3a'],hands:['plain','Hands',skin]};
  avatarRig(k.x,k.front+5.1,.031,.12*Math.sin(t*.65+i),StreetJobs.frightened(k.id)?'surrender':'idle',t+i,outfit);
 }
}
