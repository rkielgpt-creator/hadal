p='/home/user/wt/impact/src/core/spill.js'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
rep("""  L: new Float32Array(BEADS), // how long that thread was when it was made
""","""  L: new Float32Array(BEADS), // how long that thread was when it was made
  m: new Int16Array(BEADS).fill(-1), // the bead it was thrown with, though the thread may be gone; and the seed of that one, to know it by
  M: new Float32Array(BEADS),
""")
rep("""    B.l[i] = -1;
    B.f[i] = fl;
""","""    B.l[i] = B.m[i] = -1;
    B.f[i] = fl;
""")
rep("""        if (last >= 0) {
          B.l[b] = last;
          B.L[b] = 0.03;
        }
""","""        if (last >= 0) this.hold(b, last, 0.03);
""")
rep("""          if (last >= 0) {
          Beads.l[k_] = last;
          Beads.L[k_] = 0.012;""","""XX""",0)
i=s.index("          Beads.l[k_] = last;")
print(repr(s[i-60:i+120]))
j=s.index("      Beads.l[i] = prev;")
print(repr(s[j-120:j+260]))
open(p,'w').write(s)
