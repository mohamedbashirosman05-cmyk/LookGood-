/* QR-Code-Generator – Copyright (c) 2009 Kazuhiko Arase, MIT-Lizenz */
var qrcode=function(){var t=function(t,r){var e=t,n=g[r],o=null,i=0,a=null,u=[],f={},c=function(t,r){o=function(t){for(var r=new Array(t),e=0;e<t;e+=1){r[e]=new Array(t);for(var n=0;n<t;n+=1)r[e][n]=null}return r}(i=4*e+17),l(0,0),l(i-7,0),l(0,i-7),s(),h(),d(t,r),e>=7&&v(t),null==a&&(a=p(e,n,u)),w(a,r)},l=function(t,r){for(var e=-1;e<=7;e+=1)if(!(t+e<=-1||i<=t+e))for(var n=-1;n<=7;n+=1)r+n<=-1||i<=r+n||(o[t+e][r+n]=0<=e&&e<=6&&(0==n||6==n)||0<=n&&n<=6&&(0==e||6==e)||2<=e&&e<=4&&2<=n&&n<=4)},h=function(){for(var t=8;t<i-8;t+=1)null==o[t][6]&&(o[t][6]=t%2==0);for(var r=8;r<i-8;r+=1)null==o[6][r]&&(o[6][r]=r%2==0)},s=function(){for(var t=B.getPatternPosition(e),r=0;r<t.length;r+=1)for(var n=0;n<t.length;n+=1){var i=t[r],a=t[n];if(null==o[i][a])for(var u=-2;u<=2;u+=1)for(var f=-2;f<=2;f+=1)o[i+u][a+f]=-2==u||2==u||-2==f||2==f||0==u&&0==f}},v=function(t){for(var r=B.getBCHTypeNumber(e),n=0;n<18;n+=1){var a=!t&&1==(r>>n&1);o[Math.floor(n/3)][n%3+i-8-3]=a}for(n=0;n<18;n+=1){a=!t&&1==(r>>n&1);o[n%3+i-8-3][Math.floor(n/3)]=a}},d=function(t,r){for(var e=n<<3|r,a=B.getBCHTypeInfo(e),u=0;u<15;u+=1){var f=!t&&1==(a>>u&1);u<6?o[u][8]=f:u<8?o[u+1][8]=f:o[i-15+u][8]=f}for(u=0;u<15;u+=1){f=!t&&1==(a>>u&1);u<8?o[8][i-u-1]=f:u<9?o[8][15-u-1+1]=f:o[8][15-u-1]=f}o[i-8][8]=!t},w=function(t,r){for(var e=-1,n=i-1,a=7,u=0,f=B.getMaskFunction(r),c=i-1;c>0;c-=2)for(6==c&&(c-=1);;){for(var g=0;g<2;g+=1)if(null==o[n][c-g]){var l=!1;u<t.length&&(l=1==(t[u]>>>a&1)),f(n,c-g)&&(l=!l),o[n][c-g]=l,-1==(a-=1)&&(u+=1,a=7)}if((n+=e)<0||i<=n){n-=e,e=-e;break}}},p=function(t,r,e){for(var n=A.getRSBlocks(t,r),o=b(),i=0;i<e.length;i+=1){var a=e[i];o.put(a.getMode(),4),o.put(a.getLength(),B.getLengthInBits(a.getMode(),t)),a.write(o)}var u=0;for(i=0;i<n.length;i+=1)u+=n[i].dataCount;if(o.getLengthInBits()>8*u)throw"code length overflow. ("+o.getLengthInBits()+">"+8*u+")";for(o.getLengthInBits()+4<=8*u&&o.put(0,4);o.getLengthInBits()%8!=0;)o.putBit(!1);for(;!(o.getLengthInBits()>=8*u||(o.put(236,8),o.getLengthInBits()>=8*u));)o.put(17,8);return function(t,r){for(var e=0,n=0,o=0,i=new Array(r.length),a=new Array(r.length),u=0;u<r.length;u+=1){var f=r[u].dataCount,c=r[u].totalCount-f;n=Math.max(n,f),o=Math.max(o,c),i[u]=new Array(f);for(var g=0;g<i[u].length;g+=1)i[u][g]=255&t.getBuffer()[g+e];e+=f;var l=B.getErrorCorrectPolynomial(c),h=k(i[u],l.getLength()-1).mod(l);for(a[u]=new Array(l.getLength()-1),g=0;g<a[u].length;g+=1){var s=g+h.getLength()-a[u].length;a[u][g]=s>=0?h.getAt(s):0}}var v=0;for(g=0;g<r.length;g+=1)v+=r[g].totalCount;var d=new Array(v),w=0;for(g=0;g<n;g+=1)for(u=0;u<r.length;u+=1)g<i[u].length&&(d[w]=i[u][g],w+=1);for(g=0;g<o;g+=1)for(u=0;u<r.length;u+=1)g<a[u].length&&(d[w]=a[u][g],w+=1);return d}(o,n)};f.addData=function(t,r){var e=null;switch(r=r||"Byte"){case"Numeric":e=M(t);break;case"Alphanumeric":e=x(t);break;case"Byte":e=m(t);break;case"Kanji":e=L(t);break;default:throw"mode:"+r}u.push(e),a=null},f.isDark=function(t,r){if(t<0||i<=t||r<0||i<=r)throw t+","+r;return o[t][r]},f.getModuleCount=function(){return i},f.make=function(){if(e<1){for(var t=1;t<40;t++){for(var r=A.getRSBlocks(t,n),o=b(),i=0;i<u.length;i++){var a=u[i];o.put(a.getMode(),4),o.put(a.getLength(),B.getLengthInBits(a.getMode(),t)),a.write(o)}var g=0;for(i=0;i<r.length;i++)g+=r[i].dataCount;if(o.getLengthInBits()<=8*g)break}e=t}c(!1,function(){for(var t=0,r=0,e=0;e<8;e+=1){c(!0,e);var n=B.getLostPoint(f);(0==e||t>n)&&(t=n,r=e)}return r}())},f.createTableTag=function(t,r){t=t||2;var e="";e+='<table style="',e+=" border-width: 0px; border-style: none;",e+=" border-collapse: collapse;",e+=" padding: 0px; margin: "+(r=void 0===r?4*t:r)+"px;",e+='">',e+="<tbody>";for(var n=0;n<f.getModuleCount();n+=1){e+="<tr>";for(var o=0;o<f.getModuleCount();o+=1)e+='<td style="',e+=" border-width: 0px; border-style: none;",e+=" border-collapse: collapse;",e+=" padding: 0px; margin: 0px;",e+=" width: "+t+"px;",e+=" height: "+t+"px;",e+=" background-color: ",e+=f.isDark(n,o)?"#000000":"#ffffff",e+=";",e+='"/>';e+="</tr>"}return e+="</tbody>",e+="</table>"},f.createSvgTag=function(t,r,e,n){var o={};"object"==typeof arguments[0]&&(t=(o=arguments[0]).cellSize,r=o.margin,e=o.alt,n=o.title),t=t||2,r=void 0===r?4*t:r,(e="string"==typeof e?{text:e}:e||{}).text=e.text||null,e.id=e.text?e.id||"qrcode-description":null,(n="string"==typeof n?{text:n}:n||{}).text=n.text||null,n.id=n.text?n.id||"qrcode-title":null;var i,a,u,c,g=f.getModuleCount()*t+2*r,l="";for(c="l"+t+",0 0,"+t+" -"+t+",0 0,-"+t+"z ",l+='<svg version="1.1" xmlns="http://www.w3.org/2000/svg"',l+=o.scalable?"":' width="'+g+'px" height="'+g+'px"',l+=' viewBox="0 0 '+g+" "+g+'" ',l+=' preserveAspectRatio="xMinYMin meet"',l+=n.text||e.text?' role="img" aria-labelledby="'+y([n.id,e.id].join(" ").trim())+'"':"",l+=">",l+=n.text?'<title id="'+y(n.id)+'">'+y(n.text)+"</title>":"",l+=e.text?'<description id="'+y(e.id)+'">'+y(e.text)+"</description>":"",l+='<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>',l+='<path d="',a=0;a<f.getModuleCount();a+=1)for(u=a*t+r,i=0;i<f.getModuleCount();i+=1)f.isDark(a,i)&&(l+="M"+(i*t+r)+","+u+c);return l+='" stroke="transparent" fill="black"/>',l+="</svg>"},f.createDataURL=function(t,r){t=t||2,r=void 0===r?4*t:r;var e=f.getModuleCount()*t+2*r,n=r,o=e-r;return I(e,e,(function(r,e){if(n<=r&&r<o&&n<=e&&e<o){var i=Math.floor((r-n)/t),a=Math.floor((e-n)/t);return f.isDark(a,i)?0:1}return 1}))},f.createImgTag=function(t,r,e){t=t||2,r=void 0===r?4*t:r;var n=f.getModuleCount()*t+2*r,o="";return o+="<img",o+=' src="',o+=f.createDataURL(t,r),o+='"',o+=' width="',o+=n,o+='"',o+=' height="',o+=n,o+='"',e&&(o+=' alt="',o+=y(e),o+='"'),o+="/>"};var y=function(t){for(var r="",e=0;e<t.length;e+=1){var n=t.charAt(e);switch(n){case"<":r+="&lt;";break;case">":r+="&gt;";break;case"&":r+="&amp;";break;case'"':r+="&quot;";break;default:r+=n}}return r};return f.createASCII=function(t,r){if((t=t||1)<2)return function(t){t=void 0===t?2:t;var r,e,n,o,i,a=1*f.getModuleCount()+2*t,u=t,c=a-t,g={"██":"█","█ ":"▀"," █":"▄","  ":" "},l={"██":"▀","█ ":"▀"," █":" ","  ":" "},h="";for(r=0;r<a;r+=2){for(n=Math.floor((r-u)/1),o=Math.floor((r+1-u)/1),e=0;e<a;e+=1)i="█",u<=e&&e<c&&u<=r&&r<c&&f.isDark(n,Math.floor((e-u)/1))&&(i=" "),u<=e&&e<c&&u<=r+1&&r+1<c&&f.isDark(o,Math.floor((e-u)/1))?i+=" ":i+="█",h+=t<1&&r+1>=c?l[i]:g[i];h+="\n"}return a%2&&t>0?h.substring(0,h.length-a-1)+Array(a+1).join("▀"):h.substring(0,h.length-1)}(r);t-=1,r=void 0===r?2*t:r;var e,n,o,i,a=f.getModuleCount()*t+2*r,u=r,c=a-r,g=Array(t+1).join("██"),l=Array(t+1).join("  "),h="",s="";for(e=0;e<a;e+=1){for(o=Math.floor((e-u)/t),s="",n=0;n<a;n+=1)i=1,u<=n&&n<c&&u<=e&&e<c&&f.isDark(o,Math.floor((n-u)/t))&&(i=0),s+=i?g:l;for(o=0;o<t;o+=1)h+=s+"\n"}return h.substring(0,h.length-1)},f.renderTo2dContext=function(t,r){r=r||2;for(var e=f.getModuleCount(),n=0;n<e;n++)for(var o=0;o<e;o++)t.fillStyle=f.isDark(n,o)?"black":"white",t.fillRect(n*r,o*r,r,r)},f};t.stringToBytes=(t.stringToBytesFuncs={default:function(t){for(var r=[],e=0;e<t.length;e+=1){var n=t.charCodeAt(e);r.push(255&n)}return r}}).default,t.createStringToBytes=function(t,r){var e=function(){for(var e=S(t),n=function(){var t=e.read();if(-1==t)throw"eof";return t},o=0,i={};;){var a=e.read();if(-1==a)break;var u=n(),f=n()<<8|n();i[String.fromCharCode(a<<8|u)]=f,o+=1}if(o!=r)throw o+" != "+r;return i}(),n="?".charCodeAt(0);return function(t){for(var r=[],o=0;o<t.length;o+=1){var i=t.charCodeAt(o);if(i<128)r.push(i);else{var a=e[t.charAt(o)];"number"==typeof a?(255&a)==a?r.push(a):(r.push(a>>>8),r.push(255&a)):r.push(n)}}return r}};var r,e,n,o,i,a=1,u=2,f=4,c=8,g={L:1,M:0,Q:3,H:2},l=0,h=1,s=2,v=3,d=4,w=5,p=6,y=7,B=(r=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]],e=1335,n=7973,i=function(t){for(var r=0;0!=t;)r+=1,t>>>=1;return r},(o={}).getBCHTypeInfo=function(t){for(var r=t<<10;i(r)-i(e)>=0;)r^=e<<i(r)-i(e);return 21522^(t<<10|r)},o.getBCHTypeNumber=function(t){for(var r=t<<12;i(r)-i(n)>=0;)r^=n<<i(r)-i(n);return t<<12|r},o.getPatternPosition=function(t){return r[t-1]},o.getMaskFunction=function(t){switch(t){case l:return function(t,r){return(t+r)%2==0};case h:return function(t,r){return t%2==0};case s:return function(t,r){return r%3==0};case v:return function(t,r){return(t+r)%3==0};case d:return function(t,r){return(Math.floor(t/2)+Math.floor(r/3))%2==0};case w:return function(t,r){return t*r%2+t*r%3==0};case p:return function(t,r){return(t*r%2+t*r%3)%2==0};case y:return function(t,r){return(t*r%3+(t+r)%2)%2==0};default:throw"bad maskPattern:"+t}},o.getErrorCorrectPolynomial=function(t){for(var r=k([1],0),e=0;e<t;e+=1)r=r.multiply(k([1,C.gexp(e)],0));return r},o.getLengthInBits=function(t,r){if(1<=r&&r<10)switch(t){case a:return 10;case u:return 9;case f:case c:return 8;default:throw"mode:"+t}else if(r<27)switch(t){case a:return 12;case u:return 11;case f:return 16;case c:return 10;default:throw"mode:"+t}else{if(!(r<41))throw"type:"+r;switch(t){case a:return 14;case u:return 13;case f:return 16;case c:return 12;default:throw"mode:"+t}}},o.getLostPoint=function(t){for(var r=t.getModuleCount(),e=0,n=0;n<r;n+=1)for(var o=0;o<r;o+=1){for(var i=0,a=t.isDark(n,o),u=-1;u<=1;u+=1)if(!(n+u<0||r<=n+u))for(var f=-1;f<=1;f+=1)o+f<0||r<=o+f||0==u&&0==f||a==t.isDark(n+u,o+f)&&(i+=1);i>5&&(e+=3+i-5)}for(n=0;n<r-1;n+=1)for(o=0;o<r-1;o+=1){var c=0;t.isDark(n,o)&&(c+=1),t.isDark(n+1,o)&&(c+=1),t.isDark(n,o+1)&&(c+=1),t.isDark(n+1,o+1)&&(c+=1),0!=c&&4!=c||(e+=3)}for(n=0;n<r;n+=1)for(o=0;o<r-6;o+=1)t.isDark(n,o)&&!t.isDark(n,o+1)&&t.isDark(n,o+2)&&t.isDark(n,o+3)&&t.isDark(n,o+4)&&!t.isDark(n,o+5)&&t.isDark(n,o+6)&&(e+=40);for(o=0;o<r;o+=1)for(n=0;n<r-6;n+=1)t.isDark(n,o)&&!t.isDark(n+1,o)&&t.isDark(n+2,o)&&t.isDark(n+3,o)&&t.isDark(n+4,o)&&!t.isDark(n+5,o)&&t.isDark(n+6,o)&&(e+=40);var g=0;for(o=0;o<r;o+=1)for(n=0;n<r;n+=1)t.isDark(n,o)&&(g+=1);return e+=Math.abs(100*g/r/r-50)/5*10},o),C=function(){for(var t=new Array(256),r=new Array(256),e=0;e<8;e+=1)t[e]=1<<e;for(e=8;e<256;e+=1)t[e]=t[e-4]^t[e-5]^t[e-6]^t[e-8];for(e=0;e<255;e+=1)r[t[e]]=e;var n={glog:function(t){if(t<1)throw"glog("+t+")";return r[t]},gexp:function(r){for(;r<0;)r+=255;for(;r>=256;)r-=255;return t[r]}};return n}();function k(t,r){if(void 0===t.length)throw t.length+"/"+r;var e=function(){for(var e=0;e<t.length&&0==t[e];)e+=1;for(var n=new Array(t.length-e+r),o=0;o<t.length-e;o+=1)n[o]=t[o+e];return n}(),n={getAt:function(t){return e[t]},getLength:function(){return e.length},multiply:function(t){for(var r=new Array(n.getLength()+t.getLength()-1),e=0;e<n.getLength();e+=1)for(var o=0;o<t.getLength();o+=1)r[e+o]^=C.gexp(C.glog(n.getAt(e))+C.glog(t.getAt(o)));return k(r,0)},mod:function(t){if(n.getLength()-t.getLength()<0)return n;for(var r=C.glog(n.getAt(0))-C.glog(t.getAt(0)),e=new Array(n.getLength()),o=0;o<n.getLength();o+=1)e[o]=n.getAt(o);for(o=0;o<t.getLength();o+=1)e[o]^=C.gexp(C.glog(t.getAt(o))+r);return k(e,0).mod(t)}};return n}var A=function(){var t=[[1,26,19],[1,26,16],[1,26,13],[1,26,9],[1,44,34],[1,44,28],[1,44,22],[1,44,16],[1,70,55],[1,70,44],[2,35,17],[2,35,13],[1,100,80],[2,50,32],[2,50,24],[4,25,9],[1,134,108],[2,67,43],[2,33,15,2,34,16],[2,33,11,2,34,12],[2,86,68],[4,43,27],[4,43,19],[4,43,15],[2,98,78],[4,49,31],[2,32,14,4,33,15],[4,39,13,1,40,14],[2,121,97],[2,60,38,2,61,39],[4,40,18,2,41,19],[4,40,14,2,41,15],[2,146,116],[3,58,36,2,59,37],[4,36,16,4,37,17],[4,36,12,4,37,13],[2,86,68,2,87,69],[4,69,43,1,70,44],[6,43,19,2,44,20],[6,43,15,2,44,16],[4,101,81],[1,80,50,4,81,51],[4,50,22,4,51,23],[3,36,12,8,37,13],[2,116,92,2,117,93],[6,58,36,2,59,37],[4,46,20,6,47,21],[7,42,14,4,43,15],[4,133,107],[8,59,37,1,60,38],[8,44,20,4,45,21],[12,33,11,4,34,12],[3,145,115,1,146,116],[4,64,40,5,65,41],[11,36,16,5,37,17],[11,36,12,5,37,13],[5,109,87,1,110,88],[5,65,41,5,66,42],[5,54,24,7,55,25],[11,36,12,7,37,13],[5,122,98,1,123,99],[7,73,45,3,74,46],[15,43,19,2,44,20],[3,45,15,13,46,16],[1,135,107,5,136,108],[10,74,46,1,75,47],[1,50,22,15,51,23],[2,42,14,17,43,15],[5,150,120,1,151,121],[9,69,43,4,70,44],[17,50,22,1,51,23],[2,42,14,19,43,15],[3,141,113,4,142,114],[3,70,44,11,71,45],[17,47,21,4,48,22],[9,39,13,16,40,14],[3,135,107,5,136,108],[3,67,41,13,68,42],[15,54,24,5,55,25],[15,43,15,10,44,16],[4,144,116,4,145,117],[17,68,42],[17,50,22,6,51,23],[19,46,16,6,47,17],[2,139,111,7,140,112],[17,74,46],[7,54,24,16,55,25],[34,37,13],[4,151,121,5,152,122],[4,75,47,14,76,48],[11,54,24,14,55,25],[16,45,15,14,46,16],[6,147,117,4,148,118],[6,73,45,14,74,46],[11,54,24,16,55,25],[30,46,16,2,47,17],[8,132,106,4,133,107],[8,75,47,13,76,48],[7,54,24,22,55,25],[22,45,15,13,46,16],[10,142,114,2,143,115],[19,74,46,4,75,47],[28,50,22,6,51,23],[33,46,16,4,47,17],[8,152,122,4,153,123],[22,73,45,3,74,46],[8,53,23,26,54,24],[12,45,15,28,46,16],[3,147,117,10,148,118],[3,73,45,23,74,46],[4,54,24,31,55,25],[11,45,15,31,46,16],[7,146,116,7,147,117],[21,73,45,7,74,46],[1,53,23,37,54,24],[19,45,15,26,46,16],[5,145,115,10,146,116],[19,75,47,10,76,48],[15,54,24,25,55,25],[23,45,15,25,46,16],[13,145,115,3,146,116],[2,74,46,29,75,47],[42,54,24,1,55,25],[23,45,15,28,46,16],[17,145,115],[10,74,46,23,75,47],[10,54,24,35,55,25],[19,45,15,35,46,16],[17,145,115,1,146,116],[14,74,46,21,75,47],[29,54,24,19,55,25],[11,45,15,46,46,16],[13,145,115,6,146,116],[14,74,46,23,75,47],[44,54,24,7,55,25],[59,46,16,1,47,17],[12,151,121,7,152,122],[12,75,47,26,76,48],[39,54,24,14,55,25],[22,45,15,41,46,16],[6,151,121,14,152,122],[6,75,47,34,76,48],[46,54,24,10,55,25],[2,45,15,64,46,16],[17,152,122,4,153,123],[29,74,46,14,75,47],[49,54,24,10,55,25],[24,45,15,46,46,16],[4,152,122,18,153,123],[13,74,46,32,75,47],[48,54,24,14,55,25],[42,45,15,32,46,16],[20,147,117,4,148,118],[40,75,47,7,76,48],[43,54,24,22,55,25],[10,45,15,67,46,16],[19,148,118,6,149,119],[18,75,47,31,76,48],[34,54,24,34,55,25],[20,45,15,61,46,16]],r=function(t,r){var e={};return e.totalCount=t,e.dataCount=r,e},e={};return e.getRSBlocks=function(e,n){var o=function(r,e){switch(e){case g.L:return t[4*(r-1)+0];case g.M:return t[4*(r-1)+1];case g.Q:return t[4*(r-1)+2];case g.H:return t[4*(r-1)+3];default:return}}(e,n);if(void 0===o)throw"bad rs block @ typeNumber:"+e+"/errorCorrectionLevel:"+n;for(var i=o.length/3,a=[],u=0;u<i;u+=1)for(var f=o[3*u+0],c=o[3*u+1],l=o[3*u+2],h=0;h<f;h+=1)a.push(r(c,l));return a},e}(),b=function(){var t=[],r=0,e={getBuffer:function(){return t},getAt:function(r){var e=Math.floor(r/8);return 1==(t[e]>>>7-r%8&1)},put:function(t,r){for(var n=0;n<r;n+=1)e.putBit(1==(t>>>r-n-1&1))},getLengthInBits:function(){return r},putBit:function(e){var n=Math.floor(r/8);t.length<=n&&t.push(0),e&&(t[n]|=128>>>r%8),r+=1}};return e},M=function(t){var r=a,e=t,n={getMode:function(){return r},getLength:function(t){return e.length},write:function(t){for(var r=e,n=0;n+2<r.length;)t.put(o(r.substring(n,n+3)),10),n+=3;n<r.length&&(r.length-n==1?t.put(o(r.substring(n,n+1)),4):r.length-n==2&&t.put(o(r.substring(n,n+2)),7))}},o=function(t){for(var r=0,e=0;e<t.length;e+=1)r=10*r+i(t.charAt(e));return r},i=function(t){if("0"<=t&&t<="9")return t.charCodeAt(0)-"0".charCodeAt(0);throw"illegal char :"+t};return n},x=function(t){var r=u,e=t,n={getMode:function(){return r},getLength:function(t){return e.length},write:function(t){for(var r=e,n=0;n+1<r.length;)t.put(45*o(r.charAt(n))+o(r.charAt(n+1)),11),n+=2;n<r.length&&t.put(o(r.charAt(n)),6)}},o=function(t){if("0"<=t&&t<="9")return t.charCodeAt(0)-"0".charCodeAt(0);if("A"<=t&&t<="Z")return t.charCodeAt(0)-"A".charCodeAt(0)+10;switch(t){case" ":return 36;case"$":return 37;case"%":return 38;case"*":return 39;case"+":return 40;case"-":return 41;case".":return 42;case"/":return 43;case":":return 44;default:throw"illegal char :"+t}};return n},m=function(r){var e=f,n=t.stringToBytes(r),o={getMode:function(){return e},getLength:function(t){return n.length},write:function(t){for(var r=0;r<n.length;r+=1)t.put(n[r],8)}};return o},L=function(r){var e=c,n=t.stringToBytesFuncs.SJIS;if(!n)throw"sjis not supported.";!function(){var t=n("友");if(2!=t.length||38726!=(t[0]<<8|t[1]))throw"sjis not supported."}();var o=n(r),i={getMode:function(){return e},getLength:function(t){return~~(o.length/2)},write:function(t){for(var r=o,e=0;e+1<r.length;){var n=(255&r[e])<<8|255&r[e+1];if(33088<=n&&n<=40956)n-=33088;else{if(!(57408<=n&&n<=60351))throw"illegal char at "+(e+1)+"/"+n;n-=49472}n=192*(n>>>8&255)+(255&n),t.put(n,13),e+=2}if(e<r.length)throw"illegal char at "+(e+1)}};return i},D=function(){var t=[],r={writeByte:function(r){t.push(255&r)},writeShort:function(t){r.writeByte(t),r.writeByte(t>>>8)},writeBytes:function(t,e,n){e=e||0,n=n||t.length;for(var o=0;o<n;o+=1)r.writeByte(t[o+e])},writeString:function(t){for(var e=0;e<t.length;e+=1)r.writeByte(t.charCodeAt(e))},toByteArray:function(){return t},toString:function(){var r="";r+="[";for(var e=0;e<t.length;e+=1)e>0&&(r+=","),r+=t[e];return r+="]"}};return r},S=function(t){var r=t,e=0,n=0,o=0,i={read:function(){for(;o<8;){if(e>=r.length){if(0==o)return-1;throw"unexpected end of file./"+o}var t=r.charAt(e);if(e+=1,"="==t)return o=0,-1;t.match(/^\s$/)||(n=n<<6|a(t.charCodeAt(0)),o+=6)}var i=n>>>o-8&255;return o-=8,i}},a=function(t){if(65<=t&&t<=90)return t-65;if(97<=t&&t<=122)return t-97+26;if(48<=t&&t<=57)return t-48+52;if(43==t)return 62;if(47==t)return 63;throw"c:"+t};return i},I=function(t,r,e){for(var n=function(t,r){var e=t,n=r,o=new Array(t*r),i={setPixel:function(t,r,n){o[r*e+t]=n},write:function(t){t.writeString("GIF87a"),t.writeShort(e),t.writeShort(n),t.writeByte(128),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(255),t.writeByte(255),t.writeByte(255),t.writeString(","),t.writeShort(0),t.writeShort(0),t.writeShort(e),t.writeShort(n),t.writeByte(0);var r=a(2);t.writeByte(2);for(var o=0;r.length-o>255;)t.writeByte(255),t.writeBytes(r,o,255),o+=255;t.writeByte(r.length-o),t.writeBytes(r,o,r.length-o),t.writeByte(0),t.writeString(";")}},a=function(t){for(var r=1<<t,e=1+(1<<t),n=t+1,i=u(),a=0;a<r;a+=1)i.add(String.fromCharCode(a));i.add(String.fromCharCode(r)),i.add(String.fromCharCode(e));var f,c,g,l=D(),h=(f=l,c=0,g=0,{write:function(t,r){if(t>>>r!=0)throw"length over";for(;c+r>=8;)f.writeByte(255&(t<<c|g)),r-=8-c,t>>>=8-c,g=0,c=0;g|=t<<c,c+=r},flush:function(){c>0&&f.writeByte(g)}});h.write(r,n);var s=0,v=String.fromCharCode(o[s]);for(s+=1;s<o.length;){var d=String.fromCharCode(o[s]);s+=1,i.contains(v+d)?v+=d:(h.write(i.indexOf(v),n),i.size()<4095&&(i.size()==1<<n&&(n+=1),i.add(v+d)),v=d)}return h.write(i.indexOf(v),n),h.write(e,n),h.flush(),l.toByteArray()},u=function(){var t={},r=0,e={add:function(n){if(e.contains(n))throw"dup key:"+n;t[n]=r,r+=1},size:function(){return r},indexOf:function(r){return t[r]},contains:function(r){return void 0!==t[r]}};return e};return i}(t,r),o=0;o<r;o+=1)for(var i=0;i<t;i+=1)n.setPixel(i,o,e(i,o));var a=D();n.write(a);for(var u=function(){var t=0,r=0,e=0,n="",o={},i=function(t){n+=String.fromCharCode(a(63&t))},a=function(t){if(t<0);else{if(t<26)return 65+t;if(t<52)return t-26+97;if(t<62)return t-52+48;if(62==t)return 43;if(63==t)return 47}throw"n:"+t};return o.writeByte=function(n){for(t=t<<8|255&n,r+=8,e+=1;r>=6;)i(t>>>r-6),r-=6},o.flush=function(){if(r>0&&(i(t<<6-r),t=0,r=0),e%3!=0)for(var o=3-e%3,a=0;a<o;a+=1)n+="="},o.toString=function(){return n},o}(),f=a.toByteArray(),c=0;c<f.length;c+=1)u.writeByte(f[c]);return u.flush(),"data:image/gif;base64,"+u};return t}();qrcode.stringToBytesFuncs["UTF-8"]=function(t){return function(t){for(var r=[],e=0;e<t.length;e++){var n=t.charCodeAt(e);n<128?r.push(n):n<2048?r.push(192|n>>6,128|63&n):n<55296||n>=57344?r.push(224|n>>12,128|n>>6&63,128|63&n):(e++,n=65536+((1023&n)<<10|1023&t.charCodeAt(e)),r.push(240|n>>18,128|n>>12&63,128|n>>6&63,128|63&n))}return r}(t)},function(t){"function"==typeof define&&define.amd?define([],t):"object"==typeof exports&&(module.exports=t())}((function(){return qrcode}));
/* ===== Chat, Freunde, Flash (echt über den Server; Profi-Ausbau 2.12.2026) =====
   Chats-Seite: Titel, rechts „Freunde hinzufügen“ + Glocke (Aktivität), Suche in Freunden, Storys, Chatliste.
   Profilansicht (Tippen aufs Profilbild), eigenes Profil bearbeiten, Benutzername (eindeutig), QR-Code + Einladungslink.
   Chat: Antworten (wischen oder lange drücken), Reaktionen, für alle löschen, stumm, leeren, melden, blockieren, Outfit-Karte.
   Benachrichtigungen: Banner in der App + Web-Push (Home-Bildschirm-App). */
