#!/usr/bin/env python3
# tools/sticks.py OUT.jpg scenes.txt [--ang 90,200] [--size 150x215] [--cols 12] [--dist 3.8] [--nocape] [--only 2,5]
# The same scenes as tools/seq.py (see there), drawn as solid mannequins in a second or two, without a browser or a place in the queue.
# For judging poses, timing and feet; look at the real thing with seq.py before you call it done.
import argparse,json,subprocess,os,re,sys,numpy as np,cv2
a=argparse.ArgumentParser();a.add_argument('out');a.add_argument('js')
for k,t,d in (('ang',str,'90,200'),('size',str,'150x215'),('cols',int,0),('dist',float,3.8),('n',int,12),('pre',float,.5),('up',float,.55),('look',float,.95),('fov',float,.6),('only',str,''),('t',str,'0:1.2')):a.add_argument('--'+k,type=t,default=d)
a.add_argument('--nocape',action='store_true');o=a.parse_args();R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
fl=lambda s,c=',':[float(x) for x in s.split(c) if x]
film=o.js.endswith('.json')
js='' if film else open(o.js).read() if os.path.exists(o.js) else '## %s\n%s'%(o.t,o.js);S=[]
for b in re.split(r'^## *',js,flags=re.M)[1:]:
    h,_,c=b.partition('\n');h=h.split();k=dict(x.split('=',1) for x in h[1:] if '=' in x);S.append({'t':fl(h[0],':'),'n':int(k.get('n',o.n)),'ang':fl(k.get('ang',o.ang)),'fix':'fix' in h,'at':fl(k.get('at','')),'dist':float(k.get('dist',o.dist)),'pre':o.pre,'fight':'fight' in h,'name':' '.join(x for x in h[1:] if '=' not in x and x!='fix'),'js':c})
