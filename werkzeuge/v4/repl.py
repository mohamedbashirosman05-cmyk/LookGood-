# Gezielte Ersetzungen im alten Code (wird von patch_v4.py ausgeführt; must(alt, neu[, anzahl]))

# ---- Paket 1: Farben ----
must('<title>Look Good</title>', '<title>LOOK GOOD</title>')
must('var DEF={name:"",last:"",nick:"",user:"",photo:"",email:"",ai:"Mo",loc:true,theme:"",',
     'var DEF={name:"",last:"",nick:"",user:"",photo:"",email:"",ai:"Mo",loc:true,theme:"",scheme:"color",')
must('theme:prof.theme,langSet:prof.langSet}', 'theme:prof.theme,scheme:prof.scheme,langSet:prof.langSet}', 3)
must('''if(prof.theme&&prof.theme!=="light"&&prof.theme!=="dark")prof.theme="";
if(prof.theme)document.documentElement.setAttribute("data-theme",prof.theme);''',
'''if(prof.theme&&prof.theme!=="light"&&prof.theme!=="dark")prof.theme="";
if(prof.scheme!=="bw")prof.scheme="color";
/* v4: Darstellung = Farben (Farbig / Schwarz-Weiß) × Modus (Hell / Dunkel / Wie das Handy). data-theme ist immer gesetzt. */
var MQD=window.matchMedia?matchMedia("(prefers-color-scheme: dark)"):null;
function themeNow(){return prof.theme||(MQD&&MQD.matches?"dark":"light")}
function applyTheme(){var r=document.documentElement,t=themeNow();r.setAttribute("data-theme",t);r.setAttribute("data-scheme",prof.scheme==="bw"?"bw":"color");
  var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content",(getComputedStyle(r).getPropertyValue("--bg")||"").trim()||"#F4F1FA");
  var sb=document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');if(sb)sb.setAttribute("content",t==="dark"?"black":"default")}
applyTheme();
if(MQD){var mqf=function(){if(!prof.theme)applyTheme()};try{MQD.addEventListener("change",mqf)}catch(e){try{MQD.addListener(mqf)}catch(e2){}}}''')

# ---- Paket 2: Navigation ----
import re as _re
_m = _re.search(r'    <button class="tab flash" id="t-flash"[^\n]*\n', s)
must(_m.group(0), '')
must('$("t-flash").onclick=function(){soCam(null,false)};', '')
must('<path d="M8 10h8"/></svg>Chat<span class="tbadge hidden" id="sbadge"></span></button>',
     '<path d="M8 10h8"/></svg>Chats<span class="tbadge hidden" id="sbadge"></span></button>')
must('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/></svg>AI</button>',
     '<path d="M4.2 3.8 9 8.3h6l4.8-4.5-.5 8.2c-.4 4.1-3.4 7.4-7.3 9-3.9-1.6-6.9-4.9-7.3-9z"/><path d="M7.6 12.6 12 16.6l4.4-4"/><path d="M9.2 11h.01M14.8 11h.01"/></svg>Mo</button>')
# Start-Animation: lang nur beim allerersten Start auf diesem Gerät, danach kurz (Logo steht, kein Knopf)
must('''if(QUICK)splash.classList.add("quick");
setTimeout(finish,QUICK?40:matchMedia("(prefers-reduced-motion: reduce)").matches?900:2900);''',
'''var FIRST=false;try{FIRST=!localStorage.getItem("lg_seen");localStorage.setItem("lg_seen","1")}catch(e){}
if(QUICK)splash.classList.add("quick");else if(!FIRST)splash.classList.add("short");
setTimeout(finish,QUICK?40:!FIRST?650:matchMedia("(prefers-reduced-motion: reduce)").matches?900:2900);''')