var SOF={friends:[],incoming:[],my:{n:0,views:0},tot:0,ok:false,sig:"",lm:null,act:null,q:"",n:0,reqs:null};
var SOL=["de-DE","en-US","fr-FR","es-ES","pt-BR","ar-SA","hi-IN","zh-CN"];
var SOP={};            // Profilfotos anderer: id -> {pv,photo}
var SOMED={};          // geladene Medien (Chatfotos, Sprachnachrichten, Outfit-Karten)
var RX=["❤️","😂","😮","😢","🔥","👍"];
function soOn(){return !!(SRV&&ls("lg_tok")&&prof.session)}
function soApi(p,m,b){return api(p,m,b).catch(function(){return{status:0}})}
function soNm(u){return u.nick||u.first||(u.user?"@"+u.user:"?")}
function soFull(u){var n=((u.first||"")+" "+(u.last||"")).trim();return n||soNm(u)}
function soAv(u,s){var a=el("span","sav");a.style.setProperty("--s",s+"px");var i=el("span","savi");i.textContent=(soNm(u).replace(/^@/,"").charAt(0)||"?").toUpperCase();a.appendChild(i);
  if(u.id==="me"){if(prof.photo){i.textContent="";i.style.backgroundImage="url("+prof.photo+")"}return a}
  var c=SOP[u.id];function put(ph){if(ph){i.textContent="";i.style.backgroundImage="url("+ph+")"}}
  if(c&&c.pv===(u.pv||0)){put(c.photo)}else if(u.pv){soApi("/api/users/"+u.id+"/photo").then(function(j){if(j.status===200){SOP[u.id]={pv:j.pv,photo:j.photo};put(j.photo)}})}
  return a}
function soMe(){return{id:"me",first:prof.name,last:prof.last,nick:prof.nick,user:prof.user,bio:prof.bio||"",rel:"me"}}
function soDay(t){var d=new Date(t),n=new Date(),y=new Date(n.getTime()-864e5);
  if(d.toDateString()===n.toDateString())return tr("Heute");if(d.toDateString()===y.toDateString())return tr("Gestern");
  return d.toLocaleDateString(SOL[li()]||undefined,n.getTime()-d.getTime()<6*864e5?{weekday:"long"}:{day:"numeric",month:"short"})}
