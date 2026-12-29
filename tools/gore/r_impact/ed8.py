p='/home/user/wt/impact/src/core/spill.js'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
rep("""// a substance some creature has bent (hero's light is amber, not blue) keeps the look of its kind, in its own colour
""","""// what lies on stone is not always the colour it had in a body: brine is water that blood has got into, a pale red with dark red threads, and nothing green in it. The rest look as
// they are. col, c2 as above
const SPILL_LIES = { brine: { col: [0.05, 0.0125, 0.0105], c2: [0.135, 0.0058, 0.0045, 1] }, light: { col: [0.10, 0.5, 0.62], c2: [0.72, 0.95, 0.95, 0.7] } };
const lies = s => (SPILL_LIES[s.is] && s.col === SPILLS[s.is].col ? SPILL_LIES[s.is] : s);
// a substance some creature has bent (hero's light is amber, not blue) keeps the look of its kind, in its own colour
""")
# stamps
rep("""      c = o.col || (s ? (s.hot && s.c2) || s.col : [0.01, 0.01, 0.01]), // what is molten is stamped as the crust it will be, and its heat shows through
""","""      as = s && lies(s),
      c = o.col || (s ? (s.hot && s.c2) || as.col : [0.01, 0.01, 0.01]), // what is molten is stamped as the crust it will be, and its heat shows through
""")
rep("""      c2 = (s && s.c2) || c,
      long""","""      c2 = (as && as.c2) || c,
      long""")
rep("d[i + 19] = s && s.c2 ? (s.c2[3] === undefined ? 1 : s.c2[3]) : 0;","d[i + 19] = as && as.c2 ? stainShare(s, as.c2) : 0;")
rep("""      b = q.p.blood,
      c2 = b.c2 || b.col,
      c = b.hot ? c2 : b.col;""","""      b = q.p.blood,
      as = lies(b),
      c2 = as.c2 || as.col,
      c = b.hot ? c2 : as.col;""")
rep(".set('uC2', Math.sqrt(c2[0]), Math.sqrt(c2[1]), Math.sqrt(c2[2]), b.c2 ? (c2[3] === undefined ? 1 : c2[3]) : 0)",".set('uC2', Math.sqrt(c2[0]), Math.sqrt(c2[1]), Math.sqrt(c2[2]), b.c2 ? stainShare(b, c2) : 0)")
rep("const stainDries = s =>","const stainShare = (s, c) => (c[3] === undefined ? 1 : c[3]) + (s.sheen ? 2 : 0); // how much of the second colour; two more: colours play on it where it is thin\nconst stainDries = s =>")
rep("oil: { is: 'oil', col: [0.2, 0.115, 0.02], c2: [0.32, 0.2, 0.04, 0.5], glow: 0, op: 0.55, run: 1.1, g: 9.4, hold: 0.22, spread: 1.8, dry: 90, burns: 1 },",
    "oil: { is: 'oil', col: [0.2, 0.115, 0.02], c2: [0.32, 0.2, 0.04, 0.5], glow: 0, op: 0.55, run: 1.1, g: 9.4, hold: 0.22, spread: 1.8, dry: 90, burns: 1, sheen: 1 },")
rep("""// spread: how wide it lies; dry: seconds until a stain is only a stain, and if it is hot, until it is cold
""","""// spread: how wide it lies; dry: seconds until a stain is only a stain, and if it is hot, until it is cold; sheen: colours play on it where it lies thin
""")
# shaders
rep("""const VS_STAMP = `layout""","""// the second colour in the first, in soft threads (w: how much of it, g: a noise), and on oil the colours of a thin skin, in bands that follow how thick it lies (T, mm)
const GLSL_TWO = `
vec3 two(vec3 a,vec4 b,float g,float T){float w=b.w>1.5?b.w-2.:b.w;vec3 c=mix(a,b.rgb,w*smoothstep(-.02-.30*w,.10,g));if(b.w>1.5){float f=smoothstep(.02,.12,T)*exp(-T*1.5);vec3 i=.5+.5*cos(6.2832*(T*2.6+g*2.2)+vec3(0.,2.1,4.2));c=mix(c,c*.55+i*vec3(.42,.36,.44),f*.6);}return c;}`;
const VS_STAMP = `layout""")
rep("""uniform sampler2D uCau;
${GLSL_DROP}
void main(){vec2 p=vQ;float s=vB.y*61.""","""uniform sampler2D uCau;
${GLSL_DROP}
${GLSL_TWO}
void main(){vec2 p=vQ;float s=vB.y*61.""")
rep("col=mix(col,vE.rgb,vE.w*smoothstep(-.02-.30*vE.w,.10,g));cv=min(1.,cv+.02);","col=two(col,vE,g,a*a*${STAIN_T}.);cv=min(1.,cv+.02);")
rep("uniform float uDry; // uO: texel to pool, x y times z\nvoid main()","uniform float uDry; // uO: texel to pool, x y times z\n${GLSL_TWO}\nvoid main()")
rep("vec3 c=mix(uC.rgb,uC2.rgb,uC2.w*smoothstep(-.02-.30*uC2.w,.10,g));o=vec4(c*a,a);","vec3 c=two(uC.rgb,uC2,g,T);o=vec4(c*a,a);")
# walls
rep("""      c = s.col,
      c2 = s.c2 || c;
    this.at = (j + 1) % this.max;""","""      c = lies(s).col,
      c2 = lies(s).c2 || c;
    this.at = (j + 1) % this.max;""")
open(p,'w').write(s)
