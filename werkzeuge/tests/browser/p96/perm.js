// Erlaubnisse: node perm.js <tag> <Sprache> <Alter> [w h dark bw]
const L=require('../pruef/lib.js'),fs=require('fs');let f=0;const ok=(c,m,x)=>{if(!c)f++;console.log((c?'PASS ':'FAIL ')+m+(x!==undefined?'  ('+(typeof x==='object'?JSON.stringify(x):x)+')':''))};
(async()=>{const [,,tag,lang='Deutsch',age='25',w,h,dk,bw]=process.argv,vp=w?{width:+w,height:+h}:undefined,O=__dirname+'/o/'+tag+'_';fs.mkdirSync(__dirname+'/o',{recursive:true});
 const br=await L.chromium.launch({args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
 const a=await L.mk('Sami',+age,{lang}),b=await L.mk('Lina',+age,{lang});
 await L.call('POST','/api/friends/request',{to:b.uid},a.tok).catch(()=>{});await L.call('POST','/api/friends/accept',{from:a.uid},b.tok).catch(()=>{});
 const p=await L.open(br,a,'/',{tz:'Europe/Berlin',vp,dark:dk==='dark',desktop:vp&&vp.width>1000,ua:process.env.UA==='ipad'?L.IPAD:undefined});
 // Gerät hat noch nie gefragt (Attrappe: danach erlaubt es)
 const init=st=>p.addInitScript(st=>{window.__st=st;const o=navigator.permissions.query.bind(navigator.permissions);navigator.permissions.query=d=>/camera|microphone/.test(d.name)?Promise.resolve({state:window.__st}):o(d);
   const g=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);window.__gum=[];navigator.mediaDevices.getUserMedia=c=>{window.__gum.push((c.video?'v':'')+(c.audio?'a':''));if(window.__st==='denied')return Promise.reject(Object.assign(new Error('x'),{name:'NotAllowedError'}));window.__st='granted';return g(c)}},st);
 await init('prompt');await p.reload();await L.sleep(3200);
 if(bw)await p.evaluate(()=>document.documentElement.setAttribute('data-scheme','bw'));
 const shot=n=>p.screenshot({path:O+n+'.png'}),T=s=>L.txt(p,s),vis=s=>p.evaluate(s=>{const e=[...document.querySelectorAll(s)].pop();return !!(e&&e.offsetWidth&&!e.closest('.hidden'))},s),perm=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('lg_perm')||'{}')),gum=()=>p.evaluate(()=>window.__gum);
 const btns=()=>p.evaluate(()=>[...document.querySelectorAll('#opanel button')].filter(b=>b.offsetWidth).map(b=>b.textContent));
 const cut=()=>p.evaluate(()=>[...document.querySelectorAll('#opanel *')].filter(e=>e.offsetWidth&&e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline').map(e=>e.textContent.trim().slice(0,40)).filter(Boolean));
 // 1 Story-Kamera
 await p.evaluate(()=>document.querySelector('#t-friends').click());await L.sleep(1200);
 const story=()=>p.evaluate(()=>{const e=document.querySelector('.stb2');const c=e||[...document.querySelectorAll('#v-friends button')].find(b=>/Story/.test(b.textContent+b.getAttribute('aria-label')));c.click();return c.className});
 console.log('Story-Knopf:',await story());await L.sleep(900);await shot('1_kamera');
 ok(await vis('#opanel.pmsh'),'Story-Kamera: erst die Erklärung',await T('#opanel'));let B=await btns();ok(B.length===1,'nur EIN Knopf vor der echten Frage des Handys',B);ok(!(await gum()).length,'Kamera ist vorher aus');ok(!(await cut()).length,'kein Text abgeschnitten',await cut());
 await p.click('#opanel .btn.primary');await L.sleep(1800);await shot('2_offen');ok((await gum())[0]==='va','Kamera und Mikrofon in einer Frage',await gum());let P=await perm();ok(P.cam==='on'&&P.mic==='on','danach in den Einstellungen erlaubt',P);
 ok(await vis('.sover video'),'Kamera läuft');
 // Video mit Ton aufnehmen: keine zweite Frage
 const sh=await p.evaluate(()=>{const e=document.querySelector('.cshut,.shut,[class*=shut]');if(!e)return null;const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2,c:e.className}});
 if(sh){await p.mouse.move(sh.x,sh.y);await p.mouse.down();await L.sleep(2200);await p.mouse.up();await L.sleep(1500);await shot('3_video');ok((await gum()).filter(x=>x==='a').length===1,'Ton beim Video ohne neue Frage',await gum());ok(!(await vis('#opanel.pmsh')),'kein Fenster mitten in der Aufnahme')}else ok(false,'Auslöser nicht gefunden');
 await p.reload();await L.sleep(3200);await p.evaluate(()=>{window.__st='granted'});await p.evaluate(()=>document.querySelector('#t-friends').click());await L.sleep(900);await story();await L.sleep(1500);ok(!(await vis('#opanel.pmsh'))&&await vis('.sover video'),'beim zweiten Mal keine Frage');
 // 2 Einstellungen
 await p.reload();await L.sleep(3000);await p.evaluate(()=>{window.__st='granted'});const pg=async()=>{await p.evaluate(()=>document.querySelector('#avatar').click());await L.sleep(600);await p.evaluate(()=>document.querySelector('#pgear').click());await L.sleep(600);await shot('4_einstellungen');await p.evaluate(()=>{const r=[...document.querySelectorAll('.set')].filter(x=>x.offsetWidth).find(x=>x.querySelector('path[d^="M12 3 4.5 6"]'));r.click()});await L.sleep(900)};
 await pg();await shot('5_berechtigungen');const sw=()=>p.evaluate(()=>[...document.querySelectorAll('.subpg:last-of-type .sw')].filter(x=>x.offsetWidth).map(x=>x.getAttribute('aria-label')+'='+x.getAttribute('aria-checked')));console.log('Seite:',await sw());let S=await sw();ok(S.length===4&&/true/.test(S[0])&&/true/.test(S[1])&&/false/.test(S[2]),'Seite „Berechtigungen“ zeigt den echten Stand',S);
 const tap=i=>p.evaluate(i=>[...document.querySelectorAll('.subpg:last-of-type .sw')].filter(x=>x.offsetWidth)[i].click(),i);
 await tap(0);await L.sleep(300);ok((await perm()).cam==='off','Kamera ausgeschaltet');await tap(2);await L.sleep(300);ok((await perm()).photo==='on','Fotos eingeschaltet');await tap(2);await L.sleep(200);
 await p.evaluate(()=>{window.__gum=[]});await tap(0);await L.sleep(900);ok((await perm()).cam==='on'&&(await gum()).join()==='v','wieder an: fragt das Gerät',await gum());
 await p.evaluate(()=>{window.__st='denied'});await tap(1);await L.sleep(200);await tap(1);await L.sleep(700);await shot('6_gesperrt');ok(await vis('#opanel .camsteps')&&(await perm()).mic==='off','am Gerät gesperrt: Schritte statt Fehler',await T('#opanel'));ok(!(await cut()).length,'kein Text abgeschnitten',await cut());
 // 3 Mikrofon aus → Sprachnachricht fragt
 await p.reload();await L.sleep(3000);await p.evaluate(()=>{window.__st='prompt'});if(+age>=16){await p.goto(L.B+'/?chat='+b.uid);await L.sleep(3600);await p.evaluate(()=>{window.__st='prompt'});const mic=await p.evaluate(()=>{const m=[...document.querySelectorAll('.sbar button,.cbar2 button,.sover button')].filter(x=>x.offsetWidth).find(x=>x.innerHTML.includes('M12 3a3')||/mic|voice|Sprach/i.test(x.className+(x.getAttribute('aria-label')||'')));if(m)m.click();return m?m.className:null});await L.sleep(800);await shot('7_mikro');
   ok(await vis('#opanel.pmsh')&&(await btns()).length===1,'Sprachnachricht: Erklärung',[mic,await T('#opanel')]);await p.click('#opanel .btn.primary');await L.sleep(1400);await shot('8_aufnahme');ok(await vis('#vrec')&&(await perm()).mic==='on','Aufnahme läuft, Mikrofon ist an',await perm())}
 // 4 Fotos: eigene Frage mit Erlauben / Nicht erlauben
 await p.goto(L.B+'/');await L.sleep(3200);await p.evaluate(()=>{const x=JSON.parse(localStorage.lg_perm||'{}');delete x.photo;delete x.cam;localStorage.removeItem('lg_camx');localStorage.lg_perm=JSON.stringify(x)});await p.reload();await L.sleep(3000);
 const file=async cap=>{let c=null;const h=()=>{c=true};p.once('filechooser',h);await p.evaluate(cap=>{const i=document.createElement('input');i.type='file';i.accept='image/*';if(cap)i.setAttribute('capture','environment');i.id='tst';document.body.appendChild(i);i.click()},cap);await L.sleep(600);p.off('filechooser',h);return()=>c};
 let g=await file(false);await shot('9_fotos');B=await btns();ok(B.length===2&&!g(),'Galerie: „Erlauben“ und „Nicht erlauben“',B);ok(!(await cut()).length,'kein Text abgeschnitten',await cut());await p.click('#opanel>button.link:last-child');await L.sleep(400);ok((await perm()).photo==='off','Nicht erlauben: aus, Galerie bleibt zu',await perm());
 let open=false;p.on('filechooser',()=>{open=true});await file(false);await p.click('#opanel .btn.primary');await L.sleep(700);ok(open&&(await perm()).photo==='on','Erlauben: Galerie öffnet sofort, in den Einstellungen an');
 open=false;await file(false);ok(open&&!(await vis('#opanel.pmsh')),'danach keine Frage mehr');await file(true);await shot('10_kamera_foto');ok((await btns()).length===2,'Foto aufnehmen: eigene Frage',await T('#opanel'));
 ok(!p.errs.length,'keine JS-Fehler',p.errs.length?p.errs:undefined);console.log(f?f+' FEHLER':'ALLES OK');await br.close()})().catch(e=>{console.error(e);process.exit(1)});