function soTime(t){return new Date(t).toLocaleTimeString(SOL[li()]||undefined,{hour:"2-digit",minute:"2-digit"})}
function soWhen(t){var d=new Date(t);return d.toDateString()===new Date().toDateString()?soTime(t):soDay(t)}
function soAgo(t){var s=(Date.now()-new Date(t).getTime())/1000;if(s<60)return tr("gerade eben");if(s<3600)return tr("vor # Min.").replace("#",Math.floor(s/60));if(s<86400)return tr("vor # Std.").replace("#",Math.floor(s/3600));return soDay(t)}
function soOver(id){var o=$(id);if(o)o.remove();o=el("div","sover");o.id=id;$("app").appendChild(o);return o}
function soBack(fn){var b=el("button","back");b.type="button";b.setAttribute("aria-label",tr("Zurück"));b.innerHTML='<svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>';b.onclick=fn;return b}
function soSvg(d){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'}
var SOI={cam:"M4 8h3l2-3h6l2 3h3v11H4zM12 10a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",plus:"M12 5v14M5 12h14",send:"M22 2 11 13M22 2l-7 20-4-9-9-4z",x:"M6 6l12 12M18 6 6 18",users:"M16 11a3.5 3.5 0 1 0-3.5-3.5M9 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c.5-4 3-6 6.5-6s6 2 6.5 6M18 14.3c2 .7 3.2 2.5 3.5 5.7",
  mic:"M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4",more:"M5 12h.01M12 12h.01M19 12h.01",img:"M4 5h16v14H4zM9 10a1.6 1.6 0 1 0 0-.01M20 16l-5-5-8 8",sun:"M12 3v2M12 19v2M5 12H3M21 12h-2M6.3 6.3 5 5M19 19l-1.3-1.3M17.7 6.3 19 5M5 19l1.3-1.3M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",flash:"M13 2 4 14h7l-1 8 9-12h-7z",
  bell:"M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0",bellOff:"M13.7 21a2 2 0 0 1-3.4 0M18.6 13A17 17 0 0 1 18 8M6.3 6.3A6 6 0 0 0 6 8c0 7-3 9-3 9h14M17.7 6.3A6 6 0 0 0 8.7 3.3M3 3l18 18",
  addUser:"M15 19c-.5-3.5-3-5.5-6-5.5S3.5 15.5 3 19M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM19 8v6M16 11h6",search:"M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4",share:"M12 3v12M8 7l4-4 4 4M5 13v6h14v-6",copy:"M9 9h11v11H9zM5 15H4V4h11v1",
  reply:"M9 14 4 9l5-5M4 9h10a6 6 0 0 1 6 6v4",flag:"M5 21V4M5 4h11l-2 4 2 4H5",block:"M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM5.6 5.6l12.8 12.8",trash:"M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13",
  pen:"M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z",down:"M6 9l6 6 6-6",hanger:"M12 7a2.5 2.5 0 1 0-2.5-2.5M12 7v2l9 6a1.5 1.5 0 0 1-.8 2.7H3.8A1.5 1.5 0 0 1 3 15l9-6",
  user:"M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c.6-4 3.8-6 8-6s7.4 2 8 6",save:"M6 3h12v18l-6-4-6 4z",msg:"M4 5h16v11H9l-5 4z",qr:"M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2"};
function soIco(k,lab,fn,cls){var b=el("button","hico"+(cls?" "+cls:""));b.type="button";b.setAttribute("aria-label",tr(lab));b.innerHTML=soSvg(SOI[k]);b.onclick=fn;return b}
function soLong(node,fn){var t=null,x0=0,y0=0;node.addEventListener("pointerdown",function(e){x0=e.clientX;y0=e.clientY;t=setTimeout(function(){t=null;if(navigator.vibrate)try{navigator.vibrate(8)}catch(_){}fn()},480)});
  node.addEventListener("pointermove",function(e){if(t&&(Math.abs(e.clientX-x0)>8||Math.abs(e.clientY-y0)>8)){clearTimeout(t);t=null}});
  ["pointerup","pointerleave","pointercancel"].forEach(function(ev){node.addEventListener(ev,function(){if(t){clearTimeout(t);t=null}})});
  node.addEventListener("contextmenu",function(e){e.preventDefault();fn()})}
function soConfirm(title,text,label,fn){menu(title,text,[{t:label,fn:fn}])}
/* ---------- Benutzername: a–z, 0–9, Punkt, Unterstrich; 3–20 Zeichen ---------- */
function unNorm(v){return String(v||"").trim().toLowerCase().replace(/^@/,"").normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9._]/g,"").slice(0,20)}
function unOk(v){return /^[a-z0-9._]{3,20}$/.test(v)&&!/^[._]|[._]$|[._]{2}/.test(v)}
var UNC={};
function unCheck(v,cb){if(!unOk(v))return cb({valid:false});if(!SRV||!ls("lg_tok"))return cb({valid:true,available:true});if(UNC[v])return cb(UNC[v]);
  soApi("/api/users/check?u="+encodeURIComponent(v)).then(function(j){if(j.status===200){UNC[v]=j;cb(j)}else cb({valid:true,available:null})})}
function unSuggest(){var b=unNorm(prof.nick||prof.name||"").replace(/[._]/g,"");if(b.length<3)b=(b+"style").slice(0,8);return b}
/* Eingabefeld mit @ und Live-Prüfung. st = Statuszeile */
function unWire(inp,st,onState){var tm=0,stamp=0;function show(t,c){st.textContent=t?tr(t):"";st.className="unst"+(c?" "+c:"")}
  function run(){var v=unNorm(inp.value);if(inp.value!==v){var p=inp.selectionStart;inp.value=v;try{inp.setSelectionRange(p,p)}catch(e){}}
    if(!v){show("So finden dich deine Freunde.");if(onState)onState(false);return}
    if(!unOk(v)){show("3–20 Zeichen: a–z, 0–9, Punkt oder Unterstrich.","bad");if(onState)onState(false);return}
    if(v===prof.user){show("Das ist dein Benutzername.","ok");if(onState)onState(true);return}
    show("Wird geprüft …");var my=++stamp;clearTimeout(tm);tm=setTimeout(function(){unCheck(v,function(r){if(my!==stamp)return;
      if(r.available)show("✓ Verfügbar","ok");else if(r.available===false)show("Schon vergeben. Versuch einen anderen.","bad");else show("");if(onState)onState(!!r.available)})},300)}
  inp.addEventListener("input",run);run();return run}
function unField(val){var w=el("label","unf");w.appendChild(el("span","at","@"));var i=el("input");i.type="text";i.autocapitalize="none";i.autocomplete="username";i.spellcheck=false;i.maxLength=20;i.value=val||"";i.setAttribute("aria-label",tr("Benutzername"));w.appendChild(i);return{wrap:w,input:i}}
function soUserSheet(after){panel.className="panel";sheet.classList.remove("wsh");panel.textContent="";panel.appendChild(el("h3","","Wähle deinen Benutzernamen"));
  panel.appendChild(el("p","fine","Damit finden dich deine Freunde und können dich hinzufügen."));
  var f=unField(prof.user||unSuggest());panel.appendChild(f.wrap);var st=el("p","unst");panel.appendChild(st);var ok=false;
  var b=el("button","btn primary","Speichern");b.type="button";var er=el("p","err");unWire(f.input,st,function(v){ok=v;b.disabled=!v});
  b.onclick=function(){var v=unNorm(f.input.value);if(!ok)return;b.disabled=true;soApi("/api/me/profile","PUT",soProfData({user:v})).then(function(j){b.disabled=false;
    if(j.status===200){prof.user=v;saveProf();soPS="";paintProf();closeSheet();say("Gespeichert");if(after)after()}else er.textContent=tr(j.status===409?"Schon vergeben. Versuch einen anderen.":"Keine Verbindung zum Server. Versuch es gleich noch mal.")})};
  panel.appendChild(er);panel.appendChild(b);var c=el("button","link","Abbrechen");c.type="button";c.onclick=closeSheet;panel.appendChild(c);sheet.classList.remove("hidden");setTimeout(function(){f.input.focus()},60)}
/* ---------- Profil für Suche und Profilansicht an den Server melden ---------- */
var soPS="";
function soProfData(x){return Object.assign({first:prof.name||"",last:prof.last||"",nick:prof.nick||"",photo:prof.photo||"",vis:prof.vis,user:prof.user||"",bio:prof.bio||"",lang:prof.lang||"English"},x||{})}
function soProfSync(){if(!soOn())return;var d=soProfData(),sg=sig(JSON.stringify(d));if(sg===soPS)return;
  soApi("/api/me/profile","PUT",d).then(function(j){if(j.status===200)soPS=sg;else if(j.status===409||j.error==="bad_username"){prof.user="";saveProf();soPS="";say("Dein Benutzername ist schon vergeben. Bitte wähle einen neuen.");if(cur==="friends"&&!document.querySelector(".sover"))soPaint()}})}
/* ---------- Posteingang + Aktivität ---------- */
function soActN(){var n=SOF.incoming.length,seen=ls("lg_actseen")||0;if(SOF.act)SOF.act.accepted.forEach(function(u){if(new Date(u.at).getTime()>seen)n++});return n}
function soBadge(){var tot=SOF.incoming.length;SOF.friends.forEach(function(f){if(!f.muted)tot+=f.newFlash+f.newText});SOF.tot=tot;var bd=$("sbadge");if(bd){bd.textContent=tot>99?"99+":tot;bd.classList.toggle("hidden",!tot)}}
function soInbox(cb){if(!soOn())return;SOF.n++;
  var acts=SOF.n%2===1||!SOF.act?soApi("/api/activity").then(function(a){if(a.status===200)SOF.act=a}):Promise.resolve();
  Promise.all([soApi("/api/inbox"),acts]).then(function(r){var j=r[0];if(j.status!==200)return;
    var prev=SOF.lm,prevReq=SOF.reqs;SOF.friends=j.friends||[];SOF.incoming=j.incoming||[];SOF.my=j.mystory||{n:0,views:0};SOF.ok=true;
    var lm={};SOF.friends.forEach(function(f){lm[f.id]=f.lm?f.lm.id:""});SOF.lm=lm;SOF.reqs=SOF.incoming.map(function(u){return u.id});
    // Banner für Neues (nicht beim ersten Laden, nicht im offenen Chat, nicht bei stummen Chats)
    if(prev){SOF.friends.forEach(function(f){if(f.lm&&!f.lm.mine&&f.lm.id!==prev[f.id]&&!(CH.u&&CH.u.id===f.id)&&!f.muted)soBanner(f,soPrev(f.lm,f),function(){showTab("friends");soCloseAll();f.newFlash?soOpenFlashes(f):soChat(f)})})}
    if(prevReq)SOF.incoming.forEach(function(u){if(prevReq.indexOf(u.id)<0)soBanner(u,tr("möchte dein Freund sein"),function(){showTab("friends");soCloseAll();soActivity()})});
    soBadge();var sg=JSON.stringify([j,SOF.act]);if(sg!==SOF.sig){SOF.sig=sg;if(cur==="friends"&&!document.querySelector("#app>.sover"))soPaint();if($("sact"))soActPaint()}
    if(cb)cb()})}
function soCloseAll(){Array.prototype.forEach.call(document.querySelectorAll("#app>.sover"),function(o){if(o.id==="schat")soChatClose();else o.remove()});closeSheet()}
function soPrev(l,f){if(!l)return tr("Sag Hallo");var k=l.kind;
  return k==="photo"?"📷 "+tr("Foto"):k==="voice"?"🎤 "+tr("Sprachnachricht"):k==="weather"?"☀️ "+tr("Wetter-Tipp"):k==="outfit"?"👕 "+tr("Outfit"):k==="flash"?tr(l.mine?(l.read?"Flash geöffnet":"Flash gesendet"):"Neuer Flash"):k==="deleted"?tr("Nachricht gelöscht"):l.body}
function soStatus(f){var l=f.lm;if(f.typing)return{t:tr("schreibt gerade …"),cls:"typing"};if(f.newFlash)return{t:tr("Neuer Flash"),un:1};
  if(!l)return{t:tr("Sag Hallo")};var body=soPrev(l,f);
  if(l.mine&&l.kind!=="flash"&&l.kind!=="deleted")return{t:tr("Du")+": "+body,st:tr(l.read?"gesehen":"gesendet")};
  return{t:body,un:f.newText>0}}
/* ---------- Chats-Seite ---------- */
function soPaint(){var v=$("v-friends");if(!v)return;var fo=document.activeElement&&document.activeElement.id==="sq2";v.textContent="";
  var h=el("div","chead2");h.appendChild(el("h2","","Chats"));var acts=el("div","hacts");
  acts.appendChild(soIco("addUser","Freunde hinzufügen",function(){soAdd("")}));
  var bl=soIco("bell","Aktivität",soActivity);var n=soActN();if(n){var dt=el("span","hdot");dt.textContent=n>9?"9+":n;bl.appendChild(dt)}acts.appendChild(bl);h.appendChild(acts);v.appendChild(h);
  if(!SRV||!soOn()){var c=el("div","scard");c.appendChild(el("b","","Chat und Flash brauchen den Server"));c.appendChild(el("p","","Öffne die App über deinen Online-Link und melde dich an. Dann kannst du Freunde finden, schreiben und Flashes schicken."));v.appendChild(c);return}
  if(!prof.user)v.appendChild(soNote("user","Wähle deinen Benutzernamen","Damit finden dich deine Freunde und können dich hinzufügen.","Wählen",function(){soUserSheet(soPaint)}));
  else soPushCard(v);
  var sb=el("label","ssearch");sb.innerHTML=soSvg(SOI.search);var si=el("input");si.type="search";si.id="sq2";si.placeholder=tr("In Freunden suchen");si.setAttribute("aria-label",tr("In Freunden suchen"));si.autocomplete="off";si.value=SOF.q;
  si.oninput=function(){SOF.q=si.value;soListPaint()};sb.appendChild(si);v.appendChild(sb);
  var row=el("div","srow2 noswipe");row.id="srow2";var me=el("button","stb2");me.type="button";var mw=soAv(soMe(),62);
  if(SOF.my.n)mw.classList.add("hasst","mine");else{var pl=el("span","splus");pl.innerHTML=soSvg(SOI.plus);mw.appendChild(pl)}me.appendChild(mw);me.appendChild(el("small","",SOF.my.n?"Deine Story":"Deine Story"));
  me.onclick=function(){if(SOF.my.n)soStory(soMe(),true);else soCam(null,true)};row.appendChild(me);
  SOF.friends.filter(function(f){return f.story}).sort(function(a,b){return(b.story.unseen?1:0)-(a.story.unseen?1:0)}).forEach(function(f){var b=el("button","stb2"+(f.story.unseen?" un":""));b.type="button";var a=soAv(f,62);a.classList.add(f.story.unseen?"hasst":"seenst");b.appendChild(a);var s=el("small");s.textContent=soNm(f);b.appendChild(s);b.onclick=function(){soStory(f)};row.appendChild(b)});
  v.appendChild(row);var L=el("div","clist2");L.id="clist2";v.appendChild(L);soListPaint();if(fo){si.focus();try{si.setSelectionRange(si.value.length,si.value.length)}catch(e){}}}
function soNote(ic,title,text,btn,fn,close){var c=el("div","ncard");var i=el("span","nic");i.innerHTML=soSvg(SOI[ic]);c.appendChild(i);var t=el("div","sti");t.appendChild(el("b","",title));t.appendChild(el("small","",text));c.appendChild(t);
  var b=el("button","fbtn",btn);b.type="button";b.onclick=fn;c.appendChild(b);if(close){var x=el("button","nx");x.type="button";x.setAttribute("aria-label",tr("Schließen"));x.innerHTML=soSvg(SOI.x);x.onclick=close;c.appendChild(x)}return c}
function soListPaint(){var L=$("clist2");if(!L)return;L.textContent="";var q=SOF.q.trim().toLowerCase().replace(/^@/,"");var row=$("srow2");if(row)row.classList.toggle("hidden",!!q);
  if(!SOF.friends.length){var e=el("div","cempty2");e.innerHTML=soSvg(SOI.msg);e.appendChild(el("b","","Hier erscheinen deine Chats"));e.appendChild(el("p","","Füge Freunde über ihren Benutzernamen hinzu oder teile deinen Einladungslink."));
    var b1=el("button","btn ink","Freunde hinzufügen");b1.type="button";b1.onclick=function(){soAdd("")};e.appendChild(b1);var b2=el("button","btn","Einladungslink teilen");b2.type="button";b2.onclick=soShareMe;e.appendChild(b2);L.appendChild(e);return}
  var list=SOF.friends.filter(function(f){return!q||(soFull(f)+" "+soNm(f)+" "+(f.user||"")).toLowerCase().indexOf(q)>=0});
  list.sort(function(a,b){var x=a.lm?new Date(a.lm.at).getTime():0,y=b.lm?new Date(b.lm.at).getTime():0;return y-x||soNm(a).localeCompare(soNm(b))});
  list.forEach(function(f){L.appendChild(soRow(f))});
  if(q&&!list.length){var n=el("div","cempty2 small");n.appendChild(el("p","","Keine Freunde gefunden."));var b=el("button","btn","In ganz LOOK GOOD suchen");b.type="button";b.onclick=function(){soAdd(SOF.q)};n.appendChild(b);L.appendChild(n)}}
