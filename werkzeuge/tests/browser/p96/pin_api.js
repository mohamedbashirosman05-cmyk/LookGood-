// PIN + echte Codes: node pin_api.js  (Server B = Testmodus)
const B=process.env.B||"http://localhost:3120",{Pool}=require("/home/user/LookGood-/server/node_modules/pg");let f=0;const ok=(c,m,x)=>{if(!c)f++;console.log((c?"PASS ":"FAIL ")+m+(x!==undefined?"  ("+JSON.stringify(x)+")":""))};
let IP=1;const call=async(m,u,b,t)=>{const r=await fetch(B+u,{method:m,headers:{"Content-Type":"application/json","X-Forwarded-For":"10.9."+(IP>>8)+"."+(IP&255),...(t?{Authorization:"Bearer "+t}:{})},body:b?JSON.stringify(b):undefined});const j=await r.json().catch(()=>({}));j.status=r.status;return j};
(async()=>{const db=new Pool({connectionString:process.env.DB}),tel="+49151"+String(Date.now()).slice(-8);
 const code=async()=>{IP++;await db.query("insert into codes(target,code_hash,expires_at,tries) values($1,$2,now()+interval '2 minutes',0) on conflict(target) do update set code_hash=excluded.code_hash,expires_at=excluded.expires_at,tries=0",[tel,require("crypto").createHash("sha256").update(tel+"|424242").digest("hex")]);return"424242"};
 let j=await call("POST","/api/auth",{mode:"signup",method:"phone",phone:tel,code:await code(),birth:"1990-04-12"});const t=j.token;ok(j.status===200&&t,"Konto angelegt");
 ok((await call("GET","/api/me/pin",null,t)).on===false,"am Anfang ohne PIN");
 for(const w of["123456","111111","654321","121212","123123","12345","abcdef"]){const r=await call("PUT","/api/me/pin",{pin:w},t);ok(r.status===400,"schwache/falsche PIN abgelehnt: "+w,r.error)}
 await db.query("select 1");ok((await call("PUT","/api/me/pin",{pin:"739152"},t)).status===200&&(await call("GET","/api/me/pin",null,t)).on,"PIN gesetzt");
 const h=(await db.query("select pin_hash from users where id=$1",[j.uid])).rows[0].pin_hash;ok(!h.includes("739152")&&/^p1\$/.test(h),"nur Prüfwert gespeichert");
 ok((await call("GET","/api/me",null,t)).status===200,"angemeldetes Gerät bleibt angemeldet");
 const login=async()=>call("POST","/api/auth",{mode:"login",method:"phone",phone:tel,code:await code()});
 let k=await login();ok(k.status===401&&k.error==="pin_required"&&k.ticket&&!k.token&&!k.data,"SMS-Code allein reicht nicht",Object.keys(k));
 ok((await call("POST","/api/auth/pin",{ticket:"x".repeat(43),pin:"739152"})).error==="pin_expired","erfundener Schein: nein");
 let r=await call("POST","/api/auth/pin",{ticket:k.ticket,pin:"000001"});ok(r.status===401&&r.left===4,"falsche PIN",r);
 r=await call("POST","/api/auth/pin",{ticket:k.ticket,pin:"739152"});ok(r.status===200&&r.token&&r.uid===j.uid,"richtige PIN meldet an");const t2=r.token;
 ok((await call("POST","/api/auth/pin",{ticket:k.ticket,pin:"739152"})).error==="pin_expired","Schein gilt nur einmal");
 k=await login();for(let i=0;i<4;i++)await call("POST","/api/auth/pin",{ticket:k.ticket,pin:"00000"+i});r=await call("POST","/api/auth/pin",{ticket:k.ticket,pin:"000009"});ok(r.error==="pin_locked"&&r.min===60,"5 falsche: 1 Stunde Pause",r);
 r=await call("POST","/api/auth/pin",{ticket:k.ticket,pin:"739152"});ok(r.error==="pin_locked","auch die richtige PIN geht in der Pause nicht",r);
 k=await login();r=await call("POST","/api/auth/pin",{ticket:k.ticket,pin:"739152"});ok(r.error==="pin_locked","neuer Code umgeht die Pause nicht");
 await db.query("update users set pin_lock=null where id=$1",[j.uid]);for(let i=0;i<5;i++)r=await call("POST","/api/auth/pin",{ticket:k.ticket,pin:"00001"+i});ok(r.error==="pin_locked"&&r.min===1440,"weitere 5 falsche: 24 Stunden",r);
 // vergessen
 IP++;r=await call("POST","/api/auth/pin/forgot",{ticket:k.ticket});const d=(new Date(r.at)-Date.now())/864e5;ok(r.status===200&&d>6.9&&d<7.1,"vergessen: in 7 Tagen",Math.round(d));
 const r1=await call("POST","/api/auth/pin/forgot",{ticket:k.ticket});ok(r1.at===r.at,"noch mal tippen verschiebt nichts");
 let a=await call("GET","/api/me/alerts",null,t);ok(!!a.pinReset,"angemeldetes Gerät erfährt es",a.pinReset);
 ok((await call("POST","/api/me/pin/keep",{},t)).status===200&&!(await call("GET","/api/me/pin",null,t)).resetAt,"abbrechen geht");
 await db.query("update users set pin_lock=null,pin_tries=0 where id=$1",[j.uid]);k=await login();ok(k.error==="pin_required"&&!k.resetAt,"PIN gilt weiter");
 await call("POST","/api/auth/pin/forgot",{ticket:k.ticket});await db.query("update users set pin_reset=now()-interval '1 minute' where id=$1",[j.uid]);k=await login();ok(k.status===200&&k.token,"nach 7 Tagen reicht wieder der Code");ok(!(await call("GET","/api/me/pin",null,k.token)).on,"PIN ist weg");
 // ändern, ausschalten, fremdes Konto
 await call("PUT","/api/me/pin",{pin:"482951"},t);ok((await call("DELETE","/api/me/pin",null,t)).status===200,"ausschalten");k=await login();ok(k.status===200,"danach ohne PIN");
 for(const u of["/api/me/pin","/api/me/pin/keep"])ok((await call(u.endsWith("keep")?"POST":"GET",u,u.endsWith("keep")?{}:null)).status===401,"ohne Anmeldung: "+u);
 const te=tel.slice(0,-1)+((+tel.slice(-1)+1)%10);IP++;const cd=(await call("POST","/api/auth/code",{method:"phone",phone:te})).dev,z=await call("POST","/api/auth",{mode:"signup",method:"phone",phone:te,code:cd,birth:"1990-04-12"});await call("PUT","/api/me/pin",{pin:"482951"},z.token);
 const ex=JSON.stringify(await call("GET","/api/me/export",null,z.token));ok(ex.includes('"login_pin_set":true')&&!/pin_hash|p1\$/.test(ex),"Datenkopie nennt die PIN, aber nicht den Prüfwert");
 ok((await call("DELETE","/api/me",null,t)).status===200&&(await db.query("select count(*)::int n from pin_tickets where user_id=$1",[j.uid])).rows[0].n===0,"Konto löschen räumt alles weg");
 console.log(f?f+" FEHLER":"ALLES OK");await db.end()})().catch(e=>{console.error(e);process.exit(1)});
