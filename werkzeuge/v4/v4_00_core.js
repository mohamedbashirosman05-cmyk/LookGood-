/* ---------- v4 Grundlagen ---------- */
/* Mos Zeichen (27.12.2026): ruhiger Panda statt Fuchs (Owner: Fuchs wirkt aggressiv, kein Rot). Kopf-Umriss + gefüllte Ohren, Augenflecken, Nase.
   Namen FOX_* bleiben intern, damit alle Stellen gleich bleiben. Auf dem Mo-Bild weißes Gesicht, im Tab nur Linien. */
var FOX_P='<ellipse cx="12" cy="13.3" rx="7.7" ry="7.0"/><path class="pf pe" d="M5.57 9.45A2.55 2.55 0 1 1 8.13 7.25A7.7 7.0 0 0 0 5.57 9.45zM15.87 7.25A2.55 2.55 0 1 1 18.43 9.45A7.7 7.0 0 0 0 15.87 7.25z"/><path class="pf" fill-rule="evenodd" d="M10.57 14.21A1.85 2.55 35 0 1 7.59 15.24A1.85 2.55 35 0 1 7.53 12.09A1.85 2.55 35 0 1 10.51 11.06A1.85 2.55 35 0 1 10.57 14.21zM8.35 13.4Q9.2 11.9 10.05 13.4Q9.2 13 8.35 13.4zM16.47 12.09A1.85 2.55 -35 0 1 16.41 15.24A1.85 2.55 -35 0 1 13.43 14.21A1.85 2.55 -35 0 1 13.49 11.06A1.85 2.55 -35 0 1 16.47 12.09zM13.95 13.4Q14.8 11.9 15.65 13.4Q14.8 13 13.95 13.4z"/><path class="pf" d="M13.15 16.35A1.15 0.78 0 0 1 12 17.13A1.15 0.78 0 0 1 10.85 16.35A1.15 0.78 0 0 1 12 15.57A1.15 0.78 0 0 1 13.15 16.35z"/><path d="M10.7 17.75q.65.7 1.3 0q.65.7 1.3 0"/>';
var FOX_SVG='<svg class="fox" viewBox="0 0 24 24" aria-hidden="true">'+FOX_P+'</svg>';
/* Blätter: jedes Blatt beginnt ohne Sonder-Klassen vom vorigen */
var _osheet=osheet;osheet=function(b,c){$("opanel").className="panel";return _osheet(b,c)};
/* Nach dem Sprachwechsel: v4-Teile neu beschriften */
var V4LANG=[];var _applyLang=applyLang;applyLang=function(){_applyLang();V4LANG.forEach(function(f){try{f()}catch(e){}})};