function soRow(f){var un=f.newFlash+f.newText,r=el("div","crow"+(un?" un":""));
  var ab=el("button","cav2");ab.type="button";ab.setAttribute("aria-label",tr("Profil ansehen"));var av=soAv(f,54);if(f.story&&f.story.unseen)av.classList.add("hasst");ab.appendChild(av);ab.onclick=function(){soProfile(f.id,f)};r.appendChild(ab);
  var m=el("button","cmain");m.type="button";var tp=el("span","ctop2");var nb=el("b");nb.textContent=soNm(f);tp.appendChild(nb);
  if(f.muted){var mi=el("span","cmute");mi.innerHTML=soSvg(SOI.bellOff);tp.appendChild(mi)}var tm=el("small","ctime");tm.textContent=f.lm?soWhen(f.lm.at):"";tp.appendChild(tm);m.appendChild(tp);
  var bt=el("span","cbot2");var s=soStatus(f),pv=el("span","cpv"+(s.cls?" "+s.cls:""));pv.textContent=s.t;bt.appendChild(pv);if(s.st){var a=el("span","cstate");a.textContent=s.st;bt.appendChild(a)}
  if(un){var c=el("span","cun"+(f.muted?" m":""));c.textContent=f.newFlash&&!f.newText?"":un>99?"99+":un;if(f.newFlash&&!f.newText)c.classList.add("dot");bt.appendChild(c)}m.appendChild(bt);
  m.onclick=function(){f.newFlash?soOpenFlashes(f):soChat(f)};soLong(m,function(){soRowMenu(f)});r.appendChild(m);return r}
function soRowMenu(f){menu(soNm(f),"",[{t:"Profil ansehen",fn:function(){soProfile(f.id,f)}},{t:f.muted?"Stummschaltung aufheben":"Stummschalten",fn:function(){soMute(f,!f.muted)}},
  {t:"Chat leeren",fn:function(){soClear(f)}},{t:"Blockieren",fn:function(){soBlock(f)}}])}
function soMute(u,on,after){soApi("/api/chat/"+u.id+"/mute","POST",{on:on}).then(function(j){if(j.status!==200)return say("Keine Verbindung zum Server. Versuch es gleich noch mal.");
  u.muted=on;say(on?"Stummgeschaltet. Du bekommst keine Benachrichtigungen mehr aus diesem Chat.":"Benachrichtigungen sind wieder an.");soInbox();if(after)after()})}
function soClear(u,after){soConfirm(tr("Chat mit # leeren?").replace("#",soNm(u)),tr("Die Nachrichten verschwinden nur bei dir."),"Chat leeren",function(){soApi("/api/chat/"+u.id+"/clear","POST",{}).then(function(){say("Chat geleert");CH.sig="";if(CH.u&&CH.u.id===u.id)soChatPoll(true);soInbox();if(after)after()})})}
function soBlock(u,after){soConfirm(tr("# blockieren?").replace("#",soNm(u)),tr("Ihr seid dann keine Freunde mehr. # kann dich nicht mehr finden und dir nicht mehr schreiben.").replace("#",soNm(u)),"Blockieren",function(){
  soApi("/api/blocks","POST",{id:u.id}).then(function(){say(tr("# ist blockiert.").replace("#",soNm(u)));soCloseAll();soInbox(soPaint);if(after)after()})})}
function soRemove(u,after){soConfirm(tr("# als Freund entfernen?").replace("#",soNm(u)),"","Entfernen",function(){soApi("/api/friends/"+u.id,"DELETE").then(function(){soCloseAll();soInbox(soPaint);if(after)after()})})}
var REASONS=["Spam","Belästigung oder Mobbing","Unangemessene Inhalte","Falsches Profil","Etwas anderes"];
function soReport(u,msgId){menu(tr("# melden").replace("#",soNm(u)),tr("Warum meldest du das? Die Person erfährt nicht, wer sie gemeldet hat."),REASONS.map(function(r){return{t:r,fn:function(){
  soApi("/api/reports","POST",{user:u.id,msg:msgId||"",reason:r}).then(function(j){if(j.status!==200)return say("Keine Verbindung zum Server. Versuch es gleich noch mal.");
    setTimeout(function(){menu("Danke für deine Meldung","Wir prüfen sie. Möchtest du die Person auch blockieren?",[{t:"Blockieren",fn:function(){soBlock(u)}}])},250)})}}}))}
/* ---------- Aktivität (Glocke): Anfragen + angenommene Anfragen ---------- */
function soActivity(){var o=soOver("sact"),top=el("div","otop");top.appendChild(soBack(function(){o.remove();soPaint()}));top.appendChild(el("b","","Aktivität"));o.appendChild(top);
  var L=el("div","slist2");L.id="sactl";o.appendChild(L);soActPaint();soApi("/api/activity").then(function(a){if(a.status===200){SOF.act=a;ls("lg_actseen",Date.now());soActPaint();soBadge()}})}
function soActPaint(){var L=$("sactl");if(!L)return;L.textContent="";var A=SOF.act||{incoming:SOF.incoming,accepted:[]},inc=A.incoming||[];
  if(inc.length){L.appendChild(el("h4","sh2","Freundschaftsanfragen"));inc.forEach(function(u){var r=el("div","arow");var ab=el("button","cav2");ab.type="button";ab.appendChild(soAv(u,48));ab.onclick=function(){soProfile(u.id,u)};r.appendChild(ab);
    var t=el("div","sti");var b=el("b");b.textContent=soFull(u);t.appendChild(b);var sm=el("small");sm.textContent=(u.user?"@"+u.user+" · ":"")+(u.at?soAgo(u.at):"");t.appendChild(sm);r.appendChild(t);
    var ok=el("button","fbtn","Annehmen");ok.type="button";ok.onclick=function(){ok.disabled=true;soApi("/api/friends/accept","POST",{from:u.id}).then(function(){say(tr("Du und # seid jetzt Freunde.").replace("#",soNm(u)));soRefreshAct()})};
    var no=el("button","fbtn ghost","Ablehnen");no.type="button";no.onclick=function(){no.disabled=true;soApi("/api/friends/decline","POST",{from:u.id}).then(soRefreshAct)};r.appendChild(ok);r.appendChild(no);L.appendChild(r)})}
  var acc=A.accepted||[];if(acc.length){L.appendChild(el("h4","sh2","Neu"));acc.forEach(function(u){var r=el("button","arow tap");r.type="button";r.appendChild(soAv(u,48));var t=el("div","sti");var p=el("span","atx");var b=el("b");b.textContent=soNm(u);p.appendChild(b);p.appendChild(document.createTextNode(" "+tr("hat deine Anfrage angenommen.")));t.appendChild(p);
    var sm=el("small");sm.textContent=u.at?soAgo(u.at):"";t.appendChild(sm);r.appendChild(t);r.onclick=function(){soChat(u)};L.appendChild(r)})}
  if(!inc.length&&!acc.length){var e=el("div","cempty2");e.innerHTML=soSvg(SOI.bell);e.appendChild(el("b","","Keine neuen Benachrichtigungen"));e.appendChild(el("p","","Hier siehst du Freundschaftsanfragen und wer deine Anfrage angenommen hat."));L.appendChild(e)}}
function soRefreshAct(){soApi("/api/activity").then(function(a){if(a.status===200)SOF.act=a;soInbox(function(){soActPaint()});soActPaint()})}
/* ---------- Freunde hinzufügen: Suche, QR-Code, Einladungslink ---------- */
var SOS={q:"",res:[],tm:0,err:false};
function soInvite(){return location.origin+location.pathname+"?add="+encodeURIComponent(prof.user||"")}
function soShareMe(){if(!prof.user)return soUserSheet(soShareMe);var url=soInvite(),txt=tr("Füge mich auf LOOK GOOD hinzu: @#").replace("#",prof.user);
  if(navigator.share)navigator.share({title:"LOOK GOOD",text:txt,url:url}).catch(function(){});else soCopy(url,"Link kopiert")}
function soCopy(t,msg){var done=function(){say(msg||"Kopiert")};try{navigator.clipboard.writeText(t).then(done,function(){soCopyOld(t);done()})}catch(e){soCopyOld(t);done()}}
function soCopyOld(t){var a=document.createElement("textarea");a.value=t;a.style.cssText="position:fixed;opacity:0";document.body.appendChild(a);a.select();try{document.execCommand("copy")}catch(e){}a.remove()}
function soQR(text){try{var q=qrcode(0,"M");q.addData(text);q.make();var n=q.getModuleCount(),d="";for(var r=0;r<n;r++)for(var c=0;c<n;c++)if(q.isDark(r,c))d+="M"+c+" "+r+"h1v1h-1z";
  return '<svg viewBox="-2 -2 '+(n+4)+' '+(n+4)+'" shape-rendering="crispEdges" role="img" aria-label="QR"><rect x="-2" y="-2" width="'+(n+4)+'" height="'+(n+4)+'" fill="#fff"/><path d="'+d+'" fill="#241A38"/></svg>'}catch(e){return""}}
function soAdd(q0){var o=soOver("sfr"),top=el("div","otop");top.appendChild(soBack(function(){o.remove();soInbox(soPaint)}));top.appendChild(el("b","","Freunde hinzufügen"));o.appendChild(top);
  var body=el("div","slist2");o.appendChild(body);var sb=el("label","ssearch");sb.innerHTML=soSvg(SOI.search);var i=el("input");i.type="search";i.id="sq";i.placeholder=tr("Benutzername oder Name");i.setAttribute("aria-label",tr("Benutzername oder Name"));i.autocomplete="off";i.autocapitalize="none";i.spellcheck=false;
  SOS.q=q0||"";i.value=SOS.q;i.oninput=function(){SOS.q=i.value;clearTimeout(SOS.tm);SOS.tm=setTimeout(soSearch,260)};sb.appendChild(i);body.appendChild(sb);
  var res=el("div","");res.id="sfrl";body.appendChild(res);soSearch();if(!q0)setTimeout(function(){i.focus()},80)}
function soSearch(){var q=SOS.q.trim();if(q.replace(/^@/,"").length<2){SOS.res=[];soAddPaint();return}
  soApi("/api/users/search?q="+encodeURIComponent(q)).then(function(j){if(q!==SOS.q.trim())return;SOS.res=j.users||[];SOS.err=j.status!==200;soAddPaint()})}
function soAddPaint(){var b=$("sfrl");if(!b)return;b.textContent="";var q=SOS.q.trim();
  if(q.replace(/^@/,"").length>=2){if(!SOS.res.length)b.appendChild(el("p","fine snote",SOS.err?"Keine Verbindung zum Server. Versuch es gleich noch mal.":"Niemand gefunden. Prüfe die Schreibweise oder schick deinem Freund deinen Einladungslink."));
    SOS.res.forEach(function(u){b.appendChild(soUserRow(u,function(){soAddPaint()}))});return}
  var c=el("div","qrcard");if(prof.user){var qr=el("div","qr");qr.innerHTML=soQR(soInvite());c.appendChild(qr);var un=el("b","qun");un.textContent="@"+prof.user;c.appendChild(un);
    c.appendChild(el("p","fine","Freunde scannen den Code mit ihrer Handy-Kamera oder öffnen deinen Link."));var bs=el("div","qbtns");
    var s1=el("button","btn ink");s1.type="button";s1.innerHTML=soSvg(SOI.share);s1.appendChild(el("span","","Link teilen"));s1.onclick=soShareMe;bs.appendChild(s1);
    var s2=el("button","btn");s2.type="button";s2.innerHTML=soSvg(SOI.copy);s2.appendChild(el("span","","Kopieren"));s2.onclick=function(){soCopy(soInvite(),"Link kopiert")};bs.appendChild(s2);c.appendChild(bs);
    var pr=el("button","link","Mein Profil ansehen");pr.type="button";pr.onclick=function(){soProfile("me")};c.appendChild(pr)}
  else{c.appendChild(el("b","","Wähle zuerst deinen Benutzernamen"));c.appendChild(el("p","fine","Dann bekommst du deinen eigenen QR-Code und Einladungslink."));var ub=el("button","btn ink","Benutzernamen wählen");ub.type="button";ub.onclick=function(){soUserSheet(soAddPaint)};c.appendChild(ub)}
  b.appendChild(c);
  soApi("/api/friends").then(function(L){if(L.status!==200||!$("sfrl")||SOS.q.trim().replace(/^@/,"").length>=2)return;
    if(L.sent.length){b.appendChild(el("h4","sh2","Gesendete Anfragen"));L.sent.forEach(function(u){u.rel="sent";b.appendChild(soUserRow(u,soAddPaint))})}
    if(L.blocked.length){b.appendChild(el("h4","sh2","Blockiert"));L.blocked.forEach(function(u){u.rel="blocked";b.appendChild(soUserRow(u,soAddPaint))})}})}
function soUserRow(u,after){var r=el("div","arow");var ab=el("button","cav2");ab.type="button";ab.appendChild(soAv(u,48));ab.onclick=function(){soProfile(u.id,u)};r.appendChild(ab);
  var t=el("button","sti tap");t.type="button";var nm=el("b");nm.textContent=soFull(u);t.appendChild(nm);var sm=el("small");sm.textContent=u.user?"@"+u.user:(u.nick||"");t.appendChild(sm);t.onclick=function(){soProfile(u.id,u)};r.appendChild(t);
  var lab={friend:"Freunde",sent:"Angefragt",incoming:"Annehmen",none:"Hinzufügen",blocked:"Entblocken"}[u.rel]||"Hinzufügen";
  var bt=el("button","fbtn"+(u.rel==="friend"||u.rel==="sent"||u.rel==="blocked"?" ghost":""),lab);bt.type="button";
  bt.onclick=function(){if(u.rel==="friend")return soChat(u);if(u.rel==="sent")return soConfirm(tr("Anfrage an # zurückziehen?").replace("#",soNm(u)),"","Zurückziehen",function(){soApi("/api/friends/"+u.id,"DELETE").then(function(){u.rel="none";after()})});
    if(u.rel==="blocked")return soApi("/api/blocks/"+u.id,"DELETE").then(function(){u.rel="none";say(tr("# ist nicht mehr blockiert.").replace("#",soNm(u)));after()});
    bt.disabled=true;soApi("/api/friends/request","POST",{to:u.id}).then(function(j){bt.disabled=false;if(j.status===200){u.rel=j.rel;if(j.rel==="friend")say(tr("Du und # seid jetzt Freunde.").replace("#",soNm(u)));else say("Anfrage gesendet");after();soInbox()}else say("Keine Verbindung zum Server. Versuch es gleich noch mal.")})};
  r.appendChild(bt);return r}
