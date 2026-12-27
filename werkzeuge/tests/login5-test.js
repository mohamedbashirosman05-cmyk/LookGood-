// Login 5 Test: Apple-Knopf, Telefon wie WhatsApp, alles kommt zurück, angemeldet bleiben, Abmelden
const {chromium}=require('playwright');const O=(process.env.OUT||'/tmp')+'/';const B=process.argv[2]||'http://localhost:3113';
const UA={win:'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
 iphone:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
 insta:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 350.0.0.0 (iPhone15,2; iOS 18_1; de_DE)'};
let fails=0;const ok=(c,m)=>{console.log((c?'OK   ':'FAIL ')+m);if(!c)fails++};
const vis=(p,sel)=>p.evaluate(s=>{const e=document.querySelector(s);return !!e&&!e.classList.contains('hidden')&&!!e.offsetParent},sel);
const txt=(p,sel)=>p.evaluate(s=>{const e=document.querySelector(s);return e?e.innerText.replace(/\s+/g,' ').trim():''},sel);
async function phone(ctx,nm){const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('JS '+e.message));
 p.on('console',m=>{if(m.type()==='error'&&!/status of (4|502)/.test(m.text()))errs.push(m.text().slice(0,200))});
 p.dev=null;p.on('response',async r=>{if(r.url().endsWith('/api/auth/code')){try{p.dev=(await r.json()).dev}catch(e){}}});p.errs=errs;p.nm=nm;return p}
