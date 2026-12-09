# Sicherheit (9 Dez 2026): Mo-Anfragen schicken das Anmelde-Token mit (Server lässt Mo nur für angemeldete Nutzer zu).
import sys
p = sys.argv[1] if len(sys.argv) > 1 else "LookGood.html"
s = open(p, encoding="utf-8").read()
a = 'return fetch(AI_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({max_tokens:400,system:sys(),messages:(hh||H).slice(-30)})})'
b = 'var hd={"Content-Type":"application/json"},tk=ls("lg_tok");if(tk)hd.Authorization="Bearer "+tk;\n  return fetch(AI_URL,{method:"POST",headers:hd,body:JSON.stringify({max_tokens:400,system:sys(),messages:(hh||H).slice(-30)})})'
if b not in s:
    assert s.count(a) == 1, "askServer not found"
    s = s.replace(a, b)
open(p, "w", encoding="utf-8").write(s)
print("ok")