/* ---------- Profilansicht ---------- */
function soProfile(id,hint,byName){var o=soOver("sprof"),top=el("div","otop clear");top.appendChild(soBack(function(){o.remove()}));top.appendChild(el("b",""));o.appendChild(top);
  var box=el("div","pv2");o.appendChild(box);
  function act(L,lab,fn,cls,ic){var b=el("button","pli"+(cls?" "+cls:""));b.type="button";if(ic)b.innerHTML=soSvg(SOI[ic]);b.appendChild(el("span","",lab));b.onclick=fn;L.appendChild(b)}
  function paint(u){box.textContent="";var me=u.rel==="me";var av=soAv(me?soMe():u,112);box.appendChild(av);
    var nm=el("h2");nm.textContent=soFull(me?soMe():u);box.appendChild(nm);if(u.user){var un=el("p","puser2");un.textContent="@"+u.user;box.appendChild(un)}
    if(u.nick&&u.first&&u.nick!==u.first){var nk=el("p","pnick");nk.textContent=tr("Spitzname")+": "+u.nick;box.appendChild(nk)}
    if(u.bio){var bi=el("p","pbio");bi.textContent=u.bio;box.appendChild(bi)}
    if(u.rel==="friend"&&u.since){var sn=el("small","psince");sn.textContent=tr("Befreundet seit #").replace("#",new Date(u.since).toLocaleDateString(SOL[li()]||undefined,{month:"long",year:"numeric"}));box.appendChild(sn)}
    var A=el("div","pacts");function btn(lab,fn,ink,dis){var b=el("button","btn"+(ink?" ink":""),lab);b.type="button";b.onclick=fn;if(dis)b.disabled=true;A.appendChild(b);return b}
    var rq=function(){soApi("/api/friends/request","POST",{to:u.id}).then(function(j){if(j.status===200){u.rel=j.rel;if(j.rel==="friend")u.since=new Date().toISOString();paint(u);soInbox()}})};
    if(me){btn("Profil bearbeiten",function(){soEditMe(function(){paint(Object.assign(soMe(),{}))})},true);btn("Profil teilen",soShareMe)}
    else if(u.rel==="friend"){btn("Nachricht",function(){o.remove();soChat(u)},true);btn(u.muted?"Stumm aus":"Stummschalten",function(){soMute(u,!u.muted,function(){paint(u)})})}
    else if(u.rel==="sent"){btn("Angefragt",null,false,true);btn("Zurückziehen",function(){soApi("/api/friends/"+u.id,"DELETE").then(function(){u.rel="none";paint(u)})})}
    else if(u.rel==="incoming"){btn("Annehmen",function(){soApi("/api/friends/accept","POST",{from:u.id}).then(function(){u.rel="friend";u.since=new Date().toISOString();paint(u);soInbox()})},true);btn("Ablehnen",function(){soApi("/api/friends/decline","POST",{from:u.id}).then(function(){u.rel="none";paint(u);soInbox()})})}
    else if(u.rel==="blocked"){btn("Entblocken",function(){soApi("/api/blocks/"+u.id,"DELETE").then(function(){u.rel="none";paint(u)})})}
    else if(u.rel==="none"){btn("Als Freund hinzufügen",rq,true)}
    if(u.rel)box.appendChild(A);
    if(!me&&u.rel&&u.rel!=="blocked"){var L=el("div","plist");if(u.rel==="friend"){act(L,"Chat leeren",function(){soClear(u)},"","trash");act(L,"Freund entfernen",function(){soRemove(u)},"","user")}
      act(L,"Blockieren",function(){soBlock(u)},"warn","block");act(L,"Melden",function(){soReport(u)},"warn","flag");box.appendChild(L)}}
  if(id==="me"){paint(soMe());return}
  if(hint)paint(Object.assign({},hint,{rel:hint.rel||""}));
  soApi(byName?"/api/users/by/"+encodeURIComponent(id):"/api/users/"+id+"/profile").then(function(j){if(!$("sprof"))return;if(j.status===200)paint(j.user);else{box.textContent="";var e=el("div","cempty2");e.appendChild(el("b","","Profil nicht gefunden"));e.appendChild(el("p","","Vielleicht hat die Person ihren Benutzernamen geändert."));box.appendChild(e)}})}
/* eigenes Profil bearbeiten: Foto, Spitzname, Benutzername, Bio */
function soEditMe(after){panel.className="panel";sheet.classList.remove("wsh");panel.textContent="";panel.appendChild(el("h3","","Profil bearbeiten"));
  var ph=el("button","pephoto");ph.type="button";ph.appendChild(soAv(soMe(),84));ph.appendChild(el("span","","Foto ändern"));ph.onclick=function(){closeSheet();$("pfile").click()};panel.appendChild(ph);
  var l1=el("label","fl");l1.appendChild(el("small","","Spitzname"));var ni=el("input");ni.type="text";ni.maxLength=20;ni.value=prof.nick||"";l1.appendChild(ni);panel.appendChild(l1);
  var l2=el("label","fl");l2.appendChild(el("small","","Benutzername"));var f=unField(prof.user||"");l2.appendChild(f.wrap);panel.appendChild(l2);var st=el("p","unst");panel.appendChild(st);var uok=true;
  var l3=el("label","fl");l3.appendChild(el("small","","Über mich"));var bi=document.createElement("textarea");bi.maxLength=150;bi.rows=3;bi.value=prof.bio||"";bi.className="pbioin";l3.appendChild(bi);var cnt=el("small","cnt");l3.appendChild(cnt);panel.appendChild(l3);
  function c(){cnt.textContent=bi.value.length+"/150"}bi.oninput=c;c();
  var er=el("p","err");panel.appendChild(er);var b=el("button","btn primary","Speichern");b.type="button";unWire(f.input,st,function(v){uok=v});
  b.onclick=function(){var nk=ni.value.trim(),u=unNorm(f.input.value),bio=bi.value.trim();if(!nk){er.textContent=tr("Gib deinen Spitznamen ein.");return}if(!uok){er.textContent=tr("Prüfe deinen Benutzernamen.");return}
    b.disabled=true;soApi("/api/me/profile","PUT",soProfData({nick:nk,user:u,bio:bio})).then(function(j){b.disabled=false;
      if(j.status===200){prof.nick=nk;prof.user=u;prof.bio=bio;saveProf();soPS="";paintProf();closeSheet();say("Profil gespeichert");if(after)after()}
      else er.textContent=tr(j.status===409?"Schon vergeben. Versuch einen anderen.":"Keine Verbindung zum Server. Versuch es gleich noch mal.")})};
  panel.appendChild(b);var cc=el("button","link","Abbrechen");cc.type="button";cc.onclick=closeSheet;panel.appendChild(cc);sheet.classList.remove("hidden")}
/* ---------- Banner in der App ---------- */
var BAN={t:0};
function soBanner(u,text,fn){var b=$("nban");if(!b){b=el("div","nban");b.id="nban";b.setAttribute("role","status");document.body.appendChild(b)}b.textContent="";
  b.appendChild(soAv(u,40));var t=el("div","sti");var n=el("b");n.textContent=soNm(u);t.appendChild(n);var s=el("small");s.textContent=text;t.appendChild(s);b.appendChild(t);
  b.onclick=function(){b.classList.remove("show");if(fn)fn()};var y0=0;b.onpointerdown=function(e){y0=e.clientY};b.onpointerup=function(e){if(y0-e.clientY>20){b.classList.remove("show")}};
  requestAnimationFrame(function(){b.classList.add("show")});clearTimeout(BAN.t);BAN.t=setTimeout(function(){b.classList.remove("show")},4200)}
/* ---------- 1-zu-1-Chat ---------- */
var CH={u:null,sig:"",tm:0,typedAt:0,msgs:[],typing:false,stick:true,reply:null,muted:false};
function soChat(u){CH.u=u;CH.sig="";CH.msgs=[];CH.typing=false;CH.reply=null;CH.muted=!!u.muted;var o=soOver("schat");
  var top=el("div","otop chtop");top.appendChild(soBack(soChatClose));var hb=el("button","chwho");hb.type="button";hb.setAttribute("aria-label",tr("Profil ansehen"));hb.appendChild(soAv(u,38));
  var t=el("div","sti");var n=el("b");n.textContent=soNm(u);t.appendChild(n);var st=el("small");st.id="chst";t.appendChild(st);hb.appendChild(t);hb.onclick=function(){soProfile(u.id,u)};top.appendChild(hb);
  var mo=soIco("more","Mehr",function(){soChatMenu(u)},"sm");top.appendChild(mo);o.appendChild(top);soChatSub();
  var L=el("div","clist mlist");L.id="clist";L.onscroll=function(){CH.stick=L.scrollHeight-L.scrollTop-L.clientHeight<80;var d=$("cdown");if(d)d.classList.toggle("hidden",CH.stick)};o.appendChild(L);
  var dn=el("button","cdown hidden");dn.id="cdown";dn.type="button";dn.setAttribute("aria-label",tr("Nach unten"));dn.innerHTML=soSvg(SOI.down);dn.onclick=function(){L.scrollTo({top:L.scrollHeight,behavior:"smooth"})};o.appendChild(dn);
  var rb=el("div","creply hidden");rb.id="creply";o.appendChild(rb);
  var bar=el("div","cbar2");
  var cam=el("button","cround cam");cam.type="button";cam.setAttribute("aria-label",tr("Flash senden"));cam.innerHTML=soSvg(SOI.cam);cam.onclick=function(){soCam(u)};bar.appendChild(cam);
  var pl=el("button","cround");pl.type="button";pl.setAttribute("aria-label",tr("Anhang"));pl.innerHTML=soSvg(SOI.plus);pl.onclick=soPlus;bar.appendChild(pl);
  var inp=document.createElement("textarea");inp.rows=1;inp.className="cin2";inp.id="cin2";inp.placeholder=tr("Nachricht");inp.setAttribute("aria-label",tr("Nachricht"));inp.setAttribute("enterkeyhint","send");bar.appendChild(inp);
  var mic=el("button","cround mic");mic.type="button";mic.id="cmic2";mic.setAttribute("aria-label",tr("Sprachnachricht: gedrückt halten"));mic.innerHTML=soSvg(SOI.mic);bar.appendChild(mic);
  var sd=el("button","cround send hidden");sd.type="button";sd.id="csd2";sd.setAttribute("aria-label",tr("Senden"));sd.innerHTML=soSvg(SOI.send);bar.appendChild(sd);o.appendChild(bar);
  function grow(){inp.style.height="auto";inp.style.height=Math.min(inp.scrollHeight,124)+"px"}
  function upd(){var has=!!inp.value.trim();sd.classList.toggle("hidden",!has);mic.classList.toggle("hidden",has);grow()}
  inp.oninput=function(){upd();if(Date.now()-CH.typedAt>2500){CH.typedAt=Date.now();soApi("/api/typing","POST",{to:u.id})}};
  function go(){var v=inp.value.trim();if(!v)return;inp.value="";upd();soSendText(v);inp.focus()}
  sd.onclick=go;inp.onkeydown=function(e){if(e.key==="Enter"&&!e.shiftKey&&!matchMedia("(pointer:coarse)").matches){e.preventDefault();go()}};soVoice(mic);
  soChatPoll(true);clearInterval(CH.tm);CH.tm=setInterval(function(){soChatPoll(false)},1400)}
function soChatSub(){var st=$("chst");if(!st||!CH.u)return;st.textContent="";st.className="";
  if(CH.typing){st.textContent=tr("schreibt gerade …");st.className="typing";return}
  if(CH.muted){var m=el("span","cmute");m.innerHTML=soSvg(SOI.bellOff);st.appendChild(m)}st.appendChild(document.createTextNode(CH.u.user?"@"+CH.u.user:""))}
function soChatMenu(u){menu(soNm(u),"",[{t:"Profil ansehen",fn:function(){soProfile(u.id,u)}},{t:CH.muted?"Stummschaltung aufheben":"Stummschalten",fn:function(){soMute(u,!CH.muted,function(){CH.muted=!CH.muted;soChatSub()})}},
  {t:"Outfit teilen",fn:soOutfit},{t:"Chat leeren",fn:function(){soClear(u)}},{t:"Blockieren",fn:function(){soBlock(u)}},{t:"Melden",fn:function(){soReport(u)}}])}
function soChatClose(){clearInterval(CH.tm);var o=$("schat");if(o)o.remove();CH.u=null;soInbox(soPaint)}
function soChatPoll(first){if(!CH.u||!soOn()||document.hidden&&!first)return;var id=CH.u.id;
  soApi("/api/chat/"+id+"?open=1").then(function(j){if(!CH.u||CH.u.id!==id)return;if(j.status===403){soChatClose();return}if(j.status!==200)return;
    var sg=JSON.stringify([j.messages,j.typing]);var ty=!!j.typing;if(ty!==CH.typing||CH.muted!==!!j.muted){CH.typing=ty;CH.muted=!!j.muted;soChatSub()}
    if(sg===CH.sig)return;CH.sig=sg;CH.msgs=j.messages;soChatPaint()})}
function soGap(a,b){return!a||!b||a.mine!==b.mine||new Date(b.at)-new Date(a.at)>5*60e3||new Date(a.at).toDateString()!==new Date(b.at).toDateString()||a.kind==="flash"||b.kind==="flash"}
function soChatPaint(){var L=$("clist");if(!L)return;var keep=L.scrollTop,old=L.scrollHeight;L.textContent="";var day="",lastMine=-1,M=CH.msgs;
  M.forEach(function(m,i){if(m.mine&&m.kind!=="deleted")lastMine=i});
  if(!M.length){var e=el("div","cempty2 chat");e.appendChild(soAv(CH.u,72));var b=el("b");b.textContent=soFull(CH.u);e.appendChild(b);e.appendChild(el("p","","Schreib die erste Nachricht oder schick einen Flash."));L.appendChild(e)}
  M.forEach(function(m,i){var d=new Date(m.at).toDateString();if(d!==day){day=d;L.appendChild(el("div","cday2",soDay(m.at)))}
    var top=soGap(M[i-1],m),end=soGap(m,M[i+1]);L.appendChild(soBubble(m,top&&end?"solo":top?"gtop":end?"gend":"gmid",i===lastMine))});
  if(CH.typing){var t=el("div","mrow them solo");var tb=el("div","mb typing2");tb.innerHTML="<i></i><i></i><i></i>";t.appendChild(tb);L.appendChild(t)}
  if(CH.stick)L.scrollTop=L.scrollHeight;else L.scrollTop=keep}
function soMedia(id,cb){if(SOMED[id])return cb(SOMED[id]);soApi("/api/media/"+id).then(function(j){if(j.status===200&&j.data){SOMED[id]=j.data;cb(j.data)}})}
function soFind(id){for(var i=0;i<CH.msgs.length;i++)if(CH.msgs[i].id===String(id))return CH.msgs[i];return null}
function soSnip(m){return m.kind==="text"?m.body:m.kind==="photo"?"📷 "+tr("Foto"):m.kind==="voice"?"🎤 "+tr("Sprachnachricht"):m.kind==="outfit"?"👕 "+tr("Outfit"):m.kind==="weather"?"☀️ "+tr("Wetter-Tipp"):m.kind==="deleted"?tr("Nachricht gelöscht"):tr("Flash")}
function soBubble(m,pos,isLast){var row=el("div","mrow "+(m.mine?"me":"them")+" "+pos);row.dataset.id=m.id;var b=el("div","mb");row.appendChild(b);if(m.saved)b.classList.add("saved");
  var rp=m.meta&&m.meta.reply;if(rp){var q=el("button","mq");q.type="button";
    if(rp.kind==="story"&&!rp.id){q.appendChild(el("b","","Story"));var sm0=el("span");sm0.textContent=tr(m.mine?"Antwort auf eine Story":"Antwort auf deine Story");q.appendChild(sm0)}
    else{var orig=soFind(rp.id),who=el("b");who.textContent=rp.from===prof.uid||(orig&&orig.mine)?tr("Du"):soNm(CH.u);q.appendChild(who);var sn=el("span");sn.textContent=orig?soSnip(orig):rp.kind==="text"?rp.text:soSnip({kind:rp.kind});q.appendChild(sn);
      q.onclick=function(){var t=document.querySelector('.mrow[data-id="'+rp.id+'"]');if(t){t.scrollIntoView({block:"center",behavior:"smooth"});t.classList.remove("hl");void t.offsetWidth;t.classList.add("hl")}}}
    b.appendChild(q)}
  if(m.kind==="text"){var tx=el("span","mt");tx.textContent=m.body;b.appendChild(tx);if(/^\p{Extended_Pictographic}{1,3}$/u.test((m.body||"").replace(/\s|️|‍/g,"")))b.classList.add("big")}
  else if(m.kind==="deleted"){b.classList.add("del");b.textContent=tr(m.mine?"Du hast diese Nachricht gelöscht":"Diese Nachricht wurde gelöscht")}
  else if(m.kind==="flash"){b.classList.add("fl");var gone=m.media==="";var open=!m.mine&&!m.read&&!gone;if(open)b.classList.add("new");
    var ic=el("span","sic");ic.innerHTML=soSvg(SOI.flash);b.appendChild(ic);var lb=el("span");lb.textContent=m.mine?tr(m.read?"Flash geöffnet":"Flash gesendet"):tr(open?"Neuer Flash · zum Ansehen tippen":"Flash geöffnet");b.appendChild(lb);
    if(open)b.onclick=function(){soOpenFlashes(CH.u)}}
  else if(m.kind==="photo"){b.classList.add("img");var im=document.createElement("img");im.alt=tr("Foto");b.appendChild(im);soMedia(m.media,function(d){im.src=d;im.onclick=function(){soShowImg(d)}})}
  else if(m.kind==="outfit"){b.classList.add("ofit2");var oi=document.createElement("img");oi.alt=tr("Outfit");b.appendChild(oi);soMedia(m.media,function(d){oi.src=d;oi.onclick=function(){soShowImg(d)}});var o=(m.meta&&m.meta.o)||{};
    b.appendChild(el("p","oft",m.mine?"Mein Outfit":"Outfit"));if(o.names&&o.names.length){var on=el("p","ofn");on.textContent=o.names.map(function(x){return tr(x)}).join(" · ");b.appendChild(on)}
    if(o.city){var ow=el("p","ofw");ow.textContent=o.city+(o.temp?" · "+o.temp+"°":"");b.appendChild(ow)}}
  else if(m.kind==="voice"){b.classList.add("voice");var pb=el("button","vplay");pb.type="button";pb.setAttribute("aria-label",tr("Abspielen"));pb.innerHTML='<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg>';var bars=el("span","vbars");for(var k=0;k<22;k++){var bi=document.createElement("i");bi.style.height=(28+Math.abs(Math.sin(k*1.7+(+m.id||1)))*72)+"%";bars.appendChild(bi)}
    var sc=el("small");sc.textContent=soDur((m.meta&&m.meta.sec)||0);var au=null;pb.onclick=function(){soMedia(m.media,function(d){if(au&&!au.paused){au.pause();row.classList.remove("playing");return}au=au||new Audio(d);row.classList.add("playing");au.onended=function(){row.classList.remove("playing")};au.play().catch(function(){row.classList.remove("playing")})})};b.appendChild(pb);b.appendChild(bars);b.appendChild(sc)}
  else if(m.kind==="weather"){b.classList.add("ofit");var w=(m.meta&&m.meta.w)||{};var p1=el("p");p1.textContent=(w.city||"")+" · "+(w.temp||"")+"°";b.appendChild(p1);var s1=el("small");s1.textContent=w.cond||"";b.appendChild(s1);if(w.tip){var s2=el("span");s2.textContent=w.tip;b.appendChild(s2)}}
  if((pos==="solo"||pos==="gend")&&m.kind!=="deleted"){var mt=el("span","mtime");mt.textContent=soTime(m.at)+(m.saved?" · "+tr("gespeichert"):"");b.appendChild(mt)}
  if(m.rx&&m.rx.length){var g={};m.rx.forEach(function(r){g[r.e]=(g[r.e]||0)+1});var rx=el("button","mrx");rx.type="button";rx.setAttribute("aria-label",tr("Reaktionen"));
    Object.keys(g).forEach(function(e){rx.appendChild(document.createTextNode(e+(g[e]>1?g[e]:"")))});var mineR=m.rx.filter(function(r){return r.mine})[0];if(mineR)rx.classList.add("mine");rx.onclick=function(){if(mineR)soReact(m,mineR.e);else soMsgActions(m)};row.appendChild(rx)}
  if(m.mine&&isLast&&m.kind!=="flash"){var se=el("small","mseen");se.textContent=tr(m.read?"gesehen":"gesendet");row.appendChild(se)}
  if(m.kind!=="deleted"){soLong(b,function(){soMsgActions(m)});soSwipe(row,b,m)}
  return row}
