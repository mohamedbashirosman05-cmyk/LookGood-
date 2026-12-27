/* ===== Kleidungsfotos kostenlos schön machen (27.12.2026) =====
   Auf dem Handy, ohne Kosten: Freistell-KI u2netp (rembg, Apache-2.0) über onnxruntime-web (MIT), Dateien vom eigenen Server (/m/v1/).
   Danach lgRefine (sauberer Rand, Krümel weg, Farbsaum weg) und lgStudio (gerade, Licht, Form, Schatten, mittig, gleich groß).
   Bezahlte KI (Server /api/tryon/item, Google) hat Vorrang, sobald Guthaben da ist. Ohne Server (Datei, GitHub Pages, Online-Ansicht) bleibt das alte Ausschneiden. */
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
/* LOOK GOOD – Produktbild-Look für freigestellte Kleidung (läuft auf dem Gerät, kostenlos).
   Eingabe: RGBA (Alpha = Freistellung), w, h. Ausgabe: {rgba, w, h} quadratisch, Teil mittig, gerade, Licht + Form + Schärfe. */
function lgStudio(src,w,h,o){o=o||{};var i,x,y;
 function boxF(A,w,h,r){var N=w*h,T=new Float32Array(N),O=new Float32Array(N),d=2*r+1;
  for(y=0;y<h;y++){var row=y*w,s=0;for(x=-r;x<=r;x++)s+=A[row+(x<0?0:x>=w?w-1:x)];for(x=0;x<w;x++){T[row+x]=s/d;var xa=x+r+1,xr=x-r;s+=A[row+(xa>=w?w-1:xa)]-A[row+(xr<0?0:xr)]}}
  for(x=0;x<w;x++){var s2=0;for(y=-r;y<=r;y++)s2+=T[(y<0?0:y>=h?h-1:y)*w+x];for(y=0;y<h;y++){O[y*w+x]=s2/d;var ya=y+r+1,yr=y-r;s2+=T[(ya>=h?h-1:ya)*w+x]-T[(yr<0?0:yr)*w+x]}}return O}
 function blur(A,w,h,r){return boxF(boxF(A,w,h,Math.max(1,r>>1)),w,h,Math.max(1,r>>1))}
 /* 1) gerade ausrichten: Kleidung ist links/rechts symmetrisch → Winkel mit der besten Spiegel-Symmetrie */
 function alphaAt(A,w,h,fx,fy){var x0=Math.floor(fx),y0=Math.floor(fy);if(x0<0||y0<0||x0>=w-1||y0>=h-1)return 0;var dx=fx-x0,dy=fy-y0,k=y0*w+x0;
  return A[k]*(1-dx)*(1-dy)+A[k+1]*dx*(1-dy)+A[k+w]*(1-dx)*dy+A[k+w+1]*dx*dy}
 var sc=Math.min(1,140/Math.max(w,h)),sw=Math.max(8,Math.round(w*sc)),sh=Math.max(8,Math.round(h*sc)),A0=new Float32Array(w*h);for(i=0;i<w*h;i++)A0[i]=src[i*4+3]/255;
 var sm=new Float32Array(sw*sh);for(y=0;y<sh;y++)for(x=0;x<sw;x++)sm[y*sw+x]=alphaAt(A0,w,h,(x+.5)/sc-.5,(y+.5)/sc-.5);
 var cx=0,cy=0,ct=0;for(y=0;y<sh;y++)for(x=0;x<sw;x++){var v=sm[y*sw+x];cx+=v*x;cy+=v*y;ct+=v}cx/=ct||1;cy/=ct||1;
 var G=Math.ceil(Math.hypot(sw,sh)),rot=new Float32Array(G*G);
 function sym(deg){var t=deg*Math.PI/180,c=Math.cos(t),s=Math.sin(t),g2=G/2;rot.fill(0);var mx=0,n=0;
  for(y=0;y<G;y++)for(x=0;x<G;x++){var X=x-g2,Y=y-g2,u=c*X+s*Y+cx,vv=-s*X+c*Y+cy,a=alphaAt(sm,sw,sh,u,vv);rot[y*G+x]=a;mx+=a*x;n+=a}
  mx/=n||1;var inter=0;for(y=0;y<G;y++)for(x=0;x<G;x++){var a2=rot[y*G+x];if(!a2)continue;var xm=Math.round(2*mx-x);if(xm<0||xm>=G)continue;inter+=Math.min(a2,rot[y*G+xm])}return inter/(n||1)}
 var s0=sym(0),best=0,bs=s0;for(var dg=-24;dg<=24;dg+=2){if(!dg)continue;var sv=sym(dg);if(sv>bs){bs=sv;best=dg}}
 if(best){for(var d2=best-1.5;d2<=best+1.5;d2+=.5){var sv2=sym(d2);if(sv2>bs){bs=sv2;best=d2}}}
 var ang=(bs-s0>.035&&bs>.8&&Math.abs(best)>=1.5&&Math.abs(best)<=18)?best:0;
 /* drehen (bilinear), Leinwand passt sich an */
 var W=w,H=h,P=src;if(ang){var t=ang*Math.PI/180,c=Math.cos(t),s=Math.sin(t);W=Math.ceil(Math.abs(w*c)+Math.abs(h*s));H=Math.ceil(Math.abs(w*s)+Math.abs(h*c));P=new Uint8ClampedArray(W*H*4);
  for(y=0;y<H;y++)for(x=0;x<W;x++){var X=x-W/2,Y=y-H/2,u=c*X+s*Y+w/2,vv=-s*X+c*Y+h/2,x0=Math.floor(u),y0=Math.floor(vv);if(x0<0||y0<0||x0>=w-1||y0>=h-1)continue;
   var dx=u-x0,dy=vv-y0,k=(y0*w+x0)*4,o4=(y*W+x)*4,w00=(1-dx)*(1-dy),w10=dx*(1-dy),w01=(1-dx)*dy,w11=dx*dy;
   var a00=src[k+3]*w00,a10=src[k+7]*w10,a01=src[k+w*4+3]*w01,a11=src[k+w*4+7]*w11,as=a00+a10+a01+a11;if(as<=0)continue;
   for(var q=0;q<3;q++)P[o4+q]=(src[k+q]*a00+src[k+4+q]*a10+src[k+w*4+q]*a01+src[k+w*4+4+q]*a11)/as;P[o4+3]=as}}
 var N=W*H,A=new Float32Array(N);for(i=0;i<N;i++)A[i]=P[i*4+3]/255;
 /* Umriss leicht glätten (kleine Zacken weg) */
 var bx0=W,by0=H,bx1=0,by1=0;for(y=0;y<H;y++)for(x=0;x<W;x++)if(A[y*W+x]>.5){if(x<bx0)bx0=x;if(x>bx1)bx1=x;if(y<by0)by0=y;if(y>by1)by1=y}
 var size=Math.max(bx1-bx0,by1-by0,8),rr=Math.max(1,Math.round(size*.004)),As=blur(A,W,H,rr*2);
 for(i=0;i<N;i++){var e=(As[i]-.3)/.4;e=e<0?0:e>1?1:e;A[i]=Math.min(A[i],e*e*(3-2*e)*1.0+(A[i]>.98&&As[i]>.6?1:0))}
 /* 2) Licht: Helligkeit L, großes Licht-Gefälle ausgleichen, Falten glätten (Aufdrucke bleiben scharf) */
 var R=new Float32Array(N),Gc=new Float32Array(N),B=new Float32Array(N),L=new Float32Array(N),M=new Float32Array(N);
 for(i=0;i<N;i++){R[i]=P[i*4]/255;Gc[i]=P[i*4+1]/255;B[i]=P[i*4+2]/255;L[i]=R[i]*.299+Gc[i]*.587+B[i]*.114;M[i]=A[i]>.6?1:0}
 var LM=new Float32Array(N);for(i=0;i<N;i++)LM[i]=L[i]*M[i];
 var r1=Math.max(4,Math.round(size*.09)),bL=blur(LM,W,H,r1),bM=blur(M,W,H,r1),mean=0,cnt=0;for(i=0;i<N;i++)if(M[i]){mean+=L[i];cnt++}mean/=cnt||1;
 var F=new Float32Array(N);for(i=0;i<N;i++){var lb=bM[i]>.05?bL[i]/bM[i]:mean;F[i]=M[i]||A[i]>.05?L[i]*Math.pow((mean+.02)/(lb+.02),o.flat==null?.65:o.flat):L[i]}
 /* Falten glätten: Guided Filter mit sich selbst (weiche Übergänge glätten, harte Kanten bleiben) */
 var gr=Math.max(2,Math.round(size*.014)),eps=o.eps||.0016,mI=blur(F,W,H,gr),II=new Float32Array(N);for(i=0;i<N;i++)II[i]=F[i]*F[i];
 var mII=blur(II,W,H,gr),a1=new Float32Array(N),b1=new Float32Array(N);for(i=0;i<N;i++){var vr=mII[i]-mI[i]*mI[i];a1[i]=vr/(vr+eps);b1[i]=mI[i]-a1[i]*mI[i]}
 var ma=blur(a1,W,H,gr),mb=blur(b1,W,H,gr),S=new Float32Array(N),keep=o.keep==null?.42:o.keep;for(i=0;i<N;i++){var gs=ma[i]*F[i]+mb[i];S[i]=gs+(F[i]-gs)*keep}
 /* dunkle Kleidung aufhellen (schwarz → sattes Dunkelgrau mit sichtbaren Details), helle nicht ausbrennen */
 var hs=[];for(i=0;i<N;i+=3)if(M[i])hs.push(S[i]);hs.sort(function(p,q){return p-q});var med=hs.length?hs[hs.length>>1]:.5,p98=hs.length?hs[Math.floor(hs.length*.98)]:1;
 var gam=1;if(med<.21)gam=Math.max(.5,Math.log(.2)/Math.log(Math.max(med,.01)));
 var gain=p98>0&&gam===1&&med>.3&&p98<.88?Math.min(1.08,.92/p98):1;
 /* Farbstich: dunkle, fast farblose Teile (schwarz, anthrazit) werden neutral – echte Farben (Navy, Rot) bleiben */
 var mc=[0,0,0],nm=0;for(i=0;i<N;i+=2)if(M[i]){mc[0]+=R[i]-L[i];mc[1]+=Gc[i]-L[i];mc[2]+=B[i]-L[i];nm++}mc=mc.map(function(v){return v/(nm||1)});
 var mcl=Math.hypot(mc[0],mc[1],mc[2]),rel=mcl/Math.max(med,.03),blu=mc[2]>.02&&mc[2]>mc[0]&&mc[2]>mc[1],kc=blu?(rel<.3?.35:0):Math.max(0,Math.min(1,1-(rel-.35)/.3));if(med>.45)kc*=.5;
 for(i=0;i<N;i++){R[i]-=mc[0]*kc;Gc[i]-=mc[1]*kc;B[i]-=mc[2]*kc}
 /* 3) Form: Kanten runden sich weg (wie ein getragenes, gefülltes Teil) – Abstand zum Rand → Höhe → Licht von oben links */
 var D=new Float32Array(N),INF=1e9;for(i=0;i<N;i++)D[i]=A[i]>.5?INF:0;
 for(y=0;y<H;y++)for(x=0;x<W;x++){var k2=y*W+x;if(!D[k2])continue;var m=D[k2];if(x>0)m=Math.min(m,D[k2-1]+1);if(y>0){m=Math.min(m,D[k2-W]+1);if(x>0)m=Math.min(m,D[k2-W-1]+1.414);if(x<W-1)m=Math.min(m,D[k2-W+1]+1.414)}D[k2]=m}
 for(y=H-1;y>=0;y--)for(x=W-1;x>=0;x--){var k3=y*W+x;if(!D[k3])continue;var m2=D[k3];if(x<W-1)m2=Math.min(m2,D[k3+1]+1);if(y<H-1){m2=Math.min(m2,D[k3+W]+1);if(x<W-1)m2=Math.min(m2,D[k3+W+1]+1.414);if(x>0)m2=Math.min(m2,D[k3+W-1]+1.414)}D[k3]=m2}
 var RD=size*(o.round||.065),Hm=new Float32Array(N);for(i=0;i<N;i++){var tt=Math.min(D[i]/RD,1);Hm[i]=Math.sqrt(1-(1-tt)*(1-tt))*RD*.55}
 Hm=blur(Hm,W,H,Math.max(2,Math.round(size*.006)));
 var lx=-.38,ly=-.52,lz=.76,ln=Math.hypot(lx,ly,lz);lx/=ln;ly/=ln;lz/=ln;var hx=lx,hy=ly,hz=lz+1,hn=Math.hypot(hx,hy,hz);hx/=hn;hy/=hn;hz/=hn;
 var out=new Uint8ClampedArray(N*4),str=o.shade==null?(med>.55?.42:.55):o.shade,dark=med<.21;
 for(y=0;y<H;y++)for(x=0;x<W;x++){var k4=y*W+x;if(A[k4]<=.003)continue;
  var gx=(x>0&&x<W-1)?(Hm[k4+1]-Hm[k4-1])/2:0,gy=(y>0&&y<H-1)?(Hm[k4+W]-Hm[k4-W])/2:0,nz=1/Math.hypot(gx,gy,1),nx=-gx*nz,ny=-gy*nz;
  var dif=Math.max(0,nx*lx+ny*ly+nz*lz)/lz,shade=1+str*(dif-1),tt2=Math.min(D[k4]/RD,1),ao=1-(med>.55?.1:.14)*(1-tt2)*(1-tt2),vert=1.05-.1*((y-by0)/Math.max(1,by1-by0));
  var spec=Math.pow(Math.max(0,nx*hx+ny*hy+nz*hz),28)*(dark?.16:.07)*(1-tt2);
  var lo=Math.pow(Math.max(S[k4],0),gam)*gain,li=L[k4]>.004?L[k4]:.004,ratio=lo/li,cf=Math.min(ratio,dark?1.25:1.08)*(dark?(1-.45*kc):1),f2=shade*ao*vert;
  var rgb=[R[k4],Gc[k4],B[k4]];for(var q2=0;q2<3;q2++){var v2=(lo+(rgb[q2]-li)*cf)*f2+spec;if(v2>.9)v2=.9+.1*(1-Math.exp(-(v2-.9)/.1));out[k4*4+q2]=v2*255}
  out[k4*4+3]=A[k4]*255}
 /* 4) leicht schärfen */
 var Lo=new Float32Array(N);for(i=0;i<N;i++)Lo[i]=(out[i*4]+out[i*4+1]+out[i*4+2])/3;var Lb2=boxF(Lo,W,H,1);
 for(i=0;i<N;i++){if(A[i]<.5)continue;var dl=(Lo[i]-Lb2[i])*.5;out[i*4]+=dl;out[i*4+1]+=dl;out[i*4+2]+=dl}
 /* 5) quadratisch, mittig, gleiche Größe (Teil füllt 84 %) */
 var bw=bx1-bx0+1,bh=by1-by0+1,Q=Math.round(Math.max(bw,bh)/(o.fill||.84)),res=new Uint8ClampedArray(Q*Q*4),ox=Math.round((Q-bw)/2)-bx0,oy=Math.round((Q-bh)/2)-by0;
 for(y=0;y<H;y++){var ty=y+oy;if(ty<0||ty>=Q)continue;for(x=0;x<W;x++){var tx=x+ox;if(tx<0||tx>=Q)continue;var si=(y*W+x)*4,di=(ty*Q+tx)*4;res[di]=out[si];res[di+1]=out[si+1];res[di+2]=out[si+2];res[di+3]=out[si+3]}}
 return{rgba:res,w:Q,h:Q,angle:ang,dark:dark}}
