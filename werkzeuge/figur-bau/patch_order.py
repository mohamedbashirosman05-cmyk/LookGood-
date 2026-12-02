src='/home/claude/lookgood-/LookGood.html'
s=open(src,encoding='utf-8').read()
def rep(old,new,n=1):
    global s
    c=s.count(old); assert c==n,(c,old[:70]); s=s.replace(old,new)
# Onboarding: first/last name first, nickname second, then birthday + gender
rep('''<div class="step" data-s="0"><h2>Wie sollen wir dich nennen?</h2><p class="sub">So spricht dich dein Stylist an.</p>
      <label>Spitzname<input id="oNick" type="text" autocomplete="nickname" maxlength="20"></label></div>
    <div class="step hidden" data-s="1"><h2>Wie heißt du?</h2>
      <label>Vorname<input id="oFirst" type="text" autocomplete="given-name" maxlength="30"></label>
      <label>Nachname<input id="oLast" type="text" autocomplete="family-name" maxlength="40"></label></div>''',
'''<div class="step" data-s="0"><h2>Wie heißt du?</h2>
      <label>Vorname<input id="oFirst" type="text" autocomplete="given-name" maxlength="30"></label>
      <label>Nachname<input id="oLast" type="text" autocomplete="family-name" maxlength="40"></label></div>
    <div class="step hidden" data-s="1"><h2>Wie sollen wir dich nennen?</h2><p class="sub">So spricht dich dein Stylist an.</p>
      <label>Spitzname<input id="oNick" type="text" autocomplete="nickname" maxlength="20"></label></div>''')
rep('''  if(i===0){var n=$("oNick").value.trim();if(!n)return oerr("Gib deinen Spitznamen ein.");prof.nick=n;return true}
  if(i===1){var f=$("oFirst").value.trim(),l=$("oLast").value.trim();if(!f)return oerr("Gib deinen Vornamen ein.");if(!l)return oerr("Gib deinen Nachnamen ein.");prof.name=f;prof.last=l;return true}''',
'''  if(i===0){var f=$("oFirst").value.trim(),l=$("oLast").value.trim();if(!f)return oerr("Gib deinen Vornamen ein.");if(!l)return oerr("Gib deinen Nachnamen ein.");prof.name=f;prof.last=l;return true}
  if(i===1){var n=$("oNick").value.trim();if(!n)return oerr("Gib deinen Spitznamen ein.");prof.nick=n;return true}''')
# Edit profile: same order
rep('''    {id:"nick",label:"Spitzname",val:prof.nick,ac:"nickname"},
    {id:"name",label:"Vorname",val:prof.name,ac:"given-name"},
    {id:"last",label:"Nachname",val:prof.last,ac:"family-name"},''','''    {id:"name",label:"Vorname",val:prof.name,ac:"given-name"},
    {id:"last",label:"Nachname",val:prof.last,ac:"family-name"},
    {id:"nick",label:"Spitzname",val:prof.nick,ac:"nickname"},''')
rep('''    if(!v.nick)return"Gib deinen Spitznamen ein.";
    if(!v.name)return"Gib deinen Vornamen ein.";
    if(!v.last)return"Gib deinen Nachnamen ein.";''','''    if(!v.name)return"Gib deinen Vornamen ein.";
    if(!v.last)return"Gib deinen Nachnamen ein.";
    if(!v.nick)return"Gib deinen Spitznamen ein.";''')
open(src,'w',encoding='utf-8').write(s);print('order ok')
