/* LOOK GOOD – lebendige Figur: ein Foto, ganz leicht bewegt (Atmen, Gewicht verlagern, Kopf). WebGL, kostenlos, auf dem Gerät. */
function lgLive(cv,img,opt){opt=opt||{};var gl=cv.getContext("webgl",{premultipliedAlpha:false,alpha:false,antialias:true});if(!gl)return null;
 var VS="attribute vec2 a;uniform float t,amp;uniform vec2 asp;varying vec2 v;"
 +"float ss(float a,float b,float x){return smoothstep(a,b,x);}"
 +"void main(){vec2 u=a;float ny=u.y,cx=u.x-.5;"
 +"float wx=1.-ss(.26,.46,abs(cx));"
 +"float br=.5-.5*cos(6.2831*t/4.6);"
 +"float up=1.-ss(.30,.56,ny);"
 +"float dy=-.0030*amp*br*up*wx;"
 +"float chest=exp(-pow((ny-.31)/.09,2.));float dx=cx*.016*amp*br*chest*wx;"
 +"float sw=sin(6.2831*t/8.3)*.65+sin(6.2831*t/13.7+.8)*.35;"
 +"float ws=pow(clamp((.95-ny)/.86,0.,1.),1.3);dx+=.0060*amp*sw*ws*wx;"
 +"float hd=1.-ss(.17,.25,ny);dx+=sin(6.2831*t/6.7+1.3)*.0018*amp*hd*wx;dy+=sin(6.2831*t/9.1)*.0008*amp*hd*wx;"
 +"float ed=ss(0.,.05,ny)*ss(0.,.05,1.-ny)*ss(0.,.05,u.x)*ss(0.,.05,1.-u.x);vec2 p=u+vec2(dx,dy)*ed;"
 +"float z=1.02+.010*amp*(.5-.5*cos(6.2831*t/24.));vec2 q=(p-vec2(.5,.62))*z+vec2(.5,.62);"
 +"v=u;gl_Position=vec4((q.x*2.-1.)*asp.x,(1.-q.y*2.)*asp.y,0.,1.);}";
 var FS="precision mediump float;uniform sampler2D s;varying vec2 v;void main(){gl_FragColor=texture2D(s,v);}";
 function sh(tp,src){var o=gl.createShader(tp);gl.shaderSource(o,src);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o}
 var pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
 var GX=40,GY=64,pts=[],idx=[];for(var y=0;y<=GY;y++)for(var x=0;x<=GX;x++)pts.push(x/GX,y/GY);
 for(y=0;y<GY;y++)for(x=0;x<GX;x++){var i=y*(GX+1)+x;idx.push(i,i+1,i+GX+1,i+1,i+GX+2,i+GX+1)}
 var vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(pts),gl.STATIC_DRAW);
 var ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW);
 var al=gl.getAttribLocation(pr,"a");gl.enableVertexAttribArray(al);gl.vertexAttribPointer(al,2,gl.FLOAT,false,0,0);
 var tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);
 var ut=gl.getUniformLocation(pr,"t"),ua=gl.getUniformLocation(pr,"amp"),uas=gl.getUniformLocation(pr,"asp");
 /* „cover“: Bild füllt die Fläche wie object-fit:cover */
 function draw(t){var W=cv.width,H=cv.height,ia=img.width/img.height,ca=W/H,sx=1,sy=1;if(ia>ca)sx=ia/ca;else sy=ca/ia;
   gl.viewport(0,0,W,H);gl.uniform1f(ut,t);gl.uniform1f(ua,opt.amp==null?1:opt.amp);gl.uniform2f(uas,sx,sy);gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0)}
 return{draw:draw}}
if(typeof module!=="undefined")module.exports={lgLive:lgLive};
