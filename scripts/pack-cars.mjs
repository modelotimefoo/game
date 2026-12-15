// Bake the supplied Blender OBJ meshes into indexed millimetre coordinates.
// Run node scripts/pack-cars.mjs after updating any of the four source files.
import {readFileSync,writeFileSync} from 'node:fs';
const cars={compact:'NormalCar2',sedan:'NormalCar1',coupe:'SportsCar',luxury:'SportsCar2'};
function pack(name){
 const points=[],faces=[],ids=['Black','Grey','Windows','Headlights','TailLights','DarkOrange'];
 let mat;
 for(const line of readFileSync(name+'.obj','utf8').split(/\r?\n/)){
  const [op,...args]=line.trim().split(/\s+/);
  if(op==='v')points.push(args.map(Number));
  if(op==='usemtl')mat=ids.indexOf(args[0])+1;
  if(op==='f'){
   const corners=args.map(t=>Number(t.split('/')[0])-1);
   for(let i=1;i<corners.length-1;i++)faces.push(mat,corners[0],corners[i],corners[i+1]);
  }
 }
 const extrema=[0,1,2].map(i=>points.map(p=>p[i])).map(list=>[Math.min(...list),Math.max(...list)]);
 const verts=points.flatMap(p=>p.map((val,i)=>{
  const [lo,hi]=extrema[i],fraction=(val-lo)/(hi-lo);
  return Math.round(i===1?fraction*(name==='SportsCar'?965:1120):(0.5-fraction)*(i===0?1510:2550));
 }));
 const data=[points.length,...verts,...faces],out=Buffer.alloc(data.length*2);
 data.forEach((v,i)=>out.writeInt16LE(v,i*2));
 return out.toString('base64');
}
export const packed='// Generated from the repository vehicle meshes by scripts/pack-cars.mjs.\nconst fleetData='+JSON.stringify(Object.fromEntries(Object.entries(cars).map(([k,v])=>[k,pack(v)])))+';\n';
if(import.meta.main)writeFileSync('src/briar-fleet.js',packed);
