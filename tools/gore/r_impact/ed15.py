p='/home/user/wt/impact/src/core/debris.js'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
a=s.index(" if(i_e.y<1.5){float an=atan(d.z,d.x)")
b=s.index(" float r=1.+.26*sin(dot(d,hd(1.))*3.3")
s=s[:a]+""" if(i_e.y<1.5){float an=atan(d.z,d.x),y=d.y,tu=h1(floor(an*1.27+3.99)+3.),bt=smoothstep(.2,-1.,y),w=min(1.,(1.-abs(y))*6.)*mix(1.,.10+.25*h1(2.),smoothstep(-.7,1.,y))*(.78+.22*sin(y*9.+an*2.+h1(3.)*6.3))*(1.-.45*step(.55,tu));y=y<0.?y*mix(1.,.48+.52*tu,bt):y*(.86+.14*sin(an*2.+h1(1.)*6.3));vec2 q=normalize(d.xz+vec2(1e-4))*w*vec2(1.,.35+.45*h1(5.));q.x+=(y*y-.3)*(h1(4.)-.5)*3.4+.3*sin(y*5.+h1(6.)*6.);return vec3(q.x,y,q.y);}
 if(i_e.y<2.5){vec2 q=normalize(d.xy+vec2(1e-4));float r=1.25;for(int i=0;i<5;i++){float f=float(i),a=(f+h1(f+7.)*1.15)*1.2566,c=dot(q,vec2(cos(a),sin(a))),b=dot(q,vec2(-sin(a),cos(a)));if(c>.05)r=min(r,(.36+.68*h1(f+9.))/c*(1.+.15*sin(b*(3.+5.*h1(f+13.))+h1(f+17.)*6.3)));}
  float m=length(d.xy),an=atan(q.y,q.x);r*=1.+.05*sin(an*7.+h1(22.)*6.3)+.05*sin(an*11.+h1(23.)*6.3);vec2 xy=q*r*min(1.,m*1.35);xy.x*=1.12-.75*h1(24.)*smoothstep(-.9,.9,xy.y);xy.y+=xy.x*(h1(25.)-.5)*.9;
  float th=(.10+.90*smoothstep(-1.,.9,dot(xy,vec2(cos(h1(20.)*6.3),sin(h1(20.)*6.3)))))*(m<.74?1.:max(.0,(1.-m)/.26*.85+.15));return vec3(xy,sign(d.z)*th+dot(xy,xy)*(h1(21.)-.3)*1.8);}
"""+s[b:]
rep("// 0 broken along planes (stone, slag), 1 a splinter, 2 a thin plate with a broken rim (shell, bone, glass, metal), 3 a soft lump with a side of skin.",
    "// 0 broken along planes (stone, slag), 1 a splinter: pointed where it ran out, ragged where it tore off, 2 a thin plate broken along lines that are none of them quite straight,\n// thin to nothing on one side (shell, bone, glass, metal), 3 a soft lump with a side of skin.")
rep("sc=lk==4.?26.:lk==0.?30.:20.;","sc=lk==4.?26.:lk==0.?30.:lk==8.?64.:lk==5.||lk==7.?36.:20.;")
rep("  splinter: [0.0018, 0.0042, 0.02, 0.075, 0.0016, 0.0036, 1, 'wood'],\n  flake: [0.005, 0.016, 0.004, 0.014, 0.0009, 0.0022, 2, 'shell'],\n  shard: [0.006, 0.02, 0.008, 0.026, 0.0016, 0.0044, 2, 'shell'],",
    "  splinter: [0.0022, 0.0062, 0.010, 0.052, 0.0016, 0.0036, 1, 'wood'],\n  flake: [0.004, 0.014, 0.004, 0.014, 0.0008, 0.002, 2, 'shell'],\n  shard: [0.004, 0.018, 0.006, 0.027, 0.0012, 0.0038, 2, 'shell'],")
rep("this.chip(m.chips || 'shard', p, v, c, m.metal, m.rough, rnd(0.75, 1.9), 7, matter);",
    "this.chip(m.chips || 'shard', p, v, c, m.metal, m.rough, 0.6 + 1.25 * pow(random(), 1.8), 12, matter, matter === 'bone' && random() < 0.55 ? BONE_WET : null);")
rep("const CHIP_SHAPE = {","const BONE_WET = { out: [0.2, 0.022, 0.016] }; // bone comes out of a body with blood on one side\nconst CHIP_SHAPE = {")
open(p,'w').write(s)
