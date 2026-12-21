'use strict';
const Careers=(()=>{
 const marker='blackledger-user',guest='corsones-safehouse-v1';
 let name='',revision=0,pending=null,busy=false,blocked=false,timer,message='';
 function read(key){try{return localStorage.getItem(key);}catch{return null;}}
 function state(text){
  message=text;
  const label=$('cloudState');if(label)label.textContent=text;
  const button=document.querySelector('[data-career]');
  if(button)button.textContent=title();
 }
 function title(){return name?name+' · '+message:'Log in / Create account';}
 async function post(path,body){
  const payload=JSON.stringify(body);
  const res=await fetch('/career/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:payload,
   keepalive:path==='save'&&new Blob([payload]).size<60000,signal:AbortSignal.timeout(12000)});
  const result=await res.json();
  if(!res.ok)throw Object.assign(new Error(result.error||'Save service unavailable.'),{status:res.status});
  return result;
 }
 // Each tab keeps its own unconfirmed snapshot. The server accepts only the revision we loaded.
 function cache(){
  try{
   if(pending)sessionStorage.setItem('pending-'+name,JSON.stringify(pending));
   else sessionStorage.removeItem('pending-'+name);
  }catch{}
 }
 function save(data){
  if(!name){try{localStorage.setItem(guest,JSON.stringify(data));}catch{}return;}
  if(blocked)return;
  pending={name,revision,save:JSON.parse(JSON.stringify(data)),change:crypto.randomUUID()};
  cache();state('Saving…');
  if(!timer&&!busy)timer=setTimeout(flush,400);
 }
 async function flush(){
  clearTimeout(timer);timer=null;
  if(!pending||busy||blocked)return;
  const sent=pending;busy=true;
  try{
   const result=await post('save',sent);
   revision=result.revision;
   if(pending===sent)pending=null;
   else pending.revision=revision;
   cache();if(!pending)state('Saved');
  }catch(e){
   blocked=!!e.status&&e.status<500;
   state(e.status===409?'Save conflict':e.status===401?'Log in again':blocked?'Save rejected':'Retrying save');
   if(blocked&&mode==='play')notice('Cloud save paused · Check your account on the main menu');
  }finally{
   busy=false;
   if(pending&&!blocked)timer=setTimeout(flush,pending===sent?5000:400);
  }
 }
 window.addEventListener('online',flush);
 window.addEventListener('pagehide',flush);
 window.addEventListener('storage',e=>{
  if(e.key===marker&&name&&e.newValue!==name)location.reload();
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden)flush();});
 async function proof(user,password){
  const enc=new TextEncoder();
  const key=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits']);
  const data=await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode('blackledger-v1/'+user),hash:'SHA-256',iterations:600000},key,256);
  return Array.from(new Uint8Array(data),b=>b.toString(16).padStart(2,'0')).join('');
 }
 function menu(create=false){
  if(name){
   panel('CLOUD SAVE',name,'<p id="cloudState"></p><p>Career progress and your best Blackout round sync automatically. Continue from the office.</p>'+
    (blocked?'<p>This tab has unsaved progress. Reloading discards it and opens the latest cloud save.</p>':''),
    [['Back',main],...(blocked?[['Discard tab changes and reload',()=>{pending=null;cache();location.reload();}]]:[]),['Log out',logout]]);
   state(message);return;
  }
  const label=create?'Create account':'Log in';
  panel('BLACKLEDGER / CLOUD SAVE',label,
   '<form id="careerForm"><label>Username<input name="username" autocomplete="username" autocapitalize="none" spellcheck="false" required minlength="3" maxlength="24" pattern="[a-zA-Z0-9_]{3,24}" placeholder="Letters, numbers or underscores"></label>'+
   '<label>Password<input name="password" type="password" autocomplete="'+(create?'new':'current')+'" required minlength="6" maxlength="128" placeholder="At least 6 characters"></label>'+
   (create?'<label>Confirm password<input name="confirm" type="password" required autocomplete="new-password"></label><p>Create an account with this guest career. Save your password. There is no password reset yet.</p>':'<p>Load your career on this device. Guest progress stays separate.</p>')+
   '<button type="submit">'+label+'</button><p role="status" id="cloudState"></p></form>',
   [[create?'Already registered? Log in':'Create account',()=>menu(!create)],['Back',main]]);
  const form=$('careerForm');
  form.onsubmit=async e=>{
   e.preventDefault();if(form.dataset.busy)return;
   const fields=new FormData(form),user=fields.get('username').toLowerCase(),pass=fields.get('password');
   if(pass.length<6)return state("Use at least 6 characters.");
   if(create&&fields.get('confirm')!==pass)return state('Passwords do not match.');
   form.dataset.busy='1';state('Connecting…');
   const buttons=document.querySelectorAll('#modal button');buttons.forEach(b=>b.disabled=true);
   try{
    localStorage.setItem(marker+'-check','1');localStorage.removeItem(marker+'-check');
    const data={name:user,proof:await proof(user,pass)};
    if(create)data.save={...profile,scores,blackoutBest:Blackout.best()};
    await post(create?'create':'login',data);
    localStorage.setItem(marker,user);location.reload();
   }catch(err){
    state(err.status?err.message:'Connection failed. Check your connection and browser storage.');
    delete form.dataset.busy;buttons.forEach(b=>b.disabled=false);
   }
  };
 }
 async function logout(){
  if(pending||busy){state('Unsaved changes · Sync or reload first');return;}
  try{await post('logout',{name});}
  catch(e){if(e.status!==401)return state('Could not log out. Try again.');}
  localStorage.removeItem(marker);location.reload();
 }
 async function boot(start){
  const user=read(marker);
  if(!user)return start();
  panel('CLOUD SAVE','Restoring career','<p>Connecting…</p>',[]);
  try{
   const data=await post('restore',{name:user});
   name=user;revision=data.revision;
   try{pending=JSON.parse(sessionStorage.getItem('pending-'+name));}catch{}
   if(pending&&pending.revision!==revision){
    if(JSON.stringify(pending.save)!==JSON.stringify(data.save))blocked=true;
    else{pending=null;cache();}
   }
   state(blocked?'Save conflict':pending?'Saving…':'Saved');
   if(pending&&!blocked)timer=setTimeout(flush,400);
   start(pending?.save||data.save);if(blocked)menu();return;
  }catch(e){
   if(e.status===401){localStorage.removeItem(marker);start();menu();state('Session ended. Log in again.');return;}
   panel('CLOUD SAVE','Connection interrupted','<p>Your cloud save is still on the server.</p>',[['Retry',()=>location.reload()],['Play as guest',()=>start()]]);
  }
 }
 return {boot,title,menu,save,get signedIn(){return !!name;}};
})();
