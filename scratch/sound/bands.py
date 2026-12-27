# bands.py name…  : bands (relative to the loudest band), crest, length, brightness, phone loss of wavs in build/listen, or of takes in the packs if there is no such wav
import subprocess,sys,glob,os,json,re,numpy as np
from scipy.signal import butter,sosfilt
R='/home/user/hadal/';S=R+'build/snd/ship/';ix=json.load(open(S+'index.json'))['packs']
SR=32000;E=[63,125,250,500,1000,2000,4000,8000];P=butter(3,420,'high',fs=SR,output='sos');A=butter(2,38,'high',fs=SR,output='sos');B=butter(1,1500,'high',fs=SR,output='sos')
def lv(x):
    y=sosfilt(A,x);y=y+.58*sosfilt(B,y);w=int(.4*SR);h=w//4
    if len(y)<w: y=np.pad(y,(0,w-len(y)))
    c=np.cumsum(np.r_[0,y*y]);k=np.arange(0,len(y)-w+1,h);return 10*np.log10(((c[k+w]-c[k])/w).max()+1e-12)
def ff(a,inp=None):
    r=subprocess.run(['ffmpeg','-v','error','-i',a,'-f','f32le','-ac','1','-ar',str(SR),'-'],input=inp,capture_output=True);return np.frombuffer(r.stdout,'<f4').astype(float)
def get(q):
    out=[]
    for f in sorted(glob.glob(R+'build/listen/*.wav')):
        n=os.path.basename(f)[:-4]
        if n==q or re.fullmatch(re.escape(q)+r'\d+',n): out.append((n+'+',ff(f)))
    if out: return out
    for p in ix:
        for n,a in ix[p]['at'].items():
            if n==q or re.fullmatch(re.escape(q)+r'\d+',n):
                out.append((n,ff('-',open(S+ix[p]['f'],'rb').read()[a[0]:a[0]+a[1]])))
    return out
print('%-14s %5s %5s %s  crest  cen  phone'%('name','len','top',' '.join('%5d'%e for e in E)))
for q in sys.argv[1:]:
    for n,x in get(q):
        X=np.abs(np.fft.rfft(x))**2;f=np.fft.rfftfreq(len(x),1/SR)
        b=np.array([10*np.log10(X[(f>=e/1.414)&(f<e*1.414)].sum()+1e-12) for e in E]);b-=b.max()
        w=int(.05*SR);c=np.cumsum(np.r_[0,x*x]);e=(c[w:]-c[:-w]);top=e.argmax()/SR+.025
        cen=np.exp((X[1:]*np.log(f[1:])).sum()/X[1:].sum())
        print('%-14s %5.2f %5.2f '%(n,len(x)/SR,top)+' '.join('%5.0f'%v for v in b),' %5.1f %5.0f %5.1f'%(20*np.log10(np.abs(x).max()/np.sqrt((x*x).mean())),cen,lv(x)-lv(sosfilt(P,x))))
