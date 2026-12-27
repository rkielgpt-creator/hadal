# python3 mix.py OUT [t0 t1]: loudness (LUFS, 400 ms) of every part of a recording made by rec.mjs
import sys,json,numpy as np
from scipy.signal import lfilter
def load(o):
    j=json.load(open(o+'.json'));n=len(j['names']);x=np.fromfile(o+'.f32',dtype=np.float32).reshape(-1,n);return j,x
def kw(x,sr=44100):
    # ITU-R BS.1770 at 44.1 kHz
    f0,G,Q=1681.974450955533,3.999843853973347,0.7071752369554196;K=np.tan(np.pi*f0/sr);Vh=10**(G/20);Vb=Vh**0.4996667741545416;a0=1+K/Q+K*K
    b=[(Vh+Vb*K/Q+K*K)/a0,2*(K*K-Vh)/a0,(Vh-Vb*K/Q+K*K)/a0];a=[1,2*(K*K-1)/a0,(1-K/Q+K*K)/a0];y=lfilter(b,a,x)
    f0,Q=38.13547087602444,0.5003270373238773;K=np.tan(np.pi*f0/sr);a=[1,2*(K*K-1)/(1+K/Q+K*K),(1-K/Q+K*K)/(1+K/Q+K*K)];return lfilter([1,-2,1],a,y)
def mom(p,sr=44100,win=.4,hop=.1):
    c=np.concatenate([[0],np.cumsum(p)]);w=int(win*sr);h=int(hop*sr);i=np.arange(0,len(p)-w,h);return i/sr+win/2,10*np.log10((c[i+w]-c[i])/w+1e-12)-.691
def parts(o):
    j,x=load(o);n=j['names'];R=j['sr'];P={'main':kw(x[:,0].astype(float),R)**2+kw(x[:,1].astype(float),R)**2}
    for i,k in enumerate(n[2:],2):P[k]=2*kw(x[:,i].astype(float),R)**2  # a mono fold of both sides
    return j,x,{k:mom(v,R) for k,v in P.items()}
if __name__=='__main__':
    o=sys.argv[1];j,x,M=parts(o);t0=float(sys.argv[2]) if len(sys.argv)>2 else 0;t1=float(sys.argv[3]) if len(sys.argv)>3 else 1e9
    pk=np.abs(x[int(t0*44100):int(min(t1*44100,len(x))),:2]).max();print(o.split('/')[-1],'peak %.2f'%pk)
    for k,(t,m) in M.items():
        q=m[(t>=t0)&(t<t1)];a=q[q>-65]
        print('  %-9s loudest %6.1f  95%% %6.1f  middle %6.1f  quietest %6.1f  heard %3d%% of the time'%(k,q.max(),np.percentile(q,95),np.median(q),np.percentile(q,5),100*len(a)/len(q)))
