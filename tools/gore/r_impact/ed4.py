p='/home/user/wt/impact/src/core/spill.js'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
rep("""        if (last >= 0) {
          Beads.l[k_] = last;
          Beads.L[k_] = 0.012;
        }
        last = k_;
""","""        if (last >= 0) this.hold(k_, last, 0.012);
        last = k_;
""")
rep("""    if (i >= 0 && prev >= 0 && Beads.t[prev] > 0) {
      Beads.l[i] = prev;
      const B = Beads;
      B.L[i] = min(0.05, hypot(B.x[i] - B.x[prev], B.y[i] - B.y[prev], B.z[i] - B.z[prev]) * 0.6);
    }
    return i;
  },
""","""    const B = Beads;
    if (i >= 0 && prev >= 0 && B.t[prev] > 0) this.hold(i, prev, min(0.05, hypot(B.x[i] - B.x[prev], B.y[i] - B.y[prev], B.z[i] - B.z[prev]) * 0.6));
    return i;
  },
  // bead i holds on to bead j by a thread of length L
  hold(i, j, L) {
    const B = Beads;
    B.l[i] = B.m[i] = j;
    B.L[i] = L;
    B.M[i] = B.s[j];
  },
""")
a=s.index("        o = B.l[i];\n      if (!in_ || r > 0.005)")
rep("""        o = B.l[i];
      if (!in_ || r > 0.005)""","""        o = B.m[i];
      if (!in_ || r > 0.005)""")
a=s.index("      if (o >= 0 && !in_ && !s.dust) {")
b=s.index("      if (r > 0.0045 && v > 2.4) {",a)
s=s[:a]+"""      if (o >= 0 && B.s[o] === B.M[i] && !in_ && !s.dust) {
        // it was thrown on one thread with another: what is left of that comes down in a line between them. Where the other is, or will be when it is down
        const up = B.y[o] - top,
          w = B.t[o] > 0 ? max(0, up) / max(0.8, -B.vy[o]) : up < 0.03 ? 0 : 9,
          dx = B.x[o] + B.vx[o] * w - x,
          dz = B.z[o] + B.vz[o] * w - z,
          l = hypot(dx, dz);
        if (w < 0.3 && l > 0.035 && l < 0.55) {
          const b = clamp(l * 0.12, 0.016, 0.03);
          Stains.add(x + dx * 0.5, z + dz * 0.5, b, { kind: 'string', blood: s, dir: atan2(dz, dx), long: (l * 0.55) / b, mm: 0.45, grow: clamp(1.35 - l / (s.hold * 1.8), 0.1, 1) });
        }
      }
"""+s[b:]
# how whole a string is
rep("wd=(.11+.75*pow(clamp(.5+b*1.5,0.,1.),3.))*end-.16*smoothstep(-.16,-.26,b);","wd=(.11+.75*pow(clamp(.5+b*1.5,0.,1.),3.))*end-.18*smoothstep(.02,-.08,b+.24*vB.z);")
# the shower: finer
rep("for(int o=0;o<2;o++){float c=o==0?.40:.19;","for(int o=0;o<2;o++){float c=o==0?.31:.15;")
rep("float rr=c*(.07+.36*pow(h(e*83.+a),4.));float v=smoothstep(rr+sf*.4,rr-sf*.4,length(vec2(dq.x/(1.+tl*2.2+a*.5),dq.y+dq.x*(b-.5)*.3)))*min(1.,rr/(sf*.35));",
    "float rr=c*(.08+.27*pow(h(e*83.+a),4.));dq.y+=dq.x*(b-.5)*.4;float hd=dq.x/(rr*(1.+tl*2.6+a*.6)),v=smoothstep(rr+sf*.4,rr-sf*.4,length(vec2(hd*rr,dq.y/(1.-.55*tl*smoothstep(-.4,1.,hd))))+(m.x+n.y)*rr*.7)*min(1.,rr/(sf*.35));")
# a pool wells up where it can, not in a round
rep("float a=0.;for(int i=0;i<4;i++){vec2 g=vec2(q)+.5-uQ[i].xy;a+=uQ[i].w*exp(-dot(g,g)*uQ[i].z);}",
    "float a=0.;vec2 wp=uO.xy+(vec2(q)+.5)/uK.y*uO.z,wn=(texture(uCau,wp*.31).ba-.5)*2.3+(texture(uCau,wp*1.13+.4).ba-.5)*1.3;for(int i=0;i<4;i++){if(uQ[i].w<=0.)continue;vec2 g=(vec2(q)+.5-uQ[i].xy)*sqrt(uQ[i].z)+wn;a+=uQ[i].w*2.07*max(0.,exp(-dot(g,g))-.3)*1.43;}")
open(p,'w').write(s)