var KLD={p:null};
function kldCan(){return /^https?:$/.test(location.protocol)&&!/claude|github\.io|usercontent/.test(location.hostname)&&!!window.WebAssembly&&!!window.Promise}
function kldWait(){return new Promise(function(r){setTimeout(r,20)})}
function kldOrt(){if(KLD.p)return KLD.p;
  KLD.p=new Promise(function(ok,no){if(!kldCan()){no(new Error("off"));return}if(window.ort){ok(window.ort);return}
    var s=document.createElement("script");s.src="/m/v1/ort.wasm.min.js";s.async=true;s.onload=function(){window.ort?ok(window.ort):no(new Error("ort"))};s.onerror=function(){no(new Error("load"))};document.head.appendChild(s)})
  .then(function(ort){ort.env.wasm.wasmPaths="/m/v1/";ort.env.wasm.numThreads=1;ort.env.wasm.proxy=false;
    return ort.InferenceSession.create("/m/v1/u2netp.onnx",{executionProviders:["wasm"],graphOptimizationLevel:"all"})})
  .catch(function(e){KLD.p=null;throw e});return KLD.p}
/* Maske 320×320 → auf Arbeitsgröße */
function kldMask(ses,cv){var S=320,c=document.createElement("canvas");c.width=S;c.height=S;var g=c.getContext("2d",{willReadFrequently:true});g.imageSmoothingQuality="high";g.drawImage(cv,0,0,S,S);
  var d=g.getImageData(0,0,S,S).data,N=S*S,x=new Float32Array(3*N),mx=1,i,k;for(i=0;i<N;i++)for(k=0;k<3;k++)if(d[i*4+k]>mx)mx=d[i*4+k];
  var mean=[.485,.456,.406],sd=[.229,.224,.225];for(i=0;i<N;i++)for(k=0;k<3;k++)x[k*N+i]=(d[i*4+k]/mx-mean[k])/sd[k];
  var feeds={};feeds[ses.inputNames[0]]=new window.ort.Tensor("float32",x,[1,3,S,S]);
  return ses.run(feeds).then(function(o){var a=o[ses.outputNames[0]].data,lo=1e9,hi=-1e9;for(i=0;i<N;i++){if(a[i]<lo)lo=a[i];if(a[i]>hi)hi=a[i]}
    var m=document.createElement("canvas");m.width=S;m.height=S;var mg=m.getContext("2d"),id=mg.createImageData(S,S);
    for(i=0;i<N;i++){var v=Math.round(255*(a[i]-lo)/((hi-lo)||1));id.data[i*4]=id.data[i*4+1]=id.data[i*4+2]=v;id.data[i*4+3]=255}mg.putImageData(id,0,0);
    var W=cv.width,H=cv.height,u=document.createElement("canvas");u.width=W;u.height=H;var ug=u.getContext("2d",{willReadFrequently:true});ug.imageSmoothingQuality="high";ug.drawImage(m,0,0,W,H);
    var ud=ug.getImageData(0,0,W,H).data,M=new Uint8Array(W*H);for(i=0;i<W*H;i++)M[i]=ud[i*4];return M})}
