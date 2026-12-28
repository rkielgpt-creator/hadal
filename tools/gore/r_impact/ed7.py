p='/home/user/wt/impact/src/core/spill.js'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
rep("om*(1.-exp(-T*5.2))*mix(mix(smoothstep(.15,.8,om)*.92,1.,set),1.,left));}`;","om*(1.-exp(-T*mix(5.2,12.,rd)))*mix(mix(smoothstep(.15,.8,om)*.92,1.,set),1.,left));}`;")
rep("la.rgb*=mix(1.,.55,smoothstep(0.,.08,c.r-c.g*2.-c.b));","la.rgb*=mix(vec3(1.),vec3(.66,.5,.5),smoothstep(0.,.08,c.r-c.g*2.-c.b));")
rep("clamp((ml * 0.62) / (R1 * R1 * e * 1000), 0.2, 1.5) * (s.thick || 1)","clamp((ml * 0.95) / (R1 * R1 * e * 1000), 0.26, 1.6) * (s.thick || 1)")
open(p,'w').write(s)
