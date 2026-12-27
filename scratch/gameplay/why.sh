#!/bin/bash
# why.sh REGION… : how the scripted player's sneaking ends
cd /home/user/hadal
python3 - <<'PY'
s=open('/home/user/hadal/tests/balance.js').read()
s=s.replace("const bot = {","""
{
  const {rouse} = Creature.prototype;
  Creature.prototype.rouse = function (sudden) {
    if (Dark.on && !this.roused) {
      const m = this.mind, d = dist2(this.pos, p.pos) - this.r, a = abs(wrapA(yawOf(this.pos, p.pos) - this.yaw));
      console.log('ROUSE', this.constructor.name, 'd', d.toFixed(1), 'a', a.toFixed(1), sudden ? 'sudden' : m._cry ? 'cry' : 'saw', this.state, 'vis', Dark.vis.toFixed(2), 'by', Dark.by.toFixed(2), 'sp', p.sp.toFixed(1), p.state);
    }
    return rouse.apply(this, arguments);
  };
  const {sense} = Mind.prototype;
  Mind.prototype.sense = function (dt) {
    if (this.heard && this.heard.t < dt) this._cry = 1;
    return sense.apply(this, arguments);
  };
}
const bot = {""",1)
open('/tmp/dark/_bal_why.js','w').write(s)
PY
for w in "$@"; do MODE=rooms SKILL=0.6 WHERE=$w SNEAK=1 RUNS=${RUNS:-2} timeout 110 node tools/dry.mjs /tmp/dark/_bal_why.js --seed ${SEED:-1} > /tmp/dark/bal_why_$w.txt 2>&1 & done; wait
grep -h ROUSE /tmp/dark/bal_why_*.txt | awk '{print $7}' | sort | uniq -c | tr '\n' ' '; python3 /tmp/dark/balsum.py $(printf 'why_%s ' "$@") 'why_*'
