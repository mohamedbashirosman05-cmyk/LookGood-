// Test-Hilfen: Konten per API anlegen, im Browser einloggen
const B='http://localhost:3111';
async function call(m,u,b,tok){const r=await fetch(B+u,{method:m,headers:{'Content-Type':'application/json',...(tok?{Authorization:'Bearer '+tok}:{})},body:b?JSON.stringify(b):undefined});let j={};try{j=await r.json()}catch(e){}j.status=r.status;return j}
async function account(email,first,last,nick,extra){
  let c=await call('POST','/api/auth/code',{method:'email',email});
  let j=await call('POST','/api/auth',{mode:'signup',method:'email',email,password:'Sicher!123',code:c.dev,birth:'2000-05-05'});
  if(j.status===409){j=await call('POST','/api/auth',{mode:'login',method:'email',email,password:'Sicher!123'})}
  const prof=Object.assign({name:first,last,nick,uid:j.uid,login:'E-Mail',session:true,done:true,birth:'2000-05-05',gender:'Weiblich',lang:'English',email,vis:'Nur Freunde'},extra||{});
  await call('PUT','/api/me/data',{data:{lg_prof:JSON.stringify(prof)}},j.token);
  await call('PUT','/api/me/profile',{first,last,nick,photo:'',vis:'Nur Freunde',user:(extra&&extra.user)||undefined},j.token);
  return {tok:j.token,uid:j.uid,prof,email}}
async function loginPage(ctx,acc){const p=await ctx.newPage();await p.goto(B+'/');await p.evaluate(a=>{localStorage.clear();localStorage.lg_tok=JSON.stringify(a.tok);localStorage.lg_prof=JSON.stringify(a.prof);localStorage.lg_sync=JSON.stringify({ver:0})},acc);
  await p.goto(B+'/');for(let i=0;i<40;i++){await p.waitForTimeout(600);try{if(await p.evaluate(()=>!document.getElementById('app').classList.contains('hidden')&&!!localStorage.lg_sync&&JSON.parse(localStorage.lg_sync).ver>0))break}catch(e){}}await p.waitForTimeout(1200);return p}
module.exports={call,account,loginPage,B};