function kldJpg(im,px){var iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height,s=Math.min(1,px/Math.max(iw,ih)),c=document.createElement("canvas");c.width=Math.round(iw*s);c.height=Math.round(ih*s);
  var g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.imageSmoothingQuality="high";g.drawImage(im,0,0,c.width,c.height);return c.toDataURL("image/jpeg",.85)}
/* ganzes Foto → {img (Produktbild mit transparentem Grund), photo (Original klein), edge (am Bildrand abgeschnitten)} */
function kldProcess(im,keepPhoto){return kldOrt().then(function(ses){
  var iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height,s=Math.min(1,900/Math.max(iw,ih)),W=Math.max(1,Math.round(iw*s)),H=Math.max(1,Math.round(ih*s));
  var c=document.createElement("canvas");c.width=W;c.height=H;var g=c.getContext("2d",{willReadFrequently:true});g.fillStyle="#fff";g.fillRect(0,0,W,H);g.imageSmoothingQuality="high";g.drawImage(im,0,0,W,H);
  return kldMask(ses,c).then(function(M){return kldWait().then(function(){
    var r=lgRefine(g.getImageData(0,0,W,H).data,W,H,M);if(!r||r.area<.015)throw new Error("empty");
    return kldWait().then(function(){var st=lgStudio(r.rgba,r.w,r.h),o=document.createElement("canvas");o.width=st.w;o.height=st.h;o.getContext("2d").putImageData(new ImageData(st.rgba,st.w,st.h),0,0);
      var T=Math.min(640,st.w),t=document.createElement("canvas");t.width=T;t.height=T;var tg=t.getContext("2d");tg.imageSmoothingQuality="high";tg.drawImage(o,0,0,T,T);
      var img=t.toDataURL("image/webp",.92);if(img.indexOf("data:image/webp")!==0)img=t.toDataURL("image/png");
      return{img:img,photo:keepPhoto?kldJpg(im,800):"",edge:Math.max(r.cut.t,r.cut.b,r.cut.l,r.cut.r)>.22}})})})})}
