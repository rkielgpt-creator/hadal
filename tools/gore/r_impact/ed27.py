p='/home/user/wt/impact/src/core/spill.js';s=open(p).read()
def rep(a,b,n=1):
    global s
    assert s.count(a)>=1,(a[:70],s.count(a));s=s.replace(a,b) if n==0 else s.replace(a,b,n)
rep("t = { h: new Target(N, N, { color: false, depth: 'tex' }), M: this.M, up: 0.6, x: 0, z: 0, y: 0 };","t = { h: new Target(N, N, { color: false, depth: 'tex' }), M: this.M, up: 0.6, x: 0, z: 0, y: 0, skip: /anemone|branch|fan|tubes|spire|saint|candles|rib|pillar|ship|beacon|skull|portal|anchor|vertebra|link/ }; // nothing comes to rest on those")
rep("if ((!whole && s.kind !== 'inst') || /gravel|kelp|bones|chain/.test(s.name || '') ||","if ((!whole && s.kind !== 'inst') || /gravel|kelp|bones|chain/.test(s.name || '') || (q.skip && q.skip.test(s.name || '')) ||")
rep("if (max(abs(x - this.x), abs(z - this.z)) > 1.5 || G.time - this.when > 30) this.ask = [x, z];","if (max(abs(x - this.x), abs(z - this.z)) > 1.8 || G.time - this.when > 30) this.ask = [x, z];")
rep("if (!this.ask || G.time - this.when < 0.4) return;","if (!this.ask || G.time - this.when < 1) return;")
open(p,'w').write(s)
