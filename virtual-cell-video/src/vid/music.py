import sys,json,numpy as np
from scipy.signal import butter,sosfilt
from scipy.io import wavfile
d=json.load(open(sys.argv[1]))['dur'];sr=44100;n=int(d*sr);out=np.zeros((n+sr*8,2));f=lambda m:440*2**((m-69)/12)
R=np.random.default_rng(4)
ch=[[38,57,62,66,69,76],[35,54,62,66,69,73],[43,55,59,66,69,74],[45,57,62,64,69,71]]
bar=6.0
for b in range(int(d/bar)+1):
    c=ch[b%4];L=int((bar+3)*sr);t=np.arange(L)/sr;env=np.minimum(1,t/2.2)*np.minimum(1,np.maximum(0,(bar+3-t)/3));s=int(b*bar*sr)
    for k,m in enumerate(c):
        for q in(0,1):
            x=sum(np.sin(2*np.pi*f(m)*h*(1+R.normal(0,.0012))*t+R.uniform(0,6))/h**1.9 for h in range(1,6))
            e=min(L,len(out)-s);out[s:s+e,q]+=(x*env)[:e]*(.10 if k==0 else .045)
    if b>=1:
        for i in range(12):
            m=c[1+[0,2,4,1,3,4,2,4,1,3,2,4][i]]+12;p=int((b*bar+i*.5)*sr);l=int(1.8*sr);u=np.arange(l)/sr
            y=(np.sin(2*np.pi*f(m)*u)+.25*np.sin(4*np.pi*f(m)*u))*np.exp(-u*3.2)*np.minimum(1,u/.008)*.035;pan=.5+.35*np.sin(i*1.7+b)
            for dl,g in((0,1),(.375,.4),(.75,.18)):
                a=p+int(dl*sr);e=min(l,len(out)-a)
                if e>0: out[a:a+e,0]+=y[:e]*g*(1-pan);out[a:a+e,1]+=y[:e]*g*pan
out=sosfilt(butter(2,2600,fs=sr,output='sos'),out,axis=0)[:n]
fd=np.minimum(1,np.arange(n)/sr/1.5)*np.minimum(1,(n-np.arange(n))/sr/2.8);out*=fd[:,None];out*=.7/abs(out).max()
wavfile.write(sys.argv[2],sr,(out*32767).astype(np.int16))
