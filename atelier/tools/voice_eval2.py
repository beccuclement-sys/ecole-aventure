import tts_lib as L, numpy as np, json, sys
items=["le chat","la pomme","une licorne","le dinosaure","un","deux","trois","quatre","cinq","six","sept","huit","neuf","dix","onze","douze","quinze","vingt",
"Bravo !","Super !","Essaie encore.","Où est le lapin ?","Touche le rouge.","Le plus grand.","ma","li","chou","ro","pa","moto","le vélo","la lune","Rex","Lila","Amicie","Basile",
"Combien y en a-t-il ?","Qu'est-ce qui vient après huit ?","Trois plus deux, ça fait cinq.","Le son ch, comme dans chapeau."]
res={}
for sid in [0,1,2,3,4,5]:
    ps=[];bad=[];dur=0
    for t in items:
        s,sr=L.synth(t,'fr',sid=sid,speed=0.92); s=L.trim(s,sr); dur+=len(s)/sr
        h=L.transcribe(s,sr); p,a,b=L.per(t,h); ps.append(p)
        if p>0.15: bad.append((t,h,round(p,2)))
    print(sid,'meanPER',round(float(np.mean(ps)),3),'nbad',len(bad),'dur',round(dur,1),flush=True)
    for x in bad: print('    ',x,flush=True)
# determinism
a,_=L.synth("le chat",'fr',sid=3); b,_=L.synth("le chat",'fr',sid=3)
print('deterministic?',len(a)==len(b) and float(np.abs(a-b).max())<1e-6, len(a),len(b))
