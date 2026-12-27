# python3 clicks.py OUT : sudden steps in the wave that no blow explains, and how each sound that runs begins and ends
import sys,json,numpy as np
o=sys.argv[1];j=json.load(open(o+'.json'));x=np.fromfile(o+'.f32','<f4').reshape(-1,len(j['names']));sr=j['sr'];m=x[:,0]+x[:,1]
print('seconds %.1f  peak L %.2f R %.2f'%(len(x)/sr,abs(x[:,0]).max(),abs(x[:,1]).max()))
# a click: the second difference far above what surrounds it
d=np.abs(np.diff(m,2));w=int(.02*sr);n=len(d)//w*w;D=d[:n].reshape(-1,w);mx=D.max(1);md=np.median(D,1)+1e-5
loc=np.convolve(md,np.ones(5)/5,'same');r=mx/loc;hits=[(i*w/sr,r[i],mx[i]) for i in np.argsort(-r)[:40] if mx[i]>0.004 and r[i]>40]
log=j['log'];hits.sort()
for t,a,b in hits:
    near=[l[1] for l in log if -.03<t-l[0]<.05]
    if not near: print('  %.2f s  x%.0f  %.3f  nothing begins here'%(t,a,b))
print(len(hits),'sharp edges in all')
