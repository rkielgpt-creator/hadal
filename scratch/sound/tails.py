import sys, wave, glob, os, numpy as np
for f in sorted(glob.glob('build/listen/*.wav')):
    w=wave.open(f); sr=w.getframerate(); ch=w.getnchannels()
    x=np.frombuffer(w.readframes(w.getnframes()),'<i2').astype(np.float32)/32768
    if ch>1: x=x.reshape(-1,ch).mean(1)
    n=int(.02*sr); r=np.array([np.sqrt((x[i:i+n]**2).mean()) for i in range(0,len(x)-n,n//2)])
    e=20*np.log10(r[-9:]/r.max()+1e-6)
    drop=e[:-1]-e[1:]
    print(os.path.basename(f)[:-4], f'{len(x)/sr:.2f}s', ' '.join(f'{v:.0f}' for v in e), 'CUT' if (e[:-1].max()>-34 and drop.max()>9) else '')