/* Formular „Neues Teil“: Foto sofort aufbereiten (bezahlte KI hat Vorrang, wenn sie ein Bild liefert) */
function kldForm(st,pv,im,ai,r,sv){if(!kldCan()||!r||!r.im)return false;
  st.kbusy=true;pv.classList.add("busy");sv.disabled=true;sv.textContent=tr("Wird aufbereitet …");ai.textContent=tr("Dein Foto wird aufbereitet …");
  var to=setTimeout(function(){fin(null)},60000),done=false;
  function fin(o){if(done)return;done=true;clearTimeout(to);st.kbusy=false;if(!panel.contains(pv))return;
    if(!st.busy){pv.classList.remove("busy");sv.disabled=false;sv.textContent=tr("Speichern")}
    if(st.srv)return;
    if(o){st.img=o.img;st.stu=true;st.clean=false;r.photo=o.photo;im.src=o.img;pv.classList.add("stu");
      if(ai.textContent===tr("Dein Foto wird aufbereitet …")||ai.textContent===tr("Die KI stellt dein Teil frei und erkennt, was es ist …"))ai.textContent=o.edge?tr("Tipp: Das Teil ist am Bildrand abgeschnitten. Fotografiere es ganz, dann wird das Bild noch schöner."):""}
    else if(ai.textContent===tr("Dein Foto wird aufbereitet …"))ai.textContent=r.cut?"":tr("Tipp: Mit einem ruhigen, hellen Hintergrund wird das Teil sauber ausgeschnitten.")}
  kldWait().then(function(){return kldProcess(r.im,true)}).then(fin,function(){fin(null)});return true}
