p='/home/user/wt/impact/src/core/debris.js'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
rep("q.x+=(y*y-.3)*(h1(4.)-.5)*3.4+.3*sin(y*5.+h1(6.)*6.);return vec3(q.x,y,q.y);}","q.x+=(y*y-.3)*(h1(4.)-.5)*1.5+.12*sin(y*5.+h1(6.)*6.);return vec3(q.x,y,q.y);}")
rep(" float O=smoothstep(.35,.65,vO+(n-.5)*.5);"," float O=smoothstep(.35,.65,vO+(n-.5)*.5);if(lk==8.&&vF.r>vF.g*4.)O*=smoothstep(.40,.60,n+.5*(n2-.5))*(.75+.25*n2); // blood on bone lies in patches\n")
open(p,'w').write(s)
