const {chromium,devices}=require('playwright');const fs=require('fs');const path=require('path');
const IPHONE='Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
const IPAD='Mozilla/5.0 (iPad; CPU OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
function wx(){const now=new Date();const pad=n=>String(n).padStart(2,'0');const d0=new Date(now);d0.setMinutes(0,0,0);d0.setHours(0);
 const iso=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+'T'+pad(d.getHours())+':00';const day=d=>iso(d).slice(0,10);
 const ht=[],tt=[],wc=[],pp=[];for(let i=0;i<72;i++){const d=new Date(d0.getTime()+i*3600e3);ht.push(iso(d));const h=i%24;tt.push(+(2+4*Math.sin((h-8)/24*2*Math.PI)+(i>=24?1:0)).toFixed(1));wc.push(h<10?3:h<16?2:3);pp.push(h>17?30:10)}
 const days=[0,1,2].map(n=>new Date(d0.getTime()+n*864e5));
 return {latitude:52.52,longitude:13.4,timezone:'Europe/Berlin',utc_offset_seconds:3600,current:{time:iso(now),temperature_2m:4.2,apparent_temperature:0.8,relative_humidity_2m:81,weather_code:3,wind_speed_10m:17},
 hourly:{time:ht,temperature_2m:tt,weather_code:wc,precipitation_probability:pp},
 daily:{time:days.map(day),weather_code:[3,61,2],temperature_2m_max:[5,6,4],temperature_2m_min:[-1,2,0],precipitation_probability_max:[20,70,10],sunrise:days.map(d=>day(d)+'T08:12'),sunset:days.map(d=>day(d)+'T15:55'),uv_index_max:[0.4,0.3,0.6]}}}
const CITYJPG=fs.readFileSync(path.join(__dirname,'city.jpg'));
async function ctxFor(browser,o){o=o||{};const vp=o.vp||{width:390,height:844};
 const ctx=await browser.newContext({viewport:vp,deviceScaleFactor:o.dsf||2,userAgent:o.ua||IPHONE,isMobile:!o.desktop,hasTouch:true,colorScheme:o.dark?'dark':'light',locale:o.locale||'en-US',timezoneId:o.tz||undefined,extraHTTPHeaders:process.env.XF?{'X-Forwarded-For':'10.'+(Math.random()*250|0)+'.1.'+(Math.random()*250|0)}:undefined,serviceWorkers:o.noSW?'block':'allow',permissions:o.noPerm?[]:['camera','microphone']});
 await ctx.route('https://api.open-meteo.com/**',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(wx())}));
 await ctx.route('https://images.unsplash.com/**',r=>r.fulfill({status:200,contentType:'image/jpeg',body:CITYJPG}));
 return ctx}
function logger(page,errs){page.on('pageerror',e=>errs.push('PAGEERR '+e.message));page.on('console',m=>{if(m.type()==='error'&&!/agent-proxy|net::ERR|Failed to load resource/.test(m.text()))errs.push('CONSOLE '+m.text())})}
function shooter(dir){fs.mkdirSync(dir,{recursive:true});let n=0;return async(page,name,full)=>{n++;const f=path.join(dir,String(n).padStart(3,'0')+'_'+name+'.png');await page.screenshot({path:f,fullPage:!!full});return f}}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
module.exports={chromium,IPHONE,IPAD,ctxFor,logger,shooter,sleep};
// Scroll-Fotos: scrollt den sichtbaren Scroll-Container (oder Selektor) und fotografiert jede Seite
async function scrollShots(page,shot,name,sel,max){max=max||8;
 const h=await page.evaluate(s=>{let e=s?document.querySelector(s):null;
  if(!e){const c=[...document.querySelectorAll('*')].filter(x=>{const st=getComputedStyle(x);const r=x.getBoundingClientRect();return /(auto|scroll)/.test(st.overflowY)&&x.scrollHeight>x.clientHeight+40&&r.width>200&&r.height>200&&st.visibility!=='hidden'&&r.bottom>0&&r.top<innerHeight});
   c.sort((a,b)=>(b.clientHeight*b.clientWidth)-(a.clientHeight*a.clientWidth));e=c[0]}
  if(!e)return null;e.setAttribute('data-scr','1');e.scrollTop=0;return {sh:e.scrollHeight,ch:e.clientHeight,id:e.id||e.className}},sel);
 if(!h){await shot(page,name+'_0');return 1}
 let i=0;for(let y=0;i<max;i++){await page.evaluate(y=>{document.querySelector('[data-scr]').scrollTop=y},y);await sleep(450);await shot(page,name+'_'+i);
  if(y+h.ch>=h.sh)break;y+=Math.round(h.ch*0.8)}
 await page.evaluate(()=>{const e=document.querySelector('[data-scr]');if(e){e.scrollTop=0;e.removeAttribute('data-scr')}});return i+1}
async function closeTop(page){return page.evaluate(()=>{const vis=e=>{if(!e)return false;const r=e.getBoundingClientRect();const st=getComputedStyle(e);return r.width>0&&r.height>0&&st.display!=='none'&&st.visibility!=='hidden'&&!e.classList.contains('hidden')};
 const os=document.getElementById('osheet');if(vis(os)){const b=[...os.querySelectorAll('button.link')].pop();if(b){b.click();return 'osheet:'+b.textContent}}
 const sh=document.getElementById('sheet');if(vis(sh)){const b=[...sh.querySelectorAll('button.link')].pop();if(b){b.click();return 'sheet:'+b.textContent}sh.click();return 'sheet-bg'}
 const ov=[...document.querySelectorAll('.sover, .sheetx, [role=dialog]')].filter(vis);if(ov.length){const o=ov[ov.length-1];const b=o.querySelector('.otop button, button[aria-label="Back"], button[aria-label="Close"], button[aria-label="Zurück"], button[aria-label="Schließen"]');if(b){b.click();return 'over:'+(b.getAttribute('aria-label')||b.textContent)}}
 return null})}
module.exports.scrollShots=scrollShots;module.exports.closeTop=closeTop;
