p='/home/user/wt/impact/src/core/spill.js'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
rep("B.y[i] = top + r * 0.55;","B.y[i] = top + r * 0.8 + 0.003; // (the stones stand a little proud of the ground that is reckoned with)")
rep("""          l = max(0, e),
          h = r * pow(1 + (0.75 * l) / r, -0.3333),
          q = v > 0.05 ? l / v : 0;
""","""          l = max(0, e),
          h = r * pow(1 + (0.75 * l) / r, -0.3333),
          q = v > 0.05 ? l / v : 0;
        if (roe && v < 0.06) {
          // an egg that lies has sagged: wider than it is high
          const x = cos(sd * TAU) * r * 0.42,
            z = sin(sd * TAU) * r * 0.42;
          D[o] = B.x[i] + x;
          D[o + 1] = D[o + 5] = B.y[i];
          D[o + 2] = B.z[i] + z;
          D[o + 4] = B.x[i] - x;
          D[o + 6] = B.z[i] - z;
          D[o + 3] = D[o + 7] = r * 0.9;
          D[o + 11] = 0;
          continue;
        }
""")
open(p,'w').write(s)
