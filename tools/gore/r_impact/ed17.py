p='/home/user/wt/impact/src/core/impact.js'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
rep("""  // a small cloud of what a thing is made of, in its own colour (Haze)
""","""  // What a thing is made of as fine powder: a few thin wisps in its own colour, drawn out the way the blow went and gone at once. Any thicker it hangs there like a ball of wool (Haze)
""")
rep("""      const v = go(rnd(0.08, 0.34));
      Haze.add(Spill.id(s), p, v[0], v[1], v[2], 0.05, rnd(0.16, 0.34) * (0.7 + 0.3 * pw), rnd(0.6, 1.5), rnd(0.16, 0.42) / (0.5 + 1.1 * c[1]), rnd(0.4, 0.8), 0);
""","""      const v = go(rnd(0.12, 0.6));
      Haze.add(Spill.id(s), p, v[0], v[1], v[2], 0.04, rnd(0.14, 0.3) * (0.7 + 0.3 * pw), rnd(0.35, 0.9), rnd(0.07, 0.17) / (0.45 + 1.2 * c[1]), rnd(0.9, 1.5), 0);
""")
open(p,'w').write(s)
p='/home/user/wt/impact/src/core/spill.js'
s=open(p).read()
rep("float mn=uPix*el*1.2,k=clamp(.44+el*.33,.5,2.5)*uBig;float t0=b_a.w*k,t1=b_b.w*k,","float mn=uPix*el*1.2,k=clamp(.44+el*.33,.5,2.5)*uBig;k=mix(k,min(k,1.),smoothstep(.0022,.0062,max(b_a.w,b_b.w))*.85);float t0=b_a.w*k,t1=b_b.w*k,")
rep("// far off a drop is drawn as large as it must be to be seen, near by as fine as it is: from where the player looks, a true drop is less than a pixel","// far off a small drop is drawn as large as it must be to be seen, near by as fine as it is: from where the player looks, a true drop is less than a pixel. What is large needs no help")
open(p,'w').write(s)
