p='/home/user/wt/impact/src/core/debris.js';s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)>=1,(a[:70],s.count(a));s=s.replace(a,b) if n==0 else s.replace(a,b,n)
rep("splinter: [0.0022, 0.0062, 0.010, 0.052, 0.0016, 0.0036, 1, 'wood'],","splinter: [0.0018, 0.005, 0.009, 0.036, 0.0014, 0.003, 1, 'wood'],")
rep("flake: [0.004, 0.014, 0.004, 0.014, 0.0008, 0.002, 2, 'shell'],","flake: [0.003, 0.0105, 0.003, 0.0105, 0.0007, 0.0017, 2, 'shell'],")
rep("shard: [0.004, 0.018, 0.006, 0.027, 0.0012, 0.0038, 2, 'shell'],","shard: [0.003, 0.0115, 0.0045, 0.0175, 0.001, 0.003, 2, 'shell'],")
rep("stone: [0.006, 0.022, 0.006, 0.018, 0.005, 0.016, 0, 'stone'],","stone: [0.0045, 0.0165, 0.0045, 0.0135, 0.004, 0.012, 0, 'stone'],")
rep("0.6 + 1.25 * pow(random(), 1.8), 12, matter,","0.6 + 1.1 * pow(random(), 2.4), 12, matter,")
rep("i_e.y>1.5?step(0.,d.z)*step(length(d.xy),.80):","i_e.y>1.5?smoothstep(-.25,.15,d.z):")
open(p,'w').write(s)