// seit 27.12.: beim Registrieren kommt zuerst das Geburtsdatum
async function born(p,v){await p.evaluate(v=>{const i=document.getElementById('agB');i.value=v;i.dispatchEvent(new Event('change'))},v||'1999-04-04');await p.click('#agGo');await p.waitForTimeout(700)}
async function boot(p){await p.goto(B+'/');await p.waitForTimeout(3600)}
async function typeCode(p){for(let i=0;i<30&&!p.dev;i++)await p.waitForTimeout(150);await p.click('#otp input');await p.keyboard.type(p.dev);await p.waitForTimeout(300)}
async function waitApp(p){for(let i=0;i<40;i++){await p.waitForTimeout(400);try{if(await p.evaluate(()=>!document.getElementById('app').classList.contains('hidden')))return true}catch(e){}}return false}
(async()=>{const b=await chromium.launch();const num='15'+String(Date.now()).slice(-9);
 // ---------- 1) Login-Seite: Apple-Logo, kein Face ID ----------
 for(const nm of ['win','iphone']){const ctx=await b.newContext({viewport:{width:390,height:844},userAgent:UA[nm],hasTouch:true});const p=await phone(ctx,nm);await boot(p);
  await p.click('#wSign');await p.waitForTimeout(500);await born(p);
  const t=await txt(p,'#bApple');ok(/Apple/.test(t)&&!/Face|Hello|Finger|Passkey/.test(t),nm+': Apple-Knopf = "'+t+'"');
  ok(await p.evaluate(()=>!!document.querySelector('#iApple svg.al')),nm+': Apple-Logo im Knopf');
  await p.screenshot({path:O+nm+'_signup.png'});
  await p.click('#bApple');await p.waitForTimeout(500);ok(/eingerichtet|being set up/.test(await txt(p,'#opanel')),nm+': Apple ohne Entwicklerkonto → ehrlicher Hinweis');
  await p.screenshot({path:O+nm+'_apple_sheet.png'});await p.click('#opanel .link');await p.waitForTimeout(300);
  await p.click('#swMode');await p.waitForTimeout(400);ok(!(await vis(p,'#bPk')),nm+': Login-Seite ohne Face-ID-Link');await p.screenshot({path:O+nm+'_login.png'});
  ok(p.errs.length===0,nm+': keine JS-Fehler '+p.errs.join(' | '));await ctx.close()}
 // ---------- 2) Handy A: Registrieren mit Nummer ----------
 const A=await b.newContext({viewport:{width:390,height:844},userAgent:UA.iphone,hasTouch:true});const pa=await phone(A,'A');await boot(pa);
 await pa.click('#wSign');await pa.waitForTimeout(400);await born(pa);await pa.fill('#tel','0'+num);await pa.waitForTimeout(200);
 ok(!(await pa.$eval('#pgo',e=>e.disabled)),'A: Weiter aktiv bei gültiger Nummer');await pa.click('#pgo');await pa.waitForTimeout(900);
 ok(await vis(pa,'#ac'),'A: Code-Seite');ok(/Falsche Nummer|Wrong number/.test(await txt(pa,'#cWrong')),'A: "Falsche Nummer?" da');await pa.screenshot({path:O+'A_code.png'});
 await typeCode(pa);await pa.waitForTimeout(2500);
 // Onboarding
 for(let i=0;i<20&&!(await vis(pa,'#onb'));i++)await pa.waitForTimeout(300);
 ok(await vis(pa,'#onb'),'A: Onboarding nach Code');
 await pa.fill('#oFirst','Mohamed');await pa.fill('#oLast','Test');await pa.click('#onext');await pa.waitForTimeout(400);
 const un='mo'+String(Date.now()).slice(-7);await pa.fill('#oUser',un);await pa.waitForTimeout(1200);await pa.click('#onext');await pa.waitForTimeout(1500);
 ok(!(await vis(pa,'#oBirthF')),'A: Kennenlernen fragt das Datum nicht noch mal');await pa.click('#oGender [data-v="Männlich"]');await pa.click('#onext');
 // seit v4: Onboarding hat danach noch Aussehen, Stadt, Figur (+ Mitteilungen) – alle mit „Überspringen“
 for(let i=0;i<6;i++){await pa.waitForTimeout(500);if(await vis(pa,'#oskip'))await pa.click('#oskip');else break}
 ok(await waitApp(pa),'A: Home nach Onboarding');
 // Zustand setzen: Stadt, Charakter, Outfit + warten bis hochgeladen
 const uidA=await pa.evaluate(()=>{const p=JSON.parse(localStorage.lg_prof);p.char='m3';localStorage.lg_prof=JSON.stringify(p);localStorage.lg_cities=JSON.stringify([{name:'Frankfurt am Main',lat:50.11,lon:8.68}]);localStorage.lg_outfit=JSON.stringify({tops:'it1'});return p.uid});
 await pa.waitForTimeout(4500);
 // ---------- 3) Handy B: "Konto erstellen" mit derselben Nummer → schon genutzt → Anmelden → dasselbe Konto ----------
 const Bc=await b.newContext({viewport:{width:390,height:844},userAgent:UA.win,hasTouch:true});const pb=await phone(Bc,'B');await boot(pb);
 await pb.click('#wSign');await pb.waitForTimeout(400);await born(pb);await pb.fill('#tel','+49 '+num);await pb.waitForTimeout(200);
 ok(await pb.$eval('#cc',e=>e.value)==='+49'&&await pb.$eval('#tel',e=>e.value)===num,'B: eingefügte +49-Nummer → Land erkannt');
 await pb.click('#pgo');await pb.waitForTimeout(900);const used=await txt(pb,'#opanel');ok(/schon genutzt|already in use/.test(used),'B: "Diese Nummer wird schon genutzt" – '+used.slice(0,90));
 await pb.screenshot({path:O+'B_used.png'});
 await pb.click('#opanel .btn.primary');await pb.waitForTimeout(1000);ok(await vis(pb,'#ac'),'B: direkt Code zum Anmelden');
 await typeCode(pb);ok(await waitApp(pb),'B: angemeldet');await pb.waitForTimeout(1500);
 const st=await pb.evaluate(()=>{const p=JSON.parse(localStorage.lg_prof||'{}');return {uid:p.uid,user:p.user,char:p.char,city:(JSON.parse(localStorage.lg_cities||'[]')[0]||{}).name,outfit:localStorage.lg_outfit,name:p.name}});
 ok(st.uid===uidA,'B: dasselbe Konto (uid)');ok(st.user===un,'B: Benutzername zurück @'+st.user);ok(st.char==='m3','B: Charakter zurück');ok(st.city==='Frankfurt am Main','B: Stadt zurück');ok(/it1/.test(st.outfit||''),'B: Outfit zurück');ok(st.name==='Mohamed','B: Name zurück');
 await pb.screenshot({path:O+'B_home.png'});
 // ---------- 4) Angemeldet bleiben: Safari löscht den Website-Speicher (Cookies bleiben) ----------
 await pb.evaluate(()=>{localStorage.clear();return new Promise(r=>{const q=indexedDB.deleteDatabase('lookgood_vault');q.onsuccess=q.onerror=q.onblocked=()=>r()})});
 await pb.reload();ok(await waitApp(pb),'B: nach gelöschtem Speicher wieder angemeldet (ohne Login)');await pb.waitForTimeout(800);
 const st2=await pb.evaluate(()=>{const p=JSON.parse(localStorage.lg_prof||'{}');return {uid:p.uid,char:p.char,city:(JSON.parse(localStorage.lg_cities||'[]')[0]||{}).name}});
 ok(st2.uid===uidA&&st2.char==='m3'&&st2.city==='Frankfurt am Main','B: alles wieder da nach Speicher-Löschung');
 // nur das Token fehlt
 await pb.evaluate(()=>localStorage.removeItem('lg_tok'));await pb.reload();ok(await waitApp(pb),'B: ohne Token weiter angemeldet');await pb.waitForTimeout(1500);
 ok(await pb.evaluate(()=>!!localStorage.lg_tok),'B: neues Token geholt');
 // App zu, Tage später wieder auf (neue Seite im selben Browser)
 const pb2=await Bc.newPage();await pb2.goto(B+'/');ok(await waitApp(pb2),'B: neue Seite = direkt Home');await pb2.close();
 // ---------- 5) Abmelden → bleibt abgemeldet ----------
 await pb.evaluate(()=>srvOut&&0).catch(()=>{});
 const logged=await pb.evaluate(async()=>{const r=await fetch('/api/auth/logout',{method:'POST',headers:{Authorization:'Bearer '+JSON.parse(localStorage.lg_tok)}});return r.status});
 await pb.evaluate(()=>{localStorage.clear()});await pb.reload();await pb.waitForTimeout(4500);
 ok(await vis(pb,'#welcome')&&!(await vis(pb,'#app')),'B: nach Abmelden bleibt Willkommen (kein stilles Wieder-Anmelden) '+logged);
 // ---------- 6) Login mit unbekannter Nummer ----------
 await pb.click('#wLogin');await pb.waitForTimeout(400);await pb.fill('#tel','0151'+String(Date.now()).slice(-7));await pb.click('#pgo');await pb.waitForTimeout(900);
 const none=await txt(pb,'#opanel');ok(/Kein Konto|No account/.test(none),'B: unbekannte Nummer → '+none.slice(0,80));await pb.screenshot({path:O+'B_none.png'});
 // ---------- 7) Falsche Nummer? ----------
 await pa.context().clearCookies();
 const C=await b.newContext({viewport:{width:390,height:844},userAgent:UA.iphone,hasTouch:true});const pc=await phone(C,'C');await boot(pc);
 await pc.click('#wLogin');await pc.waitForTimeout(300);await pc.fill('#tel','0'+num);await pc.click('#pgo');await pc.waitForTimeout(900);
 await pc.click('#cWrong');await pc.waitForTimeout(300);ok(await vis(pc,'#am')&&await pc.$eval('#tel',e=>e.value)==='0'+num,'C: "Falsche Nummer?" → zurück, Nummer bleibt');
 // ---------- 8) In-App-Browser (Instagram) ----------
 const D=await b.newContext({viewport:{width:390,height:844},userAgent:UA.insta,hasTouch:true});const pd=await phone(D,'D');await boot(pd);
 ok(await vis(pd,'#iab'),'D: Hinweis im Instagram-Browser: '+(await txt(pd,'#iab')));await pd.screenshot({path:O+'D_insta.png'});
 // ---------- 9) Sitzung auf dem Server weg (z. B. abgelaufen) → App holt still eine neue, kein Abmelden ----------
 const {execSync}=require('child_process');
 await pa.reload();ok(await waitApp(pa),'A: noch angemeldet');const tokA=await pa.evaluate(()=>JSON.parse(localStorage.lg_tok));
 execSync(`psql postgres://lg:lgtest@localhost:5432/lookgood -c "delete from sessions where user_id='${uidA}'"`);
 await pa.evaluate(()=>{const p=JSON.parse(localStorage.lg_prof);p.bio='x'+Date.now();localStorage.lg_prof=JSON.stringify(p)});await pa.waitForTimeout(5000);
 const tokA2=await pa.evaluate(()=>{try{return JSON.parse(localStorage.lg_tok)}catch(e){return null}});
 ok(tokA2&&tokA2!==tokA&&await vis(pa,'#app'),'A: abgelaufene Sitzung → neues Token, weiter in der App');
 // ---------- 10) Abmelden über Einstellungen (echter Knopf) ----------
 await pa.evaluate(()=>{const o=document.getElementById('osheet');if(!o.classList.contains('hidden')){const x=[...o.querySelectorAll('button.link')].pop();if(x)x.click()}});await pa.waitForTimeout(300);await pa.click('#avatar');await pa.waitForTimeout(700);await pa.click('#pgear');await pa.waitForTimeout(600);await pa.click('.subpg .sout');await pa.waitForTimeout(800);await pa.click('#panel .btn.danger').catch(()=>{});await pa.waitForTimeout(3500);
 ok(await vis(pa,'#welcome'),'A: Abmelden-Knopf → Willkommen');await pa.reload();await pa.waitForTimeout(4500);ok(await vis(pa,'#welcome')&&!(await vis(pa,'#app')),'A: bleibt abgemeldet nach Neustart');
 // ---------- 11) Gerät mit Face-ID-Konto sieht den kleinen Link, andere nicht ----------
 await pc.evaluate(()=>localStorage.lg_pkused='1');await pc.reload();await pc.waitForTimeout(3600);await pc.click('#wLogin');await pc.waitForTimeout(400);
 ok(await vis(pc,'#bPk'),'C: Gerät mit Face-ID-Konto → Link "'+(await txt(pc,'#bPk'))+'"');
 for(const p of [pa,pb,pc,pd])ok(p.errs.length===0,p.nm+': keine JS-Fehler '+p.errs.join(' | '));
 console.log(fails?fails+' FEHLER':'ALLES OK');await b.close()})().catch(e=>{console.error(e);process.exit(1)});