function soDur(s){s=Math.round(s);return Math.floor(s/60)+":"+String(s%60).padStart(2,"0")}
/* nach rechts wischen = antworten */
function soSwipe(row,b,m){if(m.kind==="flash")return;var x0=null,y0=0,dx=0,rtl=document.documentElement.dir==="rtl";
  row.addEventListener("pointerdown",function(e){if(e.pointerType==="mouse")return;x0=e.clientX;y0=e.clientY;dx=0});
  row.addEventListener("pointermove",function(e){if(x0===null)return;var d=(e.clientX-x0)*(rtl?-1:1);if(Math.abs(e.clientY-y0)>Math.abs(d)&&Math.abs(d)<12){x0=null;b.style.transform="";return}dx=Math.max(0,Math.min(72,d));b.style.transform=dx?"translateX("+(rtl?-dx:dx)+"px)":"";row.classList.toggle("swr",dx>56)});
  function end(){if(x0===null)return;x0=null;b.style.transform="";row.classList.remove("swr");if(dx>56)soSetReply(m);dx=0}
  row.addEventListener("pointerup",end);row.addEventListener("pointercancel",end)}
function soSetReply(m){CH.reply=m;var rb=$("creply");if(!rb)return;rb.textContent="";var q=el("div","rq");var b=el("b");b.textContent=m.mine?tr("Antwort an dich selbst"):tr("Antwort an #").replace("#",soNm(CH.u));q.appendChild(b);var s=el("span");s.textContent=soSnip(m);q.appendChild(s);rb.appendChild(q);
  var x=el("button","nx");x.type="button";x.setAttribute("aria-label",tr("Abbrechen"));x.innerHTML=soSvg(SOI.x);x.onclick=soNoReply;rb.appendChild(x);rb.classList.remove("hidden");var i=$("cin2");if(i)i.focus()}
function soNoReply(){CH.reply=null;var rb=$("creply");if(rb){rb.classList.add("hidden");rb.textContent=""}}
function soMsgActions(m){if(m.kind==="deleted")return;panel.className="panel msheet";sheet.classList.remove("wsh");panel.textContent="";
  if(m.kind!=="flash"){var er=el("div","erow");var mine=(m.rx||[]).filter(function(r){return r.mine})[0];RX.forEach(function(e){var b=el("button");b.type="button";b.textContent=e;b.setAttribute("aria-label",e);if(mine&&mine.e===e)b.classList.add("on");b.onclick=function(){closeSheet();soReact(m,e)};er.appendChild(b)});panel.appendChild(er)}
  var L=el("div","mlist2");function it(lab,ic,fn,cls){var b=el("button","mact"+(cls?" "+cls:""));b.type="button";b.innerHTML=soSvg(SOI[ic]);b.appendChild(el("span","",lab));b.onclick=function(){closeSheet();fn()};L.appendChild(b)}
  if(m.kind!=="flash")it("Antworten","reply",function(){soSetReply(m)});
  if(m.kind==="text")it("Kopieren","copy",function(){soCopy(m.body,"Kopiert")});
  if(m.kind!=="flash")it(m.saved?"Nicht mehr speichern":"Im Chat speichern","save",function(){soApi("/api/messages/"+m.id+"/save","POST",{}).then(function(){CH.sig="";soChatPoll(true)})});
  if(m.mine)it(m.kind==="flash"?"Löschen":"Für alle löschen","trash",function(){soConfirm(m.kind==="flash"?"Flash löschen?":"Für alle löschen?",m.kind==="flash"?"":"Die Nachricht verschwindet bei dir und bei deinem Freund.","Löschen",function(){soApi("/api/messages/"+m.id,"DELETE").then(function(){CH.sig="";soChatPoll(true)})})},"warn");
  else it("Melden","flag",function(){soReport(CH.u,m.id)},"warn");
  panel.appendChild(L);var c=el("button","link","Abbrechen");c.type="button";c.onclick=closeSheet;panel.appendChild(c);sheet.classList.remove("hidden")}
function soReact(m,e){var mine=(m.rx||[]).filter(function(r){return r.mine})[0];m.rx=(m.rx||[]).filter(function(r){return!r.mine});if(!mine||mine.e!==e)m.rx.push({e:e,mine:true});soChatPaint();
  soApi("/api/messages/"+m.id+"/react","POST",{emoji:e}).then(function(){CH.sig="";soChatPoll(true)})}
function soShowImg(d){var o=soOver("simg");o.className="sover dark";var im=document.createElement("img");im.src=d;im.alt="";im.style.cssText="position:absolute;inset:0;width:100%;height:100%;object-fit:contain";o.appendChild(im);
  var x=el("button","cglass vx");x.type="button";x.innerHTML=soSvg(SOI.x);x.setAttribute("aria-label",tr("Schließen"));o.appendChild(x);o.onclick=function(){o.remove()}}
function soSendText(v){if(!CH.u)return;var rp=CH.reply,meta=rp?{reply:{id:rp.id,kind:rp.kind,text:rp.kind==="text"?rp.body:"",from:rp.mine?prof.uid:CH.u.id}}:{};soNoReply();
  var tmp={id:"t"+Date.now(),mine:true,kind:"text",body:v,at:new Date().toISOString(),read:false,saved:false,meta:meta,rx:[]};CH.msgs.push(tmp);CH.stick=true;soChatPaint();
  soApi("/api/chat/"+CH.u.id,"POST",{kind:"text",body:v,meta:rp?{reply:{id:rp.id}}:{}}).then(function(j){if(j.status!==200)say("Nicht gesendet. Versuch es noch mal.");CH.sig="";soChatPoll(true)})}
function soSendMedia(kind,data,meta){if(!CH.u)return;var rp=CH.reply;meta=meta||{};if(rp)meta.reply={id:rp.id};soNoReply();say("Wird gesendet …");
  soApi("/api/chat/"+CH.u.id,"POST",{kind:kind,media:data,meta:meta}).then(function(j){if(j.status!==200)say("Nicht gesendet. Versuch es noch mal.");CH.sig="";CH.stick=true;soChatPoll(true)})}
function soPlus(){menu("","",[{t:"Foto aus Galerie",fn:function(){soPickFile("image/*",function(f){soCompress(f,1280).then(function(d){soSendMedia("photo",d)})})}},
  {t:"Outfit teilen",fn:soOutfit},
  {t:"Wetter-Tipp senden",fn:function(){var c=$("cName").textContent;if(!c||!soWxOk()){say("Wähle zuerst auf Home eine Stadt.");return}
    var tp=document.querySelector("#tips .d1");soApi("/api/chat/"+CH.u.id,"POST",{kind:"weather",meta:{city:c,temp:$("cTemp").textContent.replace("°",""),cond:$("cCond").textContent,tip:tp?tp.textContent:""}}).then(function(){CH.sig="";CH.stick=true;soChatPoll(true)})}}])}
/* Outfit-Karte: die Teile des aktuellen Outfits aus der Garderobe als ein Bild */
function soOutfit(){if(!CH.u)return;wdLoad().then(function(){var its=fitItems(),L=Object.keys(its).map(function(k){return its[k]}).filter(function(it){return it&&it.img}).slice(0,6);
  if(!L.length){say("Stell zuerst in der Garderobe ein Outfit zusammen.");return}
  Promise.all(L.map(function(it){return new Promise(function(res){var im=new Image();im.onload=function(){res(im)};im.onerror=function(){res(null)};im.src=it.img})})).then(function(ims){
    var n=L.length,cols=n===1?1:n<=4?2:3,rows=Math.ceil(n/cols),W=720,cw=W/cols,ch=cw*1.1,H=Math.round(ch*rows),c=document.createElement("canvas");c.width=W;c.height=H;var g=c.getContext("2d");
    g.fillStyle="#F4F1FA";g.fillRect(0,0,W,H);
    ims.forEach(function(im,i){if(!im)return;var cx=(i%cols)*cw,cy=Math.floor(i/cols)*ch,pad=cw*.1,bw=cw-pad*2,bh=ch-pad*2,s=Math.min(bw/im.width,bh/im.height);g.drawImage(im,cx+(cw-im.width*s)/2,cy+(ch-im.height*s)/2,im.width*s,im.height*s)});
    var names=L.map(function(it){return it.name||it.sub||""}),wx=soWxOk()?{city:$("cName").textContent,temp:$("cTemp").textContent.replace("°","")}:{};
    soSendMedia("outfit",c.toDataURL("image/jpeg",.86),{names:names,city:wx.city||"",temp:wx.temp||""})})})}
function soWxOk(){var w=$("wx");return!!w&&!w.classList.contains("hidden")}
function soCompress(f,max){return loadImg(f).then(function(im){var s=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=im.width*s;c.height=im.height*s;c.getContext("2d").drawImage(im,0,0,c.width,c.height);return c.toDataURL("image/jpeg",.82)})}
function soPickFile(acc,cb){var i=document.createElement("input");i.type="file";i.accept=acc;i.onchange=function(){if(i.files[0])cb(i.files[0])};i.click()}
function soVoice(btn){var rec=null,chunks=[],t0=0;
  function stop(send){if(rec&&rec.state==="recording"){rec._send=send;rec.stop()}btn.classList.remove("rec")}
  btn.addEventListener("pointerdown",function(e){e.preventDefault();if(!navigator.mediaDevices||!window.MediaRecorder){say("Sprachnachricht wird hier nicht unterstützt.");return}
    navigator.mediaDevices.getUserMedia({audio:true}).then(function(s){chunks=[];rec=new MediaRecorder(s);rec.ondataavailable=function(ev){if(ev.data.size)chunks.push(ev.data)};
      rec.onstop=function(){s.getTracks().forEach(function(t){t.stop()});var sec=(Date.now()-t0)/1000,bl=new Blob(chunks,{type:rec.mimeType||"audio/webm"});
        if(rec._send&&sec>=.8&&bl.size){var r=new FileReader();r.onload=function(){soSendMedia("voice",r.result,{sec:sec})};r.readAsDataURL(bl)}rec=null};
      t0=Date.now();rec.start();btn.classList.add("rec")}).catch(function(){say("Mikrofon nicht erlaubt.")})});
  ["pointerup"].forEach(function(ev){btn.addEventListener(ev,function(){stop(true)})});["pointercancel","pointerleave"].forEach(function(ev){btn.addEventListener(ev,function(){stop(false)})})}
/* ---------- Flash: Kamera ---------- */
var CAM={stream:null,face:"environment",torch:false,to:null,story:false};
function camStop(){if(CAM.stream){CAM.stream.getTracks().forEach(function(t){t.stop()});CAM.stream=null}}
function soCam(toU,story){if(!soOn()){say("Chat und Flash brauchen den Server");return}CAM.to=toU||null;CAM.story=!!story;var o=soOver("fcam");o.className="sover dark";
  var v=document.createElement("video");v.id="fvid";v.setAttribute("playsinline","");v.muted=true;v.autoplay=true;o.appendChild(v);
  var fl=el("div","fflash");fl.id="fflash";o.appendChild(fl);
  var top=el("div","ctop"),x=el("button","cglass");x.type="button";x.innerHTML=soSvg(SOI.x);x.setAttribute("aria-label",tr("Schließen"));x.onclick=closeCam;top.appendChild(x);
  if(toU){var ct=el("span","cto");ct.textContent=tr("An")+" "+soNm(toU);top.appendChild(ct)}else if(story)top.appendChild(el("span","cto","Für deine Story"));
  var right=el("div","ccol"),flip=el("button","cglass");flip.type="button";flip.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 7h11l-3-3M20 17H9l3 3"/></svg>';flip.setAttribute("aria-label",tr("Kamera wechseln"));flip.onclick=function(){CAM.face=CAM.face==="user"?"environment":"user";camStart()};
  var torch=el("button","cglass");torch.type="button";torch.innerHTML=soSvg(SOI.flash);torch.setAttribute("aria-label",tr("Blitz"));torch.onclick=function(){CAM.torch=!CAM.torch;torch.classList.toggle("on",CAM.torch);applyTorch()};
  right.appendChild(flip);right.appendChild(torch);top.appendChild(right);o.appendChild(top);
  var fb=el("div","cfall hidden");fb.id="cfall";fb.appendChild(el("p","","Die Live-Kamera ist hier nicht verfügbar. Nimm ein Foto oder Video mit der Kamera deines Handys auf."));
  [["Foto aufnehmen","image/*","environment"],["Video aufnehmen","video/*","environment"]].forEach(function(a){var b=el("button","btn",a[0]);b.type="button";b.onclick=function(){var i=document.createElement("input");i.type="file";i.accept=a[1];i.setAttribute("capture",a[2]);i.onchange=function(){if(i.files[0])soFromFile(i.files[0])};i.click()};fb.appendChild(b)});o.appendChild(fb);
  var bot=el("div","cbot"),gal=el("button","cglass");gal.type="button";gal.innerHTML=soSvg(SOI.img);gal.setAttribute("aria-label",tr("Aus Galerie wählen"));gal.onclick=function(){soPickFile("image/*,video/*",soFromFile)};bot.appendChild(gal);
  var sh=el("button","shut");sh.type="button";sh.id="fshut";sh.setAttribute("aria-label",tr("Tippen: Foto. Gedrückt halten: Video."));sh.innerHTML='<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" class="sring"/><circle cx="50" cy="50" r="44" class="sprog" id="fprog"/></svg>';bot.appendChild(sh);
  bot.appendChild(el("span","chint","Tippen: Foto · Halten: Video"));o.appendChild(bot);soShutter(sh);camStart()}
function camStart(){camStop();var v=$("fvid");if(!v)return;
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){$("cfall").classList.remove("hidden");return}
  navigator.mediaDevices.getUserMedia({video:{facingMode:CAM.face,width:{ideal:1280},height:{ideal:1920}},audio:false}).then(function(s){CAM.stream=s;v.srcObject=s;v.classList.toggle("mirror",CAM.face==="user");$("cfall").classList.add("hidden");applyTorch()})
  .catch(function(){var f=$("cfall");if(f)f.classList.remove("hidden")})}
