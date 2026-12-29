// a body with a painted surface: the picture must run on over the stump's rim and the piece, and stay off the new faces
const paint=(f)=>{const N=512,A=new Uint8Array(N*N*4),B=new Uint8Array(N*N*4);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const o=(y*N+x)*4,c=((x>>3)+(y>>3))&1,l=(x&31)<2||(y&31)<2;A[o]=A[o+1]=A[o+2]=128;A[o+3]=150;B[o]=l?255:c?230:40;B[o+1]=l?230:c?200:120+((x*90/N)|0);B[o+2]=l?0:c?190:160;B[o+3]=0}
 const t=texture({w:N,h:N,d:2,target:gl.TEXTURE_2D_ARRAY,ifmt:gl.RGBA8,mips:true,aniso:4});gl.activeTexture(gl.TEXTURE15);gl.bindTexture(gl.TEXTURE_2D_ARRAY,t.t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);
 gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,0,N,N,1,gl.RGBA,gl.UNSIGNED_BYTE,A);gl.texSubImage3D(gl.TEXTURE_2D_ARRAY,0,0,0,1,N,N,1,gl.RGBA,gl.UNSIGNED_BYTE,B);gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
 for(const h of f.hides){const m=h.mesh,P=h.an.pos,n=h.an.n,uv=new Int16Array(n*2);let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<n;i++)for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],P[i*3+k]);hi[k]=Math.max(hi[k],P[i*3+k])}
  const e=Math.max(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2]);for(let i=0;i<n;i++){uv[i*2]=(P[i*3]-lo[0]+(P[i*3+2]-lo[2])*.6)/e/1.7*32767;uv[i*2+1]=(P[i*3+1]-lo[1])/e*32767}
  h.an.d.uv=m.cpu.uv=uv;m.ub=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,m.ub);gl.bufferData(gl.ARRAY_BUFFER,uv,gl.STATIC_DRAW);m.vao=m.mkvao(null,null,0);if(m.k2)m.vao2=m.mkvao(null,null,1);h.vao=h.dress(m.mkvao(null,null,0));if(m.k2)h.vao2=h.dress(m.mkvao(null,null,1));m.pic={t:t.t,target:t.target}}};
const go=async(id,part,D)=>{const f=await stage(id,0,30,{seed:5});stepFrame(60);G.put({p:[f.pos[0]+5,0,f.pos[2]-5],yaw:0});stepFrame(1);Wounds.ready(f);paint(f);
 let C=null;const sp0=Carve.split;Carve.split=function(h,side,q){const r=sp0.call(this,h,side,q);if(q.plan&&!C){const S=q.plan;C={h,bone:q.bone,n:q.n,c:S.c.map((v,k)=>v+S.U[k]*S.mx+S.V[k]*S.my+S.n[k]*S.zm)}}return r};
 const r=Wounds.sever(f,part,{dir:[.4,.3,-.6],force:.5});Carve.split=sp0;if(!r){say('nothing');return}
 say(id,part,'piece pic',!!r.mesh.pic,'err',App.err||'none');STUDIO=1;const p=C.h.toWorld(C.bone,C.c),n=vnorm(C.h.turnWorld(C.bone,C.n));let t=vnorm(vcross([0,1,0],n));const cam=(p,n,e)=>{const d=vnorm(vadd(vmul(n,Math.cos(e)),vmul(t,Math.sin(e))));camAt(vmad(p,d,D),p,.5)};
 cam(p,n,.7);await shot(id.slice(0,4)+part+'_stump');cam(p,n,1.35);await shot(id.slice(0,4)+part+'_side');const k=r.map.indexOf(C.bone),B=R.bones,q=(r.bones.row*MAXB+r.bones.from+Math.max(0,k))*12,T=(v,w)=>[0,1,2].map(i=>B[q+i*4]*v[0]+B[q+i*4+1]*v[1]+B[q+i*4+2]*v[2]+(w?B[q+i*4+3]:0));cam(T(C.c,1),vnorm(T(vmul(C.n,-1),0)),.9);await shot(id.slice(0,4)+part+'_piece');
 for(const q of Debris.pieces.splice(0))q.free();G.clearFoes();stepFrame(2)};
await go('penitent','armL',.7);await go('widow','armL',.55);
