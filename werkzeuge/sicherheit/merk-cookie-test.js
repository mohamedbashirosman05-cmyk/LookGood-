// Merk-Cookie: Sicherheitsprüfungen (gegen Server mit FORCE_HTTPS=1 auf 3111)
const B='http://localhost:3111',XFF='10.8.'+(Math.random()*250|0)+'.'+(Math.random()*250|0);let f=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)f++};
async function call(m,u,b,{tok,ck}={}){const h={'Content-Type':'application/json','X-Forwarded-For':XFF};if(tok)h.Authorization='Bearer '+tok;if(ck)h.Cookie=ck;
 const r=await fetch(B+u,{method:m,headers:h,body:b?JSON.stringify(b):undefined});let j={};try{j=await r.json()}catch(e){}j.status=r.status;j.sc=r.headers.get('set-cookie')||'';return j}
(async()=>{const e='rt'+Date.now()+'@t.de',pw='Sicher!123';
 const c=await call('POST','/api/auth/code',{method:'email',email:e});const s=await call('POST','/api/auth',{mode:'signup',method:'email',email:e,password:pw,code:c.dev,birth:'2000-05-05'});
 ok(s.status===200,'Konto erstellt');const sc=s.sc;ok(/HttpOnly/.test(sc)&&/SameSite=Strict/.test(sc)&&/Path=\/api\/auth/.test(sc)&&/Secure/.test(sc),'Cookie: HttpOnly, SameSite=Strict, Path=/api/auth, Secure → '+sc.replace(/lg_rt=[^;]+/,'lg_rt=…'));
 const ck=sc.split(';')[0];
 ok((await call('POST','/api/auth/restore',{})).status===401,'Restore ohne Cookie → 401');
 ok((await call('POST','/api/auth/restore',{},{ck:'lg_rt=AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'})).status===401,'Restore mit erfundenem Cookie → 401');
 ok((await call('POST','/api/auth/restore',{},{ck:"lg_rt=' or 1=1 --"})).status===401,'Restore mit SQL-Trick → 401');
 const r=await call('POST','/api/auth/restore',{},{ck});ok(r.status===200&&r.uid===s.uid&&r.token&&r.token!==s.token,'Restore mit echtem Cookie → neues Token, gleiches Konto');
 ok((await call('GET','/api/auth/restore')).status!==200,'Restore per GET geht nicht');
 // zweites Gerät
 const l2=await call('POST','/api/auth',{mode:'login',method:'email',email:e,password:pw});const ck2=l2.sc.split(';')[0];ok(ck2&&ck2!==ck,'zweites Gerät bekommt eigenes Cookie');
 // Passwort ändern auf Gerät 1 → Gerät 2 Cookie ungültig
 const pc=await call('PUT','/api/me/password',{old:pw,password:'Neues!456x'},{tok:r.token,ck});ok(pc.status===200,'Passwort geändert');
 ok((await call('POST','/api/auth/restore',{},{ck:ck2})).status===401,'nach Passwortänderung: anderes Gerät kann nicht still zurück');
 const ck1n=pc.sc.split(';')[0];console.log('pc.sc=',pc.sc.replace(/lg_rt=[^;]{8}/,'lg_rt=…'),pc.status);ok((await call('POST','/api/auth/restore',{},{ck:ck1n})).status===200,'dieses Gerät bleibt angemeldet');
 // Abmelden → Cookie ungültig
 const r2=await call('POST','/api/auth/restore',{},{ck:ck1n});const lo=await call('POST','/api/auth/logout',{},{tok:r2.token,ck:ck1n});ok(lo.status===200&&/Max-Age=0/.test(lo.sc),'Abmelden löscht Cookie');
 ok((await call('POST','/api/auth/restore',{},{ck:ck1n})).status===401,'nach Abmelden: altes Cookie geht nicht mehr');
 // Konto löschen
 const l3=await call('POST','/api/auth',{mode:'login',method:'email',email:e,password:'Neues!456x'});const ck3=l3.sc.split(';')[0];
 const d=await call('DELETE','/api/me',null,{tok:l3.token});ok(d.status===200,'Konto gelöscht');ok((await call('POST','/api/auth/restore',{},{ck:ck3})).status===401,'gelöschtes Konto: Cookie geht nicht mehr');
 console.log(f?f+' FEHLER':'ALLE OK')})();
