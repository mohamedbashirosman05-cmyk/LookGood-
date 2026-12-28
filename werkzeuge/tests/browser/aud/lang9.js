// Sprach-Scan: in einer Sprache alle Hauptseiten, Kategorien, Chats, Mo, Profil und jede Einstellungsseite (2 Ebenen) durchgehen
// und sichtbare Reste der falschen Sprache melden (deutsche Wörter bzw. in DE englische Wörter) + Text, der aus dem Bild ragt.
const {chromium,ctxFor,logger,sleep,IPHONE}=require('./common.js');const {seed,loginPage,B}=require('./seed.js');
const lang=process.argv[2]||'English',W=+process.argv[3]||390,H=+process.argv[4]||844;
const GW=/\b(und|oder|der|die|das|nicht|noch|mit|für|ein|eine|ist|du|dein|deine|Stadt|Hose|Jacke|Schuhe|Wetter|Freunde|Nachricht|Abbrechen|Schließen|Fertig|Speichern|Löschen|heute|morgen|gesendet|gesehen|Einstellungen|Konto|Anmelden|Datenschutz|Garderobe|Kleider|Zurück|Weiter|Teilen|Melden|Blockieren)\b|[äöüßÄÖÜ]/;
const EW=/\b(the|and|your|you|with|Settings|Cancel|Save|Delete|Share|Report|Block|Back|Next|Done|Friends|Message|Search|Add|Remove|Privacy|Account|Sign in|Log out|Today|Tomorrow)\b/;
const RX=lang==='Deutsch'?EW:GW;
const OK=/LOOK GOOD|Sami|Test|Lina|Berg|Jay|Kim|Sara|Nour|Berlin|Hamburg|Open-Meteo|Deutsch|English|Français|Español|Português|العربية|हिन्दी|中文|Google|Apple|Face ID|Touch ID|Passkey|Instagram|TikTok|WhatsApp|Safari|iPhone|@|\+49|Mo\b/;
(async()=>{const br=await chromium.launch();const ctx=await ctxFor(br,{noSW:true,vp:{width:W,height:H},ua:IPHONE});
 await ctx.route('**/api/chat',async r=>{if(r.request().method()!=='POST')return r.continue();r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({content:[{type:'text',text:'OK'}]})})});
 const p=await ctx.newPage();const errs=[];logger(p,errs);const S=await seed({lang});await p.goto(B+'/');await loginPage(p,S.A.token);await sleep(1500);
 const found=new Map(),over=new Map();let pages=0;
 const scan=async tag=>{pages++;const r=await p.evaluate(()=>{const out=[],ov=[];const vw=innerWidth;const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
   while(n=w.nextNode()){const e=n.parentElement;const t=n.textContent.trim();if(!e||!t)continue;const r=e.getBoundingClientRect();const st=getComputedStyle(e);
     if(r.width===0||r.height===0||st.visibility==='hidden'||st.display==='none'||st.opacity==='0')continue;if(e.closest('.hidden,[aria-hidden=true]'))continue;
     if(e.closest('.mb,.mlist,.pbio,.cpv,.m,.chdr-t,.wthumb,.legal,.lgl,.ltxt,.wtile,.wit,.stb2,.mt'))continue;out.push(t);
     if(r.right>vw+1||r.left<-1){let a=e,sc=false;while(a&&a!==document.body){const ox=getComputedStyle(a).overflowX;if(ox==='auto'||ox==='scroll'){sc=true;break}a=a.parentElement}if(!sc)ov.push(t.slice(0,50))}}
   [...document.querySelectorAll('[placeholder],[aria-label]')].forEach(e=>{const r=e.getBoundingClientRect();if(r.width>0&&!e.closest('.hidden'))out.push((e.getAttribute('placeholder')||'')+' '+(e.getAttribute('aria-label')||''))});return {out,ov}},null);
   r.out.forEach(x=>{const y=x.replace(new RegExp(OK.source,'g'),' ');if(RX.test(y)&&!found.has(x))found.set(x,tag)});r.ov.forEach(x=>{if(!over.has(x))over.set(x,tag)})};
 const close=()=>p.evaluate(()=>{const vis=e=>e&&!e.classList.contains('hidden')&&getComputedStyle(e).display!=='none';
   for(const id of ['osheet','sheet']){const s=document.getElementById(id);if(vis(s)){const b=[...s.querySelectorAll('button.link')].pop();if(b)b.click();else s.click();return id}}
   const ov=[...document.querySelectorAll('#app>.sover')].filter(vis).pop();if(ov){const b=ov.querySelector('.otop .back,.back');if(b){b.click();return 'ov'}}
   const subs=[...document.querySelectorAll('.subpg')];if(subs.length){subs.pop().querySelector('.ptop .back').click();return 'sub'}return null});
 const clean=async()=>{for(let i=0;i<6;i++){if(!await close())break;await sleep(350)}};
 for(const t of ['home','wardrobe','friends','chat']){await clean();await p.click('#t-'+t);await sleep(t==='wardrobe'?3000:1500);await scan(t);await clean()}
 await p.click('#t-wardrobe');await sleep(800);const n=await p.evaluate(()=>document.querySelectorAll('.wcb').length);
 for(let i=0;i<n;i++){await p.evaluate(i=>document.querySelectorAll('.wcb')[i].click(),i);await sleep(700);await scan('wcb'+i);await clean()}
 await p.click('#t-chat');await sleep(600);await p.evaluate(()=>{const b=document.querySelector('#mogate button.btn,#mogate .big');if(b){b.click()}});await sleep(1200);await scan('mo');await p.click('#cplus');await sleep(500);await scan('mo+');await clean();
 await p.click('#t-friends');await sleep(1200);
 await p.evaluate(()=>[...document.querySelectorAll('#clist2 .crow')].find(r=>/Lina/.test(r.innerText)).querySelector('.cmain').click());await sleep(1500);await scan('chat');
 await p.click('#schat .chwho');await sleep(1000);await scan('kontakt');await clean();await clean();
 await p.evaluate(()=>{const r=[...document.querySelectorAll('#clist2 .crow')].find(r=>/Lina/.test(r.innerText));r.querySelector('.cav2').click()});await sleep(1200);await scan('profil-lina');
 await p.evaluate(()=>{const b=[...document.querySelectorAll('#sprof .otop button')].pop();b&&b.click()});await sleep(600);await scan('profil-menu');await clean();await clean();
 for(const k of [0,1]){await p.evaluate(k=>{const b=document.querySelectorAll('#v-friends .chead2 .hacts button')[k];b&&b.click()},k);await sleep(1200);await scan('kopf'+k);await clean()}
 await p.click('#t-home');await sleep(500);await p.click('#avatar');await sleep(800);await scan('profil');
 await p.click('#pgear');await sleep(800);await scan('einst');
 const R=await p.evaluate(()=>document.querySelectorAll('.subpg .subb .set').length);
 const ensure=async()=>{for(let k=0;k<6;k++){const st=await p.evaluate(()=>({n:document.querySelectorAll('.subpg').length,sh:['sheet','osheet'].some(id=>{const s=document.getElementById(id);return s&&!s.classList.contains('hidden')})||!!document.querySelector('#app>.sover')}));
   if(st.n===1&&!st.sh)return;if(st.n>1||st.sh){await close();await sleep(350);continue}
   await p.evaluate(()=>{const pr=document.getElementById('profile');if(pr.classList.contains('hidden'))document.getElementById('avatar').click()});await sleep(600);await p.click('#pgear');await sleep(700)}};
 for(let i=0;i<R;i++){await ensure();
   const warn=await p.evaluate(i=>{const r=document.querySelectorAll('.subpg')[0].querySelectorAll('.subb .set')[i];if(!r||r.classList.contains('warn'))return true;r.click();return false},i);if(warn)continue;await sleep(700);await scan('e'+i);
   const R2=await p.evaluate(()=>{const a=[...document.querySelectorAll('.subpg')];return a.length>1?a.pop().querySelectorAll('.subb .set').length:0});
   for(let j=0;j<R2;j++){const lvl=await p.evaluate(()=>document.querySelectorAll('.subpg').length);
     const skip=await p.evaluate(j=>{const a=[...document.querySelectorAll('.subpg')];if(a.length<2)return 'gone';const s=a.pop();if(/Deutsch/.test(s.innerText)&&/中文/.test(s.innerText))return 'gone';const r=s.querySelectorAll('.subb .set')[j];if(!r||r.classList.contains('warn')||/Abmelden|abmelden|Log out|Déconnexion|Cerrar|Sair|تسجيل الخروج|लॉग आउट|退出/.test(r.innerText))return true;r.click();return false},j);if(skip==='gone')break;if(skip)continue;await sleep(700);await scan('e'+i+'.'+j);
     for(let k=0;k<5;k++){const now=await p.evaluate(()=>({n:document.querySelectorAll('.subpg').length,sh:['sheet','osheet'].some(id=>{const s=document.getElementById(id);return s&&!s.classList.contains('hidden')})||!!document.querySelector('#app>.sover')}));if(now.n<=lvl&&!now.sh)break;await close();await sleep(350)}}
   await ensure()}
 console.log(lang,'Seiten',pages,'| Reste:',found.size,'| ragt raus:',over.size);for(const [k,v] of found)console.log('  REST',v,'|',k.slice(0,110));for(const [k,v] of over)console.log('  RAUS',v,'|',k);console.log('ERRS',JSON.stringify(errs));await br.close()})().catch(e=>{console.log('FAIL',e.stack);process.exit(1)});
