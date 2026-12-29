// node sheet.mjs <tag> [kind=blood] [metres=1.6] [rows of long,tail,r;...] : the bare shapes of the marks, big (left: 1.5 mm to a point) and as the window has them (right)
import {boot} from './boot.mjs';import fs from 'fs';
const [,,tag='sh',kd='blood',metres='1.6']=process.argv;const E=process.env;const g=await boot({w:320,h:200,q:2});
await g.page.exposeFunction('saveShot',(n,u)=>{fs.writeFileSync(`/tmp/r_impact/o/${n}.jpg`,Buffer.from(u.split(',')[1],'base64'))});
await g.page.evaluate(async([tag,kd,M,rows])=>{const def=Spill.kinds[Spill.id(kd)];
 const run=(N,name)=>{const mk=()=>texture({w:N,h:N,ifmt:gl.RGBA8,wrap:gl.CLAMP_TO_EDGE,filter:gl.NEAREST});const A=mk(),H=mk(),C=mk(),W=mk();const two=(a,b)=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,a.t,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT1,gl.TEXTURE_2D,b.t,0);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);return f};
  const fa=two(A,H),fc=two(C,W);gl.viewport(0,0,N,N);gl.disable(gl.SCISSOR_TEST);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.bindFramebuffer(gl.FRAMEBUFFER,fa);gl.clearBufferfv(gl.COLOR,0,new Float32Array(4));gl.clearBufferfv(gl.COLOR,1,new Float32Array(4));
  gl.enable(gl.BLEND);gl.blendEquation(gl.FUNC_ADD);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);let n=0;const keep={at:Stains.at,n:Stains.n,nw:Stains.new_};let sd=1;const rn=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
  const R0=rows.length;rows.forEach((r,ri)=>{const c=r.n||8;for(let i=0;i<c;i++){const j=Stains.at;const x=M*(i+.5)/c,z=M*(ri+.5)/R0;const o={blood:def,dir:r.dir===undefined?0:r.dir,long:r.long||1,tail:r.tail||0,seed:rn(),mm:r.mm||.45,...(r.o||{})};Stains.add(x-(r.back||0),z,r.r||.03,o);const it=j*STAIN_W;for(let k=0;k<STAIN_W;k++)Stains.b[n*STAIN_W+k]=Stains.d[it+k];n++}});
  gl.bindBuffer(gl.ARRAY_BUFFER,Stains.vb);gl.bufferSubData(gl.ARRAY_BUFFER,0,Stains.b,0,n*STAIN_W);R.P.stamp.use().set('uO',M,M/N).set('uCau',TEX.cau);gl.bindVertexArray(Stains.vao);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n);gl.disable(gl.BLEND);
  Stains.at=keep.at;Stains.n=keep.n;Stains.new_=keep.nw;
  gl.bindFramebuffer(gl.FRAMEBUFFER,fc);R.P.laid.use().set('uA',A).set('uW',H).set('uCau',TEX.cau).set('uN',1/512);fsTri();gl.readBuffer(gl.COLOR_ATTACHMENT0);const px=new Uint8Array(N*N*4);gl.readPixels(0,0,N,N,gl.RGBA,gl.UNSIGNED_BYTE,px);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  const S=1024,cv=document.createElement('canvas');cv.width=cv.height=S;const c2=cv.getContext('2d'),im=c2.createImageData(S,S);const at=(x,y,k)=>px[(Math.min(N-1,Math.max(0,y))*N+Math.min(N-1,Math.max(0,x)))*4+k]/255;
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const u=(x+.5)/S*N-.5,v=(y+.5)/S*N-.5,x0=Math.floor(u),y0=Math.floor(v),fx=u-x0,fy=v-y0;const s=k=>(at(x0,y0,k)*(1-fx)+at(x0+1,y0,k)*fx)*(1-fy)+(at(x0,y0+1,k)*(1-fx)+at(x0+1,y0+1,k)*fx)*fy;const a=s(3),st=[.20,.24,.23];
   // the same sum as the ground shader does it
   const cov=Math.min(1,Math.max(0,(a-.16)/.24)),k=cov*cov*(3-2*cov),oo=Math.min(1,Math.max(0,(a-.05)/.7)),op=oo*oo*(3-2*oo);for(let q=0;q<3;q++){const c=Math.pow(s(q)/Math.max(a,.02),2);const o=st[q]*(1+(.55-1)*k)*(1-k*op)+c*k*op*.95;im.data[(y*S+x)*4+q]=255*Math.pow(Math.min(1,o*1.6),1/2.2)}im.data[(y*S+x)*4+3]=255}
  c2.putImageData(im,0,0);return cv.toDataURL('image/jpeg',.93)};
 await saveShot(tag+'_big',run(1024));await saveShot(tag+'_win',run(Math.round(M/16*2048)));},[tag,kd,+metres,E.ROWS?JSON.parse(E.ROWS):[{long:1,tail:0,r:.03},{long:1.3,tail:.1,r:.03},{long:1.8,tail:.35,r:.028},{long:2.4,tail:.7,r:.026},{long:3.2,tail:1,r:.024},{long:1.5,tail:.2,r:.012,n:12},{long:2.4,tail:.7,r:.012,n:12},{long:2,tail:.5,r:.055,n:6}]]);
await g.close();
