# python3 takes.py OUT.png name name…   every take of a name in one row: old ones from the packs, new ones from build/listen (marked +)
import sys,re,glob,os,json,subprocess,numpy as np
from scipy.io import wavfile
from scipy.signal import spectrogram,butter,sosfilt
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
R='/home/user/hadal/';S=R+'build/snd/ship/';ix=json.load(open(os.environ.get('IX',S+'index.json')))['packs']
new={} if os.environ.get('OLD') else {os.path.basename(f)[:-4]:f for f in glob.glob(R+'build/listen/*.wav')}
def dec(p,n):
    a=ix[p]['at'][n];b=open(S+ix[p]['f'],'rb').read()[a[0]:a[0]+a[1]]
    r=subprocess.run(['ffmpeg','-v','error','-i','-','-f','f32le','-ac','1','-ar','44100','-'],input=b,capture_output=True);return np.frombuffer(r.stdout,'<f4').copy()
def kw(x,sr=44100):
    y=sosfilt(butter(2,38,'high',fs=sr,output='sos'),x);return y+0.58*sosfilt(butter(1,1500,'high',fs=sr,output='sos'),y)
def feats(x,sr=44100):
    y=kw(x);w=int(.1*sr);h=w//4;P=np.array([(y[i:i+w]**2).mean() for i in range(0,max(1,len(y)-w),h)])+1e-12;L=10*np.log10(P)
    # what a warning is heard by: how much of its loudness lies between 2 and 6 kHz
    def band(a,b): return 10*np.log10(sosfilt(butter(3,(a,b),'band',fs=sr,output='sos'),y).var()/y.var()+1e-9)
    X=np.abs(np.fft.rfft(x))**2;fr=np.fft.rfftfreq(len(x),1/sr);cen=np.exp((X[1:]*np.log(fr[1:])).sum()/X[1:].sum())
    i10=np.argmax(L>L.max()-10)*h/sr
    return len(x)/sr,i10,L.argmax()*h/sr,cen,band(2000,6000),band(700,2000),band(60,250)
def mel(x,sr=44100):
    N=1024;x=np.pad(x,(0,max(0,N*4-len(x))));f,t,Z=spectrogram(x,sr,nperseg=N,noverlap=N-882,window='hann');e=np.geomspace(120,12000,25);M=np.array([Z[(f>=a)&(f<b)].sum(0)+1e-14 for a,b in zip(e[:-1],e[1:])]);M=10*np.log10(M);return M-M.max()
def dist(a,b):
    n=max(a.shape[1],b.shape[1]);A=np.full((24,n),-60.);B=A.copy();A[:,:a.shape[1]]=a;B[:,:b.shape[1]]=b;A=np.maximum(A,-40);B=np.maximum(B,-40);m=(A>-30)|(B>-30);return np.sqrt(((A-B)[m]**2).mean())
rows=[]
for name in sys.argv[2:]:
    T=[]
    for p in ix:
        for n in ix[p]['at']:
            if re.fullmatch(re.escape(name)+r'\d*',n) and n not in new: T.append((n,dec(p,n),0))
    for n in sorted(new,key=lambda s:(len(s),s)):
        if re.fullmatch(re.escape(name)+r'\d*',n): sr,x=wavfile.read(new[n]);T.append((n,x/32768,1))
    rows.append((name,T));M=[mel(x) for _,x,_ in T]
    for i,(n,x,q) in enumerate(T):
        d=[(dist(M[i],M[j]),T[j][0]) for j in range(len(T)) if j!=i];m=min(d) if d else (99,'')
        print('%s%-20s %4.2fs  starts %4.2f loudest %4.2f  centre %5.0f Hz   2-6k %5.1f  .7-2k %5.1f  low %5.1f   nearest %4.1f dB %s'%('+' if q else ' ',n,*feats(x),*m))
c=max(len(T) for _,T in rows);r=len(rows);fig,ax=plt.subplots(r,c,figsize=(c*2.7,r*1.75),squeeze=False)
for a in ax.flat:a.axis('off')
for i,(name,T) in enumerate(rows):
    for j,(n,x,q) in enumerate(T):
        a=ax[i][j];N=1024;x=np.pad(x,(0,max(0,N*2-len(x))));f,t,Z=spectrogram(x,44100,nperseg=N,noverlap=N*3//4);Z=10*np.log10(Z+1e-11);a.pcolormesh(t,f[1:],Z[1:],vmin=Z.max()-60,vmax=Z.max(),cmap='magma',shading='nearest');a.set_yscale('log');a.set_ylim(60,14000);a.set_title(('+ ' if q else '')+n,fontsize=8,color='#b35c00' if q else 'k');a.axis('on');a.tick_params(labelsize=5)
fig.tight_layout(pad=.4);fig.savefig(sys.argv[1],dpi=70)
