import { DurableObject } from 'cloudflare:workers';
const lifetime=30*86400;
const bytes=s=>new TextEncoder().encode(s);
const hex=b=>Array.from(new Uint8Array(b),n=>n.toString(16).padStart(2,'0')).join('');
const random=()=>hex(crypto.getRandomValues(new Uint8Array(32)));
const digest=async s=>hex(await crypto.subtle.digest('SHA-256',bytes(s)));
const cookie=(value,age)=>'__Host-career='+value+'; Max-Age='+age+'; Secure; HttpOnly; SameSite=Strict; Path=/';
function reply(data,status=200,session){
 const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'};
 if(session!==undefined)headers['Set-Cookie']=cookie(session,session?lifetime:0);
 return Response.json(data,{status,headers});
}
const fail=(status,error)=>reply({error},status);
async function verifier(proof,salt){
 const key=await crypto.subtle.importKey('raw',bytes(proof),'PBKDF2',false,['deriveBits']);
 return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:bytes(salt),iterations:100000},key,256));
}
function valid(save){
 return save&&Number.isInteger(save.next)&&save.next>=0&&Number.isFinite(save.bank)&&Array.isArray(save.bar)&&save.bar.length===5&&
  !/[<>]|"(__proto__|prototype|constructor)"\s*:/.test(JSON.stringify(save));
}
export default {
 async fetch(req,env){
  const url=new URL(req.url),action=url.pathname.split('/')[2];
  if(url.pathname!=='/career/'+action||!['create','login','restore','save','logout'].includes(action))return fail(404,'Not found');
  if(req.method!=='POST'||req.headers.get('Origin')!==url.origin||req.headers.get('Content-Type')!=='application/json')return fail(403,'Invalid request');
  const size=Number(req.headers.get('Content-Length'));
  if(!size||size>262144)return fail(413,'Save size limit reached.');
  const data=await req.json().catch(()=>null);
  if(typeof data?.name!=='string'||!/^[a-z0-9_]{3,24}$/.test(data.name))return fail(400,'Check your username.');
  if(['save','create'].includes(action)&&!valid(data.save))return fail(400,'Invalid career data.');
  const token=req.headers.get('Cookie')?.match(/(?:^|; *)__Host-career=([a-f0-9]{64})(?:;|$)/)?.[1];
  return env.CAREERS.getByName(data.name).handle(action,data,token||'');
 }
};
export class Career extends DurableObject{
 async handle(action,data,token){
  const db=this.ctx.storage;
  // Authentication and conditional writes for a username run in order, including across awaits.
  return this.ctx.blockConcurrencyWhile(async()=>{
   const at=Date.now(),account=await db.get('account');
   if(action==='login'||action==='create'){
    if(typeof data.proof!=='string'||!/^[a-f0-9]{64}$/.test(data.proof))return fail(400,'Invalid credentials.');
    if(action==='create'&&account)return fail(409,'Username unavailable.');
    if(action==='login'&&!account)return fail(401,'Incorrect username or password.');
    const attempts=await db.get('attempts')||[];
    const recent=attempts.filter(v=>v>at-60000);
    if(recent.length>=6)return fail(429,'Wait one minute before trying again.');
    const salt=account?.salt||random(),hash=await verifier(data.proof,salt);
    if(account&&!crypto.subtle.timingSafeEqual(bytes(hash),bytes(account.hash))){
     await db.put('attempts',[...recent,at]);return fail(401,'Incorrect username or password.');
    }
    const session=random(),id=await digest(session);
    const user=account||{salt,hash,revision:1,save:data.save,sessions:[]};
    user.sessions=[...user.sessions.filter(s=>s.until>at).slice(-7),{id,until:at+lifetime*1000}];
    await db.put({account:user,attempts:[]});
    return reply({save:user.save,revision:user.revision},200,session);
   }
   const id=await digest(token);
   if(!token||!account?.sessions.some(s=>s.id===id&&s.until>at))return fail(401,'Session ended. Log in again.');
   if(action==='logout'){
    account.sessions=account.sessions.filter(s=>s.id!==id);await db.put('account',account);
    return reply({},200,'');
   }
   if(action==='restore')return reply({save:account.save,revision:account.revision});
   if(data.change===account.change&&typeof data.change==='string')return reply({revision:account.revision});
   if(data.revision!==account.revision)return fail(409,'A newer save exists. Reload to use it.');
   account.save=data.save;account.revision++;account.change=data.change;
   await db.put('account',account);
   return reply({revision:account.revision});
  });
 }
}
