p='/home/user/wt/impact/src/core/debris.js'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
rep("""  feel() {
    const X = this.x,
      g = World.height(X[0], X[2]);
    this.na = 0;""","""  feel() {
    const X = this.x,
      g0 = World.height(X[0], X[2]);
    // the stones that are seen lie higher than the ground it is reckoned by. It is held up by as much as they do under its middle
    if (this.rest < 0.3) this.lift += (Lying.at(X[0], X[2]) - g0 - this.lift) * (this.na ? 0.15 : 1);
    const g = g0 + this.lift;
    this.na = 0;""")
rep("""        g = World.height(x, z);
      if (y > g) continue;""","""        g = World.height(x, z) + this.lift;
      if (y > g) continue;""")
rep("""    const p = this.carry(o.k, o.p, SMEAR),
      g = World.height(p[0], p[2]),""","""    const p = this.carry(o.k, o.p, SMEAR),
      g = World.height(p[0], p[2]) + this.lift,""")
rep("""    this.rest = 0;
    this.sunk = false;
    const n = this.map.length;""","""    this.rest = 0;
    this.lift = 0;
    this.sunk = false;
    Lying.near(this.x[0], this.x[2]);
    const n = this.map.length;""")
open(p,'w').write(s)
