/* LOOK GOOD – Kleidungsfoto aufbereiten (läuft auf dem Gerät). Eingabe: RGBA-Bild (w,h) + Maske (0..255, gleiche Größe).
   Ausgabe: {rgba, w, h, cut:{t,r,b,l}} – freigestellt, Kanten weich, Farbsaum entfernt, Licht/Farbe sanft korrigiert, geschärft, zugeschnitten. */
function lgRefine(px,w,h,mask,o){o=o||{};var N=w*h,i,j,x,y;
 /* 1) binär + Komponenten: größte behalten (+ große Nebenteile wie zweiter Schuh) */
 var B=new Uint8Array(N);for(i=0;i<N;i++)B[i]=mask[i]>127?1:0;
 function comps(M,val){var lab=new Int32Array(N).fill(-1),sizes=[],q=new Int32Array(N),touch=[];for(var s=0;s<N;s++){if(M[s]!==val||lab[s]>=0)continue;var id=sizes.length,qh=0,qt=0,n=0,tb=false;q[qt++]=s;lab[s]=id;
   while(qh<qt){var k=q[qh++];n++;var kx=k%w,ky=(k/w)|0;if(kx===0||ky===0||kx===w-1||ky===h-1)tb=true;
    if(kx>0&&M[k-1]===val&&lab[k-1]<0){lab[k-1]=id;q[qt++]=k-1}if(kx<w-1&&M[k+1]===val&&lab[k+1]<0){lab[k+1]=id;q[qt++]=k+1}
    if(ky>0&&M[k-w]===val&&lab[k-w]<0){lab[k-w]=id;q[qt++]=k-w}if(ky<h-1&&M[k+w]===val&&lab[k+w]<0){lab[k+w]=id;q[qt++]=k+w}}
   sizes.push(n);touch.push(tb)}return{lab:lab,sizes:sizes,touch:touch}}
 /* dünne Linien weg: Öffnen (Erosion+Dilatation) mit Radius r */
 var r=Math.max(1,Math.round(Math.min(w,h)*.006));
 function erode(M,r){var T=new Uint8Array(N),O=new Uint8Array(N);for(y=0;y<h;y++){var run=0;for(x=0;x<w;x++){}}
   /* horizontal */for(y=0;y<h;y++)for(x=0;x<w;x++){var ok=1;for(var d=-r;d<=r;d++){var xx=x+d;if(xx<0||xx>=w||!M[y*w+xx]){ok=0;break}}T[y*w+x]=ok}
   for(y=0;y<h;y++)for(x=0;x<w;x++){var ok2=1;for(var d2=-r;d2<=r;d2++){var yy=y+d2;if(yy<0||yy>=h||!T[yy*w+x]){ok2=0;break}}O[y*w+x]=ok2}return O}
 function dilate(M,r){var T=new Uint8Array(N),O=new Uint8Array(N);for(y=0;y<h;y++)for(x=0;x<w;x++){var on=0;for(var d=-r;d<=r;d++){var xx=x+d;if(xx>=0&&xx<w&&M[y*w+xx]){on=1;break}}T[y*w+x]=on}
   for(y=0;y<h;y++)for(x=0;x<w;x++){var on2=0;for(var d2=-r;d2<=r;d2++){var yy=y+d2;if(yy>=0&&yy<h&&T[yy*w+x]){on2=1;break}}O[y*w+x]=on2}return O}
 var Op=dilate(erode(B,r),r);
 var C=comps(Op,1),big=0;for(i=0;i<C.sizes.length;i++)if(C.sizes[i]>C.sizes[big])big=i;
 var keep={};for(i=0;i<C.sizes.length;i++)if(i===big||C.sizes[i]>C.sizes[big]*.18)keep[i]=1;
 var F=new Uint8Array(N);for(i=0;i<N;i++)F[i]=(C.lab[i]>=0&&keep[C.lab[i]])?1:0;
 /* was das Öffnen an echten Kanten weggenommen hat, zurückholen (nur nahe am behaltenen Teil) */
 var Fd=dilate(F,r+1);for(i=0;i<N;i++)if(B[i]&&Fd[i])F[i]=1;
 /* 2) kleine Löcher füllen (z. B. weiße Streifen auf weißem Boden) */
 var area=0;for(i=0;i<N;i++)area+=F[i];var H=comps(F,0);for(i=0;i<N;i++){var L=H.lab[i];if(L>=0&&!H.touch[L]&&H.sizes[L]<area*.02)F[i]=1}
 /* 3) weiche Kante, die dem Bild folgt: Guided Filter (Grauwert als Führung) */
 var I=new Float32Array(N),P=new Float32Array(N);for(i=0;i<N;i++){I[i]=(px[i*4]*.299+px[i*4+1]*.587+px[i*4+2]*.114)/255;P[i]=F[i]}
 function box(A,r){var T=new Float32Array(N),O=new Float32Array(N);for(y=0;y<h;y++){var s=0,row=y*w;for(x=-r;x<=r;x++)s+=A[row+Math.min(w-1,Math.max(0,x))];for(x=0;x<w;x++){T[row+x]=s/(2*r+1);s+=A[row+Math.min(w-1,x+r+1)]-A[row+Math.max(0,x-r)]}}
   for(x=0;x<w;x++){var s2=0;for(y=-r;y<=r;y++)s2+=T[Math.min(h-1,Math.max(0,y))*w+x];for(y=0;y<h;y++){O[y*w+x]=s2/(2*r+1);s2+=T[Math.min(h-1,y+r+1)*w+x]-T[Math.max(0,y-r)*w+x]}}return O}
 var gr=Math.max(2,Math.round(Math.min(w,h)*.004)),eps=2e-3;
 var mI=box(I,gr),mP=box(P,gr),II=new Float32Array(N),IP=new Float32Array(N);for(i=0;i<N;i++){II[i]=I[i]*I[i];IP[i]=I[i]*P[i]}
 var mII=box(II,gr),mIP=box(IP,gr),A=new Float32Array(N),Bb=new Float32Array(N);for(i=0;i<N;i++){var v=mII[i]-mI[i]*mI[i],cv=mIP[i]-mI[i]*mP[i];A[i]=cv/(v+eps);Bb[i]=mP[i]-A[i]*mI[i]}
 var mA=box(A,gr),mB=box(Bb,gr),al=new Float32Array(N);for(i=0;i<N;i++){var a=mA[i]*I[i]+mB[i];a=(a-.08)/.84;al[i]=a<0?0:a>1?1:a}
 /* 4) Farbsaum entfernen: Hintergrundfarbe in der Nähe schätzen, Vordergrund zurückrechnen */
 var bgM=new Float32Array(N),fgM=new Float32Array(N);for(i=0;i<N;i++){bgM[i]=al[i]<.02?1:0;fgM[i]=al[i]>.98?1:0}
 var er=Math.max(3,gr*3),cb=[0,1,2].map(function(c){var t=new Float32Array(N);for(i=0;i<N;i++)t[i]=px[i*4+c]*bgM[i];return box(t,er)}),nb=box(bgM,er);
 var cf=[0,1,2].map(function(c){var t=new Float32Array(N);for(i=0;i<N;i++)t[i]=px[i*4+c]*fgM[i];return box(t,er)}),nf=box(fgM,er);
 var out=new Uint8ClampedArray(N*4);
 for(i=0;i<N;i++){var a2=al[i];for(var c=0;c<3;c++){var v0=px[i*4+c];if(a2>0&&a2<.98){var Bg=nb[i]>1e-3?cb[c][i]/nb[i]:v0,Fe=nf[i]>1e-3?cf[c][i]/nf[i]:v0,Fd2=(v0-(1-a2)*Bg)/Math.max(a2,.15);
     Fd2=Fd2<0?0:Fd2>255?255:Fd2;v0=Fd2*.5+Fe*.5}out[i*4+c]=v0}out[i*4+3]=Math.round(a2*255)}
 /* 5) Licht + Farbe sanft: Weißabgleich nur bei neutralem Hintergrund, Kontrast leicht strecken */
 var sb=[0,0,0],ns=0;for(i=0;i<N;i++)if(al[i]<.02){sb[0]+=px[i*4];sb[1]+=px[i*4+1];sb[2]+=px[i*4+2];ns++}
 var gain=[1,1,1];if(ns>N*.05){var m3=[sb[0]/ns,sb[1]/ns,sb[2]/ns],mm=(m3[0]+m3[1]+m3[2])/3,mxv=Math.max.apply(null,m3),mnv=Math.min.apply(null,m3);
   if(mm>110&&(mxv-mnv)/mm<.28)gain=m3.map(function(v){return 1+(mm/v-1)*.6})}
 var hist=new Uint32Array(256),nf2=0;for(i=0;i<N;i++)if(al[i]>.9){var Lm=(out[i*4]*gain[0]*.299+out[i*4+1]*gain[1]*.587+out[i*4+2]*gain[2]*.114)|0;hist[Lm>255?255:Lm]++;nf2++}
 var acc=0,p99=255,p1=0;for(i=0;i<256;i++){acc+=hist[i];if(acc<nf2*.01)p1=i;if(acc<nf2*.99)p99=i}
 var sc=Math.min(1.22,Math.max(1,240/Math.max(p99,1))),off=Math.min(10,p1)*.5;
 for(i=0;i<N;i++){if(!out[i*4+3])continue;var r0=out[i*4]*gain[0],g0=out[i*4+1]*gain[1],b0=out[i*4+2]*gain[2];r0=(r0-off)*sc;g0=(g0-off)*sc;b0=(b0-off)*sc;
   var l=(r0+g0+b0)/3;r0=l+(r0-l)*1.06;g0=l+(g0-l)*1.06;b0=l+(b0-l)*1.06;out[i*4]=r0;out[i*4+1]=g0;out[i*4+2]=b0}
 /* 6) leicht schärfen (Unscharf maskieren auf dem Licht) */
 var Lc=new Float32Array(N);for(i=0;i<N;i++)Lc[i]=(out[i*4]+out[i*4+1]+out[i*4+2])/3;var Lb=box(Lc,1);
 for(i=0;i<N;i++){if(al[i]<.5)continue;var dlt=(Lc[i]-Lb[i])*.45;out[i*4]+=dlt;out[i*4+1]+=dlt;out[i*4+2]+=dlt}
 /* 7) abgeschnitten? (Teil berührt den Bildrand) */
 var cut={t:0,r:0,b:0,l:0};for(x=0;x<w;x++){if(al[x]>.5)cut.t++;if(al[(h-1)*w+x]>.5)cut.b++}for(y=0;y<h;y++){if(al[y*w]>.5)cut.l++;if(al[y*w+w-1]>.5)cut.r++}
 cut.t/=w;cut.b/=w;cut.l/=h;cut.r/=h;
 /* 8) zuschneiden mit Rand */
 var x0=w,y0=h,x1=-1,y1=-1;for(y=0;y<h;y++)for(x=0;x<w;x++)if(out[(y*w+x)*4+3]>20){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
 if(x1<0)return null;var bw=x1-x0+1,bh=y1-y0+1,m=Math.round(Math.max(bw,bh)*.04),W=bw+2*m,Hh=bh+2*m,res=new Uint8ClampedArray(W*Hh*4);
 for(y=0;y<bh;y++)for(x=0;x<bw;x++){var si=((y0+y)*w+x0+x)*4,di=((y+m)*W+x+m)*4;res[di]=out[si];res[di+1]=out[si+1];res[di+2]=out[si+2];res[di+3]=out[si+3]}
 return{rgba:res,w:W,h:Hh,cut:cut,area:area/N}}
if(typeof module!=="undefined")module.exports={lgRefine:lgRefine};
