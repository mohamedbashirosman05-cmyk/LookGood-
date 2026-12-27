// Vorher/Nachher in der echten App: 6 Shirts. Vorher = altes Ausschneiden (wie beim Owner), Nachher = über „+“ neu hinzugefügt. node t33.js [dark]
const fs=require('fs');const {chromium,ctxFor,logger,sleep}=require('./common.js');const {seed,loginPage,call}=require('./seed.js');
const K='/tmp/claude-0/s/915913595563/scratchpad/kl/';const O='/tmp/claude-0/s/915913595563/scratchpad/kl2/app/';
const dark=process.argv[2]==='dark',tag=dark?'d':'l';const PICK=['01_t-shirt','05_t-shirt','08_t-shirt','03_t-shirt','18_white','19_colour'];
const du=f=>'data:image/'+(f.endsWith('.png')?'png':'jpeg')+';base64,'+fs.readFileSync(f).toString('base64');
const oldf=n=>fs.existsSync(K+'oldh/'+n+'.png')?K+'oldh/'+n+'.png':K+'oldh/'+n+'.jpg';
(async()=>{const br=await chromium.launch();let bad=0;
 // Vorher
 {const ctx=await ctxFor(br,{vp:{width:390,height:844},locale:'de-DE',dark});const p=await ctx.newPage();const S=await seed({lang:'Deutsch',noStory:true,noItems:true,theme:dark?'dark':''});
  let t=Date.now();for(const n of PICK){const id='o'+n.replace(/\W/g,'')+t;const r=await call('PUT','/api/me/items/'+id,{item:{id,cat:'tops',sub:'T-Shirts',name:'',no:1,img:du(oldf(n)),clean:false,at:t++}},S.A.token);if(r.status!==200)bad++}
  await loginPage(p,S.A.token);await p.click('#t-wardrobe');await sleep(1200);await p.click('.wcb[data-k="tops"]');await sleep(1000);await p.screenshot({path:O+'v_'+tag+'_vorher.png'});await ctx.close()}
 await sleep(2000);
 // Nachher: über die App hinzufügen
 {const ctx=await ctxFor(br,{vp:{width:390,height:844},locale:'de-DE',dark});const p=await ctx.newPage();const errs=[];logger(p,errs);const S=await seed({lang:'Deutsch',noStory:true,noItems:true,theme:dark?'dark':''});
  await loginPage(p,S.A.token);await p.click('#t-wardrobe');await sleep(1200);await p.click('.wcb[data-k="tops"]');await sleep(900);const times=[];
  for(const n of PICK){const add=await p.evaluateHandle(()=>[...document.querySelectorAll('#panel button')].find(b=>/hinzufügen/i.test(b.textContent)&&!b.classList.contains('wsm')));await add.click();await sleep(400);
   const [fc]=await Promise.all([p.waitForEvent('filechooser'),p.evaluate(()=>{[...document.querySelectorAll('button')].filter(b=>b.offsetParent).find(b=>/Galerie/i.test(b.textContent)).click()})]);
   const t0=Date.now();await fc.setFiles(K+'hard/'+n+'.jpg');await sleep(300);
   await p.waitForFunction(()=>{const v=document.querySelector('#panel .wprev');return v&&v.classList.contains('stu')&&!v.classList.contains('busy')},null,{timeout:60000}).catch(()=>{bad++});times.push(Date.now()-t0);
   // Art: Weiß/Farbe als T-Shirt lassen
   await p.click('#panel .btn.primary');await sleep(1300)}
  console.log(tag,'Zeiten ms',times.join(', '));
  await p.evaluate(()=>{const s=document.querySelector('#panel');s&&s.scrollTo&&s.scrollTo(0,0)});await sleep(2600);await p.screenshot({path:O+'v_'+tag+'_nachher.png'});
  const e2=errs.filter(e=>!/open-meteo|komoot|unsplash|ERR_|403|Failed to load resource/.test(e));if(e2.length){console.log(e2.slice(0,3));bad++}
  await ctx.close()}
 console.log(bad?bad+' FEHLER':'ALLES OK');await br.close()})().catch(e=>{console.error(e.message.split('\n').slice(0,5).join('\n'));process.exit(1)});
