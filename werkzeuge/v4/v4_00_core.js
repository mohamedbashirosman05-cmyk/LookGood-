/* ---------- v4 Grundlagen ---------- */
/* Mos Zeichen: gezeichneter Fuchs in Linien (statt Emoji). Nase in der Akzentfarbe. */
var FOX_P='<path d="M4.2 3.8 9 8.3h6l4.8-4.5-.5 8.2c-.4 4.1-3.4 7.4-7.3 9-3.9-1.6-6.9-4.9-7.3-9z"/><path d="M7.6 12.6 12 16.6l4.4-4"/><path d="M9.2 11h.01M14.8 11h.01"/>';
var FOX_SVG='<svg class="fox" viewBox="0 0 24 24" aria-hidden="true">'+FOX_P+'<path class="fxn" d="M11.2 16.4h1.6"/></svg>';
/* Blätter: jedes Blatt beginnt ohne Sonder-Klassen vom vorigen */
var _osheet=osheet;osheet=function(b,c){$("opanel").className="panel";return _osheet(b,c)};
/* Nach dem Sprachwechsel: v4-Teile neu beschriften */
var V4LANG=[];var _applyLang=applyLang;applyLang=function(){_applyLang();V4LANG.forEach(function(f){try{f()}catch(e){}})};
