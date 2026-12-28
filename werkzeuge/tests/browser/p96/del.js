const L=require('../pruef/lib.js');let f=0;const ok=(c,m,x)=>{if(!c)f++;console.log((c?'PASS ':'FAIL ')+m+(x!==undefined?'  ('+x+')':''))};
(async()=>{const br=await L.chromium.launch(),a=await L.mk('Sami',25,{pre:'151'});
 const ctx=await br.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,locale:'de-DE',extraHTTPHeaders:{'X-Forwarded-For':'10.6.1.'+(Math.random()*250|0)}}),p=await ctx.newPage();let dev=null;p.on('response',async r=>{if(r.url().endsWith('/api/auth/code'))try{dev=(await r.json()).dev}catch(e){}});const dlg=[];p.on('dialog',d=>{dlg.push(d.type()+':'+d.message());d.type()==='prompt'?d.accept(''):d.accept()});
 await p.goto(L.B+'/konto-loeschen');await L.sleep(600);ok(/Sicherungskopien/.test(await L.txt(p,'body')),'Seite nennt die Sicherungskopien');
 const inp=async()=>p.evaluate(()=>[...document.querySelectorAll('input,button,select')].filter(x=>x.offsetWidth).map(x=>x.tagName+'#'+x.id+' '+(x.textContent||x.placeholder||x.type)));console.log(await inp());
 await p.fill('input[type=tel],input[type=text]',a.phone);await p.click('button');await L.sleep(1200);console.log(await inp());
 const all=await p.$$('input');for(const i of all){if(await i.isVisible()&&!(await i.inputValue())){await i.fill(dev||'');break}}
 const bs=await p.$$('button');for(const b of bs.reverse()){if(await b.isVisible()){await b.click();break}}await L.sleep(1500);await p.screenshot({path:'o/del1.png'});console.log(await inp(),(await L.txt(p,'body')).slice(-300));
 await p.screenshot({path:'o/del2.png'});ok((await L.call('GET','/api/me',null,a.tok)).status===401,'Konto gelöscht',(await L.txt(p,'body')).slice(-200));console.log(dlg);await br.close();console.log(f?f+' FEHLER':'ALLES OK')})().catch(e=>{console.error(e);process.exit(1)});
