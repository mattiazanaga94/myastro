# Genera css/v27.css dalle due sorgenti di questa cartella.
#   base.css      regole nuove, fuori da ogni layer: vincono su tutto il CSS storico "normale".
#   override.css  ritocchi ai componenti storici: finiscono in @layer over27 e ogni dichiarazione
#                 riceve !important, l'unico modo per battere gli !important del CSS storico.
# Uso: python3 css/v27/build.py  (dalla radice del progetto o da qualsiasi cartella)
import re,os
HERE=os.path.dirname(os.path.abspath(__file__))
a=open(os.path.join(HERE,'base.css')).read(); b=open(os.path.join(HERE,'override.css')).read()
def imp(m):
    sel,body=m.group(1),m.group(2)
    out=[]
    # split on ; not inside parentheses / quotes
    depth=0; cur=''; q=None
    for ch in body:
        if q:
            cur+=ch
            if ch==q: q=None
            continue
        if ch in '"\'': q=ch; cur+=ch; continue
        if ch=='(': depth+=1
        if ch==')': depth-=1
        if ch==';' and depth==0: out.append(cur); cur=''
        else: cur+=ch
    if cur.strip(): out.append(cur)
    decls=[d.strip() for d in out if d.strip()]
    decls=[d if d.endswith('!important') else d+'!important' for d in decls]
    return sel+'{'+';'.join(decls)+'}'
b2=re.sub(r'([^{}]+)\{([^{}]*)\}',imp,re.sub(r'(\d)\.(\d)00\b',r'\1.\2',b))
open(os.path.join(HERE,'..','v27.css'),'w').write(a.rstrip()+"\n\n/* ================= 2) Componenti storici ridisegnati ================= */\n@layer over27{\n"+b2.strip()+"\n}\n")
print(len(a),len(b2))

# La direzione artistica "Ottocento 2027": stessa regola, in un foglio a parte (css/arte.css).
pa,pb=os.path.join(HERE,'arte-base.css'),os.path.join(HERE,'arte-over.css')
if os.path.exists(pa) and os.path.exists(pb):
    a=open(pa).read(); b=open(pb).read()
    b2=re.sub(r'([^{}]+)\{([^{}]*)\}',imp,re.sub(r'/\*.*?\*/','',b,flags=re.S))
    open(os.path.join(HERE,'..','arte.css'),'w').write(a.rstrip()+"\n\n@layer over27{\n"+b2.strip()+"\n}\n")
    print('arte',len(a),len(b2))
