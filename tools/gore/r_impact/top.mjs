// node top.mjs : how far the stones that are seen stand above the ground that is reckoned with
import {boot} from './boot.mjs';
const g=await boot({w:320,h:200,q:2});
const r=await g.page.evaluate(()=>{const out=[];const n=128;const q={h:new Target(n,n,{color:false,depth:'tex'}),M:3,x:0,z:0,y:0};const pr=new Program('rdtop',FSV,'in vec2 uv;out vec4 o;uniform sampler2D uH;void main(){float d=texelFetch(uH,ivec2(gl_FragCoord.xy),0).r;o=vec4(floor(d*255.)/255.,fract(d*255.),0.,1.);}');const t=new Target(n,n,{color:{ifmt:gl.RGBA8}});
 for(const [x,z] of [[0,30],[-1,30.5],[2,24],[0,40],[1,12]]){q.x=x;q.z=z;q.y=World.height(x,z);Stains.floor(q);t.bind();gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.disable(gl.SCISSOR_TEST);pr.use().set('uH',q.h.d);fsTri();const px=new Uint8Array(n*n*4);gl.readPixels(0,0,n,n,gl.RGBA,gl.UNSIGNED_BYTE,px);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  const l=[];for(let j=4;j<n;j+=6)for(let i=4;i<n;i+=6){const o=(j*n+i)*4,d=px[o]/255+px[o+1]/255/255;const wy=q.y+.35-d*FLOOR_D;const wx=q.x+((i+.5)/n-.5)*q.M,wz=q.z+((j+.5)/n-.5)*q.M;l.push(+(wy-World.height(wx,wz)).toFixed(3))}
  l.sort((a,b)=>a-b);out.push([x,z,World.height(x,z).toFixed(3),[.02,.1,.25,.5,.75,.9,.98].map(k=>l[Math.floor(l.length*k)])])}
 return out});
for(const x of r)console.log(JSON.stringify(x));await g.close();