if o.only:S=[S[int(i)] for i in o.only.split(',')]
if film:open(f'/tmp/sticks_{os.getpid()}.out','w').write(json.dumps([{'name':'film','ang':[x if x=='cam' else float(x) for x in o.ang.split(',')],'fix':False,'dist':o.dist,'fr':json.load(open(o.js))}]))
f=f'/tmp/sticks_{os.getpid()}'
if not film:json.dump({'scenes':S},open(f+'.in','w'));r=subprocess.run(['node',R+'/tools/sticks.mjs',f+'.in',f+'.out'],capture_output=True,text=True);print((r.stdout+r.stderr)[:3000].strip())
if not os.path.exists(f+'.out'):sys.exit(1)
D=json.load(open(f+'.out'));film or os.remove(f+'.in');os.remove(f+'.out');W,H=[int(x) for x in o.size.split('x')];SS=2
LIMB=[(1,2,.15,(96,104,110)),(2,3,.165,(110,120,128)),(3,4,.13,(110,120,128)),(6,7,.09,(80,95,80)),(7,8,.075,(150,140,120)),(8,9,.06,(170,150,120)),(10,11,.09,(80,95,80)),(11,12,.075,(105,125,160)),(12,13,.06,(115,135,185)),(14,15,.095,(150,140,120)),(15,16,.07,(170,155,125)),(16,17,.055,(60,70,95)),(18,19,.095,(105,125,160)),(19,20,.07,(115,135,185)),(20,21,.055,(60,70,95))]
def cell(fr,ang,dist,first):
    im=np.zeros((H*SS,W*SS,3),np.uint8);im[:]=(46,40,30);q=first or fr;c=[q['pos'][0]*.5+q['P'][1][0]*.5,q['pos'][1]+o.look,q['pos'][2]*.5+q['P'][1][2]*.5] if not first else [q['pos'][0],q['pos'][1]+o.look,q['pos'][2]]
    cam=ang=='cam'
    if cam:e=np.array(fr['cam'][0]);c=fr['cam'][1];dist=np.linalg.norm(np.array(fr['pos'])+[0,1,0]-e)
    else:s=np.radians(ang);e=np.array([c[0]+np.sin(s)*dist,c[1]+o.up,c[2]+np.cos(s)*dist])
    fw=np.array(c,float)-e;fw/=np.linalg.norm(fw);rt=np.cross(fw,[0,1,0]);rt/=np.linalg.norm(rt);up=np.cross(rt,fw);k=H*SS/2/np.tan((.9 if cam else o.fov)/2)
    def pj(p):d=np.array(p,float)-e;z=max(d@fw,.05);return (W*SS/2+k*(d@rt)/z,H*SS/2-k*(d@up)/z,z)
    gy=fr['pos'][1]
    for g in np.arange(-6,20,.5):
        for A,B in (([c[0]-6,0,g],[c[0]+6,0,g]),):
            a1,b1=pj(A),pj(B)
            if a1[2]>.2 and b1[2]>.2:cv2.line(im,(int(a1[0]),int(a1[1])),(int(b1[0]),int(b1[1])),(62,55,42),1)
    items=[]
    def cap(a,b,r,col):
        A,B=pj(a),pj(b);z=(A[2]+B[2])/2
        if min(A[2],B[2])<.25:return
        w=max(1,int(2*r*k/z));sh=1.25-.13*z*(3.8/dist)
        sh=np.clip(1.0+.55*(dist-z),.45,1.4);items.append((z,'l',(int(A[0]),int(A[1])),(int(B[0]),int(B[1])),w,tuple(int(min(255,x*sh)) for x in col)))
    P=fr['P']
    for i,j,r,cl in LIMB:cap(P[i],P[j],r,cl)
    cap(fr['hd'],np.array(fr['hd'])+[0,.05,0],.125,(120,130,138));cap(fr['hd'],fr['hf'],.05,(60,150,230))
    s0=fr['sw'];cap(s0[0],s0[1],.022,(235,230,220));cap(s0[2],s0[3],.022,(200,190,170))
    cap(fr['lamp'][0],fr['lamp'][1],.012,(90,140,160));cap(fr['lamp'][1],np.array(fr['lamp'][1])+[0,.03,0],.055,(60,170,255))
    for nm,cl in (('chain',(150,150,140)),('line',(170,170,150))):
        L=fr.get(nm)
        if L:
            for i in range(len(L)-1):cap(L[i],L[i+1],.012,cl)
    for F in fr['foes']:
        if isinstance(F,dict):
            hot=F['st']=='attack';col=(70,70,200) if hot else (90,170,90) if F['open'] else (120,95,120)
            if F['P']:
                for i,j,r,cl in LIMB:cap(F['P'][i],F['P'][j],r*.9,col)
                h=np.array(F['P'][5]);cap(h,h+[0,.16,0],.12,col)
            else:
                for a,b,r in F['caps']:cap(a,b,r,col)
            continue
        x,y,z,r,h=F;cap([x,y+r,z],[x,y+h-r,z],r,(70,60,90))
    if not o.nocape and fr['cape']:
        C=np.array(fr['cape']).reshape(-1,3);nx=fr['nx'];ny=len(C)//nx;V=[pj(p) for p in C]
        for j in range(ny-1):
            for i in range(nx-1):
                a=j*nx+i;q=[a,a+1,a+nx+1,a+nx];z=sum(V[t][2] for t in q)/4
                if min(V[t][2] for t in q)<.25:continue
                n=np.cross(C[a+1]-C[a],C[a+nx]-C[a]);n/=np.linalg.norm(n)+1e-9;l=.55+.45*abs(n@fw);items.append((z,'p',np.array([[int(V[t][0]),int(V[t][1])] for t in q]),(int(30*l),int(32*l),int(150*l))))
    for it in sorted(items,key=lambda x:-x[0]):
        if it[1]=='l':cv2.line(im,it[2],it[3],(18,16,12),it[4]+2*SS,cv2.LINE_AA);cv2.line(im,it[2],it[3],it[5],it[4],cv2.LINE_AA)
        else:cv2.fillConvexPoly(im,it[2],it[3],cv2.LINE_AA)
    im=cv2.resize(im,(W,H),interpolation=cv2.INTER_AREA);cv2.putText(im,f"{fr.get('cn') or fr['st']} {fr['t']:.2f}"+(f" ({fr['ct']:.2f})" if fr['ct'] else '')+(' stop' if fr.get('stop') else ''),(4,12),cv2.FONT_HERSHEY_SIMPLEX,.36,(255,255,255),1,cv2.LINE_AA);return im
rows=[];cols=o.cols or max(1,max(len(d['fr']) for d in D))
for d in D:
    for g in d['ang']:
        cs=[cell(fr,g,d['dist'],d['fr'][0] if d['fix'] else None) for fr in d['fr']]
        while len(cs)%cols or not cs:cs.append(np.zeros((H,W,3),np.uint8))
        rows+=[np.hstack(cs[i:i+cols]) for i in range(0,len(cs),cols)]
cv2.imwrite(os.path.join(R,o.out),np.vstack(rows),[cv2.IMWRITE_JPEG_QUALITY,88])
