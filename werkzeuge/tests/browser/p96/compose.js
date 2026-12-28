// Store-Bilder zusammensetzen
const {chromium}=require('playwright'),fs=require('fs');const R='/home/user/LookGood-/',OUT=R+'docs/store/bilder/';
const app=fs.readFileSync(R+'LookGood.html','utf8'),FF=(app.match(/@font-face\{[^}]*\}/g)||[]).join('\n');
const D={de:[['garderobe','Deine Garderobe,<br>immer dabei'],['mo','Mo hilft dir<br>beim Outfit'],['figur','Such dir deine<br>Figur aus'],['home','Das Wetter für<br>dein Outfit'],['chat','Frag deine<br>Freunde'],['schutz','Du bestimmst,<br>wer was sieht']],
 en:[['garderobe','Your wardrobe,<br>always with you'],['mo','Mo helps you<br>get dressed'],['figur','Pick your<br>character'],['home','The weather for<br>your outfit'],['chat','Ask your<br>friends'],['schutz','You decide<br>who sees what']]};
const S={iphone:{w:1320,h:2868,k:'phone',iw:1090,top:560,fs:118,r:84,b:2},ipad:{w:2752,h:2064,k:'pad',iw:2210,top:430,fs:120,r:44,b:3},android:{w:1080,h:1920,k:'phone',iw:800,top:400,fs:88,r:62,b:2}};
const b64=f=>'data:image/png;base64,'+fs.readFileSync(f).toString('base64');
(async()=>{const b=await chromium.launch();const jobs=[];for(const dev in S)for(const lg in D)jobs.push([dev,lg]);
 await Promise.all(jobs.map(async([dev,lg])=>{const s=S[dev],dir=OUT+dev+'/'+lg+'/';fs.mkdirSync(dir,{recursive:true});const p=await b.newPage({viewport:{width:s.w,height:s.h},deviceScaleFactor:1});
  for(let i=0;i<D[lg].length;i++){const [n,t]=D[lg][i],dark=i%2===1,tx=dev==='ipad'?t.replace('<br>',' '):t;
   await p.setContent(`<style>${FF}body{margin:0;width:${s.w}px;height:${s.h}px;overflow:hidden;background:${dark?'#241A38':'#E9E3F5'};font-family:"Bricolage Grotesque";color:${dark?'#F4F1FA':'#241A38'}}
    h1{position:absolute;left:0;right:0;top:0;height:${s.top}px;margin:0;display:flex;align-items:center;justify-content:center;text-align:center;font-size:${s.fs}px;line-height:1.04;font-weight:700;letter-spacing:-.03em}
    .f{position:absolute;left:${(s.w-s.iw)/2}px;top:${s.top}px;width:${s.iw}px;border-radius:${s.r}px ${s.r}px 0 0;overflow:hidden;box-shadow:0 0 0 ${s.b*7}px ${dark?'#3A2D55':'#FFFFFF'},0 30px 90px rgba(20,10,40,.28);background:#F4F1FA}img{width:100%;display:block}</style><h1><span>${tx}</span></h1><div class=f><img src="${b64(__dirname+'/store/cap_'+lg+'_'+s.k+'_'+n+'.png')}"></div>`);
   await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(120);await p.screenshot({path:dir+(i+1)+'-'+n+'.jpg',type:'jpeg',quality:90})}await p.close()}));
 // Google-Titelbild 1024x500 + Symbole
 const c=['m2','w1','m5'].map(x=>'data:image/jpeg;base64,'+fs.readFileSync(R+'server/chars/'+x+'.jpg').toString('base64'));
 for(const [lg,t] of [['de','Dein Stylist für jeden Tag'],['en','Your personal stylist, every day']]){const p=await b.newPage({viewport:{width:1024,height:500}});await p.setContent(`<style>${FF}body{margin:0;width:1024px;height:500px;overflow:hidden;background:#241A38;font-family:"Bricolage Grotesque";color:#F4F1FA}i{font-style:normal;color:#FF6E96}
  .l{position:absolute;left:64px;top:128px;font-size:104px;line-height:.92;font-weight:800;letter-spacing:-.045em}.t{position:absolute;left:68px;top:348px;font-size:29px;font-weight:500;opacity:.86;letter-spacing:-.01em}
  .c{position:absolute;top:44px;width:168px;height:470px;border-radius:26px 26px 0 0;background-size:auto 118%;background-position:50% 24%}</style><div class=l>L<i>OO</i>K<br>G<i>OO</i>D</div><div class=t>${t}</div>${c.map((u,i)=>`<div class=c style="left:${470+i*182}px;background-image:url(${u})"></div>`).join('')}`);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(200);await p.screenshot({path:OUT+'google-titelbild-'+lg+'.jpg',type:'jpeg',quality:92});await p.close()}
 await b.close();console.log('fertig')})().catch(e=>{console.error(e);process.exit(1)});
