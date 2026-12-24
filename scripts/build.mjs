import { readFileSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { Script } from 'node:vm';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import './smoke-check.mjs';
import './ammo-check.mjs';
import { packed } from './pack-cars.mjs';
if(readFileSync('src/briar-fleet.js','utf8')!==packed)throw Error('Regenerate vehicle meshes with node scripts/pack-cars.mjs');

// Only ship the browser entry point and local scripts/styles it references.
const out = fileURLToPath(new URL('../dist/', import.meta.url));
const html = readFileSync('index.html', 'utf8');
const files = new Map([['index.html',html]]);
for(const [,path] of html.matchAll(/(?:src|href)="([^"]+)"/g)){
  if(!/^src\/[\w-]+\.(css|js)$/.test(path)) throw Error('Unexpected asset reference: '+path);
  const source = readFileSync(path,'utf8');
  if(path.endsWith('.js')) new Script(source,{filename:path});
  files.set(path,source);
}
const assets=new Script(files.get('src/briar-renderer.js')+';cityFiles').runInNewContext();
for(const file of assets){
 if(!/^textures\/[a-z0-9_-]+\.webp$/.test(file))throw Error('Invalid texture path');
 const data=readFileSync(file);
 if(data.toString('ascii',8,12)!=='WEBP')throw Error('Invalid material '+file);
 files.set(file,data);
}
for(const name of ['male.bin','female.bin','male.webp','female.webp','eyes.webp']){
 const file='models/'+name,data=readFileSync(file);
 if(name.endsWith('.bin')&&232+24*data.readUInt32LE(0)+2*data.readUInt32LE(12)!==data.length)throw Error('Invalid rig '+file);
 files.set(file,data);
}
const hashes = {};
for(const [path,source] of files) hashes[path]=createHash('sha256').update(source).digest('hex');
rmSync(out,{force:true,recursive:true});
mkdirSync(join(out,'models'),{recursive:true});
mkdirSync(join(out,'textures'),{recursive:true});
mkdirSync(join(out,'src'),{recursive:true});
for(const [path,source] of files) writeFileSync(join(out,path),source);
writeFileSync(join(out,'release.json'),JSON.stringify({files:hashes},null,2)+'\n');
console.log('Built',files.size,'game files plus release.json');
