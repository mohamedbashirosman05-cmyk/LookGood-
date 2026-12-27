// Kleidungsfoto kostenlos: Hinzufügen (schwarzes Shirt auf Teppich) + „Foto verbessern“ für altes Teil. node t31.js [dark] [lang]
const fs=require('fs');const {chromium,ctxFor,logger,sleep}=require('./common.js');const {seed,loginPage,call}=require('./seed.js');
const K='/tmp/claude-0/s/915913595563/scratchpad/kl/';const O='/tmp/claude-0/s/915913595563/scratchpad/kl2/app/';fs.mkdirSync(O,{recursive:true});
const dark=process.argv[2]==='dark',lang=process.argv[3]||'Deutsch',VP=process.env.VP||'',SC=process.env.SC||'',tag=(dark?'d_':'l_')+(lang==='العربية'?'ar':lang.slice(0,2))+(VP?'_'+VP:'')+(SC?'_'+SC:'');
const VPS={'':{width:390,height:844},se:{width:375,height:667},ipad:{width:820,height:1180}};
let fails=0;const ok=(c,m)=>{console.log((c?'OK    ':'FEHLER')+' '+m);if(!c)fails++};
const du=f=>'data:image/'+(f.endsWith('.png')?'png':'jpeg')+';base64,'+fs.readFileSync(f).toString('base64');
(async()=>{const br=await chromium.launch();const ctx=await ctxFor(br,{vp:VPS[VP],locale:'de-DE',dark});
 const p=await ctx.newPage();const errs=[];logger(p,errs);if(process.env.BLOCK)await p.route('**/m/v1/**',r=>r.abort());
 const S=await seed({lang,noStory:true,noItems:true,theme:dark?'dark':'',profA:SC?{scheme:SC}:undefined});
 // zwei alte, verrauschte Teile wie beim Owner (altes Ausschneiden)
 const t=Date.now();for(const [k,f] of [['a','oldh/01_t-shirt.png'],['b','oldh/10_t-shirt.png']]){const r=await call('PUT','/api/me/items/old'+k+t,{item:{id:'old'+k+t,cat:'tops',sub:'T-Shirts',name:'',no:1,img:du(K+f),clean:false,at:Date.now()-1000}},S.A.token);ok(r.status===200,'altes Teil '+k+' angelegt')}
 await loginPage(p,S.A.token);await sleep(1500);
 await p.click('#t-wardrobe');await sleep(1200);await p.click('.wcb[data-k="tops"]');await sleep(900);
 await p.screenshot({path:O+tag+'_1_tops_vorher.png'});
 // neues Teil: Galerie → schwarzes Shirt auf Teppich
 const add=await p.evaluateHandle(()=>[...document.querySelectorAll('#panel button')].find(b=>/hinzufügen|Add|إضافة|أضف/i.test(b.textContent)&&!b.classList.contains('wsm')));
 await add.click();await sleep(500);
 const [fc]=await Promise.all([p.waitForEvent('filechooser'),p.evaluate(()=>{const b=[...document.querySelectorAll('button')].filter(b=>b.offsetParent).find(b=>/Galerie|gallery|المعرض/i.test(b.textContent));b.click()})]);
 const t0=Date.now();await fc.setFiles(K+'hard/01_t-shirt.jpg');await sleep(400);
 const busy=await p.evaluate(()=>({busy:document.querySelector('#panel .wprev').classList.contains('busy'),btn:document.querySelector('#panel .btn.primary').textContent,dis:document.querySelector('#panel .btn.primary').disabled,ai:document.querySelector('#panel .wai').textContent}));
 console.log('während:',JSON.stringify(busy));ok(busy.dis,'Speichern gesperrt, solange aufbereitet wird');
 await p.screenshot({path:O+tag+'_2_form_busy.png'});
 await p.waitForFunction(()=>document.querySelector('#panel .wprev')&&document.querySelector('#panel .wprev').classList.contains('stu'),null,{timeout:90000}).catch(()=>{});
 const dt=Date.now()-t0;const st=await p.evaluate(()=>({stu:document.querySelector('#panel .wprev').classList.contains('stu'),busy:document.querySelector('#panel .wprev').classList.contains('busy'),dis:document.querySelector('#panel .btn.primary').disabled,ai:document.querySelector('#panel .wai').textContent,src:document.querySelector('#panel .wprev img').src.slice(0,22)}));
 console.log('fertig nach',dt,'ms',JSON.stringify(st));if(process.env.BLOCK){ok(!st.stu&&!st.busy&&!st.dis,'ohne Dateien: altes Ausschneiden, Speichern frei');await p.screenshot({path:O+'block_form.png'});await p.click('#panel .btn.primary');await sleep(1200);const tl=await p.evaluate(()=>[...document.querySelectorAll('#panel .wgrid .wit')].length);ok(tl===3,'Teil trotzdem gespeichert');await p.screenshot({path:O+'block_tops.png'});console.log('Seitenfehler:',JSON.stringify(errs.filter(e=>!/open-meteo|komoot|unsplash|ERR_|403|Failed to load resource/.test(e))));console.log(fails?fails+' FEHLER':'ALLES OK');await br.close();return}ok(st.stu&&!st.busy&&!st.dis,'Foto aufbereitet, Speichern frei');
 await sleep(300);await p.screenshot({path:O+tag+'_3_form_fertig.png'});
 await p.click('#panel .btn.primary');await sleep(1500);
 const tiles=await p.evaluate(()=>[...document.querySelectorAll('#panel .wgrid .wit')].map(b=>b.className));console.log('Kacheln',JSON.stringify(tiles));ok(tiles.some(c=>/stu/.test(c)),'neue Kachel im Studio-Look');
 await p.screenshot({path:O+tag+'_4_tops_neu.png'});
 // gespeichert mit Originalfoto?
 const saved=await p.evaluate(()=>new Promise(r=>{const q=indexedDB.open('lookgood',1);q.onsuccess=()=>{const tx=q.result.transaction('items','readonly').objectStore('items').getAll();tx.onsuccess=()=>r(tx.result.map(i=>({id:i.id,stu:i.stu,photo:(i.photo||'').slice(0,15),img:(i.img||'').slice(0,15),len:(i.img||'').length})))}}));
 console.log(JSON.stringify(saved));ok(saved.some(i=>i.stu===1&&i.photo.startsWith('data:image/jpeg')),'gespeichert: stu + Originalfoto');
 // altes Teil verbessern: Bearbeiten → ⋯ → Foto verbessern
 await p.click('#panel .wsh-h .wsm');await sleep(500);
 const idx=await p.evaluate(()=>[...document.querySelectorAll('#panel .wgrid .wit')].findIndex(b=>!b.classList.contains('stu')));
 await p.click(`#panel .wgrid .wit:nth-child(${idx+1})`);await sleep(600);
 const acts=await p.evaluate(()=>[...document.querySelectorAll('#panel .wacts .btn')].map(b=>b.textContent));console.log('Aktionen',JSON.stringify(acts));ok(acts.length===3,'Foto verbessern + Verschieben + Löschen');
 await p.screenshot({path:O+tag+'_5_aktionen.png'});
 await p.click('#panel .wacts .btn.kldb');await sleep(300);
 await p.waitForFunction(()=>{const b=document.querySelector('#panel .btn.primary');return b&&!b.disabled},null,{timeout:60000}).catch(()=>{});
 await sleep(300);await p.screenshot({path:O+tag+'_6_vorher_nachher.png'});
 await p.click('#panel .btn.primary');await sleep(1500);
 const tiles2=await p.evaluate(()=>[...document.querySelectorAll('#panel .wgrid .wit')].map(b=>b.className));console.log('Kacheln danach',JSON.stringify(tiles2));ok(tiles2.filter(c=>/stu/.test(c)).length===2,'altes Teil jetzt im Studio-Look');
 if(await p.evaluate(()=>!!document.querySelector('#panel .wsh-h .wsm')&&document.querySelector('#panel .wgrid .wdel'))){await p.click('#panel .wsh-h .wsm');await sleep(400)}
 await p.screenshot({path:O+tag+'_7_tops_ende.png'});
 // Figur trägt das neue Teil
 await p.evaluate(()=>{const b=document.querySelector('#panel .wclose');if(b)b.click()});await sleep(800);await p.screenshot({path:O+tag+'_8_figur.png'});
 const cspErr=errs.filter(e=>/Content Security|wasm|CompileError|ort/i.test(e));ok(!cspErr.length,'keine CSP-/WASM-Fehler '+JSON.stringify(cspErr.slice(0,2)));
 console.log('JS-Fehler:',JSON.stringify(errs.filter(e=>!/open-meteo|komoot|unsplash|ERR_|403|Failed to load resource/.test(e)).slice(0,4)));
 console.log(fails?fails+' FEHLER':'ALLES OK');await br.close()})().catch(e=>{console.error(e.message.split('\n').slice(0,6).join('\n'));process.exit(1)});
