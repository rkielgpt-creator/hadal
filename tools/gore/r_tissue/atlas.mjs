// node atlas.mjs <tag>: the tissue pictures laid out: masks as four greys, relief lit
import {boot} from './boot.mjs';import fs from 'fs';
const tag=process.argv[2]||'atlas';const g=await boot({w:320,h:200,q:2});
const u=await g.page.evaluate(()=>{const T=TisPic.paint(),N=T.w,n=Object.keys(TIS_STUFF).length,f=gl.createFramebuffer(),b=new Uint8Array(N*N*4),cv=document.createElement('canvas');const S=N;cv.width=S*6;cv.height=S*n;const c=cv.getContext('2d');
 gl.bindFramebuffer(gl.FRAMEBUFFER,f);const rd=l=>{gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,T.t,0,l);gl.readPixels(0,0,N,N,gl.RGBA,gl.UNSIGNED_BYTE,b);return new Uint8Array(b)};
 for(let k=0;k<n;k++){const A=rd(k*2),B=rd(k*2+1);for(let q=0;q<6;q++){const im=c.createImageData(N,N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4,o=((N-1-y)*N+x)*4;let r,g_,bl;
  if(q<4)r=g_=bl=A[i+q];else if(q===4){const sx=(B[i]/255-.5)*2.5,sy=(B[i+1]/255-.5)*2.5,l=1/Math.hypot(sx,sy,1);const d=Math.max(0,(sx*.45+sy*.5+.74)*l);r=g_=bl=Math.min(255,d*235)}else{r=B[i+2];g_=B[i+3];bl=0}
  im.data[o]=r;im.data[o+1]=g_;im.data[o+2]=bl;im.data[o+3]=255}c.putImageData(im,q*S,k*S)}}
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(f);return cv.toDataURL('image/jpeg',.9)});
fs.writeFileSync('/tmp/r_tissue/o/'+tag+'.jpg',Buffer.from(u.split(',')[1],'base64'));await g.close();
