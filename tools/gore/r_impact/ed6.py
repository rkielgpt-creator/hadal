p='/home/user/wt/impact/src/core/spill.js'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
rep("vec4 laid(vec3 c,float T,float b,float om,float set,float n,out vec2 g){float full=1.-exp(-T*1.15),","vec4 laid(vec3 c,float T,float b,float om,float set,float n,out vec2 g){float rd=smoothstep(0.,.08,c.r-c.g*2.-c.b),full=1.-exp(-T*mix(1.15,1.9,rd)),")
rep("vec3 wet=c*mix(1.55,.40,full),","vec3 wet=c*mix(mix(1.22,1.75,rd),.36,full),")
rep("// is bright and lets the stone through, a deep place is nearly black.","// is bright and lets the stone through, a deep place is nearly black (what is red goes dark the soonest, and starts brighter, since little of the light down here is red).")
rep("vec4 la=laid(c,t,b,vC.w,set,no,g);","vec4 la=laid(c,t,b,vC.w,set,no,g);la.rgb*=mix(1.,.55,smoothstep(0.,.08,c.r-c.g*2.-c.b));")
open(p,'w').write(s)
