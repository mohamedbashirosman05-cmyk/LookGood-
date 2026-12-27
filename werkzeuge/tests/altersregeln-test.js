// Alters- und Kontaktregeln wie TikTok (27.12.2026): Server auf 3113 mit Test-Datenbank nötig (psql lookgood)
const B='http://localhost:3113';let f=0,n=0;const ok=(c,m)=>{n++;if(!c)f++;console.log((c?'PASS ':'FAIL ')+m)};
const ip=()=>'10.'+(Math.random()*250|0)+'.'+(Math.random()*250|0)+'.'+(Math.random()*250|0);
async function call(m,u,b,t,h){const r=await fetch(B+u,{method:m,headers:Object.assign({'Content-Type':'application/json','X-Forwarded-For':ip()},t?{Authorization:'Bearer '+t}:{},h||{}),body:b?JSON.stringify(b):undefined});let j={};try{j=await r.json()}catch(e){}j.status=r.status;j.ck=r.headers.get('set-cookie')||'';return j}
const born=(y,d)=>{const x=new Date();x.setUTCFullYear(x.getUTCFullYear()-y);x.setUTCDate(x.getUTCDate()+(d||0));return x.toISOString().slice(0,10)};
const R=Date.now().toString(36).slice(-6);let c=0;
async function mk(name,years){const ph='+4915'+String(100000000+Math.floor(Math.random()*8e8));const cd=await call('POST','/api/auth/code',{method:'phone',phone:ph});
 const a=await call('POST','/api/auth',{mode:'signup',method:'phone',phone:ph,code:cd.dev,birth:born(years,-30)});if(!a.token)throw Error('signup '+JSON.stringify(a));
 const u=(name+R+(c++)).toLowerCase();const p=await call('PUT','/api/me/profile',{first:name,last:'T',user:u,findable:true},a.token);if(p.status!==200)throw Error('prof '+JSON.stringify(p));
 const s=await call('GET','/api/inbox',null,a.token);return{name,t:a.token,u,age:years,id:null,ph}}
