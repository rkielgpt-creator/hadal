# draws what tools/film_dry.js wrote down: python3 tools/film_sticks.py IN.json OUT.jpg
import json,sys,cv2,numpy as np
J=json.load(open(sys.argv[1]));W,H,S=J['w'],J['h'],2;w,h=W*S,H*S
COL=[(205,205,200),(235,190,140),(140,175,235),(120,230,240),(150,150,120),(90,110,120)]
def cap(im,a,b,ra,rb,c):
    d=np.array(b)-a;l=np.hypot(*d)
    if l>.5:
        n=np.array([-d[1],d[0]])/l;cv2.fillPoly(im,[np.int32(np.array([a+n*ra,b+n*rb,b-n*rb,a-n*ra])*8)],c,cv2.LINE_AA,3)
    for p,r in((a,ra),(b,rb)):cv2.circle(im,tuple(np.int32(np.array(p)*8)),int(max(r,1)*8),c,-1,cv2.LINE_AA,3)
out=[]
for s in J['shots']:
    e=np.array(s['e']['p'],float);l=np.array(s['e']['l'],float);f=l-e;f/=np.linalg.norm(f);r=np.cross(f,[0,1,0]);r/=np.linalg.norm(r);u=np.cross(r,f);k=h/2/np.tan(J['fov']/2)
    pr=lambda p:(lambda q:(np.array([w/2+np.dot(q,r)/max(np.dot(q,f),.1)*k,h/2-np.dot(q,u)/max(np.dot(q,f),.1)*k]),max(np.dot(q,f),.1)))(np.array(p,float)-e)
    im=np.full((h,w,3),38,np.uint8);g=s['g']
    c=np.floor(l)
    for i in range(-5,6):
        for A,B in(([c[0]+i,g,c[2]-5],[c[0]+i,g,c[2]+5]),([c[0]-5,g,c[2]+i],[c[0]+5,g,c[2]+i])):
            a,da=pr(A);b,db=pr(B)
            if da>.3 and db>.3:cv2.line(im,tuple(np.int32(a)),tuple(np.int32(b)),(58,56,52),1,cv2.LINE_AA)
    for x in s['S']:
        a,d=pr(x[:3]);cv2.ellipse(im,tuple(np.int32(a)),(int(.09*k/d),int(.03*k/d)),0,0,360,(60,200,90) if x[3] else (60,90,200),-1,cv2.LINE_AA)
    L=[]
    for x in s['L']:
        a,da=pr(x[:3]);b,db=pr(x[3:6])
        if min(da,db)<.4:continue
        L.append(((da+db)/2,a,b,x[6]*k/da,x[6]*k/db,x[7]))
    L.sort(key=lambda x:-x[0]);z0=min([x[0] for x in L] or [1])
    for z,a,b,ra,rb,c in L:
        sh=1/(1+max(0,z-z0)*.22);col=tuple(int(v*sh) for v in COL[c]);cap(im,a,b,ra+2,rb+2,(18,18,18));cap(im,a,b,ra,rb,col)
    im=cv2.resize(im,(W,H),interpolation=cv2.INTER_AREA);cv2.putText(im,s['t'],(4,12),cv2.FONT_HERSHEY_SIMPLEX,.36,(230,240,240),1,cv2.LINE_AA);out.append(im)
n=J['cols']
while len(out)%n:out.append(np.zeros((H,W,3),np.uint8))
cv2.imwrite(sys.argv[2],np.vstack([np.hstack(out[i:i+n]) for i in range(0,len(out),n)]))
