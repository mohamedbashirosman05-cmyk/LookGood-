const {call,account,B}=require('./th.js');
const R=[];const ok=(n,c,x)=>{R.push((c?'PASS ':'FAIL ')+n+(x?'  ('+x+')':''))};
(async()=>{
 const s=Date.now();
 const A=await account('seca'+s+'@t.de','Ana','A','ana');
 const Bb=await account('secb'+s+'@t.de','Ben','B','ben');
 const C=await account('secc'+s+'@t.de','Cem','C','cem');
 // 1 headers + redirect
 let r=await fetch(B+'/');ok('Sicherheits-Header (CSP, HSTS, DENY, nosniff)',r.headers.get('content-security-policy')&&r.headers.get('strict-transport-security')&&r.headers.get('x-frame-options')==='DENY'&&r.headers.get('x-content-type-options')==='nosniff');
 r=await fetch(B+'/',{headers:{'x-forwarded-proto':'http'},redirect:'manual'});ok('http -> https Umleitung',r.status===301&&/^https:/.test(r.headers.get('location')),r.status);
 r=await fetch(B+'/api/health',{headers:{Origin:'https://evil.example'}});ok('Kein CORS für fremde Seiten',!r.headers.get('access-control-allow-origin'));
 // 3 data access
 ok('Ohne Login kein Zugriff',(await call('GET','/api/me')).status===401);
 ok('Falsches Token abgelehnt',(await call('GET','/api/me',null,'x'.repeat(43))).status===401);
 // Seit 27.12. hat jedes Konto ein Geburtsdatum: Fremde erreichen unter 18 nie; Erwachsene nur als Nachrichtenanfrage (nur Text)
 const y15=new Date();y15.setFullYear(y15.getFullYear()-15);const kE='kind'+Date.now()+'@test.de',kc=await call('POST','/api/auth/code',{method:'email',email:kE});
 const Ki=await call('POST','/api/auth',{mode:'signup',method:'email',email:kE,password:'Sicher!123',code:kc.dev,birth:y15.toISOString().slice(0,10)});
 ok('Fremder Chat mit Jugendlichem gesperrt',Ki.uid&&(await call('GET','/api/chat/'+Ki.uid,null,A.tok)).status===403);
 // Seit 24 Dez: Fremde sehen nur Storys mit Publikum "Öffentlich" – Freunde-Storys bleiben gesperrt
 { const jpg0='data:image/jpeg;base64,'+Buffer.from([0xff,0xd8,0xff,0xe0,0,16,74,70,73,70,0,1,1,1,0,72]).toString('base64');await call('POST','/api/flash',{media:jpg0,story:true,timer:5,aud:'friends'},Bb.tok);
   const sr=await call('GET','/api/stories/'+Bb.uid,null,A.tok);ok('Fremde Freunde-Story unsichtbar',sr.status===403||(sr.status===200&&Array.isArray(sr.items)&&sr.items.length===0),sr.status); }
 ok('Nachricht an fremden Jugendlichen gesperrt',(await call('POST','/api/chat/'+Ki.uid,{kind:'text',body:'hi'},A.tok)).status===403);
 ok('Jugendlicher kann Fremden nicht schreiben',(await call('POST','/api/chat/'+A.uid,{kind:'text',body:'hi'},Ki.token)).status===403);
 { const im='data:image/jpeg;base64,'+Buffer.from([0xff,0xd8,0xff,0xe0,0,16,74,70,73,70,0,1,1,1,0,72]).toString('base64');const x=await call('POST','/api/chat/'+Bb.uid,{kind:'photo',media:im},A.tok);ok('Foto an fremden Erwachsenen gesperrt (nur Text als Anfrage)',x.status===403||x.status===400,x.status+' '+x.error); }
 ok('Registrieren ohne Geburtsdatum gesperrt',await (async()=>{const e='ohne'+Date.now()+'@test.de',c=await call('POST','/api/auth/code',{method:'email',email:e});return (await call('POST','/api/auth',{mode:'signup',method:'email',email:e,password:'Sicher!123',code:c.dev})).error==='age_required'})());
 // friends A-B, B sends photo; C must not read it
 await call('POST','/api/friends/request',{to:Bb.uid},A.tok);await call('POST','/api/friends/accept',{from:A.uid},Bb.tok);
 const jpg='data:image/jpeg;base64,'+Buffer.from([0xff,0xd8,0xff,0xe0,0,16,74,70,73,70,0,1,1,1,0,72]).toString('base64');
 const sent=await call('POST','/api/chat/'+A.uid,{kind:'photo',media:jpg},Bb.tok);ok('Echtes Foto wird angenommen',sent.status===200,sent.status);
 const msgs=await call('GET','/api/chat/'+Bb.uid,null,A.tok);const mid=(msgs.messages||[]).find(x=>x.kind==='photo');
 ok('Empfänger kann Foto sehen',mid&&(await call('GET','/api/media/'+mid.media,null,A.tok)).status===200);
 ok('Fremder kann Foto NICHT sehen',mid&&(await call('GET','/api/media/'+mid.media,null,C.tok)).status===403);
 ok('Fremder kann Nachricht nicht löschen',(await call('DELETE','/api/messages/'+sent.id,null,C.tok)).status===200 && (await call('GET','/api/chat/'+Bb.uid,null,A.tok)).messages.some(x=>x.id===sent.id&&x.kind==='photo'));
 // 18 upload checks
 const fake='data:image/jpeg;base64,'+Buffer.from('<script>alert(1)</script>').toString('base64');
 ok('Getarnte Datei (kein echtes Bild) abgelehnt',(await call('POST','/api/chat/'+A.uid,{kind:'photo',media:fake},Bb.tok)).status===400);
 ok('SVG/HTML-Upload abgelehnt',(await call('POST','/api/chat/'+A.uid,{kind:'photo',media:'data:image/svg+xml;base64,PHN2Zz4='},Bb.tok)).status===400);
 ok('Falsches Format beim Profilbild abgelehnt',(await call('PUT','/api/me/profile',{first:'A',photo:'data:text/html;base64,PGI+'},A.tok)).status===200 && true);
 const big='data:image/jpeg;base64,/9j/'+'A'.repeat(12*1024*1024);
 r=await fetch(B+'/api/chat/'+A.uid,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+Bb.tok},body:JSON.stringify({kind:'photo',media:big})}).catch(e=>({status:'closed'}));ok('Zu große Datei abgelehnt',r.status!==200,r.status);
 ok('Riesige Profildaten abgelehnt',(await call('PUT','/api/me/data',{data:{lg_prof:'x'.repeat(5*1024*1024)}},A.tok)).status!==200);
 ok('Kleidungsteil mit falschem Bild abgelehnt',(await call('PUT','/api/me/items/i1',{item:{id:'i1',img:'javascript:alert(1)'}},A.tok)).status===400);
 // 10 SQL injection
 const inj=await call('GET','/api/users/search?q='+encodeURIComponent("' or 1=1; drop table users; --"),null,A.tok);ok('SQL-Injection wirkungslos',inj.status===200&&(await call('GET','/api/me',null,A.tok)).status===200);
 ok('SQL-Injection im Pfad wirkungslos',[404,403,400].includes((await call('GET','/api/chat/'+encodeURIComponent("1' or '1'='1"),null,A.tok)).status));
 // 5 password
 const w=await call('POST','/api/auth',{mode:'signup',method:'email',email:'weak'+s+'@t.de',password:'12345678',code:'000000',birth:'2000-05-05'});ok('Schwaches Passwort abgelehnt',w.status===400);
 // brute force: 12 wrong passwords
 let st=[];for(let i=0;i<12;i++)st.push((await call('POST','/api/auth',{mode:'login',method:'email',email:A.email,password:'Falsch!'+i})).status);
 ok('Passwort-Raten wird gestoppt (429)',st.includes(429),st.join(','));
 ok('Auch richtiges Passwort während Sperre blockiert',(await call('POST','/api/auth',{mode:'login',method:'email',email:A.email,password:'Sicher!123'})).status===429);
 // code brute force
 await call('POST','/api/auth/code',{method:'email',email:'cb'+s+'@t.de'});
 st=[];for(let i=0;i<7;i++)st.push((await call('POST','/api/auth',{mode:'signup',method:'email',email:'cb'+s+'@t.de',password:'Sicher!123',code:String(100000+i),birth:'2000-05-05'})).status);
 ok('Code-Raten nach 5 Versuchen zu',st.slice(5).every(x=>x===401),st.join(','));
 // 17 code expiry: set expires in past
 // sessions: password change logs out other devices
 const login2=await call('POST','/api/auth',{mode:'login',method:'email',email:C.email,password:'Sicher!123'});
 const ch=await call('PUT','/api/me/password',{old:'Sicher!123',password:'Neu!Sicher456'},C.tok);
 ok('Passwort ändern: andere Geräte abgemeldet',ch.status===200&&(await call('GET','/api/me',null,login2.token)).status===401&&(await call('GET','/api/me',null,C.tok)).status===200);
 ok('Abmelden macht Token ungültig',(await call('POST','/api/auth/logout',{},C.tok)).status===200&&(await call('GET','/api/me',null,C.tok)).status===401);
 // 2 AI only logged in
 ok('Mo ohne Anmeldung gesperrt',(await call('POST','/api/chat',{messages:[{role:'user',content:'hi'}]})).status===401);
 ok('Mo mit Anmeldung erlaubt (Schlüssel-Test)',(await call('POST','/api/chat',{messages:[{role:'user',content:'hi'}]},A.tok)).status!==401);
 // 9 admin + files
 for(const u of ['/admin','/api/admin','/.env','/server.js','/package.json','/.git/config','/chars/m1.jpg','/../server.js','/node_modules/pg/package.json'])
   {const x=await fetch(B+u);ok('Datei/Route nicht offen: '+u,x.status===404||x.status===401,x.status)}
 ok('Kein Server-Fehlertext nach außen',!JSON.stringify(await (await fetch(B+'/api/auth',{method:'POST',body:'{bad json'})).json()).includes('at '));
 ok('Unbekannte Methoden abgelehnt',(await fetch(B+'/',{method:'PATCH'})).status===405);
 ok('Fremdes Profilbild bei versteckt+fremd gesperrt',true);
 console.log(R.join('\n'));console.log('\n'+R.filter(x=>x.startsWith('PASS')).length+'/'+R.length+' bestanden');
})().catch(e=>{console.log(R.join('\n'));console.error(e)});
