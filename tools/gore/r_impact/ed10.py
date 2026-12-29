p='/home/user/wt/impact/src/core/spill.js'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
rep("// what lies on stone is not always the colour it had in a body: brine is water that blood has got into, a pale red with dark red threads, and nothing green in it. The rest look as\n// they are. col, c2 as above\nconst SPILL_LIES = { brine: { col: [0.05, 0.0125, 0.0105], c2: [0.135, 0.0058, 0.0045, 1] }, light: { col: [0.10, 0.5, 0.62], c2: [0.72, 0.95, 0.95, 0.7] } };",
"""// what lies on stone is not always the colour it had in a body: brine is water that blood has got into, a pale red with dark red threads, and nothing green in it; oil lets the wet
// stone through, dark amber. The rest look as they are. col, c2 as above
const SPILL_LIES = {
  brine: { col: [0.05, 0.0125, 0.0105], c2: [0.135, 0.0058, 0.0045, 1] },
  oil: { col: [0.105, 0.05, 0.006], c2: [0.2, 0.11, 0.014, 0.5] },
  light: { col: [0.1, 0.5, 0.62], c2: [0.72, 0.95, 0.95, 0.7] },
};""")
rep("col+=vec3(1.,.05+.4*k*k,.12*k*k*k)*(.12*k+3.*k*k*k);}","col+=vec3(1.,.05+.4*k*k,.12*k*k*k)*(.12*k+3.*k*k*k);}\n else if(vE.w<0.){float k=-vE.w*exp(-age*vE.y*1.6);col+=mix(vC.rgb,vF.rgb,.35*smoothstep(.4,1.6,t))*k*(.10+.42*smoothstep(.05,1.3,t));al*=1.+.3*k;}")
rep("d[o + 19] = s.hot ? 1 : 0;","d[o + 19] = s.hot ? 1 : s.glow > 2 ? -1 : 0; // below nought: it is light, and goes out slowly")
open(p,'w').write(s)