const setDm=(p,dm)=>call('PUT','/api/me/profile',{first:p.name,last:'T',user:p.u,findable:true,dm},p.t);
async function ids(L){for(const p of L){const o=L.find(x=>x!==p);const j=await call('GET','/api/users/by/'+p.u,null,o.t);p.id=(j.user||j).id;if(!p.id)throw Error('id '+JSON.stringify(j))}}
const msg=(a,b,x)=>call('POST','/api/chat/'+b.id,Object.assign({kind:'text',body:'hallo'},x||{}),a.t);
async function fr(a,b){const r=await call('POST','/api/friends/request',{to:b.id},a.t);const x=await call('POST','/api/friends/accept',{from:a.id},b.t);return r.status===200&&x.status===200}
(async()=>{
 // Registrierung
 const ph='+491519'+String(1000000+Math.floor(Math.random()*8e6));
 let cd=await call('POST','/api/auth/code',{method:'phone',phone:ph});
 let r=await call('POST','/api/auth',{mode:'signup',method:'phone',phone:ph,code:cd.dev});ok(r.status===400&&r.error==='age_required','Registrieren ohne Geburtsdatum geht nicht ('+r.error+')');
 r=await call('POST','/api/auth/age',{birth:born(12)});ok(r.status===403&&/lg_ag=1/.test(r.ck)&&/HttpOnly/.test(r.ck),'12 Jahre: abgelehnt + Gerät gemerkt');
 const ck={Cookie:'lg_ag=1'};
 r=await call('POST','/api/auth/age',{birth:born(20)},null,ck);ok(r.status===403,'gleich danach mit 20 Jahren: weiter abgelehnt');
 r=await call('POST','/api/auth',{mode:'signup',method:'phone',phone:ph,code:cd.dev,birth:born(20)},null,ck);ok(r.status===403,'auch direkt am Server vorbei an der App: abgelehnt');
 r=await call('POST','/api/auth/age',{birth:born(13,1)});ok(r.status===403,'13. Geburtstag erst morgen: abgelehnt');
 r=await call('POST','/api/auth/age',{birth:born(13)});ok(r.status===200,'heute 13 geworden: ok');
 for(const b of ['2030-01-01','1850-01-01','2010-02-31','abc','']){r=await call('POST','/api/auth/age',{birth:b});ok(r.status===400,'Unsinn-Datum "'+b+'" abgelehnt')}
 const A13=await mk('Kid',13),B13=await mk('Kai',13),A15=await mk('Lea',15),A16=await mk('Tim',16),B16=await mk('Mia',16),A17=await mk('Jon',17),A18=await mk('Eva',18),A30=await mk('Max',30),B30=await mk('Ole',30);
 const L=[A13,B13,A15,A16,B16,A17,A18,A30,B30];await ids(L);
 // mit Anmelde-Cookie kann ein bestehendes Konto trotzdem hinein
 {const c2=await call('POST','/api/auth/code',{method:'phone',phone:A30.ph});const l=await call('POST','/api/auth',{mode:'login',method:'phone',phone:A30.ph,code:c2.dev},null,ck);ok(l.status===200,'bestehendes Konto kann sich trotz Sperre anmelden')}
 // Fremde: nur 18+ <-> 18+
 let bad=[];for(const a of L)for(const b of L){if(a===b)continue;const m=await msg(a,b);const want=a.age>=18&&b.age>=18;if((m.status===200)!==want)bad.push(a.age+'>'+b.age+':'+m.status+m.error)}
 ok(!bad.length,'Fremde: nur 18+ mit 18+ (72 Paare) '+bad.join(' '));
 // Folgen geht in jedem Alter
 bad=[];for(let i=0;i<L.length;i++)for(let k=i+1;k<L.length;k++){if(!(await fr(L[i],L[k])))bad.push(L[i].age+'-'+L[k].age)}
 ok(!bad.length,'Freund werden geht in jedem Alter (36 Paare, auch 30 mit 13) '+bad.join(' '));
 // Freunde, Grundeinstellung
 bad=[];for(const a of L)for(const b of L){if(a===b)continue;const m=await msg(a,b);const want=a.age>=16&&b.age>=16;if((m.status===200)!==want)bad.push(a.age+'>'+b.age+':'+m.status+m.error)}
 ok(!bad.length,'Freunde ab 16 schreiben sich sofort, ohne etwas einzuschalten; 13–15 nie '+bad.join(' '));
 // 16/17 schalten aus
 for(const p of [A16,B16,A17])await setDm(p,'none');
 bad=[];for(const a of L)for(const b of L){if(a===b)continue;const m=await msg(a,b);const want=a.age>=18&&b.age>=18;if((m.status===200)!==want)bad.push(a.age+'>'+b.age+':'+m.status+m.error)}
 ok(!bad.length,'16/17 haben selbst ausgeschaltet: dann schreibt ihnen niemand '+bad.join(' '));for(const p of [A16,B16,A17])await setDm(p,'friends');
 // genau am 16. Geburtstag geht es von selbst an, einen Tag vorher noch nicht
 {const {execSync}=require('child_process');const db=(p,b)=>execSync(`PGPASSWORD=lgtest psql -h localhost -U lg lookgood -qc "update users set birth='${b}' where id='${p.id}'"`);
  db(A15,born(16,1));r=await msg(A15,A30);const e1=r.error;r=await call('GET','/api/inbox',null,A15.t);const d1=r.me.dm;db(A15,born(16));const m2=await msg(A15,A30),m3=await msg(A30,A15);r=await call('GET','/api/inbox',null,A15.t);
  ok(e1==='me_young'&&d1==='young','einen Tag vor dem 16. Geburtstag: noch keine Nachrichten');ok(m2.status===200&&m3.status===200&&r.me.dm==='friends','am 16. Geburtstag: automatisch an, ohne Knopf');db(A15,born(15,-30))}
 // Tricks
 await setDm(A13,'all');r=await msg(A13,A30);ok(r.status===403&&r.error==='me_young','13 stellt „Alle“ ein: hilft nicht ('+r.error+')');
 await setDm(A16,'all');r=await call('GET','/api/inbox',null,A16.t);ok(r.me.dm==='friends','16 stellt „Alle“ ein: bleibt bei nur Freunde ('+r.me.dm+')');await setDm(A16,'friends');
 r=await call('PUT','/api/me/profile',{first:'Kid',last:'T',user:A13.u,birth:born(25)},A13.t);ok(r.birth===born(13,-30),'Geburtsdatum später ändern: bleibt '+r.birth);
 r=await call('PUT','/api/me/data',{data:{lg_prof:JSON.stringify({birth:born(25)})},ver:0},A13.t);r=await msg(A13,A30);ok(r.status===403,'Datum in den App-Daten fälschen: hilft nicht');
 r=await call('POST','/api/flash',{to:[A30.id],story:false,media:'data:image/jpeg;base64,/9j/4AAQSkZJRg=='},A13.t);const ib=await call('GET','/api/inbox',null,A30.t);const k=ib.friends.find(x=>x.id===A13.id);ok(k&&k.canMsg===false&&!k.lm&&!k.newFlash,'alter Weg (Flash) an der Regel vorbei: kommt nicht an');
 r=await call('GET','/api/chat/'+A13.id,null,A30.t);ok(r.status===403&&r.error==='other_off','30 öffnet Chat mit 13: '+r.error+' (Alter wird nicht verraten)');
 r=await call('GET','/api/users/'+A13.id+'/profile',null,A30.t);ok(r.status===200&&!r.canMsg&&!JSON.stringify(r).includes('birth')&&!/young/.test(JSON.stringify(r)),'Profil verrät das Alter nicht');
 // 18+ Einstellungen
 await setDm(A30,'none');r=await msg(B30,A30);ok(r.status===403&&r.error==='other_off','18+ „Niemand“: auch Freunde nicht');
 const F=await mk('Fremd',25),G=await mk('Fred',28);await ids([F,G]);await setDm(G,'friends');r=await msg(F,G);ok(r.status===403,'18+ „Freunde“: Fremde nicht ('+r.error+')');await setDm(G,'all');r=await msg(F,G);ok(r.status===200,'18+ „Alle“: Fremde → Anfrage');
 let gi=await call('GET','/api/inbox',null,G.t);ok((gi.msgReqs||gi.mreqs||gi.reqs||[]).length===1||JSON.stringify(gi).includes(F.id),'landet bei den Anfragen');
 // Storys: Freund 13 sieht Story des Bruders (30)
 await setDm(A30,'all');
 const jpg='data:image/jpeg;base64,'+require('fs').readFileSync(__dirname+'/../../docs/vorschau/tiktok-regeln-27dez/1-anmelden.jpg').toString('base64');
 r=await call('POST','/api/flash',{to:[],story:true,media:jpg,timer:5},A30.t);const st=await call('GET','/api/stories/'+A30.id,null,A13.t);ok(st.status===200&&st.items.length===1&&st.canReply===false,'13 sieht die Story des großen Bruders, kann aber nicht antworten ('+st.status+')');
 r=await call('POST','/api/stories/item/'+st.items[0].id+'/like',{on:true},A13.t);ok(r.status===200,'Herz auf die Story geht');
 // Vorschläge
 const M=await mk('Mitte',30),K1=await mk('Kind',14),K2=await mk('Kind',14),E=await mk('Erw',40);await ids([M,K1,K2,E]);await fr(M,K1);await fr(M,K2);await fr(M,E);
 const sg=async p=>((await call('GET','/api/users/suggest',null,p.t)).users||[]).map(x=>x.id);
 ok(!(await sg(E)).includes(K1.id)&&!(await sg(K2)).includes(K1.id),'Vorschläge: Kind zuerst nirgends');
 await call('PUT','/api/me/profile',{first:'Kind',last:'T',user:K1.u,sug:true},K1.t);ok((await sg(K2)).includes(K1.id)&&!(await sg(E)).includes(K1.id),'eingeschaltet: nur anderen unter 18, nie Erwachsenen');
 ok((await sg(K1)).includes(E.id),'Erwachsene werden wie bisher vorgeschlagen');
 // Bio-Hinweis
 await call('PUT','/api/me/profile',{first:'Kind',last:'T',user:K2.u,bio:'hey ich bin 11 und mag Mode'},K2.t);await call('PUT','/api/me/profile',{first:'Mitte',last:'T',user:M.u,bio:'ich bin 11 cm groß, born 1990'},M.t);
 const {execSync}=require('child_process');const fl=execSync(`PGPASSWORD=lgtest psql -h localhost -U lg lookgood -tAc "select uid,why from age_flags where uid in ('${K2.id}','${M.id}')"`).toString().trim();ok(fl.startsWith(K2.id)&&!fl.includes(M.id),'„ich bin 11“ wird vorgemerkt, Harmloses nicht: '+fl);
 console.log(f?'FEHLER: '+f+' von '+n:'ALLES OK ('+n+')');
})().catch(e=>{console.error('ABBRUCH',e);process.exit(1)});
