# align.py audio.wav out.json : time every script word in any recording of the script
import sys,re,json,difflib,subprocess,numpy as np,sherpa_onnx
exec(open('say.py').read().split('k=Kokoro')[0].split('L=[')[1].join(['L=[','']))
a=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',sys.argv[1],'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
sr=16000;D=__import__('glob').glob('sherpa-onnx-nemo*')[0]
r=sherpa_onnx.OfflineRecognizer.from_nemo_ctc(model=D+'/model.onnx',tokens=D+'/tokens.txt',num_threads=4)
h=160;e=np.sqrt(np.mean(a[:len(a)//h*h].reshape(-1,h)**2,1));th=max(.004,np.percentile(e,95)*.05);on=e>th
seg=[];i=0
while i<len(on):
    if on[i]:
        j=i;gap=0
        while j<len(on) and gap<22: gap=0 if on[j] else gap+1;j+=1
        if j-gap-i>8: seg.append((max(0,i-12),j-gap+12))
        i=j
    i+=1
H=[];txt=[]
for s,x in seg:
    st=r.create_stream();st.accept_waveform(sr,a[s*h:x*h]);r.decode_stream(st);R=st.result;txt.append(R.text)
    for tk,tm in zip(R.tokens,R.timestamps):
        if tk[0] in ' ▁' or not H or H[-1][2]!=s: H.append([tk.strip(' ▁'),s*.01+tm,s])
        else: H[-1][0]+=tk
S=[(c,w.strip('.,')) for c,(l,_) in enumerate(L) for w in l.replace('D M P K','DMPK').split()]
n=lambda w:re.sub('[^a-z]','',w.lower())
hw=[n(x[0]) for x in H]
# join a spelled-out "d m p k"
i=0
while i<len(hw):
    if hw[i]=='d' and ''.join(hw[i:i+4])=='dmpk': hw[i:i+4]=['dmpk'];H[i:i+4]=[H[i]]
    i+=1
T=[None]*len(S)
for m in difflib.SequenceMatcher(None,[n(w) for _,w in S],hw,autojunk=False).get_matching_blocks():
    for k in range(m.size):T[m.a+k]=H[m.b+k][1]
miss=[S[i][1] for i in range(len(S)) if T[i] is None]
kn=[i for i in range(len(S)) if T[i] is not None];T=np.interp(range(len(S)),kn,[T[i] for i in kn])
cues=[]
for c,(l,_) in enumerate(L):
    ws=[dict(w=w,t=round(float(T[i]),3)) for i,(q,w) in enumerate(S) if q==c]
    cues.append(dict(text=l.replace('D M P K','DMPK'),start=ws[0]['t'],words=ws))
for c,q in enumerate(cues):
    lim=cues[c+1]['start'] if c+1<len(cues) else 1e9
    ends=[x*.01-.12 for s,x in seg if q['words'][-1]['t']<x*.01 and x*.01-.12<=lim+.05]
    q['end']=round(min(ends) if ends else lim,3)
json.dump(dict(dur=round(cues[-1]['end']+3.2,2),cues=cues),open(sys.argv[2],'w'),indent=1)
print(' '.join(txt));print('unmatched:',miss);print([ (q['start'],q['end']) for q in cues])
