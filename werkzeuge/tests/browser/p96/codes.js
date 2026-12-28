// 3.1: sobald ein echter Versand eingerichtet ist, gibt es nirgends Test-Codes
const {spawn}=require("child_process");let f=0;const ok=(c,m,x)=>{if(!c)f++;console.log((c?"PASS ":"FAIL ")+m+(x!==undefined?"  ("+JSON.stringify(x)+")":""))};
const run=async(port,env)=>{const p=spawn("node",["server.js"],{cwd:"/home/user/LookGood-/server",env:{...process.env,PORT:port,DATABASE_URL:"postgres://lg:lgtest@localhost:5432/lgregel1",...env}});await new Promise(r=>p.stdout.on("data",d=>/runs on/.test(d)&&r()));
 const c=async(u,b)=>{const r=await fetch("http://localhost:"+port+u,b?{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(b)}:{});const j=await r.json().catch(()=>({}));j.status=r.status;return j};return{p,c}};
(async()=>{const n=String(Date.now()).slice(-8);
 await Promise.all([[3161,{TWILIO_SID:"ACtest",TWILIO_TOKEN:"x",TWILIO_FROM:"+4900000"},"nur SMS (Attrappe)"],[3162,{RESEND_API_KEY:"re_x",MAIL_FROM:"a@b.de"},"nur E-Mail (Attrappe)"],[3163,{STRICT_AUTH:"1"},"STRICT_AUTH=1"],[3164,{},"ohne alles = Testmodus"]].map(async([port,env,name])=>{const s=await run(port,env),h=await s.c("/api/health");const test=port===3164;
  ok(h.strict===!test,name+": Testmodus "+(test?"an":"aus"));
  const t=await s.c("/api/auth/code",{method:"phone",phone:"+49151"+n}),m=await s.c("/api/auth/code",{method:"email",email:"x"+n+"@beispiel.de"});
  ok(test?!!(t.dev&&m.dev):!t.dev&&!m.dev,name+": Code in der Antwort? SMS "+(t.dev?"ja":"nein")+", E-Mail "+(m.dev?"ja":"nein"),[t.error||"",m.error||""]);
  const a=await s.c("/api/auth/check",{method:"apple",devId:"d12345678abc"});ok(test?a.status===200:a.status===401,name+": Test-Anmeldung über Gerätenummer "+(test?"möglich":"gesperrt"));s.p.kill()}));
 console.log(f?f+" FEHLER":"ALLES OK");process.exit(0)})();
