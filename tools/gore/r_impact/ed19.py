p='/home/user/wt/impact/src/core/spill.js';s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)>=1,(a[:70],s.count(a));s=s.replace(a,b) if n==0 else s.replace(a,b,n)
rep("0, 0, 0, r * (j === 0 || j === M - 1 ? 2.2 : 1), 3, 8);","0, 0, 0, r, 3, 8);")
rep("""        B.r[i] = q.r * (m === 0 || m === M - 1 ? 2 : 1) * (1.15""","""        B.r[i] = q.r * (0.6 + 0.75 * abs(2 * u - 1) ** 3) * (1.15""")
rep("D[o + 9] = f & 64 ? fr * 0.12","D[o + 9] = f & 72 ? fr * 0.12")
open(p,'w').write(s)
p='/home/user/wt/impact/src/core/shaders.js';s=open(p).read()
a=s.index(" else if(ty==10.){");b=s.index(" else if(ty==7.)",a)
s=s[:a]+""" else if(ty==10.){float y=vQ.y*.5+.5,px=fwidth(vQ.x)*1.1,w=.012+.075*life,q=sd*40.;for(int i=0;i<3;i++){float f=float(i)-1.,x=(sin(y*2.4+q+f*.5)-sin(q+f*.5))*.30+f*(.10+.42*fract(q*3.7))*y*y+sin(y*7.+q*2.+uT*1.3+f*2.)*.035*y,wd=w*(1.-.75*y)*(i==1?1.:.7),e=.72+.28*fract(q*5.3+f*.37);a=max(a,smoothstep(wd+px,wd*.5,abs(vQ.x-x))*min(1.,wd*2.2/px)*smoothstep(e,e-.12,y));}a*=smoothstep(.0,.03,y);c*=.8+.4*step(0.,sin(y*46.+q));}
"""+s[b:]
def rep2(a,b):
    global s
    assert s.count(a)==1,(a[:70],s.count(a));s=s.replace(a,b)
rep2("if(s_k.x==2.){float m=length(uEye-s_p.xyz)*.00075","if(s_k.x==2.||s_k.x==0.){float m=length(uEye-s_p.xyz)*.00075*(s_k.x==0.?1.6:1.)")
open(p,'w').write(s)
p='/home/user/wt/impact/src/core/fx.js';s=open(p).read()
rep("""        const s = 0.0026 + 0.0068 * random() ** 3,
          h = rnd(1.2, 2.6);""","""        const s = 0.0045 + 0.0095 * random() ** 3,
          h = rnd(1.4, 3);""")
rep("""          t: 2,
          st: 0.6,
          s,
          c: [c[0] * h""","""          t: 0,
          st: 0.3,
          s,
          c: [c[0] * h""")
open(p,'w').write(s)
p='/home/user/wt/impact/src/core/impact.js';s=open(p).read()
rep("cloth: { thread: [13, 1.4, 0.03, 0.2], dust: [2, 0.12], c: [0.46, 0.43, 0.37] }","cloth: { thread: [9, 0.9, 0.026, 0.1], dust: [1, 0.04], c: [0.46, 0.43, 0.37] }")
rep("rope: { thread: [11, 1.3, 0.04, 0.8]","rope: { thread: [9, 1, 0.034, 0.6]")
rep("leather: { thread: [2, 0.2, 0.011, 0.5], dust: [1, 0]","leather: { thread: [2, 0.2, 0.011, 0.5], dust: [0, 0]")
open(p,'w').write(s)
