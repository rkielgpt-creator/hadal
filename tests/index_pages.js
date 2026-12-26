// node tools/dry.mjs tests/index_pages.js --seed 112
// Replay actual WebGL attribute offsets and element data against the
// full-width CPU meshes, including the secondary stream used by Hide.
const check = (x, msg) => { if (!x) throw Error(msg); };
await boot();
await Assets.load('abbess', {now:true});
const before = {...GLN};
let vao, index, mesh, count = 0, draws = 0, source, offset, wound;
const indices = new Map();
gl.bindVertexArray = v => { vao=v; };
gl.bindBuffer = (target, b) => { if (target===gl.ELEMENT_ARRAY_BUFFER) index=b; };
gl.bufferData = (target, a) => { if (target===gl.ELEMENT_ARRAY_BUFFER) indices.set(index, a); };
gl.vertexAttribPointer = (i,n,t,norm,s,o) => { vao[i]=o; };
gl.vertexAttribIPointer = (i,n,t,s,o) => { vao[i]=o; };
gl.drawElements = (mode,n,t,o) => {
  const data = indices.get(source===mesh.cpu.ix ? mesh.ib : mesh.ib2);
  check(t===gl.UNSIGNED_SHORT && data instanceof Uint16Array && o===offset*2, 'index type or offset');
  const base = vao[0]/28;
  for (const [i,k] of [0,8,12,16,20,24].entries()) check(vao[i]===base*28+k,'skin stream');
  if (wound) check(vao[10]===base*8 && vao[11]===base*8+4,'wound stream');
  for (let i=offset; i<offset+n; i++)
    check(data[i]!==65535 && data[i]+base===source[i], 'restart or vertex mismatch');
  offset+=n;
  draws++;
};
for (const name of ['hero','abbess']) {
  mesh = new Mesh(Assets.all[name].cpu);
  check(mesh.itype===gl.UNSIGNED_INT, 'carve type changed');
  for (const lod of [0,1]) {
    source = lod ? mesh.cpu.ix2 : mesh.cpu.ix;
    check(mesh.parts[lod].length===2, 'unexpected draw count');
    for (wound of [false,true]) {
      const v = wound ? mesh.indexView(lod,{vb:{},dress:Hide.prototype.dress}) : null;
      offset=0;
      mesh.draw(v, undefined, lod);
      check(offset===source.length, 'truncated');
      if (v) Mesh.freeView(v);
    }
    count += source.length;
  }
  mesh.free();
}
check(GLN.Buffer===before.Buffer && GLN.VertexArray===before.VertexArray,'resource leak');
check(!Mesh.narrow(new Uint32Array([0,1,65535])), 'over-wide triangle');
check(!Mesh.narrow(new Uint32Array([0,1,2, 65536,65537,65538, 0,1,2, 65536,65537,65538, 0,1,2])), 'too many ranges');
return {count,draws,beforeBytes:4*count,afterBytes:2*count};