function applyTorch(){var t=CAM.stream&&CAM.stream.getVideoTracks()[0];if(!t||CAM.face==="user")return;try{var c=t.getCapabilities&&t.getCapabilities();if(c&&c.torch)t.applyConstraints({advanced:[{torch:CAM.torch}]})}catch(e){}}
function closeCam(){camStop();var o=$("fcam");if(o)o.remove()}
function soShutter(b){var hold=null,rec=null,chunks=[],tick=null;
  b.addEventListener("pointerdown",function(e){e.preventDefault();hold=setTimeout(function(){hold=null;startVideo()},350)});
  function end(){if(hold){clearTimeout(hold);hold=null;takePhoto()}else if(rec&&rec.state==="recording")rec.stop()}
  b.addEventListener("pointerup",end);b.addEventListener("pointercancel",end);
  function startVideo(){if(!CAM.stream||!window.MediaRecorder){say("Video wird hier nicht unterstützt. Tippe für ein Foto.");return}
    var go=function(stream){chunks=[];try{rec=new MediaRecorder(stream,{videoBitsPerSecond:1500000})}catch(e){try{rec=new MediaRecorder(stream)}catch(e2){say("Video wird hier nicht unterstützt. Tippe für ein Foto.");return}}
      rec.ondataavailable=function(ev){if(ev.data.size)chunks.push(ev.data)};
      rec.onstop=function(){clearInterval(tick);b.classList.remove("rec");$("fprog").style.strokeDashoffset="";stream.getAudioTracks().forEach(function(t){t.stop()});var bl=new Blob(chunks,{type:rec.mimeType||"video/webm"});rec=null;if(bl.size)soEditor({type:"video",blob:bl,mirror:CAM.face==="user"})};
      rec.start();b.classList.add("rec");var t0=Date.now();tick=setInterval(function(){var p=Math.min(1,(Date.now()-t0)/10000);$("fprog").style.strokeDashoffset=String(277*(1-p));if(p>=1&&rec&&rec.state==="recording")rec.stop()},80)};
    navigator.mediaDevices.getUserMedia({audio:true}).then(function(a){go(new MediaStream(CAM.stream.getVideoTracks().concat(a.getAudioTracks())))}).catch(function(){go(new MediaStream(CAM.stream.getVideoTracks()))})}}
function takePhoto(){var v=$("fvid");if(!CAM.stream||!v||!v.videoWidth)return;var fl=$("fflash");
  var shoot=function(){var c=document.createElement("canvas"),w=v.videoWidth,h=v.videoHeight;c.width=w;c.height=h;var g=c.getContext("2d");if(CAM.face==="user"){g.translate(w,0);g.scale(-1,1)}g.drawImage(v,0,0,w,h);soEditor({type:"photo",url:c.toDataURL("image/jpeg",.9)})};
  if(CAM.torch&&CAM.face==="user"){fl.classList.add("on");setTimeout(function(){shoot();fl.classList.remove("on")},180)}else{fl.classList.add("blink");setTimeout(function(){fl.classList.remove("blink")},200);shoot()}}
