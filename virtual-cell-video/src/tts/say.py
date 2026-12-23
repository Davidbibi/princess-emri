import sys,json,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
voice=sys.argv[1]; speed=float(sys.argv[2])
L=[("Imagine a living human cell, on a screen.",.35),
("We can switch a gene off, add a drug, and watch what happens.",.3),
("In seconds.",.9),
("That's a virtual cell.",.7),
("Every cell runs on a network of genes and proteins, talking to each other.",.4),
("A virtual cell learns that network from millions of real experiments.",.45),
("So when we change something, a gene, a dose, a molecule, the model predicts how the whole cell will respond.",.5),
("Think of it as a flight simulator, but for biology.",.9),
("For us, that means four things.",.5),
("First, discovery.",.3),("The model can reveal new targets and new indications we never thought to look for.",.6),
("Second, speed.",.3),("We test thousands of ideas digitally, before a single lab experiment.",.6),
("Third, cost.",.3),("Fewer failed experiments, fewer dead ends, less money burned.",.6),
("And finally, smarter decisions.",.3),("We go into the lab, and into the clinic, with better evidence behind every bet.",.9),
("That impact runs right across our science.",.45),
("In discovery, we pick stronger targets.",.5),
("In pharmacology, we predict how cells respond to each dose.",.5),
("In D M P K, we anticipate how the liver may break a drug down.",.5),
("And in safety, we flag toxic effects earlier.",.9),
("Virtual cells won't replace the lab.",.35),("They make every experiment count.",.7),
("This is how we discover faster, spend smarter, and decide better.",3.2)]
k=Kokoro("k.onnx","voices.bin"); sr=24000
out=[np.zeros(int(1.2*sr))]; t=1.2; cues=[]
for s,p in L:
    a,_=k.create(s,voice=voice,speed=speed,lang="en-gb" if voice[0]=='b' else "en-us")
    i=np.where(abs(a)>.01)[0]; a=a[max(0,i[0]-480):i[-1]+1800]
    cues.append(dict(text=s,start=round(t,3),end=round(t+len(a)/sr,3)))
    out+=[a,np.zeros(int(p*sr))]; t+=len(a)/sr+int(p*sr)/sr
sf.write(voice+".wav",np.concatenate(out),sr); json.dump(dict(dur=t,cues=cues),open(voice+".json","w"),indent=0)
print(voice,t)
