p='/home/user/wt/impact/src/core/spill.js'
s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90])
    s=s.replace(a,b)
rep("else if(k<7.5){ // a shower of the finest: many small drops, a few not so small, close together where it began and thin where it ends, each drawn out the way it flew\n",
    "else if(k<7.5){ // a shower of the finest: many small drops, a few not so small, close together where it began and thin where it ends, each drawn out the way it flew, and at its\n  // heart so many that they have run into one torn skin\n  {vec2 u=p/vec2(lo,1.);vec2 g=nz(vec2(p.x*.09/lo+s*.31,p.y*.17-s*.17)),g2=nz(vec2(p.x*.24/lo-s*.11,p.y*.55+s*.23));float d=.50*vB.z-dot(u,u)*1.25+g.x*1.5+g2.x*1.0+g2.y*.5-.22;cv=smoothstep(0.,max(.10,sf),d);t=cv*(.20+.25*smoothstep(.0,.5,d));}\n")
rep("vec3 wet=c*mix(1.22,.36,full),","vec3 wet=c*mix(1.55,.40,full),")
rep("G.time - (this.showT || 0) > 0.03 && random() < 0.35 &&","G.time - (this.showT || 0) > 0.02 && random() < 0.4 &&")
open(p,'w').write(s)
