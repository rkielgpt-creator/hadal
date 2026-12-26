// node tools/dry.mjs tests/shadow_grid.js --seed 112
// Test the virtual depth image and emulate transfers into the bone texture.
const check = (x, label) => { if (!x) throw Error(label); };
await boot();
const S = ShadowGrid, I = m4();
let tested = 0;
function covered(u, v) {
  if (u < 0 || v < 0 || u >= 1 || v >= 1) return;
  const x = floor(u * 32), y = floor(v * 32);
  check(S.rows[y] & (1 << x), 'unmarked PCF footprint ' + [x, y]);
  const a = (u - S.page[0]) * S.page[2], b = (v - S.page[1]) * S.page[2];
  check(a >= 0 && a < 1 && b >= 0 && b < 1, 'depth outside page');
  tested++;
}
for (const res of [1024, 2048]) {
  for (let k = 0; k < 1600; k++) {
    const M = m4();
    for (const i of [0,1,4,5,8,9,12,13]) M[i] = Math.random()*2-1;
    const boxes = [];
    S.begin(M, res);
    for (let j = 0; j <= k % 4; j++) {
      const b = Array.from({length:3}, () => Math.random()*2-1);
      b.push(...b.map(x => x + Math.random()**3));
      S.mark(b);
      boxes.push(b);
    }
    const side = S.fit();
    check(S.page[2]*side === 32 && Number.isInteger(S.page[0]*res) && Number.isInteger(S.page[1]*res), 'misaligned page');
    for (const b of boxes) for (let c = 0; c < 8; c++) {
      const q = m4pt(M, [b[c&1?3:0], b[c&2?4:1], b[c&4?5:2]]);
      for (const v of [-3/res, 0, 3/res]) for (const u of [-3/res, 0, 3/res])
        covered(q[0]*.5+.5+u, q[1]*.5+.5+v);
    }
  }
}
S.begin(I, 1024);
S.mark([-1,-1,0,1,1,0]);
check(S.fit()===32 && S.rows.every(x=>x===0xffffffff), 'end cells');
S.begin(I, 2048);
S.cloth({rx:1,ry:2,vd:new Float32Array([-.33,.65,0,0,0,0,0,0,0,0,0,-.52,.73,0,0,0,0,0,0,0,0,0])});
check(S.fit()===8, 'cloth page');
covered(.335,.825); covered(.24,.865);
for (const fn of [()=>S.cloth({}), ()=>S.mark([0,NaN,1,1,2,2]), ()=>S.actor({wnd:{on:true}}), ()=>S.actor({mesh:{}})]) {
  S.begin(I, 1024); fn();
  check(S.full && S.fit()===32 && S.rows.every(x=>x===0xffffffff) && S.page.join()==='0,0,1', 'unsafe fallback');
}
const row = R.takeRow(), next = R.takeRow(), base = row*MAXB*12;
const a = {skin:true, row, mesh:{sk:true, poseBounds:new Float64Array([0,0,0,0,.01,.01,.01])}};
const pose = (i, x) => {
  R.bones.set([1,0,0,x, 0,1,0,0, 0,0,1,0], base+12*i);
  R.rowNew[row] = max(R.rowNew[row],i+1);
  R.frame++;
};
pose(0, -.8); pose(3, .8);
a.copies=2; a.stride=3;
S.plan({MD:I,Q:{sh:1024},actors:[a],cloths:[]}, []);
covered(.1,.5); covered(.9,.5);
delete a.copies;
for (const C of [Hide,Coat]) {
  a.wnd=Object.assign(Object.create(C.prototype), {on:true,mesh:a.mesh,k:0});
  S.begin(I,1024); S.actor(a,0);
  check(!S.full && S.fit()===8 && !PoseBounds.box(a),'paint is only safe for depth');
  covered(.1,.5);
  a.wnd.k=3;
  S.begin(I,1024); S.actor(a,0);
  check(S.full===(C===Hide),'cut or wet blade used the wrong depth path');
}
delete a.wnd;
const tex = new Float32Array(R.bones.length), actors = R.actors;
let stride = 0, writes = 0;
gl.pixelStorei = (k,v) => { if (k===gl.UNPACK_ROW_LENGTH) stride=v; };
gl.texSubImage2D = (t,l,x,y,w,h,fmt,type,src,offset) => {
  check(src === R.bones && x===0,'transfer');
  for (let i=0;i<h;i++) {
    const j = offset+4*i*(stride||w);
    tex.set(src.subarray(j,j+4*w),(y+i)*MAXB*12);
  }
  writes++;
};
const outside = [[1,0,0,-2]], inside = [[1,0,0,2]];
R.actors=[a];
const send = (main,light,mirror) => R.uploadBones(R.visibleRows({'':main,d:light,r:mirror}));
send(outside,outside,null);
check(!writes && R.rowNew[row]===4, 'hidden edits lost');
send(outside,inside,null);
check(writes===1 && tex[base+39]===Math.fround(.8), 'shadow only');
pose(0,-.2); a.noShadow=true; a.noRefl=true;
send(outside,inside,inside);
check(writes===1, 'disabled pass');
a.noRefl=false;
send(outside,inside,inside);
check(writes===2 && tex[base+3]===Math.fround(-.2), 'reflection only');
pose(28,.5);
R.actors.push({...a, row:next});
R.rowNew[next]=2;
R.bones[base+MAXB*12+7]=.75;
send(inside,inside,inside);
check(writes===3 && !stride && tex[base+MAXB*12+7]===.75,'adjacent strided rows');
pose(60,.33); // not sent, then reused by a shorter rig
R.freeRow(row);
check(R.takeRow()===row && R.rowNew[row]===29,'stale row length');
pose(0,.25);
send(inside,outside,null);
check(tex[base+3]===.25 && tex.subarray(base+12,base+MAXB*12).every(x=>x===0),'stale bones');
R.actors=actors;
return {tested, writes};