function soFromFile(f){if(/^video\//.test(f.type)){if(f.size>6e6){say("Das Video ist zu groß. Nimm ein kürzeres auf.");return}soEditor({type:"video",blob:f})}else soCompress(f,1440).then(function(d){soEditor({type:"photo",url:d})})}
/* ---------- Flash: Bearbeiten ---------- */
var FILT=[["Normal",""],["Warm","sepia(.25) saturate(1.25) brightness(1.04)"],["Kühl","hue-rotate(-12deg) saturate(.9) brightness(1.05) contrast(1.05)"],["S/W","grayscale(1) contrast(1.1)"],["Vintage","sepia(.45) contrast(.95) brightness(1.05) saturate(.85)"],["Lebendig","saturate(1.6) contrast(1.08)"],["Abend","brightness(.85) contrast(1.15) saturate(1.1) hue-rotate(-8deg)"]];
var TIMERS=[3,5,10,0],ED=null;
function soEditor(src){camStop();var o=soOver("fedit");o.className="sover dark";ED={src:src,filter:0,timer:5,draw:false,color:"#ffffff",strokes:[],texts:[],stickers:[]};
  var st=el("div","estage");st.id="estage";o.appendChild(st);var med;
  if(src.type==="photo"){med=document.createElement("img");med.src=src.url}else{med=document.createElement("video");med.src=URL.createObjectURL(src.blob);med.loop=true;med.autoplay=true;med.setAttribute("playsinline","");if(src.mirror)med.classList.add("mirror");med.play().catch(function(){med.muted=true;med.play().catch(function(){})})}
  med.className+=" emed";med.id="emed";st.appendChild(med);
  var cv=document.createElement("canvas");cv.className="edraw";cv.id="edraw";st.appendChild(cv);var lay=el("div","elay");lay.id="elay";st.appendChild(lay);
  setTimeout(function(){var r=st.getBoundingClientRect();cv.width=r.width*2;cv.height=r.height*2;redraw()},30);drawing(cv);
  var top=el("div","ctop"),x=el("button","cglass");x.type="button";x.innerHTML=soSvg(SOI.x);x.setAttribute("aria-label",tr("Verwerfen"));x.onclick=function(){o.remove();soCam(CAM.to,CAM.story)};top.appendChild(x);
  var tools=el("div","ccol tools");function tool(svg,lab,fn){var b=el("button","cglass");b.type="button";b.innerHTML=svg;b.setAttribute("aria-label",tr(lab));b.onclick=function(){fn(b)};tools.appendChild(b);return b}
  tool('<svg viewBox="0 0 24 24"><path d="M5 5h14M12 5v14"/></svg>',"Text",function(){addText()});
  tool('<svg viewBox="0 0 24 24"><path d="M3 21l3-1 12-12-2-2L4 18zM14 6l2 2"/></svg>',"Zeichnen",function(b){ED.draw=!ED.draw;b.classList.toggle("on",ED.draw);$("epal").classList.toggle("hidden",!ED.draw)});
  tool('<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8 14c1 1.5 2.3 2 4 2s3-.5 4-2"/><circle cx="9" cy="10" r=".8"/><circle cx="15" cy="10" r=".8"/></svg>',"Emoji",emojiSheet);
  var tb=tool('<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/></svg>',"Timer",function(){var i=(TIMERS.indexOf(ED.timer)+1)%TIMERS.length;ED.timer=TIMERS[i];tl.textContent=ED.timer?ED.timer+"s":"∞"});var tl=el("span","tlab","5s");tb.appendChild(tl);
  tool('<svg viewBox="0 0 24 24"><path d="M9 14l-4 4M15 4l5 5-9 9-5-5z"/></svg>',"Rückgängig",function(){if(ED.strokes.length){ED.strokes.pop();redraw()}});top.appendChild(tools);o.appendChild(top);
  var pal=el("div","epal hidden");pal.id="epal";["#ffffff","#111111","#E0275F","#3b2a55","#c8a27a","#2e6b3a","#f1c40f","#9aa0a6"].forEach(function(c){var b=el("button");b.type="button";b.style.background=c;b.setAttribute("aria-label",c);b.onclick=function(){ED.color=c;Array.prototype.forEach.call(pal.children,function(x){x.classList.toggle("on",x===b)})};if(c==="#ffffff")b.classList.add("on");pal.appendChild(b)});o.appendChild(pal);
  var fr=el("div","efil noswipe");FILT.forEach(function(f,i){var b=el("button","",f[0]);b.type="button";b.setAttribute("aria-pressed",String(i===0));b.onclick=function(){ED.filter=i;med.style.filter=f[1];Array.prototype.forEach.call(fr.children,function(x,j){x.setAttribute("aria-pressed",String(j===i))})};fr.appendChild(b)});o.appendChild(fr);
  var trash=el("div","etrash hidden");trash.id="etrash";trash.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/></svg>';o.appendChild(trash);
  var bot=el("div","ebot");
  var sto=el("button","cpill");sto.type="button";sto.appendChild(el("span","","Meine Story"));sto.onclick=function(){edFinish(function(f){soPost(f,[],true)})};
  var snd=el("button","cpill main");snd.type="button";var sl=el("span");sl.textContent=CAM.to?tr("An")+" "+soNm(CAM.to):tr("Senden an");snd.appendChild(sl);snd.insertAdjacentHTML("beforeend",soSvg("M5 12h14M13 6l6 6-6 6"));
  snd.onclick=function(){edFinish(function(f){if(CAM.to)soPost(f,[CAM.to.id],false);else soSendScreen(f)})};
  if(CAM.to){bot.appendChild(el("span"))}else bot.appendChild(sto);bot.appendChild(snd);o.appendChild(bot)}
function drawing(cv){var cur2=null;cv.addEventListener("pointerdown",function(e){if(!ED.draw)return;var r=cv.getBoundingClientRect();cur2={c:ED.color,p:[[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]]};ED.strokes.push(cur2);try{cv.setPointerCapture(e.pointerId)}catch(_){}});
  cv.addEventListener("pointermove",function(e){if(!cur2)return;var r=cv.getBoundingClientRect();cur2.p.push([(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]);redraw()});cv.addEventListener("pointerup",function(){cur2=null});cv.style.pointerEvents="auto"}
function redraw(){var cv=$("edraw");if(!cv)return;var g=cv.getContext("2d");g.clearRect(0,0,cv.width,cv.height);g.lineCap=g.lineJoin="round";g.lineWidth=cv.width*.012;
  ED.strokes.forEach(function(s){g.strokeStyle=s.c;g.beginPath();s.p.forEach(function(p,i){var x=p[0]*cv.width,y=p[1]*cv.height;if(i)g.lineTo(x,y);else g.moveTo(x,y)});g.stroke()})}
function addText(){var t={y:.62,style:0,size:1,txt:""};ED.texts.push(t);var b=el("div","etext s0");b.contentEditable="true";b.setAttribute("aria-label",tr("Text"));b.spellcheck=false;$("elay").appendChild(b);t.el=b;b.focus();
  b.oninput=function(){t.txt=b.innerText};b.onblur=function(){if(!b.innerText.trim()){b.remove();ED.texts=ED.texts.filter(function(x){return x!==t})}};
  var y0=0,p0=0,moved=false;b.addEventListener("pointerdown",function(e){if(document.activeElement===b)return;y0=e.clientY;p0=t.y;moved=false;try{b.setPointerCapture(e.pointerId)}catch(_){}b.dataset.drag="1";$("etrash").classList.remove("hidden")});
  b.addEventListener("pointermove",function(e){if(b.dataset.drag!=="1")return;var r=$("estage").getBoundingClientRect(),dy=(e.clientY-y0)/r.height;if(Math.abs(dy)>.01)moved=true;t.y=Math.max(.05,Math.min(.92,p0+dy));b.style.top=t.y*100+"%";$("etrash").classList.toggle("hot",t.y>.86)});
  b.addEventListener("pointerup",function(){if(b.dataset.drag!=="1")return;b.dataset.drag="";$("etrash").classList.add("hidden");if(t.y>.86){b.remove();ED.texts=ED.texts.filter(function(x){return x!==t});return}if(!moved){t.style=(t.style+1)%3;b.className="etext s"+t.style}});
  b.style.top=t.y*100+"%"}
var EMOJIS="😀 😂 😍 🥰 😎 🤩 😜 🤔 😴 😭 😡 🥶 🥵 👀 🔥 ✨ 💯 ❤️ 💜 💙 👍 👏 🙌 🙏 💪 👑 🎉 🌧️ ☀️ ❄️ ⛅ 🌈 👕 👖 👟 🧢 🧥 👗 👜 🕶️ ⌚ 💍".split(" ");
function emojiSheet(){panel.className="panel";panel.textContent="";panel.appendChild(el("h3","","Emoji"));var g=el("div","egrid");EMOJIS.forEach(function(e){var b=el("button");b.type="button";b.textContent=e;b.onclick=function(){closeSheet();addSticker(e)};g.appendChild(b)});panel.appendChild(g);
  var c=el("button","link","Schließen");c.type="button";c.onclick=closeSheet;panel.appendChild(c);sheet.classList.remove("hidden")}
function addSticker(e){var s={x:.5,y:.4,k:1,e:e};ED.stickers.push(s);var d=el("div","estk");d.textContent=e;$("elay").appendChild(d);s.el=d;place();
  function place(){d.style.left=s.x*100+"%";d.style.top=s.y*100+"%";d.style.transform="translate(-50%,-50%) scale("+s.k+")"}
  var pts={},start=null;d.addEventListener("pointerdown",function(ev){pts[ev.pointerId]=[ev.clientX,ev.clientY];try{d.setPointerCapture(ev.pointerId)}catch(_){}start={x:s.x,y:s.y,k:s.k,p:JSON.parse(JSON.stringify(pts))};$("etrash").classList.remove("hidden")});
  d.addEventListener("pointermove",function(ev){if(!pts[ev.pointerId])return;pts[ev.pointerId]=[ev.clientX,ev.clientY];var ids=Object.keys(pts),r=$("estage").getBoundingClientRect();
    if(ids.length===1&&start.p[ids[0]]){s.x=Math.max(0,Math.min(1,start.x+(pts[ids[0]][0]-start.p[ids[0]][0])/r.width));s.y=Math.max(0,Math.min(1,start.y+(pts[ids[0]][1]-start.p[ids[0]][1])/r.height))}
    else if(ids.length>=2&&start.p[ids[0]]&&start.p[ids[1]]){var d0=Math.hypot(start.p[ids[0]][0]-start.p[ids[1]][0],start.p[ids[0]][1]-start.p[ids[1]][1]),d1=Math.hypot(pts[ids[0]][0]-pts[ids[1]][0],pts[ids[0]][1]-pts[ids[1]][1]);s.k=Math.max(.4,Math.min(4,start.k*d1/(d0||1)))}
    $("etrash").classList.toggle("hot",s.y>.86);place()});
  function up(ev){delete pts[ev.pointerId];start={x:s.x,y:s.y,k:s.k,p:JSON.parse(JSON.stringify(pts))};if(!Object.keys(pts).length){$("etrash").classList.add("hidden");if(s.y>.86){d.remove();ED.stickers=ED.stickers.filter(function(x){return x!==s})}}}
  d.addEventListener("pointerup",up);d.addEventListener("pointercancel",up);
  d.addEventListener("wheel",function(ev){ev.preventDefault();s.k=Math.max(.4,Math.min(4,s.k*(ev.deltaY<0?1.1:.9)));place()},{passive:false})}
function overlayCanvas(W,H){var c=document.createElement("canvas");c.width=W;c.height=H;var g=c.getContext("2d"),st=$("estage").getBoundingClientRect(),k=W/st.width;
  var dc=$("edraw");if(dc)g.drawImage(dc,0,0,W,H);
  ED.stickers.forEach(function(s){g.font=Math.round(56*s.k*k)+"px system-ui,Apple Color Emoji,Segoe UI Emoji";g.textAlign="center";g.textBaseline="middle";g.fillText(s.e,s.x*W,s.y*H)});
  ED.texts.forEach(function(t){if(!t.txt||!t.txt.trim())return;var y=t.y*H,fs=Math.round((t.style===0?22:34)*k);g.font=(t.style===0?"600 ":"800 ")+fs+"px system-ui";g.textAlign="center";g.textBaseline="middle";
    var lines=t.txt.trim().split("\n");if(t.style===0){g.fillStyle="rgba(0,0,0,.55)";g.fillRect(0,y-fs*.95,W,fs*(1.2*lines.length+.7))}
    lines.forEach(function(l,i){var yy=y+i*fs*1.2;if(t.style===2){var w=g.measureText(l).width;g.fillStyle="#ffffff";g.fillRect(W/2-w/2-fs*.4,yy-fs*.7,w+fs*.8,fs*1.4);g.fillStyle="#111"}else{g.fillStyle="#fff";if(t.style===1){g.lineWidth=fs*.12;g.strokeStyle="rgba(0,0,0,.45)";g.strokeText(l,W/2,yy)}}g.fillText(l,W/2,yy)})});return c}
function edFinish(cb){var src=ED.src,st=$("estage").getBoundingClientRect(),W=1080,H=Math.round(W*st.height/st.width);
  if(src.type==="photo"){var im=new Image();im.onload=function(){var c=document.createElement("canvas");c.width=W;c.height=H;var g=c.getContext("2d");g.fillStyle="#000";g.fillRect(0,0,W,H);
      var s=Math.max(W/im.width,H/im.height),w=im.width*s,h=im.height*s;g.filter=FILT[ED.filter][1]||"none";g.drawImage(im,(W-w)/2,(H-h)/2,w,h);g.filter="none";g.drawImage(overlayCanvas(W,H),0,0);
      cb({media:c.toDataURL("image/jpeg",.82),timer:ED.timer})};im.src=src.url;return}
  var ov=overlayCanvas(540,Math.round(540*st.height/st.width)).toDataURL("image/png"),r=new FileReader();
  r.onload=function(){cb({media:r.result,ov:ov,filter:ED.filter,mirror:!!src.mirror,timer:ED.timer})};r.readAsDataURL(src.blob)}
function soEdDone(){["fedit","fsend","fcam"].forEach(function(i){var x=$(i);if(x)x.remove()});camStop();if(CH.u){CH.sig="";soChatPoll(true)}else{showTab("friends");soInbox(soPaint)}}
function soPost(f,ids,story){say("Wird gesendet …");
  soApi("/api/flash","POST",{to:ids,story:!!story,media:f.media,ov:f.ov,filter:f.filter,mirror:f.mirror,timer:f.timer}).then(function(j){
    if(j.status===200){say(story&&!ids.length?"Zu deiner Story hinzugefügt":ids.length>1?tr("An # Freunde gesendet").replace("#",ids.length):"Gesendet");soEdDone()}
    else say(j.status===0?"Nicht gesendet. Prüfe deine Verbindung. Ein kürzeres Video geht schneller.":"Nicht gesendet. Versuch es noch mal.")})}
function soSendScreen(f){var o=soOver("fsend");var sel={},story=false;
  var top=el("div","otop");top.appendChild(soBack(function(){o.remove()}));top.appendChild(el("b","","Senden an"));o.appendChild(top);
  var L=el("div","slist");var srow=el("label","spick");srow.appendChild(soAv({id:"me",first:prof.name,nick:prof.nick},44));var tt=el("div","sti");tt.appendChild(el("b","","Meine Story"));tt.appendChild(el("small","","24 Stunden für alle deine Freunde"));srow.appendChild(tt);
  var sc=document.createElement("input");sc.type="checkbox";sc.onchange=function(){story=sc.checked;upd()};srow.appendChild(sc);L.appendChild(srow);L.appendChild(el("small","wlab","Freunde"));
  if(!SOF.friends.length)L.appendChild(el("p","fine snote","Noch keine Freunde. Suche oben nach einem Namen."));
  SOF.friends.forEach(function(u){var r=el("label","spick");r.appendChild(soAv(u,44));var t=el("div","sti");var n=el("b");n.textContent=soFull(u);t.appendChild(n);r.appendChild(t);var c=document.createElement("input");c.type="checkbox";c.onchange=function(){if(c.checked)sel[u.id]=u;else delete sel[u.id];upd()};r.appendChild(c);L.appendChild(r)});
  o.appendChild(L);var bar=el("div","sendbar");var lab=el("span","");bar.appendChild(lab);var b=el("button","cpill main");b.type="button";b.innerHTML=soSvg(SOI.send);b.disabled=true;b.setAttribute("aria-label",tr("Senden"));
  b.onclick=function(){b.disabled=true;soPost(f,Object.keys(sel),story)};bar.appendChild(b);o.appendChild(bar);
  function upd(){var n=Object.keys(sel).map(function(i){return soNm(sel[i])});if(story)n.unshift(tr("Meine Story"));lab.textContent=n.join(", ");b.disabled=!n.length;bar.classList.toggle("on",!!n.length)}upd()}
/* ---------- Ansehen: Flashes und Storys ---------- */
function soOpenFlashes(u){soApi("/api/chat/"+u.id).then(function(j){if(j.status!==200)return;
  var fl=j.messages.filter(function(m){return m.kind==="flash"&&!m.mine&&!m.read&&m.media==="flash"});if(!fl.length){soChat(u);return}
  soPlayer(fl.map(function(m){return{u:u,at:m.at,dur:(m.meta&&m.meta.timer)!=null?m.meta.timer:5,load:function(){return soApi("/api/messages/"+m.id+"/open","POST",{}).then(function(r){return r.status===200?{data:r.data,meta:r.meta||{}}:null})}}}),null,function(){soInbox(soPaint);if(!$("schat"))soChat(u)})})}
function soStory(u,mine){var uid=mine?"me":u.id;var id=mine?null:u.id;
  var go=function(uidv){soApi("/api/stories/"+uidv).then(function(j){if(j.status!==200||!(j.items||[]).length){say("Keine Story vorhanden.");return}
    soPlayer(j.items.map(function(s){return{u:u,at:s.at,dur:5,story:true,id:s.id,mine:!!mine,views:s.views,load:function(){return soApi("/api/media/"+s.media).then(function(r){return r.status===200?{data:r.data,meta:s.meta||{}}:null})}}}),function(it){if(!mine)soApi("/api/stories/item/"+it.id+"/view","POST",{})},function(){soInbox(soPaint)})})};
  if(mine)soApi("/api/me").then(function(p){go(p.uid)});else go(id)}
function soPlayer(items,onSeen,onEnd){if(!items.length)return;var o=soOver("fview");o.className="sover dark fview";var i=0,t0=0,el0=0,paused=false,raf=0,curDur=5,loading=false,token=0;
  var bars=el("div","vbars2");items.forEach(function(){var b=el("i");b.appendChild(el("b"));bars.appendChild(b)});o.appendChild(bars);
  var head=el("div","vhead");o.appendChild(head);var stage=el("div","vstage");o.appendChild(stage);
  var x=el("button","cglass vx");x.type="button";x.innerHTML=soSvg(SOI.x);x.setAttribute("aria-label",tr("Schließen"));x.onclick=function(e){e.stopPropagation();close()};o.appendChild(x);
  var foot=el("div","vfoot");o.appendChild(foot);
  function close(){cancelAnimationFrame(raf);var v=stage.querySelector("video");if(v)v.pause();o.remove();if(onEnd)onEnd()}
  function show(k){i=k;if(i>=items.length){close();return}if(i<0)i=0;var it=items[i],my=++token;loading=true;stage.textContent="";head.textContent="";foot.textContent="";
    head.appendChild(soAv(it.mine?{id:"me",first:prof.name,nick:prof.nick}:it.u,34));var hn=el("div","sti");var hb=el("b");hb.textContent=it.mine?tr("Meine Story"):soNm(it.u);hn.appendChild(hb);var hs=el("small");hs.textContent=soWhen(it.at);hn.appendChild(hs);head.appendChild(hn);
    Array.prototype.forEach.call(bars.children,function(b,j){b.firstChild.style.width=j<i?"100%":"0%"});
    if(onSeen)onSeen(it);
    it.load().then(function(r){if(my!==token)return;loading=false;if(!r||!r.data){stage.appendChild(el("p","fine","Nicht mehr verfügbar."));curDur=2;t0=performance.now();el0=0;return}
      var meta=r.meta||{};if(/^data:video/.test(r.data)){var v=document.createElement("video");v.src=r.data;v.setAttribute("playsinline","");v.autoplay=true;v.style.filter=(FILT[meta.filter||0]||FILT[0])[1];if(meta.mirror)v.classList.add("mirror");stage.appendChild(v);v.play().catch(function(){v.muted=true;v.play().catch(function(){})});
        if(meta.ov){var im=document.createElement("img");im.src=meta.ov;im.className="vov";stage.appendChild(im)}
        v.onloadedmetadata=function(){curDur=it.dur===0&&!it.story?0:(v.duration&&isFinite(v.duration)?v.duration:5);t0=performance.now();el0=0};curDur=it.dur||5;}
      else{var im2=document.createElement("img");im2.src=r.data;stage.appendChild(im2);curDur=it.story?5:(it.dur||0)}
      t0=performance.now();el0=0});
    if(it.story&&!it.mine){var inp=el("input","vreply");inp.placeholder=tr("Antworten …");inp.setAttribute("aria-label",tr("Antworten …"));inp.onfocus=function(){paused=true};inp.onblur=function(){paused=false;t0=performance.now()-el0*1000};
      inp.onkeydown=function(e){if(e.key==="Enter"&&inp.value.trim()){soApi("/api/chat/"+it.u.id,"POST",{kind:"text",body:inp.value.trim(),meta:{reply:{text:"story",kind:"story"}}});inp.value="";say("Antwort gesendet");inp.blur()}};foot.appendChild(inp)}
    if(it.mine){var vb=el("button","cpill");vb.type="button";var vs=el("span");vs.textContent=tr("Angesehen von")+" "+(it.views||0);vb.appendChild(vs);
      vb.onclick=function(e){e.stopPropagation();paused=true;soApi("/api/stories/item/"+it.id+"/viewers").then(function(r){menu(tr("Angesehen von"),"",(r.viewers||[]).length?r.viewers.map(function(u){return{t:soFull(u),fn:function(){}}}):[{t:tr("Noch niemand hat sie angesehen"),fn:function(){}}]);paused=false;t0=performance.now()-el0*1000})};foot.appendChild(vb);
      var db=el("button","cpill");db.type="button";db.appendChild(el("span","","Löschen"));db.onclick=function(e){e.stopPropagation();soApi("/api/stories/item/"+it.id,"DELETE").then(function(){close()})};foot.appendChild(db)}
    if(!it.story){var cb=el("button","cpill");cb.type="button";cb.appendChild(el("span","","Antworten im Chat"));cb.onclick=function(e){e.stopPropagation();close()};foot.appendChild(cb)}
    t0=performance.now();el0=0;curDur=it.dur||0}
  function loop(now){raf=requestAnimationFrame(loop);if(paused||loading)return;el0=(now-t0)/1000;if(curDur>0){var p=Math.min(1,el0/curDur);var b=bars.children[i];if(b)b.firstChild.style.width=p*100+"%";if(p>=1)show(i+1)}else{var b2=bars.children[i];if(b2)b2.firstChild.style.width="100%"}}
  var hold=null,downY=0,held=false;
  stage.addEventListener("pointerdown",function(e){downY=e.clientY;held=false;hold=setTimeout(function(){held=true;paused=true;var v=stage.querySelector("video");if(v)v.pause()},260)});
  stage.addEventListener("pointerup",function(e){clearTimeout(hold);if(held){paused=false;t0=performance.now()-el0*1000;var v=stage.querySelector("video");if(v)v.play();return}
    if(e.clientY-downY>90){close();return}var w=window.innerWidth;if(e.clientX<w*.3)show(i-1);else show(i+1)});
  show(0);raf=requestAnimationFrame(loop)}
/* ---------- Benachrichtigungen (Web Push) ---------- */
var PUSH={reg:null};
function soIOS(){return /iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1)}
function soStandalone(){return navigator.standalone===true||matchMedia("(display-mode: standalone)").matches}
function soPushOk(){return "serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window}
function soSW(){if(!SRV||!("serviceWorker" in navigator))return Promise.resolve(null);if(PUSH.reg)return Promise.resolve(PUSH.reg);
  return navigator.serviceWorker.register("sw.js").then(function(r){PUSH.reg=r;return navigator.serviceWorker.ready.then(function(){return r})}).catch(function(){return null})}
function b64u(s){var p="=".repeat((4-s.length%4)%4),b=atob((s+p).replace(/-/g,"+").replace(/_/g,"/")),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a}
function soPushOn(ask){if(!soOn()||!soPushOk()||prof.nF===false)return Promise.resolve(false);
  return soSW().then(function(reg){if(!reg)return false;
    var go=function(){return soApi("/api/push/key").then(function(k){if(!k.key)return false;
      return reg.pushManager.getSubscription().then(function(s){return s||reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(k.key)})})
        .then(function(s){return soApi("/api/push/sub","POST",{sub:s.toJSON()}).then(function(j){return j.status===200})})})};
    if(Notification.permission==="granted")return go();
    if(!ask||Notification.permission==="denied")return false;
    return Notification.requestPermission().then(function(p){return p==="granted"?go():false})}).catch(function(){return false})}
function soPushOff(){return soSW().then(function(reg){if(!reg)return;return reg.pushManager.getSubscription().then(function(s){if(!s)return;var ep=s.endpoint;return s.unsubscribe().then(function(){return soApi("/api/push/sub","DELETE",{endpoint:ep})})})}).catch(function(){})}
function soPushToggle(on){if(!SRV)return;if(on)soPushOn(true).then(function(ok){if(!ok&&soIOS()&&!soStandalone())soHomeHelp();else if(!ok&&soPushOk()&&Notification.permission==="denied")say("Benachrichtigungen sind in den Einstellungen deines Handys ausgeschaltet.")});else soPushOff()}
function soPushCard(v){if(!soOn()||prof.nF===false||ls("lg_pushhide"))return;var hide=function(){ls("lg_pushhide",1);soPaint()};
  if(soIOS()&&!soStandalone()){v.appendChild(soNote("bell","Benachrichtigungen aufs iPhone","Leg LOOK GOOD auf deinen Home-Bildschirm. Dann kommen Nachrichten wie bei jeder App.","So geht’s",soHomeHelp,hide));return}
  if(soPushOk()&&Notification.permission==="default")v.appendChild(soNote("bell","Verpasse keine Nachricht","Erlaube Benachrichtigungen für neue Nachrichten und Anfragen.","Einschalten",function(){soPushOn(true).then(function(ok){say(ok?"Benachrichtigungen sind an.":"Benachrichtigungen wurden nicht erlaubt.");soPaint()})},hide))}
function soHomeHelp(){panel.className="panel";sheet.classList.remove("wsh");panel.textContent="";panel.appendChild(el("h3","","Zum Home-Bildschirm hinzufügen"));
  var ol=el("ol","hsteps");[["share","Tippe in Safari unten auf „Teilen“."],["plus","Wähle „Zum Home-Bildschirm“ und tippe auf „Hinzufügen“."],["bell","Öffne LOOK GOOD vom Home-Bildschirm und schalte die Benachrichtigungen ein."]].forEach(function(s){var li=el("li");var ic=el("span","nic");ic.innerHTML=soSvg(SOI[s[0]]);li.appendChild(ic);li.appendChild(el("span","",s[1]));ol.appendChild(li)});
  panel.appendChild(ol);panel.appendChild(el("p","fine","Das ist eine Vorgabe von Apple: Ohne Home-Bildschirm dürfen Webseiten keine Benachrichtigungen schicken."));
  var c=el("button","btn ink","Verstanden");c.type="button";c.onclick=closeSheet;panel.appendChild(c);sheet.classList.remove("hidden")}
if("serviceWorker" in navigator)navigator.serviceWorker.addEventListener("message",function(e){var d=e.data||{};if(d.lgPush)soInbox();if(d.lgOpen)soDeep(d.lgOpen)});
/* ---------- Links: ?add=benutzername (Einladung), ?chat=id, ?activity=1 (aus Benachrichtigungen) ---------- */
(function(){try{var p=new URLSearchParams(location.search),a=p.get("add");if(a)ls("lg_pendadd",unNorm(a));if(p.get("chat"))ls("lg_pendchat",p.get("chat"));if(p.get("activity"))ls("lg_pendact",1);
  if(a||p.get("chat")||p.get("activity"))history.replaceState(null,"",location.pathname)}catch(e){}})();
function soDeep(url){try{var p=new URL(url,location.href).searchParams;if(p.get("add"))ls("lg_pendadd",unNorm(p.get("add")));if(p.get("chat"))ls("lg_pendchat",p.get("chat"));if(p.get("activity"))ls("lg_pendact",1)}catch(e){}soPending()}
function soPending(){if(!soOn()||!prof.done)return;var a=ls("lg_pendadd"),c=ls("lg_pendchat"),t=ls("lg_pendact");
  if(!a&&!c&&!t)return;try{localStorage.removeItem("lg_pendadd");localStorage.removeItem("lg_pendchat");localStorage.removeItem("lg_pendact")}catch(e){}
  $("profile").classList.add("hidden");showTab("friends");soCloseAll();
  if(a&&a!==prof.user)return soProfile(a,null,true);
  if(c){var f=SOF.friends.filter(function(x){return x.id===c})[0];if(f)return soChat(f);return soApi("/api/users/"+c+"/profile").then(function(j){if(j.status===200&&j.user.rel==="friend")soChat(j.user)})}
  if(t)soActivity()}
/* ---------- Einbau in die App ---------- */
function socTab(k){if(k==="friends"){soInbox(soPaint);soPaint()}}
function socLang(){if(cur==="friends"&&!document.querySelector("#app>.sover"))soPaint()}
$("t-flash").onclick=function(){soCam(null,false)};
var soN=0;
setInterval(function(){if(document.hidden||!soOn())return;soN++;if(soN%3===0){soInbox();soPending()}if(soN%4===0)soProfSync()},1500);
document.addEventListener("visibilitychange",function(){if(!document.hidden&&soOn())soInbox()});
setTimeout(function(){soProfSync();soInbox(soPending);soPushOn(false)},2500);
