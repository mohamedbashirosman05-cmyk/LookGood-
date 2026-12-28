// Einstellungen → Konto + Hilfe in allen 8 Sprachen: keine PIN mehr
const L=require('../pruef/lib.js');let f=0;const ok=(c,m,x)=>{if(!c)f++;console.log((c?'PASS ':'FAIL ')+m+(x!==undefined?'  ('+x+')':''))};
(async()=>{const br=await L.chromium.launch();const langs=['Deutsch','English','Français','Español','Português','العربية','हिन्दी','中文'];
 for(let i=0;i<8;i+=4)await Promise.all(langs.slice(i,i+4).map(async lg=>{const a=await L.mk('Sami',24,{lang:lg}),p=await L.open(br,a,'/',{tz:'Europe/Berlin'});await L.sleep(3200);
  await p.evaluate(()=>{const b=[...document.querySelectorAll('.av,.avatar,#pav,[data-prof],.who')].filter(e=>e.offsetWidth);(document.querySelector('#avbtn')||b[0]).click()});await L.sleep(700);
  const r=await p.evaluate(async()=>{const w=t=>new Promise(r=>setTimeout(r,t)),o=[];const vis=()=>[...document.querySelectorAll('.set')].filter(e=>e.offsetWidth);const g=[...document.querySelectorAll('button')].filter(b=>b.offsetWidth&&b.querySelector('svg')).map(b=>b.id+'|'+(b.getAttribute('aria-label')||''));return{g,s:vis().length}});
  p.r=r;const z=await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].filter(b=>b.offsetWidth&&(/gear|sett/i.test(b.id+b.className)))[0];if(b)b.click();return b?b.id+b.className:null});await L.sleep(700);
  const t1=await p.evaluate(()=>[...document.querySelectorAll('.set')].filter(e=>e.offsetWidth).map(e=>e.innerText.replace(/\n/g,' – ')));
  await p.evaluate(()=>[...document.querySelectorAll('.set')].filter(e=>e.offsetWidth)[0].click());await L.sleep(700);
  const t2=await p.evaluate(()=>[...document.querySelectorAll('.set')].filter(e=>{const r=e.getBoundingClientRect(),k=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return e.offsetWidth&&k&&e.contains(k)}).map(e=>e.innerText.replace(/\n/g,' – ')));
  if(lg==='Deutsch')await p.screenshot({path:'o/k_konto.png'});const all=await p.evaluate(()=>document.body.innerText);
  ok(t1.length>=8&&t2.length===4&&!/\bPIN\b/.test(t1.join()+t2.join()+all),lg+': Konto ohne PIN',t2.join(' / ')||JSON.stringify([z,r]));ok(!p.errs.length,lg+': keine JS-Fehler',p.errs.join().slice(0,200)||undefined);await p.context().close()}));
 for(const u of ['/hilfe','/hilfe?lang=en','/datenschutz','/konto-loeschen','/konto-loeschen?lang=en']){const h=await (await fetch(L.B+u)).text();ok(h.length>1500&&!/\bPIN\b/.test(h),'Webseite '+u+' ohne PIN',h.length)}
 await br.close();console.log(f?f+' FEHLER':'ALLES OK')})().catch(e=>{console.log('FEHLER',e.message);process.exit(1)});