/* schon im Hintergrund laden, sobald jemand ein Teil hinzufügen will */
addItem=(function(o){return function(k,sub){if(kldCan())kldOrt().catch(function(){});return o.apply(this,arguments)}})(addItem);
/* „Foto verbessern“ für Teile, die vorher gespeichert wurden */
function kldImprove(it){panel.textContent="";var hd=el("div","wsh-h");hd.appendChild(el("h3","","Foto verbessern"));var x=el("button","wclose");x.type="button";x.innerHTML=wico("x");x.setAttribute("aria-label",tr("Schließen"));x.onclick=function(){catSheet(it.cat,true)};hd.appendChild(x);panel.appendChild(hd);
  var row=el("div","kldab"),a=el("figure",""),b=el("figure","");var ia=document.createElement("img");ia.src=it.img;ia.alt="";a.appendChild(ia);a.appendChild(el("figcaption","","Vorher"));
  var ib=document.createElement("img");ib.alt="";b.className="kldnew busy";b.appendChild(ib);b.appendChild(el("span","wpvshim"));b.appendChild(el("figcaption","","Nachher"));row.appendChild(a);row.appendChild(b);panel.appendChild(row);
  var msg=el("p","fine kldmsg","Dein Foto wird aufbereitet …");panel.appendChild(msg);
  var ok=el("button","btn primary","Übernehmen");ok.type="button";ok.disabled=true;panel.appendChild(ok);var cn=el("button","link","Abbrechen");cn.type="button";cn.onclick=function(){catSheet(it.cat,true)};panel.appendChild(cn);wSheet();
  var src=new Image();src.onload=function(){kldWait().then(function(){return kldProcess(src,false)}).then(function(o){if(!panel.contains(ok))return;ib.src=o.img;b.classList.remove("busy");msg.textContent=tr("Kostenlos, direkt auf deinem Handy.");ok.disabled=false;
      ok.onclick=function(){it.img=o.img;it.stu=1;it.clean=false;idbDo("readwrite",function(s){return s.put(it)});WNEW=it.id;catSheet(it.cat,true);say("Foto verbessert");if(typeof wdPhotoShow==="function")try{wdPhotoShow()}catch(e){}}},
    function(){if(!panel.contains(ok))return;b.classList.remove("busy");msg.textContent=tr("Das Foto konnte nicht verbessert werden.")})};
  src.onerror=function(){msg.textContent=tr("Das Foto konnte nicht verbessert werden.")};src.src=it.photo||it.img}
delItem=(function(o){return function(it){o.apply(this,arguments);if(!kldCan()||it.stu||it.clean)return;var g=panel.querySelector(".wacts");if(!g)return;
  var b=el("button","btn kldb");b.type="button";b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5 13.6 8 18 9.6 13.6 11.2 12 15.7 10.4 11.2 6 9.6 10.4 8z"/><path d="M18.5 14.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/></svg>';
  b.appendChild(el("span","","Foto verbessern"));b.onclick=function(){kldImprove(it)};g.insertBefore(b,g.firstChild)}})(delItem);
