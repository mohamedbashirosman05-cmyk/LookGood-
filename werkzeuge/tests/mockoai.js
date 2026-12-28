// Test: OpenAI-Bildbestellung nachahmen, jede bezahlte Bestellung zählen. Steuerung über Dateien im Ordner OAI_DIR
const fs=require('fs'),path=require('path'),o=globalThis.fetch,D=process.env.OAI_DIR;fs.mkdirSync(D,{recursive:true});const sharp=require('../../server/node_modules/sharp');
globalThis.fetch=async(u,i)=>{if(!String(u).startsWith('https://api.openai.com/'))return o(u,i);
 const b=JSON.parse(i.body),c=(()=>{try{return JSON.parse(fs.readFileSync(path.join(D,'steuer.json'),'utf8'))}catch(e){return{}}})();
 fs.appendFileSync(path.join(D,'log.jsonl'),JSON.stringify({url:String(u),auth:i.headers.authorization,model:b.model,size:b.size,quality:b.quality,store:b.store,moderation:b.moderation,sid:b.safety_identifier,prompt:b.prompt,keys:Object.keys(b),n:b.images.length,types:b.images.map(x=>x.image_url.slice(0,22)),len:b.images.map(x=>x.image_url.length)})+'\n');
 if(c.dump)b.images.forEach((x,k)=>fs.writeFileSync(path.join(D,'in'+k+'.jpg'),Buffer.from(x.image_url.split(',')[1],'base64')));
 await new Promise(r=>setTimeout(r,c.ms==null?600:c.ms));
 if(c.fail)return new Response(JSON.stringify({error:c.fail.e}),{status:c.fail.s});
 const img=c.echt&&b.images.length!==4?await sharp(Buffer.from(b.images[0].image_url.split(',')[1],'base64')).png().toBuffer():c.echt?fs.readFileSync(path.join(D,'..','try_echt.png')):await sharp({create:{width:848,height:1264,channels:3,background:{r:Math.random()*255|0,g:120,b:150}}}).png().toBuffer();
 return new Response(JSON.stringify({created:1,data:[{b64_json:img.toString('base64')}],usage:c.nousage?undefined:{input_tokens:3200,input_tokens_details:{image_tokens:2700,text_tokens:500},output_tokens:1500,total_tokens:4700}}),{status:200})};
