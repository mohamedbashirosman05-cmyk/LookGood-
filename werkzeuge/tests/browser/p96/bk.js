const {Pool}=require("/home/user/LookGood-/server/node_modules/pg"),fs=require("fs"),B=require("/home/user/LookGood-/server/backup.js");
const url=d=>"postgres://lg:lgtest@localhost:5432/"+d;
(async()=>{const src=process.argv[2],a=new Pool({connectionString:url(src)}),adm=new Pool({connectionString:url("lookgood")});
 const dst="lgbk"+Date.now().toString().slice(-7);await adm.query("create database "+dst);
 // leeres Schema anlegen: Server kurz gegen die neue Datenbank starten
 const {spawn}=require("child_process");const p=spawn("node",["server.js"],{cwd:"/home/user/LookGood-/server",env:{...process.env,PORT:"3197",DATABASE_URL:url(dst)}});
 await new Promise(r=>p.stdout.on("data",d=>/runs on/.test(d)&&r()));
 const b=new Pool({connectionString:url(dst)});
 const f=require("os").tmpdir()+"/"+src+".lgb";let t=Date.now(),mem=0;const iv=setInterval(()=>mem=Math.max(mem,process.memoryUsage().rss),50);
 const n=await B.dump(a,"ein gutes Passwort",fs.createWriteStream(f));console.log("Sicherung",n,"Zeilen",(fs.statSync(f).size/1e6).toFixed(1)+" MB",Date.now()-t+" ms","Spitze",Math.round(mem/1048576)+" MB");
 const raw=fs.readFileSync(f);console.log("Klartext in der Datei:",/select|\+49|data:image|lookgood/.test(raw.toString("latin1")));
 const T=async(l,pw,s)=>{try{const r=await B.restore(b,pw,s);console.log(l,JSON.stringify(r))}catch(e){console.log(l,"→",e.bk||e.message)}};
 const R=x=>require("stream").Readable.from((function*(){for(let i=0;i<x.length;i+=70000)yield x.subarray(i,i+70000)})());
 await T("falsches Passwort","nein nein nein",R(raw));
 await T("abgeschnitten","ein gutes Passwort",R(raw.subarray(0,raw.length-5000)));
 const m=Buffer.from(raw);m[m.length>>1]^=1;await T("1 Bit verändert","ein gutes Passwort",R(m));
 await T("fremde Datei","ein gutes Passwort",R(Buffer.from("hallo welt, das ist keine Sicherung, nur Text 1234567890")));
 console.log("Nach Fehlern leer:",(await b.query("select count(*)::int n from users")).rows[0].n===0);
 t=Date.now();await T("richtig","ein gutes Passwort",R(raw));console.log(Date.now()-t+" ms");
 await T("noch einmal (nicht leer)","ein gutes Passwort",R(raw));
 // Vergleich jeder Tabelle
 const tabs=(await a.query("select table_name t from information_schema.tables where table_schema='public' and table_type='BASE TABLE'")).rows.map(r=>r.t);let bad=0,okc=0;
 for(const t of tabs){const h=async p=>(await p.query(`select count(*)::int n, md5(coalesce(string_agg(md5(row_to_json(x)::text),'' order by md5(row_to_json(x)::text)),'')) h from "${t}" x`)).rows[0];
  const x=await h(a),y=await h(b).catch(()=>({n:"-",h:""}));if(x.h!==y.h){bad++;console.log("  anders:",t,x.n,y.n)}else okc++}
 console.log("Tabellen gleich:",okc,"anders:",bad);
 console.log("nächste Nachricht-ID > max:",(await b.query("select nextval('messages_id_seq')::int > coalesce((select max(id) from messages),0) as ok")).rows[0].ok);
 clearInterval(iv);p.kill();await b.end();await a.end();await adm.end();fs.unlinkSync(f)})().catch(e=>{console.error(e);process.exit(1)});
