const fs=require('fs');const src=fs.readFileSync(process.argv[2],'utf8');const out=new Set();
let i=0;while(i<src.length){const c=src[i];
 if(c==='/'&&src[i+1]==='/'){while(i<src.length&&src[i]!=='\n')i++;continue}
 if(c==='/'&&src[i+1]==='*'){i=src.indexOf('*/',i+2)+2;continue}
 if(c==='"'||c==="'"){let j=i+1,b='';while(j<src.length&&src[j]!==c){if(src[j]==='\\'){b+=src[j+1];j+=2}else{b+=src[j];j++}}out.add(b);i=j+1;continue}
 i++}
console.log(JSON.stringify([...out]))
