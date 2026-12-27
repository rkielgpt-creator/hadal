# every take against the others of its name, over all packs: groups whose takes are nearly the same
import re,json,subprocess,sys,numpy as np
from concurrent.futures import ProcessPoolExecutor
from scipy.signal import stft
R='/home/user/hadal/';S=R+'build/snd/ship/';ix=json.load(open(S+'index.json'))['packs']
SR=32000;e=np.geomspace(120,12000,25)
def one(j):
    p,n=j;a=ix[p]['at'][n]
    with open(S+ix[p]['f'],'rb') as f: f.seek(a[0]);b=f.read(a[1])
    r=subprocess.run(['ffmpeg','-v','error','-i','-','-f','f32le','-ac','1','-ar',str(SR),'-'],input=b,capture_output=True);x=np.frombuffer(r.stdout,'<f4')
    N=768;x=np.pad(x,(0,max(0,N*4-len(x))));f,t,Z=stft(x,SR,nperseg=N,noverlap=N-640);Z=np.abs(Z)**2
    M=np.array([Z[(f>=lo)&(f<hi)].sum(0)+1e-14 for lo,hi in zip(e[:-1],e[1:])]);M=10*np.log10(M);return p,n,len(x)/SR,(M-M.max()).astype('f4')
def dist(a,b):
    n=max(a.shape[1],b.shape[1]);A=np.full((24,n),-60.);B=A.copy();A[:,:a.shape[1]]=a;B[:,:b.shape[1]]=b;A=np.maximum(A,-40);B=np.maximum(B,-40);m=(A>-30)|(B>-30);return np.sqrt(((A-B)[m]**2).mean())
if __name__=='__main__':
    jobs=[(p,n) for p in ix for n in ix[p]['at'] if not ix[p]['at'][n][7]]
    G={}
    with ProcessPoolExecutor(4) as ex:
        for p,n,s,M in ex.map(one,jobs,chunksize=24): G.setdefault(re.sub(r'(\D)\d+$',r'\1',n),[]).append((n,s,M,p))
    out=[]
    for g,T in G.items():
        if len(T)<2: continue
        near=[min(dist(a[2],b[2]) for j,b in enumerate(T) if j!=i) for i,a in enumerate(T)]
        out.append((min(near),float(np.median(near)),len(T),g,[T[i][0]+' %.1f'%near[i] for i in np.argsort(near)[:5]]))
    out.sort()
    json.dump([[o[0],o[1],o[2],o[3]] for o in out],open('/tmp/w/alltakes.json','w'))
    print(len(jobs),'takes in',len(G),'names;',sum(len(T)==1 for T in G.values()),'names with one take')
    for o in out:
        if o[0]<5.5: print('%4.1f median %4.1f  %2d takes  %-18s %s'%o[:3]+' ' if False else '%4.1f  median %4.1f  %2d takes  %-18s %s'%(o[0],o[1],o[2],o[3],', '.join(o[4])))
