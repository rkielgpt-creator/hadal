import wave,numpy as np,glob,sys
B=[63,125,250,500,1000,2000,4000,8000]
rows=[]
for f in sorted(glob.glob('build/listen/wear*.wav')):
    w=wave.open(f); x=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2').astype(float).reshape(-1,w.getnchannels()).mean(1)/32768; sr=w.getframerate()
    n=int(sr*.1); e=np.array([np.sqrt((x[i:i+n]**2).mean()) for i in range(0,len(x)-n,n)]); db=20*np.log10(e+1e-9)
    X=np.abs(np.fft.rfft(x))**2; fr=np.fft.rfftfreq(len(x),1/sr)
    b=np.array([10*np.log10(X[(fr>=c/1.414)&(fr<c*1.414)].sum()+1e-9) for c in B]); b-=b.max()
    rows.append((f.split('/')[-1][:-4],b))
    print(f.split('/')[-1][:-4].ljust(15),'%.1fs'%(len(x)/sr),'spread of 100 ms: %.1f dB, least %.0f most %+.0f'%(db.std(),db.min()-np.median(db),db.max()-np.median(db)),' crest %.0f dB'%(20*np.log10(abs(x).max()/np.sqrt((x**2).mean()))),' '.join('%4.0f'%v for v in b))
print()
for i,(a,x) in enumerate(rows):
    d=sorted((np.sqrt(((np.maximum(x,-40)-np.maximum(y,-40))**2).mean()),b) for b,y in rows if b!=a)[0]
    print(a.ljust(15),'nearest %s %.1f dB'%(d[1],d[0]))
