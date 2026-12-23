import json,sys
f=lambda t:f"{int(t//3600):02}:{int(t//60%60):02}:{int(t%60):02},{int(t%1*1000):03}"
o=[]
for c in json.load(open(sys.argv[1]))['cues']:
    w=c['words'];parts=[];cur=[]
    toks=c['text'].split()
    for i,k in enumerate(toks):
        cur.append(i)
        if len(' '.join(toks[j] for j in cur))>28 and k[-1]==',' or len(' '.join(toks[j] for j in cur))>74: parts.append(cur);cur=[]
    if cur: parts.append(cur) if len(cur)>1 or not parts else parts[-1].extend(cur)
    for i,p in enumerate(parts): o.append((w[p[0]]['t'],w[parts[i+1][0]]['t']-.03 if i+1<len(parts) else c['end']+.15,' '.join(toks[j] for j in p)))
o=[(a,min(b,o[i+1][0]-.02) if i+1<len(o) else b,t) for i,(a,b,t) in enumerate(o)]
open(sys.argv[2],'w').write('\n'.join(f"{i+1}\n{f(a)} --> {f(b)}\n{t}\n" for i,(a,b,t) in enumerate(o)))
