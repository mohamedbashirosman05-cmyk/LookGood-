// Testdaten: Sami (Hauptkonto), Lina, Jay (Freunde), Sara (offene Anfrage)
const B=process.env.B||'http://localhost:3113';const IM=require('./imgs.json');
const rip=()=>'10.'+(Math.random()*250|0)+'.'+(Math.random()*250|0)+'.'+(Math.random()*250|0);
async function call(m,u,b,tok){const r=await fetch(B+u,{method:m,headers:{'Content-Type':'application/json','X-Forwarded-For':rip(),...(tok?{Authorization:'Bearer '+tok}:{})},body:b?JSON.stringify(b):undefined});let j={};try{j=await r.json()}catch(e){}j.status=r.status;return j}
async function phoneAcc(num){const phone='+49'+num;const c=await call('POST','/api/auth/code',{method:'phone',phone});let j=await call('POST','/api/auth',{mode:'signup',method:'phone',phone,code:c.dev,birth:'1998-05-05'});
 if(j.status!==200)throw new Error('acc '+j.status+' '+j.error);j.phone=phone;return j}
async function seed(o){o=o||{};const t=String(100000+Math.floor(Math.random()*899999));const lang=o.lang||'English',theme=o.theme||'';
 const A=await phoneAcc('151'+t+'01'),L=await phoneAcc('152'+t+'02'),J=await phoneAcc('157'+t+'03'),S=await phoneAcc('160'+t+'04');
 const mk=(x,first,last,user,extra)=>Object.assign({name:first,last,user,uid:x.uid,login:'Telefonnummer',phone:x.phone,session:true,done:true,birth:'1998-03-14',gender:'Männlich',lang,langSet:true,theme,vis:'Nur Freunde',char:'m3',cc:'+49',loc:true,nW:true,nF:true,ai:'Mo'},extra||{});
 const uA='sami'+t,uL='lina'+t,uJ='jay'+t,uS='sara'+t;
 const pA=mk(A,'Sami','Test',uA,o.profA),pL=mk(L,'Lina','Berg',uL,{gender:'Weiblich',char:'w1'}),pJ=mk(J,'Jay','Kim',uJ),pS=mk(S,'Sara','Nour',uS,{gender:'Weiblich'});
 await call('PUT','/api/me/profile',{first:'Sami',last:'Test',user:uA,bio:'Mode',vis:'Nur Freunde'},A.token);
 await call('PUT','/api/me/profile',{first:'Lina',last:'Berg',user:uL,bio:'Lieblingsfarbe: Beige',photo:IM.face,vis:'Nur Freunde'},L.token);
 await call('PUT','/api/me/profile',{first:'Jay',last:'Kim',user:uJ,vis:'Nur Freunde'},J.token);
 await call('PUT','/api/me/profile',{first:'Sara',last:'Nour',user:uS,vis:'Nur Freunde'},S.token);
 const items=o.noItems?[]:[['tee_white','tops','T-Shirts','White tee'],['hoodie','tops','Hoodies','Green hoodie'],['jeans','bottoms','Jeans','Light jeans'],['pants_grey','bottoms','Stoffhosen','Grey chinos'],['sneaker','shoes','Sneaker','White sneakers'],['boots','shoes','Stiefel','Black boots']];
 const ids={},no={};for(const [k,cat,sub,name] of items){const id='it'+k.replace(/_/g,'')+t;no[sub]=(no[sub]||0)+1;ids[k]=id;
  const r=await call('PUT','/api/me/items/'+id,{item:{id,cat,sub,name:o.itemNames?name:'',no:no[sub],img:IM[k],clean:false,at:Date.now()}},A.token);if(r.status!==200)throw new Error('item '+r.status+r.error)}
 const fit=o.noItems?{}:{tops:ids.tee_white,bottoms:ids.jeans,shoes:ids.sneaker};
 const cities=o.cities?JSON.stringify(o.cities):o.noCity?null:JSON.stringify({list:[{n:'Berlin',r:'Deutschland',lat:52.52,lon:13.40},{n:'Hamburg',r:'Deutschland',lat:53.55,lon:10.0}],sel:0});
 const dA={lg_prof:JSON.stringify(pA),lg_outfit:JSON.stringify(fit)};if(cities)dA.lg_cities=cities;
 if(o.aichat)dA.lg_aichats=JSON.stringify(o.aichat);
 let r=await call('PUT','/api/me/data',{data:dA},A.token);if(r.status!==200)throw new Error('data '+r.status);
 for(const [x,p] of [[L,pL],[J,pJ],[S,pS]])await call('PUT','/api/me/data',{data:{lg_prof:JSON.stringify(p),lg_cities:JSON.stringify({list:[{n:'Berlin',r:'Deutschland',lat:52.52,lon:13.40}],sel:0})}},x.token);
 if(!o.noFriends){
 await call('POST','/api/friends/request',{to:A.uid},L.token);await call('POST','/api/friends/accept',{from:L.uid},A.token);
 await call('POST','/api/friends/request',{to:J.uid},A.token);await call('POST','/api/friends/accept',{from:A.uid},J.token);
 await call('POST','/api/friends/request',{to:A.uid},S.token);
 const msgs=[[L,A,'Hey! Was ziehst du morgen zur Party an?'],[A,L,'Weiß noch nicht 😅 vielleicht den grünen Hoodie'],[L,A,'Passt perfekt zu deinen hellen Jeans!'],[A,L,'Stimmt, danke 🙏'],[L,A,'Schick mir ein Foto, wenn du fertig bist']];
 for(const [f,to,b] of msgs){await call('POST','/api/chat/'+to.uid,{kind:'text',body:b},f.token);await new Promise(r=>setTimeout(r,30))}
 await call('POST','/api/chat/'+A.uid,{kind:'text',body:'Bro, kommst du heute noch vorbei?'},J.token);
 await call('POST','/api/chat/'+J.uid,{kind:'text',body:'Ja, um 8'},A.token);
 await call('POST','/api/chat/'+A.uid,{kind:'text',body:'Perfekt, bis später'},J.token);
 if(!o.noStory){await call('POST','/api/flash',{media:IM.story,story:true,timer:5},L.token);
 if(o.ownStory)await call('POST','/api/flash',{media:IM.story2,story:true,timer:5},A.token);}
 }
 return {A,L,J,S,t,uA,uL,uJ,uS,ids};}
// Seite mit Konto öffnen: nur Token setzen, die App holt den Rest vom Server (srvStart → srvIn → reload)
async function loginPage(page,tok,url){url=url||B+'/';await page.goto(url);await page.evaluate(t=>{localStorage.clear();localStorage.setItem('lg_tok',JSON.stringify(t))},tok);
 await page.reload();await page.waitForFunction(()=>{try{return JSON.parse(localStorage.getItem('lg_prof')||'{}').session===true&&!!localStorage.getItem('lg_sync')}catch(e){return false}},null,{timeout:20000});
 await page.waitForLoadState('load');await page.waitForTimeout(2500)}
module.exports={seed,loginPage,call,B};
